# Co-op tower defense prototype

`index.html` is the whole game. Edit `src/index.src.html`, then run `python3 build.py`.

- Plants, humans and buildings are baked from [Rootbound](https://github.com/terminaliacatappa/rootbound)'s own battle drawing code into `src/sprites.webp`, with `src/sprites.json` listing each frame as x, y, width, height, anchor x, anchor y at 2 px per map unit.
- The map is measured as flat ground and drawn squashed by `K` to look angled. Only plant bases collide.
- `PLANT` and `KIND` near the top hold all the costs, damage and human stats. `under()` decides which base a tap selects.

- Each player has their own gold and every kill pays everyone in full. Lives are shared. `HARD` multiplies the humans' health by the number of players when each wave starts; `GROW` is the growth per wave, `START` the opening gold, `SPEEDS` the host's speed steps.
- The host's browser runs the game. Guests connect straight to it over WebRTC, up to 4 players.
- Host and Join both lead to a lobby listing who is in. The host taps Start. Late joiners with the code go straight into the running game. A player who drops and returns keeps their colour.
- PeerJS's free public server only introduces the players. There is no relay, so networks that block direct connections will fail to join.
- `?lag=100` delays everything that device sends by 100 ms, to try a worse connection.
- `?peer=localhost:9000` uses a local PeerServer (`npx peerjs --port 9000`) for testing.

- The icon is Rootbound's Ketapang at maximum potential inside its shield, drawn with Rootbound's own art code. `favicon.png` is a simpler version for browser tabs. Raise the `?v=` numbers when the icon changes, so browsers fetch the new one.
