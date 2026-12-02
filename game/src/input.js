// Sunroot Hollow — mouse and keyboard input, plus plot hit-testing.
// One job: turn clicks and keys into tool actions on the garden.

import { GARDEN, GRID_COLS, GRID_ROWS } from './config.js';

export function plotRect(col, row) {
  const pad = 8;
  const cw = GARDEN.w / GRID_COLS;
  const ch = GARDEN.h / GRID_ROWS;
  return {
    x: GARDEN.x + col * cw + pad,
    y: GARDEN.y + row * ch + pad,
    w: cw - pad * 2,
    h: ch - pad * 2,
  };
}

export function plotAtPoint(px, py) {
  if (px < GARDEN.x || px >= GARDEN.x + GARDEN.w) return null;
  if (py < GARDEN.y || py >= GARDEN.y + GARDEN.h) return null;
  const col = Math.floor((px - GARDEN.x) / (GARDEN.w / GRID_COLS));
  const row = Math.floor((py - GARDEN.y) / (GARDEN.h / GRID_ROWS));
  if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return null;
  return { col, row };
}

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (event.clientX - rect.left) * scaleX,
    y: (event.clientY - rect.top) * scaleY,
  };
}

export const TOOL_KEYS = { 1: 'hoe', 8: 'can', 9: 'hand', 0: 'shovel' };
export const SEED_KEYS = { 2: 0, 3: 1, 4: 2, 5: 3, 6: 4, 7: 5 };

export function attachInput(canvas, handlers) {
  const state = { mouse: { x: -1, y: -1, down: false }, hover: null };

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(canvas, event);
    state.mouse.x = p.x;
    state.mouse.y = p.y;
    state.hover = plotAtPoint(p.x, p.y);
    if (handlers.onHover) handlers.onHover(state.hover, p);
  });
  canvas.addEventListener('mouseleave', () => {
    state.mouse.x = -1;
    state.mouse.y = -1;
    state.hover = null;
    if (handlers.onHover) handlers.onHover(null, state.mouse);
  });
  canvas.addEventListener('mousedown', (event) => {
    state.mouse.down = true;
    const p = canvasPoint(canvas, event);
    if (handlers.onClick) handlers.onClick(p, event.button);
  });
  window.addEventListener('mouseup', () => { state.mouse.down = false; });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (handlers.onKey) handlers.onKey(event.key.toLowerCase(), event);
  });
  return state;
}
