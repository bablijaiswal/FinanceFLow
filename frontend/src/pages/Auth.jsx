import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';
import { errMsg } from '../api';
import Icon from '../components/Icon.jsx';

const points = [
  ['wallet', 'Track every income and expense'],
  ['bell', 'Get budget alerts before you overspend'],
  ['chart', 'See clear charts and monthly trends'],
  ['download', 'Download PDF and CSV statements'],
];

export default function Auth({ mode }) {
  const isLogin = mode === 'login';
  const { login, register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError(''); setBusy(true);
    try {
      if (isLogin) await login(f.email, f.password);
      else await register(f.name, f.email, f.password);
      nav('/dashboard');
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <div className="auth">
      <div className="auth-art">
        <Link to="/" className="brand"><span className="mark" aria-hidden="true">F</span>FinanceFlow</Link>
        <h1>Know where every rupee goes.</h1>
        <p>Log income and spending, set monthly budgets, and see the whole month at a glance.</p>
        <ul className="auth-points">
          {points.map(([icon, text]) => <li key={text}><span className="chip-ico"><Icon name={icon} size={18} /></span>{text}</li>)}
        </ul>
      </div>
      <div className="auth-side">
        <form className="auth-card" onSubmit={submit}>
          <h2>{isLogin ? 'Welcome back' : 'Create your account'}</h2>
          <p className="auth-sub">{isLogin ? 'Log in to see your dashboard.' : 'It takes less than a minute.'}</p>
          {!isLogin && <label>Name<input value={f.name} onChange={set('name')} autoComplete="name" required /></label>}
          <label>Email<input type="email" value={f.email} onChange={set('email')} autoComplete="email" required /></label>
          <label>Password
            <input type="password" value={f.password} onChange={set('password')} autoComplete={isLogin ? 'current-password' : 'new-password'} required />
          </label>
          {!isLogin && <p className="hint">At least 8 characters, with a letter and a number.</p>}
          {error && <p className="error">{error}</p>}
          <button className="btn wide" disabled={busy}>{busy ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}</button>
          <p className="switch">
            {isLogin ? <>New here? <Link to="/register">Create an account</Link></> : <>Already have an account? <Link to="/login">Log in</Link></>}
          </p>
          <p className="switch"><Link to="/">← Back to home</Link></p>
        </form>
      </div>
    </div>
  );
}
