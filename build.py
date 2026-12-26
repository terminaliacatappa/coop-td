#!/usr/bin/env python3
"""Joins src/index.src.html and src/peerjs.min.js (PeerJS 1.5.5, MIT) into index.html."""
from pathlib import Path
r = Path(__file__).parent
lib = (r / "src/peerjs.min.js").read_text().split("//# sourceMappingURL")[0]
(r / "index.html").write_text((r / "src/index.src.html").read_text().replace("/*PEERJS*/", lib))
