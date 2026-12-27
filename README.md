# Co-op tower defense prototype

`index.html` is the whole game. Edit `src/index.src.html`, then run `python3 build.py`.

- Plants, humans and buildings are baked from [Rootbound](https://github.com/terminaliacatappa/rootbound)'s own battle drawing code into `src/sprites.webp`, with `src/sprites.json` listing each frame as x, y, width, height, anchor x, anchor y at 2 px per map unit.
- The map is measured as flat ground and drawn squashed by `K` to look angled. Only plant bases collide.
- `STAGES` holds one row per stage: its name, how many waves clear it, how tough its humans are, its colours, the lane's corners, and where the site office and banyan stand. Everything else, the overview included, follows from it. All maps share the size in `MAP`, shaped like an iPhone in portrait so zooming out fills the screen.
- Clearing a stage unlocks the next. The highest stage cleared is kept in the browser under `coopTdStage`, so add new stages at the end. Together, players can only play what everyone in the lobby has unlocked (`cap()`): the host's pick drops to that by itself, and someone who hasn't unlocked the stage being played can't join it midway. Everyone in the game when it's won gets the unlock, also a player whose connection dropped and who returns to the room.
- After a win the host can go to the next stage, pick another with everyone still connected, or play on without end.
- `?unlock` opens every stage for trying them out and saves nothing.
- Each player has their own camera (`cam`): drag the ground to move, pinch or wheel to zoom. Plants are placed only by dragging them off the bar; holding one at the screen's edge scrolls. Players' views are shared so the overview can show them.
- `BREAK` is the countdown to the next wave. It runs in real seconds on the host, whatever the game speed. With non-stop waves (`rush`, picked by the host in the lobby) a wave comes every `BREAK` seconds of game time, cleared or not. Only the host sends waves. The strip under the plants lies in the iPhone's swipe zone, so it only shows info.
- Each plant's `hit` in `PLANT` sets how it attacks: `one` (single target), `burst` (ranged AoE, size `blast`), `column` (`wide`), `cone` (`arc` in degrees) or `around` (everything in range). Add `many` to `one` or `burst` to strike that many targets per attack. `slow`, `stun` and `boost` add effects, which never add up: only the strongest counts, and a stunned human can't be stunned again for `CALM` seconds. Boosts reach every player's plants. `hex` makes a human take more damage from every later hit. Snapshots carry how much each human is held back, so guests move them right. Damage, the preview while placing and the attack effects all follow from it. A new plant only needs a row there and its picture.
- Plants are trees only: each is costly, hits hard or reaches very far, or some of those at once. Animals are the small, cheap, mobile units.
- Shots take time to arrive: `v` on a row is their speed. A shot at one human follows it and never misses (`due` keeps others from wasting shots on someone already doomed). Lobbed ones aim where the human will be. Column, cone and around spread outwards and hurt each human as they reach it.
- `LOOK` holds what each unit's attack looks like, from pictures drawn in code into `FX`. Every unit has its own, so a new one needs a row there as well. It's only for show and runs on each player's own screen.
- `GLYPH` and `BADGE` are the tags on the bar, in the team picker and beside a selected unit: one icon for the shape it hits, and a badge for each class (`CLASS`), both worked out from its `PLANT` row.
- `PLANT` and `KIND` near the top hold all the costs, damage and human stats. `under()` decides which base a tap selects.
- Cats and monkeys are rows of `PLANT` with a `pet`, which names how they move (`roam()` explains each). The spot they're placed on is their home: it takes the ground, sets the middle of their range, and is what a tap selects. The host moves them and sends their places in every snapshot. Their pictures are this game's own, drawn by `tools/animals/draw.js`; `node tools/animals/bake.js src` (needs Playwright) writes `src/animals.webp` and `src/animals.json`.

- `TEAM` is how many different plants a player brings into a game. Players choose in the lobby (or on Solo's start screen), see each other's teams, and can still change until their own first plant is down, which is also how late joiners choose. The host checks every placement against the player's team. The last team is kept in the browser under `coopTdTeam`, by the plants' picture names. Someone who never chose gets `FIRST`, which also fills the places of units that have left the game. The bar sorts by cost.
- Raise the number in `PRE` whenever the network messages or the order of `PLANT` or `STAGES` change, so an old cached page can't join a new game.

- Each player has their own gold and every kill pays everyone in full. Lives are shared. `HARD` multiplies the humans' health by the number of players when each wave starts; `GROW` is the growth per wave, `START` the opening gold, `SPEEDS` the host's speed steps.
- The host's browser runs the game. Guests connect straight to it over WebRTC, up to 4 players.
- Host and Join both lead to a lobby listing who is in. The host taps Start. Late joiners with the code go straight into the running game. A player who drops and returns keeps their colour.
- PeerJS's free public server only introduces the players. There is no relay, so networks that block direct connections will fail to join.
- `?lag=100` delays everything that device sends by 100 ms, to try a worse connection.
- `?peer=localhost:9000` uses a local PeerServer (`npx peerjs --port 9000`) for testing.

- The icon is Rootbound's Ketapang at maximum potential inside its shield, drawn with Rootbound's own art code. `favicon.png` is a simpler version for browser tabs. Raise the `?v=` numbers when the icon changes, so browsers fetch the new one.
