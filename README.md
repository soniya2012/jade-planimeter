# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas puzzle game where you trace closed loops on a `16×9` terrace garden grid to enclose required gold nodes and match exact target areas using the shoelace formula.

## How to Run
Open [index.html](index.html) directly in any modern web browser (no build step, no server, no external libraries required).

## Controls
| Input | Action |
|---|---|
| **Mouse drag / click** or **Arrow keys** | Trace between adjacent grid points |
| **Enter** | Start selected level (on menu) or check win (in game) |
| **Backspace** or **Right-Click** | Undo last step |
| **P** | Pause / Resume |
| **R** | Restart current level (resets trace, attempts, stones, spotlight, and timer) |
| **L** | Toggle rotating spotlight cone |
| **M** | Mute / Unmute Web Audio sound effects |
| **H** | Open / Close How to Play overlay |
| **1–5** / **← →** / **Click** (menu) | Select unlocked level |

## Levels
| Level | Name | Target Area(s) | Required Nodes | Timer | Features |
|---|---|---|---|---|---|
| 1 | Survey Courtyard | `12` | 2 | 90s | Full light, no stones, onboarding hint |
| 2 | Jade Basin | `12 → 16` | 3 | 100s | 1 slow counterweight, 2 sequential targets |
| 3 | Canal Bend | `20` | 3 | 90s | Rotating spotlight, 2 warning counterweights |
| 4 | Terrace Parcel | `24` | 4 | 90s | 6 blocked stone tiles, 3 warning counterweights |
| 5 | Grand Enclosure | `20 → 24 → 30` | 5 | 150s | Narrow spotlight, 3 warning counterweights, 3 sequential targets |

## Project Structure
```
index.html
style.css
js/
  config.js     # Dimensions, colors, dt cap, timers, states, storage key
  input.js      # Mouse drag, right-click (no context menu), keyboard, blur reset
  entities.js   # PlanimeterTrace (shoelace, point-in-polygon), StoneCounterweight, ParticleSystem
  levels.js     # 5 level layouts with verified solutions and hints
  game.js       # Game loop controller, states, HUD, overlays, spotlight, Web Audio, localStorage
  main.js       # Single requestAnimationFrame loop with 0.033s dt cap
README.md
RULES.md
```

## Rules
See [RULES.md](RULES.md) for all project constraints (2D only, no libraries, one phase at a time, keep old features, 5 levels, no console errors).
