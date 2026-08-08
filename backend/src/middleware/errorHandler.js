// middleware/errorHandler.js — centralized error responder.
// Register LAST in server.js (after all routes). Turns errors passed via
// next(err) into a consistent JSON shape, using err.status when present.

function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  // Log server-side errors (5xx) for debugging; client errors (4xx) are expected.
  if (status >= 500) {
    console.error(err);
  }
  res.status(status).json({
    error: {
      message: err.message || 'Internal Server Error',
      status,
    },
  });
}

module.exports = errorHandler;
