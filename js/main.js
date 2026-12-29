// Jade Planimeter - Entry Point (Phase 2: Delta-Time Loop capped at 0.033s)
(function () {
  "use strict";

  function boot() {
    const canvas = document.getElementById("gameCanvas");
    if (!canvas) {
      return;
    }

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

      window.requestAnimationFrame(loop);
    }

    window.requestAnimationFrame(loop);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
