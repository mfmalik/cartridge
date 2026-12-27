import React, { useEffect, useRef, useState } from 'react';
import { REST_OPTIONS, SESSION_MINUTES } from './config.js';
import { BY_ID, EXERCISES, GEAR } from './exercises.js';
import { fromUnit, lastEntry, pretty, toUnit, uid, usageCounts } from './store.js';
import { Icon, Num, Sheet, UnitToggle, Photo } from './ui.jsx';
import { bodyKg, dayKcal, entryKcal, perMinute } from './calories.js';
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
  const [gear, setGear] = useState('All');
  const counts = usageCounts(data);
  const list = EXERCISES.filter((e) => (gear === 'All' || e.gear === gear) && e.name.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => (counts[b.id] || 0) - (counts[a.id] || 0));
  return (
    <Sheet title="Add workout" onClose={onClose}>
      <input className="text" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search exercises" />
      <div className="chips filters">
        {['All', ...GEAR].map((g) => <button key={g} className={'chip' + (gear === g ? ' on' : '')} aria-pressed={gear === g} onClick={() => setGear(g)}>{g}</button>)}
      </div>
      <p className="muted small">Your most-logged picks come first.</p>
      {list.map((e) => (
        <button key={e.id} className="pick" onClick={() => onPick(e.id)}>
          <Photo ex={e} className="thumb" />
          <span>{e.name}<small className="muted">≈ {Math.round(perMinute(e.id, bodyKg(data)) * 10)} kcal / 10 min</small></span>
          {counts[e.id] ? <em className="badge">{counts[e.id]}×</em> : <em className="muted">+</em>}
        </button>
      ))}
      {!list.length && <p className="muted">Nothing matches. Try All or clear the search.</p>}
    </Sheet>
  );
}

function Photos({ ex }) {
  const [big, setBig] = useState(false);
  if (!ex.image) return null;
  return (
    <button className={'preview' + (big ? ' big' : '')} aria-expanded={big} onClick={() => setBig(!big)}
      aria-label={big ? 'Shrink photos' : `Expand photos of ${ex.name}`}>
      {[0, 1].map((n) => (
        <span key={n} className="shot">
          <Photo ex={ex} className="frame" alt={`${ex.name}, position ${n + 1}`} src={ex.image.replace(/\d\.jpg$/, `${n}.jpg`)} />
          <b>{n + 1}</b>
        </span>
      ))}
      <small>Move from 1 to 2, then back · tap to {big ? 'shrink' : 'enlarge'}</small>
    </button>
  );
}

// onCard: the card already shows the photos above, so only add the written motion.
export function HowTo({ ex, onCard }) {
  return (
    <div className="howto">
      {!onCard && <Photos ex={ex} />}
      {!(onCard && ex.image) && <Figure id={ex.id} name={ex.name} />}
      <ol>{ex.steps.map((s) => <li key={s}>{s}</li>)}</ol>
      <p className="safe"><Icon n="shield" /> <span>{ex.safe}</span></p>
    </div>
  );
}

// Short lines shown once an exercise is saved.
function savedLines(entry, unit) {
  const ex = BY_ID[entry.ex];
  if (ex.type === 'cardio') {
    return [[entry.duration && `${entry.duration} min`, entry.distance && `${entry.distance} km`, entry.effort && `effort ${entry.effort}/10`].filter(Boolean).join(' · ')];
  }
  const done = entry.sets.filter((s) => s.done);
  const sets = done.length ? done : entry.sets;
  const load = (s) => (s.w === '' ? 'bodyweight' : `${toUnit(s.w, unit)} ${unit}`);
  const amount = (s) => `${s.r || 0} ${ex.type === 'hold' ? 'sec' : 'reps'}`;
  const line = (s) => (ex.type === 'hold' ? amount(s) : `${amount(s)} · ${load(s)}`);
  if (sets.every((s) => line(s) === line(sets[0]))) return [`${sets.length} ${sets.length === 1 ? 'set' : 'sets'} × ${line(sets[0])}`];
  return sets.map((s, i) => `Set ${i + 1}: ${line(s)}`);
}

function EntryCard({ entry, unit, kg, isNew, edit, onRemove, onSwap, onSetDone }) {
  const ex = BY_ID[entry.ex];
  const [how, setHow] = useState(isNew); // open the first time you pick it
  const [swap, setSwap] = useState(false);
  const ref = useRef();
  const logged = entry.sets.some((s) => s.done) || entry.duration || entry.distance;
  const canSave = ex.type === 'cardio' ? !!(entry.duration || entry.distance) : entry.sets.some((s) => s.r);
  const save = () => {
    edit((e) => {
      // nothing ticked means you did them all
      if (!e.sets.some((s) => s.done)) e.sets.forEach((s) => { s.done = !!s.r; });
      e.saved = true;
    });
    setHow(false); setSwap(false);
    const card = ref.current;
    setTimeout(() => card?.scrollIntoView?.({ block: 'nearest' }), 60);
  };

  if (entry.saved) {
    return (
      <article className="cart saved" ref={ref}>
        <div className="ridges" />
        <header className="label">
          <Photo key={ex.id} ex={ex} className="thumb" />
          <h3>{ex.name}</h3>
          <button className="x" onClick={onRemove} aria-label={`Remove ${ex.name}`}>×</button>
        </header>
        <div className="summary">
          <div>
            {savedLines(entry, unit).map((t) => <p key={t}><b>{t}</b></p>)}
            {entryKcal(entry, kg) > 0 && <p className="kcal"><Icon n="bolt" s={13} /> ≈ {entryKcal(entry, kg)} kcal</p>}
          </div>
          <button className="mini" onClick={() => edit((e) => { e.saved = false; })} aria-label={`Edit ${ex.name}`}>Edit</button>
        </div>
      </article>
    );
  }
  return (
    <article className="cart" ref={ref}>
      <div className="ridges" />
      <header className="label">
        <Photo key={ex.id} ex={ex} className="thumb" />
        <h3>{ex.name}</h3>
        <button className="x" onClick={onRemove} aria-label={`Remove ${ex.name}`}>×</button>
      </header>
      <div className="cart-body">
        <Photos ex={ex} />
        <button className="mini wide howbtn" aria-expanded={how} onClick={() => setHow(!how)}>How to Do It {how ? '▴' : '▾'}</button>
        {how && <HowTo ex={ex} onCard />}
        <p className="kcal"><Icon n="bolt" s={13} /> {entryKcal(entry, kg)
          ? `≈ ${entryKcal(entry, kg)} kcal burned`
          : ex.type === 'cardio' ? 'Enter minutes to estimate calories' : 'Tick a set to estimate calories'}</p>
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
        <button className="btn b wide savebtn" disabled={!canSave} onClick={save}>✓ Save</button>
        <button className="mini wide swapbtn" aria-expanded={swap} onClick={() => setSwap(!swap)}><Icon n="dpad" s={12} /> Swap Exercise</button>
        {swap && (
          <div className="swaps">
            {logged && <p className="muted small">Swapping clears what you logged on this card.</p>}
            {ex.swaps.map((id) => <button key={id} className="chip" onClick={() => { setSwap(false); onSwap(id); }}>{BY_ID[id].name}</button>)}
          </div>
        )}
      </div>
    </article>
  );
}

export default function Today({ data, update, date, today, goToday, startRest, stopRest, ask }) {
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
  const cancelTimer = () => editDay((d) => { delete d.startedAt; delete d.finishedAt; });
  const deleteWorkout = () => ask(
    `Delete the whole workout for ${pretty(date)}? Its exercises, sets and timer will be erased. Weigh-ins stay.`,
    'Delete workout', () => { stopRest(); update((d) => { delete d.days[date]; }); });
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

      {day.startedAt && <button className="mini wide" onClick={cancelTimer}>✕ Cancel timer (I’m not working out)</button>}

      <button className="btn a add" onClick={() => setPicking(true)}><span>+</span> Add Workout</button>

      {day.entries.length > 0 && (
        <div className="rest-row">
          <span className="label-t">Rest Timer</span>
          {REST_OPTIONS.map((s) => <button key={s} className="pill" onClick={() => { update((d) => { d.rest = s; }); startRest(s); }}>{s}s</button>)}
        </div>
      )}
      {dayKcal(data, date) > 0 && <p className="total"><Icon n="bolt" /> ≈ <b>{dayKcal(data, date)}</b> kcal burned {date === today ? 'today' : 'this day'}</p>}
      {day.entries.map((entry) => (
        <EntryCard key={entry.id + entry.ex} entry={entry} unit={data.unit} kg={bodyKg(data, date)} isNew={usageCounts(data)[entry.ex] === 1}
          edit={(fn) => editDay((d) => { fn(d.entries.find((e) => e.id === entry.id)); })}
          onRemove={() => editDay((d) => { d.entries = d.entries.filter((e) => e.id !== entry.id); })}
          onSwap={(ex) => editDay((d, all) => { d.entries = d.entries.map((e) => (e.id === entry.id ? { ...newEntry(all, ex, date), id: e.id } : e)); })}
          onSetDone={() => date === today && startRest(data.rest)} />
      ))}
      {day.entries.length > 0 && <button className="blow" onClick={deleteWorkout}>Delete Workout</button>}
      {!day.entries.length && <p className="empty">No cartridges loaded yet. Tap <b>+ Add Workout</b>.</p>}

      {picking && <Picker data={data} onClose={() => setPicking(false)}
        onPick={(ex) => {
          const at = day.entries.length;
          editDay((d, all) => { d.entries.push(newEntry(all, ex, date)); d.minutes ||= minutes; });
          setPicking(false);
          // jump to the new card so the how-to is right there
          setTimeout(() => document.querySelectorAll('article.cart')[at]?.scrollIntoView({ block: 'start' }), 60);
        }} />}
    </>
  );
}
