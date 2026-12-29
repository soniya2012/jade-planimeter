# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 13: Level 2 — 1 Slow Counterweight, 2 Sequential Target Areas & 100s Timer**
  - **Level 2 (`Jade Basin`)** now features **1 slow counterweight** (`speed: 0.75`), **2 sequential target areas** (`12` then `16` cells), and a **`100s`** time limit
  - HUD displays stage progress (`Target: 12 [1/2]`) for multi-target levels
  - Preserves Phases 1–12 (all 5 level layouts, valid solutions, Level 1 onboarding, overlays, full `R` reset, spotlight cone, stone counterweights, shoelace area, win validation, tracing, input handling, dt cap, title screen)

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
