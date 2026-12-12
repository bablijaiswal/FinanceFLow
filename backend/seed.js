// Optional: npm run seed  ->  creates demo@financeflow.app / Demo1234 with sample data
require('dotenv').config();
const bcrypt = require('bcryptjs');
const connectDB = require('./config/db');
const User = require('./models/User');
const Transaction = require('./models/Transaction');
const Budget = require('./models/Budget');

(async () => {
  await connectDB();
  await User.deleteOne({ email: 'demo@financeflow.app' });
  const user = await User.create({ name: 'Demo User', email: 'demo@financeflow.app', password: await bcrypt.hash('Demo1234', 10) });
  const now = new Date();
  const tx = [];
  for (let back = 0; back < 6; back++) {
    const y = now.getUTCFullYear(), m = now.getUTCMonth() - back;
    const d = (day) => new Date(Date.UTC(y, m, day));
    tx.push({ type: 'income', amount: 60000, category: 'Salary', description: 'Monthly salary', date: d(1) });
    if (back % 2 === 0) tx.push({ type: 'income', amount: 8000 + back * 500, category: 'Freelance', description: 'Side project', date: d(12) });
    [['Rent & Housing', 15000, 2], ['Groceries', 4200 + back * 150, 6], ['Utilities', 2300, 8], ['Food & Dining', 3100 + back * 200, 11],
     ['Transport', 1800, 14], ['Shopping', 3500 + (back % 3) * 900, 18], ['Entertainment', 1500, 21], ['Subscriptions', 899, 24], ['Health', 1200, 26]]
      .forEach(([category, amount, day]) => tx.push({ type: 'expense', amount, category, description: category, date: d(day) }));
  }
  await Transaction.insertMany(tx.map((t) => ({ ...t, user: user._id })));
  const y = now.getUTCFullYear(), m = now.getUTCMonth() + 1;
  await Budget.insertMany([
    { category: 'Overall', limit: 40000 }, { category: 'Food & Dining', limit: 3000 }, { category: 'Shopping', limit: 5000 },
  ].map((b) => ({ ...b, user: user._id, year: y, month: m })));
  console.log('Seeded. Login: demo@financeflow.app / Demo1234');
  process.exit(0);
})();
