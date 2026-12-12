import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../AuthContext.jsx';
import Icon from './Icon.jsx';

const groups = [
  ['General', [['/dashboard', 'Dashboard', 'grid'], ['/transactions', 'Transactions', 'swap'], ['/budgets', 'Budgets', 'target']]],
  ['Tools', [['/reports', 'Reports', 'chart']]],
  ['Other', [['/profile', 'Profile', 'user']]],
];

const stamp = () => {
  const d = new Date();
  return `${d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}  |  ${d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}`;
};

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [now, setNow] = useState(stamp());
  const [q, setQ] = useState('');
  const [alerts, setAlerts] = useState([]);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const bellRef = useRef(null);

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 8);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  useEffect(() => { const t = setInterval(() => setNow(stamp()), 30000); return () => clearInterval(t); }, []);

  // budget alerts for the bell (refreshes on every page change)
  useEffect(() => {
    api.get('/budgets').then((r) => setAlerts(r.data.budgets.filter((b) => b.status !== 'ok'))).catch(() => {});
    setOpen(false);
  }, [loc.pathname]);

  useEffect(() => {
    const close = (e) => { if (bellRef.current && !bellRef.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);

  const search = (e) => { e.preventDefault(); nav(`/transactions?search=${encodeURIComponent(q.trim())}`); };
  const initials = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="shell">
      <aside className="side">
        <Link to="/" className="brand"><span className="mark" aria-hidden="true">F</span>FinanceFlow</Link>
        {groups.map(([title, items]) => (
          <div className="nav-group" key={title}>
            <div className="nav-title">{title}</div>
            {items.map(([to, label, icon]) => (
              <NavLink key={to} to={to} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                <Icon name={icon} size={19} /><span>{label}</span>
              </NavLink>
            ))}
            {title === 'Other' && (
              <button className="nav-link as-btn" onClick={() => { logout(); nav('/'); }}><Icon name="logout" size={19} /><span>Log out</span></button>
            )}
          </div>
        ))}
        <div className="side-tip">
          <b>Stay on budget</b>
          <p>Set a monthly limit and get alerted before you overspend.</p>
          <Link to="/budgets" className="btn sm">Set a budget</Link>
        </div>
      </aside>

      <div className="content">
        <header className={`topbar${scrolled ? ' scrolled' : ''}`}>
          <div className="greet">
            <h1>Hi, {user.name.split(' ')[0]} <span aria-hidden="true">👋</span></h1>
            <p>Track all your income and expenses</p>
          </div>
          <div className="top-right">
            <div className="chip clock"><Icon name="clock" size={17} />{now}</div>
            <form className="searchbox" onSubmit={search} role="search">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search transactions" aria-label="Search transactions" />
              <button aria-label="Search"><Icon name="search" size={18} /></button>
            </form>
            <div className="bell-wrap" ref={bellRef}>
              <button className="icon-btn" onClick={() => setOpen(!open)} aria-label="Budget alerts">
                <Icon name="bell" size={20} />{alerts.length > 0 && <i className="badge">{alerts.length}</i>}
              </button>
              {open && (
                <div className="pop">
                  <b>Budget alerts</b>
                  {alerts.length === 0 ? <p className="muted">All budgets are on track.</p> : alerts.map((a) => (
                    <Link key={a._id} to="/budgets" className={`pop-item ${a.status}`}>
                      <span>{a.category}</span><span>{a.percent}% used</span>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            <Link to="/profile" className="avatar" title={user.email}>{initials}</Link>
          </div>
        </header>
        <main className="main"><Outlet /></main>
      </div>
    </div>
  );
}
