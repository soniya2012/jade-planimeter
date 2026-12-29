# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 16: Level 5 — Narrow Spotlight, Moving Counterweights, 3 Targets & 150s**
  - **Level 5 (`Grand Enclosure`)** features a **narrow rotating spotlight** (`spotlightSpread: 0.22`), **3 moving warning counterweights**, **3 sequential targets** (`20 → 24 → 30` cells), **5 required nodes**, and a **`150s`** timer
  - Preserves Phases 1–15 (all 5 levels, blocked tiles, warning stones, sequential targets, overlays, full `R` reset, spotlight cone, shoelace area, win validation, tracing, input handling, dt cap, title screen)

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
