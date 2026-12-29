// Jade Planimeter - Game Controller (Phase 2: Delta-Time Loop & States)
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
    this.lastAction = "None";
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

    // Handle state transitions
    if (this.input.wasPressed("Enter")) {
      if (this.state === S.MENU || this.state === S.WIN || this.state === S.LOSE) {
        this.playTime = 0;
        this.setState(S.PLAYER);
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
        this.playTime = 0;
        this.lastAction = "Reset (R)";
        this.setState(S.PLAYER);
      }
    }

    if (this.state === S.PLAYER) {
      if (this.input.wasPressed("Backspace")) {
        this.lastAction = "Backspace";
      } else if (this.input.pointer.rightJustPressed) {
        this.lastAction = "Right-Click";
      } else if (this.input.pointer.dragging) {
        this.lastAction = `Drag (${Math.round(this.input.pointer.dragDX)}, ${Math.round(this.input.pointer.dragDY)})`;
      }
    }

    // Update timers only when not paused
    if (this.state !== S.PAUSED) {
      this.elapsed += dt;
    }
    if (this.state === S.PLAYER) {
      this.playTime += dt;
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
        this.renderOverlay("PAUSED", "Press P to Resume", CONFIG.COLORS.goldAccent);
        break;
      case S.WIN:
        this.renderPlayerScreen();
        this.renderOverlay("WIN", "Press ENTER to Play Again", CONFIG.COLORS.jadeLight);
        break;
      case S.LOSE:
        this.renderPlayerScreen();
        this.renderOverlay("LOSE", "Press ENTER to Retry", "#e88b8b");
        break;
      default:
        this.renderMenuScreen();
        break;
    }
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
    ctx.fillText("Press ENTER to Start", cx, h / 2 + 128);
    ctx.globalAlpha = 1;

    // Footer metadata
    ctx.font = "400 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = "rgba(140, 188, 174, 0.72)";
    ctx.fillText(
      `STATUS: ${this.state}  •  DT Cap: ${CONFIG.DT_CAP}s  •  ${LEVELS.length} Levels Planned`,
      cx,
      h - 42
    );
  }

  renderPlayerScreen() {
    const ctx = this.ctx;
    const w = CONFIG.WIDTH;
    const h = CONFIG.HEIGHT;
    const c = CONFIG.COLORS;
    const level = LEVELS[this.currentLevelIndex] || { id: 1, name: "Level 1" };

    this.drawBackdrop();

    // Top HUD bar
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = "600 14px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = c.jadeLight;
    ctx.fillText(`STATUS: ${this.state}`, 36, 44);

    ctx.textAlign = "center";
    ctx.fillStyle = c.textPrimary;
    ctx.fillText(`Level ${level.id} / ${CONFIG.TOTAL_LEVELS} — ${level.name}`, w / 2, 44);

    ctx.textAlign = "right";
    ctx.fillStyle = c.textMuted;
    ctx.fillText(
      `Time: ${this.playTime.toFixed(1)}s  |  dt: ${(this.lastDt * 1000).toFixed(1)}ms`,
      w - 36,
      44
    );

    // Subtle divider under HUD
    ctx.strokeStyle = "rgba(155, 232, 205, 0.18)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(28, 66);
    ctx.lineTo(w - 28, 66);
    ctx.stroke();

    // Placeholder center panel for current phase
    const cx = w / 2;
    const cy = h / 2;
    ctx.textAlign = "center";
    ctx.font = "600 24px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = c.textPrimary;
    ctx.fillText("PLAYER STATE ACTIVE", cx, cy - 54);

    ctx.font = "400 15px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = c.textMuted;
    ctx.fillText(CONFIG.PHASE_LABEL, cx, cy - 26);

    // Live input readout (Phase 3 verification)
    const p = this.input.pointer;
    const arrows = this.input.getArrows();
    const activeArrows = [
      arrows.up ? "↑" : "",
      arrows.down ? "↓" : "",
      arrows.left ? "←" : "",
      arrows.right ? "→" : ""
    ].filter(Boolean).join(" ") || "none";

    ctx.font = "400 14px Consolas, 'Courier New', monospace";
    ctx.fillStyle = c.jadeLight;
    ctx.fillText(
      `Pointer: (${Math.round(p.x)}, ${Math.round(p.y)})  |  Drag: ${p.dragging ? "YES" : "NO"}  |  Right: ${p.rightDown ? "DOWN" : "UP"}`,
      cx,
      cy + 18
    );
    ctx.fillStyle = c.goldAccent;
    ctx.fillText(
      `Arrows: ${activeArrows}  |  Last Action: ${this.lastAction}`,
      cx,
      cy + 46
    );

    // Footer hint
    ctx.font = "400 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = "rgba(140, 188, 174, 0.78)";
    ctx.fillText("Arrows / Drag / Right-Click / Backspace  •  P: Pause  •  R: Reset", cx, h - 42);
  }

  renderOverlay(heading, subtext, headingColor) {
    const ctx = this.ctx;
    const w = CONFIG.WIDTH;
    const h = CONFIG.HEIGHT;
    const c = CONFIG.COLORS;

    ctx.fillStyle = c.overlayBg;
    ctx.fillRect(0, 0, w, h);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.font = "700 48px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = headingColor;
    ctx.fillText(heading, w / 2, h / 2 - 18);

    ctx.font = "400 18px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = c.textPrimary;
    ctx.fillText(subtext, w / 2, h / 2 + 28);
  }
}
