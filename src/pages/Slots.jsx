import { useState } from 'react';
import { Check, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHead from '../components/PageHead.jsx';
import { TYPE_ICON } from '../components/Icons.jsx';

const STATUS = [['all', 'All slots', null], ['available', 'Available', '#1f9d6b'], ['occupied', 'Occupied', 'var(--red)']];

export default function Slots() {
  const { slots, entrySlot, setEntrySlot, nav, user, facility } = useApp();
  const [type, setType] = useState('All');
  const [status, setStatus] = useState('all');
  const shown = slots.filter((s) => (type === 'All' || s.kind === type) && (status === 'all' || s.status === status));
  const sel = slots.find((s) => s.id === entrySlot && s.status === 'available');
  const canEnter = user.role !== 'Cashier';
  return (
    <>
      <PageHead eyebrow="Live parking map" title="Parking slots" onBack={() => nav('home')} />
      <div className="content">
        <div className="card row"><div className="row" style={{ justifyContent: 'flex-start' }}><MapPin color="var(--blue)" /><div><b>{facility?.name || 'Parking lot'}</b><p className="muted">{facility?.level || ''} · {slots.length} marked bays</p></div></div><span className="pill new">● Live</span></div>
        <div className="chips" role="group" aria-label="Filter by vehicle type">
          {['All', 'Car', 'Motorbike', 'Truck'].map((t) => {
            const I = TYPE_ICON[t];
            return <button key={t} className={`chip${type === t ? ' on' : ''}`} aria-pressed={type === t} onClick={() => setType(t)}>{I && <I size={18} />}{t}</button>;
          })}
        </div>
        <div className="chips" role="group" aria-label="Filter by status">
          {STATUS.map(([k, label, c]) => <button key={k} className={`chip${status === k ? ' on' : ''}`} aria-pressed={status === k} onClick={() => setStatus(k)}>{c && <i className="dot" style={{ background: c }} />}{label}</button>)}
          <span className="muted" style={{ alignSelf: 'center', fontSize: 13 }}><i className="dot" style={{ background: '#e3a72f' }} /> Reserved</span>
        </div>
        {shown.length ? (
          <div className="slots">
            {shown.map((s) => {
              const isSel = sel?.id === s.id;
              const cls = isSel ? 'sel' : s.status;
              return (
                <button key={s.id} className={`slot ${cls}`} disabled={s.status !== 'available'} aria-pressed={isSel} aria-label={`Slot ${s.id}, ${s.status}`} onClick={() => setEntrySlot(s.id)}>
                  {s.id}<small>{isSel ? 'Selected' : s.status === 'occupied' ? s.plate : s.status === 'reserved' ? 'Reserved' : 'Available'}</small>
                </button>
              );
            })}
          </div>
        ) : <div className="card empty"><b>No slots match these filters</b>Try a different vehicle type or status.</div>}
        <div className="card li"><span className="ic-box"><Check size={20} /></span><div><b>{sel ? `Slot ${sel.id} selected` : 'No slot selected'}</b><p className="muted">{sel ? 'Available · Ready for vehicle entry' : 'Tap an available slot to continue. Occupied and reserved slots cannot be selected.'}</p></div></div>
        {canEnter && <div className="sticky"><button className="btn primary" disabled={!sel} onClick={() => nav('entry')}>Continue to Vehicle Entry</button></div>}
      </div>
    </>
  );
}
