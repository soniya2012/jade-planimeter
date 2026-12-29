// Jade Planimeter - Entry Point (Single Animation Loop, Delta-Time capped at 0.033s)
(function () {
  "use strict";

  let booted = false;
  let rafId = null;

  function boot() {
    if (booted) {
      return;
    }

    const canvas = document.getElementById("gameCanvas");
    if (!canvas) {
      return;
    }

    booted = true;
    canvas.width = CONFIG.WIDTH;
    canvas.height = CONFIG.HEIGHT;

    const game = new Game(canvas);
    let lastTime = performance.now();

    function loop(now) {
      const rawDt = Math.max(0, (now - lastTime) / 1000);
      const dt = Math.min(rawDt, CONFIG.DT_CAP);
      lastTime = now;

      game.update(dt);
      game.render();

      rafId = window.requestAnimationFrame(loop);
    }

    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
    }
    rafId = window.requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
