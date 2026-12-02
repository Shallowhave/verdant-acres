/* Verdant Acres — main loop and day cycle.
   Wires state, rendering, input and audio together, runs the
   animation frame loop, and builds the four screenshot presets
   (?shot=1..4) that show the game at its best. */

const VerdantMain = {
  /* Deterministic preset gardens for the screenshots. Each entry is
     [tileIndex, cropId, progress, moisture]. */
  shotPresets: {
    1: {
      seasonIndex: 0, dayInSeason: 4, totalDay: 4, coins: 86, earnedCoins: 46,
      tool: 'water', selectedSeed: 'carrot',
      seeds: { radish: 3, carrot: 2, tomato: 2, pumpkin: 1, sunflower: 2, lavender: 1 },
      message: 'Spring showers help, but a good watering still makes crops jump.',
      beds: [
        [0, 'radish', 1.0, 0.9], [1, 'carrot', 0.6, 0.7], [2, 'tomato', 0.35, 0.9],
        [3, 'pumpkin', 0.05, 0.5], [4, 'sunflower', 0.92, 0.8],
        [5, 'lavender', 0.5, 0.6], [6, 'radish', 0.35, 0.9], [7, 'carrot', 1.0, 0.7],
        [8, null, 0, 0.4], [9, 'tomato', 0.65, 0.5],
        [10, 'sunflower', 0.3, 0.9], [11, 'pumpkin', 0.7, 0.6], [12, null, 0, 0.4],
        [13, 'lavender', 1.0, 0.8], [14, 'carrot', 0.15, 0.5]
      ]
    },
    2: {
      seasonIndex: 1, dayInSeason: 6, totalDay: 16, coins: 64, earnedCoins: 88,
      tool: 'water', selectedSeed: 'tomato', wateringTile: 7,
      seeds: { radish: 1, carrot: 1, tomato: 3, pumpkin: 1, sunflower: 1, lavender: 2 },
      message: 'Summer sun dries the soil fast — keep the watering can busy!',
      beds: [
        [0, 'tomato', 0.55, 0.4], [1, 'tomato', 0.6, 0.5], [2, 'sunflower', 0.9, 0.6],
        [5, 'pumpkin', 0.9, 0.5], [6, 'tomato', 0.4, 0.4], [7, 'tomato', 0.55, 1.0],
        [8, 'carrot', 1.0, 0.7], [10, 'sunflower', 0.5, 0.8], [11, 'pumpkin', 0.3, 0.6],
        [12, 'lavender', 0.7, 0.6], [13, 'radish', 1.0, 0.9]
      ]
    },
    3: {
      seasonIndex: 2, dayInSeason: 8, totalDay: 28, coins: 142, earnedCoins: 168,
      tool: 'harvest', selectedSeed: 'pumpkin',
      seeds: { radish: 2, carrot: 2, tomato: 1, pumpkin: 2, sunflower: 1, lavender: 1 },
      harvest: { radish: 4, carrot: 3, tomato: 2, pumpkin: 1, sunflower: 2, lavender: 1 },
      message: 'Autumn harvest! Pick the ripe crops, then sell the basket.',
      beds: [
        [0, 'pumpkin', 1.0, 0.6], [1, 'tomato', 1.0, 0.7], [2, 'carrot', 1.0, 0.6],
        [3, 'sunflower', 1.0, 0.5], [4, 'radish', 1.0, 0.8],
        [5, 'lavender', 1.0, 0.7], [6, 'tomato', 0.7, 0.6], [7, 'carrot', 0.5, 0.5],
        [10, 'pumpkin', 0.75, 0.6], [11, 'sunflower', 0.4, 0.7], [12, null, 0, 0.4],
        [13, 'radish', 0.6, 0.8], [14, 'lavender', 0.3, 0.6]
      ]
    },
    4: {
      seasonIndex: 1, dayInSeason: 10, totalDay: 20, coins: 118, earnedCoins: 132,
      tool: 'plant', selectedSeed: 'sunflower',
      seeds: { radish: 2, carrot: 3, tomato: 1, pumpkin: 1, sunflower: 2, lavender: 2 },
      harvest: { radish: 2, carrot: 1, tomato: 0, pumpkin: 0, sunflower: 1, lavender: 0 },
      message: 'Last day of Summer — Autumn starts tomorrow. Plant for the cool season!',
      beds: [
        [0, 'sunflower', 1.0, 0.8], [1, 'tomato', 1.0, 0.7], [2, 'pumpkin', 0.95, 0.6],
        [3, 'sunflower', 0.9, 0.8], [4, 'lavender', 1.0, 0.7],
        [5, 'tomato', 0.85, 0.6], [6, 'carrot', 1.0, 0.7], [7, 'pumpkin', 0.8, 0.5],
        [8, 'radish', 1.0, 0.9], [9, 'lavender', 0.9, 0.6],
        [10, 'sunflower', 0.7, 0.8], [11, 'carrot', 0.65, 0.6], [12, 'tomato', 0.5, 0.7],
        [13, 'radish', 0.4, 0.9], [14, 'pumpkin', 0.55, 0.6]
      ],
      summary: {
        grew: ['Tomato → Mature', 'Pumpkin → Mature', 'Sunflower → Ready'],
        ready: ['Sunflower', 'Tomato', 'Radish'],
        thirsty: ['Pumpkin'],
        seasonChanged: true, newSeason: 'Autumn'
      }
    }
  },

  applyShotPreset: function (state, shot) {
    const p = this.shotPresets[shot];
    if (!p) return false;
    state.seasonIndex = p.seasonIndex;
    state.dayInSeason = p.dayInSeason;
    state.totalDay = p.totalDay;
    state.coins = p.coins;
    state.earnedCoins = p.earnedCoins;
    state.tool = p.tool;
    state.selectedSeed = p.selectedSeed;
    state.seeds = Object.assign({}, p.seeds);
    if (p.harvest) state.harvest = Object.assign({}, p.harvest);
    state.harvestedCount = 0;
    for (const id of VERDANT_CROP_ORDER) state.harvestedCount += state.harvest[id] || 0;
    for (const bed of p.beds) {
      const tile = state.tiles[bed[0]];
      tile.tilled = true;
      tile.crop = bed[1];
      tile.progress = bed[2];
      tile.moisture = bed[3];
    }
    if (p.wateringTile !== undefined) state.wateringTile = p.wateringTile;
    state.message = p.message;
    state.log = [p.message];
    if (p.summary) state.summary = p.summary;
    return true;
  },

  start: function () {
    const params = new URLSearchParams(window.location.search);
    const shot = parseInt(params.get('shot') || '0', 10);
    const state = VerdantState.createNewGame();
    const shotMode = shot >= 1 && shot <= 4 && this.applyShotPreset(state, shot);

    const canvas = document.getElementById('garden-canvas');
    canvas.width = VerdantRender.pad * 2 + VERDANT_CONFIG.cols * VerdantRender.tileSize;
    canvas.height = VerdantRender.pad * 2 + VERDANT_CONFIG.rows * VerdantRender.tileSize;

    const game = {
      state: state,
      hover: -1,
      mouse: { x: 0, y: 0, inside: false },
      shotMode: shotMode,

      refresh: function () { VerdantRender.renderHUD(this.state); },

      selectTool: function (toolId) {
        this.state.tool = toolId;
        VerdantAudio.play('click');
        this.refresh();
      },

      selectSeed: function (seedId) {
        this.state.selectedSeed = seedId;
        this.state.tool = 'plant';
        VerdantAudio.play('click');
        VerdantState.logMessage(this.state, 'Selected ' + VERDANT_CROPS[seedId].name + ' seeds. Click a tilled bed to plant.');
        this.refresh();
      },

      buySeed: function (cropId) {
        if (VerdantState.buySeed(this.state, cropId)) {
          VerdantAudio.play('buy');
          this.state.selectedSeed = cropId;
        } else {
          VerdantAudio.play('error');
        }
        this.refresh();
      },

      sellHarvest: function () {
        if (VerdantState.sellHarvest(this.state)) VerdantAudio.play('coin');
        else VerdantAudio.play('error');
        this.refresh();
      },

      useToolOnTile: function (index) {
        const before = this.state.tiles[index].crop;
        const ok = VerdantState.useTool(this.state, index);
        if (!ok) { VerdantAudio.play('error'); this.refresh(); return; }
        if (this.state.tool === 'water') {
          VerdantAudio.play('water');
          if (!this.shotMode) {
            const self = this;
            setTimeout(function () { self.state.wateringTile = -1; }, 1600);
          }
        } else if (this.state.tool === 'harvest') VerdantAudio.play('harvest');
        else if (this.state.tool === 'clear') VerdantAudio.play('till');
        else if (!before && this.state.tiles[index].tilled) VerdantAudio.play('till');
        else VerdantAudio.play('plant');
        this.refresh();
      },

      endDay: function () {
        if (this.state.summary) return; // Finish reading the summary first.
        const report = VerdantState.endDay(this.state);
        VerdantAudio.play(report.seasonChanged ? 'season' : 'day');
        VerdantState.logMessage(this.state, 'Day ' + this.state.totalDay + ' begins in ' + VerdantState.seasonName(this.state) + '.');
        this.refresh();
      },

      closeSummary: function () {
        this.state.summary = null;
        this.refresh();
      }
    };

    VerdantInput.attach(game);
    game.refresh();

    const loop = function (timeMs) {
      VerdantRender.drawGarden(canvas, state, game.hover, game.mouse, timeMs);
      window.requestAnimationFrame(loop);
    };
    window.requestAnimationFrame(loop);
  }
};

document.addEventListener('DOMContentLoaded', function () {
  VerdantMain.start();
});
