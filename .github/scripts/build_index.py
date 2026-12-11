#!/usr/bin/env python3
"""
Reelix dizinleyicisi: dağıtık gönderileri toplayıp parçalı, statik bir akış dizini üretir.

Gönderiler iki yerde durur:
  1) Her kullanıcının kendi `{login}/reels-media` deposunun Discussions'ı (yeni düzen).
     Uygulama bu depoyu `reelix-media` konusuyla etiketler; dizinleyici depoları bu konuyla bulur.
  2) Bu depodaki "Reels" kategorisi (eski düzen).

Her çalışmada bütçe kadar depo okunur (en uzun süredir okunmayanlar önce), önceki sonuçlar
GitHub Pages'teki state.json.gz'den devralınır. Böylece kullanıcı sayısı API sınırını aşsa da
herkes sırayla güncellenir.

Çıktı (site/):
  manifest.json        küçük; parçaların adları, engellenenler
  s/<özet>.json        içerik özetiyle adlandırılmış parçalar (değişmez → istemci bir kez indirir)
  feed.json            eski sürümler için tek dosya (son gönderiler)
  state.json.gz        dizinleyicinin hafızası (istemciler kullanmaz)
"""
import gzip
import hashlib
import json
import os
import re
import sys
import time
import urllib.request
from datetime import datetime, timedelta, timezone

TOKEN = os.environ.get("INDEXER_TOKEN") or os.environ["GITHUB_TOKEN"]
OWNER, NAME = os.environ["GITHUB_REPOSITORY"].split("/")
CATEGORY = os.environ.get("REELS_CATEGORY", "Reels")
SITE = os.environ.get("SITE_DIR", "site")
SITE_URL = os.environ.get("SITE_URL", f"https://{OWNER}.github.io/{NAME}/")
TOPIC = "reelix-media"
PING_TITLE = "Reelix ping"
MEDIA_REPO = "reels-media"

REPOS_PER_RUN = int(os.environ.get("REPOS_PER_RUN", "200"))
VIEWS_PER_RUN = int(os.environ.get("VIEWS_PER_RUN", "60"))
USERS_PER_RUN = int(os.environ.get("USERS_PER_RUN", "200"))
POSTS_PER_REPO = 8
LEGACY_MAX = 500
RETENTION_DAYS = int(os.environ.get("RETENTION_DAYS", "90"))
MAX_POSTS = 30000
RECENT_N = 300
LANG_N = 200
DAY_CAP = 600
LEGACY_FEED_N = 500

MARKER = re.compile(r"<!--\s*reel:(\S+?)\s*-->")
PHOTO = re.compile(r"<!--\s*photo:(\S+?)\s*-->")
LANG = re.compile(r"<!--\s*lang:([a-z]{2,3})\s*-->")
POLL = re.compile(r"<!--\s*poll:(.+?)\s*-->")
POLL_REACTIONS = ("THUMBS_UP", "LAUGH", "HOORAY", "ROCKET")
ATTACH = re.compile(r"https://github\.com/user-attachments/assets/[0-9a-fA-F-]+")
DIRECT = re.compile(r"https?://[^\s)\"'<>]+?\.(?:mp4|webm|mov|m4v)(?:\?[^\s)\"'<>]*)?", re.I)
MEDIA_URL = re.compile(r"https://github\.com/([^/]+)/reels-media/releases/download/")
DELETED = "<!-- reelix:deleted -->"

NOW = datetime.now(timezone.utc)
ISO = "%Y-%m-%dT%H:%M:%SZ"
points_used = 0


# ---------------------------------------------------------------- GitHub

def gql(query, variables=None, partial=False, attempt=0):
    global points_used
    body = json.dumps({"query": query, "variables": variables or {}}).encode()
    req = urllib.request.Request(
        "https://api.github.com/graphql", data=body,
        headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json", "User-Agent": "reelix-indexer"},
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            data = json.load(r)
            points_used += 1
    except Exception as e:
        if attempt < 2:
            time.sleep(5 * (attempt + 1))
            return gql(query, variables, partial, attempt + 1)
        raise RuntimeError(str(e))
    if data.get("errors") and not (partial and data.get("data")):
        raise RuntimeError(data["errors"][0].get("message"))
    return data.get("data") or {}


def rest(path):
    req = urllib.request.Request(
        "https://api.github.com" + path,
        headers={"Authorization": f"Bearer {TOKEN}", "Accept": "application/vnd.github+json", "User-Agent": "reelix-indexer"},
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except Exception as e:
        print(f"! {path}: {e}")
        return None


def fetch_url(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "reelix-indexer"}), timeout=60) as r:
            return r.read()
    except Exception as e:
        print(f"! {url}: {e}")
        return None


# ---------------------------------------------------------------- yardımcılar

POST_FIELDS = """
  id number title body createdAt url closed
  category{ slug name }
  author{ login avatarUrl }
  reactionGroups{ content reactors{ totalCount } }
  comments(last:8){ totalCount nodes{
    id body createdAt author{ login avatarUrl }
    reactionGroups{ content reactors{ totalCount } }
    replies(first:3){ totalCount nodes{
      id body createdAt author{ login avatarUrl }
      reactionGroups{ content reactors{ totalCount } } } } } }
"""


def hearts(node):
    for g in node.get("reactionGroups") or []:
        if g["content"] == "HEART":
            return g["reactors"]["totalCount"]
    return 0


def comment(c):
    a = c.get("author") or {}
    return {
        "id": c["id"], "body": c["body"], "createdAt": c["createdAt"],
        "author": a.get("login", "ghost"), "avatarUrl": a.get("avatarUrl"), "likes": hearts(c),
    }


def media_url(body):
    m = MARKER.search(body) or ATTACH.search(body) or DIRECT.search(body)
    if m:
        return m.group(1) if m.re is MARKER else m.group(0)
    p = PHOTO.search(body)
    return p.group(1) if p else None


def poll_votes(node, body):
    if not POLL.search(body):
        return None
    out = {}
    for g in node.get("reactionGroups") or []:
        c = g.get("content")
        if c in POLL_REACTIONS:
            out[c] = g["reactors"]["totalCount"]
    return out


def to_entry(n, repo):
    body = n.get("body") or ""
    author = n.get("author") or {"login": "ghost", "avatarUrl": None}
    lang = LANG.search(body)
    entry = {
        "id": n["id"], "number": n["number"], "title": n["title"], "body": body,
        "createdAt": n["createdAt"], "url": n["url"], "repo": repo,
        "author": author["login"], "avatarUrl": author["avatarUrl"],
        "likes": hearts(n), "comments": n["comments"]["totalCount"],
        "lang": lang.group(1) if lang else None,
        "recentComments": [
            dict(comment(c), replies=[comment(x) for x in (c.get("replies") or {}).get("nodes", [])])
            for c in n["comments"]["nodes"]
        ],
    }
    pv = poll_votes(n, body)
    if pv is not None:
        entry["pollVotes"] = pv
    return entry


def is_post(n, owner):
    body = n.get("body") or ""
    if n.get("closed") or DELETED in body:
        return False
    if ((n.get("author") or {}).get("login") or "").lower() != owner.lower():
        return False  # kullanıcı depolarında sadece sahibinin açtığı gönderiler
    return media_url(body) is not None


# ---------------------------------------------------------------- kaynaklar

def load_state():
    raw = fetch_url(SITE_URL + "state.json.gz?t=" + str(int(time.time())))
    if raw:
        try:
            return json.loads(gzip.decompress(raw))
        except Exception as e:
            print(f"! önceki durum okunamadı: {e}")
    return {"posts": {}, "repos": {}, "views": {}, "users": {}}


def discover():
    """`reelix-media` konulu reels-media depolarının sahipleri."""
    owners, after = [], None
    for _ in range(10):  # arama en fazla 1000 sonuç verir
        d = gql("""query($a:String){ search(type:REPOSITORY, query:"topic:reelix-media fork:false sort:updated-desc", first:100, after:$a){
                     pageInfo{ hasNextPage endCursor } nodes{ ... on Repository { name owner{ login } } } } }""", {"a": after})
        s = d["search"]
        owners += [n["owner"]["login"] for n in s["nodes"] if n and n.get("name") == MEDIA_REPO]
        if not s["pageInfo"]["hasNextPage"]:
            break
        after = s["pageInfo"]["endCursor"]
    return list(dict.fromkeys(owners))


def legacy_posts():
    d = gql("""query($o:String!,$n:String!){ repository(owner:$o,name:$n){
               discussionCategories(first:50){ nodes{ id name slug } } } }""", {"o": OWNER, "n": NAME})
    cat = next((c["id"] for c in d["repository"]["discussionCategories"]["nodes"]
                if CATEGORY.lower() in (c["name"].lower(), c["slug"].lower())), None)
    if not cat:
        return []
    out, after = [], None
    while len(out) < LEGACY_MAX:
        d = gql("""query($o:String!,$n:String!,$c:ID!,$a:String){ repository(owner:$o,name:$n){
                   discussions(first:50, after:$a, categoryId:$c, orderBy:{field:CREATED_AT, direction:DESC}){
                     pageInfo{ hasNextPage endCursor } nodes{ %s } } } }""" % POST_FIELDS,
                {"o": OWNER, "n": NAME, "c": cat, "a": after})
        conn = d["repository"]["discussions"]
        for n in conn["nodes"]:
            body = n.get("body") or ""
            if n["closed"] or DELETED in body:
                continue
            out.append(to_entry(n, f"{OWNER}/{NAME}"))
        if not conn["pageInfo"]["hasNextPage"]:
            break
        after = conn["pageInfo"]["endCursor"]
    return out


def fetch_repos(owners):
    """Her depodan en yeni gönderiler (10'arlı toplu sorgu). {owner: [entry] | None (hata)}"""
    result = {}
    for i in range(0, len(owners), 10):
        chunk = owners[i:i + 10]
        q = "\n".join(
            f'r{j}: repository(owner:{json.dumps(o)}, name:"{MEDIA_REPO}") {{ '
            f'discussions(first:{POSTS_PER_REPO}, orderBy:{{field:CREATED_AT, direction:DESC}}) {{ nodes {{ {POST_FIELDS} }} }} }}'
            for j, o in enumerate(chunk)
        )
        try:
            d = gql("query {\n" + q + "\n}", partial=True)
        except RuntimeError as e:
            print(f"! depo grubu: {e}")
            continue
        for j, o in enumerate(chunk):
            repo = d.get(f"r{j}")
            if repo is None:
                result[o] = None  # depo silinmiş
                continue
            result[o] = [to_entry(n, f"{o}/{MEDIA_REPO}") for n in repo["discussions"]["nodes"] if is_post(n, o)]
    return result


def fetch_views(owner):
    """{indirme linki: sayı} veya None (okunamadı)."""
    counts, page = {}, 1
    while page <= 10:
        rels = rest(f"/repos/{owner}/{MEDIA_REPO}/releases?per_page=100&page={page}")
        if rels is None:
            return None
        for rel in rels:
            for a in rel.get("assets", []):
                counts[a["browser_download_url"]] = a.get("download_count", 0)
        if len(rels) < 100:
            break
        page += 1
    return counts


def fetch_users(logins):
    out = {}
    for i in range(0, len(logins), 40):
        chunk = logins[i:i + 40]
        q = "\n".join(
            f'u{j}: user(login: {json.dumps(l)}) {{ login name avatarUrl bio url followers{{totalCount}} following{{totalCount}} }}'
            for j, l in enumerate(chunk)
        )
        try:
            d = gql("query {\n" + q + "\n}", partial=True)
        except RuntimeError as e:
            print(f"! kullanıcı grubu: {e}")
            continue
        for u in d.values():
            if u:
                out[u["login"]] = {
                    "name": u["name"], "avatarUrl": u["avatarUrl"], "bio": u["bio"], "url": u["url"],
                    "followers": u["followers"]["totalCount"], "following": u["following"]["totalCount"],
                    "at": NOW.strftime(ISO),
                }
    return out


def ping_queue(ping_id):
    """
    Uygulama paylaşımdan sonra "Reelix ping" tartışmasına yorum atar; bu hem dizinleyiciyi hemen
    tetikler hem de kimin deposunun öncelikli okunacağını söyler. Bekleyen tüm pingler okunur
    (aynı anda gelen çalışmalar birbirini iptal etse bile kimse atlanmaz).
    Dönüş: (tartışma id, [ping atanlar], [yorum id'leri])
    """
    if ping_id:
        try:
            d = gql("""query($id:ID!){ node(id:$id){ ... on Discussion { id comments(first:100){ nodes{ id author{ login } } } } } }""",
                    {"id": ping_id})
            n = d.get("node")
            if n:
                cs = n["comments"]["nodes"]
                return n["id"], [c["author"]["login"] for c in cs if c.get("author")], [c["id"] for c in cs]
        except RuntimeError as e:
            print(f"! ping tartışması: {e}")
    # Yoksa oluştur (General kategorisinde)
    d = gql("""query($o:String!,$n:String!){ repository(owner:$o,name:$n){ id
               discussionCategories(first:50){ nodes{ id slug } }
               discussions(first:100, orderBy:{field:CREATED_AT, direction:ASC}){ nodes{ id title } } } }""",
            {"o": OWNER, "n": NAME})
    repo = d["repository"]
    found = next((x for x in repo["discussions"]["nodes"] if x["title"].startswith(PING_TITLE)), None)
    if found:
        return ping_queue(found["id"]) if not ping_id else (found["id"], [], [])
    cats = repo["discussionCategories"]["nodes"]
    cat = next((c["id"] for c in cats if c["slug"] == "general"), cats[0]["id"] if cats else None)
    if not cat:
        return None, [], []
    try:
        d = gql("""mutation($r:ID!,$c:ID!,$t:String!,$b:String!){ createDiscussion(input:{repositoryId:$r, categoryId:$c, title:$t, body:$b}){ discussion{ id } } }""",
                {"r": repo["id"], "c": cat, "t": PING_TITLE,
                 "b": "Reelix uygulaması bir gönderi paylaşınca buraya kısa bir yorum bırakır; dizin hemen güncellenir ve yorum silinir.\n\n"
                      "The Reelix app leaves a short comment here after publishing a post so the index updates right away; the comment is then removed."})
        return d["createDiscussion"]["discussion"]["id"], [], []
    except RuntimeError as e:
        print(f"! ping tartışması oluşturulamadı: {e}")
        return None, [], []


def load_blocked():
    try:
        with open("moderation/blocked.json", encoding="utf-8") as f:
            b = json.load(f)
        return {"users": sorted({u.lower() for u in b.get("users", [])}), "posts": sorted(set(b.get("posts", [])))}
    except FileNotFoundError:
        return {"users": [], "posts": []}


# ---------------------------------------------------------------- yazma

def write_shard(obj):
    data = json.dumps(obj, ensure_ascii=False, separators=(",", ":")).encode()
    name = "s/" + hashlib.sha1(data).hexdigest()[:16] + ".json"
    os.makedirs(os.path.join(SITE, "s"), exist_ok=True)
    with open(os.path.join(SITE, name), "wb") as f:
        f.write(data)
    return name


def public(p):
    return {k: v for k, v in p.items() if k not in ("repo",)}


def main():
    state = load_state()
    posts = state.get("posts", {})
    repos = state.get("repos", {})
    views_at = state.get("views", {})
    users = state.get("users", {})
    blocked = load_blocked()

    # 1) eski ortak depo (her çalışmada tamamı)
    legacy = legacy_posts()
    legacy_ids = {p["id"] for p in legacy}
    for pid in [k for k, v in posts.items() if v.get("repo") == f"{OWNER}/{NAME}" and k not in legacy_ids]:
        del posts[pid]
    for p in legacy:
        prev = posts.get(p["id"], {})
        p["views"] = prev.get("views", 0)
        posts[p["id"]] = p

    # 2) kullanıcı depoları: hiç okunmamışlar, sonra en uzun süredir okunmayanlar
    ping_id, pingers, ping_comments = ping_queue(state.get("ping"))
    pingers = list(dict.fromkeys(p for p in pingers if re.match(r"^[A-Za-z0-9-]{1,39}$", p)))
    # Arama yeni etiketlenen depoları geç görebilir; bilinenler ve ping atanlar da dahil edilir
    found = discover()
    owners = list(dict.fromkeys(found + list(repos.keys()) + pingers))
    for o in owners:
        repos.setdefault(o, "")
    order = sorted(owners, key=lambda o: repos.get(o, ""))
    first = {p.lower() for p in pingers}
    order = pingers + [o for o in order if o.lower() not in first]
    order = order[:REPOS_PER_RUN]
    fetched = fetch_repos(order)
    gone = set()
    for o, entries in fetched.items():
        if entries is None:
            gone.add(o.lower())
            continue
        repos[o] = NOW.strftime(ISO)
        repo = f"{o}/{MEDIA_REPO}".lower()
        ids = {e["id"] for e in entries}
        oldest = min((e["createdAt"] for e in entries), default=None)
        # Okunan aralıkta artık görünmeyenler silinmiş demektir
        for pid in [k for k, v in posts.items() if (v.get("repo") or "").lower() == repo and k not in ids
                    and (oldest is None or v["createdAt"] >= oldest)]:
            del posts[pid]
        for e in entries:
            e["views"] = posts.get(e["id"], {}).get("views", 0)
            posts[e["id"]] = e
    # Silinen depolar
    for pid in [k for k, v in posts.items() if (v.get("repo") or "").split("/")[0].lower() in gone
                and (v.get("repo") or "").lower() != f"{OWNER}/{NAME}".lower()]:
        del posts[pid]
    repos = {o: t for o, t in repos.items() if o.lower() not in gone}

    # 3) izlenme ve ölü medya (sırayla)
    media_owners = {}
    for p in posts.values():
        m = MEDIA_URL.match(media_url(p["body"]) or "")
        if m:
            media_owners.setdefault(m.group(1), []).append(p)
    for o in sorted(media_owners, key=lambda o: views_at.get(o, ""))[:VIEWS_PER_RUN]:
        counts = fetch_views(o)
        if counts is None:
            continue
        views_at[o] = NOW.strftime(ISO)
        for p in media_owners[o]:
            url = media_url(p["body"])
            if url in counts:
                p["views"] = counts[url]
            elif p["createdAt"] < (NOW - timedelta(hours=1)).strftime(ISO):
                posts.pop(p["id"], None)  # dosyası silinmiş

    # 4) saklama süresi ve üst sınır
    cutoff = (NOW - timedelta(days=RETENTION_DAYS)).strftime(ISO)
    alive = sorted((p for p in posts.values() if p["createdAt"] >= cutoff or p.get("repo") == f"{OWNER}/{NAME}"),
                   key=lambda p: p["createdAt"], reverse=True)[:MAX_POSTS]
    posts = {p["id"]: p for p in alive}

    # 5) engellenenler
    bu, bp = set(blocked["users"]), set(blocked["posts"])
    shown = [p for p in alive if p["author"].lower() not in bu and p["id"] not in bp and p["url"] not in bp]

    # 6) profiller (sırayla tazelenir)
    authors = sorted({p["author"] for p in shown if p["author"] != "ghost"})
    stale = sorted((a for a in authors), key=lambda a: (users.get(a) or {}).get("at", ""))[:USERS_PER_RUN]
    users.update(fetch_users(stale))
    shown_users = {a: {k: v for k, v in users[a].items() if k != "at"} for a in authors if a in users}

    # 7) parçalar
    manifest = {"v": 2, "generated": NOW.strftime(ISO), "count": len(shown)}
    manifest["recent"] = write_shard({"reels": [public(p) for p in shown[:RECENT_N]]})
    langs = {}
    for p in shown:
        if p.get("lang"):
            langs.setdefault(p["lang"], []).append(p)
    manifest["langs"] = {l: write_shard({"reels": [public(p) for p in ps[:LANG_N]]}) for l, ps in sorted(langs.items())}
    days = {}
    for p in shown[RECENT_N:]:
        days.setdefault(p["createdAt"][:10], []).append(p)
    manifest["days"] = [
        {"d": d, "f": write_shard({"reels": [public(p) for p in ps[:DAY_CAP]]}), "n": len(ps)}
        for d, ps in sorted(days.items(), reverse=True)
    ]
    manifest["users"] = write_shard({"reels": [], "users": shown_users})
    manifest["blocked"] = blocked
    if ping_id:
        manifest["ping"] = ping_id

    with open(os.path.join(SITE, "manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, separators=(",", ":"))
    # Eski uygulama sürümleri için
    legacy_feed = {"version": 1, "generatedAt": manifest["generated"], "repo": f"{OWNER}/{NAME}",
                   "reels": [public(p) for p in shown[:LEGACY_FEED_N]],
                   "users": {a: u for a, u in shown_users.items() if any(p["author"] == a for p in shown[:LEGACY_FEED_N])}}
    with open(os.path.join(SITE, "feed.json"), "w", encoding="utf-8") as f:
        json.dump(legacy_feed, f, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(SITE, "state.json.gz"), "wb") as f:
        f.write(gzip.compress(json.dumps(
            {"posts": posts, "repos": repos, "views": views_at, "users": users, "ping": ping_id}, separators=(",", ":")).encode()))
    # İşlenen ping yorumları yayından sonra silinir (pages.yml → cleanup-ping)
    if os.environ.get("GITHUB_OUTPUT"):
        with open(os.environ["GITHUB_OUTPUT"], "a") as f:
            f.write("ping_comments=" + " ".join(ping_comments) + "\n")

    print(f"{len(shown)} gönderi ({len(legacy)} eski depoda), {len(owners)} kullanıcı deposu "
          f"({len(fetched)} okundu, {len(pingers)} ping), {len(manifest['days'])} gün parçası, {len(langs)} dil, {points_used} GraphQL isteği")


if __name__ == "__main__":
    main()
