import { useApp } from './context/AppContext.jsx';
import { NAV } from './data/mock.js';
import Shell from './components/Shell.jsx';
import Login from './pages/Login.jsx';
import Home from './pages/Home.jsx';
import Slots from './pages/Slots.jsx';
import VehicleEntry from './pages/VehicleEntry.jsx';
import Sessions from './pages/Sessions.jsx';
import Reports from './pages/Reports.jsx';
import Profile from './pages/Profile.jsx';

const VIEWS = { home: Home, slots: Slots, entry: VehicleEntry, sessions: Sessions, reports: Reports, profile: Profile };

export default function App() {
  const { user, page } = useApp();
  if (!user) return <Login />;
  const allowed = NAV[user.role];
  const canEnter = user.role !== 'Cashier';
  const p = (page === 'entry' && canEnter) || allowed.includes(page) ? page : allowed[0];
  const View = VIEWS[p];
  return <Shell page={p}><View /></Shell>;
}
