// Sunroot Hollow — plant drawing: every crop recognisable at every stage.
// One job: draw one plant (seed, sprout, growing, ripe) at x, y, size s.

import { CROPS } from './config.js';

function leaf(ctx, x, y, s, color, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.5, s * 0.22, s * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function stem(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, s * 0.07);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - s * 0.55);
  ctx.stroke();
}

function seedDots(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy] of [[-0.14, 0.02], [0.12, -0.04], [0.02, 0.08]]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, s * 0.07, 0, Math.PI * 2);
    ctx.fill();
  }
}

function berryCluster(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  for (const [dx, dy, r] of [[-0.2, -0.1, 0.13], [0.18, -0.16, 0.12], [0, 0.08, 0.14], [0.22, 0.06, 0.1]]) {
    ctx.beginPath();
    ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.arc(x + dx * s - r * s * 0.3, y + dy * s - r * s * 0.3, r * s * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
  }
}

export function drawPlant(ctx, cropId, stage, x, y, s) {
  const crop = CROPS[cropId];
  if (!crop) return;
  // y is the soil line; plants grow upward from it.
  if (stage === 0) {
    seedDots(ctx, x, y - s * 0.06, s, crop.seed);
    return;
  }
  if (stage === 1) {
    leaf(ctx, x - s * 0.12, y - s * 0.05, s * 0.5, crop.leaf, -0.5);
    leaf(ctx, x + s * 0.12, y - s * 0.05, s * 0.5, crop.leaf, 0.5);
    return;
  }
  if (stage === 2) {
    stem(ctx, x, y, s * 0.8, crop.leaf);
    leaf(ctx, x - s * 0.2, y - s * 0.28, s * 0.62, crop.leaf, -0.7);
    leaf(ctx, x + s * 0.2, y - s * 0.3, s * 0.62, crop.leaf, 0.7);
    leaf(ctx, x, y - s * 0.42, s * 0.55, crop.leaf, 0);
    return;
  }
  // stage 3 — ripe, each crop shows its fruit.
  if (cropId === 'radish') {
    leaf(ctx, x - s * 0.16, y - s * 0.34, s * 0.7, crop.leaf, -0.5);
    leaf(ctx, x + s * 0.16, y - s * 0.34, s * 0.7, crop.leaf, 0.5);
    leaf(ctx, x, y - s * 0.44, s * 0.6, crop.leaf, 0);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x, y - s * 0.08, s * 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(x - s * 0.1, y - s * 0.16, s * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'carrot') {
    stem(ctx, x, y, s * 0.9, crop.leaf);
    leaf(ctx, x - s * 0.18, y - s * 0.4, s * 0.75, crop.leaf, -0.6);
    leaf(ctx, x + s * 0.18, y - s * 0.42, s * 0.75, crop.leaf, 0.6);
    leaf(ctx, x, y - s * 0.52, s * 0.65, crop.leaf, 0);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.moveTo(x - s * 0.16, y - s * 0.12);
    ctx.lineTo(x + s * 0.16, y - s * 0.12);
    ctx.lineTo(x, y + s * 0.16);
    ctx.closePath();
    ctx.fill();
  } else if (cropId === 'sunflower') {
    stem(ctx, x, y, s * 1.15, crop.leaf);
    leaf(ctx, x - s * 0.2, y - s * 0.5, s * 0.6, crop.leaf, -0.8);
    leaf(ctx, x + s * 0.2, y - s * 0.62, s * 0.6, crop.leaf, 0.8);
    const cx = x;
    const cy = y - s * 1.05;
    ctx.fillStyle = crop.fruit;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(a);
      ctx.beginPath();
      ctx.ellipse(s * 0.42, 0, s * 0.2, s * 0.11, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.arc(cx, cy, s * 0.26, 0, Math.PI * 2);
    ctx.fill();
  } else if (cropId === 'berry') {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath();
    ctx.arc(x - s * 0.18, y - s * 0.3, s * 0.34, 0, Math.PI * 2);
    ctx.arc(x + s * 0.18, y - s * 0.32, s * 0.34, 0, Math.PI * 2);
    ctx.arc(x, y - s * 0.5, s * 0.36, 0, Math.PI * 2);
    ctx.fill();
    berryCluster(ctx, x, y - s * 0.3, s, crop.fruit);
  } else if (cropId === 'pumpkin') {
    leaf(ctx, x - s * 0.3, y - s * 0.22, s * 0.7, crop.leaf, -0.4);
    leaf(ctx, x + s * 0.3, y - s * 0.24, s * 0.7, crop.leaf, 0.4);
    leaf(ctx, x, y - s * 0.4, s * 0.6, crop.leaf, 0);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.ellipse(x, y - s * 0.08, s * 0.4, s * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c85a10';
    ctx.lineWidth = Math.max(1.5, s * 0.04);
    for (const dx of [-0.18, 0, 0.18]) {
      ctx.beginPath();
      ctx.ellipse(x + dx * s, y - s * 0.08, s * 0.1, s * 0.28, 0, -Math.PI / 2, Math.PI / 2);
      ctx.stroke();
    }
    ctx.strokeStyle = crop.leaf;
    ctx.beginPath();
    ctx.moveTo(x, y - s * 0.36);
    ctx.quadraticCurveTo(x + s * 0.1, y - s * 0.5, x + s * 0.2, y - s * 0.44);
    ctx.stroke();
  } else if (cropId === 'moonmelon') {
    leaf(ctx, x - s * 0.26, y - s * 0.3, s * 0.66, crop.leaf, -0.5);
    leaf(ctx, x + s * 0.26, y - s * 0.32, s * 0.66, crop.leaf, 0.5);
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(x, y - s * 0.1, s * 0.36, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7fb8a6';
    ctx.lineWidth = Math.max(1.5, s * 0.05);
    ctx.beginPath();
    ctx.arc(x, y - s * 0.1, s * 0.22, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.arc(x - s * 0.12, y - s * 0.22, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawWeed(ctx, x, y, s) {
  ctx.strokeStyle = '#7a9a3a';
  ctx.lineWidth = Math.max(2, s * 0.06);
  for (const dx of [-0.22, 0, 0.22]) {
    ctx.beginPath();
    ctx.moveTo(x + dx * s, y);
    ctx.quadraticCurveTo(x + dx * s * 1.4, y - s * 0.35, x + dx * s * 0.8, y - s * 0.55);
    ctx.stroke();
  }
}
