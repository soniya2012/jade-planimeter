// Jade Planimeter - Game Controller (Phase 1: Title Screen Only)
class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.input = new InputHandler(canvas);
    this.state = "title";
    this.elapsed = 0;
  }

  update(dt) {
    this.elapsed += dt;
  }

  render() {
    if (this.state === "title") {
      this.renderTitleScreen();
    }
  }

  renderTitleScreen() {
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
    // Top-left
    ctx.moveTo(20, 20 + tick);
    ctx.lineTo(20, 20);
    ctx.lineTo(20 + tick, 20);
    // Top-right
    ctx.moveTo(w - 20 - tick, 20);
    ctx.lineTo(w - 20, 20);
    ctx.lineTo(w - 20, 20 + tick);
    // Bottom-left
    ctx.moveTo(20, h - 20 - tick);
    ctx.lineTo(20, h - 20);
    ctx.lineTo(20 + tick, h - 20);
    // Bottom-right
    ctx.moveTo(w - 20 - tick, h - 20);
    ctx.lineTo(w - 20, h - 20);
    ctx.lineTo(w - 20, h - 20 - tick);
    ctx.stroke();

    // Decorative 2D planimeter emblem
    const cx = w / 2;
    const cy = h / 2 - 96;
    const angle = Math.sin(this.elapsed * 0.9) * 0.12;

    ctx.save();
    ctx.translate(cx, cy);

    // Outer brass/jade ring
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

    // Stylized articulated planimeter arm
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

    // Pivot dots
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

    // Main Title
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

    // Subtle divider
    ctx.strokeStyle = "rgba(217, 194, 122, 0.45)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 110, h / 2 + 94);
    ctx.lineTo(cx + 110, h / 2 + 94);
    ctx.stroke();

    // Phase badge
    const pulse = 0.72 + Math.sin(this.elapsed * 2.2) * 0.28;
    ctx.globalAlpha = pulse;
    ctx.font = "600 15px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = c.jadeLight;
    ctx.fillText(CONFIG.PHASE_LABEL, cx, h / 2 + 126);
    ctx.globalAlpha = 1;

    // Footer metadata
    ctx.font = "400 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
    ctx.fillStyle = "rgba(140, 188, 174, 0.72)";
    ctx.fillText(
      `960×600 Canvas  •  2D Plain JS  •  ${LEVELS.length} Levels Planned`,
      cx,
      h - 42
    );
  }
}
