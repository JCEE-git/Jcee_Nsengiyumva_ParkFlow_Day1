import { useState } from 'react';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { USERS } from '../data/mock.js';
import { validateLogin } from '../utils/logic.js';

export default function Login() {
  const { login } = useApp();
  const [f, setF] = useState({ identifier: '', password: '' });
  const [show, setShow] = useState(false);
  const [remember, setRemember] = useState(true);
  const [errs, setErrs] = useState({});
  const [formErr, setFormErr] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setNote('');
    const v = validateLogin(f);
    setErrs(v);
    if (Object.keys(v).length) { setFormErr(''); return; }
    setBusy(true);
    try {
      await login(f, remember);
      setFormErr('');
    } catch (err) {
      setFormErr(err.message || 'Email or password is incorrect. Try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="login">
      <section className="login-hero">
        <div className="brand"><span className="logo">P</span>ParkFlow</div>
        <div>
          <p className="eyebrow light">Attendant workspace</p>
          <h1>Make every<br />space count.</h1>
          <p>Parking operations, in one place.</p>
        </div>
      </section>
      <section className="login-form">
        <form onSubmit={submit} noValidate>
          <h2 style={{ fontSize: 30 }}>Welcome back</h2>
          <p className="muted">Sign in to start your shift.</p>
          {formErr && <div className="alert err" role="alert">{formErr}</div>}
          {note && <div className="alert info" role="status">{note}</div>}
          <label htmlFor="identifier">Email or phone</label>
          <input id="identifier" className={`input${errs.identifier || formErr ? ' bad' : ''}`} value={f.identifier} onChange={set('identifier')} autoComplete="username" placeholder="jcee@parkflow.rw" />
          {errs.identifier && <p className="field-err">{errs.identifier}</p>}
          <label htmlFor="password">Password</label>
          <div className="pw">
            <input id="password" className={`input${errs.password ? ' bad' : ''}`} type={show ? 'text' : 'password'} value={f.password} onChange={set('password')} autoComplete="current-password" />
            <button type="button" className="eye" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)}>{show ? <EyeOff size={20} /> : <Eye size={20} />}</button>
          </div>
          {errs.password && <p className="field-err">{errs.password}</p>}
          <div className="row" style={{ margin: '8px 0 12px' }}>
            <label className="check"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />Remember me</label>
            <button type="button" className="link" onClick={() => setNote('Password reset is not available in this demo. Ask your site manager to reset it.')}>Forgot password?</button>
          </div>
          <button className="btn primary" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Login'}</button>
          <p className="muted" style={{ textAlign: 'center', marginTop: 24, display: 'flex', gap: 8, justifyContent: 'center', alignItems: 'center' }}><ShieldCheck size={18} />Secure access for parking teams</p>
          <details className="demo">
            <summary>Demo accounts (password DemoPass24!)</summary>
            {USERS.map((u) => <div key={u.id}>{u.role}: {u.email}</div>)}
          </details>
        </form>
      </section>
    </div>
  );
}
