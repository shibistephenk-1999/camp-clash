# Camp Clash

A browser first-person shooter: a free-for-all against AI bots in a small fenced forest camp.

## Play
Open `index.html` through any static web server, for example:

```
python -m http.server 8090
```

Then go to http://localhost:8090

## Features
- Small, compact camp map with tents, a cabin, a mess canopy, sandbags, crates, barrels and log piles for cover
- Choose 1–12 bots, kills to win (10 / 20 / 30, default 20) and bot skill
- Free-for-all: the bots fight each other as well as you
- Weapons: AR-7 assault rifle, Viper automatic machine pistol, combat knife (backstab = instant kill)
- Frame-rate cap: match monitor, 60 / 120 / 144 / 165 / 240 FPS, plus three graphics presets
- Detects your monitor refresh rate on the menu

## Controls
| Key | Action |
|---|---|
| W A S D | Move |
| Shift | Sprint |
| Space | Jump |
| C | Crouch |
| Left mouse | Fire |
| Right mouse | Aim down sights |
| R | Reload |
| Scroll / 1 2 3 | Rifle / pistol / knife |
| Tab | Scoreboard |
| Esc | Pause |

Built with Three.js; no build step.
