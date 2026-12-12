const mongoose = require('mongoose');
const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const { monthRange } = require('./dates');
const { OVERALL, WARN_AT } = require('./constants');

// Returns each budget for the month with how much has been spent and an alert status.
module.exports = async function budgetStatus(userId, year, month) {
  const uid = new mongoose.Types.ObjectId(userId);
  const { start, end } = monthRange(year, month);

  const [budgets, spentRows] = await Promise.all([
    Budget.find({ user: uid, year, month }).sort({ category: 1 }).lean(),
    Transaction.aggregate([
      { $match: { user: uid, type: 'expense', date: { $gte: start, $lt: end } } },
      { $group: { _id: '$category', total: { $sum: '$amount' } } },
    ]),
  ]);

  const byCat = Object.fromEntries(spentRows.map((r) => [r._id, r.total]));
  const totalSpent = spentRows.reduce((s, r) => s + r.total, 0);

  return budgets
    .map((b) => {
      const spent = b.category === OVERALL ? totalSpent : byCat[b.category] || 0;
      const percent = Math.round((spent / b.limit) * 100);
      const status = percent >= 100 ? 'exceeded' : percent >= WARN_AT ? 'warning' : 'ok';
      return { ...b, spent, remaining: b.limit - spent, percent, status };
    })
    .sort((a, b) => (a.category === OVERALL ? -1 : b.category === OVERALL ? 1 : b.percent - a.percent));
};
