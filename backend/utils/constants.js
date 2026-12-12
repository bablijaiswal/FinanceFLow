const CATEGORIES = {
  expense: [
    'Food & Dining', 'Groceries', 'Rent & Housing', 'Utilities', 'Transport',
    'Health', 'Education', 'Shopping', 'Entertainment', 'Travel', 'Subscriptions', 'Other',
  ],
  income: ['Salary', 'Freelance', 'Business', 'Investments', 'Gift', 'Other'],
};
const OVERALL = 'Overall';
const WARN_AT = 80; // % of budget at which a warning alert is raised

module.exports = { CATEGORIES, OVERALL, WARN_AT };
