#!/usr/bin/env python3
"""
Reelix akışını herkese açık bir JSON dosyasına aktarır (_site/feed.json).

GitHub'ın Discussions API'si giriş gerektirdiği için giriş yapmamış kullanıcılar
(uygulamadaki misafir modu ve web sitesi) akışı bu dosyadan okur.
GitHub Pages üzerinden yayınlanır.
"""
import json
import os
import re
import sys
import urllib.request
from datetime import datetime, timezone

TOKEN = os.environ["GITHUB_TOKEN"]
OWNER, NAME = os.environ["GITHUB_REPOSITORY"].split("/")
CATEGORY = os.environ.get("REELS_CATEGORY", "Reels")
OUT = os.environ.get("OUT_DIR", "_site")
MAX_REELS = int(os.environ.get("MAX_REELS", "600"))
COMMENTS_PER_REEL = 30

# Uygulamadaki ReelFormat ile aynı kurallar
MARKER = re.compile(r"<!--\s*reel:(\S+?)\s*-->")
THUMB = re.compile(r"<!--\s*thumb:(\S+?)\s*-->")
ATTACHMENT = re.compile(r"https://github\.com/user-attachments/assets/[0-9a-fA-F-]+")
DIRECT = re.compile(r"https?://[^\s)\"'<>]+?\.(?:mp4|webm|mov|m4v)(?:\?[^\s)\"'<>]*)?", re.I)
HTML = re.compile(r"<video[^>]*>.*?</video>|<[^>]+>", re.S)
MD_IMAGE = re.compile(r"!\[[^\]]*]\([^)]*\)")
EMPTY_LINK = re.compile(r"\[[^\]]*]\(\s*\)")


def gql(query, variables):
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=json.dumps({"query": query, "variables": variables}).encode(),
        headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json", "User-Agent": "reelix-export"},
    )
    with urllib.request.urlopen(req, timeout=90) as r:
        data = json.load(r)
    if data.get("errors"):
        raise RuntimeError(data["errors"][0].get("message"))
    return data["data"]


def video_of(body):
    m = MARKER.search(body)
    if m:
        return m.group(1)
    m = ATTACHMENT.search(body) or DIRECT.search(body)
    return m.group(0) if m else None


def caption_of(body, title):
    t = MARKER.sub("", body)
    t = THUMB.sub("", t)
    t = MD_IMAGE.sub("", t)
    t = ATTACHMENT.sub("", t)
    t = DIRECT.sub("", t)
    t = HTML.sub("", t)
    t = EMPTY_LINK.sub("", t)
    t = t.replace("🎬", "")
    lines = [l.strip() for l in t.splitlines() if l.strip()]
    return "\n".join(lines) or (title or "")


def hearts(groups):
    for g in groups or []:
        if g["content"] == "HEART":
            return g["reactors"]["totalCount"]
    return 0


def author(a):
    a = a or {}
    return a.get("login") or "ghost", a.get("avatarUrl")


def main():
    d = gql(
        """query($o:String!,$n:String!){ repository(owner:$o,name:$n){
             discussionCategories(first:50){ nodes{ id name slug } } } }""",
        {"o": OWNER, "n": NAME},
    )
    cat = next(
        (c["id"] for c in d["repository"]["discussionCategories"]["nodes"]
         if CATEGORY.lower() in (c["name"].lower(), c["slug"].lower())),
        None,
    )
    if not cat:
        sys.exit(f'"{CATEGORY}" kategorisi bulunamadı')

    reels, after = [], None
    while len(reels) < MAX_REELS:
        d = gql(
            """query($o:String!,$n:String!,$c:ID!,$a:String,$k:Int!){ repository(owner:$o,name:$n){
                 discussions(first:40, after:$a, categoryId:$c, orderBy:{field:CREATED_AT, direction:DESC}){
                   pageInfo{ hasNextPage endCursor }
                   nodes{
                     id number title body createdAt url closed
                     author{ login avatarUrl }
                     reactionGroups{ content reactors{ totalCount } }
                     comments(last:$k){
                       totalCount
                       nodes{ id body createdAt author{ login avatarUrl }
                              reactionGroups{ content reactors{ totalCount } } }
                     }
                   } } } }""",
            {"o": OWNER, "n": NAME, "c": cat, "a": after, "k": COMMENTS_PER_REEL},
        )
        conn = d["repository"]["discussions"]
        for n in conn["nodes"]:
            if n["closed"]:
                continue  # temizlik botunun kapattıkları (video silinmiş)
            body = n["body"] or ""
            video = video_of(body)
            if not video:
                continue
            login, avatar = author(n["author"])
            comments = []
            for c in n["comments"]["nodes"]:
                cl, ca = author(c["author"])
                comments.append({
                    "id": c["id"], "author": cl, "avatar": ca, "body": c["body"] or "",
                    "createdAt": c["createdAt"], "likes": hearts(c["reactionGroups"]),
                })
            th = THUMB.search(body)
            reels.append({
                "id": n["id"], "number": n["number"], "title": n["title"],
                "caption": caption_of(body, n["title"]),
                "video": video, "thumb": th.group(1) if th else None,
                "url": n["url"], "author": login, "avatar": avatar, "createdAt": n["createdAt"],
                "likes": hearts(n["reactionGroups"]), "commentCount": n["comments"]["totalCount"],
                "comments": comments,
            })
        if not conn["pageInfo"]["hasNextPage"]:
            break
        after = conn["pageInfo"]["endCursor"]

    feed = {
        "version": 1,
        "generatedAt": datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z"),
        "repo": f"{OWNER}/{NAME}",
        "reels": reels[:MAX_REELS],
    }
    os.makedirs(OUT, exist_ok=True)
    with open(os.path.join(OUT, "feed.json"), "w", encoding="utf-8") as f:
        json.dump(feed, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(feed['reels'])} reel dışa aktarıldı -> {OUT}/feed.json")


if __name__ == "__main__":
    main()
