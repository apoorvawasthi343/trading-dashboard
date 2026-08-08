// services/watchlistService.js — watchlist business logic + validation.
// Sits between the routes and the model; the routes stay free of rules.

const watchlistModel = require('../models/watchlist.model');

const DEFAULT_USER = 'default';
const SYMBOL_RE = /^[A-Z][A-Z0-9.\-]{0,9}$/; // 1–10 chars, letter-first

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// Normalize + validate a symbol, throwing a 400 on bad input.
function normalizeSymbol(raw) {
  const symbol = String(raw || '').trim().toUpperCase();
  if (!symbol) throw httpError(400, 'symbol is required');
  if (!SYMBOL_RE.test(symbol)) throw httpError(400, `Invalid symbol: "${raw}"`);
  return symbol;
}

function list(user = DEFAULT_USER) {
  return watchlistModel.listForUser(user);
}

// Add a symbol. Idempotent: returns the existing item if already present.
function add(rawSymbol, user = DEFAULT_USER) {
  const symbol = normalizeSymbol(rawSymbol);
  const existing = watchlistModel.findOne(user, symbol);
  if (existing) return existing;
  return watchlistModel.add(user, symbol, new Date().toISOString());
}

// Remove a symbol; throws 404 if it wasn't in the list.
function remove(rawSymbol, user = DEFAULT_USER) {
  const symbol = normalizeSymbol(rawSymbol);
  const removed = watchlistModel.remove(user, symbol);
  if (!removed) throw httpError(404, `"${symbol}" is not in the watchlist`);
  return { symbol };
}

module.exports = { list, add, remove };
