import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { NAV } from '../data/mock.js';
import { api, getToken, setToken, clearToken, assetUrl } from '../utils/api.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const ROLES = {
  OWNER: ['Owner', 'Lot owner'],
  MANAGER: ['Manager', 'Site manager'],
  ATTENDANT: ['Attendant', 'Parking attendant'],
  CASHIER: ['Cashier', 'Cashier'],
};
const TYPES = { CAR: 'Car', MOTORBIKE: 'Motorbike', TRUCK: 'Truck' };
const CASH_ROLES = ['CASHIER', 'MANAGER', 'OWNER'];
const lotOf = (name, level) => (name ? `${name}${level ? ` · ${level}` : ''}` : 'Parking lot');

const shapeUser = (u) => {
  const [role, title] = ROLES[u.role] || [u.role, ''];
  return { id: u.id, name: u.name, email: u.email, phone: u.phone || '', role, title, backendRole: u.role, facilities: u.facilities || [] };
};
const shapeSlot = (s) => ({ id: s.code, slotId: s.id, kind: TYPES[String(s.vehicleType || '').toUpperCase()] || 'Car', status: String(s.status || '').toLowerCase(), plate: s.plate || null });
const shapeSession = (s) => ({
  id: s.ticketNo,
  backendId: s.id,
  plate: s.plate,
  type: TYPES[String(s.vehicleType || '').toUpperCase()] || 'Car',
  slot: s.slotCode,
  phone: s.phone || '',
  photo: assetUrl(s.photoPath),
  entry: Date.parse(s.entryTime),
  exit: s.exitTime ? Date.parse(s.exitTime) : null,
  status: s.status === 'COMPLETED' ? 'Completed' : 'Active',
  lot: lotOf(s.facilityName, s.facilityLevel),
  fee: s.feeAmount,
});

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(() => !!getToken());
  const [page, setPage] = useState('home');
  const [facilities, setFacilities] = useState([]);
  const [facilityId, setFacilityId] = useState(null);
  const [slots, setSlots] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [history, setHistory] = useState([]);
  const [activity, setActivity] = useState([]);
  const [entrySlot, setEntrySlot] = useState(null);
  const [toast, setToast] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const timer = useRef();

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  const nav = useCallback((p) => { setPage(p); window.scrollTo(0, 0); }, []);
  const notify = useCallback((m) => {
    setToast(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(''), 4000);
  }, []);
  const addActivity = useCallback((text, detail, kind) => setActivity((p) => [{ text, detail, kind, time: Date.now() }, ...p].slice(0, 20)), []);

  useEffect(() => {
    if (!getToken()) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const me = await api('/auth/me');
        if (cancelled) return;
        const u = shapeUser(me);
        setUser(u);
        setPage(NAV[u.role][0]);
      } catch {
        clearToken();
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!user) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const facs = await api('/facilities');
        if (cancelled) return;
        setFacilities(facs);
        setFacilityId((prev) => (facs.some((f) => f.id === prev) ? prev : facs[0]?.id ?? null));
      } catch (e) {
        if (!cancelled) notify(e.message);
      }
    })();
    return () => { cancelled = true; };
  }, [user, notify]);

  const refresh = useCallback(async () => {
    if (!user || !facilityId) return;
    try {
      const [slotRows, active, done] = await Promise.all([
        api(`/facilities/${facilityId}/slots`),
        api('/sessions?status=ACTIVE&limit=200'),
        api('/sessions?status=COMPLETED&limit=200'),
      ]);
      setSlots(slotRows.map(shapeSlot));
      setSessions(active.map(shapeSession));
      setHistory(done.map(shapeSession));
    } catch (e) {
      notify(e.message);
    }
  }, [user, facilityId, notify]);

  useEffect(() => {
    if (!user || !facilityId) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const [slotRows, active, done] = await Promise.all([
          api(`/facilities/${facilityId}/slots`),
          api('/sessions?status=ACTIVE&limit=200'),
          api('/sessions?status=COMPLETED&limit=200'),
        ]);
        if (cancelled) return;
        setSlots(slotRows.map(shapeSlot));
        setSessions(active.map(shapeSession));
        setHistory(done.map(shapeSession));
      } catch (e) {
        if (!cancelled) notify(e.message);
      }
    })();
    return () => { cancelled = true; };
  }, [user, facilityId, notify]);

  const login = async ({ identifier, password }, remember) => {
    const data = await api('/auth/login', { method: 'POST', body: { identifier: identifier.trim(), password } });
    setToken(data.token, remember);
    const u = shapeUser(data.user);
    setFacilities([]);
    setFacilityId(null);
    setSlots([]);
    setSessions([]);
    setHistory([]);
    setActivity([]);
    setEntrySlot(null);
    setUser(u);
    setPage(NAV[u.role][0]);
  };

  const logout = () => {
    clearToken();
    setUser(null);
    setFacilities([]);
    setFacilityId(null);
    setSlots([]);
    setSessions([]);
    setHistory([]);
    setActivity([]);
    setEntrySlot(null);
  };

  const registerVehicle = async ({ plate, type, phone, slot, photo }) => {
    const slotRow = slots.find((s) => s.id === slot);
    if (!slotRow) throw new Error('Select an available parking slot.');
    const form = new FormData();
    form.append('plate', plate);
    form.append('vehicleType', String(type).toUpperCase());
    if (phone) form.append('phone', phone);
    form.append('slotId', String(slotRow.slotId));
    if (photo) form.append('photo', photo);
    const created = shapeSession(await api('/sessions', { method: 'POST', form }));
    setEntrySlot(null);
    addActivity('Vehicle entered', `${created.plate} · ${created.slot}`, 'in');
    await refresh();
    return created;
  };

  const exitSession = async (id) => {
    const s = sessions.find((x) => x.id === id);
    if (!s) return;
    const { billing } = await api(`/sessions/${s.backendId}/checkout`, { method: 'POST' });
    const method = CASH_ROLES.includes(user.backendRole) ? 'CASH' : 'MOBILE_MONEY';
    const body = { method, amount: billing.amount };
    if (method === 'MOBILE_MONEY') body.payerPhone = s.phone || user.phone || '+250788123456';
    const pay = await api(`/sessions/${s.backendId}/payments`, { method: 'POST', body });
    addActivity('Vehicle exited', `${s.plate} · ${s.slot}`, 'out');
    await refresh();
    if (pay.status === 'SUCCESS') notify(`${s.plate} exited from slot ${s.slot} · ${billing.amount} RWF paid`);
    else if (pay.status === 'PENDING') notify(`${s.plate}: payment is pending. Confirm it to release slot ${s.slot}.`);
    else notify(`${s.plate}: payment failed. Try again with another phone number.`);
  };

  const facility = facilities.find((f) => f.id === facilityId) || null;
  const lot = lotOf(facility?.name, facility?.level);
  const lots = facilities.map((f) => lotOf(f.name, f.level));

  if (checking) return <div className="login" role="status">Loading ParkFlow…</div>;

  return (
    <Ctx.Provider value={{ user, page, nav, slots, sessions, history, activity, entrySlot, setEntrySlot, toast, notify, now, login, logout, registerVehicle, exitSession, facility, lot, lots }}>
      {children}
    </Ctx.Provider>
  );
}
