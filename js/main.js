// Jade Planimeter - Entry Point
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
      const dt = Math.min((now - lastTime) / 1000, 0.05);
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
