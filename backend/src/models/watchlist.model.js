// models/watchlist.model.js — data access for watchlist_items.
// Prepared statements are compiled once and reused. Rows are mapped from the
// DB's snake_case columns to the camelCase shape the API returns.

const db = require('../db/database');

const selectByUser = db.prepare(
  'SELECT id, user, symbol, added_date FROM watchlist_items WHERE user = ? ORDER BY added_date DESC'
);
const insertItem = db.prepare(
  'INSERT INTO watchlist_items (user, symbol, added_date) VALUES (?, ?, ?)'
);
const selectOne = db.prepare(
  'SELECT id, user, symbol, added_date FROM watchlist_items WHERE user = ? AND symbol = ?'
);
const deleteBySymbol = db.prepare(
  'DELETE FROM watchlist_items WHERE user = ? AND symbol = ?'
);

function toItem(row) {
  return { id: row.id, user: row.user, symbol: row.symbol, addedDate: row.added_date };
}

// All items for a user, newest first.
function listForUser(user) {
  return selectByUser.all(user).map(toItem);
}

// One item (or null) for a user + symbol.
function findOne(user, symbol) {
  const row = selectOne.get(user, symbol);
  return row ? toItem(row) : null;
}

// Insert a new item and return it.
function add(user, symbol, addedDate) {
  insertItem.run(user, symbol, addedDate);
  return findOne(user, symbol);
}

// Delete an item; returns true if a row was removed.
function remove(user, symbol) {
  const result = deleteBySymbol.run(user, symbol);
  return result.changes > 0;
}

module.exports = { listForUser, findOne, add, remove };
