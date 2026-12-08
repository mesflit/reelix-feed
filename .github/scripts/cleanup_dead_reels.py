#!/usr/bin/env python3
"""
Reelix temizlik botu.

"Reels" kategorisindeki açık Discussion'ların video linklerini kontrol eder.
Video silinmişse (HTTP 404/410) Discussion'a bir not bırakır ve "Outdated" olarak kapatır.
Reelix uygulaması kapalı Discussion'ları akışta göstermez.

Silmez, sadece kapatır: video geri gelirse Discussion elle yeniden açılabilir.
"""
import json
import os
import re
import sys
import time
import urllib.error
import urllib.request

TOKEN = os.environ["GITHUB_TOKEN"]
OWNER, NAME = os.environ["GITHUB_REPOSITORY"].split("/")
CATEGORY = os.environ.get("REELS_CATEGORY", "Reels")
DRY_RUN = os.environ.get("DRY_RUN", "false").lower() == "true"

MARKER = re.compile(r"<!--\s*reel:(\S+?)\s*-->")
ATTACHMENT = re.compile(r"https://github\.com/user-attachments/assets/[0-9a-fA-F-]+")
DIRECT = re.compile(r"https?://[^\s)\"'<>]+?\.(?:mp4|webm|mov|m4v)(?:\?[^\s)\"'<>]*)?", re.I)

NOTE = (
    "🤖 Bu reelin videosuna artık ulaşılamıyor (HTTP {code}). "
    "Paylaşan kişi videoyu ya da `reels-media` deposunu silmiş olabilir, "
    "bu yüzden gönderi akıştan kaldırıldı.\n\n"
    "Video geri yüklenirse bu tartışma yeniden açılabilir."
)


def gql(query, variables=None):
    body = json.dumps({"query": query, "variables": variables or {}}).encode()
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=body,
        headers={
            "Authorization": f"Bearer {TOKEN}",
            "Content-Type": "application/json",
            "User-Agent": "reelix-cleanup",
        },
    )
    with urllib.request.urlopen(req, timeout=60) as r:
        data = json.load(r)
    if data.get("errors"):
        raise RuntimeError(data["errors"][0].get("message", "GraphQL hatası"))
    return data["data"]


def extract_video(body):
    m = MARKER.search(body)
    if m:
        return m.group(1)
    m = ATTACHMENT.search(body) or DIRECT.search(body)
    return m.group(0) if m else None


def status_of(url):
    """Videonun HTTP durumu. Sadece ilk baytı ister, videoyu indirmez.
    Ağ hatasında None döner (o zaman hiçbir şey kapatılmaz)."""
    req = urllib.request.Request(url, headers={"Range": "bytes=0-0", "User-Agent": "reelix-cleanup"})
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except Exception as e:  # zaman aşımı, DNS vb.
        print(f"  ! ağ hatası: {e}")
        return None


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


def open_reels(cat):
    after = None
    while True:
        d = gql(
            """query($o:String!,$n:String!,$c:ID!,$a:String){ repository(owner:$o,name:$n){
                 discussions(first:50, after:$a, categoryId:$c){
                   pageInfo{ hasNextPage endCursor }
                   nodes{ id number url closed body author{ login } } } } }""",
            {"o": OWNER, "n": NAME, "c": cat, "a": after},
        )
        conn = d["repository"]["discussions"]
        for n in conn["nodes"]:
            if not n["closed"]:
                yield n
        if not conn["pageInfo"]["hasNextPage"]:
            return
        after = conn["pageInfo"]["endCursor"]


def close(discussion_id, code):
    gql(
        """mutation($id:ID!,$b:String!){
             addDiscussionComment(input:{discussionId:$id, body:$b}){ comment{ id } } }""",
        {"id": discussion_id, "b": NOTE.format(code=code)},
    )
    gql(
        """mutation($id:ID!){
             closeDiscussion(input:{discussionId:$id, reason:OUTDATED}){ discussion{ id } } }""",
        {"id": discussion_id},
    )


def main():
    cat = category_id()
    checked, closed, unknown = 0, [], 0
    for d in open_reels(cat):
        url = extract_video(d["body"] or "")
        if not url:
            continue
        checked += 1
        code = status_of(url)
        if code in (404, 410):
            time.sleep(3)
            code = status_of(url)  # yanlış alarm olmasın diye bir kez daha
        author = (d["author"] or {}).get("login", "ghost")
        if code in (404, 410):
            print(f"#{d['number']} @{author}: video yok ({code}) -> kapatılıyor")
            if not DRY_RUN:
                close(d["id"], code)
            closed.append(d)
        elif code is None:
            unknown += 1
        else:
            print(f"#{d['number']} @{author}: {code} OK")
        time.sleep(0.3)

    summary = [
        "## Reelix temizlik",
        "",
        f"- Kontrol edilen reel: **{checked}**",
        f"- Kapatılan (video silinmiş): **{len(closed)}**" + (" _(deneme modu, hiçbir şey kapatılmadı)_" if DRY_RUN else ""),
        f"- Ağ hatası yüzünden atlanan: **{unknown}**",
    ]
    for d in closed:
        summary.append(f"  - [#{d['number']}]({d['url']})")
    text = "\n".join(summary)
    print(text)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "a") as f:
            f.write(text + "\n")


if __name__ == "__main__":
    main()
