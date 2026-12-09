#!/usr/bin/env python3
"""Şikâyet issue'larındaki moderatör komutlarını uygular (moderation/README.md)."""
import json
import os
import re
import subprocess
import sys

event = json.load(open(os.environ["GITHUB_EVENT_PATH"], encoding="utf-8"))
issue, cmt = event["issue"], event["comment"]
actor = cmt["user"]["login"]
mods = {m.lower() for m in json.load(open("moderation/moderators.json"))["moderators"]}


def out(key, value):
    with open(os.environ["GITHUB_OUTPUT"], "a", encoding="utf-8") as f:
        f.write(f"{key}<<EOF\n{value}\nEOF\n")


if actor.lower() not in mods:
    print(f"{actor} moderatör değil")
    sys.exit(0)

line = (cmt["body"] or "").strip().splitlines()[0].strip() if (cmt["body"] or "").strip() else ""
m = re.match(r"^/(hide|block|unblock|dismiss)\b\s*@?([A-Za-z0-9-]{1,39})?\s*$", line)
if not m:
    sys.exit(0)
cmd, target = m.group(1), m.group(2)
reports = re.findall(r"<!--\s*reelix-report post=(\S+) user=([A-Za-z0-9-]+)\s*-->", issue.get("body") or "")
post, user = reports[-1] if reports else (None, None)

path = "moderation/blocked.json"
blocked = json.load(open(path, encoding="utf-8"))
users = {u.lower() for u in blocked.get("users", [])}
posts = set(blocked.get("posts", []))

if cmd == "hide":
    if not post:
        out("reply", "Bu issue'da şikâyet edilen gönderi bilgisi yok.")
        sys.exit(0)
    posts.add(post)
    msg = f"Gönderi akıştan kaldırıldı (`{post}`)."
elif cmd == "block":
    who = (target or user or "").lower()
    if not who:
        out("reply", "Engellenecek hesap belirtilmedi: `/block kullanici`")
        sys.exit(0)
    users.add(who)
    msg = f"`{who}` hesabının bütün gönderileri kaldırıldı."
elif cmd == "unblock":
    who = (target or user or "").lower()
    users.discard(who)
    msg = f"`{who}` hesabının engeli kaldırıldı."
else:
    msg = "İşlem yapılmadan kapatıldı."

if cmd != "dismiss":
    with open(path, "w", encoding="utf-8") as f:
        json.dump({"users": sorted(users), "posts": sorted(posts)}, f, indent=2, ensure_ascii=False)
        f.write("\n")
out("reply", msg + f" — @{actor}\n\nDizin birkaç dakika içinde güncellenir.")
out("changed", "true" if cmd != "dismiss" else "false")
