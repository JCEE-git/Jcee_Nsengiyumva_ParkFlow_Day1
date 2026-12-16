import { useState } from 'react';
import { Search, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHead from '../components/PageHead.jsx';
import { TYPE_ICON } from '../components/Icons.jsx';
import { matchSession, duration, fmtTime } from '../utils/logic.js';

export default function Sessions() {
  const { sessions, now, toast, nav, exitSession, notify } = useApp();
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(null);
  const list = sessions.filter((s) => matchSession(s, q));
  const exit = async (id) => {
    setBusy(id);
    try { await exitSession(id); } catch (err) { notify(err.message); } finally { setBusy(null); }
  };
  return (
    <>
      <PageHead eyebrow="Currently parked" title="Active sessions" onBack={() => nav('home')} />
      <div className="content">
        {toast && <div className="alert ok" role="status" style={{ margin: 0 }}>✓ {toast}</div>}
        <div className="pw">
          <Search size={20} style={{ position: 'absolute', left: 14, top: 14, color: 'var(--muted)' }} />
          <input className="input" style={{ paddingLeft: 44 }} type="search" aria-label="Search by plate or ticket" placeholder="Search by plate or ticket" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="row"><h2 style={{ fontSize: 17 }}>{sessions.length} currently parked</h2><span className="muted" style={{ fontWeight: 600 }}>Newest first</span></div>
        {list.length ? (
          <div className="sessgrid" style={{ display: 'grid', gap: 14 }}>
            {list.map((s) => {
              const I = TYPE_ICON[s.type];
              const d = duration(s.entry, now);
              return (
                <article className="card sess" key={s.id}>
                  {s.photo ? <img className="thumb" src={s.photo} alt={`${s.plate} entry`} /> : <div className="thumb"><I size={28} /></div>}
                  <div className="grow">
                    <div className="row"><small>{s.id}</small><span className={`pill${d === 'Just now' ? ' new' : ''}`}>{d}</span></div>
                    <b className="plate">{s.plate}</b>
                    <small>{s.type} · Slot {s.slot}</small><br />
                    <small><Clock size={13} /> Entry {fmtTime(s.entry)} · <span className="status">Active</span></small>
                    <div><button className="mini" disabled={busy === s.id} onClick={() => exit(s.id)}>{busy === s.id ? 'Recording…' : 'Record exit'}</button></div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : <div className="card empty"><b>{sessions.length ? 'No sessions match your search' : 'No vehicles are parked'}</b>{sessions.length ? 'Check the plate or ticket number and try again.' : 'Register a vehicle entry and it will appear here.'}</div>}
      </div>
    </>
  );
}
