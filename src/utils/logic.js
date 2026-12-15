export const PLATE_RE = /^R[A-Z]{2} \d{3} [A-Z]$/;

export function formatPlate(s = '') {
  const c = s.toUpperCase().replace(/[^A-Z0-9]/g, '');
  const m = c.match(/^(R[A-Z]{2})(\d{3})([A-Z])$/);
  return m ? `${m[1]} ${m[2]} ${m[3]}` : s.toUpperCase().replace(/\s+/g, ' ').trim();
}

export function validateLogin({ identifier = '', password = '' }) {
  const e = {};
  const id = identifier.trim();
  if (!id) e.identifier = 'Enter your email or phone number.';
  else if (!/^\S+@\S+\.\S+$/.test(id) && !/^\+?\d{9,13}$/.test(id.replace(/\s/g, ''))) e.identifier = 'Enter a valid email or phone number.';
  if (!password) e.password = 'Enter your password.';
  else if (password.length < 6) e.password = 'Password must be at least 6 characters.';
  return e;
}

export function authenticate(users, { identifier = '', password = '' }) {
  const id = identifier.trim().toLowerCase().replace(/\s/g, '');
  return users.find((u) => (u.email === id || u.phone === id) && u.password === password) || null;
}

export function validateEntry({ plate, phone, slot }, sessions, slots) {
  const e = {};
  const p = formatPlate(plate || '');
  if (!p) e.plate = 'Plate number is required.';
  else if (!PLATE_RE.test(p)) e.plate = 'Use the Rwandan format, for example RAJ 204 F.';
  else {
    const dup = sessions.find((s) => s.status === 'Active' && formatPlate(s.plate) === p);
    if (dup) e.plate = `${p} is already parked in slot ${dup.slot}.`;
  }
  if (phone && !/^\+?\d{9,13}$/.test(phone.replace(/[\s-]/g, ''))) e.phone = 'Enter a valid phone number, for example +250 788 645 210.';
  const s = slots.find((x) => x.id === slot);
  if (!slot || !s) e.slot = 'Select a parking slot.';
  else if (s.status !== 'available') e.slot = `Slot ${slot} is not available.`;
  return e;
}

export function slotStats(slots) {
  const total = slots.length;
  const count = (st) => slots.filter((s) => s.status === st).length;
  const occupied = count('occupied');
  return { total, available: count('available'), occupied, reserved: count('reserved'), pct: total ? Math.round((occupied / total) * 100) : 0 };
}

export const fmtTime = (ts) => new Date(ts).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
export const fmtDateTime = (ts) => `${new Date(ts).toLocaleDateString('en-CA')} ${fmtTime(ts)}`;
export const dateLabel = (ts) => new Date(ts).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

export function duration(entry, now) {
  const m = Math.max(0, Math.floor((now - entry) / 60000));
  if (m < 1) return 'Just now';
  return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`;
}

export function matchSession(s, q) {
  const n = q.trim().toLowerCase().replace(/\s/g, '');
  return !n || s.plate.toLowerCase().replace(/\s/g, '').includes(n) || s.id.toLowerCase().includes(n);
}

export function filterRecords(records, { from, to, lot, query } = {}) {
  const a = from ? new Date(`${from}T00:00`).getTime() : -Infinity;
  const b = to ? new Date(`${to}T23:59:59.999`).getTime() : Infinity;
  return records.filter((r) => r.entry >= a && r.entry <= b && (!lot || r.lot === lot) && matchSession(r, query || ''));
}

export function toCsv(records) {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = ['Ticket', 'Plate', 'Type', 'Slot', 'Lot', 'Entry', 'Exit', 'Status'];
  const rows = records.map((r) => [r.id, r.plate, r.type, r.slot, r.lot, fmtDateTime(r.entry), r.exit ? fmtDateTime(r.exit) : '', r.status]);
  return [head, ...rows].map((r) => r.map(q).join(',')).join('\r\n');
}
