#!/usr/bin/env python3
"""Joins src/index.src.html, the sprites and src/peerjs.min.js (PeerJS 1.5.5, MIT) into index.html."""
import base64
from pathlib import Path
r = Path(__file__).parent
page = (r / "src/index.src.html").read_text()
page = page.replace("/*PEERJS*/", (r / "src/peerjs.min.js").read_text().split("//# sourceMappingURL")[0])
page = page.replace("/*KETAPANG*/", (r / "src/theket.js").read_text())
page = page.replace("/*COACH*/", (r / "src/coach.js").read_text())
page = page.replace("/*MUSIC*/", (r / "src/music.js").read_text())
page = page.replace("/*SOUNDS*/", (r / "src/pods.js").read_text() + (r / "src/sfx.js").read_text())
page = page.replace("/*LURES*/", (r / "src/lures.js").read_text())
page = page.replace("/*HEAVEN*/", (r / "src/theket.json").read_text())
page = page.replace("/*THEKET*/", base64.b64encode((r / "src/theket.webp").read_bytes()).decode())
page = page.replace("/*ATLAS*/", (r / "src/sprites.json").read_text())
page = page.replace("/*ZOO*/", (r / "src/animals.json").read_text())
page = page.replace("/*FOLK*/", (r / "src/humans.json").read_text())
page = page.replace("/*HUMANS*/", base64.b64encode((r / "src/humans.webp").read_bytes()).decode())
page = page.replace("/*ANIMALS*/", base64.b64encode((r / "src/animals.webp").read_bytes()).decode())
page = page.replace("/*SPRITES*/", base64.b64encode((r / "src/sprites.webp").read_bytes()).decode())
(r / "index.html").write_text(page)
