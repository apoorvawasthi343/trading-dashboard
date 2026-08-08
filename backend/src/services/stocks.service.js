// services/stocks.service.js — mock stock data source.
// Returns hardcoded quotes for now; swap the internals for a real market-data
// provider later without changing the route that consumes this.

// Previous close per symbol stays fixed; the live price drifts around it so
// each request returns slightly different values (useful for auto-refresh demos).
const PREV_CLOSE = {
  AAPL: 229.58,
  MSFT: 421.46,
  GOOGL: 178.35,
  AMZN: 198.35,
  TSLA: 249.81,
  NVDA: 124.51,
};

// Mutable "current" prices, seeded near prev close; updated on each read.
const prices = {
  AAPL: 231.45,
  MSFT: 419.32,
  GOOGL: 178.91,
  AMZN: 201.77,
  TSLA: 244.18,
  NVDA: 128.6,
};

// Round to 2 decimals to keep money/percent values tidy.
function round2(n) {
  return Math.round(n * 100) / 100;
}

// Nudge each price by a small random walk (±~0.4%) to simulate live ticks.
function tick(symbol) {
  const drift = (Math.random() - 0.5) * 0.008; // ±0.4%
  prices[symbol] = round2(prices[symbol] * (1 + drift));
}

// Build the full quote list with derived change/percentChange and a timestamp.
function getStocks() {
  const timestamp = new Date().toISOString();
  return Object.keys(prices).map((symbol) => {
    tick(symbol);
    const price = prices[symbol];
    const prevClose = PREV_CLOSE[symbol];
    const change = round2(price - prevClose);
    const percentChange = prevClose === 0 ? 0 : round2((change / prevClose) * 100);
    return { symbol, price, change, percentChange, timestamp };
  });
}

module.exports = { getStocks };
