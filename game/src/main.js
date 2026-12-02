// Sunroot Hollow — game loop and actions: clicks, keys, days, particles.
// One job: wire state + input + render into a playable game.

import { CANVAS_W, CANVAS_H, CROP_ORDER, CROPS, SIDEBAR, TOTAL_DAYS, seasonOf } from './config.js';
import {
  buySeed, clearPlot, endDay, harvestPlot, isMature, loadGame, newGame,
  plantSeed, plotAt, pullWeed, rollWeatherForDay, saveGame, sellAll, tillPlot,
  totalHarvestCount, waterPlot,
} from './state.js';
import { attachInput, plotAtPoint, plotRect, SEED_KEYS, TOOL_KEYS } from './input.js';
import { render } from './render.js';
import { applyShot } from './shots.js';
import { sfx, toggleMute, isMuted } from './audio.js';
import { goalProgress } from './economy.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');

let state = loadGame();
if (!state || state.over) state = newGame(20261201);
if (shotName) {
  state = newGame(20261201);
  applyShot(state, shotName);
  state.daySummary = null;
  // Keep the preset's weather; only fill the calendar's weather history.
  for (let d = 1; d <= TOTAL_DAYS; d++) rollWeatherForDay(state, d);
  state.weatherByDay[state.day] = state.weather;
} else {
  state.weather = rollWeatherForDay(state, state.day);
  for (let d = 1; d <= TOTAL_DAYS; d++) rollWeatherForDay(state, d);
}

const view = {
  mouse: { x: -1, y: -1 },
  hover: null,
  particles: [],
};

function say(msg) {
  state.log.push(msg);
  if (state.log.length > 8) state.log.shift();
}

function burst(x, y, color, n = 10, spread = 26) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2;
    const speed = 0.6 + Math.random() * 1.8;
    view.particles.push({
      x, y,
      vx: Math.cos(a) * speed,
      vy: Math.sin(a) * speed - 0.8,
      r: 2 + Math.random() * 3,
      color,
      life: 34 + Math.random() * 14,
      maxLife: 48,
    });
  }
}

function plotCenter(col, row) {
  const r = plotRect(col, row);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}

function doToolOnPlot(col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return;
  const c = plotCenter(col, row);
  const tool = state.selectedTool;
  if (tool === 'hoe') {
    if (tillPlot(state, plot)) {
      sfx.till();
      burst(c.x, c.y + 20, '#8a5a30', 8);
      say('Tilled a bed. Plant a seed in it!');
    } else {
      sfx.error();
      say(plot.crop ? 'Something already grows here.' : 'This bed is already tilled.');
    }
    return;
  }
  if (tool === 'can') {
    if (waterPlot(state, plot)) {
      sfx.water();
      for (let i = 0; i < 8; i++) {
        view.particles.push({
          x: c.x - 20 + Math.random() * 40, y: c.y - 30,
          vx: (Math.random() - 0.5) * 0.4, vy: 1.6 + Math.random(),
          r: 2.5, color: '#5db4ff', life: 30, maxLife: 30,
        });
      }
      say(plot.crop ? `Watered the ${CROPS[plot.crop].name}. It will grow tonight.` : 'Watered the soil. Now plant something!');
    } else {
      sfx.error();
      say('Till the grass first — the hoe [1] does that.');
    }
    return;
  }
  if (tool === 'hand') {
    if (plot.weed) {
      pullWeed(state, plot);
      sfx.weed();
      burst(c.x, c.y, '#7a9a3a', 8);
      say('Pulled a weed. The bed can breathe again.');
      return;
    }
    if (isMature(plot)) {
      const id = harvestPlot(state, plot);
      sfx.harvest();
      burst(c.x, c.y - 10, CROPS[id].fruit, 14);
      say(`Picked a ripe ${CROPS[id].name}! Sell it from the basket.`);
      return;
    }
    if (plot.crop) {
      say('Not ripe yet — water it and end the day to grow it.');
      sfx.error();
      return;
    }
    say('Nothing to pick here.');
    return;
  }
  if (tool === 'shovel') {
    if (clearPlot(state, plot)) {
      sfx.till();
      burst(c.x, c.y + 20, '#6b4423', 8);
      say('Cleared the plot back to grass.');
    }
  }
}

function sidebarHit(p) {
  const s = SIDEBAR;
  if (p.x < s.x || p.x > s.x + s.w || p.y < s.y || p.y > s.y + s.h) return false;
  // Tool rows: 4 rows of 40px starting at s.y + 38.
  let y = s.y + 38;
  const tools = ['hoe', 'can', 'hand', 'shovel'];
  for (const id of tools) {
    if (p.y >= y && p.y < y + 34) {
      state.selectedTool = id;
      say(`Picked up the ${id === 'can' ? 'watering can' : id}.`);
      return true;
    }
    y += 40;
  }
  // Seed rows: start after tools + seed header (s.y + 214), 6 rows of 34px.
  y = s.y + 214;
  for (const id of CROP_ORDER) {
    if (p.y >= y && p.y < y + 30) {
      if (p.x >= s.x + 150 && p.x <= s.x + 212) {
        if (buySeed(state, id, 1)) {
          sfx.coin();
          say(`Bought 1 ${CROPS[id].name} seed for ${CROPS[id].seedCost} coins.`);
        } else {
          sfx.error();
          say(`Not enough coins for a ${CROPS[id].name} seed — sell your harvest!`);
        }
      } else {
        state.selectedSeed = id;
        state.selectedTool = 'hoe';
        say(`Selected ${CROPS[id].name} seeds — click a tilled bed to plant.`);
      }
      return true;
    }
    y += 34;
  }
  // Sell button: after seed rows + harvest text (s.y + 476).
  const sellY = s.y + 476;
  if (p.y >= sellY && p.y < sellY + 36) {
    if (totalHarvestCount(state) === 0) {
      sfx.error();
      say('Basket is empty — harvest ripe crops first.');
    } else {
      const { gained, count } = sellAll(state);
      sfx.coin();
      say(`Sold ${count} crops for ${gained} coins at the market!`);
      if (!state.goalReached && goalProgress(state).done) {
        state.goalReached = true;
        sfx.win();
        say('🏆 Festival goal reached! Sunroot Hollow blooms!');
      }
    }
    return true;
  }
  return false;
}

function topBarHit(p) {
  // End Day button: x 1090..1240, y 28..80 (inside top bar panel).
  if (p.x >= 1090 && p.x <= 1240 && p.y >= 28 && p.y <= 80) return 'end-day';
  // Sound toggle near the sun: x 1120..1250, y 96..124 is free; use 'M' key instead.
  return null;
}

function onClick(p) {
  if (state.daySummary) {
    state.daySummary = null;
    return;
  }
  if (state.over) return;
  const top = topBarHit(p);
  if (top === 'end-day') {
    advanceDay();
    return;
  }
  if (sidebarHit(p)) return;
  const hit = plotAtPoint(p.x, p.y);
  if (hit) {
    // Planting uses the selected seed, not the tool, when a seed is chosen.
    if (state.selectedTool === 'hoe' && state.seeds[state.selectedSeed] > 0) {
      const plot = plotAt(state, hit.col, hit.row);
      if (plot && plot.tilled && !plot.crop) {
        if (plantSeed(state, plot, state.selectedSeed)) {
          sfx.plant();
          const c = plotCenter(hit.col, hit.row);
          burst(c.x, c.y, CROPS[state.selectedSeed].leaf, 10);
          say(`Planted ${CROPS[state.selectedSeed].name}. Water it!`);
          return;
        }
      }
    }
    doToolOnPlot(hit.col, hit.row);
  }
}

function advanceDay() {
  const summary = endDay(state);
  sfx.day();
  if (summary.rained) say('🌧 Rain fell overnight — every bed is wet!');
  else if (summary.ripened > 0) say(`🌙 Morning! ${summary.ripened} crops ripened overnight.`);
  else if (summary.grew > 0) say(`🌙 Morning! ${summary.grew} crops grew.`);
  else say('🌙 Morning! Water your beds so crops can grow.');
  state.weather = rollWeatherForDay(state, state.day);
  saveGame(state);
}

function onKey(key) {
  if (key === 'r' && state.over) {
    state = newGame(20261201);
    state.weather = rollWeatherForDay(state, state.day);
    say('A new season begins. Till, plant, water!');
    return;
  }
  if (state.daySummary) {
    state.daySummary = null;
    return;
  }
  if (key === 'enter' || key === ' ') {
    if (!state.over) advanceDay();
    return;
  }
  if (key === 'm') {
    toggleMute();
    say(isMuted() ? 'Sound off.' : 'Sound on.');
    return;
  }
  if (TOOL_KEYS[key]) {
    state.selectedTool = TOOL_KEYS[key];
    say(`Tool: ${state.selectedTool}.`);
    return;
  }
  if (key in SEED_KEYS) {
    const id = CROP_ORDER[SEED_KEYS[key]];
    state.selectedSeed = id;
    state.selectedTool = 'hoe';
    say(`Selected ${CROPS[id].name} seeds — click a tilled bed.`);
  }
}

attachInput(canvas, {
  onClick,
  onKey,
  onHover: (hover, mouse) => {
    view.hover = hover;
    view.mouse = mouse;
  },
});

function frame() {
  // Particles drift and fade.
  for (const p of view.particles) {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.03;
    p.life -= 1;
  }
  view.particles = view.particles.filter((p) => p.life > 0);
  render(ctx, state, view);
  requestAnimationFrame(frame);
}

canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
document.title = `Sunroot Hollow — ${seasonOf(state.day).name} Day ${state.day}`;
frame();
