import { useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext.jsx';

export default function Profile() {
  const { user, setUser, logout } = useAuth();
  const [p, setP] = useState({ name: user.name, currency: user.currency });
  const [pw, setPw] = useState({ currentPassword: '', password: '' });
  const [msg, setMsg] = useState({});

  const saveProfile = async (e) => {
    e.preventDefault();
    try { const r = await api.put('/auth/me', p); setUser(r.data.user); setMsg({ profile: 'Profile saved.' }); }
    catch (err) { setMsg({ profileErr: errMsg(err) }); }
  };
  const savePw = async (e) => {
    e.preventDefault();
    try { await api.put('/auth/password', pw); setPw({ currentPassword: '', password: '' }); setMsg({ pw: 'Password updated.' }); }
    catch (err) { setMsg({ pwErr: errMsg(err) }); }
  };

  return (
    <>
      <header className="page-head"><h2>Profile</h2><button className="btn ghost" onClick={logout}>Log out</button></header>
      <div className="grid2">
        <form className="card form" onSubmit={saveProfile}>
          <h3>Your details</h3>
          <label>Name<input value={p.name} onChange={(e) => setP({ ...p, name: e.target.value })} required /></label>
          <label>Email<input value={user.email} disabled /></label>
          <label>Currency
            <select value={p.currency} onChange={(e) => setP({ ...p, currency: e.target.value })}>
              <option value="INR">Indian Rupee (₹)</option><option value="USD">US Dollar ($)</option>
              <option value="EUR">Euro (€)</option><option value="GBP">British Pound (£)</option>
            </select>
          </label>
          {msg.profile && <p className="ok">{msg.profile}</p>}{msg.profileErr && <p className="error">{msg.profileErr}</p>}
          <button className="btn">Save changes</button>
        </form>
        <form className="card form" onSubmit={savePw}>
          <h3>Change password</h3>
          <label>Current password<input type="password" autoComplete="current-password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></label>
          <label>New password<input type="password" autoComplete="new-password" value={pw.password} onChange={(e) => setPw({ ...pw, password: e.target.value })} required /></label>
          <p className="hint">At least 8 characters, with a letter and a number.</p>
          {msg.pw && <p className="ok">{msg.pw}</p>}{msg.pwErr && <p className="error">{msg.pwErr}</p>}
          <button className="btn">Update password</button>
        </form>
      </div>
    </>
  );
}
