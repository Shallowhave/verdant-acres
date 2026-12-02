/* Verdant Acres — game state and rules.
   Owns the garden: tiles, coins, seed and harvest inventories, the
   season calendar, and the overnight growth step. State lives in
   memory only; nothing is written to disk or storage. */

const VerdantState = {
  /* Build a fresh game. */
  createNewGame: function () {
    const tiles = [];
    for (let i = 0; i < VERDANT_CONFIG.cols * VERDANT_CONFIG.rows; i++) {
      tiles.push({ tilled: false, crop: null, progress: 0, moisture: 0.4 });
    }
    return {
      totalDay: 1,
      seasonIndex: 0,
      dayInSeason: 1,
      coins: VERDANT_CONFIG.startingCoins,
      earnedCoins: 0,
      harvestedCount: 0,
      seeds: Object.assign({}, VERDANT_CONFIG.startingSeeds),
      harvest: { radish: 0, carrot: 0, tomato: 0, pumpkin: 0, sunflower: 0, lavender: 0 },
      tiles: tiles,
      tool: 'plant',
      selectedSeed: 'radish',
      message: 'Welcome to Verdant Acres! Till a bed, plant a seed, water it.',
      log: [],
      summary: null,
      wateringTile: -1
    };
  },

  seasonName: function (state) {
    return VERDANT_CONFIG.seasons[state.seasonIndex].name;
  },

  seasonOf: function (state) {
    return VERDANT_CONFIG.seasons[state.seasonIndex];
  },

  /* Visible growth stage 0..4 for a tile (4 = ready to harvest). */
  stageOf: function (tile) {
    if (!tile.crop) return -1;
    if (tile.progress >= 1) return 4;
    if (tile.progress >= 0.9) return 3;
    if (tile.progress >= 0.6) return 2;
    if (tile.progress >= 0.3) return 1;
    return 0;
  },

  isReady: function (tile) {
    return !!tile.crop && tile.progress >= 1;
  },

  tileIndex: function (col, row) {
    return row * VERDANT_CONFIG.cols + col;
  },

  /* What one night of growth adds to a tile's progress. */
  nightGrowth: function (state, tile) {
    if (!tile.crop) return 0;
    const crop = VERDANT_CROPS[tile.crop];
    const season = this.seasonName(state);
    const seasonMult = crop.seasonMult[season] || 1;
    let moistureFactor = 0;
    if (tile.moisture >= 0.6) moistureFactor = 1.0;
    else if (tile.moisture >= 0.3) moistureFactor = 0.6;
    else if (tile.moisture > 0) moistureFactor = 0.25;
    if (tile.moisture < crop.waterNeed) moistureFactor *= 0.5;
    return (1 / crop.growthDays) * seasonMult * moistureFactor;
  },

  logMessage: function (state, text) {
    state.message = text;
    state.log.unshift(text);
    if (state.log.length > 6) state.log.pop();
  },

  /* Hoe / plant: till an empty bed, or plant the selected seed in a
     tilled empty bed. Returns true when something happened. */
  usePlantTool: function (state, index) {
    const tile = state.tiles[index];
    if (tile.crop) {
      this.logMessage(state, 'That bed already has a crop growing.');
      return false;
    }
    if (!tile.tilled) {
      tile.tilled = true;
      tile.moisture = Math.max(tile.moisture, 0.4);
      this.logMessage(state, 'Bed tilled. Now plant a seed in it.');
      return true;
    }
    const seed = state.selectedSeed;
    if ((state.seeds[seed] || 0) <= 0) {
      this.logMessage(state, 'No ' + VERDANT_CROPS[seed].name + ' seeds left — buy more in the shop.');
      return false;
    }
    state.seeds[seed] -= 1;
    tile.crop = seed;
    tile.progress = 0;
    this.logMessage(state, 'Planted ' + VERDANT_CROPS[seed].name + '. Water it so it grows tonight.');
    return true;
  },

  /* Watering can: soak a bed. Moisture carries between days. */
  useWaterTool: function (state, index) {
    const tile = state.tiles[index];
    tile.moisture = VERDANT_CONFIG.moistureAfterWatering;
    state.wateringTile = index;
    this.logMessage(state, tile.crop
      ? 'Watered the ' + VERDANT_CROPS[tile.crop].name + '. It will grow tonight.'
      : 'Watered the bed. The soil is soaked and ready.');
    return true;
  },

  /* Harvest: pick a ready crop into the harvest inventory. */
  useHarvestTool: function (state, index) {
    const tile = state.tiles[index];
    if (!tile.crop) {
      this.logMessage(state, 'Nothing to harvest here.');
      return false;
    }
    if (!this.isReady(tile)) {
      const stage = VERDANT_STAGE_NAMES[this.stageOf(tile)];
      this.logMessage(state, 'The ' + VERDANT_CROPS[tile.crop].name + ' is only ' + stage + ' — not ready yet.');
      return false;
    }
    state.harvest[tile.crop] += 1;
    state.harvestedCount += 1;
    this.logMessage(state, 'Harvested a ' + VERDANT_CROPS[tile.crop].name + '! Sell it in the harvest basket.');
    tile.crop = null;
    tile.progress = 0;
    return true;
  },

  /* Shovel: clear a bed entirely. */
  useClearTool: function (state, index) {
    const tile = state.tiles[index];
    if (!tile.crop && !tile.tilled) {
      this.logMessage(state, 'That bed is already empty.');
      return false;
    }
    const name = tile.crop ? VERDANT_CROPS[tile.crop].name : 'tilled bed';
    tile.crop = null;
    tile.progress = 0;
    tile.tilled = false;
    this.logMessage(state, 'Cleared the ' + name + '.');
    return true;
  },

  useTool: function (state, index) {
    if (state.tool === 'plant') return this.usePlantTool(state, index);
    if (state.tool === 'water') return this.useWaterTool(state, index);
    if (state.tool === 'harvest') return this.useHarvestTool(state, index);
    if (state.tool === 'clear') return this.useClearTool(state, index);
    return false;
  },

  /* Shop: buy one seed packet when the coins cover it. */
  buySeed: function (state, cropId) {
    const crop = VERDANT_CROPS[cropId];
    if (state.coins < crop.seedCost) {
      this.logMessage(state, 'Not enough coins for ' + crop.name + ' seeds (' + crop.seedCost + ' coins).');
      return false;
    }
    state.coins -= crop.seedCost;
    state.seeds[cropId] = (state.seeds[cropId] || 0) + 1;
    this.logMessage(state, 'Bought a ' + crop.name + ' seed packet for ' + crop.seedCost + ' coins.');
    return true;
  },

  harvestValue: function (state) {
    let total = 0;
    for (const id of VERDANT_CROP_ORDER) total += state.harvest[id] * VERDANT_CROPS[id].sellPrice;
    return total;
  },

  harvestCount: function (state) {
    let total = 0;
    for (const id of VERDANT_CROP_ORDER) total += state.harvest[id];
    return total;
  },

  /* Sell everything in the harvest basket for coins. */
  sellHarvest: function (state) {
    const value = this.harvestValue(state);
    if (value <= 0) {
      this.logMessage(state, 'The harvest basket is empty — nothing to sell.');
      return false;
    }
    const count = this.harvestCount(state);
    state.coins += value;
    state.earnedCoins += value;
    for (const id of VERDANT_CROP_ORDER) state.harvest[id] = 0;
    this.logMessage(state, 'Sold ' + count + ' crops for ' + value + ' coins!');
    return true;
  },

  /* End the day: crops grow overnight from stored moisture, the soil
     dries a little, and the season calendar advances. Returns the
     overnight report shown in the summary panel. */
  endDay: function (state) {
    const report = { grew: [], ready: [], thirsty: [], seasonChanged: false, newSeason: null };
    for (let i = 0; i < state.tiles.length; i++) {
      const tile = state.tiles[i];
      if (!tile.crop) continue;
      const before = this.stageOf(tile);
      const gain = this.nightGrowth(state, tile);
      tile.progress = Math.min(1, tile.progress + gain);
      const after = this.stageOf(tile);
      if (gain <= 0) report.thirsty.push(VERDANT_CROPS[tile.crop].name);
      else if (after > before) report.grew.push(VERDANT_CROPS[tile.crop].name + ' → ' + VERDANT_STAGE_NAMES[after]);
      if (tile.progress >= 1 && before < 4) report.ready.push(VERDANT_CROPS[tile.crop].name);
      tile.moisture = Math.max(0, tile.moisture - VERDANT_CONFIG.moistureDecayPerNight);
    }
    state.totalDay += 1;
    state.dayInSeason += 1;
    if (state.dayInSeason > VERDANT_CONFIG.daysPerSeason) {
      state.dayInSeason = 1;
      state.seasonIndex = (state.seasonIndex + 1) % VERDANT_CONFIG.seasons.length;
      report.seasonChanged = true;
      report.newSeason = this.seasonName(state);
    }
    state.wateringTile = -1;
    state.summary = report;
    return report;
  }
};
