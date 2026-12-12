# FinanceFlow

Personal finance and expense management: React + Recharts, Node/Express, MongoDB, JWT + bcrypt.

## 1. Fill in your secrets

Two small env files are already in the project. Open them and add your values.

**`backend/.env`** (required)

| Key | What to put |
|---|---|
| `MONGO_URI` | Your MongoDB connection string. Local: `mongodb://127.0.0.1:27017/financeflow`. Atlas: the `mongodb+srv://...` string from your cluster. |
| `JWT_SECRET` | A long random string (32+ chars). Generate one: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"` |
| `JWT_EXPIRES_IN` | How long a login lasts. Default `7d`. |
| `BCRYPT_SALT_ROUNDS` | Password hashing cost. Default `12`. |
| `FRONTEND_URL` | Where the React app runs. Default `http://localhost:5173`. |
| `PORT` | API port. Default `5000`. |

**`frontend/.env`**: `VITE_API_URL` (default `http://localhost:5000/api`). Change only when you deploy.

The backend refuses to start, with a clear message, if `MONGO_URI` or `JWT_SECRET` is empty.

## 2. Run it

```bash
npm run install:all     # installs root, backend and frontend dependencies
npm run dev             # API on :5000 and web app on :5173
```

Optional demo data (also powers the "Try the demo" button on the landing page):

```bash
npm run seed --prefix backend      # login: demo@financeflow.app / Demo1234
```

## Troubleshooting

**Login says "Cannot reach the backend"**: the API is not running. Run `npm run dev` from the project root and read the `api` lines in the terminal:
- `Missing required value(s) in backend/.env`: fill in `MONGO_URI` and `JWT_SECRET`.
- `Could not connect to MongoDB`: start your local MongoDB, or for Atlas check the password and add your IP under Network Access.
- Visit `http://localhost:5000/api/health`. If it returns `{"status":"ok"}` the backend is fine.

## 3. Production

```bash
npm run build           # builds frontend/dist
npm start               # starts the API
```
Set `NODE_ENV=production`, point `FRONTEND_URL` at your deployed site, and `VITE_API_URL` at your deployed API before building.

## API overview

| Area | Endpoints |
|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET/PUT /api/auth/me`, `PUT /api/auth/password` |
| Transactions | `GET/POST /api/transactions`, `PUT/DELETE /api/transactions/:id` (filters: `type, category, from, to, search, page, limit`) |
| Budgets | `GET/POST /api/budgets?year=&month=`, `DELETE /api/budgets/:id` |
| Analytics | `GET /api/analytics/summary?year=&month=`, `GET /api/analytics/yearly?year=` |
| Reports | `GET /api/reports/export?format=pdf\|csv&from=&to=` |

## Security notes
- Passwords hashed with bcrypt (`bcryptjs`, same algorithm, no native build step).
- Every query is scoped to the logged-in user's id, so users can never see each other's data.
- Input validated with express-validator; helmet, CORS allow-list and auth rate limiting enabled.
- Never commit `.env` files (already in `.gitignore`).
