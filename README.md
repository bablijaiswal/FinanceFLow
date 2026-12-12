# FinanceFlow

A full-stack personal finance app to track income and expenses, set monthly budgets, and view your spending on a dashboard with charts. You can also download statements as PDF or CSV.

## Features

- Secure signup and login (JWT + bcrypt)
- Add, edit and delete income and expense transactions
- Filter transactions by date, category and type
- Monthly budgets with alerts when you near or pass a limit
- Dashboard with charts for income, expenses, savings and category spending
- Monthly and yearly reports, downloadable as PDF or CSV
- Responsive design for desktop and mobile

## Tech Stack

- **Frontend:** React, Vite, Recharts
- **Backend:** Node.js, Express
- **Database:** MongoDB
- **Auth:** JWT, bcrypt

## Getting Started

**Prerequisites:** Node.js 18+ and MongoDB (local or Atlas)

```bash
git clone https://github.com/<your-username>/financeflow.git
cd financeflow
npm run install:all
```

Create `backend/.env`:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

Create `frontend/.env`:

```env
VITE_API_URL=/api
```

Run the app:

```bash
npm run dev
```

The frontend runs on http://localhost:5173 and the backend on http://localhost:5000.

## Project Structure

```
financeflow/
├── backend/    # Express API, models, routes
└── frontend/   # React app
```
