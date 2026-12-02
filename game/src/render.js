// Sunroot Hollow — all canvas drawing: sky, beds, plants, HUD, calendar.
// One job: turn the state into one readable 1280x800 picture every frame.

import {
  CANVAS_W, CANVAS_H, CROP_ORDER, CROPS, GARDEN, GRID_COLS, GRID_ROWS,
  SEASONS, SEASON_LENGTH, SIDEBAR, TOOLS, WEATHERS, seasonOf,
} from './config.js';
import { cropLabel, isMature, totalHarvestCount } from './state.js';
import { drawPlant, drawWeed } from './plants.js';
import { goalProgress, marketTable, seasonBlurb } from './economy.js';
import { plotRect } from './input.js';

const CREAM = '#fff8e7';
const INK = '#3a2e22';
const PANEL = '#fdf3d8';
const PANEL_EDGE = '#d9c08a';
const GREEN = '#5da271';
const GOLD = '#e8a91c';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL;
  ctx.strokeStyle = PANEL_EDGE;
  ctx.lineWidth = 2;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, str, x, y, size, color = INK, weight = '600', align = 'left') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Trebuchet MS", Verdana, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function drawSky(ctx, state) {
  const season = seasonOf(state.day);
  ctx.fillStyle = season.sky;
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  // soft sun
  ctx.fillStyle = 'rgba(255, 244, 180, 0.85)';
  ctx.beginPath();
  ctx.arc(1180, 62, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 244, 180, 0.35)';
  ctx.beginPath();
  ctx.arc(1180, 62, 52, 0, Math.PI * 2);
  ctx.fill();
  // distant hills
  ctx.fillStyle = 'rgba(125, 170, 110, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(320, 96, 640, 140);
  ctx.quadraticCurveTo(960, 178, 1280, 128);
  ctx.lineTo(1280, 150);
  ctx.lineTo(0, 150);
  ctx.closePath();
  ctx.fill();
}

function drawTopBar(ctx, state) {
  panel(ctx, 16, 12, CANVAS_W - 32, 116);
  text(ctx, '🌻 Sunroot Hollow', 36, 52, 30, '#2f6b3a', '800');
  text(ctx, 'A tiny garden, four seasons, one harvest festival.', 36, 80, 14, '#7a6a52');
  const season = seasonOf(state.day);
  text(ctx, `${season.name} · Day ${state.day} of 28`, 36, 108, 16, INK, '700');
  // coins
  text(ctx, `🪙 ${state.coins} coins`, 560, 52, 24, '#8a5a00', '800');
  const goal = goalProgress(state);
  ctx.fillStyle = '#e5d3a8';
  roundRect(ctx, 560, 66, 220, 14, 7);
  ctx.fill();
  ctx.fillStyle = goal.done ? GREEN : GOLD;
  roundRect(ctx, 560, 66, Math.max(10, 220 * goal.pct), 14, 7);
  ctx.fill();
  text(ctx, `Festival goal ${goal.earned}/${goal.target} coins`, 560, 100, 13, '#7a6a52');
  // weather
  const w = WEATHERS[state.weather];
  text(ctx, `${w.icon} ${w.name}`, 830, 52, 22, INK, '700');
  text(ctx, w.blurb, 830, 78, 13, '#7a6a52');
  // End Day button
  const bx = 1090;
  const by = 28;
  ctx.fillStyle = '#2f6b3a';
  roundRect(ctx, bx, by, 150, 52, 12);
  ctx.fill();
  text(ctx, '🌙 End Day ⏎', bx + 75, by + 34, 19, '#ffffff', '800', 'center');
  text(ctx, 'crops grow overnight', bx + 75, by + 74, 12, '#7a6a52', '400', 'center');
}

function drawCalendar(ctx, state) {
  const season = seasonOf(state.day);
  const x0 = 268;
  const y0 = 130;
  // 7 day cells for this season
  for (let i = 0; i < SEASON_LENGTH; i++) {
    const dayNum = season.index * SEASON_LENGTH + i + 1;
    const cx = x0 + i * 56;
    const isToday = dayNum === state.day;
    const isPast = dayNum < state.day;
    ctx.fillStyle = isToday ? '#2f6b3a' : isPast ? '#e8dcc0' : '#fffdf4';
    ctx.strokeStyle = PANEL_EDGE;
    ctx.lineWidth = 1.5;
    roundRect(ctx, cx, y0, 50, 30, 7);
    ctx.fill();
    ctx.stroke();
    const wIcon = WEATHERS[state.weatherByDay[dayNum] || 'sunny'].icon;
    text(ctx, `${i + 1}`, cx + 10, y0 + 20, 13, isToday ? '#fff' : INK, '800');
    text(ctx, wIcon, cx + 32, y0 + 20, 13, isToday ? '#fff' : INK, '400');
  }
  text(ctx, `📅 ${season.name} calendar — ${seasonBlurb(state)}`, x0 + 400, y0 + 21, 14, '#5a4a34');
}

function drawPlot(ctx, state, plot, col, row, now) {
  const r = plotRect(col, row);
  // soil
  const base = plot.tilled ? (plot.moisture > 40 ? '#6b4423' : '#8a5a30') : '#7fae62';
  ctx.fillStyle = base;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  if (!plot.tilled) {
    // grass tufts
    ctx.strokeStyle = '#5e8f47';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const gx = r.x + 24 + i * 44;
      ctx.beginPath();
      ctx.moveTo(gx, r.y + r.h - 18);
      ctx.lineTo(gx + 4, r.y + r.h - 34);
      ctx.moveTo(gx + 10, r.y + r.h - 18);
      ctx.lineTo(gx + 8, r.y + r.h - 32);
      ctx.stroke();
    }
  } else {
    // furrows
    ctx.strokeStyle = 'rgba(0,0,0,0.18)';
    ctx.lineWidth = 3;
    for (let i = 1; i <= 3; i++) {
      const fy = r.y + (r.h / 4) * i;
      ctx.beginPath();
      ctx.moveTo(r.x + 10, fy);
      ctx.lineTo(r.x + r.w - 10, fy);
      ctx.stroke();
    }
    if (plot.moisture > 40) {
      ctx.fillStyle = 'rgba(90, 160, 255, 0.25)';
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
    }
  }
  const cx = r.x + r.w / 2;
  const soilY = r.y + r.h - 16;
  if (plot.crop) {
    drawPlant(ctx, plot.crop, plot.stage, cx, soilY, 52);
    if (isMature(plot)) {
      // ripe glow + bob
      const bob = Math.sin(now / 350 + col + row * 2) * 3;
      ctx.fillStyle = '#ffd94d';
      ctx.font = '800 20px "Trebuchet MS", Verdana, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('✦', cx + r.w / 2 - 12, r.y + 22 + bob);
      ctx.strokeStyle = '#e8a91c';
      ctx.lineWidth = 3;
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.stroke();
    } else if (plot.moisture <= 0) {
      text(ctx, '💧 thirsty', cx, r.y + 20, 12, '#fff', '700', 'center');
    }
  }
  if (plot.weed) drawWeed(ctx, cx + 34, soilY, 34);
  // moisture dots
  if (plot.tilled && plot.crop) {
    ctx.fillStyle = plot.moisture > 40 ? '#4da3ff' : '#c9b18a';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(r.x + 16 + i * 12, r.y + r.h - 10, 3.5, 0, Math.PI * 2);
      ctx.fillStyle = i < Math.round((plot.moisture / 100) * 3) ? '#4da3ff' : '#c9b18a';
      ctx.fill();
    }
  }
}

function drawGarden(ctx, state, now) {
  // lawn
  ctx.fillStyle = '#8fbf6f';
  roundRect(ctx, GARDEN.x - 12, GARDEN.y - 12, GARDEN.w + 24, GARDEN.h + 24, 16);
  ctx.fill();
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      drawPlot(ctx, state, state.plots[row * GRID_COLS + col], col, row, now);
    }
  }
}

function drawSidebar(ctx, state, hover) {
  const s = SIDEBAR;
  panel(ctx, s.x, s.y, s.w, s.h);
  let y = s.y + 26;
  text(ctx, '🧰 Tools  (keys 1 · 8 · 9 · 0)', s.x + 16, y, 15, INK, '800');
  y += 12;
  const toolIcons = { hoe: '⛏️', can: '🚿', hand: '✋', shovel: '🪏' };
  for (const tool of TOOLS) {
    const ty = y;
    const selected = state.selectedTool === tool.id;
    ctx.fillStyle = selected ? '#2f6b3a' : '#fffdf4';
    ctx.strokeStyle = selected ? '#2f6b3a' : PANEL_EDGE;
    ctx.lineWidth = 2;
    roundRect(ctx, s.x + 12, ty, s.w - 24, 34, 9);
    ctx.fill();
    ctx.stroke();
    text(ctx, `${toolIcons[tool.id]} ${tool.name}`, s.x + 24, ty + 23, 15, selected ? '#fff' : INK, '700');
    text(ctx, `[${tool.key}]`, s.x + s.w - 26, ty + 23, 13, selected ? '#d8f0d0' : '#9a8a6e', '400', 'right');
    y += 40;
  }
  y += 6;
  text(ctx, '🌱 Seed pouch — click to plant', s.x + 16, y, 15, INK, '800');
  y += 10;
  const table = marketTable(state);
  for (const row of table) {
    const crop = CROPS[row.id];
    const sy = y;
    const selected = state.selectedSeed === row.id;
    ctx.fillStyle = selected ? '#fff3c4' : '#fffdf4';
    ctx.strokeStyle = selected ? GOLD : PANEL_EDGE;
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, s.x + 12, sy, s.w - 24, 30, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(s.x + 28, sy + 15, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, s.x + 42, sy + 20, 14, INK, '700');
    text(ctx, `×${state.seeds[row.id] ?? 0}`, s.x + 128, sy + 20, 14, INK, '700');
    const afford = state.coins >= row.seedCost;
    ctx.fillStyle = afford ? '#2f6b3a' : '#b09a7a';
    roundRect(ctx, s.x + 150, sy + 5, 62, 20, 6);
    ctx.fill();
    text(ctx, `+1 · ${row.seedCost}🪙`, s.x + 181, sy + 19, 11, '#fff', '700', 'center');
    y += 34;
  }
  y += 4;
  text(ctx, `🧺 Harvest basket — ${totalHarvestCount(state)} picked`, s.x + 16, y, 15, INK, '800');
  y += 8;
  const parts = [];
  for (const id of CROP_ORDER) {
    const n = state.harvest[id] ?? 0;
    if (n > 0) parts.push(`${CROPS[id].name} ×${n}`);
  }
  if (parts.length === 0) {
    text(ctx, 'Nothing yet — ripe crops sparkle ✦', s.x + 16, y + 16, 13, '#5a4a34');
  } else {
    const lines = [];
    for (let i = 0; i < parts.length; i += 2) lines.push(parts.slice(i, i + 2).join(' · '));
    if (lines.length > 2) lines[1] += ` +${parts.length - 4} more`;
    lines.slice(0, 2).forEach((line, i) => text(ctx, line, s.x + 16, y + 16 + i * 16, 12, '#5a4a34'));
  }
  y += 46; // basket block always takes two lines, so Sell stays put
  const sellable = totalHarvestCount(state) > 0;
  ctx.fillStyle = sellable ? GOLD : '#cbb98f';
  roundRect(ctx, s.x + 12, y, s.w - 24, 36, 9);
  ctx.fill();
  text(ctx, sellable ? '💰 Sell harvest at market' : '💰 Sell harvest (basket empty)', s.x + s.w / 2, y + 23, 14, '#fff', '800', 'center');
  y += 52;
  const season = seasonOf(state.day);
  text(ctx, `⭐ ${season.name} pays +50% for ${CROPS[season.bonus].name}`, s.x + 16, y, 12, '#8a5a00', '700');
}

function drawTooltip(ctx, state, hover) {
  if (!hover) return;
  const { col, row } = hover;
  const plot = state.plots[row * GRID_COLS + col];
  if (!plot) return;
  const r = plotRect(col, row);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.stroke();
  const lines = [cropLabel(plot)];
  if (plot.crop) {
    const crop = CROPS[plot.crop];
    lines.push(`Moisture ${Math.round(plot.moisture)}% · ${isMature(plot) ? 'READY to pick!' : `stage ${plot.stage + 1}/4`}`);
    lines.push(`Sells ${crop.sell}🪙${seasonOf(state.day).bonus === plot.crop ? ' (+50% this season!)' : ''}`);
  } else if (plot.tilled) {
    lines.push(state.selectedTool === 'can' ? 'Click to water' : 'Click a seed, then this bed');
  } else {
    lines.push('Till it with the hoe [1]');
  }
  if (plot.weed) lines.push('🌿 Weed! Pull it with the hand.');
  const tw = 250;
  const th = 20 + lines.length * 20;
  let tx = Math.min(r.x, CANVAS_W - tw - 16);
  let ty = r.y - th - 8;
  if (ty < 130) ty = r.y + r.h + 8;
  ctx.fillStyle = 'rgba(40, 30, 18, 0.92)';
  roundRect(ctx, tx, ty, tw, th, 8);
  ctx.fill();
  lines.forEach((line, i) => text(ctx, line, tx + 12, ty + 22 + i * 20, 13, '#fff8e7', i === 0 ? '800' : '400'));
}

function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWateringCanCursor(ctx, state, mouse) {
  if (state.selectedTool !== 'can' || mouse.x < 0) return;
  if (mouse.x < GARDEN.x || mouse.y < GARDEN.y) return;
  ctx.font = '34px "Trebuchet MS", Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('🚿', mouse.x + 6, mouse.y - 6);
}

function drawLog(ctx, state) {
  const last = state.log[state.log.length - 1] || '';
  ctx.fillStyle = 'rgba(40, 30, 18, 0.85)';
  roundRect(ctx, 268, 728, 972, 48, 10);
  ctx.fill();
  text(ctx, `💬 ${last}`, 286, 758, 16, '#fff8e7', '600');
}

function drawOverlay(ctx, state) {
  if (state.daySummary && !state.over) {
    const s = state.daySummary;
    ctx.fillStyle = 'rgba(20, 16, 10, 0.45)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    panel(ctx, 390, 260, 500, 250);
    text(ctx, `🌙 Night of Day ${state.day - 1}`, 640, 306, 26, '#2f6b3a', '800', 'center');
    const lines = [];
    if (s.rained) lines.push('🌧 Rain watered every bed for free.');
    lines.push(`🌱 ${s.grew} crops grew a stage.`);
    if (s.ripened > 0) lines.push(`✨ ${s.ripened} crops are ripe — pick them!`);
    if (s.weeds > 0) lines.push(`🌿 ${s.weeds} weeds sprouted on empty beds.`);
    if (lines.length === 0) lines.push('A quiet night. Water your beds tomorrow!');
    lines.forEach((line, i) => text(ctx, line, 640, 350 + i * 30, 17, INK, '600', 'center'));
    text(ctx, 'Click anywhere to start the new day', 640, 474, 15, '#7a6a52', '400', 'center');
    return;
  }
  if (state.over) {
    ctx.fillStyle = 'rgba(20, 16, 10, 0.55)';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
    panel(ctx, 340, 220, 600, 330);
    text(ctx, '🎉 Harvest Festival!', 640, 276, 32, '#2f6b3a', '800', 'center');
    text(ctx, `You earned ${state.stats.earned} coins in 28 days.`, 640, 322, 18, INK, '600', 'center');
    text(ctx, `Planted ${state.stats.planted} · Watered ${state.stats.watered} · Harvested ${state.stats.harvested}`, 640, 352, 16, '#5a4a34', '600', 'center');
    const goal = goalProgress(state);
    text(ctx, goal.done ? '🏆 Festival goal reached — Sunroot Hollow blooms!' : `Festival goal ${goal.earned}/${goal.target} — so close! Try again?`, 640, 392, 16, goal.done ? '#2f6b3a' : '#8a5a00', '800', 'center');
    text(ctx, 'Press R to plant a new season', 640, 440, 15, '#7a6a52', '400', 'center');
    text(ctx, 'or keep tending this garden — it is yours.', 640, 468, 15, '#7a6a52', '400', 'center');
  }
}

function drawGoalToast(ctx, state) {
  if (!state.goalReached) return;
  ctx.fillStyle = '#2f6b3a';
  roundRect(ctx, 430, 132, 420, 34, 9);
  ctx.fill();
  text(ctx, '🏆 Festival goal reached! 1200 coins earned', 640, 154, 15, '#fff', '800', 'center');
}

export function render(ctx, state, view) {
  const now = performance.now();
  drawSky(ctx, state);
  drawTopBar(ctx, state);
  drawCalendar(ctx, state);
  drawGarden(ctx, state, now);
  drawSidebar(ctx, state, view.hover);
  drawParticles(ctx, view.particles);
  drawWateringCanCursor(ctx, state, view.mouse);
  drawTooltip(ctx, state, view.hover);
  drawLog(ctx, state);
  drawGoalToast(ctx, state);
  drawOverlay(ctx, state);
}
