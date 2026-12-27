import { useEffect, useState } from 'react';
import { BY_ID } from './exercises.js';

// Don't rename KEY: saved logs live under it. Weights are always stored in lbs.
export const KEY = 'cartridge:v1';
export const LB_PER_KG = 2.2046226218;
export const toUnit = (lb, unit) => Math.round((unit === 'kg' ? lb / LB_PER_KG : lb) * 10) / 10;
export const fromUnit = (v, unit) => (unit === 'kg' ? v * LB_PER_KG : v);

export const empty = () => ({ v: 1, unit: 'lbs', rest: 90, days: {}, weights: {} });

export const ymd = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const parseYmd = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
export const pretty = (s, opts = { weekday: 'short', month: 'short', day: 'numeric' }) => parseYmd(s).toLocaleDateString('en-CA', opts);
export const uid = () => Math.random().toString(36).slice(2, 10);

const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);
const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
const num = (v) => (v === '' || v == null || !isFinite(+v) || +v < 0 ? '' : +v);

// Validates anything coming from disk or an imported file.
export function sanitize(raw) {
  const r = obj(raw);
  if (r.v !== 1 || !r.days || !r.weights) throw new Error('Not a Cartridge backup file');
  const out = empty();
  out.unit = r.unit === 'kg' ? 'kg' : 'lbs';
  out.rest = [60, 90, 120].includes(r.rest) ? r.rest : 90;
  for (const [date, d0] of Object.entries(obj(r.days))) {
    if (!isDate(date)) continue;
    const d = obj(d0);
    out.days[date] = {
      minutes: +d.minutes || undefined,
      startedAt: +d.startedAt || undefined,
      finishedAt: +d.finishedAt || undefined,
      entries: (Array.isArray(d.entries) ? d.entries : []).filter((e) => e && BY_ID[e.ex]).map((e) => ({
        id: String(e.id || uid()), ex: e.ex, saved: !!e.saved,
        sets: (Array.isArray(e.sets) ? e.sets : []).map((s) => ({ w: num(obj(s).w), r: num(obj(s).r), done: !!obj(s).done })),
        duration: num(e.duration), distance: num(e.distance), effort: num(e.effort),
      })),
    };
  }
  for (const [date, w] of Object.entries(obj(r.weights))) if (isDate(date) && +w > 0) out.weights[date] = +w;
  return out;
}

function load() {
  try {
    const s = localStorage.getItem(KEY);
    if (!s) return empty();
    try { return sanitize(JSON.parse(s)); }
    catch { localStorage.setItem(KEY + ':unreadable-' + Date.now(), s); return empty(); }
  } catch { return empty(); }
}

export function useStore() {
  const [data, setData] = useState(() => window.claude?.hot?.data?.data ?? load());
  const [saveFailed, setFailed] = useState(false);
  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); setFailed(false); }
    catch { setFailed(true); }
  }, [data]);
  const update = (fn) => setData((prev) => { const next = structuredClone(prev); fn(next); return next; });
  return { data, setData, update, saveFailed };
}

export const usageCounts = (data) => {
  const c = {};
  Object.values(data.days).forEach((d) => d.entries.forEach((e) => { c[e.ex] = (c[e.ex] || 0) + 1; }));
  return c;
};
// Most recent earlier entry for an exercise, used to prefill new sets.
export const lastEntry = (data, ex, before) => {
  for (const date of Object.keys(data.days).sort().reverse()) {
    if (date > before) continue;
    const e = data.days[date].entries.find((i) => i.ex === ex);
    if (e) return e;
  }
  return null;
};
