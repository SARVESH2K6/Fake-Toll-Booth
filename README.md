# Fake Toll Booth

[Play on Patch](https://patch.gg/play/zodiac2k6/fake-toll-booth) · 1–4 players

Start with one cone and a cardboard sign. Collect your first dollar, raise the toll, and turn a desert shoulder into a $15,000 Golden Mega-Plaza. When the siren sounds, pull the red lever. If you deployed spikes, someone needs to hit the violet switch too.

## Playing together

Choose **Host** and click the six-character code to copy it. Up to three friends can enter that code under **Join**. Everyone shares cash and upgrades. Only the host can restart the room. Opening a menu pauses solo play, while a multiplayer room continues running.

| Action | Keyboard and mouse | Touch |
| --- | --- | --- |
| Move | WASD or arrows | Left stick |
| Look | Right drag | Drag the scene |
| Act | E or left click | Tap E |
| Jump | Space | Up button |
| Upgrades | B | Shop |
| Sound | M | Speaker |
| Pause or leave | Esc | Pause |

The yellow patience bar means a driver is about to lose it. A broken cone can always be replaced for free. Sports cars need a speed bump or stronger hardware. A cash van pays ten times the toll if you can stop it with spikes or a heavy barrier.

## Build and test

Use Node.js 22 or newer and npm. For online testing, install the [Patch CLI](https://patch.gg/agents) and sign in with an account that has development access to the Patch project.

```sh
npm ci
npm test
npm run build
```

Open `dist/index.html` for solo play in a WebGL 2 browser. To test online play, run `npm run dev` and open the printed preview address with `?test=1` through `?test=4` in separate tabs. The preview serves static files and uploads the room module to the project's Patch sandbox. Rebuild after changing source files. Players on the live release use separate rooms.

## Project map

- `config/upgrades.js` defines the shop, prices, tiers, and payouts.
- `src/game.js` and `src/traffic.js` share movement, interactions, patrols, and the 12-slot traffic pool between solo play and Patch.
- `src/room.js` runs at 30 ticks per second on Patch. It keeps the game in room memory, accepts movement streams and actions, and sends authoritative snapshots ten times per second and after events.
- `src/network.js` handles room codes, invite launches, and solo simulation.
- `src/art.js`, `src/models.js`, and `src/world.js` build the scene from geometry and canvas textures. The title and icons use inline SVG. `src/audio.js` synthesizes sound with Web Audio.
- `src/main.js` and `src/ui.js` manage input, menus, and feedback.
- `build.cjs` bundles Three.js with the client, writes the server module to `dist/server/room.js`, and includes the Three.js license in the release. The game needs no external asset requests.

The release settings in `patch.json` target the original Patch project. For a fork, update that file and the development command to use your own project.
