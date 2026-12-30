# Catappa 3D · Tanglin Gate

Open the standalone HTML file in a WebGL 2 browser. The root game is unchanged.
The demo is solo, runs locally and does not touch accounts, saves or production servers.
Drag a card to grass or tap a card then tap the map. Tap a base to upgrade, change targeting where supported, or sell.
Drag to pan, twist and pinch with two fingers to orbit and zoom, or move both fingers vertically to tilt.
On desktop, use Shift-drag and the wheel. The crosshair toggles the full route. Pause for help and restart.

The original 250 gold start is the default. The optional Ketapang shortcut gives 50 extra gold before deployment.
The six units use base potential, with normal in-battle upgrades. Stage 1-1 includes all 15 waves plus optional Endless.
Models and effects are procedural prototypes. Audio, online features and metagame rewards are outside this demo.

## Rebuild

From this directory run `npm ci`, `node test.cjs` and `python3 build.py`.
The build extracts solo rules from the adjacent src directory and bundles Three.js into Catappa-3D.html.
If editing the original section headings, update build.py to match.

## Unit gallery

Tap Units to pause the match and inspect any of the six models. Drag to orbit,
pinch or scroll to zoom, use the arrows to change species and return to resume.
The same procedural geometry in units.js powers the gallery, portraits and battle.
The field skips off-camera characters and uses lighter geometry at distance.
