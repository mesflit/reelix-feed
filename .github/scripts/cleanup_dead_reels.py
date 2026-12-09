#!/usr/bin/env python3
"""
Reelix temizlik botu.

"Reels" kategorisindeki açık Discussion'ların video ve fotoğraf linklerini kontrol eder.
Video silinmişse ya da fotoğraf gönderisinin bütün fotoğrafları silinmişse (HTTP 404/410)
Discussion'a bir not bırakır ve "Outdated" olarak kapatır.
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
PHOTO = re.compile(r"<!--\s*photo:(\S+?)\s*-->")
DIRECT = re.compile(r"https?://[^\s)\"'<>]+?\.(?:mp4|webm|mov|m4v)(?:\?[^\s)\"'<>]*)?", re.I)

NOTE = (
    "🤖 Bu reelin {what} artık ulaşılamıyor (HTTP {code}). "
    "Paylaşan kişi dosyayı ya da `reels-media` deposunu silmiş olabilir, "
    "bu yüzden gönderi akıştan kaldırıldı.\n\n"
    "Dosya geri yüklenirse bu tartışma yeniden açılabilir."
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


def is_gone(url):
    """404/410 ise (yanlış alarm olmasın diye iki kez sorarak) HTTP kodunu, değilse None döner.
    Ağ hatasında "unknown" döner."""
    code = status_of(url)
    if code in (404, 410):
        time.sleep(3)
        code = status_of(url)
    if code is None:
        return "unknown"
    return code if code in (404, 410) else None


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


def close(discussion_id, code, what):
    gql(
        """mutation($id:ID!,$b:String!){
             addDiscussionComment(input:{discussionId:$id, body:$b}){ comment{ id } } }""",
        {"id": discussion_id, "b": NOTE.format(code=code, what=what)},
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
        body = d["body"] or ""
        if "<!-- reelix:deleted -->" in body:
            continue  # sahibi silmiş, silme botu halledecek
        author = (d["author"] or {}).get("login", "ghost")
        video = extract_video(body)
        photos = PHOTO.findall(body)
        if not video and not photos:
            continue
        checked += 1

        if video:
            gone, what = is_gone(video), "videosuna"
        else:
            # Fotoğraf gönderisi: hepsi silinmişse kapat (biri bile duruyorsa gönderi hâlâ görünür)
            results = [is_gone(u) for u in photos]
            what = "fotoğraflarına"
            if "unknown" in results:
                gone = "unknown"
            elif all(r in (404, 410) for r in results):
                gone = results[0]
            else:
                gone = None

        if gone == "unknown":
            unknown += 1
        elif gone:
            print(f"#{d['number']} @{author}: dosya yok ({gone}) -> kapatılıyor")
            if not DRY_RUN:
                close(d["id"], gone, what)
            closed.append(d)
        else:
            print(f"#{d['number']} @{author}: OK")
        time.sleep(0.3)

    summary = [
        "## Reelix temizlik",
        "",
        f"- Kontrol edilen reel: **{checked}**",
        f"- Kapatılan (video/fotoğraflar silinmiş): **{len(closed)}**" + (" _(deneme modu, hiçbir şey kapatılmadı)_" if DRY_RUN else ""),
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
