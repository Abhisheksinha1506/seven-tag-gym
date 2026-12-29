# Seven Tag Gym

![Concept art: A blazing red ball rockets across a gym court as four rival players leap, duck and dive.](docs/concept-art.svg)

Four players, one ball. Throw, dodge and be first to seven tags against computer rivals.

> Inspired by an older game. It is not affiliated with or endorsed by that game's creators or rights holders.

**Play it:** https://seven-tag-gym.vercel.app

![seven-tag-gym Architecture](docs/architecture.svg)

<details>
<summary>Technical Architecture &amp; Audit Flowchart (Mermaid)</summary>

```mermaid
flowchart TB
    subgraph Entry["1. Entry & Interface (JavaScript/HTML)"]
        UI["render.js, fx.js"]
    end
    subgraph Core["2. Audited Code Modules"]
        Logic["paintCourt, paintGym, kid, begin"]
    end
    subgraph Data["3. State, Assets & Integrations"]
        Store["Local Runtime"]
        Audit["[AUDIT] No CI/CD workflow (.github/workflows)"]
    end
    UI -->|"Invokes / Events"| Logic
    Logic -->|"Reads / Writes"| Store
    Logic -.->|"Audit Finding"| Audit
```

</details>

## Features

- **Four-player arena match** — you plus three AI opponents on one court
- **Pick up / throw / dodge loop** — grab the loose ball, hurl it at opponents, evade incoming throws
- **Tag scoring** — a hit scores for the thrower and respawns the victim after ~1.2 seconds
- **Distinct AI personalities** — BRUISER, ZIP, and TANK differ in colour and TANK in speed; all seek the ball, chase when carrying, and dodge incoming throws
- **Match flow** — title screen, 90-second regulation, first-to-7 sudden win, draw on tied expiry
- **Juice** — particle bursts on throws and tags, screen-centre callouts ("YOU HAVE THE BALL!", "X TAGS Y!")
- **Headless testable core** — the entire simulation runs in Node for smoke testing

## How to play / controls

Open `game/index.html` in any modern browser — no build step, no server, no dependencies.

| Input | Action |
|---|---|
| W / ArrowUp | Move up |
| A / ArrowLeft | Move left |
| S / ArrowDown | Move down |
| D / ArrowRight | Move right |
| SPACE / J / X | Throw when carrying; pick up when near a loose ball |
| ENTER | Start match; return to title from end screen |

Strategy notes: the throw has a cooldown, so don't mash it. Leading your target matters — the ball travels at constant speed, so aim slightly ahead of moving opponents. When the ball is incoming (it glows red), sidestep early; AI opponents do the same, so expect them to evade too. Control the centre court after a tag — the ball drops where the victim went down, so the aggressor often picks it straight back up.

## Getting started / how to run

1. Clone or download this repository.
2. Open `game/index.html` directly in a browser (file:// works — everything is local).
3. Press ENTER on the title screen to start a match.
4. Optionally run the test suite: `node game/tests/smoke.js` from the repo root (requires Node.js, no npm install needed).

For development, `game/js/` contains four small modules: `data.js` (all tunable constants), `sim.js` (pure simulation), `render.js` (canvas drawing), and `game.js` (input and loop). Edit `data.js` to retune court size, speeds, win score, or match length.

## Game content / modes

There is one mode: a single 90-second four-player court match. Scoring is per-player tag count; the match ends early if anyone reaches seven tags. The roster is fixed — YOU, BRUISER, ZIP, TANK — with invented names and colours since no character data survives. See `TODO.md` for candidate expansions (team modes, power-ups, more courts).

## Project structure

```
README.md            this file
TITLE.txt            canonical game title
DESCRIPTION.txt      one-paragraph summary
TOPICS.txt           repository topics
TODO.md              roadmap
LICENSE              MIT
BUILD_COMMANDS.txt   lint + smoke commands for the factory pipeline
docs/                build plan, known issues, playtest notes
wiki/                markdown wiki + generated index.html
game/
  index.html         entry point
  css/style.css      page styling
  js/data.js         constants (court, roster, ball, match rules)
  js/sim.js          headless simulation core
  js/render.js       canvas renderer and HUD
  js/game.js         input handling and main loop
  tests/smoke.js     Node smoke suite (15 assertions)
```

## Roadmap / known issues

The roadmap in `TODO.md` lists team modes, power-ups, sound, and roster options.

## Credits

- Code, art and text in this repository: the project author, with AI assistance.

## License

MIT, see [LICENSE](LICENSE). It covers this project's own code, art and text.
