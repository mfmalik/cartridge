import React, { useRef, useState } from 'react';
import { APP_VERSION } from './config.js';
import { empty, sanitize, ymd } from './store.js';
import { Sheet, UnitToggle } from './ui.jsx';

// Inside claude.ai previews, file downloads are blocked, so we show Copy there.
const sandboxed = (() => { try { return window.self !== window.top; } catch { return true; } })();

export default function Settings({ data, update, setData, onClose, ask }) {
  const file = useRef();
  const [msg, setMsg] = useState('');
  const [text, setText] = useState('');
  const [paste, setPaste] = useState('');

  const exportJson = async () => {
    const json = JSON.stringify(data, null, 2);
    const name = `cartridge-backup-${ymd()}.json`;
    if (sandboxed) {
      setText(json);
      try { await navigator.clipboard.writeText(json); setMsg('Backup copied. Paste it into a note to keep it.'); }
      catch { setMsg('Select the text below and copy it.'); }
      return;
    }
    const f = new File([json], name, { type: 'application/json' });
    // iPhone home-screen apps handle the share sheet better than downloads
    if (/iPhone|iPad|iPod/.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) {
      try { await navigator.share({ files: [f] }); setMsg('Backup shared.'); } catch { setMsg('Export cancelled.'); }
      return;
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(f); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    setMsg(`Saved ${name}`);
  };

  const importText = (s) => {
    try {
      const next = sanitize(JSON.parse(s));
      const n = Object.values(next.days).filter((d) => d.entries.length).length;
      ask(`Replace everything here with this backup (${n} workout days, ${Object.keys(next.weights).length} weigh-ins)?`, 'Import', () => { setData(next); setPaste(''); setMsg('Backup imported.'); });
    } catch { setMsg('That isn’t a Cartridge backup. Nothing was changed.'); }
  };

  return (
    <Sheet title="Settings" onClose={onClose}>
      <div className="row spread"><span>Default units</span><UnitToggle unit={data.unit} set={(u) => update((d) => { d.unit = u; })} /></div>
      <button className="btn b wide" onClick={exportJson}>Export JSON</button>
      <button className="btn b wide" onClick={() => file.current.click()}>Import JSON</button>
      <input ref={file} type="file" accept=".json,application/json" hidden onChange={async (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) importText(await f.text()); }} />
      {msg && <p className="hint" role="status">{msg}</p>}
      {text && <textarea className="text" rows="5" readOnly value={text} onFocus={(e) => e.target.select()} aria-label="Backup JSON" />}
      <details>
        <summary>Import by pasting text</summary>
        <textarea className="text" rows="4" value={paste} onChange={(e) => setPaste(e.target.value)} aria-label="Paste backup JSON" />
        <button className="mini wide" disabled={!paste.trim()} onClick={() => importText(paste)}>Import pasted text</button>
      </details>
      <p className="muted small">Your logs live only on this device. Export now and then so you never lose them.</p>
      <button className="blow" onClick={() => ask('Blow the cart? This erases every workout and weigh-in on this device. Export first if unsure.', 'Erase everything', () => { setData(empty()); setMsg('Cart blown. Fresh start.'); })}>“Blow the Cart” · Reset Data</button>
      <p className="muted small">Cartridge v{APP_VERSION}</p>
    </Sheet>
  );
}
