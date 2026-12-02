# THE CANDLE JAR — Handmade Candles & Workshop

A TanStack Start web application for **THE CANDLE JAR**, featuring handcrafted botanical candle collections, a filterable gallery, workshop registration with venue-based time slots, and a password-protected Admin Dashboard.

## Tech Stack
- **Frontend:** React 19, TanStack Router & Start, Tailwind CSS v4 (`src/`, `frontend/`)
- **Backend:** TanStack Start server functions (`backend/`), SQLite via sql.js (`backend/candlejar.db`)

## Setup
```bash
npm install
cp .env.example .env   # then set ADMIN_PASSWORD (8+ characters)
npm run dev            # http://localhost:8080
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` / `npm start` | Production build / run (reads `.env`) |
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint + Prettier |

## How registration works
- **Quick registration** (home page) sends name, contact, email, venue and time slot to the server. They appear in `/admin` with status `demo-pending`.
- **Payment is a demo only.** No payment service is connected, nothing is charged, and a demo is never marked as paid. The studio confirms seats manually from the admin portal.
- Venue, fee, date and slots are managed in `/admin`. The fee shown on the payment page is the chosen venue's amount.

## Admin portal
`/admin` requires the `ADMIN_PASSWORD` from the server environment. Sessions use a signed, HTTP-only cookie that lasts 12 hours. If `ADMIN_PASSWORD` is not set, admin access is disabled.

## Data & deployment notes
- `backend/candlejar.db` holds registrants' personal data and is **git-ignored**. Back it up separately.
- sql.js keeps the database in memory and rewrites the file on every change. Run **one** server process on a persistent, writable disk. Serverless or multi-instance hosting needs a real database server.
- Dates (registration IDs, past-date checks) use India time (`Asia/Kolkata`).
