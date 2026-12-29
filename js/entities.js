// Jade Planimeter - Entities (Phase 5: Planimeter Trace & Boundary Wheel Cursor)
class PlanimeterTrace {
  constructor() {
    this.path = [];
    this.closed = false;
    this.cursor = { col: 0, row: 0 };
    this.wheelAngle = 0;
  }

  reset() {
    this.path = [];
    this.closed = false;
    this.wheelAngle = 0;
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
      ctx.fillStyle = "rgba(57, 181, 141, 0.22)";
      ctx.fill();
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
      ctx.strokeStyle = c.jadeLight;
      ctx.lineWidth = 4;
      ctx.lineJoin = "round";
      ctx.lineCap = "round";
      ctx.stroke();

      // Inner gold thread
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

const Entities = {
  PlanimeterTrace
};
