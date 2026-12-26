import React, { useState } from 'react';
import { CALENDAR_START } from './config.js';
import { BY_ID } from './exercises.js';
import { dayKcal } from './calories.js';
import { parseYmd, pretty, toUnit, ymd } from './store.js';

const add = (s, n) => { const d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); };

export function summarize(entry, unit) {
  const ex = BY_ID[entry.ex];
  if (ex.type === 'cardio') {
    return [entry.duration && `${entry.duration} min`, entry.distance && `${entry.distance} km`, entry.effort && `effort ${entry.effort}/10`].filter(Boolean).join(' · ') || 'no details';
  }
  return entry.sets.map((s) => (ex.type === 'hold' ? `${s.r || 0}s` : `${s.w === '' ? 'BW' : toUnit(s.w, unit) + ' ' + unit} × ${s.r || 0}`) + (s.done ? ' ✓' : '')).join(', ') || 'no sets';
}

export default function Calendar({ data, today, openDay }) {
  // The calendar opens at CALENDAR_START; anything you logged earlier stays reachable.
  const first = [CALENDAR_START, ...Object.keys(data.days).filter((k) => data.days[k].entries.length)].sort()[0];
  const [mode, setMode] = useState('month');
  const [sel, setSel] = useState(today < first ? first : today);
  const [anchor, setAnchor] = useState(sel);
  const a = parseYmd(anchor);
  const monthStart = ymd(new Date(a.getFullYear(), a.getMonth(), 1, 12));
  const start = mode === 'month' ? add(monthStart, -parseYmd(monthStart).getDay()) : add(anchor, -a.getDay());
  const count = mode === 'month'
    ? Math.ceil((parseYmd(monthStart).getDay() + new Date(a.getFullYear(), a.getMonth() + 1, 0).getDate()) / 7) * 7 : 14;
  const cells = Array.from({ length: count }, (_, i) => add(start, i));
  const step = (dir) => setAnchor(mode === 'month' ? ymd(new Date(a.getFullYear(), a.getMonth() + dir, 1, 12)) : add(anchor, dir * 14));
  const canBack = mode === 'month' ? monthStart > first : start > first;
  const title = mode === 'month' ? a.toLocaleDateString('en-CA', { month: 'long', year: 'numeric' })
    : `${pretty(start, { month: 'short', day: 'numeric' })} – ${pretty(add(start, 13), { month: 'short', day: 'numeric', year: 'numeric' })}`;

  const day = data.days[sel] || { entries: [] };
  const weight = data.weights[sel];
  const burns = Object.keys(data.days).filter((k) => k.slice(0, 7) === sel.slice(0, 7)).map((k) => dayKcal(data, k)).filter(Boolean);
  const average = burns.length ? Math.round(burns.reduce((a, b) => a + b, 0) / burns.length) : 0;
  const took = day.startedAt && day.finishedAt ? Math.round((day.finishedAt - day.startedAt) / 60000) : null;

  return (
    <>
      <h1>Calendar</h1>
      <div className="chips two">
        {['month', 'biweek'].map((m) => <button key={m} className={'chip' + (mode === m ? ' on' : '')} onClick={() => { setMode(m); setAnchor(sel); }}>{m === 'month' ? 'Month' : '2 Weeks'}</button>)}
      </div>
      <div className="row spread">
        <button className="pill" disabled={!canBack} onClick={() => step(-1)} aria-label="Previous">◀</button>
        <b>{title}</b>
        <button className="pill" onClick={() => step(1)} aria-label="Next">▶</button>
      </div>
      <div className="cal">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="dow">{d}</span>)}
        {cells.map((c) => {
          const d = data.days[c];
          const out = mode === 'month' && c.slice(0, 7) !== monthStart.slice(0, 7);
          return (
            <button key={c} disabled={c < first} onClick={() => setSel(c)} aria-label={pretty(c)}
              className={['cell', out && 'out', c === sel && 'sel', c === today && 'today'].filter(Boolean).join(' ')}>
              {parseYmd(c).getDate()}
              <span className="dots">{d?.entries.slice(0, 3).map((e, i) => <i key={i} className={BY_ID[e.ex].type === 'cardio' ? 'l' : 'p'} />)}</span>
            </button>
          );
        })}
      </div>
      <p className="legend"><i className="p" /> strength <i className="l" /> cardio / walk</p>

      {average > 0 && <p className="total">Average burn in {pretty(sel, { month: 'long' })}: ≈ <b>{average}</b> kcal per workout day</p>}

      <article className="cart">
        <div className="ridges" />
        <header className="label"><h3>{pretty(sel, { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</h3></header>
        <div className="cart-body">
          <p>Morning weigh-in: {weight ? <b>{toUnit(weight, data.unit)} {data.unit}</b> : <span className="muted">not logged</span>}</p>
          {day.entries.length > 0 && (day.minutes || took !== null) && <p>Session: {took !== null ? `${took} min logged` : 'not timed'}{day.minutes && ` · target ${day.minutes} min`}</p>}
          {day.entries.map((e) => <div className="line" key={e.id}><b>{BY_ID[e.ex].name}</b><span>{summarize(e, data.unit)}</span></div>)}
          {dayKcal(data, sel) > 0 && <p>Estimated burn: <b>≈ {dayKcal(data, sel)} kcal</b></p>}
          {!day.entries.length && <p className="muted">No workout logged.</p>}
          {sel <= today && <button className="mini wide" onClick={() => openDay(sel)}>{day.entries.length ? 'Edit this day' : 'Log this day'}</button>}
        </div>
      </article>
    </>
  );
}
