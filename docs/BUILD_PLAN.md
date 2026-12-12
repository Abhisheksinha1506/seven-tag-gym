# Build Plan — Seven Tag Gym

## Architecture
- `game/js/data.js` — court, roster, ball, match constants (pure data)
- `game/js/sim.js` — headless simulation core (movement, AI, throwing, tagging, scoring, win/lose)
- `game/js/render.js` — canvas 2D top-down court renderer + HUD
- `game/js/game.js` — input loop, title/end screens
- `game/tests/smoke.js` — Node smoke suite driving SIM directly

## Verification
- `node --check` on all JS (lint)
- `node game/tests/smoke.js` (15 assertions: movement, pickup, throw, tag scoring, respawn, AI sim, win/draw paths, wall clamp)
