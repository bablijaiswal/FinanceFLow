export const EXPENSE_CATS = ['Food & Dining', 'Groceries', 'Rent & Housing', 'Utilities', 'Transport', 'Health', 'Education', 'Shopping', 'Entertainment', 'Travel', 'Subscriptions', 'Other'];
export const INCOME_CATS = ['Salary', 'Freelance', 'Business', 'Investments', 'Gift', 'Other'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const CHART_COLORS = ['#5B63FF', '#FFB800', '#16A34A', '#A855F7', '#FF7A45', '#22D3EE', '#E5484D', '#0EA5E9', '#84CC16', '#EC4899', '#64748B', '#14B8A6'];

export const money = (n, cur = 'INR', opts = {}) =>
  new Intl.NumberFormat(cur === 'INR' ? 'en-IN' : 'en-US', { style: 'currency', currency: cur, maximumFractionDigits: 2, ...opts }).format(n || 0);

export const compact = (n, cur = 'INR') =>
  new Intl.NumberFormat(cur === 'INR' ? 'en-IN' : 'en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(n || 0);

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });

export const isoDate = (d) => new Date(d).toISOString().slice(0, 10);
export const todayISO = () => {
  const d = new Date();
  return new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())).toISOString().slice(0, 10);
};
export const currentYM = () => { const d = new Date(); return { year: d.getFullYear(), month: d.getMonth() + 1 }; };
