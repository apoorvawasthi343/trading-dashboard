// models/portfolio.model.js — data access for portfolio_holdings.

const db = require('../db/database');

const selectByUser = db.prepare(
  `SELECT id, user, symbol, shares, purchase_price, purchase_date
     FROM portfolio_holdings WHERE user = ? ORDER BY purchase_date DESC, id DESC`
);
const insertHolding = db.prepare(
  `INSERT INTO portfolio_holdings (user, symbol, shares, purchase_price, purchase_date)
   VALUES (?, ?, ?, ?, ?)`
);
const selectById = db.prepare(
  `SELECT id, user, symbol, shares, purchase_price, purchase_date
     FROM portfolio_holdings WHERE id = ? AND user = ?`
);
const deleteById = db.prepare(
  'DELETE FROM portfolio_holdings WHERE id = ? AND user = ?'
);

function toHolding(row) {
  return {
    id: row.id,
    user: row.user,
    symbol: row.symbol,
    shares: row.shares,
    purchasePrice: row.purchase_price,
    purchaseDate: row.purchase_date,
  };
}

function listForUser(user) {
  return selectByUser.all(user).map(toHolding);
}

function findById(id, user) {
  const row = selectById.get(id, user);
  return row ? toHolding(row) : null;
}

function add(user, { symbol, shares, purchasePrice, purchaseDate }) {
  const { lastInsertRowid } = insertHolding.run(
    user,
    symbol,
    shares,
    purchasePrice,
    purchaseDate
  );
  return findById(Number(lastInsertRowid), user);
}

// Delete a holding by id; returns true if a row was removed.
function remove(id, user) {
  return deleteById.run(id, user).changes > 0;
}

module.exports = { listForUser, findById, add, remove };
