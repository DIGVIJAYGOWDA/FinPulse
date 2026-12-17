# FinPulse

FinPulse is a full-stack MERN personal finance management dashboard with transaction tracking, category budgets, savings goals, and MongoDB-aggregated financial analytics.

## Run locally

Create `server/.env` (see `server/.env.example`):

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
CLIENT_URL=http://localhost:5173
```

Create `client/.env` (optional, defaults to `http://localhost:5000/api`):

```env
VITE_API_URL=http://localhost:5000/api
```

Start the API with `cd server` then `npm run dev`. Start the dashboard in another terminal with `cd client` then `npm run dev`.

## API surface

- `GET /api/health` - service health check
- `POST /api/auth/register` - create an account and receive a 7-day JWT
- `POST /api/auth/login` - sign in and receive a JWT
- `POST /api/auth/logout` - sign out confirmation
- `GET /api/auth/me` - fetch authenticated user profile
- `PUT /api/auth/profile` - update profile, display currency, custom categories, and preferences
- `PUT /api/auth/password` - change account password
- `GET /api/transactions` - list transactions with `type`, `category`, `search`, `startDate`, `endDate`, `sort`, `page`, and `limit`
- `POST /api/transactions` - create an income or expense transaction
- `GET /api/transactions/:id` - fetch a single owned transaction
- `PUT /api/transactions/:id` - update an owned transaction
- `DELETE /api/transactions/:id` - delete an owned transaction
- `GET /api/analytics/summary` - aggregated totals, period comparisons, cash flow breakdown, and goal stats
- `GET /api/analytics/trends` - monthly or weekly income vs. expense time series
- `GET /api/analytics/categories` - category-wise spending and income distribution
- `GET /api/budgets` - list budgets with live spending utilization from transactions
- `POST /api/budgets` - create a category budget
- `PUT /api/budgets/:id` - update a budget
- `DELETE /api/budgets/:id` - delete a budget
- `GET /api/goals` - list savings goals and overall progress
- `POST /api/goals` - create a savings goal
- `PUT /api/goals/:id` - update a savings goal
- `PATCH /api/goals/:id/contribute` - add savings progress to a goal
- `DELETE /api/goals/:id` - delete a savings goal

Protected routes require `Authorization: Bearer <token>`.

## Deploy on Render

The repository includes `render.yaml` for a backend web service (`server`) and frontend static site (`client`). In Render, create a Blueprint from the repository and configure:

- `MONGO_URI` - MongoDB Atlas connection string
- `JWT_SECRET` - a long random secret
- `CLIENT_URL` - deployed frontend URL (e.g. `https://finpulse-client.onrender.com`)
- `VITE_API_URL` - deployed backend API URL plus `/api` (e.g. `https://finpulse-api.onrender.com/api`)

Do not commit `.env` files; use Render environment variables for production secrets.
