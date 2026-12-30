#!/usr/bin/env python3
"""Joins src/index.src.html, the sprites and src/peerjs.min.js (PeerJS 1.5.5, MIT) into index.html, and writes room.json."""
import base64, hashlib, json, re, shutil, subprocess
from pathlib import Path
r = Path(__file__).parent
page = (r / "src/index.src.html").read_text()
page = page.replace("/*PEERJS*/", (r / "src/peerjs.min.js").read_text().split("//# sourceMappingURL")[0])
page = page.replace("/*KETAPANG*/", (r / "src/theket.js").read_text())
page = page.replace("/*FRED3D*/", (r / "src/fred3d.js").read_text().replace("/*FREDDIE*/", "src/freddie.glb?v=" + hashlib.sha256((r / "src/freddie.glb").read_bytes()).hexdigest()[:12]))
page = page.replace("/*WORLDS*/", (r / "src/worlds.js").read_text())
# Without its comments: tools/startup.test.mjs keeps the page under 1.6 MB
page = page.replace("/*MONSOON*/", re.sub(r"(?m)^ */\*.*?\*/\n|   // [^\n]*", "", (r / "src/monsoon.js").read_text(), flags=re.S).replace("\n\n", "\n"))
page = page.replace("/*EXTRAS*/", (r / "src/extras.js").read_text())
page = page.replace("/*PLAYERS*/", (r / "src/players.js").read_text())
page = page.replace("/*ACCOUNT*/", (r / "src/account.js").read_text())
page = page.replace("/*SYNC*/", (r / "src/sync.js").read_text())
page = page.replace("/*PARK*/", (r / "src/park.js").read_text())
page = page.replace("/*COACH*/", (r / "src/coach.js").read_text())
page = page.replace("/*MUSIC*/", (r / "src/music.js").read_text() + (r / "src/godtree.js").read_text())
page = page.replace("/*SOUNDS*/", (r / "src/pods.js").read_text() + (r / "src/sfx.js").read_text())
page = page.replace("/*LURES*/", (r / "src/lures.js").read_text())
page = page.replace("/*HEAVEN*/", (r / "src/theket.json").read_text())

cats = (r / "tools/animals/draw.js").read_text().split("/* ---------- monkeys ---------- */")[0]
page = page.replace("/*RESERVE_ART*/", (r / "src/reserve-art.js").read_text())
page = page.replace("/*VOID_SHEET*/", (r / "src/void.js").read_text().replace("/*CAT_PAINTER*/", cats))
page = page.replace("/*ATLAS*/", (r / "src/sprites.json").read_text())
page = page.replace("/*ZOO*/", (r / "src/animals.json").read_text())
page = page.replace("/*GROVE*/", (r / "src/grove.json").read_text())
page = page.replace("/*FOLK*/", (r / "src/humans.json").read_text())
# Inline small previews so missing network requests cannot strand signed-in players.
magick = shutil.which('magick') or shutil.which('convert')
if not magick:
    raise SystemExit('Install ImageMagick with WebP support to build sprite previews.')
previews = []
for key, name in [('THEKET','theket'), ('GROVES','grove'), ('SPRITES','sprites'), ('ANIMALS','animals'), ('HUMANS','humans')]:
    path = f'src/{name}.webp'
    version = hashlib.sha256((r / path).read_bytes()).hexdigest()[:12]
    page = page.replace(f'/*{key}*/', f'{path}?v={version}')
    size = subprocess.check_output([magick, str(r/path), '-format', '%w %h', 'info:']).split()
    preview = subprocess.check_output([magick, str(r/path), '-resize', '16.67%', '-quality', '66', 'webp:-'])
    previews.append([f'{path}?v={version}', *map(int, size), base64.b64encode(preview).decode()])
page = page.replace('/*PREVIEWS*/', json.dumps(previews, separators=(',', ':')))
# Shown under the menu after the room number, so players can compare: the same four signs mean the same build
page = page.replace("/*BUILD*/", hashlib.sha256(page.encode()).hexdigest()[:4])
(r / "index.html").write_text(page)
# The room number that is live, for pages that a phone has kept: see liveRoom()
(r / "room.json").write_text(json.dumps({"room": int(re.search(r"const PRE='samsara-coop-td-(\d+)-'", page)[1])}) + "\n")
