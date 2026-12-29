# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 12: All 5 Level Layouts in `js/levels.js` with Valid Solutions & Hints**
  - Every level includes a verified closed-loop `solution`, `requiredNodes`, `targetArea`, `counterweights`, `spotlightDefault`, and `hint`
  - **Level 1 (`Survey Courtyard`)**: 2 required nodes, no stones, full light (`spotlightDefault: false`), onboarding hint
  - Preserves Phases 1–11 (title screen, `0.033s` dt cap, states, input handling, `16×9` terrace garden grid, tracing & boundary wheel cursor, undo, shoelace area readout, win validation, moving stone counterweights, spotlight cone, full HUD & countdown timer, overlays & full `R` reset)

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
