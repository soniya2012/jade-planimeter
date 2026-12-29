# Jade Planimeter

A 2D plain-JavaScript HTML5 Canvas game built incrementally one phase at a time.

## Current Phase
- **Phase 19: Web Audio Beeps, Mute (`M`) & How to Play Screen (`H`)**
  - Built-in Web Audio synthesizer (`SoundManager`, no audio files) unlocked after a user gesture with beeps for **action**, **success**, **damage**, and **win**
  - Press **`M`** anywhere to toggle mute
  - Press **`H`** anywhere to open the **How to Play** overlay listing all controls
  - Preserves Phases 1–18 (glowing jade trace, success fill, stone-crack particles, level select, unlock order, `localStorage` best scores, all 5 levels, narrow spotlight, blocked tiles, warning stones, sequential targets, overlays, full `R` reset, full HUD & timer, shoelace area, win validation, tracing, input handling, dt cap, title screen)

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
