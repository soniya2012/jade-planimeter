# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 11: Overlays & Full Reset (`R`)**
  - Framed overlays for `PAUSED`, `WIN`, and `LOSE` displaying level, score, area/target, attempts, time, and action prompts
  - Pressing `R` calls `resetCurrentLevel()` to reset **trace**, **attempts**, **stones** (counterweights), **spotlight**, and **timer**
  - Preserves Phases 1–10 (title screen, `0.033s` dt cap, states, input handling, `16×9` terrace garden grid, tracing & boundary wheel cursor, undo, shoelace area readout, win validation, moving stone counterweights, spotlight cone, full HUD & countdown timer)

## Project Structure
```
index.html
style.css
js/
  config.js
  input.js
  entities.js
  levels.js
  game.js
  main.js
README.md
RULES.md
```

## How to Run
Open `index.html` directly in any modern web browser.

## Rules
See `RULES.md` for all development constraints.
