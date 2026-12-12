import { useState } from 'react';
import api, { errMsg } from '../api';
import { EXPENSE_CATS, INCOME_CATS, isoDate, todayISO } from '../utils';

export default function TransactionModal({ item, onClose, onSaved }) {
  const [f, setF] = useState(
    item
      ? { type: item.type, amount: item.amount, category: item.category, description: item.description || '', date: isoDate(item.date) }
      : { type: 'expense', amount: '', category: EXPENSE_CATS[0], description: '', date: todayISO() }
  );
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const cats = f.type === 'income' ? INCOME_CATS : EXPENSE_CATS;
  const set = (k, v) => setF((p) => ({ ...p, [k]: v }));

  const setType = (type) => setF((p) => ({ ...p, type, category: (type === 'income' ? INCOME_CATS : EXPENSE_CATS)[0] }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (!(parseFloat(f.amount) > 0)) return setError('Enter an amount greater than 0.');
    setBusy(true);
    try {
      const body = { ...f, amount: parseFloat(f.amount) };
      if (item) await api.put(`/transactions/${item._id}`, body);
      else await api.post('/transactions', body);
      onSaved();
    } catch (err) { setError(errMsg(err)); } finally { setBusy(false); }
  };

  return (
    <div className="overlay" onClick={onClose}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <h2>{item ? 'Edit transaction' : 'Add transaction'}</h2>
        <div className="seg" role="group" aria-label="Transaction type">
          <button type="button" className={f.type === 'expense' ? 'on expense' : ''} onClick={() => setType('expense')}>Expense</button>
          <button type="button" className={f.type === 'income' ? 'on income' : ''} onClick={() => setType('income')}>Income</button>
        </div>
        <label>Amount<input type="number" step="0.01" min="0" inputMode="decimal" value={f.amount} onChange={(e) => set('amount', e.target.value)} autoFocus required /></label>
        <label>Category
          <select value={f.category} onChange={(e) => set('category', e.target.value)}>{cats.map((c) => <option key={c}>{c}</option>)}</select>
        </label>
        <label>Date<input type="date" value={f.date} onChange={(e) => set('date', e.target.value)} required /></label>
        <label>Note (optional)<input maxLength={200} value={f.description} onChange={(e) => set('description', e.target.value)} placeholder="e.g. Dinner with friends" /></label>
        {error && <p className="error">{error}</p>}
        <div className="row end">
          <button type="button" className="btn ghost" onClick={onClose}>Cancel</button>
          <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save transaction'}</button>
        </div>
      </form>
    </div>
  );
}
