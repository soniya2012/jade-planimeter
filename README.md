# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 7: Win Validation & Required Nodes**
  - All 5 levels now define `targetArea` and `requiredNodes`
  - Required nodes render as pulsing gold diamonds on the grid (turning jade when enclosed inside a closed loop)
  - Pressing `ENTER` in `PLAYER` wins only when the loop is closed, **all required nodes are strictly inside**, and the shoelace area equals `targetArea`
  - Otherwise shows a clear banner explaining why the win check failed
  - Preserves Phases 1–6 (title screen, `0.033s` dt cap, states, input handling, `16×9` terrace garden grid, tracing & boundary wheel cursor, undo, live shoelace area readout)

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
