# Dusk Derby

[![make.fun · best-soccer-game-20261207-1600](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/rexzy180/dusk-derby/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/rexzy180/dusk-derby/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600?utm_source=github&utm_medium=readme&utm_campaign=best-soccer-game-20261207-1600)

A 6-a-side soccer game under dusk floodlights. Duskside (teal) vs Riverbend
(coral) in a three-minute match shown as ninety minutes, with a reacting
crowd, a scoreboard and clock, kickoffs after goals, and a full-time stats
screen.

## The Roar Meter

String three or more passes together and the crowd wakes up: the Roar Meter
fills, fans bounce and flash, and at full charge your next shot becomes a
Roar Shot — faster, rising, and trailing fire past the diving keeper.

## Controls

- **WASD** move, **Shift** sprint (drains the stamina bar under your player)
- **Mouse** aim
- **Left click** pass (hold to charge power), **right click** shoot with lift
- **Q** switch to the player nearest the ball, **E** call a teammate to press
- **P** save a PNG screenshot

Passing shows its lane and rings the receiver; shots rise with a separating
shadow; keepers dive and parry; opponents press in pairs and pass, shoot or
dribble by role and formation.

## Run

Open `game/index.html` in desktop Chrome, or serve the folder:

```sh
cd game && python3 -m http.server 8080
```

No build step, no network, no libraries: plain canvas and classic scripts,
split by job under `game/src/` (config, input, ball, player, ai, match,
crowd, fx, render-pitch, render-hud, main). Add `?demo=1` for AI-vs-AI
autoplay.

## Entry

`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`dossier.json` with the vendored make.fun library.
