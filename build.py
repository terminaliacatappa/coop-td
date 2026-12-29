#!/usr/bin/env python3
"""Joins src/index.src.html, the sprites and src/peerjs.min.js (PeerJS 1.5.5, MIT) into index.html, and writes room.json."""
import base64, hashlib, json, re
from pathlib import Path
r = Path(__file__).parent
page = (r / "src/index.src.html").read_text()
page = page.replace("/*PEERJS*/", (r / "src/peerjs.min.js").read_text().split("//# sourceMappingURL")[0])
page = page.replace("/*KETAPANG*/", (r / "src/theket.js").read_text())
page = page.replace("/*WORLDS*/", (r / "src/worlds.js").read_text())
page = page.replace("/*PLAYERS*/", (r / "src/players.js").read_text())
page = page.replace("/*ACCOUNT*/", (r / "src/account.js").read_text())
page = page.replace("/*SYNC*/", (r / "src/sync.js").read_text())
page = page.replace("/*COACH*/", (r / "src/coach.js").read_text())
page = page.replace("/*MUSIC*/", (r / "src/music.js").read_text())
page = page.replace("/*SOUNDS*/", (r / "src/pods.js").read_text() + (r / "src/sfx.js").read_text())
page = page.replace("/*LURES*/", (r / "src/lures.js").read_text())
page = page.replace("/*HEAVEN*/", (r / "src/theket.json").read_text())
page = page.replace("/*THEKET*/", base64.b64encode((r / "src/theket.webp").read_bytes()).decode())
cats = (r / "tools/animals/draw.js").read_text().split("/* ---------- monkeys ---------- */")[0]
page = page.replace("/*RESERVE_ART*/", (r / "src/reserve-art.js").read_text())
page = page.replace("/*VOID_SHEET*/", (r / "src/void.js").read_text().replace("/*CAT_PAINTER*/", cats))
page = page.replace("/*ATLAS*/", (r / "src/sprites.json").read_text())
page = page.replace("/*ZOO*/", (r / "src/animals.json").read_text())
page = page.replace("/*GROVE*/", (r / "src/grove.json").read_text())
page = page.replace("/*GROVES*/", base64.b64encode((r / "src/grove.webp").read_bytes()).decode())
page = page.replace("/*FOLK*/", (r / "src/humans.json").read_text())
page = page.replace("/*HUMANS*/", base64.b64encode((r / "src/humans.webp").read_bytes()).decode())
page = page.replace("/*ANIMALS*/", base64.b64encode((r / "src/animals.webp").read_bytes()).decode())
page = page.replace("/*SPRITES*/", base64.b64encode((r / "src/sprites.webp").read_bytes()).decode())
# Shown under the menu after the room number, so players can compare: the same four signs mean the same build
page = page.replace("/*BUILD*/", hashlib.sha256(page.encode()).hexdigest()[:4])
(r / "index.html").write_text(page)
# The room number that is live, for pages that a phone has kept: see liveRoom()
(r / "room.json").write_text(json.dumps({"room": int(re.search(r"const PRE='samsara-coop-td-(\d+)-'", page)[1])}) + "\n")
