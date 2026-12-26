# Co-op tower defense prototype

`index.html` is the whole game. Edit `src/index.src.html`, then run `python3 build.py`.

- The host's browser runs the game. Guests connect straight to it over WebRTC, up to 4 players.
- PeerJS's free public server only introduces the players. There is no relay, so networks that block direct connections will fail to join.
- `?lag=100` delays everything that device sends by 100 ms, to try a worse connection.
- `?peer=localhost:9000` uses a local PeerServer (`npx peerjs --port 9000`) for testing.
