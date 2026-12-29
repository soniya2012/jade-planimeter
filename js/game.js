// Jade Planimeter - Web Audio Beeps (no files, unlocked on user gesture)
class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        this.ctx = new AC();
      }
    } catch (_err) {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  beep(freq, duration, type = "sine", volume = 0.08, delay = 0) {
    if (this.muted || !this.ctx) {
      return;
    }
    try {
      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    } catch (_err) {
      // Ignore audio errors silently
    }
  }

  playAction() {
    this.beep(520, 0.055, "sine", 0.06);
  }

  playSuccess() {
    this.beep(523, 0.11, "triangle", 0.09, 0);
    this.beep(659, 0.16, "triangle", 0.09, 0.09);
  }

  playDamage() {
    this.beep(190, 0.14, "sawtooth", 0.08, 0);
    this.beep(105, 0.2, "sawtooth", 0.07, 0.08);
  }

  playWin() {
    this.beep(523, 0.12, "triangle", 0.1, 0);
    this.beep(659, 0.12, "triangle", 0.1, 0.1);
    this.beep(784, 0.26, "triangle", 0.11, 0.2);
  }
}

// Jade Planimeter - Game Controller (Phase 19: Web Audio, Mute & How to Play)
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = new InputHandler(canvas);
    this.state = CONFIG.STATES.MENU;
    this.elapsed = 0;
    this.playTime = 0;
    this.lastDt = 0;
    this.currentLevelIndex = 0;
    this.targetStage = 0;
    this.score = 0;
    this.levelScore = 0;
    this.progress = this.loadProgress();
    this.attempts = CONFIG.MAX_ATTEMPTS;
    this.timeLeft = CONFIG.LEVEL_TIME;
    this.counterweights = [];
    this.lastAction = "None";
    this.feedback = "";
    this.feedbackTimer = 0;
    this.spotlightEnabled = true;
    this.spotlightAngle = 0;
    this.lightCanvas = document.createElement("canvas");
    this.lightCanvas.width = CONFIG.WIDTH;
    this.lightCanvas.height = CONFIG.HEIGHT;
    this.lightCtx = this.lightCanvas.getContext("2d");
    this.trace = new Entities.PlanimeterTrace();
    this.particles = new Entities.ParticleSystem();
    this.sound = new SoundManager();
    this.showHowToPlay = false;
    this.loadLevel(this.currentLevelIndex);
  }

  loadProgress() {
    const fallback = {
      unlockedLevel: 1,
      bestScores: LEVELS.map(() => 0)
    };
    try {
      const raw = window.localStorage.getItem(CONFIG.STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      const unlocked =
        typeof parsed.unlockedLevel === "number"
          ? Math.max(1, Math.min(LEVELS.length, Math.floor(parsed.unlockedLevel)))
          : 1;
      const scores = LEVELS.map((_, i) => {
        const val = Array.isArray(parsed.bestScores) ? parsed.bestScores[i] : 0;
        return typeof val === "number" && Number.isFinite(val) && val > 0 ? Math.floor(val) : 0;
      });
      return { unlockedLevel: unlocked, bestScores: scores };
    } catch (_err) {
      return fallback;
    }
  }

  saveProgress() {
    try {
      window.localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(this.progress));
    } catch (_err) {
      // Ignore storage errors silently to keep console clean
    }
  }

  getLevelButtonRects() {
    const btnW = 112;
    const btnH = 54;
    const gap = 14;
    const totalW = LEVELS.length * btnW + (LEVELS.length - 1) * gap;
    const startX = (CONFIG.WIDTH - totalW) / 2;
    const y = CONFIG.HEIGHT - 118;
    return LEVELS.map((lvl, idx) => ({
      index: idx,
      id: lvl.id,
      x: startX + idx * (btnW + gap),
      y,
      w: btnW,
      h: btnH,
      unlocked: idx < this.progress.unlockedLevel,
      best: this.progress.bestScores[idx] || 0
    }));
  }

  getActiveLevelData(level) {
    if (Array.isArray(level.targetAreas) && level.targetAreas.length > 0) {
      const idx = Math.min(this.targetStage, level.targetAreas.length - 1);
      return Object.assign({}, level, { targetArea: level.targetAreas[idx] });
    }
    return level;
  }

  loadLevel(index) {
    this.currentLevelIndex = Math.max(0, Math.min(index, LEVELS.length - 1));
    const level = LEVELS[this.currentLevelIndex] || LEVELS[0];
    this.targetStage = 0;
    this.trace.reset();
    this.particles.clear();
    this.timeLeft = typeof level.timeLimit === "number" ? level.timeLimit : CONFIG.LEVEL_TIME;
    this.spotlightEnabled = level.spotlightDefault !== false;
    this.spotlightAngle = 0;
    this.counterweights = Array.isArray(level.counterweights)
      ? level.counterweights.map((def) => new Entities.StoneCounterweight(def))
      : [];
    this.feedback = "";
    this.feedbackTimer = 0;
  }

  resetCurrentLevel() {
    this.playTime = 0;
    this.attempts = CONFIG.MAX_ATTEMPTS;
    this.loadLevel(this.currentLevelIndex);
    this.lastAction = "Reset (R)";
    this.setState(CONFIG.STATES.PLAYER);
  }

  setState(nextState) {
    const valid = Object.values(CONFIG.STATES);
    if (valid.includes(nextState)) {
      this.state = nextState;
    }
  }

  update(dt) {
    const S = CONFIG.STATES;
    this.lastDt = dt;

    // Unlock Web Audio after any user gesture
    if (this.input.justPressed.size > 0 || this.input.pointer.justDown) {
      this.sound.unlock();
    }

    // M toggles mute anywhere
    if (this.input.wasPressed("KeyM")) {
      const muted = this.sound.toggleMute();
      this.lastAction = muted ? "Audio Muted" : "Audio ON";
      if (!muted) {
        this.sound.playAction();
      }
    }

    // H toggles How to Play overlay
    if (this.input.wasPressed("KeyH")) {
      this.showHowToPlay = !this.showHowToPlay;
      this.sound.playAction();
      this.input.endFrame();
      return;
    }

    if (this.showHowToPlay) {
      if (this.input.wasPressed("Escape") || this.input.wasPressed("Enter")) {
        this.showHowToPlay = false;
        this.sound.playAction();
      }
      this.input.endFrame();
      return;
    }

    // MENU level select via mouse click, Left/Right arrows, or 1-5 keys (Phase 17)
    if (this.state === S.MENU) {
      const rects = this.getLevelButtonRects();
      if (this.input.wasPressed("ArrowLeft")) {
        const prev = Math.max(0, this.currentLevelIndex - 1);
        this.currentLevelIndex = prev;
      } else if (this.input.wasPressed("ArrowRight")) {
        const maxIdx = Math.max(0, this.progress.unlockedLevel - 1);
        this.currentLevelIndex = Math.min(maxIdx, this.currentLevelIndex + 1);
      }
      for (let i = 0; i < LEVELS.length; i++) {
        if (this.input.wasPressed(`Digit${i + 1}`) && i < this.progress.unlockedLevel) {
          this.currentLevelIndex = i;
        }
      }
      if (this.input.pointer.justDown) {
        const px = this.input.pointer.x;
        const py = this.input.pointer.y;
        for (let i = 0; i < rects.length; i++) {
          const r = rects[i];
          if (r.unlocked && px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) {
            this.currentLevelIndex = r.index;
            break;
          }
        }
      }
    }

    // Handle state transitions
    if (this.input.wasPressed("Enter")) {
      if (this.state === S.MENU || this.state === S.WIN || this.state === S.LOSE) {
        this.playTime = 0;
        if (this.state === S.MENU || this.state === S.LOSE) {
          this.score = 0;
        }
        this.levelScore = 0;
        if (this.state === S.WIN) {
          const maxIdx = Math.max(0, this.progress.unlockedLevel - 1);
          this.currentLevelIndex = Math.min(maxIdx, this.currentLevelIndex + 1);
        }
        this.attempts = CONFIG.MAX_ATTEMPTS;
        this.loadLevel(this.currentLevelIndex);
        this.lastAction = "Start";
        this.sound.playAction();
        this.setState(S.PLAYER);
      } else if (this.state === S.PLAYER) {
        const rawLevel = LEVELS[this.currentLevelIndex] || LEVELS[0];
        const level = this.getActiveLevelData(rawLevel);
        const result = this.trace.validateWin(level);
        if (result.ok) {
          const totalStages = Array.isArray(rawLevel.targetAreas) ? rawLevel.targetAreas.length : 1;
          if (this.targetStage < totalStages - 1) {
            this.trace.triggerSuccessFill();
            this.sound.playSuccess();
            this.score += 100;
            this.levelScore += 100;
            this.targetStage += 1;
            const nextTarget = rawLevel.targetAreas[this.targetStage];
            this.trace.reset();
            this.feedback = `Target ${this.targetStage}/${totalStages} complete! Now trace ${nextTarget} cells.`;
            this.feedbackTimer = 3.5;
            this.lastAction = `Next target: ${nextTarget}`;
          } else {
            const finishBonus = Math.round(100 + this.timeLeft * 5 + this.attempts * 50);
            this.score += finishBonus;
            this.levelScore += finishBonus;
            const prevBest = this.progress.bestScores[this.currentLevelIndex] || 0;
            if (this.levelScore > prevBest) {
              this.progress.bestScores[this.currentLevelIndex] = this.levelScore;
            }
            if (this.currentLevelIndex + 2 > this.progress.unlockedLevel) {
              this.progress.unlockedLevel = Math.min(LEVELS.length, this.currentLevelIndex + 2);
            }
            this.trace.triggerSuccessFill();
            this.sound.playWin();
            this.saveProgress();
            this.feedback = "";
            this.feedbackTimer = 0;
            this.lastAction = "WIN!";
            this.setState(S.WIN);
          }
        } else {
          this.sound.playDamage();
          this.feedback = result.reason;
          this.feedbackTimer = 4.0;
          this.lastAction = "Cannot win yet";
        }
      }
    }

    if (this.input.wasPressed("KeyP")) {
      if (this.state === S.PLAYER) {
        this.setState(S.PAUSED);
      } else if (this.state === S.PAUSED) {
        this.setState(S.PLAYER);
      }
    }

    if (this.input.wasPressed("KeyR")) {
      if (
        this.state === S.PLAYER ||
        this.state === S.PAUSED ||
        this.state === S.WIN ||
        this.state === S.LOSE
      ) {
        this.resetCurrentLevel();
      }
    }

    if (this.state === S.PLAYER) {
      if (this.input.wasPressed("KeyL")) {
        this.spotlightEnabled = !this.spotlightEnabled;
        this.lastAction = `Spotlight ${this.spotlightEnabled ? "ON" : "OFF"}`;
      }
      this.spotlightAngle += dt * 0.65;
      this.trace.update(dt);
      this.particles.update(dt);
      this.updateTracing();
      this.updateCounterweights(dt);
    }

    // Update timers only when not paused
    if (this.state !== S.PAUSED) {
      this.elapsed += dt;
    }
    if (this.state === S.PLAYER) {
      this.playTime += dt;
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 0 || this.attempts <= 0) {
        this.feedback = "";
        this.feedbackTimer = 0;
        this.lastAction = this.timeLeft <= 0 ? "Time up!" : "Out of attempts!";
        this.setState(S.LOSE);
      }
      if (this.feedbackTimer > 0) {
        this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
        if (this.feedbackTimer === 0) {
          this.feedback = "";
        }
      }
    }

    this.input.endFrame();
  }

  render() {
    const S = CONFIG.STATES;

    switch (this.state) {
      case S.MENU:
        this.renderMenuScreen();
        break;
      case S.PLAYER:
        this.renderPlayerScreen();
        break;
      case S.PAUSED:
        this.renderPlayerScreen();
        this.renderOverlay("PAUSED", "Press P to Resume  •  R to Reset Level", CONFIG.COLORS.goldAccent);
        break;
      case S.WIN:
        this.renderPlayerScreen();
        this.renderOverlay("WIN", "Press ENTER to Play Again  •  R to Reset Level", CONFIG.COLORS.jadeLight);
        break;
      case S.LOSE:
        this.renderPlayerScreen();
        this.renderOverlay("LOSE", "Press ENTER to Retry  •  R to Reset Level", "#e88b8b");
        break;
      default:
        this.renderMenuScreen();
        break;
    }

    if (this.showHowToPlay) {
      this.renderHowToPlayOverlay();
    }
  }

  renderHowToPlayOverlay() {
    const ctx = this.ctx;
    const w = CONFIG.WIDTH;
    const h = CONFIG.HEIGHT;
    const c = CONFIG.COLORS;

    ctx.fillStyle = c.overlayBg;
    ctx.fillRect(0, 0, w, h);

    const cardW = 580;
    const cardH = 340;
    const cardX = (w - cardW) / 2;
    const cardY = (h - cardH) / 2;

    ctx.save();
    ctx.fillStyle = "rgba(12, 26, 22, 0.96)";
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.strokeStyle = c.jadeLight;
    ctx.lineWidth = 2;
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 30px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = c.goldAccent;
    ctx.fillText("HOW TO PLAY", w / 2, cardY + 42);

    const lines = [
      ["Mouse drag or Arrows", "Trace between adjacent grid points"],
      ["Enter", "Check win (closed loop, nodes inside, target area)"],
      ["Backspace / Right-Click", "Undo last step"],
      ["P", "Pause / Resume"],
      ["R", "Restart level (trace, attempts, stones, spotlight, timer)"],
      ["M", "Mute / Unmute audio"],
      ["L", "Toggle rotating spotlight cone"]
    ];

    lines.forEach(([key, desc], idx) => {
      const y = cardY + 96 + idx * 29;
      ctx.textAlign = "right";
      ctx.font = "700 13px Consolas, 'Courier New', monospace";
      ctx.fillStyle = c.jadeLight;
      ctx.fillText(key, w / 2 - 18, y);

      ctx.textAlign = "left";
      ctx.font = "400 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
      ctx.fillStyle = c.textPrimary;
      ctx.fillText(desc, w / 2 + 8, y);
    });

    ctx.textAlign = "center";
    ctx.font = "600 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = c.textMuted;
    ctx.fillText("Press H, ESC, or ENTER to close", w / 2, cardY + cardH - 26);
    ctx.restore();
  }

  drawBackdrop() {
    const ctx = this.ctx;
    const w = CONFIG.WIDTH;
    const h = CONFIG.HEIGHT;
    const c = CONFIG.COLORS;

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, c.bgTop);
    bg.addColorStop(1, c.bgBottom);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Drafting grid
    const minor = 24;
    const major = 96;

    ctx.lineWidth = 1;
    ctx.strokeStyle = c.gridMinor;
    ctx.beginPath();
    for (let x = minor; x < w; x += minor) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = minor; y < h; y += minor) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = c.gridMajor;
    ctx.beginPath();
    for (let x = major; x < w; x += major) {
      ctx.moveTo(x + 0.5, 0);
      ctx.lineTo(x + 0.5, h);
    }
    for (let y = major; y < h; y += major) {
      ctx.moveTo(0, y + 0.5);
      ctx.lineTo(w, y + 0.5);
    }
    ctx.stroke();

    // Subtle border frame inside canvas
    ctx.strokeStyle = "rgba(155, 232, 205, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(20, 20, w - 40, h - 40);

    // Corner ticks
    const tick = 14;
    ctx.strokeStyle = c.jadeMid;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, 20 + tick);
    ctx.lineTo(20, 20);
    ctx.lineTo(20 + tick, 20);

    ctx.moveTo(w - 20 - tick, 20);
    ctx.lineTo(w - 20, 20);
    ctx.lineTo(w - 20, 20 + tick);

    ctx.moveTo(20, h - 20 - tick);
    ctx.lineTo(20, h - 20);
    ctx.lineTo(20 + tick, h - 20);

    ctx.moveTo(w - 20 - tick, h - 20);
    ctx.lineTo(w - 20, h - 20);
    ctx.lineTo(w - 20, h - 20 - tick);
    ctx.stroke();
  }

  renderMenuScreen() {
    const ctx = this.ctx;
    const w = CONFIG.WIDTH;
    const h = CONFIG.HEIGHT;
    const c = CONFIG.COLORS;

    this.drawBackdrop();

    // Decorative 2D planimeter emblem
    const cx = w / 2;
    const cy = h / 2 - 96;
    const angle = Math.sin(this.elapsed * 0.9) * 0.12;

    ctx.save();
    ctx.translate(cx, cy);

    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(57, 181, 141, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(217, 194, 122, 0.45)";
    ctx.lineWidth = 1.25;
    ctx.stroke();

    const p1x = -26;
    const p1y = 18;
    const elbowX = 4 + Math.cos(angle) * 6;
    const elbowY = -20 + Math.sin(angle) * 6;
    const tipX = 28;
    const tipY = 12;

    ctx.strokeStyle = c.jadeLight;
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.lineTo(elbowX, elbowY);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    ctx.fillStyle = c.goldAccent;
    [
      [p1x, p1y, 5],
      [elbowX, elbowY, 4.5],
      [tipX, tipY, 5]
    ].forEach(([px, py, r]) => {
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.restore();

    // Main Title (preserved from Phase 1)
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = "700 54px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = c.jadeDark;
    ctx.fillText(CONFIG.TITLE, cx, h / 2 + 22);

    ctx.fillStyle = c.textPrimary;
    ctx.fillText(CONFIG.TITLE, cx, h / 2 + 19);

    // Subtitle
    ctx.font = "400 18px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = c.textMuted;
    ctx.fillText(CONFIG.SUBTITLE, cx, h / 2 + 64);

    // Divider
    ctx.strokeStyle = "rgba(217, 194, 122, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 110, h / 2 + 94);
    ctx.lineTo(cx + 110, h / 2 + 94);
    ctx.stroke();

    // Pulsing start prompt
    const pulse = 0.7 + Math.sin(this.elapsed * 2.8) * 0.3;
    ctx.globalAlpha = pulse;
    ctx.font = "600 18px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = c.jadeLight;
    ctx.fillText(`Press ENTER to Start Level ${this.currentLevelIndex + 1}`, cx, h / 2 + 128);
    ctx.globalAlpha = 1;

    // Level select buttons with unlock order & best score (Phase 17)
    const rects = this.getLevelButtonRects();
    rects.forEach((r) => {
      const selected = r.index === this.currentLevelIndex;
      ctx.save();
      ctx.fillStyle = r.unlocked
        ? (selected ? "rgba(57, 181, 141, 0.28)" : "rgba(18, 40, 34, 0.85)")
        : "rgba(12, 22, 19, 0.65)";
      ctx.fillRect(r.x, r.y, r.w, r.h);

      ctx.strokeStyle = selected
        ? c.goldAccent
        : (r.unlocked ? c.jadeMid : "rgba(140, 188, 174, 0.22)");
      ctx.lineWidth = selected ? 2.2 : 1.2;
      ctx.strokeRect(r.x, r.y, r.w, r.h);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "700 14px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
      ctx.fillStyle = r.unlocked ? c.textPrimary : "rgba(140, 188, 174, 0.45)";
      ctx.fillText(`Level ${r.id}${r.unlocked ? "" : " 🔒"}`, r.x + r.w / 2, r.y + 20);

      ctx.font = "400 11px Consolas, 'Courier New', monospace";
      ctx.fillStyle = r.unlocked ? c.goldAccent : "rgba(140, 188, 174, 0.35)";
      ctx.fillText(
        r.unlocked ? `Best: ${r.best}` : "Locked",
        r.x + r.w / 2,
        r.y + 39
      );
      ctx.restore();
    });

    // Footer metadata
    ctx.font = "400 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = "rgba(140, 188, 174, 0.72)";
    ctx.fillText(
      `Unlocked: ${this.progress.unlockedLevel}/${LEVELS.length}  •  Click/←→/1–5: Select  •  ENTER: Start  •  H: How to Play  •  M: ${this.sound.muted ? "Muted" : "SFX ON"}`,
      cx,
      h - 38
    );
  }

  renderPlayerScreen() {
    const ctx = this.ctx;
    const w = CONFIG.WIDTH;
    const h = CONFIG.HEIGHT;
    const c = CONFIG.COLORS;
    const rawLevel = LEVELS[this.currentLevelIndex] || { id: 1, name: "Level 1", targetArea: 0 };
    const level = this.getActiveLevelData(rawLevel);
    const totalStages = Array.isArray(rawLevel.targetAreas) ? rawLevel.targetAreas.length : 1;
    const targetSuffix = totalStages > 1 ? ` [${this.targetStage + 1}/${totalStages}]` : "";

    this.drawBackdrop();

    // Top HUD bar (Level, Score, Target Area, Current Area, Attempts, Time)
    const areaCells = this.trace.getAreaCells();
    const areaText = areaCells.toFixed(areaCells % 1 === 0 ? 0 : 1);
    const loopLabel = this.trace.closed ? "CLOSED" : "OPEN";

    ctx.textBaseline = "middle";
    ctx.font = "600 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";

    ctx.textAlign = "left";
    ctx.fillStyle = c.jadeLight;
    ctx.fillText(`Lvl: ${level.id}/${CONFIG.TOTAL_LEVELS}`, 32, 44);

    ctx.fillStyle = c.goldAccent;
    ctx.fillText(`Score: ${this.score}`, 122, 44);

    ctx.fillStyle = c.textPrimary;
    ctx.fillText(`Target: ${level.targetArea}${targetSuffix}`, 226, 44);

    ctx.fillStyle = this.trace.closed ? c.goldAccent : c.jadeLight;
    ctx.fillText(`Area: ${areaText} (${loopLabel})`, 362, 44);

    ctx.textAlign = "right";
    ctx.fillStyle = this.attempts <= 1 ? "#ff9e8a" : c.textPrimary;
    ctx.fillText(`Attempts: ${this.attempts}/${CONFIG.MAX_ATTEMPTS}`, w - 165, 44);

    ctx.fillStyle = this.timeLeft <= 15 ? "#ff9e8a" : c.textMuted;
    ctx.fillText(`Time: ${this.timeLeft.toFixed(1)}s`, w - 32, 44);

    // Subtle divider under HUD
    ctx.strokeStyle = "rgba(155, 232, 205, 0.18)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(28, 66);
    ctx.lineTo(w - 28, 66);
    ctx.stroke();

    // Draw 16x9 terrace garden grid with jade planimeter nodes (Phase 4)
    this.drawTerraceGardenGrid();

    // Draw blocked tiles for levels that have them (Phase 15)
    this.drawBlockedTiles(level);

    // Draw required nodes for current level (Phase 7)
    this.drawRequiredNodes(level);

    // Draw active trace and boundary wheel cursor (Phase 5)
    this.trace.draw(ctx, this.elapsed);

    // Draw moving stone counterweights (Phase 8)
    for (let i = 0; i < this.counterweights.length; i++) {
      this.counterweights[i].draw(ctx);
    }

    // Draw stone-crack particles (Phase 18)
    this.particles.draw(ctx);

    // Draw toggleable rotating spotlight cone over the grid only (Phase 9)
    // Drawn before HUD text & feedback so HUD stays fully visible
    if (this.spotlightEnabled) {
      this.drawSpotlightCone();
    }

    // Validation feedback banner when Enter fails win check (Phase 7)
    if (this.feedback) {
      ctx.save();
      const boxW = Math.min(760, w - 80);
      const boxH = 38;
      const bx = (w - boxW) / 2;
      const by = 78;
      ctx.fillStyle = "rgba(38, 18, 18, 0.9)";
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = "#e88b8b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, boxW, boxH);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = "600 14px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
      ctx.fillStyle = "#ffd6d6";
      ctx.fillText(this.feedback, w / 2, by + boxH / 2 + 1);
      ctx.restore();
    }

    // Footer hint with compact live input readout (preserving Phase 3)
    const p = this.input.pointer;
    const arrows = this.input.getArrows();
    const activeArrows = [
      arrows.up ? "↑" : "",
      arrows.down ? "↓" : "",
      arrows.left ? "←" : "",
      arrows.right ? "→" : ""
    ].filter(Boolean).join(" ") || "none";

    ctx.textAlign = "center";
    if (level.hint) {
      ctx.font = "600 12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
      ctx.fillStyle = c.goldAccent;
      ctx.fillText(level.hint, w / 2, h - 48);
    } else {
      ctx.font = "400 12px Consolas, 'Courier New', monospace";
      ctx.fillStyle = "rgba(155, 232, 205, 0.85)";
      ctx.fillText(
        `Ptr(${Math.round(p.x)},${Math.round(p.y)})  Drag:${p.dragging ? "ON" : "OFF"}  R-Click:${p.rightDown ? "ON" : "OFF"}  Arrows:${activeArrows}  Action:${this.lastAction}`,
        w / 2,
        h - 46
      );
    }

    ctx.font = "400 12px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = "rgba(140, 188, 174, 0.78)";
    ctx.fillText(
      `Nodes: ${this.trace.path.length}${this.trace.closed ? " (Closed)" : ""}  •  ENTER: Check  •  Backspace/R-Click: Undo  •  H: Help  •  L: Light  •  M: ${this.sound.muted ? "Muted" : "SFX"}  •  P: Pause  •  R: Reset`,
      w / 2,
      h - 28
    );
  }

  drawSpotlightCone() {
    const g = CONFIG.GRID;
    const gridW = g.COLS * g.CELL_SIZE;
    const gridH = g.ROWS * g.CELL_SIZE;
    const cx = g.OFFSET_X + gridW / 2;
    const cy = g.OFFSET_Y + gridH / 2;
    const radius = Math.hypot(gridW, gridH) * 0.65;
    const currentLevel = LEVELS[this.currentLevelIndex] || LEVELS[0];
    const halfSpread =
      typeof currentLevel.spotlightSpread === "number"
        ? currentLevel.spotlightSpread
        : 0.42;

    const lctx = this.lightCtx;
    lctx.clearRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // Darken only the grid region so the top HUD and bottom footer remain bright
    lctx.globalCompositeOperation = "source-over";
    lctx.fillStyle = "rgba(4, 10, 9, 0.72)";
    lctx.fillRect(g.OFFSET_X, g.OFFSET_Y, gridW, gridH);

    // Punch out the rotating spotlight cone inside the grid
    lctx.globalCompositeOperation = "destination-out";
    lctx.beginPath();
    lctx.moveTo(cx, cy);
    lctx.arc(
      cx,
      cy,
      radius,
      this.spotlightAngle - halfSpread,
      this.spotlightAngle + halfSpread
    );
    lctx.closePath();
    lctx.fill();

    // Soft center glow around pivot
    const glow = lctx.createRadialGradient(cx, cy, 8, cx, cy, 88);
    glow.addColorStop(0, "rgba(0, 0, 0, 1)");
    glow.addColorStop(1, "rgba(0, 0, 0, 0)");
    lctx.fillStyle = glow;
    lctx.beginPath();
    lctx.arc(cx, cy, 88, 0, Math.PI * 2);
    lctx.fill();

    lctx.globalCompositeOperation = "source-over";

    // Composite onto main canvas clipped strictly to the grid area
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.rect(g.OFFSET_X, g.OFFSET_Y, gridW, gridH);
    ctx.clip();
    ctx.drawImage(this.lightCanvas, 0, 0);

    // Subtle jade rim lines along cone edges
    ctx.strokeStyle = "rgba(155, 232, 205, 0.22)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(
      cx + Math.cos(this.spotlightAngle - halfSpread) * radius,
      cy + Math.sin(this.spotlightAngle - halfSpread) * radius
    );
    ctx.moveTo(cx, cy);
    ctx.lineTo(
      cx + Math.cos(this.spotlightAngle + halfSpread) * radius,
      cy + Math.sin(this.spotlightAngle + halfSpread) * radius
    );
    ctx.stroke();
    ctx.restore();
  }

  drawBlockedTiles(level) {
    if (!level || !Array.isArray(level.blockedTiles) || level.blockedTiles.length === 0) {
      return;
    }
    const ctx = this.ctx;
    const g = CONFIG.GRID;
    const s = g.CELL_SIZE;

    level.blockedTiles.forEach((tile) => {
      const x = g.OFFSET_X + tile.col * s;
      const y = g.OFFSET_Y + tile.row * s;

      ctx.save();
      ctx.fillStyle = "#2b2f2e";
      ctx.fillRect(x + 2, y + 2, s - 4, s - 4);

      ctx.strokeStyle = "rgba(217, 194, 122, 0.22)";
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + 6, y + s - 6);
      ctx.lineTo(x + s - 6, y + 6);
      ctx.moveTo(x + 6, y + 6);
      ctx.lineTo(x + s - 6, y + s - 6);
      ctx.stroke();

      ctx.strokeStyle = "#6c7572";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x + 2.5, y + 2.5, s - 5, s - 5);
      ctx.restore();
    });
  }

  drawRequiredNodes(level) {
    if (!level || !Array.isArray(level.requiredNodes)) {
      return;
    }
    const ctx = this.ctx;
    const g = CONFIG.GRID;
    const c = CONFIG.COLORS;
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 3.5);

    level.requiredNodes.forEach((node) => {
      const nx = g.OFFSET_X + node.col * g.CELL_SIZE;
      const ny = g.OFFSET_Y + node.row * g.CELL_SIZE;
      const inside = this.trace.isPointInside(node.col, node.row);

      ctx.save();
      ctx.translate(nx, ny);

      // Outer pulsing ring
      ctx.beginPath();
      ctx.arc(0, 0, 12 + pulse * 2.5, 0, Math.PI * 2);
      ctx.strokeStyle = inside
        ? "rgba(155, 232, 205, 0.75)"
        : "rgba(217, 194, 122, 0.75)";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Diamond marker
      const r = 8;
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.lineTo(r, 0);
      ctx.lineTo(0, r);
      ctx.lineTo(-r, 0);
      ctx.closePath();
      ctx.fillStyle = inside ? c.jadeLight : c.goldAccent;
      ctx.fill();
      ctx.strokeStyle = "#0b1a16";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.restore();
    });
  }

  getNearestGridNode(x, y) {
    const g = CONFIG.GRID;
    const col = Math.round((x - g.OFFSET_X) / g.CELL_SIZE);
    const row = Math.round((y - g.OFFSET_Y) / g.CELL_SIZE);
    if (col < 0 || col > g.COLS || row < 0 || row > g.ROWS) {
      return null;
    }
    return { col, row };
  }

  updateTracing() {
    // Undo with Backspace or Right-Click
    if (this.input.wasPressed("Backspace")) {
      this.lastAction = this.trace.undo() ? "Undo (Backspace)" : "Undo (empty)";
      return;
    }
    if (this.input.pointer.rightJustPressed) {
      this.lastAction = this.trace.undo() ? "Undo (Right-Click)" : "Undo (empty)";
      return;
    }

    // Arrow key adjacent stepping
    let dCol = 0;
    let dRow = 0;
    if (this.input.wasPressed("ArrowUp")) dRow = -1;
    else if (this.input.wasPressed("ArrowDown")) dRow = 1;
    else if (this.input.wasPressed("ArrowLeft")) dCol = -1;
    else if (this.input.wasPressed("ArrowRight")) dCol = 1;

    if (dCol !== 0 || dRow !== 0) {
      const targetCol = this.trace.cursor.col + dCol;
      const targetRow = this.trace.cursor.row + dRow;
      const res = this.trace.tryAddPoint(targetCol, targetRow);
      if (res === "blocked") {
        this.lastAction = "Blocked (self-cross/edge)";
      } else if (res === "closed") {
        this.lastAction = "Loop Closed!";
      } else if (res === "undo") {
        this.lastAction = "Undo (step back)";
      } else if (res === "added" || res === "started") {
        this.lastAction = `Trace (${targetCol},${targetRow})`;
      }
      return;
    }

    // Mouse click / drag tracing
    const p = this.input.pointer;
    const node = this.getNearestGridNode(p.x, p.y);
    if (!node) {
      return;
    }

    if (p.justDown || p.dragging) {
      const res = this.trace.tryAddPoint(node.col, node.row);
      if (res === "started") {
        this.lastAction = `Start (${node.col},${node.row})`;
      } else if (res === "added") {
        this.lastAction = `Trace (${node.col},${node.row})`;
      } else if (res === "closed") {
        this.lastAction = "Loop Closed!";
      } else if (res === "undo") {
        this.lastAction = "Undo (step back)";
      } else if (res === "blocked") {
        this.lastAction = "Blocked (adjacent / no cross)";
      }
    } else if (this.trace.path.length === 0) {
      this.trace.setCursor(node.col, node.row);
    }
  }

  updateCounterweights(dt) {
    for (let i = 0; i < this.counterweights.length; i++) {
      const cw = this.counterweights[i];
      cw.update(dt);
      if (this.trace.path.length >= 2 && cw.hitsTrace(this.trace)) {
        const pos = cw.getPixelPos();
        cw.triggerCrack();
        this.particles.spawnStoneCracks(pos.x, pos.y, 18);
        this.sound.playDamage();
        this.trace.reset();
        this.attempts = Math.max(0, this.attempts - 1);
        if (this.attempts <= 0) {
          this.feedback = "";
          this.feedbackTimer = 0;
          this.lastAction = "Out of attempts!";
          this.setState(CONFIG.STATES.LOSE);
        } else {
          this.feedback = `Stone counterweight broke the trace! ${this.attempts} attempt${this.attempts === 1 ? "" : "s"} left.`;
          this.feedbackTimer = 3.0;
          this.lastAction = `Trace broken (${this.attempts} left)`;
        }
        return;
      }
    }
  }

  drawTerraceGardenGrid() {
    const ctx = this.ctx;
    const g = CONFIG.GRID;
    const c = CONFIG.COLORS;
    const gridW = g.COLS * g.CELL_SIZE;
    const gridH = g.ROWS * g.CELL_SIZE;

    // Outer terrace frame shadow
    ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
    ctx.fillRect(g.OFFSET_X - 4, g.OFFSET_Y - 2, gridW + 8, gridH + 10);

    // Draw 16x9 terrace tiles
    for (let row = 0; row < g.ROWS; row++) {
      for (let col = 0; col < g.COLS; col++) {
        const x = g.OFFSET_X + col * g.CELL_SIZE;
        const y = g.OFFSET_Y + row * g.CELL_SIZE;
        const s = g.CELL_SIZE;

        // Alternating jade/moss terrace stone tone with subtle tier shading
        const tierShade = ((row + col) % 2 === 0) ? c.terraceA : c.terraceB;
        ctx.fillStyle = tierShade;
        ctx.fillRect(x, y, s, s);

        // Subtle stepped inner terrace highlight (top-left bevel)
        ctx.fillStyle = c.terraceBevel;
        ctx.fillRect(x + 2, y + 2, s - 4, 4);
        ctx.fillRect(x + 2, y + 2, 4, s - 4);

        // Subtle terrace tile border
        ctx.strokeStyle = c.terraceBorder;
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
      }
    }

    // Crisp outer terrace border
    ctx.strokeStyle = c.jadeMid;
    ctx.lineWidth = 2;
    ctx.strokeRect(g.OFFSET_X, g.OFFSET_Y, gridW, gridH);

    // Hover highlight for nearest planimeter node
    const p = this.input.pointer;
    const hoverCol = Math.round((p.x - g.OFFSET_X) / g.CELL_SIZE);
    const hoverRow = Math.round((p.y - g.OFFSET_Y) / g.CELL_SIZE);
    const hasHover =
      hoverCol >= 0 &&
      hoverCol <= g.COLS &&
      hoverRow >= 0 &&
      hoverRow <= g.ROWS &&
      p.x >= g.OFFSET_X - g.CELL_SIZE * 0.4 &&
      p.x <= g.OFFSET_X + gridW + g.CELL_SIZE * 0.4 &&
      p.y >= g.OFFSET_Y - g.CELL_SIZE * 0.4 &&
      p.y <= g.OFFSET_Y + gridH + g.CELL_SIZE * 0.4;

    // Draw jade planimeter nodes at every grid intersection
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 2.4);
    for (let row = 0; row <= g.ROWS; row++) {
      for (let col = 0; col <= g.COLS; col++) {
        const nx = g.OFFSET_X + col * g.CELL_SIZE;
        const ny = g.OFFSET_Y + row * g.CELL_SIZE;
        const isHovered = hasHover && col === hoverCol && row === hoverRow;

        // Soft outer halo on hovered node
        if (isHovered) {
          ctx.beginPath();
          ctx.arc(nx, ny, 9 + pulse * 2, 0, Math.PI * 2);
          ctx.fillStyle = "rgba(155, 232, 205, 0.22)";
          ctx.fill();
        }

        // Outer jade ring
        ctx.beginPath();
        ctx.arc(nx, ny, isHovered ? 5.5 : 4, 0, Math.PI * 2);
        ctx.fillStyle = isHovered ? c.nodeInner : c.nodeOuter;
        ctx.fill();

        // Subtle dark outline for crisp contrast
        ctx.strokeStyle = "#0b1a16";
        ctx.lineWidth = 1;
        ctx.stroke();

        // Gold pinpoint center
        ctx.beginPath();
        ctx.arc(nx, ny, isHovered ? 2 : 1.4, 0, Math.PI * 2);
        ctx.fillStyle = c.nodePin;
        ctx.fill();
      }
    }
  }

  renderOverlay(heading, subtext, headingColor) {
    const ctx = this.ctx;
    const w = CONFIG.WIDTH;
    const h = CONFIG.HEIGHT;
    const c = CONFIG.COLORS;
    const level = LEVELS[this.currentLevelIndex] || LEVELS[0];
    const areaCells = this.trace.getAreaCells();
    const areaText = areaCells.toFixed(areaCells % 1 === 0 ? 0 : 1);

    ctx.fillStyle = c.overlayBg;
    ctx.fillRect(0, 0, w, h);

    // Framed overlay card
    const cardW = 460;
    const cardH = 220;
    const cardX = (w - cardW) / 2;
    const cardY = (h - cardH) / 2;

    ctx.save();
    ctx.fillStyle = "rgba(12, 26, 22, 0.94)";
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.strokeStyle = headingColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = "700 44px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = headingColor;
    ctx.fillText(heading, w / 2, cardY + 56);

    ctx.font = "400 14px Consolas, 'Courier New', monospace";
    ctx.fillStyle = c.textMuted;
    ctx.fillText(
      `Lvl ${level.id}/${CONFIG.TOTAL_LEVELS}  |  Score: ${this.score}  |  Area: ${areaText}/${level.targetArea}`,
      w / 2,
      cardY + 108
    );
    ctx.fillText(
      `Attempts: ${this.attempts}/${CONFIG.MAX_ATTEMPTS}  |  Time: ${this.timeLeft.toFixed(1)}s`,
      w / 2,
      cardY + 134
    );

    ctx.font = "600 15px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = c.textPrimary;
    ctx.fillText(subtext, w / 2, cardY + 180);
    ctx.restore();
  }
}
