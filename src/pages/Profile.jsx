import { LogOut } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import PageHead from '../components/PageHead.jsx';
import { LOT } from '../data/mock.js';

export default function Profile() {
  const { user, logout } = useApp();
  return (
    <>
      <PageHead eyebrow="Account" title="Profile" />
      <div className="content" style={{ maxWidth: 520 }}>
        <div className="card list" style={{ marginTop: 0 }}>
          <div className="kv"><span>Name</span><b>{user.name}</b></div>
          <div className="kv"><span>Role</span><b>{user.role}</b></div>
          <div className="kv"><span>Title</span><b>{user.title}</b></div>
          <div className="kv"><span>Email</span><b>{user.email}</b></div>
          <div className="kv"><span>Phone</span><b>{user.phone}</b></div>
          <div className="kv"><span>Location</span><b>{LOT}</b></div>
        </div>
        <button className="btn" onClick={logout}><LogOut size={20} />Log out</button>
      </div>
    </>
  );
}
