# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 8: Moving Stone Counterweights & 3 Attempts**
  - Each of the 5 levels includes patrolling octagonal stone counterweights with etched cracks
  - Touching the active trace breaks/resets it, flashes cracks on the stone, and costs 1 of 3 attempts
  - Losing all 3 attempts transitions to `LOSE`
  - Preserves Phases 1–7 (title screen, `0.033s` dt cap, states, input handling, `16×9` terrace garden grid, tracing & boundary wheel cursor, undo, shoelace area readout, win validation)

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
