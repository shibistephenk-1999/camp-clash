# Camp Clash

A browser first-person shooter: a free-for-all against AI bots in a small fenced forest camp.

## Play
Open `index.html` through any static web server, for example:

```
python -m http.server 8090
```

Then go to http://localhost:8090



## Maps

Pick a map on the main menu (or in your private room if you're the host), or choose **Random each match**.

- **Pinecrest Camp**: forest hunting camp with cabins, tents, a trench and a lookout tower.
- **Roadside**: an open highway with four abandoned vehicles (semi, box van, pickup, sedan) as almost the only cover. The vehicles park in different spots every match.
- **Junkyard**: tight lanes between crushed-car stacks and shipping containers, with a climbable sniper perch.

A minimap in the top-left shows the map's outline and your own position. It never shows other players unless your recon heli is up.

## Killstreaks

Kills in a row without dying unlock a reward. Rewards stay ready until you use them.

| Streak | Key | Reward |
|---|---|---|
| 3 | `4` | **Recon Heli**: circles the map for 30 s and shows every enemy on your minimap |
| 5 | `5` | **Sentry Turret**: placed in front of you, auto-fires at enemies for 60 s; its kills count as yours |
| 8 | `6` | **Bomber**: carpet-bombs the map and kills every other player once (they respawn if the match isn't over) |

The heli and turret can be shot down: it takes one full rifle magazine plus half of the next. Bots earn and use killstreaks too.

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

Multiplayer first tries a direct peer-to-peer link over WebRTC (PeerJS). The room creator's browser hosts the match and runs the bots, so the host should keep the tab open.

Many networks (mobile data, college or office Wi-Fi, some home routers) block direct links. For those, the game falls back to a **relay server** (`server.py`) that passes the room's messages between players. The relay only works on a copy of the game served by `server.py`:

- **Render (recommended):** click the Render deploy link. It runs `server.py`, which serves the game and the relay together, for free. Free Render services sleep after 15 minutes idle, so the first visit can take about a minute to wake up.
- **Locally:** `pip install -r requirements.txt` then `python server.py` and open http://localhost:8080.
- **GitHub Pages copy:** set `RELAY_URL` in `index.html` to `wss://<your-render-service>.onrender.com/relay` so rooms there can use your Render relay too.

The private-room lobby says whether the relay is on.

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
