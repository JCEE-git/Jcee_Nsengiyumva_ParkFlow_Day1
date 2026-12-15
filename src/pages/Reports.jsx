import { useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHead from '../components/PageHead.jsx';
import { LOTS } from '../data/mock.js';
import { filterRecords, slotStats, toCsv, fmtDateTime } from '../utils/logic.js';

export default function Reports() {
  const { sessions, history, slots, nav } = useApp();
  const [f, setF] = useState({ from: '', to: '', lot: '', query: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const rows = useMemo(() => filterRecords([...sessions, ...history].sort((a, b) => b.entry - a.entry), f), [sessions, history, f]);
  const s = slotStats(slots);
  const exportCsv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'parkflow-report.csv' });
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
  };
  const cards = [['Total sessions', rows.length], ['Active sessions', rows.filter((r) => r.status === 'Active').length], ['Available spaces', s.available], ['Occupied spaces', s.occupied], ['Occupancy', `${s.pct}%`]];
  return (
    <>
      <PageHead eyebrow="Operations" title="Reports" onBack={() => nav('home')} />
      <div className="content">
        <div className="card filters">
          <div><label htmlFor="from">From</label><input id="from" className="input" type="date" value={f.from} onChange={set('from')} /></div>
          <div><label htmlFor="to">To</label><input id="to" className="input" type="date" value={f.to} onChange={set('to')} /></div>
          <div className="wide"><label htmlFor="lot">Parking lot</label><select id="lot" className="input" value={f.lot} onChange={set('lot')}><option value="">All parking lots</option>{LOTS.map((l) => <option key={l}>{l}</option>)}</select></div>
          <div className="wide"><label htmlFor="rq">Search</label><input id="rq" className="input" type="search" placeholder="Plate or ticket" value={f.query} onChange={set('query')} /></div>
        </div>
        <div className="stats" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', marginTop: 0 }}>
          {cards.map(([l, v]) => <div className="stat" key={l}><b>{v}</b><span>{l}</span></div>)}
        </div>
        <div className="row"><h2 style={{ fontSize: 17 }}>{rows.length} records</h2><button className="btn primary" style={{ width: 'auto' }} disabled={!rows.length} onClick={exportCsv}><Download size={18} />Export CSV</button></div>
        {rows.length ? (
          <div className="card tablewrap" style={{ padding: 0 }}>
            <table>
              <thead><tr>{['Ticket', 'Plate', 'Type', 'Slot', 'Lot', 'Entry', 'Exit', 'Status'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
              <tbody>{rows.map((r) => <tr key={r.id}><td>{r.id}</td><td><b>{r.plate}</b></td><td>{r.type}</td><td>{r.slot}</td><td>{r.lot}</td><td>{fmtDateTime(r.entry)}</td><td>{r.exit ? fmtDateTime(r.exit) : '-'}</td><td><span className={`status${r.status === 'Completed' ? ' done' : ''}`}>{r.status}</span></td></tr>)}</tbody>
            </table>
          </div>
        ) : <div className="card empty"><b>No records match these filters</b>Widen the date range or clear the search.</div>}
      </div>
    </>
  );
}
