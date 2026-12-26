// Rough estimate only: kcal = MET x 3.5 x body kg / 200 x minutes.
// MET values are approximate, based on the Compendium of Physical Activities.
import { START_WEIGHT_LB } from './config.js';
import { BY_ID } from './exercises.js';
import { LB_PER_KG } from './store.js';

export const MINUTES_PER_SET = 2; // includes the rest between sets
const MET = {
  incline: 5.3, bike: 4.8, recumbent: 4.8, elliptical: 5, rower: 4.8,
  outwalk: 4.3, walkpad: 3, outbike: 6.8, mobility: 2.3,
  deadbug: 2.8, plank: 2.8, birddog: 2.8,
};
const STRENGTH_MET = 3.5;

// Uses the latest weigh-in on or before that date.
export function bodyKg(data, date) {
  const d = Object.keys(data.weights).filter((k) => !date || k <= date).sort().pop();
  return (d ? data.weights[d] : START_WEIGHT_LB) / LB_PER_KG;
}
export const perMinute = (ex, kg) => ((MET[ex] || STRENGTH_MET) * 3.5 * kg) / 200;

export function entryKcal(entry, kg) {
  const minutes = BY_ID[entry.ex].type === 'cardio'
    ? +entry.duration || 0
    : entry.sets.filter((s) => s.done).length * MINUTES_PER_SET;
  return Math.round(perMinute(entry.ex, kg) * minutes);
}
export const dayKcal = (data, date) =>
  (data.days[date]?.entries || []).reduce((sum, e) => sum + entryKcal(e, bodyKg(data, date)), 0);
