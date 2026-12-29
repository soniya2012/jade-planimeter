# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 5: Adjacent Grid Tracing & Boundary Wheel Cursor**
  - Trace orthogonally from grid point to adjacent grid point using mouse drag/click or Arrow keys
  - Rotating 2D boundary wheel cursor snapped to grid nodes
  - Prevents self-crossing; allows closing the loop back to the start node (4+ nodes)
  - Supports Undo via `Backspace`, right-click, or stepping back onto the previous node
  - Preserves Phases 1–4 (`MENU`/`PLAYER`/`PAUSED`/`WIN`/`LOSE`, `0.033s` dt cap, input handling, `16×9` terrace garden grid)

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
