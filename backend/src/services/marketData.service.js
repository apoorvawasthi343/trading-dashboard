// services/ — business logic and external integrations.
// Services talk to market-data providers, brokers, and databases so that routes
// stay free of I/O details. This is where API keys (from process.env) are used.
//
// Example (uncomment and implement once a data provider is chosen):
//
// // Fetch the latest quote for a symbol from the market-data provider.
// async function getQuote(symbol) {
//   // const apiKey = process.env.MARKET_DATA_API_KEY;
//   // const res = await fetch(`https://provider.example/quote/${symbol}?key=${apiKey}`);
//   // return res.json();
//   throw new Error('getQuote not implemented');
// }
//
// module.exports = { getQuote };
