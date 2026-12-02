// Sunroot Hollow — market table and festival goal.
// One job: turn the day's prices and the coin total into readable numbers.

import { CROPS, CROP_ORDER, GOAL_COINS, seasonOf } from './config.js';
import { marketPrice } from './state.js';

export function marketTable(state) {
  return CROP_ORDER.map((id) => {
    const crop = CROPS[id];
    const price = marketPrice(state, id);
    const favoured = seasonOf(state.day).bonus === id;
    return { id, name: crop.name, price, favoured, base: crop.sell, seedCost: crop.seedCost };
  });
}

export function goalProgress(state) {
  const earned = state.stats.earned;
  return {
    target: GOAL_COINS,
    earned,
    pct: Math.min(1, earned / GOAL_COINS),
    done: earned >= GOAL_COINS,
  };
}

export function dayLabel(state) {
  const season = seasonOf(state.day);
  return `Day ${state.day} · ${season.name} ${season.dayInSeason}/${season.days}`;
}

export function seasonBlurb(state) {
  const season = seasonOf(state.day);
  const bonus = CROPS[season.bonus];
  return `${season.name}: ${bonus.name} sells for 50% more today.`;
}
