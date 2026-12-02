// Sunroot Hollow — deterministic screenshot presets (?shot=...).
// One job: set up a photogenic garden state so each screenshot shows the
// whole game at once: beds at several stages, can in hand, inventory, calendar.

import { CROP_ORDER, GRID_COLS } from './config.js';
import { newGame, rollWeatherForDay } from './state.js';

function setPlot(state, col, row, crop, stage, moisture = 90) {
  const plot = state.plots[row * GRID_COLS + col];
  plot.tilled = true;
  plot.crop = crop;
  plot.stage = stage;
  plot.growth = 0;
  plot.moisture = moisture;
  plot.weed = false;
  return plot;
}

function till(state, col, row) {
  const plot = state.plots[row * GRID_COLS + col];
  plot.tilled = true;
  plot.moisture = 55;
  return plot;
}

export function applyShot(state, name) {
  if (name === 'start') {
    // Spring Day 1: fresh beds, first seeds in, can ready.
    state.day = 1;
    state.coins = 40;
    state.seeds = { radish: 6, carrot: 4, sunflower: 2, berry: 2, pumpkin: 1, moonmelon: 0 };
    state.selectedTool = 'can';
    state.selectedSeed = 'radish';
    till(state, 0, 0); till(state, 1, 0); till(state, 2, 0); till(state, 3, 0);
    till(state, 0, 1); till(state, 1, 1);
    setPlot(state, 0, 0, 'radish', 1, 90);
    setPlot(state, 1, 0, 'radish', 0, 90);
    setPlot(state, 2, 0, 'carrot', 1, 80);
    setPlot(state, 0, 1, 'sunflower', 0, 70);
    state.weather = 'sunny';
    state.log = ['Day 1 of Spring. Till, plant, water — the festival is 28 days away!'];
    return true;
  }
  if (name === 'play') {
    // Summer Day 10: the fullest garden — every stage on screen at once.
    state.day = 10;
    state.coins = 186;
    state.seeds = { radish: 4, carrot: 3, sunflower: 2, berry: 3, pumpkin: 2, moonmelon: 1 };
    state.harvest = { radish: 5, carrot: 3, sunflower: 1, berry: 4, pumpkin: 0, moonmelon: 0 };
    state.selectedTool = 'can';
    state.selectedSeed = 'carrot';
    state.stats = { planted: 21, watered: 34, harvested: 13, earned: 146, weedsPulled: 3 };
    setPlot(state, 0, 0, 'radish', 3, 95);
    setPlot(state, 1, 0, 'radish', 1, 90);
    setPlot(state, 2, 0, 'carrot', 2, 85);
    setPlot(state, 3, 0, 'carrot', 3, 95);
    setPlot(state, 4, 0, 'sunflower', 2, 70);
    setPlot(state, 5, 0, 'sunflower', 3, 90);
    setPlot(state, 0, 1, 'berry', 2, 80);
    setPlot(state, 1, 1, 'berry', 3, 95);
    setPlot(state, 2, 1, 'pumpkin', 1, 60);
    setPlot(state, 3, 1, 'pumpkin', 2, 75);
    setPlot(state, 4, 1, 'radish', 0, 90);
    setPlot(state, 5, 1, 'carrot', 1, 65);
    setPlot(state, 0, 2, 'sunflower', 1, 50);
    setPlot(state, 1, 2, 'moonmelon', 2, 85);
    setPlot(state, 2, 2, 'pumpkin', 3, 95);
    setPlot(state, 3, 2, 'berry', 1, 70);
    till(state, 4, 2);
    setPlot(state, 5, 2, 'radish', 2, 40);
    setPlot(state, 0, 3, 'carrot', 3, 95);
    setPlot(state, 1, 3, 'radish', 3, 90);
    setPlot(state, 2, 3, 'sunflower', 3, 95);
    setPlot(state, 3, 3, 'moonmelon', 1, 55);
    setPlot(state, 4, 3, 'berry', 3, 90);
    setPlot(state, 5, 3, 'pumpkin', 2, 30);
    state.plots[2 * GRID_COLS + 4].weed = true;
    state.weather = 'sunny';
    state.log = ['Summer Day 10 — pumpkins love autumn, sunflowers love this sun. Water the thirsty beds!'];
    return true;
  }
  if (name === 'harvest') {
    // Autumn Day 17: ripe pumpkins and sunflowers, basket full, coins high.
    state.day = 17;
    state.coins = 412;
    state.seeds = { radish: 2, carrot: 2, sunflower: 1, berry: 2, pumpkin: 3, moonmelon: 2 };
    state.harvest = { radish: 8, carrot: 6, sunflower: 4, berry: 7, pumpkin: 3, moonmelon: 1 };
    state.selectedTool = 'hand';
    state.selectedSeed = 'pumpkin';
    state.stats = { planted: 38, watered: 71, harvested: 29, earned: 372, weedsPulled: 6 };
    setPlot(state, 0, 0, 'pumpkin', 3, 90);
    setPlot(state, 1, 0, 'pumpkin', 3, 85);
    setPlot(state, 2, 0, 'pumpkin', 2, 70);
    setPlot(state, 3, 0, 'sunflower', 3, 95);
    setPlot(state, 4, 0, 'sunflower', 3, 90);
    setPlot(state, 5, 0, 'moonmelon', 2, 60);
    setPlot(state, 0, 1, 'berry', 3, 95);
    setPlot(state, 1, 1, 'berry', 3, 90);
    setPlot(state, 2, 1, 'radish', 3, 95);
    setPlot(state, 3, 1, 'carrot', 3, 90);
    setPlot(state, 4, 1, 'carrot', 2, 65);
    setPlot(state, 5, 1, 'pumpkin', 3, 95);
    setPlot(state, 0, 2, 'sunflower', 2, 55);
    setPlot(state, 1, 2, 'moonmelon', 3, 90);
    setPlot(state, 2, 2, 'pumpkin', 1, 45);
    setPlot(state, 3, 2, 'berry', 2, 80);
    setPlot(state, 4, 2, 'radish', 1, 75);
    setPlot(state, 5, 2, 'carrot', 3, 95);
    setPlot(state, 0, 3, 'pumpkin', 3, 95);
    setPlot(state, 1, 3, 'sunflower', 3, 90);
    setPlot(state, 2, 3, 'berry', 3, 95);
    setPlot(state, 3, 3, 'moonmelon', 2, 70);
    setPlot(state, 4, 3, 'radish', 3, 90);
    setPlot(state, 5, 3, 'carrot', 1, 50);
    state.weather = 'cloudy';
    state.log = ['Autumn Day 17 — pumpkins pay +50% this season. Sell the basket before winter!'];
    return true;
  }
  if (name === 'winter') {
    // Winter Day 24: moonmelons glowing in the snow-light, festival almost won.
    state.day = 24;
    state.coins = 860;
    state.seeds = { radish: 1, carrot: 1, sunflower: 0, berry: 1, pumpkin: 1, moonmelon: 3 };
    state.harvest = { radish: 2, carrot: 2, sunflower: 1, berry: 3, pumpkin: 2, moonmelon: 2 };
    state.selectedTool = 'can';
    state.selectedSeed = 'moonmelon';
    state.stats = { planted: 52, watered: 104, harvested: 47, earned: 820, weedsPulled: 9 };
    setPlot(state, 0, 0, 'moonmelon', 3, 90);
    setPlot(state, 1, 0, 'moonmelon', 2, 80);
    setPlot(state, 2, 0, 'moonmelon', 3, 95);
    setPlot(state, 3, 0, 'berry', 3, 85);
    setPlot(state, 4, 0, 'pumpkin', 3, 90);
    setPlot(state, 5, 0, 'radish', 2, 60);
    setPlot(state, 0, 1, 'moonmelon', 1, 70);
    setPlot(state, 1, 1, 'carrot', 3, 90);
    setPlot(state, 2, 1, 'berry', 2, 75);
    setPlot(state, 3, 1, 'moonmelon', 2, 65);
    setPlot(state, 4, 1, 'sunflower', 3, 85);
    setPlot(state, 5, 1, 'pumpkin', 2, 55);
    till(state, 0, 2);
    setPlot(state, 1, 2, 'moonmelon', 3, 95);
    setPlot(state, 2, 2, 'radish', 3, 90);
    setPlot(state, 3, 2, 'berry', 3, 90);
    setPlot(state, 4, 2, 'moonmelon', 1, 50);
    setPlot(state, 5, 2, 'carrot', 2, 60);
    setPlot(state, 0, 3, 'pumpkin', 3, 95);
    setPlot(state, 1, 3, 'moonmelon', 3, 90);
    setPlot(state, 2, 3, 'berry', 3, 85);
    setPlot(state, 3, 3, 'radish', 1, 45);
    setPlot(state, 4, 3, 'carrot', 3, 90);
    setPlot(state, 5, 3, 'moonmelon', 2, 70);
    state.weather = 'rainy';
    state.log = ['Winter Day 24 — moonmelons glow in the cold. Four days left to reach the festival goal!'];
    return true;
  }
  return false;
}

export function shotState(name) {
  const state = newGame(20261201);
  // Fill in weather history so the calendar strip shows icons.
  for (let d = 1; d <= state.day + 7; d++) rollWeatherForDay(state, d);
  if (!applyShot(state, name)) return null;
  for (let d = 1; d <= 28; d++) rollWeatherForDay(state, d);
  return state;
}

export function listShots() {
  return [
    { name: '1-cover.jpg', query: '?shot=play&seed=1' },
    { name: '2-spring.jpg', query: '?shot=start&seed=1' },
    { name: '3-harvest.jpg', query: '?shot=harvest&seed=1' },
    { name: '4-winter.jpg', query: '?shot=winter&seed=1' },
  ];
}

// Keep CROP_ORDER import used for the harvest defaults above.
void CROP_ORDER;
