# Verdant Acres 🌻

[![make.fun](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun rank](https://make.fun/badge/best-gardening-game-20261201-2200/Shallowhave/verdant-acres/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![make.fun reward](https://make.fun/badge/best-gardening-game-20261201-2200/Shallowhave/verdant-acres/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete 2D gardening game, built for the [make.fun best gardening game bounty](https://make.fun/bounty/best-gardening-game-20261201-2200). Original art, sounds and names — everything drawn with canvas code and WebAudio bleeps, no external assets, no network requests.

## Play

```sh
node serve.ts
# open http://localhost:8080/ in desktop Chrome
```

Or open `game/index.html` from any static server. Keyboard + mouse, offline.

## The game

- **20 garden beds (5×4)** with crops at five visible growth stages: seed, sprout, growing, mature, ready.
- **Six crops** with different growth times, water needs and payouts: fast cheap Radish, steady Carrot, thirsty summer Tomato, slow valuable Pumpkin, sunny Sunflower, and hardy Lavender herb.
- **Tools**: Hoe & Plant (1), Watering Can (2, shown in hand at the cursor), Harvest (3), Shovel (4). Mouse to pick a tool and click beds; `Space` ends the day.
- **Water and soil moisture carry between days** — crops only grow overnight, and only when the soil is moist enough. Watering matters.
- **Seasons**: a visible season calendar (Spring / Summer / Autumn / Winter, 10 days each). Seasons change growth speed and which crops thrive — plant what the season rewards.
- **Seed inventory, harvest basket and coins**, plus a seed shop. Harvest ripe crops, sell the basket, buy better seeds. Goal: earn 200 coins.
- **Day ends cleanly**: End Day (or `Space`) runs the overnight growth step and shows a summary — what grew, what is ready, which beds are thirsty, and season changes.

## Screenshot presets

The game reads `?shot=1..4` to stage a deterministic scene for screenshots:

- `?shot=1` — overview: beds at several growth stages, watering can in hand, inventory and calendar visible.
- `?shot=2` — watering action close-up in summer.
- `?shot=3` — autumn harvest with a full basket.
- `?shot=4` — lush late-season garden with the end-of-day summary.

## Files

```
game/
  index.html        page shell and panels
  style.css         interface styling
  src/config.js     crops, seasons, prices
  src/state.js      game state, rules, overnight growth
  src/render.js     canvas drawing + HUD panels
  src/input.js      mouse and keyboard
  src/audio.js      WebAudio sounds
  src/main.js       game loop, day cycle, screenshot presets
main.ts             hands the entry in (copies game/ + screenshots/, writes dossier.json)
serve.ts            tiny static server for local playtesting (port 8080)
screenshots/        renders of the game in a browser
vendor/             make.fun dossier library (kit copy, unchanged)
```

## License

MIT — see [LICENSE](LICENSE).
