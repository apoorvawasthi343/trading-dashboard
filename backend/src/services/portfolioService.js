// services/portfolioService.js — portfolio business logic + validation.

const portfolioModel = require('../models/portfolio.model');

const DEFAULT_USER = 'default';
const SYMBOL_RE = /^[A-Z][A-Z0-9.\-]{0,9}$/;

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// Coerce to a finite number > 0 (or >= 0 when allowZero), else throw 400.
function positiveNumber(value, field, { allowZero = false } = {}) {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0 || (!allowZero && n === 0)) {
    throw httpError(400, `${field} must be a ${allowZero ? 'non-negative' : 'positive'} number`);
  }
  return n;
}

function list(user = DEFAULT_USER) {
  return portfolioModel.listForUser(user);
}

// Validate and add a holding.
function add(body, user = DEFAULT_USER) {
  const symbol = String(body.symbol || '').trim().toUpperCase();
  if (!symbol) throw httpError(400, 'symbol is required');
  if (!SYMBOL_RE.test(symbol)) throw httpError(400, `Invalid symbol: "${body.symbol}"`);

  const shares = positiveNumber(body.shares, 'shares');
  const purchasePrice = positiveNumber(body.purchasePrice, 'purchasePrice', {
    allowZero: true,
  });

  // Default to today (YYYY-MM-DD) when no purchaseDate is supplied.
  const purchaseDate = body.purchaseDate
    ? String(body.purchaseDate)
    : new Date().toISOString().slice(0, 10);

  return portfolioModel.add(user, { symbol, shares, purchasePrice, purchaseDate });
}

// Remove a holding by numeric id; throws 404 if not found.
function remove(rawId, user = DEFAULT_USER) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) throw httpError(400, 'Invalid holding id');
  if (!portfolioModel.remove(id, user)) {
    throw httpError(404, `No holding with id ${id}`);
  }
  return { id };
}

module.exports = { list, add, remove };
