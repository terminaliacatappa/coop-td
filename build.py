#!/usr/bin/env python3
"""Joins src/index.src.html, the sprites and src/peerjs.min.js (PeerJS 1.5.5, MIT) into index.html, and writes room.json."""
import base64, hashlib, json, re, shutil, subprocess
from pathlib import Path
r = Path(__file__).parent
# A source file without its comments: tools/startup.test.mjs keeps the page under 1.6 MB
bare = lambda name: re.sub(r"(?m)^ */\*.*?\*/\n|   // [^\n]*", "", (r / "src" / name).read_text(), flags=re.S).replace("\n\n", "\n")
page = (r / "src/index.src.html").read_text()
page = page.replace("/*KETAPANG*/", bare("theket.js"))
page = page.replace("/*FRED3D*/", (r / "src/fred3d.js").read_text().replace("/*FREDDIE*/", "src/freddie.glb?v=" + hashlib.sha256((r / "src/freddie.glb").read_bytes()).hexdigest()[:12]))
page = page.replace("/*ISO3D*/", (r / "src/iso3d.js").read_text().replace("/*ISOJSON*/", (r / "src/isopod.json").read_text().strip()).replace("/*ISOSHEET*/", "src/isopod.webp?v=" + hashlib.sha256((r / "src/isopod.webp").read_bytes()).hexdigest()[:12]))
page = page.replace("/*WORLDS*/", bare("worlds.js"))
page = page.replace("/*SCAPES*/", bare("scapes.js"))
page = page.replace("/*MAPS67*/", bare("maps67.js"))
page = page.replace("/*MONSOON*/", bare("monsoon.js"))
page = page.replace("/*HUNT*/", bare("hunt.js"))
page = page.replace("/*HUNTSCREENS*/", bare("hunt-screens.js"))
page = page.replace("/*HUNTART*/", (r / "src/hunt.json").read_text().strip())
page = page.replace("/*HUNTV*/", hashlib.sha256(b"".join(f.read_bytes() for f in sorted((r / "src/hunt").glob("*.webp")))).hexdigest()[:12])
page = page.replace("/*EXTRAS*/", bare("extras.js"))
page = page.replace("/*PLAYERS*/", bare("players.js"))
page = page.replace("/*ACCOUNT*/", bare("account.js"))
page = page.replace("/*SYNC*/", bare("sync.js"))
page = page.replace("/*MODS*/", bare("mods.js"))
page = page.replace("/*GUIDE*/", bare("guide.js"))
page = page.replace("/*PARK*/", bare("park.js"))
page = page.replace("/*HUB*/", bare("hub.js"))
page = page.replace("/*SIGNALS*/", bare("signals.js"))
page = page.replace("/*CHAT*/", bare("chat.js"))
page = page.replace("/*GIFT*/", bare("gift.js"))
page = page.replace("/*PULLNEWS*/", bare("pull-news.js"))
page = page.replace("/*HUBV*/", hashlib.sha256(b"".join(p.read_bytes() for p in sorted((r / "hub").iterdir()))).hexdigest()[:12])   # hub/ is fetched beside the page
page = page.replace("/*COACH*/", bare("coach.js"))
page = page.replace("/*MUSIC*/", bare("music.js") + bare("godtree.js"))
page = page.replace("/*SOUNDS*/", bare("pods.js") + bare("sfx.js"))
page = page.replace("/*LURES*/", bare("lures.js"))
page = page.replace("/*ISLELOOKS*/", bare("isle-looks.js"))
page = page.replace("/*ISLESFX*/", bare("isle-sfx.js"))
page = page.replace("/*HEAVEN*/", (r / "src/theket.json").read_text())

cats = (r / "tools/animals/draw.js").read_text().split("/* ---------- monkeys ---------- */")[0]
page = page.replace("/*RESERVE_ART*/", (r / "src/reserve-art.js").read_text())
page = page.replace("/*VOID_SHEET*/", (r / "src/void.js").read_text().replace("/*CAT_PAINTER*/", cats))
page = page.replace("/*ATLAS*/", (r / "src/sprites.json").read_text())
page = page.replace("/*ZOO*/", (r / "src/animals.json").read_text())
page = page.replace("/*GROVE*/", (r / "src/grove.json").read_text())
page = page.replace("/*LEAF*/", (r / "src/ketapang.json").read_text())
page = page.replace("/*ISLES*/", (r / "src/isles.json").read_text())
page = page.replace("/*ISLEFOLK*/", (r / "src/islefolk.json").read_text())
page = page.replace("/*SIAMANG*/", (r / "src/siamang.json").read_text().strip())
page = page.replace("/*FOLK*/", (r / "src/humans.json").read_text())
# Inline small previews so missing network requests cannot strand signed-in players.
magick = shutil.which('magick') or shutil.which('convert')
if not magick:
    raise SystemExit('Install ImageMagick with WebP support to build sprite previews.')
previews = []
for key, name in [('THEKET','theket'), ('KETA','ketapang'), ('GROVES','grove'), ('SPRITES','sprites'), ('ANIMALS','animals'), ('HUMANS','humans'), ('ISLESHEET','isles'), ('FOLKSHEET','islefolk'), ('SINGSHEET','siamang')]:
    path = f'src/{name}.webp'
    version = hashlib.sha256((r / path).read_bytes()).hexdigest()[:12]
    page = page.replace(f'/*{key}*/', f'{path}?v={version}')
    size = subprocess.check_output([magick, str(r/path), '-format', '%w %h', 'info:']).split()
    preview = subprocess.check_output([magick, str(r/path), '-resize', '12%', '-strip', '-quality', '60', '-define', 'webp:lossless=false', '-define', 'webp:alpha-quality=40', '-define', 'webp:method=6', 'webp:-'])
    previews.append([f'{path}?v={version}', *map(int, size), base64.b64encode(preview).decode()])
page = page.replace('/*PREVIEWS*/', json.dumps(previews, separators=(',', ':')))
# Without the comments that stand on lines of their own or after three spaces: tools/startup.test.mjs keeps the page under 1.6 MB
page = re.sub(r"(?m)^ */\*(?:[^*]|\*(?!/))*\*/ *\n|   // [^\n]*", "", page)
# Nor the spaces that indent a line. A `text` in backquotes that runs over several lines loses them too.
page = re.sub(r"(?m)^ +", "", page)
page = page.replace("/*PEERJS*/", (r / "src/peerjs.min.js").read_text().split("//# sourceMappingURL")[0])   # goes in last, untouched
# Shown under the menu after the room number, so players can compare: the same four signs mean the same build
page = page.replace("/*BUILD*/", hashlib.sha256(page.encode()).hexdigest()[:4])
(r / "index.html").write_text(page)
# The room number that is live, for pages that a phone has kept: see liveRoom()
(r / "room.json").write_text(json.dumps({"room": int(re.search(r"const PRE='samsara-coop-td-(\d+)-'", page)[1])}) + "\n")
