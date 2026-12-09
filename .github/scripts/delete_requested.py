#!/usr/bin/env python3
"""
Sahibi tarafından silinmek istenen gönderileri GitHub'dan tamamen siler.

GitHub'da normal kullanıcılar Discussion silemiyor, sadece düzenleyebiliyor.
Reelix uygulaması "sil" denince gönderinin içeriğini DELETED_MARKER ile değiştirir.
Bu betik (yönetici yetkili GITHUB_TOKEN ile) işaretli gönderileri siler.

Güvenlik: sadece son düzenleyeni gönderinin sahibi olan gönderiler silinir.
Başkası (ör. bir moderatör) işareti koyduysa silinmez.
"""
import json
import os
import sys
import urllib.request

TOKEN = os.environ["GITHUB_TOKEN"]
OWNER, NAME = os.environ["GITHUB_REPOSITORY"].split("/")
CATEGORY = os.environ.get("REELS_CATEGORY", "Reels")
MARKER = "<!-- reelix:deleted -->"


def gql(query, variables=None):
    req = urllib.request.Request(
        "https://api.github.com/graphql",
        data=json.dumps({"query": query, "variables": variables or {}}).encode(),
        headers={"Authorization": f"Bearer {TOKEN}", "Content-Type": "application/json", "User-Agent": "reelix-delete"},
    )
    with urllib.request.urlopen(req, timeout=60) as r:
        data = json.load(r)
    if data.get("errors"):
        raise RuntimeError(data["errors"][0].get("message"))
    return data["data"]


def category_id():
    d = gql("""query($o:String!,$n:String!){ repository(owner:$o,name:$n){
                 discussionCategories(first:50){ nodes{ id name slug } } } }""", {"o": OWNER, "n": NAME})
    for c in d["repository"]["discussionCategories"]["nodes"]:
        if CATEGORY.lower() in (c["name"].lower(), c["slug"].lower()):
            return c["id"]
    sys.exit(f'"{CATEGORY}" kategorisi bulunamadı')


def main():
    cat, after, deleted = category_id(), None, []
    while True:
        d = gql("""query($o:String!,$n:String!,$c:ID!,$a:String){ repository(owner:$o,name:$n){
                     discussions(first:50, after:$a, categoryId:$c){
                       pageInfo{ hasNextPage endCursor }
                       nodes{ id number body author{ login } editor{ login } } } } }""",
                {"o": OWNER, "n": NAME, "c": cat, "a": after})
        conn = d["repository"]["discussions"]
        for n in conn["nodes"]:
            if MARKER not in (n["body"] or ""):
                continue
            author = (n["author"] or {}).get("login")
            editor = (n["editor"] or {}).get("login")
            if not author or author != editor:
                print(f"#{n['number']}: işaret sahibinden değil (yazar {author}, düzenleyen {editor}) -> atlandı")
                continue
            gql("mutation($id:ID!){ deleteDiscussion(input:{id:$id}){ discussion{ id } } }", {"id": n["id"]})
            print(f"#{n['number']} @{author}: silindi")
            deleted.append(n["number"])
        if not conn["pageInfo"]["hasNextPage"]:
            break
        after = conn["pageInfo"]["endCursor"]
    summary = f"## Reelix silme\n\n- Sahibinin isteğiyle silinen gönderi: **{len(deleted)}** {deleted or ''}\n"
    print(summary)
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        open(os.environ["GITHUB_STEP_SUMMARY"], "a").write(summary)


if __name__ == "__main__":
    main()
