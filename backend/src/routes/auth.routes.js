// routes/auth.routes.js — endpoints under /api/auth.
// register + login both return { data: { token, user } }. Route handlers stay
// thin; validation and hashing live in the auth service.

const express = require('express');
const router = express.Router();
const authService = require('../services/authService');

// POST /api/auth/register { username, password } -> new account + token.
router.post('/register', async (req, res, next) => {
  try {
    const result = await authService.register(req.body.username, req.body.password);
    res.status(201).json({ data: result });
  } catch (err) {
    next(err);
  }
});

// POST /api/auth/login { username, password } -> token for existing account.
router.post('/login', async (req, res, next) => {
  try {
    const result = await authService.login(req.body.username, req.body.password);
    res.json({ data: result });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
