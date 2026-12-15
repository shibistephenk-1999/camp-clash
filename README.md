# Camp Clash

A browser first-person shooter: a free-for-all against AI bots in a small fenced forest camp.

## Play
Open `index.html` through any static web server, for example:

```
python -m http.server 8090
```

Then go to http://localhost:8090


## Characters

Pick one of 10 original anime-style fighters on the main menu: Sakura, Hana, Rei, Yuki, Akane, Mio, Nana, Kaito, Ren and Shiro. Bots wear the other characters, and in a private room everyone sees each other's pick.

Each character has a synthesized voice cry. You hear your own when you get hit, and the other character's when you hit or kill them. Turn it off with **Anime voice cries** on the menu.

## Multiplayer (private rooms)
1. Enter your name and press **Create private room**.
2. Share the invite link (`…/?room=CODE`) or the 5-letter code.
3. Friends open the link (or type the code and press **Join room**).
4. The match starts automatically when everyone presses **Ready**; the host can also press **Start now**.
5. Anyone with the code can join a match that is already running.
6. When someone wins, the scoreboard shows for 5 seconds and everyone returns to the room.

Multiplayer is peer-to-peer over WebRTC (PeerJS). The room creator's browser hosts the match and runs the bots, so the host should keep the tab open. A few strict networks (some corporate or mobile networks) can block direct peer connections.

## Features
- Small, compact camp map with tents, a cabin, a mess canopy, sandbags, crates, barrels and log piles for cover
- Choose 1–12 bots, kills to win (10 / 20 / 30, default 20) and bot skill
- Free-for-all: the bots fight each other as well as you
- Bright, outlined characters with name tags so nobody blends into the camp
- Scoped rifle (tube scope with crosshair + red dot) and a red-dot sight on the pistol
- Weapons: AR-7 assault rifle, Viper automatic machine pistol, combat knife (backstab = instant kill)
- Frame-rate cap: match monitor, 60 / 120 / 144 / 165 / 240 FPS, plus three graphics presets
- Detects your monitor refresh rate on the menu

## Controls
| Key | Action |
|---|---|
| W A S D | Move |
| Shift | Sprint |
| Space | Jump (hold at a ledge or wall to climb up) |
| C | Crouch |
| Left mouse | Fire |
| Right mouse | Aim down sights |
| R | Reload |
| Scroll / 1 2 3 | Rifle / pistol / knife |
| Tab | Scoreboard |
| Esc | Pause |

Built with Three.js; no build step.
