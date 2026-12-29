# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 9: Toggleable Rotating Spotlight Cone**
  - Rotating spotlight cone clipped strictly to the `16×9` grid darkens the rest of the grid while keeping the top HUD and bottom footer fully visible
  - Press `L` during `PLAYER` to toggle the spotlight cone on/off
  - Preserves Phases 1–8 (title screen, `0.033s` dt cap, states, input handling, `16×9` terrace garden grid, tracing & boundary wheel cursor, undo, shoelace area readout, win validation, moving stone counterweights & 3 attempts)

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
