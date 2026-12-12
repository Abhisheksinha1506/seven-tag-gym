# Playtest Notes
- Open `game/index.html` in a browser (no build step; static files only).
- Title → ENTER starts a match. WASD/arrows move, SPACE or J throws/picks up.
- Goal: tag opponents with the ball to score; first to 7 wins, otherwise highest score at full time.
- Smoke suite: `node game/tests/smoke.js` — currently 15/15 passing.
- Headless balance check: 10-second all-AI sim completes without NaN or stuck states.
