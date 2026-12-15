import { MapPin, ChevronDown, LogIn, LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { LOT } from '../data/mock.js';
import { slotStats, fmtTime, duration, dateLabel } from '../utils/logic.js';
import { TYPE_ICON } from '../components/Icons.jsx';

const Stat = ({ label, value, tone = '', note }) => (
  <div className={`stat ${tone}`}><b>{String(value).padStart(2, '0')}</b><span>{label}</span>{note && <small className="only-desk">{note}</small>}</div>
);

export default function Home() {
  const { user, slots, sessions, activity, nav, now } = useApp();
  const s = slotStats(slots);
  const a = (s.occupied / s.total) * 100;
  const b = a + (s.reserved / s.total) * 100;
  const pct = (n) => `${Math.round((n / s.total) * 100)}% of capacity`;
  return (
    <>
      <header className="hero">
        <p className="eyebrow light">{dateLabel(now)}</p>
        <h1>Hello, {user.name}</h1>
        <button className="lotpick" type="button"><MapPin size={18} />{LOT}<ChevronDown size={18} /></button>
      </header>
      <div className="content">
        <section>
          <div className="row"><h2>Lot overview</h2><button className="link" onClick={() => nav('slots')}>View slots</button></div>
          <div className="stats">
            <Stat label="Total slots" value={s.total} note="Marked bays" />
            <Stat label="Available" value={s.available} tone="green" note={pct(s.available)} />
            <Stat label="Occupied" value={s.occupied} tone="red" note={pct(s.occupied)} />
            <div className="only-desk"><Stat label="Reserved" value={s.reserved} tone="amber" note={pct(s.reserved)} /></div>
          </div>
        </section>
        <div className="acts">
          <button className="btn primary" onClick={() => nav('entry')}><LogIn size={20} />Vehicle Entry</button>
          <button className="btn" onClick={() => nav('sessions')}><LogOut size={20} />Vehicle Exit</button>
        </div>
        <div className="two">
          <section className="card">
            <div className="row"><h2>Currently parked</h2><button className="link" onClick={() => nav('sessions')}>View all</button></div>
            <div className="list">
              {sessions.slice(0, 3).map((x) => {
                const I = TYPE_ICON[x.type];
                return (
                  <div className="li" key={x.id}>
                    <span className="ic-box"><I size={22} /></span>
                    <div className="grow"><b>{x.plate}</b><small>{x.type} · Slot {x.slot}</small></div>
                    <span className="muted" style={{ fontWeight: 600 }}>{duration(x.entry, now)}</span>
                  </div>
                );
              })}
              {!sessions.length && <p className="muted">No vehicles are parked right now.</p>}
            </div>
          </section>
          <section className="card">
            <h2>Recent activity</h2>
            <div className="list">
              {activity.slice(0, 4).map((x, i) => (
                <div className="li" key={i}>
                  <span className="dot" style={{ background: x.kind === 'in' ? 'var(--green)' : 'var(--blue)' }} />
                  <div className="grow"><b>{x.text}</b><small>{x.detail}</small></div>
                  <span className="muted" style={{ fontWeight: 600 }}>{fmtTime(x.time)}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
        <section className="card only-desk">
          <h2 style={{ marginBottom: 16 }}>Space allocation</h2>
          <div className="row" style={{ justifyContent: 'center', gap: 40 }}>
            <div className="donut" role="img" aria-label={`${s.pct}% occupied`} style={{ background: `conic-gradient(var(--red) 0 ${a}%, #e3a72f ${a}% ${b}%, #1f9d6b ${b}% 100%)` }}><div><span>{s.pct}%<small>occupied</small></span></div></div>
            <div className="list" style={{ minWidth: 180 }}>
              <div className="row"><span><i className="dot" style={{ background: 'var(--red)' }} /> Occupied</span><b>{String(s.occupied).padStart(2, '0')}</b></div>
              <div className="row"><span><i className="dot" style={{ background: '#1f9d6b' }} /> Available</span><b>{String(s.available).padStart(2, '0')}</b></div>
              <div className="row"><span><i className="dot" style={{ background: '#e3a72f' }} /> Reserved</span><b>{String(s.reserved).padStart(2, '0')}</b></div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
