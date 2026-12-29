# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 15: Level 4 — Blocked Tiles & 3 Warning Counterweights**
  - **Level 4 (`Terrace Parcel`)** now includes **6 blocked stone tiles** (`drawBlockedTiles`) and **3 counterweights** with `warnsBeforeCrack: true`
  - All blocked tiles and patrolling stones stay clear of the verified `6×4 = 24` solution rectangle so Level 4 remains fully solvable
  - Preserves Phases 1–14 (Level 3 warning stones, Level 2 sequential targets & 100s timer, all 5 level layouts, Level 1 onboarding, overlays, full `R` reset, spotlight cone, stone counterweights, shoelace area, win validation, tracing, input handling, dt cap, title screen)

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
