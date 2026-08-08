// db/database.js — SQLite connection + schema, using Node's built-in module.
// No external/native dependency: `node:sqlite` ships with Node 24.

const path = require('path');
const fs = require('fs');
const { DatabaseSync } = require('node:sqlite');

// Store the DB file under backend/data/ (created on first run, git-ignored).
const DATA_DIR = path.join(__dirname, '..', '..', 'data');
fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'watchlist.db'));

// watchlist_items: one row per (user, symbol). UNIQUE prevents duplicates.
db.exec(`
  CREATE TABLE IF NOT EXISTS watchlist_items (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    user        TEXT NOT NULL,
    symbol      TEXT NOT NULL,
    added_date  TEXT NOT NULL,
    UNIQUE(user, symbol)
  );
`);

// portfolio_holdings: one row per purchased lot. No UNIQUE constraint — the
// same symbol can be bought multiple times at different prices/dates.
db.exec(`
  CREATE TABLE IF NOT EXISTS portfolio_holdings (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    user           TEXT NOT NULL,
    symbol         TEXT NOT NULL,
    shares         REAL NOT NULL,
    purchase_price REAL NOT NULL,
    purchase_date  TEXT NOT NULL
  );
`);

// users: one row per registered account. username is UNIQUE; password_hash
// stores a bcrypt hash (never the plaintext password).
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TEXT NOT NULL
  );
`);

module.exports = db;
