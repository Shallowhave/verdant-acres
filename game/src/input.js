/* Verdant Acres — input.
   Mouse on the canvas (pick a bed, use the tool in hand) and
   keyboard shortcuts, plus clicks on the HTML panels. The game
   object it drives is handed in by main.js, never reached for. */

const VerdantInput = {
  attach: function (game) {
    const canvas = document.getElementById('garden-canvas');

    function canvasPos(evt) {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (evt.clientX - rect.left) * (canvas.width / rect.width),
        y: (evt.clientY - rect.top) * (canvas.height / rect.height)
      };
    }

    canvas.addEventListener('mousemove', function (evt) {
      const p = canvasPos(evt);
      game.mouse = { x: p.x, y: p.y, inside: true };
      game.hover = VerdantRender.tileAtPixel(p.x, p.y);
    });
    canvas.addEventListener('mouseleave', function () {
      game.mouse.inside = false;
      game.hover = -1;
    });
    canvas.addEventListener('click', function (evt) {
      const p = canvasPos(evt);
      const index = VerdantRender.tileAtPixel(p.x, p.y);
      if (index >= 0) game.useToolOnTile(index);
    });

    // Tool buttons, seed rows and shop buttons (event delegation).
    document.getElementById('tool-list').addEventListener('click', function (evt) {
      const btn = evt.target.closest('[data-tool]');
      if (btn) game.selectTool(btn.getAttribute('data-tool'));
    });
    document.getElementById('seed-list').addEventListener('click', function (evt) {
      const row = evt.target.closest('[data-seed]');
      if (row) game.selectSeed(row.getAttribute('data-seed'));
    });
    document.getElementById('shop-list').addEventListener('click', function (evt) {
      const btn = evt.target.closest('[data-buy]');
      if (btn) game.buySeed(btn.getAttribute('data-buy'));
    });
    document.getElementById('sell-button').addEventListener('click', function () {
      game.sellHarvest();
    });
    document.getElementById('end-day-button').addEventListener('click', function () {
      game.endDay();
    });
    document.getElementById('summary-close').addEventListener('click', function () {
      game.closeSummary();
    });
    document.getElementById('sound-button').addEventListener('click', function (evt) {
      const on = VerdantAudio.toggle();
      evt.target.textContent = on ? '🔊 Sound on' : '🔇 Sound off';
    });

    document.addEventListener('keydown', function (evt) {
      if (evt.target && (evt.target.tagName === 'INPUT' || evt.target.tagName === 'TEXTAREA')) return;
      if (evt.key === ' ') { evt.preventDefault(); game.endDay(); return; }
      if (evt.key === 'Escape') { game.closeSummary(); return; }
      const tool = VERDANT_TOOLS.find(function (t) { return t.key === evt.key; });
      if (tool) { game.selectTool(tool.id); return; }
      // 5..0 jump straight to a seed in the inventory.
      const seedIndex = ['5', '6', '7', '8', '9', '0'].indexOf(evt.key);
      if (seedIndex >= 0) game.selectSeed(VERDANT_CROP_ORDER[seedIndex]);
    });
  }
};
