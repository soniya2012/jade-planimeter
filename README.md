# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 10: Full HUD & Countdown Timer**
  - Top HUD bar displays **Level**, **Score**, **Target Area**, **Current Area**, **Attempts**, and **Time**
  - Countdown timer (`CONFIG.LEVEL_TIME: 90s`); reaching zero time or zero attempts transitions to `LOSE`
  - Winning awards score based on remaining time and attempts
  - Preserves Phases 1–9 (title screen, `0.033s` dt cap, states, input handling, `16×9` terrace garden grid, tracing & boundary wheel cursor, undo, shoelace area readout, win validation, moving stone counterweights, toggleable rotating spotlight cone)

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
