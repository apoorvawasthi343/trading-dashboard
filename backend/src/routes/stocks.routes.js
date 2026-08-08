// routes/stocks.routes.js — endpoints under /api/stocks.

const express = require('express');
const router = express.Router();
const stocksService = require('../services/stocks.service');
const stockService = require('../services/stockService');

// GET /api/stocks -> list of mock stock quotes.
router.get('/', (req, res, next) => {
  try {
    res.json({ data: stocksService.getStocks() });
  } catch (err) {
    next(err);
  }
});

// GET /api/stocks/:symbol/history -> daily close-price history (for charts).
router.get('/:symbol/history', async (req, res, next) => {
  try {
    const data = await stockService.getDailySeries(req.params.symbol.toUpperCase());
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

// GET /api/stocks/:symbol -> live quote for one symbol from Alpha Vantage.
router.get('/:symbol', async (req, res, next) => {
  try {
    const quote = await stockService.getQuote(req.params.symbol.toUpperCase());
    res.json({ data: quote });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
