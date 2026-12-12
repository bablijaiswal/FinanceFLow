import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext.jsx';
import Icon from '../components/Icon.jsx';
import MonthPicker from '../components/MonthPicker.jsx';
import TransactionModal from '../components/TransactionModal.jsx';
import { CHART_COLORS, MONTHS, compact, currentYM, fmtDate, money } from '../utils';

function Change({ now, before, upIsGood }) {
  if (!before) return <span className="chg flat">No data last month</span>;
  const p = Math.round(((now - before) / Math.abs(before)) * 100);
  if (p === 0) return <span className="chg flat">Same as last month</span>;
  const up = p > 0;
  return (
    <span className={`chg ${up === upIsGood ? 'good' : 'bad'}`}>
      <Icon name={up ? 'up' : 'down'} size={14} />{Math.abs(p)}% {up ? 'more' : 'less'} than last month
    </span>
  );
}

function Stat({ tone, icon, label, children, foot }) {
  return (
    <section className={`stat ${tone}`}>
      <div className="stat-head"><span className="chip-ico"><Icon name={icon} size={18} /></span>{label}</div>
      <div className="stat-body">{children}</div>
      <div className="stat-foot">{foot}</div>
    </section>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const cur = user.currency;
  const [ym, setYm] = useState(currentYM());
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [tick, setTick] = useState(0);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setError('');
    api.get('/analytics/summary', { params: ym }).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
  }, [ym, tick]);

  if (error) return <p className="error">{error}</p>;
  if (!data) return <p className="muted">Loading dashboard…</p>;

  const { totals, byCategory, dailySpending, trend, budgets, alerts, recent, insights, incomeByCategory, topExpenses } = data;
  const trendData = trend.map((t) => ({ ...t, label: MONTHS[t.month - 1].slice(0, 3) }));
  const prev = trend[4];
  const prevBalance = prev.income - prev.expense;
  const empty = totals.income === 0 && totals.expense === 0;
  const rate = Math.max(0, Math.min(100, totals.savingsRate));
  const C = 2 * Math.PI * 34;

  return (
    <>
      <header className="page-head">
        <h2>Overview</h2>
        <div className="head-actions">
          <MonthPicker value={ym} onChange={setYm} />
          <button className="btn" onClick={() => setAdding(true)}>+ Add transaction</button>
        </div>
      </header>

      {alerts.length > 0 && (
        <div className="alerts">
          {alerts.map((a) => (
            <div key={a.category} className={`alert ${a.status}`}>
              <strong>{a.category}</strong>{' '}
              {a.status === 'exceeded'
                ? `is over budget: ${money(a.spent, cur)} spent of ${money(a.limit, cur)} (${a.percent}%).`
                : `is at ${a.percent}% of its budget (${money(a.spent, cur)} of ${money(a.limit, cur)}).`}
            </div>
          ))}
        </div>
      )}

      <div className="stats">
        <Stat tone="t-blue" icon="wallet" label="Remaining balance" foot={<Change now={totals.balance} before={prevBalance} upIsGood />}>
          <b className={`big-num ${totals.balance < 0 ? 'neg' : ''}`}>{money(totals.balance, cur)}</b>
        </Stat>
        <Stat tone="t-red" icon="out" label="Monthly expenses" foot={<Change now={totals.expense} before={prev.expense} upIsGood={false} />}>
          <b className="big-num">{money(totals.expense, cur)}</b>
        </Stat>
        <Stat tone="t-violet" icon="inn" label="Monthly income" foot={<Change now={totals.income} before={prev.income} upIsGood />}>
          <b className="big-num">{money(totals.income, cur)}</b>
          <div className="spark">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}><Line type="monotone" dataKey="income" stroke="#7C3AED" strokeWidth={2.2} dot={false} /></LineChart>
            </ResponsiveContainer>
          </div>
        </Stat>
        <Stat tone="t-amber" icon="coins" label="Savings rate" foot={<span className="chg flat">{money(Math.max(totals.balance, 0), cur)} saved this month</span>}>
          <div className="ring-row">
            <svg viewBox="0 0 80 80" width="84" height="84" role="img" aria-label={`Savings rate ${totals.savingsRate}%`}>
              <circle cx="40" cy="40" r="34" fill="none" stroke="#FCE9B2" strokeWidth="9" />
              <circle cx="40" cy="40" r="34" fill="none" stroke="#FFB800" strokeWidth="9" strokeLinecap="round"
                strokeDasharray={`${(rate / 100) * C} ${C}`} transform="rotate(-90 40 40)" />
              <text x="40" y="45" textAnchor="middle" fontSize="16" fontWeight="600" fill="#16182B">{totals.savingsRate}%</text>
            </svg>
            <p className="ring-text">of your income is kept after expenses</p>
          </div>
        </Stat>
      </div>

      <div className="insights">
        <div className="insight"><span className="chip-ico blue"><Icon name="swap" size={18} /></span><div><small>Transactions</small><b>{insights.count}</b><em>recorded this month</em></div></div>
        <div className="insight"><span className="chip-ico amber"><Icon name="calendar" size={18} /></span><div><small>Average per day</small><b>{money(insights.avgDaily, cur)}</b><em>spent so far</em></div></div>
        <div className="insight"><span className="chip-ico violet"><Icon name="chart" size={18} /></span><div><small>{insights.isCurrent ? 'Projected month-end' : 'Total spent'}</small><b>{money(insights.projected, cur)}</b><em>{insights.isCurrent ? 'at your current pace' : 'for the month'}</em></div></div>
        <div className="insight"><span className="chip-ico red"><Icon name="out" size={18} /></span><div><small>Largest expense</small><b>{topExpenses[0] ? money(topExpenses[0].amount, cur) : '—'}</b><em>{topExpenses[0] ? topExpenses[0].category : 'no expenses yet'}</em></div></div>
      </div>

      {empty && (
        <div className="empty">
          <p>Nothing recorded for {MONTHS[ym.month - 1]} {ym.year}.</p>
          <Link className="btn" to="/transactions">Add a transaction</Link>
        </div>
      )}

      <div className="row-2 wide-left">
        <section className="card">
          <div className="card-head"><h3><span className="chip-ico red"><Icon name="out" size={16} /></span>Monthly expenses</h3><span className="muted sm">Last 6 months</span></div>
          <ResponsiveContainer width="100%" height={290}>
            <BarChart data={trendData} margin={{ left: -8, top: 8 }}>
              <XAxis dataKey="label" tickLine={false} axisLine={false} />
              <YAxis tickFormatter={(v) => compact(v, cur)} tickLine={false} axisLine={false} width={50} />
              <Tooltip cursor={false} formatter={(v) => money(v, cur)} />
              <Bar dataKey="expense" name="Expenses" fill="#5B63FF" barSize={42} radius={[22, 22, 22, 22]} background={{ fill: '#ECEDFF', radius: 22 }} />
            </BarChart>
          </ResponsiveContainer>
        </section>

        <section className="card">
          <div className="card-head"><h3><span className="chip-ico green"><Icon name="filter" size={16} /></span>Top categories</h3></div>
          {byCategory.length === 0 ? <p className="muted pad">No expenses this month.</p> : (
            <div className="donut-row">
              <div className="donut">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={byCategory} dataKey="total" nameKey="category" innerRadius="62%" outerRadius="100%" paddingAngle={3} cornerRadius={5} stroke="none">
                      {byCategory.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => money(v, cur)} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="legend">
                {byCategory.slice(0, 6).map((c, i) => (
                  <li key={c.category}><i style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} /><span>{c.category}</span><b>{money(c.total, cur)}</b></li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      <div className="row-2 wide-left">
        <section className="card">
          <div className="card-head"><h3><span className="chip-ico blue"><Icon name="swap" size={16} /></span>Recent transactions</h3><Link to="/transactions" className="sm">View all</Link></div>
          {recent.length === 0 ? <p className="muted">No transactions this month.</p> : (
            <div className="table-wrap">
              <table>
                <thead><tr><th>#</th><th>Amount</th><th>Category</th><th>Note</th><th>Date</th><th>Type</th></tr></thead>
                <tbody>
                  {recent.map((t, i) => (
                    <tr key={t._id}>
                      <td>{i + 1}.</td>
                      <td className={t.type === 'income' ? 'pos' : ''}><b>{t.type === 'income' ? '+' : ''}{money(t.amount, cur)}</b></td>
                      <td>{t.category}</td><td className="muted">{t.description || '—'}</td><td>{fmtDate(t.date)}</td>
                      <td><span className={`pill ${t.type}`}>{t.type}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-head"><h3><span className="chip-ico amber"><Icon name="target" size={16} /></span>Budgets</h3><Link to="/budgets" className="sm">Manage</Link></div>
          {budgets.length === 0 ? <p className="muted">No budgets set for this month.</p> :
            budgets.slice(0, 5).map((b) => (
              <div key={b._id} className="bar-row">
                <div className="bar-top"><span>{b.category}</span><b>{b.percent}%</b></div>
                <div className="bar"><i className={b.status} style={{ width: `${Math.min(b.percent, 100)}%` }} /></div>
                <small className="muted">{money(b.spent, cur)} of {money(b.limit, cur)}</small>
              </div>
            ))}
        </section>
      </div>

      <div className="row-2 wide-left">
        <section className="card">
          <div className="card-head"><h3><span className="chip-ico green"><Icon name="inn" size={16} /></span>Income sources</h3></div>
          {incomeByCategory.length === 0 ? <p className="muted">No income recorded this month.</p> : incomeByCategory.map((c) => (
            <div key={c.category} className="bar-row">
              <div className="bar-top"><span>{c.category}</span><b>{money(c.total, cur)}</b></div>
              <div className="bar"><i className="good" style={{ width: `${(c.total / incomeByCategory[0].total) * 100}%` }} /></div>
            </div>
          ))}
        </section>
        <section className="card">
          <div className="card-head"><h3><span className="chip-ico red"><Icon name="out" size={16} /></span>Biggest expenses</h3></div>
          {topExpenses.length === 0 ? <p className="muted">No expenses recorded this month.</p> : (
            <ul className="list">
              {topExpenses.map((t) => (
                <li key={t._id}><div><b>{t.category}</b><small>{fmtDate(t.date)}{t.description ? ` · ${t.description}` : ''}</small></div><b className="neg">{money(t.amount, cur)}</b></li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-head"><h3><span className="chip-ico violet"><Icon name="chart" size={16} /></span>Daily spending</h3></div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={dailySpending} margin={{ left: -8 }}>
            <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#5B63FF" stopOpacity={0.3} /><stop offset="100%" stopColor="#5B63FF" stopOpacity={0} /></linearGradient></defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E8EAF2" />
            <XAxis dataKey="day" tickLine={false} axisLine={false} />
            <YAxis tickFormatter={(v) => compact(v, cur)} tickLine={false} axisLine={false} width={50} />
            <Tooltip formatter={(v) => money(v, cur)} labelFormatter={(d) => `Day ${d}`} />
            <Area type="monotone" dataKey="total" name="Spent" stroke="#5B63FF" strokeWidth={2.2} fill="url(#g)" />
          </AreaChart>
        </ResponsiveContainer>
      </section>
      {adding && <TransactionModal onClose={() => setAdding(false)} onSaved={() => { setAdding(false); setTick((t) => t + 1); }} />}
    </>
  );
}
