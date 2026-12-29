# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 3: Input Handling**
  - Mouse drag tracking (left button), right-click tracking (context menu disabled on canvas)
  - Keyboard tracking for Arrow keys, `Enter`, `Backspace`, `P` (pause/resume), and `R` (reset)
  - Automatic full input reset on window `blur`
  - Preserves Phase 1 title screen and Phase 2 `0.033s` delta-time loop & states (`MENU`, `PLAYER`, `PAUSED`, `WIN`, `LOSE`)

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
