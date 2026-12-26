# Co-op tower defense prototype

`index.html` is the whole game. Edit `src/index.src.html`, then run `python3 build.py`.

- Plants, humans and buildings are baked from [Rootbound](https://github.com/terminaliacatappa/rootbound)'s own battle drawing code into `src/sprites.webp`, with `src/sprites.json` listing each frame as x, y, width, height, anchor x, anchor y at 2 px per map unit.
- The map is measured as flat ground and drawn squashed by `K` to look angled. Only plant bases collide.
- `MAP` (shaped like an iPhone in portrait, so zooming out fills the screen) holds the map's size, the lane's corners, and where the site office and banyan stand. Everything else, the overview included, follows from it.
- Each player has their own camera (`cam`): drag the ground to move, pinch or wheel to zoom. Plants are placed only by dragging them off the bar; holding one at the screen's edge scrolls. Players' views are shared so the overview can show them.
- `BREAK` is the countdown to the next wave. It runs in real seconds on the host, whatever the game speed. With non-stop waves (`rush`, picked by the host in the lobby) a wave comes every `BREAK` seconds of game time, cleared or not. Only the host sends waves. The strip under the plants lies in the iPhone's swipe zone, so it only shows info.
- Each plant's `hit` in `PLANT` sets how it attacks: `one` (single target), `burst` (ranged AoE, size `blast`), `column` (`wide`), `cone` (`arc` in degrees) or `around` (everything in range). Add `many` to `one` or `burst` to strike that many targets per attack. Damage, the preview while placing and the attack effects all follow from it. A new plant only needs a row there and its picture.
- `PLANT` and `KIND` near the top hold all the costs, damage and human stats. `under()` decides which base a tap selects.

- Each player has their own gold and every kill pays everyone in full. Lives are shared. `HARD` multiplies the humans' health by the number of players when each wave starts; `GROW` is the growth per wave, `START` the opening gold, `SPEEDS` the host's speed steps.
- The host's browser runs the game. Guests connect straight to it over WebRTC, up to 4 players.
- Host and Join both lead to a lobby listing who is in. The host taps Start. Late joiners with the code go straight into the running game. A player who drops and returns keeps their colour.
- PeerJS's free public server only introduces the players. There is no relay, so networks that block direct connections will fail to join.
- `?lag=100` delays everything that device sends by 100 ms, to try a worse connection.
- `?peer=localhost:9000` uses a local PeerServer (`npx peerjs --port 9000`) for testing.

- The icon is Rootbound's Ketapang at maximum potential inside its shield, drawn with Rootbound's own art code. `favicon.png` is a simpler version for browser tabs. Raise the `?v=` numbers when the icon changes, so browsers fetch the new one.
