// Sunroot Hollow — game state: plots, inventory, day flow, save/load.
// One job: hold the whole garden in one plain object and move it one day.

import {
  CROPS, CROP_ORDER, GRID_COLS, GRID_ROWS, SEASON_LENGTH, SEASONS,
  START_COINS, START_SEEDS, TOTAL_DAYS, WEATHERS, mulberry32,
} from './config.js';

export function emptyPlot() {
  return { tilled: false, crop: null, stage: 0, growth: 0, moisture: 0, weed: false };
}

export function newGame(seed = 20261201) {
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) plots.push(emptyPlot());
  return {
    seed,
    day: 1,
    coins: START_COINS,
    seeds: { ...START_SEEDS },
    harvest: Object.fromEntries(CROP_ORDER.map((c) => [c, 0])),
    plots,
    weather: 'sunny',
    weatherByDay: {},
    selectedTool: 'can',
    selectedSeed: 'radish',
    log: ['Welcome to Sunroot Hollow! Till soil, plant seeds, water daily.'],
    stats: { planted: 0, watered: 0, harvested: 0, earned: 0, weedsPulled: 0 },
    goalReached: false,
    over: false,
    daySummary: null,
  };
}

export function pickWeather(state, rng) {
  const roll = rng();
  if (roll < 0.22) return 'rainy';
  if (roll < 0.55) return 'cloudy';
  return 'sunny';
}

export function rollWeatherForDay(state, day) {
  if (!state.weatherByDay[day]) {
    const rng = mulberry32(state.seed * 1000 + day * 77);
    state.weatherByDay[day] = pickWeather(state, rng);
  }
  return state.weatherByDay[day];
}

export function plotAt(state, col, row) {
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
  return state.plots[row * GRID_COLS + col];
}

export function isMature(plot) {
  return plot.crop !== null && plot.stage >= CROPS[plot.crop].stages - 1;
}

export function cropLabel(plot) {
  if (!plot.crop) return plot.tilled ? 'Tilled soil' : 'Bare grass';
  const crop = CROPS[plot.crop];
  const stages = ['seed', 'sprout', 'growing', 'ripe'];
  return `${crop.name} — ${stages[plot.stage]}`;
}

export function tillPlot(state, plot) {
  if (plot.tilled || plot.crop) return false;
  plot.tilled = true;
  plot.moisture = 20;
  return true;
}

export function plantSeed(state, plot, cropId) {
  if (!plot.tilled || plot.crop) return false;
  if ((state.seeds[cropId] ?? 0) <= 0) return false;
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.stage = 0;
  plot.growth = 0;
  state.stats.planted += 1;
  return true;
}

export function waterPlot(state, plot) {
  if (!plot.tilled) return false;
  plot.moisture = 100;
  state.stats.watered += 1;
  return true;
}

export function harvestPlot(state, plot) {
  if (!isMature(plot)) return null;
  const cropId = plot.crop;
  state.harvest[cropId] += 1;
  state.stats.harvested += 1;
  const crop = CROPS[cropId];
  if (crop.regrow !== null && crop.regrow !== undefined) {
    plot.stage = crop.regrow;
    plot.growth = 0;
  } else {
    plot.crop = null;
    plot.stage = 0;
    plot.growth = 0;
  }
  return cropId;
}

export function clearPlot(state, plot) {
  if (!plot.tilled && !plot.crop && !plot.weed) return false;
  const had = plot.crop || plot.weed || plot.tilled;
  plot.crop = null;
  plot.stage = 0;
  plot.growth = 0;
  plot.tilled = false;
  plot.moisture = 0;
  plot.weed = false;
  return Boolean(had);
}

export function pullWeed(state, plot) {
  if (!plot.weed) return false;
  plot.weed = false;
  state.stats.weedsPulled += 1;
  return true;
}

export function buySeed(state, cropId, count = 1) {
  const cost = CROPS[cropId].seedCost * count;
  if (state.coins < cost) return false;
  state.coins -= cost;
  state.seeds[cropId] = (state.seeds[cropId] ?? 0) + count;
  return true;
}

export function marketPrice(state, cropId) {
  const crop = CROPS[cropId];
  const rng = mulberry32(state.seed * 31 + state.day * 13 + cropId.length * 7);
  let price = crop.sell + Math.floor(rng() * 5) - 2; // daily wobble
  const season = SEASONS[Math.floor((state.day - 1) / SEASON_LENGTH)];
  if (season && season.bonus === cropId) price = Math.round(price * 1.5);
  return Math.max(1, price);
}

export function sellAll(state) {
  let gained = 0;
  let count = 0;
  for (const cropId of CROP_ORDER) {
    const n = state.harvest[cropId] ?? 0;
    if (n > 0) {
      gained += n * marketPrice(state, cropId);
      count += n;
      state.harvest[cropId] = 0;
    }
  }
  state.coins += gained;
  state.stats.earned += gained;
  return { gained, count };
}

// Advance one day: crops grow on wet soil, weeds sprout, soil dries.
export function endDay(state) {
  const summary = { grew: 0, ripened: 0, weeds: 0, rained: false };
  const weather = rollWeatherForDay(state, state.day + 1 <= TOTAL_DAYS ? state.day + 1 : state.day);
  const isWinter = Math.floor((state.day - 1) / SEASON_LENGTH) === 3;
  for (const plot of state.plots) {
    if (weather === 'rainy') {
      if (plot.tilled) plot.moisture = 100;
      summary.rained = true;
    }
    if (plot.crop && plot.stage < CROPS[plot.crop].stages - 1) {
      if (plot.moisture > 0) {
        const need = CROPS[plot.crop].daysToGrow * (isWinter ? 2 : 1);
        plot.growth += 1;
        if (plot.growth >= need) {
          plot.growth = 0;
          plot.stage += 1;
          summary.grew += 1;
          if (plot.stage >= CROPS[plot.crop].stages - 1) summary.ripened += 1;
        }
      }
    }
    if (plot.tilled) {
      plot.moisture = Math.max(0, plot.moisture - WEATHERS[weather].dry);
    }
    if (!plot.weed && plot.tilled && !plot.crop) {
      const rng = mulberry32(state.seed + state.day * 101 + state.plots.indexOf(plot));
      if (rng() < 0.12) {
        plot.weed = true;
        summary.weeds += 1;
      }
    }
  }
  state.day += 1;
  state.weather = weather;
  state.daySummary = summary;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.day = TOTAL_DAYS;
  }
  return summary;
}

export function totalHarvestCount(state) {
  return CROP_ORDER.reduce((n, c) => n + (state.harvest[c] ?? 0), 0);
}

const SAVE_KEY = 'sunroot-hollow-save-v1';

export function saveGame(state) {
  try {
    const slim = { ...state, log: state.log.slice(-6), daySummary: null };
    localStorage.setItem(SAVE_KEY, JSON.stringify(slim));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data || !Array.isArray(data.plots)) return null;
    return data;
  } catch {
    return null;
  }
}
