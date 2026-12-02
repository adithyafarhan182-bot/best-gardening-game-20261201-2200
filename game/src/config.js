// Sunroot Hollow — tuning data: crops, seasons, weather, economy.
// One job: every number the game balances on lives here, nothing else.

export const CANVAS_W = 1280;
export const CANVAS_H = 800;

export const SEASONS = [
  { name: 'Spring', days: 7, sky: '#bfe3c0', leaf: '#7fb069', bonus: 'radish' },
  { name: 'Summer', days: 7, sky: '#ffe9a8', leaf: '#5da271', bonus: 'sunflower' },
  { name: 'Autumn', days: 7, sky: '#f7c873', leaf: '#c67b4e', bonus: 'pumpkin' },
  { name: 'Winter', days: 7, sky: '#dfe9f2', leaf: '#8fa8bf', bonus: 'moonmelon' },
];

export const SEASON_LENGTH = 7;
export const TOTAL_DAYS = SEASONS.length * SEASON_LENGTH; // 28

// daysToGrow: watered days needed per stage step. stages: 0 seed, 1 sprout,
// 2 growing, 3 mature (harvestable). regrow: after harvest, falls back to
// this stage instead of emptying the plot.
export const CROPS = {
  radish: {
    name: 'Radish', seedCost: 4, sell: 11, daysToGrow: 1, stages: 4,
    favSeason: 'Spring', regrow: null, blurb: 'Fast and friendly. Ready in 3 watered days.',
    leaf: '#4e9b47', fruit: '#d94f4f', seed: '#e8b4b8',
  },
  carrot: {
    name: 'Carrot', seedCost: 6, sell: 17, daysToGrow: 1, stages: 4,
    favSeason: 'Summer', regrow: null, blurb: 'Sweet roots. Ready in 3 watered days.',
    leaf: '#5aa843', fruit: '#e8821e', seed: '#f2c14e',
  },
  sunflower: {
    name: 'Sunflower', seedCost: 9, sell: 26, daysToGrow: 1, stages: 4,
    favSeason: 'Summer', regrow: null, blurb: 'Tall and sunny. Ready in 4 watered days.',
    leaf: '#3f8f3a', fruit: '#f2b705', seed: '#8a5a2b',
  },
  berry: {
    name: 'Moonberry', seedCost: 12, sell: 18, daysToGrow: 1, stages: 4,
    favSeason: 'Spring', regrow: 2, blurb: 'Keeps giving: regrows after every harvest.',
    leaf: '#3d7a44', fruit: '#7b4fd0', seed: '#b9a7e6',
  },
  pumpkin: {
    name: 'Pumpkin', seedCost: 14, sell: 42, daysToGrow: 2, stages: 4,
    favSeason: 'Autumn', regrow: null, blurb: 'Slow and grand. Autumn pays double.',
    leaf: '#2f7d32', fruit: '#e8721c', seed: '#f6d186',
  },
  moonmelon: {
    name: 'Moonmelon', seedCost: 22, sell: 70, daysToGrow: 2, stages: 4,
    favSeason: 'Winter', regrow: null, blurb: 'Rare winter jewel. Worth the wait.',
    leaf: '#4a7d8c', fruit: '#a8d8c8', seed: '#dfeff2',
  },
};

export const CROP_ORDER = ['radish', 'carrot', 'sunflower', 'berry', 'pumpkin', 'moonmelon'];

export const WEATHERS = {
  sunny: { name: 'Sunny', icon: '☀', dry: 55, blurb: 'Soil dries fast. Water often.' },
  cloudy: { name: 'Cloudy', icon: '☁', dry: 35, blurb: 'Gentle light, slow drying.' },
  rainy: { name: 'Rainy', icon: '🌧', dry: 0, blurb: 'Rain waters every bed for free!' },
};

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', blurb: 'Till bare soil so seeds can grow.' },
  { id: 'can', name: 'Watering Can', key: '8', blurb: 'Water a bed. Wet soil grows crops.' },
  { id: 'hand', name: 'Harvest Hand', key: '9', blurb: 'Pick ripe crops and pull weeds.' },
  { id: 'shovel', name: 'Shovel', key: '0', blurb: 'Clear a plot back to bare soil.' },
];

export const GOAL_COINS = 1200;
export const START_COINS = 40;
export const START_SEEDS = { radish: 6, carrot: 4, sunflower: 2, berry: 2, pumpkin: 1, moonmelon: 0 };

export const GRID_COLS = 6;
export const GRID_ROWS = 4;

// Garden area on the canvas.
export const GARDEN = { x: 268, y: 172, w: 972, h: 540 };
export const SIDEBAR = { x: 16, y: 172, w: 236, h: 540 };

export function seasonOf(day) {
  const idx = Math.min(SEASONS.length - 1, Math.floor((day - 1) / SEASON_LENGTH));
  return { ...SEASONS[idx], index: idx, dayInSeason: ((day - 1) % SEASON_LENGTH) + 1 };
}

export function seasonBonusCrop(day) {
  return seasonOf(day).bonus;
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
