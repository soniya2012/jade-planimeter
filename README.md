# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 6: Closed Loop Detection & Shoelace Area Readout**
  - Detects closed loops (`trace.closed`) and computes area in grid cells using the shoelace formula (`getSignedShoelaceArea` / `getAreaCells`)
  - Shows a live area readout in the top HUD bar (`Area: X cells (OPEN/CLOSED)`)
  - Displays a centered area badge inside closed loops
  - Preserves Phases 1–5 (title screen, `0.033s` dt cap, states, input handling, `16×9` terrace garden grid, adjacent tracing & boundary wheel cursor with undo)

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
