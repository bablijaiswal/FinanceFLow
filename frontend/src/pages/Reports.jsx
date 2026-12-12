import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext.jsx';
import { MONTHS, compact, isoDate, money } from '../utils';

export default function Reports() {
  const { user } = useAuth();
  const cur = user.currency;
  const [year, setYear] = useState(new Date().getFullYear());
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [range, setRange] = useState({
    from: isoDate(Date.UTC(new Date().getFullYear(), new Date().getMonth(), 1)),
    to: isoDate(Date.UTC(new Date().getFullYear(), new Date().getMonth() + 1, 0)),
  });
  const [busy, setBusy] = useState('');

  useEffect(() => {
    setData(null);
    api.get('/analytics/yearly', { params: { year } }).then((r) => setData(r.data)).catch((e) => setError(errMsg(e)));
  }, [year]);

  const download = async (format) => {
    setError(''); setBusy(format);
    try {
      const r = await api.get('/reports/export', { params: { format, ...range }, responseType: 'blob' });
      const url = URL.createObjectURL(r.data);
      const a = document.createElement('a');
      a.href = url; a.download = `financeflow_${range.from}_to_${range.to}.${format}`;
      a.click(); URL.revokeObjectURL(url);
    } catch (e) {
      // Errors come back as a blob when responseType is blob, so read the message out of it.
      let msg = errMsg(e);
      try { msg = JSON.parse(await e.response.data.text()).message || msg; } catch { /* keep default */ }
      setError(msg);
    } finally { setBusy(''); }
  };

  const chart = data?.months.map((m) => ({ ...m, label: MONTHS[m.month - 1].slice(0, 3) }));

  return (
    <>
      <header className="page-head">
        <h2>Reports</h2>
        <div className="monthpick">
          <button className="btn ghost sm" onClick={() => setYear(year - 1)} aria-label="Previous year">‹</button>
          <span>{year}</span>
          <button className="btn ghost sm" onClick={() => setYear(year + 1)} aria-label="Next year">›</button>
        </div>
      </header>
      {error && <p className="error">{error}</p>}

      <section className="card">
        <h3>Download statement</h3>
        <div className="filters flat">
          <label className="inline">From<input type="date" value={range.from} onChange={(e) => setRange({ ...range, from: e.target.value })} /></label>
          <label className="inline">To<input type="date" value={range.to} onChange={(e) => setRange({ ...range, to: e.target.value })} /></label>
          <button className="btn" disabled={!!busy || !range.from || !range.to} onClick={() => download('pdf')}>{busy === 'pdf' ? 'Preparing…' : 'Download PDF'}</button>
          <button className="btn ghost" disabled={!!busy || !range.from || !range.to} onClick={() => download('csv')}>{busy === 'csv' ? 'Preparing…' : 'Download CSV'}</button>
        </div>
      </section>

      {!data ? <p className="muted">Loading report…</p> : (
        <>
          <section className="hero compact">
            <div className="hero-stats">
              <div><span>Income in {year}</span><b className="pos">{money(data.totals.income, cur)}</b></div>
              <div><span>Expenses in {year}</span><b className="neg">{money(data.totals.expense, cur)}</b></div>
              <div><span>Net savings</span><b>{money(data.totals.savings, cur)}</b></div>
              <div><span>Savings rate</span><b>{data.totals.savingsRate}%</b></div>
            </div>
          </section>

          <section className="card">
            <h3>Month by month</h3>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={chart} margin={{ left: -10 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E3E8E6" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(v) => compact(v, cur)} tickLine={false} axisLine={false} />
                <Tooltip formatter={(v) => money(v, cur)} />
                <Legend />
                <Bar dataKey="income" name="Income" fill="#1F7A4D" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Expenses" fill="#B3382A" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </section>

          <div className="grid2">
            <section className="card table-wrap">
              <h3>Monthly summary</h3>
              <table>
                <thead><tr><th>Month</th><th className="num">Income</th><th className="num">Expenses</th><th className="num">Savings</th></tr></thead>
                <tbody>
                  {data.months.map((m) => (
                    <tr key={m.month}>
                      <td>{MONTHS[m.month - 1]}</td>
                      <td className="num">{money(m.income, cur)}</td>
                      <td className="num">{money(m.expense, cur)}</td>
                      <td className={`num ${m.savings < 0 ? 'neg' : ''}`}>{money(m.savings, cur)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            <section className="card">
              <h3>Where the money went in {year}</h3>
              {data.topCategories.length === 0 ? <p className="muted">No expenses recorded.</p> : data.topCategories.map((c) => (
                <div key={c.category} className="bar-row">
                  <div className="bar-top"><span>{c.category}</span><span>{money(c.total, cur)}</span></div>
                  <div className="bar"><i className="ok" style={{ width: `${(c.total / data.topCategories[0].total) * 100}%` }} /></div>
                </div>
              ))}
            </section>
          </div>
        </>
      )}
    </>
  );
}
