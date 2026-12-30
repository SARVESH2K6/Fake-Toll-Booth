# Fake Toll Booth

[Play on Patch](https://patch.gg/play/zodiac2k6/fake-toll-booth) · 1–4 players

Start with one cone and a cardboard sign. Collect your first dollar, raise the toll, and turn a desert shoulder into a $15,000 Golden Mega-Plaza. When the siren sounds, pull the red lever. If you deployed spikes, someone needs to hit the violet switch too.

## Empire · 0.2.1

Choose a mode from the title screen.

| Mode | Goal |
| --- | --- |
| Classic | Buy the $15,000 Golden Mega-Plaza, then carry on in endless play if you like. |
| Empire | Run six routes, starting in the desert. Meet the earnings, hands-on toll and inspection goals in Shop → Map. Claim the crown in Cyberpunk Megacity. |
| Endless Rush | Keep up with faster traffic and shorter warnings every two minutes. |
| Bankrupt Challenge | Build the plaza before failing three inspections. |
| Tycoon Wars | Compete for personal tolls over 15 minutes in a shared room. The top ten completed scores come from the Patch game server. |
| Cops vs Scammers | The first player is the inspector. Call surprise checks with E. The first side to five wins. |

In Empire, try the $10 dial first. At a SWAT check, use the lever again to shred the receipts. When the detective asks for an alibi, look at your disguise and choose a matching answer with 1 or 2, a tap, or left and right on the D-pad. Spend earnings in Crew, claim daily and weekly stars in Career, and find missing drivers in Album. Solo prestige keeps badges, skills and the collection, grants four stars, and boosts future tolls by 20%.

## Where to find the crew

Open **Shop → Crew** for assignments and shift status. The cashier at the green counter collects in lane 2 once it opens. Two raises add counters for lanes 3 and 4 at the Golden Mega-Plaza. You or the cardboard guard handle lane 1. Blackouts pause automatic collections. Cashiers and mechanics nod off during breaks.

Look for security on the approach road, the mechanic on the far left, the barista and disguise artist in the window, and the manager by the upgrade shop. The crew takes cover when you pull the lever. Your disguise artist stays to sell the story. Existing hires return automatically when you resume a save.

## Saves and controls

Solo modes have separate autosaves. Selecting a mode resumes its run. Pause to save manually or confirm a fresh start. A guest's save lives in the same browser profile. Clearing site data or moving the standalone HTML can make it unavailable. Signed-in Patch players also get cloud saves. If another tab changes the save, reload before continuing.

Empire rooms wait for 24 hours when empty. Signed-in hosts have a separate co-op backup, updated every 30 seconds and on departure. Hosting another Empire room resumes the last checkpoint and transfers future backup writes to the new room. To stay with an active group, rejoin by code. Sandbox players and saves are separate from the live game. The previous build had no persistent run data to import.

Press C or click the right stick to recenter the camera. The steering menu includes horizontal movement reversal, look inversion, camera follow and sensitivity. Movement follows the screen after turning the camera.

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
npm run offline
node tests/pace.mjs 0.15
```

Open `dist/index.html` for solo play in a WebGL 2 browser. To test online play, run `npm run dev` and open the printed preview address with `?test=1` through `?test=4` in separate tabs. The preview serves static files and uploads the room module to the project's Patch sandbox. Rebuild after changing source files. Players on the live release use separate rooms.

The self-contained HTML in `offline/` supports solo play. The optional pacing simulation uses normal game actions, an input decision every third of a second and a 15% chance of ignoring a warning. It measures one strategy. Player retention needs real play data after release.

## Project map

- `config/empire.js`, `src/empire.js`, `src/regions.js` and `src/career.js` define the routes, economy, scenery and career tabs.
- `src/saves.js` maintains versioned local and account saves. `src/controls.js` handles camera-relative movement and safe input encoding.

- `config/upgrades.js` defines the shop, prices, tiers, and payouts.
- `src/game.js` and `src/traffic.js` share movement, interactions, patrols, and the 12-slot traffic pool between solo play and Patch.
- `src/room.js` runs at 30 ticks per second on Patch. It keeps the game in room memory, accepts movement streams and actions, and sends authoritative snapshots ten times per second and after events.
- `src/network.js` handles room codes, invite launches, and solo simulation.
- `src/art.js`, `src/models.js`, and `src/world.js` build the scene from geometry and canvas textures. The title and icons use inline SVG. `src/audio.js` synthesizes sound with Web Audio.
- `src/main.js` and `src/ui.js` manage input, menus, and feedback.
- `build.cjs` bundles Three.js with the client, writes the server module to `dist/server/room.js`, and includes the Three.js license in the release. The game needs no external asset requests.

The release settings in `patch.json` target the original Patch project. For a fork, update that file and the development command to use your own project.
