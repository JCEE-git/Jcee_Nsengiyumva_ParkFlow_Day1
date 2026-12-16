import { useEffect } from 'react';
import { House, LayoutGrid, Clock, User, FileText } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { NAV } from '../data/mock.js';

const META = {
  home: { label: 'Home', desk: 'Overview', Icon: House },
  slots: { label: 'Slots', desk: 'Parking slots', Icon: LayoutGrid },
  sessions: { label: 'Sessions', desk: 'Sessions', Icon: Clock },
  reports: { label: 'Reports', desk: 'Reports', Icon: FileText },
  profile: { label: 'Profile', desk: 'Profile', Icon: User },
};

export default function Shell({ page, children }) {
  const { user, nav, facility } = useApp();
  const items = NAV[user.role];
  const active = page === 'entry' ? 'slots' : page;
  useEffect(() => { document.title = `ParkFlow · ${page === 'entry' ? 'Vehicle entry' : META[page].desk}`; }, [page]);
  return (
    <div className="app">
      <aside className="side">
        <div className="brand"><span className="logo">P</span>ParkFlow</div>
        <div className="lotchip"><b>{facility?.name || 'ParkFlow'}</b><small>{user.role} workspace</small></div>
        <nav aria-label="Main">
          {items.map((k) => {
            const { desk, Icon } = META[k];
            return <button key={k} className={`sideitem${k === active ? ' on' : ''}`} aria-current={k === active ? 'page' : undefined} onClick={() => nav(k)}><Icon size={20} />{desk}</button>;
          })}
        </nav>
        <div className="me"><b>{user.name}</b><small>{user.title}</small></div>
      </aside>
      <main className="main">{children}</main>
      <nav className="tabs" aria-label="Primary">
        {items.map((k) => {
          const { label, Icon } = META[k];
          return <button key={k} className={`tab${k === active ? ' on' : ''}`} aria-current={k === active ? 'page' : undefined} onClick={() => nav(k)}><span className="ic"><Icon size={22} /></span>{label}</button>;
        })}
      </nav>
    </div>
  );
}
