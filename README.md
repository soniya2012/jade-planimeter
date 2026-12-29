# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 2: Delta-Time Loop & Game States**
  - Fixed delta-time cap of `0.033s` in `js/main.js` (`CONFIG.DT_CAP`)
  - States: `MENU`, `PLAYER`, `PAUSED`, `WIN`, `LOSE` (`CONFIG.STATES`)
  - Controls: `ENTER` starts from `MENU` (or restarts from `WIN` / `LOSE`); `P` toggles `PLAYER` ↔ `PAUSED`
  - Preserves the Phase 1 `960x600` jade drafting-grid title screen in `MENU`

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
