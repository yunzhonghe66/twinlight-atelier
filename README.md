# twinlight-atelier

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yunzhonghe66/twinlight-atelier/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yunzhonghe66/twinlight-atelier/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Twinlight Atelier** — a spot-the-difference game about a painter whose every
canvas has a twin, and every twin tells seven quiet lies. Six hand-built
galleries (a harbor at dawn, an alpine market, a glasshouse, a desert
observatory, a snowfall village, a coral reef) are drawn procedurally on
canvas from one seeded layout, so the two panels are identical except for the
seven planted differences: a repainted buoy, a vanished butterfly, a moon
thinned to a crescent.

Find them before the gallery light runs out. Click either painting to mark a
difference — found lies ring in teal on both panels with a particle burst and
a rising chime. Wrong marks cost five seconds of light and break your streak.
Three hints per gallery lean the atelier lamp toward a secret; the keyboard
reticle (arrows + Tab + Enter) mirrors the mouse. Clear a gallery for stars, a
time bonus and the next room; progress persists between visits. Fully
offline: static files, no network, synthesized WebAudio sound, mobile-friendly
stacked panels.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Or serve `game/` with any static HTTP server and open `game/index.html`.

## Layout

- `game/index.html` + `game/style.css` — the gallery frame and HUD
- `game/src/levels.js` — the six galleries and their seven differences each
- `game/src/painter.js` — the procedural paintings (original and twin)
- `game/src/main.js` — marking, timer, hints, streaks, particles, keyboard
- `game/src/audio.js` — synthesized chimes, thuds and fanfares
- `main.ts` — hands `game/` + `screenshots/` in with a dossier
- `screenshots/` — the game itself, mid-hunt

---

<sub>Entered on [make.fun](https://make.fun/?ref=08w28t0k&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
