import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errMsg } from '../api';
import { useAuth } from '../AuthContext.jsx';
import TransactionModal from '../components/TransactionModal.jsx';
import { EXPENSE_CATS, INCOME_CATS, fmtDate, money } from '../utils';

const ALL_CATS = [...new Set([...EXPENSE_CATS, ...INCOME_CATS])];
const blank = { type: '', category: '', from: '', to: '', search: '' };

export default function Transactions() {
  const { user } = useAuth();
  const [sp] = useSearchParams();
  const [filters, setFilters] = useState({ ...blank, search: sp.get('search') || '' });
  useEffect(() => { setFilters((p) => ({ ...p, search: sp.get('search') || '' })); setPage(1); }, [sp]);
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], total: 0, pages: 1 });
  const [modal, setModal] = useState(null); // null | 'new' | transaction
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    setLoading(true);
    const params = { page, limit: 10, ...Object.fromEntries(Object.entries(filters).filter(([, v]) => v)) };
    api.get('/transactions', { params }).then((r) => { setData(r.data); setError(''); })
      .catch((e) => setError(errMsg(e))).finally(() => setLoading(false));
  }, [filters, page]);

  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const setF = (k, v) => { setFilters((p) => ({ ...p, [k]: v })); setPage(1); };

  const remove = async (t) => {
    if (!window.confirm(`Delete this ${t.type} of ${money(t.amount, user.currency)}?`)) return;
    try { await api.delete(`/transactions/${t._id}`); load(); } catch (e) { setError(errMsg(e)); }
  };

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <>
      <header className="page-head">
        <h2>Transactions</h2>
        <button className="btn" onClick={() => setModal('new')}>Add transaction</button>
      </header>

      <section className="card filters">
        <input placeholder="Search notes" value={filters.search} onChange={(e) => setF('search', e.target.value)} />
        <select value={filters.type} onChange={(e) => setF('type', e.target.value)}>
          <option value="">All types</option><option value="income">Income</option><option value="expense">Expense</option>
        </select>
        <select value={filters.category} onChange={(e) => setF('category', e.target.value)}>
          <option value="">All categories</option>{ALL_CATS.map((c) => <option key={c}>{c}</option>)}
        </select>
        <label className="inline">From<input type="date" value={filters.from} onChange={(e) => setF('from', e.target.value)} /></label>
        <label className="inline">To<input type="date" value={filters.to} onChange={(e) => setF('to', e.target.value)} /></label>
        {hasFilters && <button className="btn ghost sm" onClick={() => { setFilters(blank); setPage(1); }}>Clear filters</button>}
      </section>

      {error && <p className="error">{error}</p>}

      <section className="card table-wrap">
        <table>
          <thead><tr><th>Date</th><th>Category</th><th>Note</th><th>Type</th><th className="num">Amount</th><th /></tr></thead>
          <tbody>
            {data.items.map((t) => (
              <tr key={t._id}>
                <td>{fmtDate(t.date)}</td>
                <td>{t.category}</td>
                <td className="muted">{t.description || '—'}</td>
                <td><span className={`pill ${t.type}`}>{t.type}</span></td>
                <td className={`num ${t.type === 'income' ? 'pos' : 'neg'}`}>{t.type === 'income' ? '+' : '−'}{money(t.amount, user.currency)}</td>
                <td className="actions">
                  <button className="link-btn" onClick={() => setModal(t)}>Edit</button>
                  <button className="link-btn danger" onClick={() => remove(t)}>Delete</button>
                </td>
              </tr>
            ))}
            {!loading && data.items.length === 0 && (
              <tr><td colSpan="6" className="muted center">{hasFilters ? 'No transactions match these filters.' : 'No transactions yet. Add your first one.'}</td></tr>
            )}
          </tbody>
        </table>
        <div className="pager">
          <span className="muted">{data.total} transaction{data.total === 1 ? '' : 's'}</span>
          <div>
            <button className="btn ghost sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
            <span className="pg">Page {page} of {data.pages}</span>
            <button className="btn ghost sm" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Next</button>
          </div>
        </div>
      </section>

      {modal && (
        <TransactionModal item={modal === 'new' ? null : modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); load(); }} />
      )}
    </>
  );
}
