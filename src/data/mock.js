export const LOT = 'Kigali Heights · Level B1';
export const LOTS = [LOT, 'Kimihurura Mall · Level 2'];

export const USERS = [
  { id: 1, name: 'Jcee', email: 'jcee@parkflow.rw', phone: '+250788000001', password: 'DemoPass24!', role: 'Attendant', title: 'Parking attendant' },
  { id: 2, name: 'Nsengiyumva', email: 'manager@parkflow.rw', phone: '+250788000002', password: 'DemoPass24!', role: 'Manager', title: 'Site manager' },
  { id: 3, name: 'Owner', email: 'owner@parkflow.rw', phone: '+250788000003', password: 'DemoPass24!', role: 'Owner', title: 'Lot owner' },
  { id: 4, name: 'Cashier', email: 'cashier@parkflow.rw', phone: '+250788000004', password: 'DemoPass24!', role: 'Cashier', title: 'Cashier' },
];

export const NAV = {
  Attendant: ['home', 'slots', 'sessions', 'profile'],
  Manager: ['home', 'slots', 'sessions', 'reports', 'profile'],
  Owner: ['home', 'slots', 'sessions', 'reports', 'profile'],
  Cashier: ['sessions', 'reports', 'profile'],
};

const kinds = { A12: 'Truck', A16: 'Truck', A14: 'Motorbike', A15: 'Motorbike' };
const occ = { A01: 'RAB 123 C', A03: 'RAF 682 D', A04: 'RAD 259 F', A07: 'RAE 904 B', A09: 'RAC 312 E', A11: 'RAH 508 C', A13: 'RAA 416 D', A14: 'RAG 417 B' };

export const makeSlots = () =>
  Array.from({ length: 16 }, (_, i) => {
    const id = `A${String(i + 1).padStart(2, '0')}`;
    return { id, kind: kinds[id] || 'Car', status: occ[id] ? 'occupied' : id === 'A08' ? 'reserved' : 'available', plate: occ[id] || null };
  });

const ACTIVE = [
  ['PF-1048', 'RAG 417 B', 'Motorbike', 'A14', 15], ['PF-1047', 'RAF 682 D', 'Car', 'A03', 35],
  ['PF-1046', 'RAB 123 C', 'Car', 'A01', 47], ['PF-1045', 'RAD 259 F', 'Car', 'A04', 54],
  ['PF-1044', 'RAE 904 B', 'Car', 'A07', 71], ['PF-1043', 'RAC 312 E', 'Car', 'A09', 86],
  ['PF-1042', 'RAH 508 C', 'Car', 'A11', 111], ['PF-1041', 'RAA 416 D', 'Car', 'A13', 141],
];
export const makeSessions = () =>
  ACTIVE.map(([id, plate, type, slot, m]) => ({ id, plate, type, slot, phone: '', photo: null, entry: Date.now() - m * 60000, status: 'Active', lot: LOT }));

const HIST = [
  ['PF-1040', 'RBB 210 A', 'Car', 'A05', '2026-06-16T07:10', '2026-06-16T08:40', 0],
  ['PF-1039', 'RAK 330 B', 'Motorbike', 'A15', '2026-06-16T06:45', '2026-06-16T07:50', 0],
  ['PF-1038', 'RAE 740 A', 'Car', 'A06', '2026-06-16T06:20', '2026-06-16T09:18', 0],
  ['PF-1037', 'RCA 118 D', 'Truck', 'A12', '2026-06-15T14:05', '2026-06-15T16:30', 0],
  ['PF-1036', 'RAJ 555 C', 'Car', 'A10', '2026-06-15T11:00', '2026-06-15T12:15', 1],
  ['PF-1035', 'RAF 902 E', 'Car', 'A02', '2026-06-15T09:30', '2026-06-15T11:45', 1],
  ['PF-1034', 'RAH 047 B', 'Motorbike', 'A15', '2026-06-14T16:20', '2026-06-14T18:00', 0],
  ['PF-1033', 'RAD 861 F', 'Car', 'A05', '2026-06-14T10:10', '2026-06-14T13:40', 1],
];
export const makeHistory = () =>
  HIST.map(([id, plate, type, slot, a, b, l]) => ({ id, plate, type, slot, phone: '', photo: null, entry: new Date(a).getTime(), exit: new Date(b).getTime(), status: 'Completed', lot: LOTS[l] }));

export const makeActivity = () => [
  { text: 'Vehicle entered', detail: 'RAG 417 B · A14', kind: 'in', time: Date.now() - 15 * 60000 },
  { text: 'Vehicle exited', detail: 'RAE 740 A · A06', kind: 'out', time: Date.now() - 23 * 60000 },
];
