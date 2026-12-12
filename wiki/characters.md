# Characters

| Name | Colour | Role | Notes |
|---|---|---|---|
| YOU | gold `#ffd54f` | Player | Full speed, human-controlled |
| BRUISER | red `#ef5350` | AI | Balanced aggression |
| ZIP | cyan `#7ec8e3` | AI | Same speed, seeks ball eagerly |
| TANK | purple `#ab47bc` | AI | ~15% slower, same scoring rules |

All players share the same radius and throw cooldown (0.8 s). AI decision-making: seek the ball when loose, chase the nearest opponent when carrying, and dodge perpendicular to an incoming ball within ~160 units.
