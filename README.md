# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 17: Level Select, Unlock Order & Best Score (`localStorage`)**
  - `MENU` displays interactive Level Select buttons (click, `←/→`, or `1–5`) with sequential unlock order
  - Persists `unlockedLevel` and per-level `bestScores` in `localStorage` wrapped in `try/catch`
  - Preserves Phases 1–16 (all 5 levels, narrow spotlight, blocked tiles, warning stones, sequential targets, overlays, full `R` reset, spotlight cone, shoelace area, win validation, tracing, input handling, dt cap, title screen)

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
