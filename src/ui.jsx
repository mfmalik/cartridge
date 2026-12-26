import React, { useEffect, useState } from 'react';
import { C } from './config.js';

export function Logo() {
  return (
    <div className="logo" role="img" aria-label="Cartridge">
      <svg width="34" height="28" viewBox="0 0 68 56" aria-hidden="true">
        {/* NA SNES cart: stepped shoulders, grip ridges, bevelled corners */}
        <path d="M12 2H56L60 8V14H66V50L62 54H6L2 50V14H8V8Z" fill={C.light} stroke="#e2e3e2" strokeWidth="2" strokeLinejoin="round" />
        <path d="M6 20h8M6 26h8M6 32h8M6 38h8M54 20h8M54 26h8M54 32h8M54 38h8" stroke={C.charcoal} strokeWidth="3" />
        <path d="M18 7h32" stroke={C.slate} strokeWidth="3" />
        <rect x="18" y="13" width="32" height="28" rx="3" fill={C.purple} />
        <rect x="18" y="19" width="32" height="9" fill={C.lavender} />
        <path d="M14 46h40v8H14z" fill={C.slate} />
      </svg>
      <span className="wordmark">CARTRIDGE</span>
    </div>
  );
}

const paths = {
  dpad: 'M9 2h6v7h7v6h-7v7H9v-7H2V9h7z',
  shield: 'M4 3h16v9l-2 4-3 3-3 3-3-3-3-3-2-4z',
  bolt: 'M13 1 4 14h6l-1 9 10-14h-6z',
  cal: 'M3 4h4V2h3v2h4V2h3v2h4v18H3zM6 10v9h12v-9z',
  scale: 'M3 3h18v18H3zM7 7v4h10V7zm4 1h2v3h-2z',
  cart: 'M5 2h14v3h3v17H2V5h3zM7 7v8h10V7z',
  play: 'M6 3l15 9-15 9z',
  gear: 'M10 1h4v3l3 1 2-2 3 3-2 2 1 3h3v4h-3l-1 3 2 2-3 3-2-2-3 1v3h-4v-3l-3-1-2 2-3-3 2-2-1-3H1v-4h3l1-3-2-2 3-3 2 2 3-1zM9 9v6h6V9z',
};
export const Icon = ({ n, s = 16, c = 'currentColor' }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" aria-hidden="true"><path d={paths[n]} fill={c} fillRule="evenodd" /></svg>
);

export function Sheet({ title, onClose, children }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = ''; };
  }, []);
  return (
    <div className="scrim" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head"><h2>{title}</h2><button className="pill" onClick={onClose}>Close</button></div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}

// In-app confirm (native confirm() is blocked inside some preview frames).
export function Confirm({ text, yes, onYes, onClose }) {
  return (
    <div className="scrim center" onClick={onClose}>
      <div className="dialog" role="alertdialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <p>{text}</p>
        <div className="row end">
          <button className="pill" onClick={onClose}>Cancel</button>
          <button className="btn a" onClick={() => { onYes(); onClose(); }}>{yes}</button>
        </div>
      </div>
    </div>
  );
}

// Numeric input that keeps what you type while focused.
export function Num({ value, onChange, label, placeholder, max }) {
  const [draft, setDraft] = useState(null);
  return (
    <input className="num" inputMode="decimal" aria-label={label} placeholder={placeholder}
      value={draft ?? value}
      onFocus={(e) => { setDraft(String(value)); const t = e.target; setTimeout(() => t.select(), 0); }}
      onBlur={() => setDraft(null)}
      onChange={(e) => {
        const s = e.target.value.replace(',', '.');
        if (!/^\d{0,5}(\.\d{0,2})?$/.test(s) || (max && +s > max)) return;
        setDraft(s); onChange(s === '' || s === '.' ? '' : +s);
      }} />
  );
}

export const UnitToggle = ({ unit, set }) => (
  <button className="pill unit" onClick={() => set(unit === 'lbs' ? 'kg' : 'lbs')} aria-label={`Units: ${unit}. Tap to switch`}>
    <b className={unit === 'lbs' ? 'on' : ''}>lbs</b><b className={unit === 'kg' ? 'on' : ''}>kg</b>
  </button>
);

const groupIcon = (ex) => (ex.group === 'strength' ? 'shield' : ex.group === 'cardio' ? 'bolt' : 'dpad');

// Remote photo with the retro icon as fallback (no photo, offline, weak signal).
export function Photo({ ex, src = ex.image, className, alt = '' }) {
  const [state, setState] = useState('loading');
  const [tries, setTries] = useState(0);
  useEffect(() => { // try again when the signal comes back
    const again = () => { setState((s) => (s === 'failed' ? 'loading' : s)); setTries((n) => n + 1); };
    window.addEventListener('online', again);
    return () => window.removeEventListener('online', again);
  }, []);
  return (
    <span className={`photo ${className} ${state}`}>
      {(state !== 'ok' || !src) && <Icon n={groupIcon(ex)} s={24} />}
      {src && state !== 'failed' && <img key={tries} src={src} alt={alt} loading="lazy" decoding="async" crossOrigin="anonymous"
        onLoad={() => setState('ok')} onError={() => setState('failed')} />}
    </span>
  );
}
