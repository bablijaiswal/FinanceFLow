import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, XAxis } from 'recharts';
import { useAuth } from '../AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import { EXPENSE_CATS, INCOME_CATS } from '../utils';

const bars = [{ m: 'Jul', v: 21 }, { m: 'Aug', v: 27 }, { m: 'Sep', v: 12 }, { m: 'Oct', v: 17 }, { m: 'Nov', v: 26 }, { m: 'Dec', v: 23 }];
const cats = [
  { name: 'Food & Dining', v: 6156, c: '#FFB800' }, { name: 'Rent & Housing', v: 5000, c: '#5B63FF' },
  { name: 'Shopping', v: 4356, c: '#16A34A' }, { name: 'Travel', v: 3670, c: '#A855F7' },
];
const yearly = [
  { m: 'Jul', income: 62, expense: 41 }, { m: 'Aug', income: 60, expense: 46 }, { m: 'Sep', income: 68, expense: 44 },
  { m: 'Oct', income: 60, expense: 52 }, { m: 'Nov', income: 66, expense: 43 }, { m: 'Dec', income: 70, expense: 39 },
];
const recent = [['Groceries', '12 Dec', '₹2,140', false], ['Salary', '01 Dec', '₹60,000', true], ['Netflix', '10 Dec', '₹649', false]];
const budgetMock = [
  ['Overall', 72, 'ok', '₹28,800 of ₹40,000'], ['Food & Dining', 88, 'warning', '₹2,640 of ₹3,000'],
  ['Shopping', 104, 'exceeded', '₹5,200 of ₹5,000'], ['Transport', 45, 'ok', '₹900 of ₹2,000'],
];

const facts = [['6', 'modules in one app'], ['18', 'built-in categories'], ['12', 'months of reports'], ['PDF + CSV', 'statement exports']];

const features = [
  ['wallet', 'blue', 'Income and expense tracking', 'Add, edit and delete transactions with validated amounts, dates and categories.'],
  ['filter', 'violet', 'Smart filtering', 'Find any transaction by date range, category, type or a note keyword.'],
  ['bell', 'amber', 'Budgets with alerts', 'Set an overall or per-category limit. Get a warning at 80% and an alert when you go over.'],
  ['chart', 'green', 'Live analytics dashboard', 'Balance, savings rate, trends, category breakdown and daily spending in charts.'],
  ['calendar', 'red', 'Yearly reports', 'Compare all 12 months side by side and see which categories took the most money.'],
  ['download', 'blue', 'PDF and CSV statements', 'Download a clean statement for any date range to share or open in a spreadsheet.'],
];

const steps = [
  ['Create a private account', 'Sign up in seconds. Your data is tied to your account and nobody else can see it.'],
  ['Log what you earn and spend', 'Record transactions as they happen and sort them into categories.'],
  ['Set budgets, watch the dashboard', 'See where your money goes and get alerted before you overspend.'],
  ['Export when you need it', 'Download PDF or CSV statements for any period.'],
];

const faqs = [
  ['Is my financial data private?', 'Yes. Every account has its own data and nobody else can see it. Passwords are stored securely hashed, never as plain text.'],
  ['Do I need to connect my bank account?', 'No. You add transactions yourself, so nothing is linked to your bank and you stay in full control of what is recorded.'],
  ['How do budget alerts work?', 'Set a monthly limit for all spending or for a single category. You get a warning when you reach 80% of it and an alert once you go over. Alerts show on the dashboard and in the bell icon.'],
  ['Which currencies are supported?', 'Indian Rupee, US Dollar, Euro and British Pound. You can switch any time from your profile.'],
  ['Can I download my data?', 'Yes. Pick any date range and download a PDF statement or a CSV file you can open in Excel or Google Sheets.'],
];

export default function Landing() {
  const { user } = useAuth();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const go = user ? '/dashboard' : '/register';

  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 10);
    f(); window.addEventListener('scroll', f, { passive: true });
    return () => window.removeEventListener('scroll', f);
  }, []);

  const Bullets = ({ items }) => <ul className="show-list">{items.map((t) => <li key={t}><Icon name="check" size={18} />{t}</li>)}</ul>;

  return (
    <div className="land">
      {/* ---------- fixed navbar: blurs as you scroll ---------- */}
      <div className={`l-navwrap${scrolled ? ' scrolled' : ''}`}>
        <header className="l-nav">
          <Link to="/" className="brand"><span className="mark" aria-hidden="true">F</span>FinanceFlow</Link>
          <nav className="l-links" aria-label="Main">
            <a href="#features">Features</a><a href="#showcase">Preview</a><a href="#how">How it works</a><a href="#faq">FAQ</a>
          </nav>
          <div className="l-cta">
            {user ? <Link className="btn" to="/dashboard">Open dashboard</Link> : (
              <><Link className="btn ghost" to="/login">Log in</Link><Link className="btn" to="/register">Get started</Link></>
            )}
            <button className="menu-btn" aria-label={menu ? 'Close menu' : 'Open menu'} aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <Icon name={menu ? 'close' : 'menu'} size={22} />
            </button>
          </div>
          {menu && (
            <div className="l-drawer">
              {[['#features', 'Features'], ['#showcase', 'Preview'], ['#how', 'How it works'], ['#faq', 'FAQ']].map(([h, t]) => <a key={h} href={h} onClick={() => setMenu(false)}>{t}</a>)}
              {!user && <Link to="/login" onClick={() => setMenu(false)}>Log in</Link>}
            </div>
          )}
        </header>
      </div>

      {/* ---------- hero ---------- */}
      <section className="l-band hero">
        <div className="l-box l-hero">
          <div className="l-hero-text">
            <span className="l-pill"><Icon name="lock" size={15} />Your data stays private</span>
            <h1>See where your money goes, before the month ends.</h1>
            <p>FinanceFlow tracks your income and expenses, enforces monthly budgets, and turns your transactions into clear charts and downloadable reports.</p>
            <div className="l-btns">
              <Link className="btn big" to={go}>{user ? 'Open dashboard' : 'Create a free account'}</Link>
              {!user && <Link className="btn ghost big" to="/login">Log in</Link>}
            </div>
            <ul className="l-checks">
              <li><Icon name="check" size={17} />Budget alerts</li><li><Icon name="check" size={17} />Live charts</li><li><Icon name="check" size={17} />PDF and CSV export</li>
            </ul>
          </div>

          <div className="l-preview" aria-label="Preview of the FinanceFlow dashboard">
            <div className="pv-bar"><i /><i /><i /></div>
            <div className="pv-shell">
              <div className="pv-side">
                <span className="mark" aria-hidden="true">F</span>
                {['grid', 'swap', 'target', 'chart', 'user'].map((n, i) => <span key={n} className={`pv-nav${i === 0 ? ' on' : ''}`}><Icon name={n} size={17} /></span>)}
              </div>
              <div className="pv-body">
                <div className="pv-stats">
                  <div className="stat t-blue"><span>Remaining balance</span><b>₹31,240</b></div>
                  <div className="stat t-red"><span>Monthly expenses</span><b>₹38,760</b></div>
                  <div className="stat t-amber"><span>Savings rate</span><b>44%</b></div>
                </div>
                <div className="pv-row">
                  <div className="pv-card">
                    <small>Monthly expenses</small>
                    <div className="pv-chart">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={bars} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
                          <XAxis dataKey="m" tickLine={false} axisLine={false} fontSize={11} />
                          <Bar dataKey="v" fill="#5B63FF" barSize={22} radius={[12, 12, 12, 12]} background={{ fill: '#ECEDFF', radius: 12 }} isAnimationActive={false} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                  <div className="pv-card">
                    <small>Top categories</small>
                    <div className="pv-donut">
                      <div className="pv-ring">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart><Pie data={cats} dataKey="v" innerRadius="60%" outerRadius="100%" paddingAngle={3} cornerRadius={4} stroke="none" isAnimationActive={false}>
                            {cats.map((c) => <Cell key={c.name} fill={c.c} />)}
                          </Pie></PieChart>
                        </ResponsiveContainer>
                      </div>
                      <ul className="legend">{cats.map((c) => <li key={c.name}><i style={{ background: c.c }} /><span>{c.name}</span></li>)}</ul>
                    </div>
                  </div>
                </div>
                <div className="pv-card">
                  <small>Recent transactions</small>
                  <ul className="pv-list">{recent.map(([n, d, a, inc]) => <li key={n}><span>{n}<em>{d}</em></span><b className={inc ? 'pos' : ''}>{inc ? '+' : ''}{a}</b></li>)}</ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- quick facts ---------- */}
      <section className="l-band tight">
        <div className="l-box l-facts">
          {facts.map(([n, t]) => <div key={t}><b>{n}</b><span>{t}</span></div>)}
        </div>
      </section>

      {/* ---------- features ---------- */}
      <section className="l-band" id="features">
        <div className="l-box">
          <h2 className="l-h2">Everything you need to manage your money</h2>
          <p className="l-sub">Six modules that cover the full cycle, from recording a purchase to exporting a statement.</p>
          <div className="l-grid">
            {features.map(([icon, tone, t, d]) => (
              <div className="l-feat" key={t}><span className={`chip-ico lg ${tone}`}><Icon name={icon} size={22} /></span><h3>{t}</h3><p>{d}</p></div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- showcase ---------- */}
      <section className="l-band soft" id="showcase">
        <div className="l-box">
          <h2 className="l-h2">A closer look</h2>
          <p className="l-sub">The parts of FinanceFlow you will use every day.</p>

          <div className="show">
            <div className="show-text">
              <span className="chip-ico lg amber"><Icon name="bell" size={22} /></span>
              <h3>Budgets that warn you early</h3>
              <p>Set a monthly limit for everything you spend, or for a single category, and watch the progress fill up.</p>
              <Bullets items={['One overall budget plus any category budgets', 'Warning at 80%, alert when you go over', 'Alerts on the dashboard and the bell icon']} />
            </div>
            <div className="show-card">
              {budgetMock.map(([n, p, st, t]) => (
                <div className="bar-row" key={n}>
                  <div className="bar-top"><span><b>{n}</b>{st === 'warning' && <span className="tag warning">Nearing limit</span>}{st === 'exceeded' && <span className="tag exceeded">Over budget</span>}</span><span>{p}%</span></div>
                  <div className="bar"><i className={st} style={{ width: `${Math.min(p, 100)}%` }} /></div>
                  <small className="muted">{t}</small>
                </div>
              ))}
            </div>
          </div>

          <div className="show rev">
            <div className="show-text">
              <span className="chip-ico lg green"><Icon name="chart" size={22} /></span>
              <h3>See exactly where your money goes</h3>
              <p>Every expense lands in a category, so the biggest drains on your income are obvious at a glance.</p>
              <Bullets items={['Spending by category with amounts', 'Comparison with last month', 'Daily spending chart and month-end projection']} />
            </div>
            <div className="show-card">
              <div className="pv-donut big">
                <div className="pv-ring big">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart><Pie data={cats} dataKey="v" innerRadius="60%" outerRadius="100%" paddingAngle={3} cornerRadius={5} stroke="none" isAnimationActive={false}>
                      {cats.map((c) => <Cell key={c.name} fill={c.c} />)}
                    </Pie></PieChart>
                  </ResponsiveContainer>
                </div>
                <ul className="legend">{cats.map((c) => <li key={c.name}><i style={{ background: c.c }} /><span>{c.name}</span><b>₹{c.v.toLocaleString('en-IN')}</b></li>)}</ul>
              </div>
            </div>
          </div>

          <div className="show">
            <div className="show-text">
              <span className="chip-ico lg red"><Icon name="calendar" size={22} /></span>
              <h3>Reports you can take anywhere</h3>
              <p>Review the whole year, then export exactly the period you need.</p>
              <Bullets items={['Income vs expenses for all 12 months', 'Top spending categories of the year', 'PDF and CSV downloads for any date range']} />
            </div>
            <div className="show-card">
              <div className="pv-chart tall">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={yearly} margin={{ top: 4, right: 0, left: 0, bottom: 0 }}>
                    <XAxis dataKey="m" tickLine={false} axisLine={false} fontSize={12} />
                    <Bar dataKey="income" fill="#12A150" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                    <Bar dataKey="expense" fill="#E5484D" radius={[6, 6, 0, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="l-btns"><span className="btn sm">Download PDF</span><span className="btn ghost sm">Download CSV</span></div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- how it works ---------- */}
      <section className="l-band" id="how">
        <div className="l-box">
          <h2 className="l-h2">How it works</h2>
          <ol className="l-steps">{steps.map(([t, d]) => <li key={t}><h3>{t}</h3><p>{d}</p></li>)}</ol>
        </div>
      </section>

      {/* ---------- categories ---------- */}
      <section className="l-band soft">
        <div className="l-box">
          <h2 className="l-h2">Categories built in</h2>
          <p className="l-sub">Start tracking straight away. No setup needed.</p>
          <div className="l-cats">
            <div><h3>Expenses</h3><div className="chips">{EXPENSE_CATS.map((c) => <span key={c}>{c}</span>)}</div></div>
            <div><h3>Income</h3><div className="chips green">{INCOME_CATS.map((c) => <span key={c}>{c}</span>)}</div></div>
          </div>
        </div>
      </section>

      {/* ---------- faq ---------- */}
      <section className="l-band" id="faq">
        <div className="l-box l-faq">
          <div><h2 className="l-h2">Questions, answered</h2><p className="l-sub">The basics about privacy, budgets and exports.</p></div>
          <div className="faq-list">
            {faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}
          </div>
        </div>
      </section>

      {/* ---------- call to action ---------- */}
      <section className="l-band tight">
        <div className="l-box l-final">
          <h2>Ready to take control of your money?</h2>
          <p>Create an account and add your first transaction in under a minute.</p>
          <div className="l-btns center">
            <Link className="btn big light" to={go}>{user ? 'Open dashboard' : 'Create a free account'}</Link>
            {!user && <Link className="btn big outline" to="/login">Log in</Link>}
          </div>
        </div>
      </section>

      <footer className="l-band foot">
        <div className="l-box l-foot">
          <div className="foot-brand"><Link to="/" className="brand"><span className="mark" aria-hidden="true">F</span>FinanceFlow</Link><p>Personal finance and expense management.</p></div>
          <div className="foot-col"><b>Product</b><a href="#features">Features</a><a href="#showcase">Preview</a><a href="#how">How it works</a><a href="#faq">FAQ</a></div>
          <div className="foot-col"><b>Account</b>{user ? <Link to="/dashboard">Dashboard</Link> : <><Link to="/login">Log in</Link><Link to="/register">Create account</Link></>}</div>
          <div className="foot-copy">© {new Date().getFullYear()} FinanceFlow</div>
        </div>
      </footer>
    </div>
  );
}
