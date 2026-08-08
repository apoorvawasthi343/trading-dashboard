// routes/ — HTTP route definitions.
// Each file maps URL paths to handlers and delegates business logic to services.
// Keep routes thin: validate input, call a service, shape the response.
//
// Example (uncomment and wire up in server.js once services exist):
//
// const express = require('express');
// const router = express.Router();
// const quotesService = require('../services/marketData.service');
//
// // GET /api/quotes/:symbol -> latest quote for a symbol
// router.get('/:symbol', async (req, res, next) => {
//   try {
//     const quote = await quotesService.getQuote(req.params.symbol);
//     res.json(quote);
//   } catch (err) {
//     next(err);
//   }
// });
//
// module.exports = router;
