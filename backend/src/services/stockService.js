// services/stockService.js — real market data via the Alpha Vantage API.
// Uses the GLOBAL_QUOTE endpoint, which returns the latest price/change/volume
// for a single symbol. Requires ALPHA_VANTAGE_API_KEY in the environment.

const BASE_URL = 'https://www.alphavantage.co/query';

// --- Simple in-memory TTL cache ----------------------------------------------
// Alpha Vantage's free tier allows ~5 req/min and 25 req/day, so we cache
// responses briefly to avoid hammering it (and getting rate-limited).
const cache = new Map(); // key -> { value, expires }

async function withCache(key, ttlMs, loader) {
  const hit = cache.get(key);
  const now = Date.now();
  if (hit && hit.expires > now) return hit.value;
  const value = await loader();
  cache.set(key, { value, expires: now + ttlMs });
  return value;
}

// Build an Error carrying an HTTP status so the error handler can respond well.
function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

// Fetch + parse an Alpha Vantage endpoint, throwing typed errors on failure.
async function avFetch(params, symbol) {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) {
    throw httpError(500, 'ALPHA_VANTAGE_API_KEY is not configured on the server');
  }

  const url = `${BASE_URL}?${params}&apikey=${encodeURIComponent(apiKey)}`;

  let res;
  try {
    res = await fetch(url);
  } catch (err) {
    throw httpError(502, `Could not reach Alpha Vantage: ${err.message}`);
  }
  if (!res.ok) {
    throw httpError(502, `Alpha Vantage responded with HTTP ${res.status}`);
  }

  const json = await res.json();
  // Rate limit / info notices (free tier: ~5 req/min, 25 req/day).
  if (json.Note || json.Information) {
    throw httpError(429, json.Note || json.Information);
  }
  // Malformed request (e.g. bad parameters).
  if (json['Error Message']) {
    throw httpError(400, `Invalid request for symbol "${symbol}"`);
  }
  return json;
}

// Parse strings like "1.2345%" into the number 1.23 (2 decimals).
function parsePercent(raw) {
  const n = parseFloat(String(raw).replace('%', ''));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

// Fetch the latest quote for a single symbol (cached 30s).
async function getQuote(symbol) {
  return withCache(`quote:${symbol}`, 30_000, async () => {
    const json = await avFetch(
      `function=GLOBAL_QUOTE&symbol=${encodeURIComponent(symbol)}`,
      symbol
    );

    const q = json['Global Quote'];
    // Unknown symbols come back as an empty object.
    if (!q || Object.keys(q).length === 0) {
      throw httpError(404, `No quote found for symbol "${symbol}"`);
    }

    return {
      symbol: q['01. symbol'],
      price: Number(q['05. price']),
      change: Number(q['09. change']),
      changePercent: parsePercent(q['10. change percent']),
      volume: Number(q['06. volume']),
      latestTradingDay: q['07. latest trading day'],
      timestamp: new Date().toISOString(),
    };
  });
}

// Fetch daily close-price history for a symbol (cached 5 min).
// Returns points ascending by date: [{ date, close }, ...].
async function getDailySeries(symbol) {
  return withCache(`history:${symbol}`, 300_000, async () => {
    // Note: no outputsize param — it defaults to "compact" (latest ~100 points),
    // and omitting it keeps the request matching Alpha Vantage's demo-key whitelist.
    const json = await avFetch(
      `function=TIME_SERIES_DAILY&symbol=${encodeURIComponent(symbol)}`,
      symbol
    );

    const series = json['Time Series (Daily)'];
    if (!series || Object.keys(series).length === 0) {
      throw httpError(404, `No history found for symbol "${symbol}"`);
    }

    return Object.entries(series)
      .map(([date, v]) => ({ date, close: Number(v['4. close']) }))
      .sort((a, b) => a.date.localeCompare(b.date));
  });
}

module.exports = { getQuote, getDailySeries };
