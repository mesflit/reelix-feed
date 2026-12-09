#!/usr/bin/env python3
"""
Herkese açık akış dosyası (feed.json) üretir.

GitHub'ın GraphQL API'si giriş yapmadan Discussions okumaya izin vermiyor.
Bu betik Action içinde GITHUB_TOKEN ile bütün açık reelleri okur ve statik bir
JSON'a yazar. Reelix uygulaması (giriş yapılmamışken) ve web sürümü bu dosyayı kullanır.

Çıktı: site/feed.json
"""
import json
import os
import re
import sys
import time
import urllib.request
from datetime import datetime, timezone

TOKEN = os.environ["GITHUB_TOKEN"]
OWNER, NAME = os.environ["GITHUB_REPOSITORY"].split("/")
CATEGORY = os.environ.get("REELS_CATEGORY", "Reels")
OUT = os.environ.get("FEED_OUT", "site/feed.json")
MAX_REELS = int(os.environ.get("MAX_REELS", "1000"))
COMMENTS_PER_REEL = 30
REPLIES_PER_COMMENT = 10

# Uygulamadaki ReelFormat ile aynı kurallar
MARKER = re.compile(r"<!--\s*reel:(\S+?)\s*-->")
PHOTO = re.compile(r"<!--\s*photo:(\S+?)\s*-->")
ATTACH = re.compile(r"https://github\.com/user-attachments/assets/[0-9a-fA-F-]+")
DIRECT = re.compile(r"https?://[^\s)\"'<>]+?\.(?:mp4|webm|mov|m4v)(?:\?[^\s)\"'<>]*)?", re.I)
MEDIA_URL = re.compile(r"https://github\.com/([^/]+)/reels-media/releases/download/")


def gql(query, variables=None, attempt=0):
    body = json.dumps({"query": query, "variables": variables or {}}).encode()
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=body,
        headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json", "User-Agent": "reelix-feed"},
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            data = json.load(r)
    except Exception:
        if attempt < 2:
            time.sleep(5)
            return gql(query, variables, attempt + 1)
        raise
    if data.get("errors"):
        raise RuntimeError(data["errors"][0].get("message"))
    return data["data"]


def category_id():
    d = gql(
        """query($o:String!,$n:String!){ repository(owner:$o,name:$n){
             discussionCategories(first:50){ nodes{ id name slug } } } }""",
        {"o": OWNER, "n": NAME},
    )
    for c in d["repository"]["discussionCategories"]["nodes"]:
        if CATEGORY.lower() in (c["name"].lower(), c["slug"].lower()):
            return c["id"]
    sys.exit(f'"{CATEGORY}" kategorisi bulunamadı')


REEL_QUERY = """
query($o:String!,$n:String!,$c:ID!,$a:String,$k:Int!,$r:Int!){ repository(owner:$o,name:$n){
  discussions(first:50, after:$a, categoryId:$c, orderBy:{field:CREATED_AT, direction:DESC}){
    pageInfo{ hasNextPage endCursor }
    nodes{
      id number title body createdAt url closed
      author{ login avatarUrl }
      comments(last:$k){ totalCount nodes{
        id body createdAt author{ login avatarUrl }
        reactionGroups{ content reactors{ totalCount } }
        replies(first:$r){ totalCount nodes{
          id body createdAt author{ login avatarUrl }
          reactionGroups{ content reactors{ totalCount } } } } } }
      reactionGroups{ content reactors{ totalCount } }
    } } } }
"""


def hearts(node):
    for g in node.get("reactionGroups") or []:
        if g["content"] == "HEART":
            return g["reactors"]["totalCount"]
    return 0


def comment(c):
    return {
        "id": c["id"],
        "body": c["body"],
        "createdAt": c["createdAt"],
        "author": (c["author"] or {}).get("login", "ghost"),
        "avatarUrl": (c["author"] or {}).get("avatarUrl"),
        "likes": hearts(c),
    }


def rest(path):
    req = urllib.request.Request(
        "https://api.github.com" + path,
        headers={"Authorization": f"Bearer {TOKEN}", "Accept": "application/vnd.github+json", "User-Agent": "reelix-feed"},
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            return json.load(r)
    except Exception as e:
        print(f"! {path}: {e}")
        return None


def media_url(body):
    m = MARKER.search(body) or ATTACH.search(body) or DIRECT.search(body)
    if m:
        return m.group(1) if m.re is MARKER else m.group(0)
    p = PHOTO.search(body)
    return p.group(1) if p else None


def add_views(reels_list):
    """İzlenme ≈ videonun (fotoğraf gönderisinde ilk fotoğrafın) indirme sayısı.
    GitHub her release dosyasının kaç kez indirildiğini sayıyor."""
    counts = {}
    owners = set()
    for r in reels_list:
        u = media_url(r["body"] or "")
        m = MEDIA_URL.match(u or "")
        if m:
            owners.add(m.group(1))
    for owner in sorted(owners):
        page = 1
        while page <= 10:
            rels = rest(f"/repos/{owner}/reels-media/releases?per_page=100&page={page}")
            if not rels:
                break
            for rel in rels:
                for a in rel.get("assets", []):
                    counts[a["browser_download_url"]] = a.get("download_count", 0)
            if len(rels) < 100:
                break
            page += 1
    for r in reels_list:
        r["views"] = counts.get(media_url(r["body"] or ""), 0)


def reels():
    cat = category_id()
    after, out = None, []
    while len(out) < MAX_REELS:
        d = gql(REEL_QUERY, {"o": OWNER, "n": NAME, "c": cat, "a": after, "k": COMMENTS_PER_REEL, "r": REPLIES_PER_COMMENT})
        conn = d["repository"]["discussions"]
        for n in conn["nodes"]:
            if n["closed"] or "<!-- reelix:deleted -->" in (n["body"] or ""):
                continue  # kapatılmış (dosya silinmiş) veya sahibi silmiş  # temizlik botunun kapattıkları (video silinmiş)
            author = n["author"] or {"login": "ghost", "avatarUrl": None}
            out.append({
                "id": n["id"],
                "number": n["number"],
                "title": n["title"],
                "body": n["body"],
                "createdAt": n["createdAt"],
                "url": n["url"],
                "author": author["login"],
                "avatarUrl": author["avatarUrl"],
                "likes": hearts(n),
                "comments": n["comments"]["totalCount"],
                "recentComments": [
                    dict(comment(c), replies=[comment(x) for x in (c.get("replies") or {}).get("nodes", [])])
                    for c in n["comments"]["nodes"]
                ],
            })
        if not conn["pageInfo"]["hasNextPage"]:
            break
        after = conn["pageInfo"]["endCursor"]
    return out[:MAX_REELS]


def users(logins):
    """Reel paylaşanların herkese açık profil bilgileri (toplu sorgu)."""
    out = {}
    logins = [l for l in sorted(set(logins)) if l and l != "ghost"]
    for i in range(0, len(logins), 40):
        chunk = logins[i:i + 40]
        fields = "\n".join(
            f'u{j}: user(login: {json.dumps(l)}) {{ login name avatarUrl bio url followers{{totalCount}} following{{totalCount}} }}'
            for j, l in enumerate(chunk)
        )
        try:
            d = gql("query {\n" + fields + "\n}")
        except RuntimeError as e:  # silinmiş hesap vb.
            print(f"! kullanıcı sorgusu: {e}")
            continue
        for u in d.values():
            if not u:
                continue
            out[u["login"]] = {
                "name": u["name"],
                "avatarUrl": u["avatarUrl"],
                "bio": u["bio"],
                "url": u["url"],
                "followers": u["followers"]["totalCount"],
                "following": u["following"]["totalCount"],
            }
    return out


def main():
    rs = reels()
    add_views(rs)
    feed = {
        "version": 1,
        "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "repo": f"{OWNER}/{NAME}",
        "reels": rs,
        "users": users([r["author"] for r in rs]),
    }
    os.makedirs(os.path.dirname(OUT) or ".", exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(feed, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(rs)} reel, {len(feed['users'])} kullanıcı -> {OUT} ({os.path.getsize(OUT)} bayt)")


if __name__ == "__main__":
    main()
