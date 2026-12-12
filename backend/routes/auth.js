const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body } = require('express-validator');
const User = require('../models/User');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, currency: u.currency });
const rounds = () => parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 12;

const passwordRule = body('password')
  .isLength({ min: 8 }).withMessage('Password must be at least 8 characters.')
  .matches(/[A-Za-z]/).withMessage('Password must contain a letter.')
  .matches(/\d/).withMessage('Password must contain a number.');

router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Enter your name (2-60 characters).'),
    body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
    passwordRule,
  ],
  validate,
  async (req, res, next) => {
    try {
      const { name, email, password } = req.body;
      if (await User.findOne({ email })) return res.status(409).json({ message: 'That email is already registered.' });
      const user = await User.create({ name, email, password: await bcrypt.hash(password, rounds()) });
      res.status(201).json({ token: sign(user._id), user: publicUser(user) });
    } catch (e) { next(e); }
  }
);

router.post(
  '/login',
  [body('email').trim().isEmail().withMessage('Enter a valid email address.').normalizeEmail(),
   body('password').notEmpty().withMessage('Enter your password.')],
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findOne({ email: req.body.email }).select('+password');
      const ok = user && (await bcrypt.compare(req.body.password, user.password));
      if (!ok) return res.status(401).json({ message: 'Incorrect email or password.' });
      res.json({ token: sign(user._id), user: publicUser(user) });
    } catch (e) { next(e); }
  }
);

router.get('/me', auth, async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return res.status(401).json({ message: 'Account not found.' });
    res.json({ user: publicUser(user) });
  } catch (e) { next(e); }
});

router.put(
  '/me',
  auth,
  [body('name').trim().isLength({ min: 2, max: 60 }).withMessage('Enter your name (2-60 characters).'),
   body('currency').isIn(['INR', 'USD', 'EUR', 'GBP']).withMessage('Choose a supported currency.')],
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findByIdAndUpdate(
        req.userId, { name: req.body.name, currency: req.body.currency }, { new: true, runValidators: true }
      );
      res.json({ user: publicUser(user) });
    } catch (e) { next(e); }
  }
);

router.put(
  '/password',
  auth,
  [body('currentPassword').notEmpty().withMessage('Enter your current password.'),
   body('password')
     .isLength({ min: 8 }).withMessage('New password must be at least 8 characters.')
     .matches(/[A-Za-z]/).withMessage('New password must contain a letter.')
     .matches(/\d/).withMessage('New password must contain a number.')],
  validate,
  async (req, res, next) => {
    try {
      const user = await User.findById(req.userId).select('+password');
      if (!(await bcrypt.compare(req.body.currentPassword, user.password)))
        return res.status(400).json({ message: 'Current password is incorrect.' });
      user.password = await bcrypt.hash(req.body.password, rounds());
      await user.save();
      res.json({ message: 'Password updated.' });
    } catch (e) { next(e); }
  }
);

module.exports = router;
