/* Verdant Acres — rendering.
   Draws the garden on canvas (every plant is drawn by code, no
   images) and keeps the HTML panels — tools, calendar, seed shop,
   harvest basket — in step with the state. */

const VerdantRender = {
  tileSize: 128,
  pad: 10,

  /* Canvas pixel position of a tile's top-left corner. */
  tileXY: function (index) {
    const col = index % VERDANT_CONFIG.cols;
    const row = Math.floor(index / VERDANT_CONFIG.cols);
    return { x: this.pad + col * this.tileSize, y: this.pad + row * this.tileSize };
  },

  tileAtPixel: function (px, py) {
    const col = Math.floor((px - this.pad) / this.tileSize);
    const row = Math.floor((py - this.pad) / this.tileSize);
    if (col < 0 || col >= VERDANT_CONFIG.cols || row < 0 || row >= VERDANT_CONFIG.rows) return -1;
    return row * VERDANT_CONFIG.cols + col;
  },

  /* ---- canvas ---- */

  drawGarden: function (canvas, state, hover, mouse, timeMs) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);
    // Grass surround.
    ctx.fillStyle = '#79b657';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#8cc464';
    for (let i = 0; i < 40; i++) {
      const gx = (i * 97) % W, gy = (i * 61) % H;
      ctx.fillRect(gx, gy, 5, 3);
    }
    // Fence along the top edge.
    ctx.fillStyle = '#a9805a';
    ctx.fillRect(0, 0, W, 8);
    ctx.fillStyle = '#8a6a48';
    for (let x = 6; x < W; x += 42) ctx.fillRect(x, 0, 6, 14);

    for (let i = 0; i < state.tiles.length; i++) {
      this.drawTile(ctx, state, i, timeMs, i === hover);
    }
    // Watering droplets over the tile just watered.
    if (state.wateringTile >= 0) this.drawWaterDrops(ctx, state.wateringTile, timeMs);
    // Tool held in hand, following the mouse.
    if (mouse && mouse.inside) this.drawToolCursor(ctx, state.tool, mouse.x, mouse.y, timeMs);
  },

  drawTile: function (ctx, state, index, timeMs, hovered) {
    const tile = state.tiles[index];
    const p = this.tileXY(index);
    const s = this.tileSize - 12;
    const x = p.x + 6, y = p.y + 6;
    ctx.save();
    // Soil: dry tan to wet dark brown by moisture.
    const m = tile.moisture;
    const r = Math.round(168 - 70 * m), g = Math.round(118 - 45 * m), b = Math.round(72 - 28 * m);
    ctx.fillStyle = 'rgb(' + r + ',' + g + ',' + b + ')';
    this.roundRect(ctx, x, y, s, s, 10);
    ctx.fill();
    if (!tile.tilled) {
      // Untilled grass bed.
      ctx.fillStyle = '#6aa84f';
      this.roundRect(ctx, x, y, s, s, 10);
      ctx.fill();
      ctx.strokeStyle = '#5d9847';
      ctx.lineWidth = 2;
      for (let k = 0; k < 5; k++) {
        const gx = x + 14 + k * 20;
        ctx.beginPath(); ctx.moveTo(gx, y + s - 12); ctx.lineTo(gx + 4, y + s - 26); ctx.lineTo(gx + 8, y + s - 12); ctx.stroke();
      }
    } else {
      // Furrows in tilled soil.
      ctx.strokeStyle = 'rgba(0,0,0,0.18)';
      ctx.lineWidth = 3;
      for (let k = 1; k <= 3; k++) {
        ctx.beginPath(); ctx.moveTo(x + 8, y + k * s / 4); ctx.lineTo(x + s - 8, y + k * s / 4); ctx.stroke();
      }
    }
    if (tile.crop) {
      const crop = VERDANT_CROPS[tile.crop];
      const stage = VerdantState.stageOf(tile);
      this.drawCrop(ctx, crop, stage, x + s / 2, y + s - 10, s, timeMs);
      if (stage === 4) this.drawSparkle(ctx, x + s - 22, y + 20, timeMs);
    }
    // Moisture bead when a bed is freshly soaked.
    if (tile.moisture > 0.85) {
      ctx.fillStyle = 'rgba(120,180,255,0.85)';
      ctx.beginPath(); ctx.arc(x + 14, y + 14, 4, 0, Math.PI * 2); ctx.fill();
    }
    if (hovered) {
      ctx.strokeStyle = '#fff8d6';
      ctx.lineWidth = 3;
      this.roundRect(ctx, x - 2, y - 2, s + 4, s + 4, 12);
      ctx.stroke();
    }
    ctx.restore();
  },

  /* One crop, drawn procedurally at its growth stage. */
  drawCrop: function (ctx, crop, stage, cx, baseY, size, timeMs) {
    const sway = Math.sin(timeMs / 700 + cx) * 1.5;
    ctx.save();
    ctx.translate(cx + sway, baseY);
    if (stage === 0) {
      // Seeds: three dots in the soil.
      ctx.fillStyle = '#e8dcc0';
      for (const dx of [-14, 0, 14]) { ctx.beginPath(); ctx.arc(dx, -4, 3.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
      return;
    }
    const h = size * (stage === 1 ? 0.28 : stage === 2 ? 0.5 : stage === 3 ? 0.72 : 0.92);
    const leaf = crop.leaf, fruit = crop.fruit;
    // Stem.
    ctx.strokeStyle = '#3d7a2e';
    ctx.lineWidth = stage >= 3 ? 5 : 3;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -h * 0.6, 0, -h); ctx.stroke();
    // Leaves along the stem.
    ctx.fillStyle = leaf;
    const leafCount = stage + 1;
    for (let i = 0; i < leafCount; i++) {
      const ly = -h * (0.25 + 0.18 * i);
      const side = i % 2 === 0 ? -1 : 1;
      ctx.beginPath();
      ctx.ellipse(side * 12, ly, 13, 6, side * 0.6, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 3) {
      // Buds: pale fruit-coloured dots.
      ctx.fillStyle = fruit;
      ctx.globalAlpha = 0.75;
      ctx.beginPath(); ctx.arc(-8, -h * 0.92, 4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(9, -h * 0.85, 4, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
    if (stage === 4) this.drawRipeCrop(ctx, crop, h);
    ctx.restore();
  },

  /* The ripe fruit / flower that makes each crop recognisable. */
  drawRipeCrop: function (ctx, crop, h) {
    const fruit = crop.fruit;
    ctx.fillStyle = fruit;
    if (crop.id === 'radish') {
      ctx.beginPath(); ctx.arc(0, -10, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(-5, -14, 4, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'carrot') {
      ctx.beginPath(); ctx.moveTo(-11, -6); ctx.lineTo(11, -6); ctx.lineTo(0, -30); ctx.closePath(); ctx.fill();
    } else if (crop.id === 'tomato') {
      for (const d of [[-12, -14], [10, -20], [0, -8]]) {
        ctx.beginPath(); ctx.arc(d[0], d[1], 9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#7ed957';
      ctx.beginPath(); ctx.arc(0, -8, 3, 0, Math.PI * 2); ctx.fill();
    } else if (crop.id === 'pumpkin') {
      ctx.beginPath(); ctx.arc(0, -16, 19, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#c85f0e'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -35); ctx.lineTo(0, 3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-19, -16); ctx.lineTo(19, -16); ctx.stroke();
    } else if (crop.id === 'sunflower') {
      // Petals around a brown centre, high on the stem.
      ctx.save();
      ctx.translate(0, -h - 6);
      ctx.fillStyle = '#f7c948';
      for (let i = 0; i < 8; i++) {
        ctx.save(); ctx.rotate(i * Math.PI / 4);
        ctx.beginPath(); ctx.ellipse(0, -14, 6, 11, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      }
      ctx.fillStyle = '#6b4423';
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    } else if (crop.id === 'lavender') {
      for (const d of [[-12, -h * 0.8], [0, -h], [12, -h * 0.85]]) {
        ctx.fillStyle = fruit;
        ctx.beginPath(); ctx.ellipse(d[0], d[1], 4, 12, 0, 0, Math.PI * 2); ctx.fill();
      }
    }
  },

  drawSparkle: function (ctx, x, y, timeMs) {
    const tw = 0.5 + 0.5 * Math.sin(timeMs / 240);
    ctx.save();
    ctx.globalAlpha = 0.4 + 0.6 * tw;
    ctx.fillStyle = '#fff176';
    ctx.beginPath();
    ctx.moveTo(x, y - 8); ctx.lineTo(x + 2.5, y - 2.5); ctx.lineTo(x + 8, y); ctx.lineTo(x + 2.5, y + 2.5);
    ctx.lineTo(x, y + 8); ctx.lineTo(x - 2.5, y + 2.5); ctx.lineTo(x - 8, y); ctx.lineTo(x - 2.5, y - 2.5);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  },

  drawWaterDrops: function (ctx, tileIndex, timeMs) {
    const p = this.tileXY(tileIndex);
    ctx.save();
    ctx.fillStyle = 'rgba(90,160,255,0.9)';
    for (let i = 0; i < 6; i++) {
      const dx = p.x + 20 + i * 16;
      const fall = ((timeMs / 6 + i * 47) % 110);
      ctx.beginPath(); ctx.arc(dx, p.y + 8 + fall, 3.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  /* The tool in hand, drawn at the mouse position. */
  drawToolCursor: function (ctx, tool, x, y, timeMs) {
    ctx.save();
    ctx.translate(x, y);
    if (tool === 'water') {
      // Watering can: body, spout, handle.
      ctx.fillStyle = '#4a90d9';
      ctx.beginPath(); ctx.roundRect(-16, -6, 30, 18, 5); ctx.fill();
      ctx.fillStyle = '#3570ad';
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(30, -8); ctx.lineTo(30, -2); ctx.lineTo(14, 6); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#3570ad'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(-18, 3, 8, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke();
      ctx.fillStyle = 'rgba(120,190,255,0.9)';
      for (let i = 0; i < 3; i++) {
        const fall = ((timeMs / 8 + i * 30) % 40);
        ctx.beginPath(); ctx.arc(30, -2 + fall, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (tool === 'plant') {
      ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(0, 10); ctx.stroke();
      ctx.fillStyle = '#9aa0a6';
      ctx.beginPath(); ctx.moveTo(-12, -18); ctx.lineTo(12, -18); ctx.lineTo(0, -6); ctx.closePath(); ctx.fill();
    } else if (tool === 'harvest') {
      ctx.fillStyle = '#b5793a';
      ctx.beginPath(); ctx.moveTo(-16, -4); ctx.lineTo(16, -4); ctx.lineTo(11, 12); ctx.lineTo(-11, 12); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a5a28'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(0, -4, 11, Math.PI, 0); ctx.stroke();
    } else if (tool === 'clear') {
      ctx.strokeStyle = '#8a6a48'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-8, -18); ctx.lineTo(8, 10); ctx.stroke();
      ctx.fillStyle = '#9aa0a6';
      ctx.beginPath(); ctx.moveTo(2, 2); ctx.lineTo(14, 16); ctx.lineTo(4, 20); ctx.lineTo(-6, 6); ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  },

  roundRect: function (ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },

  /* ---- HTML panels ---- */

  el: function (id) { return document.getElementById(id); },

  renderHUD: function (state) {
    this.el('hud-coins').textContent = state.coins;
    this.el('hud-day').textContent = 'Day ' + state.totalDay;
    const season = VerdantState.seasonOf(state);
    this.el('hud-season-name').textContent = season.name;
    this.el('hud-season-name').style.color = season.color;
    this.el('hud-season-blurb').textContent = season.blurb;
    this.el('hud-season-day').textContent = 'Day ' + state.dayInSeason + ' of ' + VERDANT_CONFIG.daysPerSeason;

    // Season calendar: four chips, current one lit, ten day dots.
    let cal = '';
    VERDANT_CONFIG.seasons.forEach(function (s, i) {
      const current = i === state.seasonIndex;
      cal += '<div class="season-chip' + (current ? ' current' : '') + '" style="--sc:' + s.color + '">' + s.name + '</div>';
    });
    this.el('calendar-seasons').innerHTML = cal;
    let dots = '';
    for (let d = 1; d <= VERDANT_CONFIG.daysPerSeason; d++) {
      dots += '<span class="day-dot' + (d === state.dayInSeason ? ' today' : d < state.dayInSeason ? ' past' : '') + '">' + d + '</span>';
    }
    this.el('calendar-days').innerHTML = dots;

    // Tool buttons.
    let tools = '';
    VERDANT_TOOLS.forEach(function (t) {
      tools += '<button class="tool-btn' + (state.tool === t.id ? ' selected' : '') + '" data-tool="' + t.id + '">' +
        '<span class="tool-key">' + t.key + '</span> ' + t.name + '<br><small>' + t.hint + '</small></button>';
    });
    this.el('tool-list').innerHTML = tools;

    // Seed inventory: click a row to select that seed for planting.
    let seeds = '';
    VERDANT_CROP_ORDER.forEach(function (id) {
      const crop = VERDANT_CROPS[id];
      const n = state.seeds[id] || 0;
      seeds += '<div class="inv-row' + (state.selectedSeed === id ? ' selected' : '') + '" data-seed="' + id + '">' +
        '<span class="dot" style="background:' + crop.fruit + '"></span><b>' + crop.name + '</b>' +
        '<span class="inv-count">× ' + n + '</span><span class="inv-note">' + crop.blurb + '</span></div>';
    });
    this.el('seed-list').innerHTML = seeds;

    // Shop: buy seeds with coins.
    let shop = '';
    VERDANT_CROP_ORDER.forEach(function (id) {
      const crop = VERDANT_CROPS[id];
      const afford = state.coins >= crop.seedCost;
      shop += '<div class="inv-row"><span class="dot" style="background:' + crop.fruit + '"></span><b>' + crop.name + '</b>' +
        '<span class="inv-note">grows ' + crop.growthDays + ' nights · sells ' + crop.sellPrice + 'c</span>' +
        '<button class="buy-btn" data-buy="' + id + '"' + (afford ? '' : ' disabled') + '>Buy ' + crop.seedCost + 'c</button></div>';
    });
    this.el('shop-list').innerHTML = shop;

    // Harvest basket.
    let harvest = '';
    VERDANT_CROP_ORDER.forEach(function (id) {
      const n = state.harvest[id] || 0;
      if (n > 0) {
        const crop = VERDANT_CROPS[id];
        harvest += '<div class="inv-row"><span class="dot" style="background:' + crop.fruit + '"></span><b>' + crop.name + '</b>' +
          '<span class="inv-count">× ' + n + '</span><span class="inv-note">' + (n * crop.sellPrice) + ' coins</span></div>';
      }
    });
    if (!harvest) harvest = '<div class="empty-note">Nothing harvested yet. Pick ripe crops!</div>';
    this.el('harvest-list').innerHTML = harvest;
    const value = VerdantState.harvestValue(state);
    this.el('harvest-total').textContent = value > 0 ? ('Basket worth ' + value + ' coins') : 'Basket empty';
    this.el('sell-button').disabled = value <= 0;

    // Goal: earn 200 coins.
    const pct = Math.min(100, Math.round(state.earnedCoins / VERDANT_CONFIG.goalCoins * 100));
    this.el('goal-fill').style.width = pct + '%';
    this.el('goal-text').textContent = 'Goal: earn ' + VERDANT_CONFIG.goalCoins + ' coins — ' + state.earnedCoins + ' earned (' + pct + '%)';

    // Message + log.
    this.el('message-line').textContent = state.message;
    this.el('log-list').innerHTML = state.log.filter(function (m) { return m !== state.message; }).map(function (m) { return '<li>' + m + '</li>'; }).join('');

    // Summary modal.
    const modal = this.el('summary-modal');
    if (state.summary) {
      modal.classList.remove('hidden');
      this.el('summary-body').innerHTML = this.summaryHTML(state);
    } else {
      modal.classList.add('hidden');
    }
  },

  summaryHTML: function (state) {
    const r = state.summary;
    let h = '<h2>Night ' + (state.totalDay - 1) + ' → Day ' + state.totalDay + '</h2>';
    if (r.seasonChanged) h += '<p class="season-change">🍂 A new season begins: <b>' + r.newSeason + '</b>!</p>';
    if (r.grew.length) h += '<p><b>Grew overnight:</b> ' + r.grew.join(', ') + '</p>';
    else h += '<p>Nothing grew overnight.</p>';
    if (r.ready.length) h += '<p><b>Ready to harvest:</b> ' + r.ready.join(', ') + '</p>';
    if (r.thirsty.length) h += '<p class="thirsty"><b>Thirsty beds:</b> ' + r.thirsty.join(', ') + ' — water them or growth stalls.</p>';
    h += '<p class="season-tip">' + VerdantState.seasonOf(state).blurb + '</p>';
    return h;
  }
};
