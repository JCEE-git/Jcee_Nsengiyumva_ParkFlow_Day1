import { useRef, useState } from 'react';
import { Camera, Check, X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHead from '../components/PageHead.jsx';
import { TYPE_ICON, VEHICLE_TYPES } from '../components/Icons.jsx';
import { validateEntry, formatPlate, fmtTime, fmtDateTime } from '../utils/logic.js';

export default function VehicleEntry() {
  const { slots, sessions, entrySlot, registerVehicle, nav, notify, lot } = useApp();
  const available = slots.filter((s) => s.status === 'available');
  const [f, setF] = useState(() => ({ plate: '', type: 'Car', phone: '', slot: available.find((s) => s.id === entrySlot)?.id || available[0]?.id || '' }));
  const [photo, setPhoto] = useState(null);
  const [errs, setErrs] = useState({});
  const [ticket, setTicket] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef();

  const pick = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) { setErrs((x) => ({ ...x, photo: 'Choose an image file (JPG or PNG).' })); return; }
    if (photo) URL.revokeObjectURL(photo.url);
    setPhoto({ url: URL.createObjectURL(file), at: Date.now(), file });
    setErrs((x) => ({ ...x, photo: undefined }));
  };
  const removePhoto = () => { if (photo) URL.revokeObjectURL(photo.url); setPhoto(null); };
  const submit = async (e) => {
    e.preventDefault();
    const v = validateEntry(f, sessions, slots);
    setErrs(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      setTicket(await registerVehicle({ ...f, plate: formatPlate(f.plate), photo: photo?.file || null }));
    } catch (err) {
      setErrs({ form: err.message });
    } finally {
      setBusy(false);
    }
  };

  if (ticket) {
    return (
      <>
        <PageHead eyebrow="New parking session" title="Entry ticket" />
        <div className="content">
          <div className="alert ok" role="status">✓ {ticket.plate} registered in slot {ticket.slot}</div>
          <div className="ticket">
            <p className="eyebrow">Ticket reference</p><b className="big">{ticket.id}</b><div className="bars" aria-hidden="true" />
            <div className="kv"><span>Plate</span><b>{ticket.plate}</b></div>
            <div className="kv"><span>Vehicle type</span><b>{ticket.type}</b></div>
            <div className="kv"><span>Slot</span><b>{ticket.slot}</b></div>
            <div className="kv"><span>Entry</span><b>{fmtDateTime(ticket.entry)}</b></div>
            <div className="kv"><span>Location</span><b>{ticket.lot}</b></div>
          </div>
          <div className="sticky">
            <button className="btn primary" onClick={() => { notify(`${ticket.plate} registered in slot ${ticket.slot}`); nav('sessions'); }}>View active sessions</button>
            <button className="btn" onClick={() => nav('slots')}>Register another vehicle</button>
          </div>
        </div>
      </>
    );
  }

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  return (
    <>
      <PageHead eyebrow="New parking session" title="Vehicle entry" onBack={() => nav('slots')} />
      <form className="content" onSubmit={submit} noValidate>
        {errs.form && <div className="alert err" role="alert">{errs.form}</div>}
        <div className="card">
          <h2>Vehicle details</h2>
          <label htmlFor="plate">Plate number *</label>
          <div className="pw">
            <input id="plate" className={`input${errs.plate ? ' bad' : ''}`} value={f.plate} onChange={set('plate')} placeholder="Enter plate number" autoCapitalize="characters" aria-invalid={!!errs.plate} />
            {f.plate && <button type="button" className="eye" aria-label="Clear plate number" onClick={() => setF({ ...f, plate: '' })}><X size={20} /></button>}
          </div>
          <div className="row">{errs.plate ? <p className="field-err">{errs.plate}</p> : <span />}<button type="button" className="link" onClick={() => setF({ ...f, plate: 'RAJ 204 F' })}>Use sample plate</button></div>
          <p className="label">Vehicle type *</p>
          <div className="chips" role="group" aria-label="Vehicle type">
            {VEHICLE_TYPES.map((t) => { const I = TYPE_ICON[t]; return <button type="button" key={t} className={`chip${f.type === t ? ' on' : ''}`} aria-pressed={f.type === t} onClick={() => setF({ ...f, type: t })}><I size={18} />{t}</button>; })}
          </div>
          <label htmlFor="phone">Customer phone (optional)</label>
          <input id="phone" className={`input${errs.phone ? ' bad' : ''}`} type="tel" value={f.phone} onChange={set('phone')} placeholder="+250 788 645 210" />
          {errs.phone && <p className="field-err">{errs.phone}</p>}
        </div>
        <div>
          <label htmlFor="slot" style={{ marginTop: 0 }}>Parking slot *</label>
          <select id="slot" className={`input${errs.slot ? ' bad' : ''}`} value={f.slot} onChange={set('slot')}>
            {!available.length && <option value="">No available slots</option>}
            {available.map((s) => <option key={s.id} value={s.id}>{s.id} · {lot}</option>)}
          </select>
          {errs.slot && <p className="field-err">{errs.slot}</p>}
        </div>
        <div>
          <div className="row"><p className="label" style={{ margin: 0 }}>Entry photo</p>{photo && <button type="button" className="link" onClick={() => fileRef.current.click()}><Camera size={16} /> Retake</button>}</div>
          <input ref={fileRef} type="file" accept="image/*" capture="environment" hidden onChange={pick} />
          {photo ? <img className="photo" src={photo.url} alt="Vehicle entry preview" style={{ marginTop: 8 }} /> : <div className="photo" style={{ marginTop: 8 }}><Camera size={36} /></div>}
          {photo ? <div className="row" style={{ marginTop: 6 }}><span style={{ color: 'var(--green)', fontSize: 14 }}><Check size={14} /> Photo captured · {fmtTime(photo.at)}</span><button type="button" className="link" onClick={removePhoto}>Remove photo</button></div> : <p className="muted" style={{ fontSize: 14, marginTop: 6 }}>Frame the vehicle with its plate visible.</p>}
          {errs.photo && <p className="field-err">{errs.photo}</p>}
        </div>
        <div className="sticky">
          {!photo && <button type="button" className="btn" onClick={() => fileRef.current.click()}><Camera size={20} />Capture or choose photo</button>}
          <button className="btn primary" type="submit" disabled={busy}>{busy ? 'Registering…' : 'Register Vehicle'}</button>
          <button type="button" className="btn" onClick={() => nav('slots')}>Cancel</button>
        </div>
      </form>
    </>
  );
}
