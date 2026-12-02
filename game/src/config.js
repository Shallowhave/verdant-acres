/* Verdant Acres — game configuration.
   Every tunable number of the game lives here: the garden size, the
   seasons, and the six crops with their growth times, water needs,
   prices and season bonuses. Nothing here is read from anywhere else. */

const VERDANT_CONFIG = {
  gameName: 'Verdant Acres',
  cols: 5,
  rows: 4,
  daysPerSeason: 10,
  startingCoins: 40,
  startingSeeds: { radish: 2, carrot: 1, tomato: 0, pumpkin: 0, sunflower: 1, lavender: 0 },
  goalCoins: 200,
  moistureDecayPerNight: 0.35,
  moistureAfterWatering: 1.0,
  seasons: [
    { name: 'Spring', color: '#7ec850', blurb: 'Mild rains. Leafy crops love it.' },
    { name: 'Summer', color: '#f2b705', blurb: 'Long hot days. Fruit crops thrive.' },
    { name: 'Autumn', color: '#e07b39', blurb: 'Cool and golden. Roots dig deep.' },
    { name: 'Winter', color: '#7fb3d5', blurb: 'Cold and slow. Only the hardy grow.' }
  ]
};

/* One crop definition.
   growthDays : nights at full speed to go from seed to ready.
   waterNeed  : moisture below this at nightfall halves growth.
   seasonMult : growth multiplier per season (1 = normal).
   stages     : short names for the five visible growth stages. */
const VERDANT_CROPS = {
  radish: {
    id: 'radish', name: 'Radish', kind: 'root',
    seedCost: 3, sellPrice: 8, growthDays: 2, waterNeed: 0.25,
    seasonMult: { Spring: 1.5, Summer: 1.0, Autumn: 1.5, Winter: 0.5 },
    leaf: '#3f9e4d', fruit: '#d94f5c', blurb: 'Fast and cheap. Ready in 2 nights.'
  },
  carrot: {
    id: 'carrot', name: 'Carrot', kind: 'root',
    seedCost: 5, sellPrice: 14, growthDays: 3, waterNeed: 0.3,
    seasonMult: { Spring: 1.5, Summer: 1.0, Autumn: 1.5, Winter: 0.5 },
    leaf: '#4da34d', fruit: '#e8821e', blurb: 'Steady earner, loves cool seasons.'
  },
  tomato: {
    id: 'tomato', name: 'Tomato', kind: 'fruit',
    seedCost: 8, sellPrice: 26, growthDays: 5, waterNeed: 0.45,
    seasonMult: { Spring: 1.0, Summer: 1.6, Autumn: 1.0, Winter: 0.4 },
    leaf: '#2f7d32', fruit: '#e23b2e', blurb: 'Thirsty summer fruit. Big payout.'
  },
  pumpkin: {
    id: 'pumpkin', name: 'Pumpkin', kind: 'fruit',
    seedCost: 12, sellPrice: 42, growthDays: 7, waterNeed: 0.5,
    seasonMult: { Spring: 0.8, Summer: 1.5, Autumn: 1.4, Winter: 0.3 },
    leaf: '#3a7d2c', fruit: '#ef7d1a', blurb: 'Slow giant. Worth the wait.'
  },
  sunflower: {
    id: 'sunflower', name: 'Sunflower', kind: 'flower',
    seedCost: 6, sellPrice: 18, growthDays: 4, waterNeed: 0.35,
    seasonMult: { Spring: 1.4, Summer: 1.5, Autumn: 0.9, Winter: 0.4 },
    leaf: '#4c8a3f', fruit: '#f7c948', blurb: 'Tall and sunny. Sells well.'
  },
  lavender: {
    id: 'lavender', name: 'Lavender', kind: 'herb',
    seedCost: 7, sellPrice: 22, growthDays: 4, waterNeed: 0.3,
    seasonMult: { Spring: 1.5, Summer: 1.3, Autumn: 1.0, Winter: 0.8 },
    leaf: '#5a7d4f', fruit: '#8e6fc0', blurb: 'Fragrant herb. Hardy even in winter.'
  }
};

const VERDANT_CROP_ORDER = ['radish', 'carrot', 'tomato', 'pumpkin', 'sunflower', 'lavender'];

const VERDANT_STAGE_NAMES = ['Seed', 'Sprout', 'Growing', 'Mature', 'Ready'];

const VERDANT_TOOLS = [
  { id: 'plant', key: '1', name: 'Hoe & Plant', hint: 'Till a bed, then plant the selected seed' },
  { id: 'water', key: '2', name: 'Watering Can', hint: 'Soak a bed so crops grow overnight' },
  { id: 'harvest', key: '3', name: 'Harvest', hint: 'Pick crops that are ready' },
  { id: 'clear', key: '4', name: 'Shovel', hint: 'Clear a bed to start over' }
];
