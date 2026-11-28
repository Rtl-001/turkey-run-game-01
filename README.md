# Gobble Run — The Great Thanksgiving Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Rtl-001/turkey-run-game-01/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Rtl-001/turkey-run-game-01/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

A turkey escapes the farm before Thanksgiving dinner. Outrun the farmer,
dodge the ovens and the carving knives he throws, grab corn for points,
and reach the ESCAPE gate on the right fence. Three feathers (lives);
lose them all and dinner is served.

## Play

Open `game/index.html` in a desktop browser. No network requests, no
libraries: plain canvas and ES modules.

- Move: WASD / arrow keys, or hold the mouse to steer
- Dash: Shift / Space · Pause: P · Mute: M · Restart: R

## Build

`node main.ts` copies `game/` and `screenshots/` to the output directory
(`MAKEFUN_OUTPUT_DIR`, default `/output`) and writes `dossier.json` with
the vendored make.fun library. The farm layout and corn scatter are
seeded, so runs and screenshots are reproducible.

MIT licensed; see LICENSE.
