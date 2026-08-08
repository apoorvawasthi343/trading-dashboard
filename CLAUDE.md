# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

A full-stack trading dashboard: an Express + SQLite backend serving market data
(via the Alpha Vantage API) plus persistent watchlist/portfolio storage, and a
Vite + React frontend styled as a Bloomberg-style terminal. Features live prices
over WebSocket, price-history charts (Chart.js), a watchlist, a portfolio tracker
with computed gains/losses, and JWT authentication.

## Commands

Backend (`backend/`, Node.js, port 5000):
- `npm run dev` — start with nodemon (auto-reload)
- `npm start` — start once with node
- No test suite or linter is configured yet.

Frontend (`frontend/`, Vite + React, port 3000):
- `npm run dev` — dev server at http://localhost:3000 (proxies `/api` and `/ws` to :5000)
- `npm run build` — production build (also the fastest way to typecheck/verify a change; it does not bind a port)
- `npm run preview` — serve the built output

Run both for local dev. The frontend talks to the backend **only** through the
Vite proxy (`/api` → `http://localhost:5000`, `/ws` → `ws://localhost:5000`), so
the browser stays same-origin and there is no CORS setup.

## Backend architecture

Strict layering — a request flows **route → service → model → db**:

- `server.js` — wires everything: JSON middleware, mounts routers, registers the
  error handler LAST, wraps Express in an `http.Server`, and attaches the
  WebSocket price feed before `server.listen`.
- `src/routes/*` — thin HTTP handlers. Validate/extract input, call a service,
  shape the `{ data }` response, and forward errors with `next(err)`.
- `src/services/*` — business logic, validation, and external integrations
  (Alpha Vantage, JWT). Throw errors carrying an HTTP `status` property.
- `src/models/*` — data access via prepared statements; map DB snake_case rows
  to camelCase objects.
- `src/db/database.js` — the single SQLite connection + schema.
- `src/middleware/*` — `errorHandler` (formats thrown errors) and `auth`
  (`requireAuth`).
- `src/realtime/priceSocket.js` — the WebSocket server.

Two important conventions:
- **Error handling:** throw an `Error` with a `.status` (e.g. 404, 400, 401);
  the centralized `errorHandler` turns it into `{ error: { message, status } }`.
  Services use a small `httpError(status, msg)` helper. Never send error
  responses directly from services.
- **Response envelope:** successful responses are always `{ data: ... }`.

### Database (`node:sqlite`)

Uses Node 24's **built-in** `node:sqlite` (`DatabaseSync`) — no external/native
dependency, no build step. The DB file lives at `backend/data/watchlist.db`
(git-ignored, created on first run). Tables (see `src/db/database.js`):
- `watchlist_items` — `(id, user, symbol, added_date)`, `UNIQUE(user, symbol)`
- `portfolio_holdings` — `(id, user, symbol, shares, purchase_price, purchase_date)`, one row per lot (same symbol allowed multiple times)
- `users` — `(id, username UNIQUE, password_hash, created_at)`

All user-owned rows are scoped by the `user` column, which is set to the
authenticated user's `username` (from `req.user`, populated by `requireAuth`).

### API endpoints

Public:
- `GET  /api/stocks/:symbol` — live quote (Alpha Vantage GLOBAL_QUOTE)
- `GET  /api/stocks/:symbol/history` — daily close history (TIME_SERIES_DAILY)
- `GET  /api/stocks` — legacy mock list (predates the live endpoints)
- `POST /api/auth/register` — `{ username, password }` → `{ token, user }`
- `POST /api/auth/login` — `{ username, password }` → `{ token, user }`

Protected (require `Authorization: Bearer <token>`):
- `GET/POST /api/watchlist`, `DELETE /api/watchlist/:symbol`
- `GET/POST /api/portfolio`, `DELETE /api/portfolio/:id`

### Auth (JWT)

`services/authService.js` hashes passwords with bcryptjs and signs JWTs with
`jsonwebtoken` using `process.env.JWT_SECRET` (dev fallback exists; **set a real
secret for any real use**). `middleware/auth.js` `requireAuth` reads the Bearer
token, verifies it, sets `req.user = { id, username }`, or throws 401. Tokens
expire in 7 days.

### Real-time prices (WebSocket)

`realtime/priceSocket.js` attaches a `ws` server on path `/ws` to the shared
HTTP server. Clients send `{ action: 'subscribe', symbols: [...] }`; the server
polls `stockService.getQuote` per subscribed symbol every ~5s and pushes
`{ type: 'price', symbol, price, change, changePercent, timestamp }`. Per-symbol
`getQuote` errors are swallowed per tick; intervals are cleaned up on disconnect.

### Market data caching

`services/stockService.js` wraps Alpha Vantage with an in-memory TTL cache
(quotes 30s, history 5min) to respect the free tier's limits (~5 req/min,
25 req/day). This cache also shields the WebSocket poll loop.

## Frontend architecture

Vite + React (ES modules). Entry `src/main.jsx` wraps `<App>` in `<AuthProvider>`.

- `src/App.jsx` — gates on auth (`<Login>` until authenticated, then the
  dashboard). Owns top-level state (active symbol, quote, history) and composes
  the terminal layout.
- `src/api.js` — fetch wrapper. Unwraps `{ data }`/`{ error }`, attaches the JWT
  Bearer header from localStorage, and on a 401 clears the token and dispatches
  an `auth:logout` window event (AuthContext listens and drops to the login view).
- `src/context/AuthContext.jsx` — `useAuth()` → `{ user, token, isAuthenticated,
  login, register, logout }`; persists token/user in localStorage.
- `src/hooks/` — `useWatchlist` and `usePortfolio` (server-backed, load on mount
  and mutate through the API); `useLivePrices(symbols)` (opens the `/ws` socket,
  returns a live `{ SYMBOL: { price, change, changePercent, timestamp } }` map).
- `src/components/` — `SearchBar`, `StockDetail` (color-coded quote + chart),
  `PriceChart` (Chart.js line chart, props `{ data:[{date,close}], color }`),
  `Watchlist`, `Portfolio` (add form + computed table), `TickerTape` (scrolling
  live prices), `Login`.
- `src/index.css` — theme via CSS variables (`--bg`, `--panel`, `--up` green,
  `--down` red, `--amber` accent, `--mono`); `src/App.css` — component styles.

Portfolio gain/loss math lives in the frontend (`Portfolio.jsx`): cost basis =
shares × purchasePrice; market value/gain use the current price fetched per
unique symbol; totals only include rows whose price is known.

## Gotchas / constraints

- **Alpha Vantage "demo" key only returns data for `IBM`.** Any other symbol
  yields a 429 "demo key" notice (surfaced as a clean error in the UI). Put a
  real free key in `backend/.env` (`ALPHA_VANTAGE_API_KEY=...`) to use other
  symbols. The demo key also only matches *exact* whitelisted query strings —
  do not add extra params (e.g. `outputsize`) to demo requests.
- **Env vars** (`backend/.env`, git-ignored; template in `.env.example`):
  `PORT`, `ALPHA_VANTAGE_API_KEY`, `JWT_SECRET`.
- **`node:sqlite` prints an ExperimentalWarning** on startup — harmless.
- **Ports:** backend 5000, frontend 3000. The WebSocket shares the backend port
  on path `/ws`.
- Legacy placeholders remain from early scaffolding (`services/marketData.service.js`,
  `services/stocks.service.js`, `models/position.model.js`, `routes/quotes.routes.js`);
  the live code paths are the `stockService`/`stocks.service` split noted above.

## Conventions for changes

- Match the existing layering; don't put I/O in routes or HTTP concerns in models.
- Keep the `{ data }` envelope and the throw-with-`.status` error pattern.
- Backend is CommonJS; frontend is ES modules.
- After a change, verify: `npm run build` in `frontend/`, and boot the backend
  (`node server.js`) — there is no automated test suite yet.
