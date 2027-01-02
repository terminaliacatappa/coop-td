#!/usr/bin/env python3
"""Makes a gift code and adds it to codes.json, which holds only its hash. The code itself is printed once, so note it down.

  python3 tools/code.py --seeds 5000
  python3 tools/code.py --unit a_oyen --pot 3        a unit by picture name (`a` in PLANT), at potential 0 to 7
  python3 tools/code.py --seeds 5000 --who CT-ABC123  only for the account with that CT identifier
  python3 tools/code.py --seeds 5000 --owner          only for the owner's account
"""
import argparse, hashlib, json, secrets
from pathlib import Path
a = argparse.ArgumentParser()
a.add_argument("--seeds", type=int, default=0)
a.add_argument("--sap", type=int, default=0)
a.add_argument("--unit", default="")
a.add_argument("--who", default="")
a.add_argument("--owner", action="store_true", help="only for the owner's account (OWNER below)")
a.add_argument("--pot", type=int, default=0, choices=range(8))
a = a.parse_args()
if not (a.seeds > 0 or a.sap > 0 or a.unit):
    raise SystemExit("Say what the code gives: --seeds, --sap or --unit")
file = Path(__file__).parent.parent / "codes.json"
data = json.loads(file.read_text()) if file.exists() else {"codes": {}}
code = "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(12))   # long enough that nobody can work it out from the hash
gift = {k: v for k, v in (("seeds", a.seeds), ("sap", a.sap), ("unit", a.unit), ("pot", a.pot)) if v}
OWNER = "e05503a6de41f9e0a8f0c5d2d3bf79315057aa9f46246fc84751f1e1cd258664"   # the hash roomPlayer() in src/players.js knows the owner by
if a.owner:
    gift["who"] = OWNER
if a.who:
    gift["who"] = hashlib.sha256(a.who.strip().upper().encode()).hexdigest()
data["codes"][hashlib.sha256(code.encode()).hexdigest()] = gift
file.write_text(json.dumps(data, indent=1) + "\n")
print("-".join(code[i:i + 4] for i in (0, 4, 8)), gift)
