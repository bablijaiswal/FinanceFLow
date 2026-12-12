const router = require('express').Router();
const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const budgetStatus = require('../utils/budgetStatus');
const { monthRange, daysInMonth, parseYM } = require('../utils/dates');

const oid = (id) => new mongoose.Types.ObjectId(id);
const sumByType = (rows) => ({
  income: rows.find((r) => r._id === 'income')?.total || 0,
  expense: rows.find((r) => r._id === 'expense')?.total || 0,
});

// Dashboard data for one month
router.get('/summary', async (req, res, next) => {
  try {
    const uid = oid(req.userId);
    const { year, month } = parseYM(req.query);
    const { start, end } = monthRange(year, month);
    const inMonth = { user: uid, date: { $gte: start, $lt: end } };

    // 6-month window ending at the selected month
    const trendStart = new Date(Date.UTC(year, month - 6, 1));

    const [totals, byCategory, daily, trendRows, budgets, recent, incomeByCategory, topExpenses] = await Promise.all([
      Transaction.aggregate([{ $match: inMonth }, { $group: { _id: '$type', total: { $sum: '$amount' }, count: { $sum: 1 } } }]),
      Transaction.aggregate([
        { $match: { ...inMonth, type: 'expense' } },
        { $group: { _id: '$category', total: { $sum: '$amount' }, count: { $sum: 1 } } },
        { $sort: { total: -1 } },
      ]),
      Transaction.aggregate([
        { $match: { ...inMonth, type: 'expense' } },
        { $group: { _id: { $dayOfMonth: '$date' }, total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { user: uid, date: { $gte: trendStart, $lt: end } } },
        { $group: { _id: { y: { $year: '$date' }, m: { $month: '$date' }, type: '$type' }, total: { $sum: '$amount' } } },
      ]),
      budgetStatus(req.userId, year, month),
      Transaction.find(inMonth).sort({ date: -1, createdAt: -1 }).limit(6).lean(),
      Transaction.aggregate([
        { $match: { ...inMonth, type: 'income' } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
      ]),
      Transaction.find({ ...inMonth, type: 'expense' }).sort({ amount: -1 }).limit(5).lean(),
    ]);

    const { income, expense } = sumByType(totals);
    const balance = income - expense;

    // spending pace: average per day so far and a projection to month end
    const now = new Date();
    const dim = daysInMonth(year, month);
    const isCurrent = now.getUTCFullYear() === year && now.getUTCMonth() + 1 === month;
    const elapsed = isCurrent ? now.getUTCDate() : start > now ? 1 : dim;
    const avgDaily = expense / elapsed;
    const insights = {
      count: totals.reduce((n, r) => n + r.count, 0),
      avgDaily,
      projected: isCurrent ? avgDaily * dim : expense,
      isCurrent,
    };

    const dailyMap = Object.fromEntries(daily.map((d) => [d._id, d.total]));
    const dailySpending = Array.from({ length: daysInMonth(year, month) }, (_, i) => ({
      day: i + 1, total: dailyMap[i + 1] || 0,
    }));

    const trend = Array.from({ length: 6 }, (_, i) => {
      const d = new Date(Date.UTC(year, month - 6 + i, 1));
      const y = d.getUTCFullYear(), m = d.getUTCMonth() + 1;
      const get = (type) => trendRows.find((r) => r._id.y === y && r._id.m === m && r._id.type === type)?.total || 0;
      return { year: y, month: m, income: get('income'), expense: get('expense') };
    });

    const alerts = budgets
      .filter((b) => b.status !== 'ok')
      .map((b) => ({ category: b.category, status: b.status, percent: b.percent, limit: b.limit, spent: b.spent }));

    res.json({
      year, month,
      totals: { income, expense, balance, savingsRate: income > 0 ? Math.round((balance / income) * 100) : 0 },
      byCategory: byCategory.map((c) => ({ category: c._id, total: c.total, count: c.count })),
      incomeByCategory: incomeByCategory.map((c) => ({ category: c._id, total: c.total })),
      dailySpending, trend, budgets, alerts, recent, topExpenses, insights,
    });
  } catch (e) { next(e); }
});

// 12-month report for one year
router.get('/yearly', async (req, res, next) => {
  try {
    const uid = oid(req.userId);
    const year = parseInt(req.query.year, 10) || new Date().getUTCFullYear();
    const start = new Date(Date.UTC(year, 0, 1));
    const end = new Date(Date.UTC(year + 1, 0, 1));

    const [rows, topCategories] = await Promise.all([
      Transaction.aggregate([
        { $match: { user: uid, date: { $gte: start, $lt: end } } },
        { $group: { _id: { m: { $month: '$date' }, type: '$type' }, total: { $sum: '$amount' } } },
      ]),
      Transaction.aggregate([
        { $match: { user: uid, type: 'expense', date: { $gte: start, $lt: end } } },
        { $group: { _id: '$category', total: { $sum: '$amount' } } },
        { $sort: { total: -1 } },
      ]),
    ]);

    const months = Array.from({ length: 12 }, (_, i) => {
      const get = (type) => rows.find((r) => r._id.m === i + 1 && r._id.type === type)?.total || 0;
      const income = get('income'), expense = get('expense');
      return { month: i + 1, income, expense, savings: income - expense };
    });
    const income = months.reduce((s, m) => s + m.income, 0);
    const expense = months.reduce((s, m) => s + m.expense, 0);

    res.json({
      year, months,
      totals: { income, expense, savings: income - expense, savingsRate: income > 0 ? Math.round(((income - expense) / income) * 100) : 0 },
      topCategories: topCategories.map((c) => ({ category: c._id, total: c.total })),
    });
  } catch (e) { next(e); }
});

module.exports = router;
