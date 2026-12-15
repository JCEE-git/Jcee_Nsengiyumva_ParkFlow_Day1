import { createContext, useContext, useEffect, useRef, useState, useCallback } from 'react';
import { USERS, LOT, NAV, makeSlots, makeSessions, makeHistory, makeActivity } from '../data/mock.js';

const Ctx = createContext(null);
export const useApp = () => useContext(Ctx);

const loadUser = () => {
  try { return USERS.find((u) => u.id === Number(localStorage.getItem('pf_user'))) || null; } catch { return null; }
};

export function AppProvider({ children }) {
  const [user, setUser] = useState(loadUser);
  const [page, setPage] = useState(() => (loadUser() ? NAV[loadUser().role][0] : 'home'));
  const [slots, setSlots] = useState(makeSlots);
  const [sessions, setSessions] = useState(makeSessions);
  const [history, setHistory] = useState(makeHistory);
  const [activity, setActivity] = useState(makeActivity);
  const [entrySlot, setEntrySlot] = useState('A02');
  const [toast, setToast] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const counter = useRef(1049);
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
  const addActivity = (text, detail, kind) => setActivity((p) => [{ text, detail, kind, time: Date.now() }, ...p].slice(0, 20));

  const login = (u, remember) => {
    setUser(u);
    setPage(NAV[u.role][0]);
    try { if (remember) localStorage.setItem('pf_user', String(u.id)); else localStorage.removeItem('pf_user'); } catch { /* storage unavailable */ }
  };
  const logout = () => {
    setUser(null);
    try { localStorage.removeItem('pf_user'); } catch { /* storage unavailable */ }
  };

  const registerVehicle = ({ plate, type, phone, slot, photo }) => {
    const s = { id: `PF-${counter.current++}`, plate, type, slot, phone, photo, entry: Date.now(), status: 'Active', lot: LOT };
    setSessions((p) => [s, ...p]);
    setSlots((p) => p.map((x) => (x.id === slot ? { ...x, status: 'occupied', plate } : x)));
    setEntrySlot(null);
    addActivity('Vehicle entered', `${plate} · ${slot}`, 'in');
    return s;
  };

  const exitSession = (id) => {
    const s = sessions.find((x) => x.id === id);
    if (!s) return;
    setSessions((p) => p.filter((x) => x.id !== id));
    setHistory((p) => [{ ...s, status: 'Completed', exit: Date.now() }, ...p]);
    setSlots((p) => p.map((x) => (x.id === s.slot ? { ...x, status: 'available', plate: null } : x)));
    addActivity('Vehicle exited', `${s.plate} · ${s.slot}`, 'out');
    notify(`${s.plate} exited from slot ${s.slot}`);
  };

  return (
    <Ctx.Provider value={{ user, page, nav, slots, sessions, history, activity, entrySlot, setEntrySlot, toast, notify, now, login, logout, registerVehicle, exitSession }}>
      {children}
    </Ctx.Provider>
  );
}
