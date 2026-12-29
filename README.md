# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 18: Glowing Jade Trace, Area Fill on Success & Stone-Crack Particles**
  - Soft glowing jade trace (`shadowBlur`) with inner gold thread
  - Bright jade area fill pulse on successful target completion / win (`triggerSuccessFill`)
  - `Entities.ParticleSystem` emits chiseled stone shards and amber sparks whenever a counterweight breaks the trace
  - Preserves Phases 1–17 (level select, unlock order, `localStorage` best scores, all 5 levels, narrow spotlight, blocked tiles, warning stones, sequential targets, overlays, full `R` reset, full HUD & timer, shoelace area, win validation, tracing, input handling, dt cap, title screen)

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
