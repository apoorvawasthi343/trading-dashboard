// routes/portfolio.routes.js — endpoints under /api/portfolio.

const express = require('express');
const router = express.Router();
const portfolioService = require('../services/portfolioService');

// GET /api/portfolio -> all holdings for the user.
router.get('/', (req, res, next) => {
  try {
    res.json({ data: portfolioService.list(req.user.username) });
  } catch (err) {
    next(err);
  }
});

// POST /api/portfolio { symbol, shares, purchasePrice, purchaseDate? }
router.post('/', (req, res, next) => {
  try {
    const holding = portfolioService.add(req.body, req.user.username);
    res.status(201).json({ data: holding });
  } catch (err) {
    next(err);
  }
});

// DELETE /api/portfolio/:id -> remove one holding.
router.delete('/:id', (req, res, next) => {
  try {
    res.json({ data: portfolioService.remove(req.params.id, req.user.username) });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
