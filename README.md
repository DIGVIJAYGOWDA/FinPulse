# FinPulse

FinPulse is a personal finance dashboard with transaction tracking, spending insights, savings goals, and a REST API.

## Run locally

Create `server/.env` with:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
```

Start the API with `cd server` then `npm run dev`. Start the dashboard in another terminal with `cd client` then `npm run dev`.

No bank, payment, market-data, or other external API is required for the core product. Those integrations can be added later for automatic account syncing.

## API surface

- `GET /api/health` - service health check
- `POST /api/auth/register` - create an account
- `POST /api/auth/login` - receive a seven-day JWT
- `GET /api/transactions` - list the signed-in user's transactions
- `POST /api/transactions` - create an income or expense transaction
- `DELETE /api/transactions/:id` - delete an owned transaction
- `GET /api/analytics/summary` - return balance, income, expenses, and category totals

Protected routes require `Authorization: Bearer <token>`.

## Deploy on Render

The repository includes `render.yaml` for a backend web service and frontend static site. In Render, create a Blueprint from the repository, then provide these values when prompted:

- `MONGO_URI` - your MongoDB connection string
- `JWT_SECRET` - a long random secret
- `CLIENT_URL` - the deployed frontend URL, for example `https://finpulse-client.onrender.com`
- `VITE_API_URL` - the deployed backend API URL plus `/api`, for example `https://finpulse-api.onrender.com/api`

The backend health check is `/api/health`. Do not commit either `.env` file; use Render environment variables for production secrets.

## Current state

The dashboard is usable with local sample data and includes responsive navigation, charts, spending categories, recent transactions, savings progress, and an add-transaction modal. The backend API and MongoDB models are in place for connecting persistent account data.
