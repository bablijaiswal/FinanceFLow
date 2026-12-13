require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
const auth = require('./middleware/auth');
const { notFound, errorHandler } = require('./middleware/error');

// ---- fail early if secrets are missing ----
const missing = ['MONGO_URI', 'JWT_SECRET'].filter((k) => !process.env[k] || !process.env[k].trim());
if (missing.length) {
  console.error(`\nMissing required value(s) in backend/.env: ${missing.join(', ')}\nOpen backend/.env and fill them in.\n`);
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 32) {
  console.error('\nJWT_SECRET in backend/.env is too short. Use at least 32 random characters.\n');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Welcome to FinanceFlow API',
    status: 'running'
  });
});

app.use(helmet());
const allowedOrigins = (process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173').split(',').map((o) => o.trim());
const isLocalhost = (o) => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o);
app.use(cors({
  origin: (origin, cb) => {
    // allow tools without an Origin, listed origins, and (outside production) any localhost port
    if (!origin || allowedOrigins.includes(origin) || (process.env.NODE_ENV !== 'production' && isLocalhost(origin))) return cb(null, true);
    cb(null, false);
  },
}));
app.use(express.json({ limit: '100kb' }));
if (process.env.NODE_ENV !== 'production') app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, max: 50, standardHeaders: true, legacyHeaders: false }), require('./routes/auth'));
app.use('/api/transactions', auth, require('./routes/transactions'));
app.use('/api/budgets', auth, require('./routes/budgets'));
app.use('/api/analytics', auth, require('./routes/analytics'));
app.use('/api/reports', auth, require('./routes/reports'));

app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
connectDB()
  .then(() => app.listen(PORT, () => console.log(`FinanceFlow API running on http://localhost:${PORT}`)))
  .catch(() => process.exit(1));
