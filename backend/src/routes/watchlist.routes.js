// routes/watchlist.routes.js — endpoints under /api/watchlist.
// Protected by requireAuth: rows are scoped to the authenticated user.

const express = require('express');
const router = express.Router();
const watchlistService = require('../services/watchlistService');

// GET /api/watchlist -> all saved items for the user.
router.get('/', (req, res, next) => {
  try {
    res.json({ data: watchlistService.list(req.user.username) });
  } catch (err) {
    next(err);
  }
});

// POST /api/watchlist { symbol } -> add a symbol, returns the item.
router.post('/', (req, res, next) => {
  try {
    const item = watchlistService.add(req.body.symbol, req.user.username);
    res.status(201).json({ data: item });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/watchlist/:symbol -> remove a symbol.
router.delete('/:symbol', (req, res, next) => {
  try {
    res.json({ data: watchlistService.remove(req.params.symbol, req.user.username) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
