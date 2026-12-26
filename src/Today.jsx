import React, { useEffect, useState } from 'react';
import { REST_OPTIONS, SESSION_MINUTES } from './config.js';
import { BY_ID, EXERCISES } from './exercises.js';
import { fromUnit, lastEntry, pretty, toUnit, uid, usageCounts } from './store.js';
import { Icon, Num, Sheet, UnitToggle, Photo } from './ui.jsx';
import { Figure } from './figures.jsx';

export const newEntry = (data, ex, date) => {
  const prev = lastEntry(data, ex, date);
  const e = BY_ID[ex];
  return {
    id: uid(), ex, duration: '', distance: '', effort: '',
    sets: e.type === 'cardio' ? []
      : prev?.sets.length ? prev.sets.map((s) => ({ ...s, done: false }))
        : [1, 2, 3].map(() => ({ w: '', r: e.type === 'hold' ? 30 : 10, done: false })),
  };
};

export function Picker({ data, onPick, onClose }) {
  const [q, setQ] = useState('');
  const counts = usageCounts(data);
  const list = EXERCISES.filter((e) => e.name.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));
  return (
    <Sheet title="Add workout" onClose={onClose}>
      <input className="text" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search exercises" />
      <p className="muted small">Your most-logged picks come first.</p>
      {list.map((e) => (
        <button key={e.id} className="pick" onClick={() => onPick(e.id)}>
          <Photo ex={e} className="thumb" />
          <span>{e.name}</span>
          {counts[e.id] ? <em className="badge">{counts[e.id]}×</em> : <em className="muted">+</em>}
        </button>
      ))}
      {!list.length && <p className="muted">Nothing matches “{q}”.</p>}
    </Sheet>
  );
}

export function HowTo({ ex }) {
  const [big, setBig] = useState(false);
  return (
    <div className="howto">
      {ex.image && (
        <button className={'preview' + (big ? ' big' : '')} aria-expanded={big} onClick={() => setBig(!big)}
          aria-label={big ? 'Shrink photos' : `Expand photos of ${ex.name}`}>
          {[0, 1].map((n) => <Photo key={n} ex={ex} className="frame" alt={`${ex.name}, position ${n + 1}`}
            src={ex.image.replace(/\d\.jpg$/, `${n}.jpg`)} />)}
          <small>{big ? 'Tap to shrink' : 'Tap to expand'}</small>
        </button>
      )}
      <Figure id={ex.id} name={ex.name} />
      <ol>{ex.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="safe"><Icon n="shield" /> <span>{ex.safe}</span></p>
    </div>
  );
}

function EntryCard({ entry, unit, edit, onRemove, onSwap, onSetDone }) {
  const ex = BY_ID[entry.ex];
  const [how, setHow] = useState(false);
  const [swap, setSwap] = useState(false);
  const logged = entry.sets.some((s) => s.done) || entry.duration || entry.distance;
  return (
    <article className="cart">
      <div className="ridges" />
      <header className="label">
        <Photo key={ex.id} ex={ex} className="thumb" />
        <h3>{ex.name}</h3>
        <button className="x" onClick={onRemove} aria-label={`Remove ${ex.name}`}>×</button>
      </header>
      <div className="cart-body">
        {ex.type === 'cardio' ? (
          <div className="grid3">
            <label>Minutes<Num label="Duration in minutes" max={1440} value={entry.duration} placeholder="0" onChange={(v) => edit((e) => { e.duration = v; })} /></label>
            <label>Distance km<Num label="Distance in km" value={entry.distance} placeholder="–" onChange={(v) => edit((e) => { e.distance = v; })} /></label>
            <label>Effort 1–10<Num label="Effort from 1 to 10" max={10} value={entry.effort} placeholder="–" onChange={(v) => edit((e) => { e.effort = v; })} /></label>
          </div>
        ) : (
          <>
            <div className="set head"><span>Set</span>{ex.type === 'hold' ? <span className="span2">Seconds</span> : <><span>{unit}</span><span>Reps</span></>}<span>Done</span></div>
            {entry.sets.map((s, i) => (
              <div className={'set' + (s.done ? ' done' : '')} key={i}>
                <span>{i + 1}</span>
                {ex.type !== 'hold' && <Num label={`Set ${i + 1} weight in ${unit}`} placeholder="BW"
                  value={s.w === '' ? '' : toUnit(s.w, unit)} onChange={(v) => edit((e) => { e.sets[i].w = v === '' ? '' : fromUnit(v, unit); })} />}
                <div className={ex.type === 'hold' ? 'span2' : ''}>
                  <Num label={`Set ${i + 1} ${ex.type === 'hold' ? 'seconds' : 'reps'}`} value={s.r} onChange={(v) => edit((e) => { e.sets[i].r = v; })} />
                </div>
                <input type="checkbox" checked={s.done} aria-label={`Set ${i + 1} complete`}
                  onChange={(ev) => { const on = ev.target.checked; edit((e) => { e.sets[i].done = on; }); if (on) onSetDone(); }} />
              </div>
            ))}
            <div className="row">
              <button className="mini" onClick={() => edit((e) => { e.sets.push({ ...(e.sets.at(-1) || { w: '', r: 10 }), done: false }); })}>+ Set</button>
              <button className="mini" disabled={!entry.sets.length} onClick={() => edit((e) => { e.sets.pop(); })}>− Set</button>
            </div>
          </>
        )}
        <div className="row">
          <button className="mini grow" aria-expanded={how} onClick={() => setHow(!how)}>How to Do It {how ? '▴' : '▾'}</button>
          <button className="mini grow" aria-expanded={swap} onClick={() => setSwap(!swap)}><Icon n="dpad" s={12} /> Swap Exercise</button>
        </div>
        {swap && (
          <div className="swaps">
            {logged && <p className="muted small">Swapping clears what you logged on this card.</p>}
            {ex.swaps.map((id) => <button key={id} className="chip" onClick={() => { setSwap(false); onSwap(id); }}>{BY_ID[id].name}</button>)}
          </div>
        )}
        {how && <HowTo ex={ex} />}
      </div>
    </article>
  );
}

export default function Today({ data, update, date, today, goToday, startRest }) {
  const day = data.days[date] || { entries: [] };
  const minutes = day.minutes || 45;
  const [picking, setPicking] = useState(false);
  const active = day.startedAt && !day.finishedAt;
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!active) return;
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [active]);

  const editDay = (fn) => update((d) => { d.days[date] ||= { entries: [] }; fn(d.days[date], d); });
  const elapsed = day.startedAt ? Math.max(0, Math.floor(((day.finishedAt || now) - day.startedAt) / 1000)) : 0;

  return (
    <>
      {date !== today && <button className="banner" onClick={goToday}>Editing {pretty(date)} · tap to return to today</button>}
      <h1>{pretty(date, { weekday: 'long', month: 'long', day: 'numeric' })}</h1>
      <p className="label-t">Session time</p>
      <div className="chips six">
        {SESSION_MINUTES.map((m) => <button key={m} className={'chip' + (minutes === m ? ' on' : '')} aria-pressed={minutes === m} onClick={() => editDay((d) => { d.minutes = m; })}>{m}m</button>)}
      </div>

      <div className="row spread">
        <UnitToggle unit={data.unit} set={(u) => update((d) => { d.unit = u; })} />
        {!active
          ? date === today && <button className="pill" onClick={() => editDay((d) => {
              // resuming keeps the time already spent
              d.startedAt = d.startedAt && d.finishedAt ? Date.now() - (d.finishedAt - d.startedAt) : Date.now();
              delete d.finishedAt; d.minutes ||= minutes;
            })}>{day.finishedAt ? 'Resume Workout' : 'Start Workout'}</button>
          : <button className="pill live" onClick={() => editDay((d) => { d.finishedAt = Date.now(); })}>Finish Workout</button>}
      </div>
      {date !== today && !day.startedAt && <p className="muted small">Just add exercises to backfill this day.</p>}
      {day.startedAt && (
        <div className="timer" role="timer">
          <b>{Math.floor(elapsed / 60)}:{String(elapsed % 60).padStart(2, '0')}</b>
          <span>of {minutes} min{day.finishedAt ? ' · finished' : ''}</span>
          <i style={{ width: Math.min(100, (elapsed / (minutes * 60)) * 100) + '%' }} />
        </div>
      )}

      <button className="btn a add" onClick={() => setPicking(true)}><span>+</span> Add Workout</button>

      {day.entries.length > 0 && (
        <div className="rest-row">
          <span className="label-t">Rest Timer</span>
          {REST_OPTIONS.map((s) => <button key={s} className="pill" onClick={() => { update((d) => { d.rest = s; }); startRest(s); }}>{s}s</button>)}
        </div>
      )}
      {day.entries.map((entry) => (
        <EntryCard key={entry.id + entry.ex} entry={entry} unit={data.unit}
          edit={(fn) => editDay((d) => { fn(d.entries.find((e) => e.id === entry.id)); })}
          onRemove={() => editDay((d) => { d.entries = d.entries.filter((e) => e.id !== entry.id); })}
          onSwap={(ex) => editDay((d, all) => { d.entries = d.entries.map((e) => (e.id === entry.id ? { ...newEntry(all, ex, date), id: e.id } : e)); })}
          onSetDone={() => date === today && startRest(data.rest)} />
      ))}
      {!day.entries.length && <p className="empty">No cartridges loaded yet. Tap <b>+ Add Workout</b>.</p>}

      {picking && <Picker data={data} onClose={() => setPicking(false)}
        onPick={(ex) => { editDay((d, all) => { d.entries.push(newEntry(all, ex, date)); d.minutes ||= minutes; }); setPicking(false); }} />}
    </>
  );
}
