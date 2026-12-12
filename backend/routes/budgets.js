const router = require('express').Router();
const { body } = require('express-validator');
const Budget = require('../models/Budget');
const validate = require('../middleware/validate');
const budgetStatus = require('../utils/budgetStatus');
const { parseYM } = require('../utils/dates');
const { CATEGORIES, OVERALL } = require('../utils/constants');

router.get('/', async (req, res, next) => {
  try {
    const { year, month } = parseYM(req.query);
    res.json({ year, month, budgets: await budgetStatus(req.userId, year, month) });
  } catch (e) { next(e); }
});

// Create or update the budget for a category in a month
router.post(
  '/',
  [
    body('year').isInt({ min: 2000, max: 2100 }).withMessage('Choose a valid year.').toInt(),
    body('month').isInt({ min: 1, max: 12 }).withMessage('Choose a valid month.').toInt(),
    body('category').isIn([OVERALL, ...CATEGORIES.expense]).withMessage('Choose a valid category.'),
    body('limit').isFloat({ gt: 0, max: 1e9 }).withMessage('Enter a limit greater than 0.').toFloat(),
  ],
  validate,
  async (req, res, next) => {
    try {
      const { year, month, category, limit } = req.body;
      await Budget.findOneAndUpdate(
        { user: req.userId, year, month, category },
        { limit },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
      );
      res.status(201).json({ budgets: await budgetStatus(req.userId, year, month) });
    } catch (e) { next(e); }
  }
);

router.delete('/:id', async (req, res, next) => {
  try {
    const b = await Budget.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!b) return res.status(404).json({ message: 'Budget not found.' });
    res.json({ message: 'Budget removed.' });
  } catch (e) { next(e); }
});

module.exports = router;
