// Jade Planimeter - Entities (Phase 5: Planimeter Trace & Boundary Wheel Cursor)
class PlanimeterTrace {
  constructor() {
    this.path = [];
    this.closed = false;
    this.cursor = { col: 0, row: 0 };
    this.wheelAngle = 0;
    this.successFill = 0;
  }

  reset() {
    this.path = [];
    this.closed = false;
    this.wheelAngle = 0;
    this.successFill = 0;
  }

  triggerSuccessFill() {
    this.successFill = 1;
  }

  update(dt) {
    if (this.successFill > 0) {
      this.successFill = Math.max(0, this.successFill - dt * 0.45);
    }
  }

  inBounds(col, row) {
    return (
      col >= 0 &&
      col <= CONFIG.GRID.COLS &&
      row >= 0 &&
      row <= CONFIG.GRID.ROWS
    );
  }

  isAdjacent(a, b) {
    return Math.abs(a.col - b.col) + Math.abs(a.row - b.row) === 1;
  }

  findPointIndex(col, row) {
    for (let i = 0; i < this.path.length; i++) {
      if (this.path[i].col === col && this.path[i].row === row) {
        return i;
      }
    }
    return -1;
  }

  setCursor(col, row) {
    if (!this.inBounds(col, row)) {
      return;
    }
    if (col !== this.cursor.col || row !== this.cursor.row) {
      this.wheelAngle += 0.65;
    }
    this.cursor.col = col;
    this.cursor.row = row;
  }

  undo() {
    if (this.closed) {
      this.closed = false;
      this.path.pop();
      if (this.path.length > 0) {
        const last = this.path[this.path.length - 1];
        this.setCursor(last.col, last.row);
      }
      return true;
    }
    if (this.path.length > 0) {
      this.path.pop();
      if (this.path.length > 0) {
        const last = this.path[this.path.length - 1];
        this.setCursor(last.col, last.row);
      }
      return true;
    }
    return false;
  }

  getSignedShoelaceArea() {
    const n = this.path.length;
    if (n < 3) {
      return 0;
    }
    const count = this.closed ? n - 1 : n;
    let sum = 0;
    for (let i = 0; i < count; i++) {
      const a = this.path[i];
      const b = this.path[(i + 1) % count];
      sum += a.col * b.row - b.col * a.row;
    }
    return sum * 0.5;
  }

  getAreaCells() {
    return Math.abs(this.getSignedShoelaceArea());
  }

  getCentroid() {
    const count = this.closed ? this.path.length - 1 : this.path.length;
    if (count <= 0) {
      return { col: 0, row: 0 };
    }
    let sumCol = 0;
    let sumRow = 0;
    for (let i = 0; i < count; i++) {
      sumCol += this.path[i].col;
      sumRow += this.path[i].row;
    }
    return { col: sumCol / count, row: sumRow / count };
  }

  isPointOnBoundary(col, row) {
    const n = this.path.length;
    if (n < 2) return false;
    const count = this.closed ? n - 1 : n;
    for (let i = 0; i < count; i++) {
      const a = this.path[i];
      const b = this.path[(i + 1) % n];
      const minC = Math.min(a.col, b.col);
      const maxC = Math.max(a.col, b.col);
      const minR = Math.min(a.row, b.row);
      const maxR = Math.max(a.row, b.row);
      if (col >= minC && col <= maxC && row >= minR && row <= maxR) {
        const cross = (b.col - a.col) * (row - a.row) - (b.row - a.row) * (col - a.col);
        if (cross === 0) return true;
      }
    }
    return false;
  }

  isPointInside(col, row) {
    if (!this.closed || this.path.length < 4) {
      return false;
    }
    if (this.isPointOnBoundary(col, row)) {
      return false;
    }
    const n = this.path.length - 1;
    let inside = false;
    for (let i = 0, j = n - 1; i < n; j = i++) {
      const xi = this.path[i].col;
      const yi = this.path[i].row;
      const xj = this.path[j].col;
      const yj = this.path[j].row;

      const intersect =
        yi > row !== yj > row &&
        col < ((xj - xi) * (row - yi)) / (yj - yi) + xi;
      if (intersect) {
        inside = !inside;
      }
    }
    return inside;
  }

  getMissingRequiredNodes(requiredNodes) {
    if (!Array.isArray(requiredNodes)) {
      return [];
    }
    return requiredNodes.filter((node) => !this.isPointInside(node.col, node.row));
  }

  validateWin(level) {
    if (!this.closed) {
      return {
        ok: false,
        reason: "Loop is open — close it back to the start node first."
      };
    }

    const area = this.getAreaCells();
    const target = level.targetArea;
    const missing = this.getMissingRequiredNodes(level.requiredNodes);

    const issues = [];
    if (area !== target) {
      issues.push(`Area is ${area} cells (target: ${target})`);
    }
    if (missing.length > 0) {
      issues.push(`${missing.length} required node${missing.length === 1 ? "" : "s"} outside loop`);
    }

    if (issues.length > 0) {
      return {
        ok: false,
        reason: issues.join("  •  ")
      };
    }

    return {
      ok: true,
      reason: "Loop valid! All required nodes enclosed and target area matched."
    };
  }

  tryAddPoint(col, row) {
    if (!this.inBounds(col, row)) {
      return "blocked";
    }

    if (this.closed) {
      return "blocked";
    }

    // Starting the trace
    if (this.path.length === 0) {
      this.path.push({ col, row });
      this.setCursor(col, row);
      return "started";
    }

    const last = this.path[this.path.length - 1];
    if (last.col === col && last.row === row) {
      return "noop";
    }

    // Only allow orthogonal adjacent steps
    if (!this.isAdjacent(last, { col, row })) {
      return "blocked";
    }

    // Stepping back onto the immediately previous node acts as undo
    if (this.path.length >= 2) {
      const prev = this.path[this.path.length - 2];
      if (prev.col === col && prev.row === row) {
        this.undo();
        return "undo";
      }
    }

    const existingIdx = this.findPointIndex(col, row);

    // Closing the loop cleanly back to the start node (needs at least 4 nodes)
    if (existingIdx === 0 && this.path.length >= 4) {
      this.path.push({ col, row });
      this.closed = true;
      this.setCursor(col, row);
      return "closed";
    }

    // Prevent any self-crossing
    if (existingIdx !== -1) {
      return "blocked";
    }

    this.path.push({ col, row });
    this.setCursor(col, row);
    return "added";
  }

  draw(ctx, elapsed) {
    const g = CONFIG.GRID;
    const c = CONFIG.COLORS;

    // Draw translucent fill when loop is closed
    if (this.closed && this.path.length >= 4) {
      ctx.save();
      ctx.beginPath();
      this.path.forEach((pt, idx) => {
        const x = g.OFFSET_X + pt.col * g.CELL_SIZE;
        const y = g.OFFSET_Y + pt.row * g.CELL_SIZE;
        if (idx === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.closePath();
      const fillAlpha = 0.22 + this.successFill * 0.36;
      ctx.fillStyle = `rgba(57, 181, 141, ${fillAlpha.toFixed(2)})`;
      ctx.fill();

      if (this.successFill > 0) {
        ctx.strokeStyle = `rgba(155, 232, 205, ${(this.successFill * 0.9).toFixed(2)})`;
        ctx.lineWidth = 6;
        ctx.stroke();
      }

      // In-loop shoelace area badge
      const area = this.getAreaCells();
      const center = this.getCentroid();
      const bx = g.OFFSET_X + center.col * g.CELL_SIZE;
      const by = g.OFFSET_Y + center.row * g.CELL_SIZE;

      ctx.font = "700 18px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "rgba(8, 18, 16, 0.72)";
      ctx.fillRect(bx - 58, by - 16, 116, 32);
      ctx.strokeStyle = c.goldAccent;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(bx - 58, by - 16, 116, 32);
      ctx.fillStyle = c.jadeLight;
      ctx.fillText(`${area.toFixed(area % 1 === 0 ? 0 : 1)} cells`, bx, by + 1);
      ctx.restore();
    }

    // Draw traced boundary path
    if (this.path.length >= 2) {
      ctx.save();
      ctx.beginPath();
      this.path.forEach((pt, idx) => {
        const x = g.OFFSET_X + pt.col * g.CELL_SIZE;
        const y = g.OFFSET_Y + pt.row * g.CELL_SIZE;
        if (idx === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.shadowColor = "#39b58d";
      ctx.shadowBlur = 14;
      ctx.strokeStyle = c.jadeLight;
      ctx.lineWidth = 4;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();

      // Inner gold thread
      ctx.shadowBlur = 0;
      ctx.strokeStyle = c.goldAccent;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Highlight start node
    if (this.path.length > 0) {
      const start = this.path[0];
      const sx = g.OFFSET_X + start.col * g.CELL_SIZE;
      const sy = g.OFFSET_Y + start.row * g.CELL_SIZE;

      ctx.save();
      ctx.beginPath();
      ctx.arc(sx, sy, 8, 0, Math.PI * 2);
      ctx.strokeStyle = c.goldAccent;
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(sx, sy, 4, 0, Math.PI * 2);
      ctx.fillStyle = c.goldAccent;
      ctx.fill();
      ctx.restore();
    }

    // Draw boundary wheel cursor
    const cx = g.OFFSET_X + this.cursor.col * g.CELL_SIZE;
    const cy = g.OFFSET_Y + this.cursor.row * g.CELL_SIZE;
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4);

    ctx.save();
    ctx.translate(cx, cy);

    // Outer jade glow ring
    ctx.beginPath();
    ctx.arc(0, 0, 14 + pulse * 1.8, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(155, 232, 205, 0.45)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Rotating planimeter wheel spokes
    ctx.rotate(this.wheelAngle);
    ctx.beginPath();
    ctx.arc(0, 0, 10, 0, Math.PI * 2);
    ctx.strokeStyle = c.goldAccent;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.strokeStyle = c.jadeLight;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * -9, Math.sin(a) * -9);
      ctx.lineTo(Math.cos(a) * 9, Math.sin(a) * 9);
      ctx.stroke();
    }

    // Center hub
    ctx.beginPath();
    ctx.arc(0, 0, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#0b1a16";
    ctx.fill();
    ctx.strokeStyle = c.goldAccent;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.restore();
  }
}

class StoneCounterweight {
  constructor(def) {
    this.baseCol = def.col;
    this.baseRow = def.row;
    this.col = def.col;
    this.row = def.row;
    this.dirCol = def.dirCol || 0;
    this.dirRow = def.dirRow || 0;
    this.range = def.range || 2;
    this.speed = def.speed || 1.5;
    this.radius = def.radius || 14;
    this.phase = 0;
    this.crackFlash = 0;
    this.warnsBeforeCrack = Boolean(def.warnsBeforeCrack);
    this.warningPulse = 0;
    this.isWarning = false;
  }

  update(dt) {
    this.phase += dt * this.speed;
    const offset = Math.sin(this.phase) * this.range;
    this.col = this.baseCol + this.dirCol * offset;
    this.row = this.baseRow + this.dirRow * offset;
    if (this.crackFlash > 0) {
      this.crackFlash = Math.max(0, this.crackFlash - dt * 2.5);
    }
    if (this.warnsBeforeCrack) {
      this.warningPulse += dt * 7;
      // Show periodic pre-crack warning near turnarounds
      this.isWarning = Math.abs(Math.cos(this.phase)) < 0.35;
    }
  }

  triggerCrack() {
    this.crackFlash = 1;
  }

  getPixelPos() {
    const g = CONFIG.GRID;
    return {
      x: g.OFFSET_X + this.col * g.CELL_SIZE,
      y: g.OFFSET_Y + this.row * g.CELL_SIZE
    };
  }

  hitsTrace(trace) {
    if (!trace || trace.path.length < 2) {
      return false;
    }
    const g = CONFIG.GRID;
    const pos = this.getPixelPos();
    const rSq = (this.radius + 1.5) * (this.radius + 1.5);

    for (let i = 0; i < trace.path.length - 1; i++) {
      const a = trace.path[i];
      const b = trace.path[i + 1];
      const ax = g.OFFSET_X + a.col * g.CELL_SIZE;
      const ay = g.OFFSET_Y + a.row * g.CELL_SIZE;
      const bx = g.OFFSET_X + b.col * g.CELL_SIZE;
      const by = g.OFFSET_Y + b.row * g.CELL_SIZE;

      const abx = bx - ax;
      const aby = by - ay;
      const abLenSq = abx * abx + aby * aby;
      let t = 0;
      if (abLenSq > 0) {
        t = ((pos.x - ax) * abx + (pos.y - ay) * aby) / abLenSq;
        t = Math.max(0, Math.min(1, t));
      }
      const cx = ax + abx * t;
      const cy = ay + aby * t;
      const dx = pos.x - cx;
      const dy = pos.y - cy;
      if (dx * dx + dy * dy <= rSq) {
        return true;
      }
    }
    return false;
  }

  draw(ctx) {
    const pos = this.getPixelPos();
    const r = this.radius;

    ctx.save();
    ctx.translate(pos.x, pos.y);

    // Subtle ground shadow
    ctx.beginPath();
    ctx.ellipse(2, 5, r, r * 0.72, 0, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
    ctx.fill();

    // Octagonal stone counterweight body
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 + Math.PI / 8;
      const vx = Math.cos(a) * r;
      const vy = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.fillStyle = this.crackFlash > 0 ? "#6a4842" : "#4a5250";
    ctx.fill();
    ctx.strokeStyle = this.crackFlash > 0 ? "#ff9e8a" : "#8fa09a";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Warning halo before cracking apart (Level 3+ warning counterweights)
    if (this.warnsBeforeCrack && this.isWarning) {
      const wAlpha = 0.45 + 0.45 * Math.sin(this.warningPulse);
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255, 196, 102, ${wAlpha.toFixed(2)})`;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.font = "700 13px 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillStyle = "#ffd480";
      ctx.fillText("!", 0, -r - 6);
    }

    // Etched stone cracks
    ctx.strokeStyle = this.crackFlash > 0 ? "#ffd4a8" : "#1f2624";
    ctx.lineWidth = this.crackFlash > 0 ? 1.8 : 1.3;
    ctx.beginPath();
    ctx.moveTo(-r * 0.55, -r * 0.3);
    ctx.lineTo(-r * 0.1, 0);
    ctx.lineTo(r * 0.45, -r * 0.45);
    ctx.moveTo(-r * 0.1, 0);
    ctx.lineTo(r * 0.25, r * 0.55);
    ctx.moveTo(-r * 0.3, r * 0.45);
    ctx.lineTo(-r * 0.05, r * 0.15);
    ctx.stroke();

    ctx.restore();
  }
}

class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  clear() {
    this.particles = [];
  }

  spawnStoneCracks(x, y, count = 18) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const speed = 55 + Math.random() * 145;
      const isSpark = i % 3 === 0;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        size: isSpark ? 2.5 + Math.random() * 2 : 3.5 + Math.random() * 4,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        color: isSpark ? "#ffd480" : (i % 2 === 0 ? "#8fa09a" : "#4a5250"),
        isSpark
      });
    }
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const pt = this.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 220 * dt;
      pt.vx *= 0.97;
      pt.rot += pt.vrot * dt;
      pt.life -= dt;
      if (pt.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  draw(ctx) {
    for (let i = 0; i < this.particles.length; i++) {
      const pt = this.particles[i];
      const alpha = Math.max(0, Math.min(1, pt.life / pt.maxLife));
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      if (pt.isSpark) {
        ctx.beginPath();
        ctx.arc(0, 0, pt.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillRect(-pt.size * 0.5, -pt.size * 0.4, pt.size, pt.size * 0.8);
      }
      ctx.restore();
    }
  }
}

const Entities = {
  PlanimeterTrace,
  StoneCounterweight,
  ParticleSystem
};
