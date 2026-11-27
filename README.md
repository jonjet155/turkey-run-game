# TURKEY RUN — Escape Thanksgiving Dinner!

A turkey escapes becoming Thanksgiving dinner in this 2D side-view auto-runner. Outrun the farmer, jump the fences, duck behind the hay bales, wade the puddles, dodge the oven flames and the swinging carving knife — and reach the woods at 1000 m.

## How to play

- **SPACE / ArrowUp / click** — jump
- **ArrowDown** — duck and hide behind hay
- **R** — run again after being caught or escaping

Grab corn for +50 (golden corn +150 and a speed boost). Three lives. If the farmer closes the gap to zero, you're dinner.

## Stages

- **0–500 m — FARMYARD:** fences, hay bales, puddles, the barn, autumn trees
- **500–1000 m — KITCHEN:** oven flame jets, swinging carving knife, rolling pins, pots
- **1000 m — THE WOODS:** escaped!

## Tech

Plain JavaScript, no engine, no network requests. All art is drawn in code (flat 2D autumn vector style) and all sound is WebAudio oscillators. The source is split by job: `config.js` (tuning), `input.js` (keyboard/mouse/touch), `world.js` (stages, obstacles, pickups), `farmer.js` (farmer chase AI), `render.js` (all drawing), `audio.js` (sound), `shots.js` (staged screenshot states), `main.js` (loop and state machine).

Made for [turkey-run-game-01 on make.fun](https://make.fun/c/turkey-run-game-01).

![Turkey Run](https://make.fun/badge/turkey-run-game-01.svg)
![Rank](https://make.fun/badge/turkey-run-game-01/jonjet155/turkey-run-game/rank.svg)
![Reward](https://make.fun/badge/turkey-run-game-01/jonjet155/turkey-run-game/reward.svg)
