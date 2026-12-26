import React, { useState } from 'react';
import { EXERCISES, GROUPS, BY_ID } from './exercises.js';
import { usageCounts } from './store.js';
import { HowTo } from './Today.jsx';
import { Icon } from './ui.jsx';

export default function Library({ data }) {
  const [open, setOpen] = useState(null);
  const counts = usageCounts(data);
  return (
    <>
      <h1>Library</h1>
      {GROUPS.map((g) => (
        <section key={g.id}>
          <h2><Icon n={g.icon} /> {g.label}</h2>
          {EXERCISES.filter((e) => e.group === g.id).map((e) => (
            <article className="cart slim" key={e.id}>
              <button className="label" aria-expanded={open === e.id} onClick={() => setOpen(open === e.id ? null : e.id)}>
                <h3>{e.name}</h3>{counts[e.id] ? <em className="badge">{counts[e.id]}×</em> : null}<span>{open === e.id ? '▴' : '▾'}</span>
              </button>
              {open === e.id && <div className="cart-body"><HowTo ex={e} /><p className="muted small">Swaps: {e.swaps.map((s) => BY_ID[s].name).join(', ')}</p></div>}
            </article>
          ))}
        </section>
      ))}
    </>
  );
}
