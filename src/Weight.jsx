import React, { useState } from 'react';
import { C, START_WEIGHT_LB } from './config.js';
import { fromUnit, parseYmd, pretty, toUnit } from './store.js';
import { Num, UnitToggle } from './ui.jsx';

const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '±') + Math.abs(n).toFixed(1);

function Chart({ points, unit }) {
  const [hi, setHi] = useState(null);
  const W = 340, H = 190, l = 38, r = 12, t = 16, b = 24;
  const start = toUnit(START_WEIGHT_LB, unit);
  const vals = points.map((p) => toUnit(p[1], unit));
  const min = Math.floor(Math.min(start, ...vals) - 2), max = Math.ceil(Math.max(start, ...vals) + 2);
  const t0 = parseYmd(points[0][0]).getTime(), t1 = parseYmd(points.at(-1)[0]).getTime();
  const X = (d) => (t1 === t0 ? (l + W - r) / 2 : l + ((parseYmd(d).getTime() - t0) / (t1 - t0)) * (W - l - r));
  const Y = (v) => t + ((max - v) / (max - min)) * (H - t - b);
  const i = hi !== null && hi < points.length ? hi : points.length - 1;
  const pick = (e) => {
    const box = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * W;
    let best = 0;
    points.forEach((p, k) => { if (Math.abs(X(p[0]) - x) < Math.abs(X(points[best][0]) - x)) best = k; });
    setHi(best);
  };
  const short = { month: 'short', day: 'numeric' };
  return (
    <>
      <p className="readout"><b>{vals[i]} {unit}</b> <span>{pretty(points[i][0])}</span></p>
      <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Morning weight trend" onPointerDown={pick} onPointerMove={pick}>
        {[0, 1, 2, 3].map((k) => { const v = min + ((max - min) * k) / 3; return (
          <g key={k}><line x1={l} x2={W - r} y1={Y(v)} y2={Y(v)} stroke={C.charcoal} strokeOpacity=".45" />
            <text x={l - 6} y={Y(v) + 3} textAnchor="end">{Math.round(v)}</text></g>); })}
        <line x1={l} x2={W - r} y1={Y(start)} y2={Y(start)} stroke={C.light} strokeDasharray="4 4" />
        <text x={W - r} y={Y(start) - 5} textAnchor="end">start {start}</text>
        <polyline points={points.map((p, k) => `${X(p[0])},${Y(vals[k])}`).join(' ')} fill="none" stroke={C.lavender} strokeWidth="2" strokeLinejoin="round" />
        <line x1={X(points[i][0])} x2={X(points[i][0])} y1={t} y2={H - b} stroke={C.slate} />
        {points.map((p, k) => (points.length < 32 || k === i) && <circle key={p[0]} cx={X(p[0])} cy={Y(vals[k])} r={k === i ? 5.5 : 4} fill={C.lavender} stroke={C.panel} strokeWidth="2" />)}
        <text x={l} y={H - 6}>{pretty(points[0][0], short)}</text>
        {points.length > 1 && <text x={W - r} y={H - 6} textAnchor="end">{pretty(points.at(-1)[0], short)}</text>}
      </svg>
    </>
  );
}

export default function Weight({ data, update, today, ask }) {
  const [date, setDate] = useState(today);
  const [draft, setDraft] = useState('');
  const unit = data.unit;
  const points = Object.entries(data.weights).sort(([a], [b]) => a.localeCompare(b));
  const latest = points.at(-1);
  const change = latest ? toUnit(latest[1], unit) - toUnit(START_WEIGHT_LB, unit) : 0;
  const valid = draft !== '' && toUnit(fromUnit(draft, 'lbs'), 'lbs') > 0 && fromUnit(draft, unit) >= 60 && fromUnit(draft, unit) <= 600;
  const save = (e) => { e.preventDefault(); if (!valid || !date) return; update((d) => { d.weights[date] = fromUnit(draft, unit); }); setDraft(''); };

  return (
    <>
      <div className="row spread"><h1>Morning Weigh-In</h1><UnitToggle unit={unit} set={(u) => { setDraft(''); update((d) => { d.unit = u; }); }} /></div>
      <form className="panel" onSubmit={save}>
        <label>Date<input className="text" type="date" max={today} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label>Morning weight ({unit})<Num label={`Morning weight in ${unit}`} value={draft} placeholder={String(toUnit(latest?.[1] ?? START_WEIGHT_LB, unit))} onChange={setDraft} /></label>
        <button className="btn a wide" disabled={!valid}>{data.weights[date] ? 'Update' : 'Save'} weigh-in</button>
      </form>
      <div className="stats">
        <div><span>Start</span><b>{toUnit(START_WEIGHT_LB, unit)}</b></div>
        <div><span>Latest</span><b>{latest ? toUnit(latest[1], unit) : '–'}</b></div>
        <div><span>Total change</span><b>{latest ? signed(change) : '–'}</b></div>
      </div>
      <div className="panel">
        {points.length ? <Chart points={points} unit={unit} /> : <p className="empty">Your trend line appears after the first weigh-in.</p>}
      </div>
      {points.slice().reverse().slice(0, 30).map(([d, w]) => (
        <div className="item" key={d}><span>{pretty(d, { month: 'short', day: 'numeric', year: 'numeric' })}</span><b>{toUnit(w, unit)} {unit}</b>
          <button className="x" aria-label={`Delete weigh-in ${d}`} onClick={() => ask(`Delete the weigh-in for ${pretty(d)}?`, 'Delete', () => update((s) => { delete s.weights[d]; }))}>×</button></div>
      ))}
    </>
  );
}
