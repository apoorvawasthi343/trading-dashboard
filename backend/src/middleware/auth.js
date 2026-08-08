// middleware/auth.js — Express auth guard.
// Reads `Authorization: Bearer <token>`, verifies it, and attaches the decoded
// identity to req.user. On any failure it forwards a 401 to next(), letting the
// central error handler format the response.

const authService = require('../services/authService');

function requireAuth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token) {
      const err = new Error('missing or malformed Authorization header');
      err.status = 401;
      throw err;
    }
    const payload = authService.verifyToken(token);
    req.user = { id: payload.sub, username: payload.username };
    next();
  } catch (err) {
    if (!err.status) err.status = 401;
    next(err);
  }
}

module.exports = { requireAuth };
