// Jade Planimeter - Input Handler (Phase 3: Drag, Arrows, Enter, Backspace, Right-Click, P, R, Blur Reset)
class InputHandler {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.justPressed = new Set();

    this.pointer = {
      x: 0,
      y: 0,
      down: false,
      justDown: false,
      justUp: false,
      dragging: false,
      dragStartX: 0,
      dragStartY: 0,
      dragDX: 0,
      dragDY: 0,
      rightDown: false,
      rightJustPressed: false
    };

    this._preventedKeys = new Set([
      "ArrowUp",
      "ArrowDown",
      "ArrowLeft",
      "ArrowRight",
      "Backspace"
    ]);

    this._onKeyDown = (e) => {
      if (this._preventedKeys.has(e.code)) {
        e.preventDefault();
      }
      if (!e.repeat && !this.keys.has(e.code)) {
        this.justPressed.add(e.code);
      }
      this.keys.add(e.code);
    };

    this._onKeyUp = (e) => {
      this.keys.delete(e.code);
    };

    this._updatePointerCoords = (e) => {
      const rect = this.canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        return;
      }
      const scaleX = this.canvas.width / rect.width;
      const scaleY = this.canvas.height / rect.height;
      this.pointer.x = (e.clientX - rect.left) * scaleX;
      this.pointer.y = (e.clientY - rect.top) * scaleY;
    };

    this._onMouseMove = (e) => {
      this._updatePointerCoords(e);
      if (this.pointer.down) {
        this.pointer.dragging = true;
        this.pointer.dragDX = this.pointer.x - this.pointer.dragStartX;
        this.pointer.dragDY = this.pointer.y - this.pointer.dragStartY;
      }
    };

    this._onMouseDown = (e) => {
      this._updatePointerCoords(e);
      if (e.button === 0) {
        this.pointer.down = true;
        this.pointer.justDown = true;
        this.pointer.dragging = false;
        this.pointer.dragStartX = this.pointer.x;
        this.pointer.dragStartY = this.pointer.y;
        this.pointer.dragDX = 0;
        this.pointer.dragDY = 0;
      } else if (e.button === 2) {
        e.preventDefault();
        if (!this.pointer.rightDown) {
          this.pointer.rightJustPressed = true;
        }
        this.pointer.rightDown = true;
      }
    };

    this._onMouseUp = (e) => {
      this._updatePointerCoords(e);
      if (e.button === 0) {
        this.pointer.down = false;
        this.pointer.justUp = true;
        this.pointer.dragging = false;
        this.pointer.dragDX = 0;
        this.pointer.dragDY = 0;
      } else if (e.button === 2) {
        this.pointer.rightDown = false;
      }
    };

    this._onContextMenu = (e) => {
      e.preventDefault();
    };

    this._onBlur = () => {
      this.reset();
    };

    window.addEventListener("keydown", this._onKeyDown);
    window.addEventListener("keyup", this._onKeyUp);
    this.canvas.addEventListener("mousemove", this._onMouseMove);
    this.canvas.addEventListener("mousedown", this._onMouseDown);
    window.addEventListener("mouseup", this._onMouseUp);
    this.canvas.addEventListener("contextmenu", this._onContextMenu);
    window.addEventListener("blur", this._onBlur);
  }

  isDown(code) {
    return this.keys.has(code);
  }

  wasPressed(code) {
    return this.justPressed.has(code);
  }

  getArrows() {
    return {
      up: this.keys.has("ArrowUp"),
      down: this.keys.has("ArrowDown"),
      left: this.keys.has("ArrowLeft"),
      right: this.keys.has("ArrowRight")
    };
  }

  endFrame() {
    this.justPressed.clear();
    this.pointer.justDown = false;
    this.pointer.justUp = false;
    this.pointer.rightJustPressed = false;
  }

  reset() {
    this.keys.clear();
    this.justPressed.clear();
    this.pointer.down = false;
    this.pointer.justDown = false;
    this.pointer.justUp = false;
    this.pointer.dragging = false;
    this.pointer.dragDX = 0;
    this.pointer.dragDY = 0;
    this.pointer.rightDown = false;
    this.pointer.rightJustPressed = false;
  }

  destroy() {
    window.removeEventListener("keydown", this._onKeyDown);
    window.removeEventListener("keyup", this._onKeyUp);
    this.canvas.removeEventListener("mousemove", this._onMouseMove);
    this.canvas.removeEventListener("mousedown", this._onMouseDown);
    window.removeEventListener("mouseup", this._onMouseUp);
    this.canvas.removeEventListener("contextmenu", this._onContextMenu);
    window.removeEventListener("blur", this._onBlur);
  }
}
