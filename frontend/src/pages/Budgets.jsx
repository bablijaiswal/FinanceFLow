import { useCallback, useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext.jsx';
import MonthPicker from '../components/MonthPicker.jsx';
import { EXPENSE_CATS, MONTHS, currentYM, money } from '../utils';

export default function Budgets() {
  const { user } = useAuth();
  const cur = user.currency;
  const [ym, setYm] = useState(currentYM());
  const [budgets, setBudgets] = useState([]);
  const [form, setForm] = useState({ category: 'Overall', limit: '' });
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api.get('/budgets', { params: ym }).then((r) => setBudgets(r.data.budgets)).catch((e) => setError(errMsg(e)));
  }, [ym]);
  useEffect(load, [load]);

  const save = async (e) => {
    e.preventDefault(); setError('');
    if (!(parseFloat(form.limit) > 0)) return setError('Enter a limit greater than 0.');
    try {
      const r = await api.post('/budgets', { ...ym, category: form.category, limit: parseFloat(form.limit) });
      setBudgets(r.data.budgets); setForm({ category: 'Overall', limit: '' });
    } catch (err) { setError(errMsg(err)); }
  };

  const remove = async (b) => {
    if (!window.confirm(`Remove the ${b.category} budget?`)) return;
    try { await api.delete(`/budgets/${b._id}`); load(); } catch (err) { setError(errMsg(err)); }
  };

  return (
    <>
      <header className="page-head"><h2>Budgets</h2><MonthPicker value={ym} onChange={setYm} /></header>

      <form className="card filters" onSubmit={save}>
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          <option value="Overall">Overall (all spending)</option>
          {EXPENSE_CATS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input type="number" min="0" step="1" placeholder={`Monthly limit (${cur})`} value={form.limit} onChange={(e) => setForm({ ...form, limit: e.target.value })} />
        <button className="btn">Save budget</button>
        <span className="hint">Saving a category that already has a budget updates its limit.</span>
      </form>
      {error && <p className="error">{error}</p>}

      <section className="card">
        <h3>{MONTHS[ym.month - 1]} {ym.year}</h3>
        {budgets.length === 0 && <p className="muted">No budgets for this month. Set an overall limit or one for a category above.</p>}
        {budgets.map((b) => (
          <div key={b._id} className="bar-row big">
            <div className="bar-top">
              <span><b>{b.category}</b>
                {b.status === 'exceeded' && <span className="tag exceeded">Over budget</span>}
                {b.status === 'warning' && <span className="tag warning">Nearing limit</span>}
              </span>
              <span>{money(b.spent, cur)} of {money(b.limit, cur)} · {b.percent}%</span>
            </div>
            <div className="bar"><i className={b.status} style={{ width: `${Math.min(b.percent, 100)}%` }} /></div>
            <div className="bar-bottom">
              <small className="muted">{b.remaining >= 0 ? `${money(b.remaining, cur)} left` : `${money(-b.remaining, cur)} over`}</small>
              <span>
                <button className="link-btn" onClick={() => setForm({ category: b.category, limit: b.limit })}>Edit</button>
                <button className="link-btn danger" onClick={() => remove(b)}>Remove</button>
              </span>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
