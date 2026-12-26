import React, { useEffect, useRef, useState } from 'react';
import { useStore, ymd } from './store.js';
import { Confirm, Icon, Logo } from './ui.jsx';
import Today from './Today.jsx';
import Calendar from './Calendar.jsx';
import Weight from './Weight.jsx';
import Library from './Library.jsx';
import Settings from './Settings.jsx';

const TABS = [['today', 'Today', 'play'], ['cal', 'Calendar', 'cal'], ['weight', 'Weight', 'scale'], ['lib', 'Library', 'cart']];
const KEYS = ['X', 'Y', 'B', 'A'];

export default function App() {
  const { data, setData, update, saveFailed } = useStore();
  const [today, setToday] = useState(ymd());
  const [tab, setTab] = useState('today');
  const [editing, setEditing] = useState(null);
  const [settings, setSettings] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [rest, setRest] = useState(null); // { end, left }
  const audio = useRef();
  const date = editing || today;

  useEffect(() => { window.claude?.hot?.snapshot?.(() => ({ data })); }, [data]);
  useEffect(() => { scrollTo(0, 0); }, [tab]);
  useEffect(() => { // roll over at midnight / on resume
    const f = () => setToday(ymd());
    const t = setInterval(f, 30000);
    document.addEventListener('visibilitychange', f);
    return () => { clearInterval(t); document.removeEventListener('visibilitychange', f); };
  }, []);

  const startRest = (s) => {
    try { audio.current ||= new (window.AudioContext || window.webkitAudioContext)(); audio.current.resume(); } catch {}
    setRest({ end: Date.now() + s * 1000, left: s });
  };
  useEffect(() => {
    if (!rest || rest.left <= 0) return;
    const t = setTimeout(() => {
      const left = Math.max(0, Math.ceil((rest.end - Date.now()) / 1000));
      if (!left) {
        navigator.vibrate?.([200, 100, 200]);
        try {
          const c = audio.current, o = c.createOscillator(), g = c.createGain();
          o.type = 'square'; o.frequency.value = 880; g.gain.value = 0.08;
          o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 0.35);
        } catch {}
      }
      setRest({ ...rest, left });
    }, 250);
    return () => clearTimeout(t);
  });

  const day = data.days[today];
  const live = day?.startedAt && !day.finishedAt;
  const done = !live && day?.entries.length > 0;
  const ask = (text, yes, onYes) => setConfirm({ text, yes, onYes });
  const shared = { data, update, today, ask };

  return (
    <div className="app">
      <header className="console">
        <div className="bar">
          <Logo />
          <span className={'led' + (live ? ' live' : done ? ' done' : '')} role="img" aria-label={live ? 'Workout in progress' : done ? 'Workout logged today' : 'No workout yet today'} />
          <button className="gear" onClick={() => setSettings(true)} aria-label="Settings"><Icon n="gear" s={20} /></button>
        </div>
      </header>
      {saveFailed && <p className="warn banner" role="alert">This browser isn’t saving data. Export a backup from Settings.</p>}
      <main>
        {tab === 'today' && <Today {...shared} date={date} goToday={() => setEditing(null)} startRest={startRest} stopRest={() => setRest(null)} />}
        {tab === 'cal' && <Calendar {...shared} openDay={(d) => { setEditing(d === today ? null : d); setTab('today'); }} />}
        {tab === 'weight' && <Weight {...shared} />}
        {tab === 'lib' && <Library data={data} />}
      </main>
      {rest && (
        <div className={'restbar' + (rest.left ? '' : ' go')} role="status">
          <b>{rest.left ? `${Math.floor(rest.left / 60)}:${String(rest.left % 60).padStart(2, '0')}` : 'GO!'}</b>
          <span>{rest.left ? 'resting' : 'next set'}</span>
          {rest.left > 0 && <button className="pill" onClick={() => setRest({ end: rest.end + 15000, left: rest.left + 15 })}>+15s</button>}
          <button className="pill" onClick={() => setRest(null)}>{rest.left ? 'Skip' : 'OK'}</button>
        </div>
      )}
      <nav>
        {TABS.map(([id, label, icon], i) => (
          <button key={id} className={'tab ' + (i < 2 ? 'concave' : 'convex') + (tab === id ? ' on' : '')} aria-current={tab === id ? 'page' : undefined}
            onClick={() => { setTab(id); if (id === 'today' && tab === 'today') setEditing(null); }}>
            <span className="round"><Icon n={icon} s={18} /><small>{KEYS[i]}</small></span>
            <span>{label}</span>
          </button>
        ))}
      </nav>
      {settings && <Settings data={data} update={update} setData={setData} ask={ask} onClose={() => setSettings(false)} />}
      {confirm && <Confirm {...confirm} onClose={() => setConfirm(null)} />}
    </div>
  );
}
