const router = require('express').Router();
const { body, query } = require('express-validator');
const Transaction = require('../models/Transaction');
const validate = require('../middleware/validate');
const { CATEGORIES } = require('../utils/constants');

const rules = [
  body('type').isIn(['income', 'expense']).withMessage('Choose income or expense.'),
  body('amount').isFloat({ gt: 0, max: 1e9 }).withMessage('Enter an amount greater than 0.').toFloat(),
  body('category').custom((value, { req }) => {
    if (!CATEGORIES[req.body.type] || !CATEGORIES[req.body.type].includes(value)) throw new Error('Choose a valid category.');
    return true;
  }),
  body('date').isISO8601().withMessage('Enter a valid date.'),
  body('description').optional({ values: 'falsy' }).trim().isLength({ max: 200 }).withMessage('Description is limited to 200 characters.'),
];

const pick = (b) => ({
  type: b.type, amount: b.amount, category: b.category, description: b.description || '', date: new Date(b.date),
});

// List with filters + pagination
router.get(
  '/',
  [query('page').optional().isInt({ min: 1 }), query('limit').optional().isInt({ min: 1, max: 100 })],
  validate,
  async (req, res, next) => {
    try {
      const { type, category, from, to, search } = req.query;
      const page = parseInt(req.query.page, 10) || 1;
      const limit = parseInt(req.query.limit, 10) || 10;
      const filter = { user: req.userId };
      if (['income', 'expense'].includes(type)) filter.type = type;
      if (category) filter.category = category;
      if (from || to) {
        filter.date = {};
        if (from) filter.date.$gte = new Date(from);
        if (to) filter.date.$lte = new Date(to);
      }
      if (search) filter.description = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };

      const [items, total] = await Promise.all([
        Transaction.find(filter).sort({ date: -1, createdAt: -1 }).skip((page - 1) * limit).limit(limit).lean(),
        Transaction.countDocuments(filter),
      ]);
      res.json({ items, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
    } catch (e) { next(e); }
  }
);

router.post('/', rules, validate, async (req, res, next) => {
  try {
    const t = await Transaction.create({ ...pick(req.body), user: req.userId });
    res.status(201).json(t);
  } catch (e) { next(e); }
});

router.put('/:id', rules, validate, async (req, res, next) => {
  try {
    const t = await Transaction.findOneAndUpdate({ _id: req.params.id, user: req.userId }, pick(req.body), {
      new: true, runValidators: true,
    });
    if (!t) return res.status(404).json({ message: 'Transaction not found.' });
    res.json(t);
  } catch (e) { next(e); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const t = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!t) return res.status(404).json({ message: 'Transaction not found.' });
    res.json({ message: 'Transaction deleted.' });
  } catch (e) { next(e); }
});

module.exports = router;
