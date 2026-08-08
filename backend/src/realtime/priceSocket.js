// realtime/priceSocket.js — real-time price streaming over WebSocket.
//
// Attaches a `ws` WebSocket server to an existing Node http.Server on the
// path `/ws`. Clients subscribe to symbols and receive periodic price ticks
// pulled from the shared stockService (which itself caches quotes, so polling
// the API here is cheap and stays within Alpha Vantage's rate limits).
//
// Wire protocol (JSON text frames):
//   client -> server: { "action": "subscribe",   "symbols": ["IBM", ...] }
//                     { "action": "unsubscribe", "symbols": ["IBM", ...] }
//   server -> client: { "type": "price", "symbol", "price", "change",
//                       "changePercent", "timestamp" }
//                     { "type": "error", "message" }  // e.g. bad JSON

const { WebSocketServer } = require('ws');
const { getQuote } = require('../services/stockService');

// How often (ms) to push fresh prices to each client. The stockService caches
// quotes for ~30s, so a 5s tick mostly serves cached values between refreshes.
const TICK_MS = 5_000;

// Attach a price-streaming WebSocket server to the given http.Server.
// Returns the underlying WebSocketServer (handy for tests / graceful shutdown).
function attachPriceSocket(httpServer) {
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws) => {
    // Per-connection set of symbols this client wants updates for.
    const symbols = new Set();

    // Push the latest price for every subscribed symbol. Runs on an interval
    // and fires once immediately after each (un)subscribe so clients don't
    // wait a full tick for their first quote.
    async function pushAll() {
      // Snapshot to avoid mutation surprises if a message lands mid-loop.
      for (const symbol of [...symbols]) {
        // The socket may have closed while we were awaiting a quote.
        if (ws.readyState !== ws.OPEN) return;
        try {
          const q = await getQuote(symbol);
          if (ws.readyState !== ws.OPEN) return;
          ws.send(
            JSON.stringify({
              type: 'price',
              symbol: q.symbol,
              price: q.price,
              change: q.change,
              changePercent: q.changePercent,
              timestamp: q.timestamp,
            })
          );
        } catch (err) {
          // Rate limits, unknown symbols, network blips — skip this tick for
          // this symbol rather than tearing down the whole connection.
        }
      }
    }

    // Drive periodic updates. Cleared on disconnect so it can't leak.
    const timer = setInterval(pushAll, TICK_MS);

    ws.on('message', (raw) => {
      let msg;
      try {
        msg = JSON.parse(raw.toString());
      } catch {
        safeSend(ws, { type: 'error', message: 'Invalid JSON' });
        return;
      }

      const incoming = Array.isArray(msg && msg.symbols)
        ? msg.symbols.filter((s) => typeof s === 'string' && s.trim())
        : [];

      if (msg && msg.action === 'subscribe') {
        for (const s of incoming) symbols.add(s.trim().toUpperCase());
        // Give the client an immediate first tick.
        pushAll();
      } else if (msg && msg.action === 'unsubscribe') {
        for (const s of incoming) symbols.delete(s.trim().toUpperCase());
      } else {
        safeSend(ws, {
          type: 'error',
          message: 'Unknown action; expected "subscribe" or "unsubscribe"',
        });
      }
    });

    // Clean up the interval whenever the connection ends or errors.
    const cleanup = () => clearInterval(timer);
    ws.on('close', cleanup);
    ws.on('error', cleanup);
  });

  return wss;
}

// Send JSON only if the socket is still open; never throw on a dead socket.
function safeSend(ws, obj) {
  if (ws.readyState === ws.OPEN) {
    try {
      ws.send(JSON.stringify(obj));
    } catch {
      /* socket went away between the check and send — ignore */
    }
  }
}

module.exports = { attachPriceSocket };
