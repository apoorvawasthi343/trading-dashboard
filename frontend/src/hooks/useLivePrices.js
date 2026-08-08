import { useState, useEffect, useRef } from 'react';

// Real-time prices over WebSocket. Opens a single connection to the backend's
// `/ws` endpoint (forwarded by the Vite dev proxy — see the integration guide),
// subscribes to the given symbols, and returns a live map:
//
//   { IBM: { price, change, changePercent, timestamp }, ... }
//
// The socket auto-reconnects if it drops, and the current symbol subscription
// is re-sent on every (re)connect. Cleans up on unmount.
export function useLivePrices(symbols) {
  const [prices, setPrices] = useState({}); // { SYMBOL: { price, change, changePercent, timestamp } }

  // Normalise + stabilise the symbol list so effects only re-run on real
  // changes (not on a new array identity each render).
  const normalized = Array.from(
    new Set((symbols || []).filter(Boolean).map((s) => s.toUpperCase()))
  ).sort();
  const key = normalized.join(',');

  // Keep the latest symbol list available to the socket without forcing the
  // connection to tear down/rebuild every time it changes.
  const symbolsRef = useRef(normalized);
  symbolsRef.current = normalized;

  const wsRef = useRef(null);

  // Open (and keep open) the WebSocket connection for this hook's lifetime.
  useEffect(() => {
    let closedByUnmount = false;
    let reconnectTimer = null;

    function connect() {
      const url = `ws://${location.host}/ws`;
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        subscribe(symbolsRef.current);
      };

      ws.onmessage = (event) => {
        let msg;
        try {
          msg = JSON.parse(event.data);
        } catch {
          return; // ignore malformed frames
        }
        if (msg && msg.type === 'price' && msg.symbol) {
          setPrices((prev) => ({
            ...prev,
            [msg.symbol]: {
              price: msg.price,
              change: msg.change,
              changePercent: msg.changePercent,
              timestamp: msg.timestamp,
            },
          }));
        }
      };

      // Reconnect on close unless we're unmounting.
      ws.onclose = () => {
        wsRef.current = null;
        if (!closedByUnmount) {
          reconnectTimer = setTimeout(connect, 2_000);
        }
      };

      // An error is followed by a close event, which drives the reconnect.
      ws.onerror = () => ws.close();
    }

    connect();

    return () => {
      closedByUnmount = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (wsRef.current) wsRef.current.close();
      wsRef.current = null;
    };
    // Only depends on the connection lifecycle, not the symbol set — symbol
    // changes are handled by the effect below via subscribe/unsubscribe.
  }, []);

  // Re-subscribe whenever the symbol set changes (and the socket is open).
  useEffect(() => {
    subscribe(normalized);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Send a subscribe message for the current symbols if the socket is ready.
  function subscribe(list) {
    const ws = wsRef.current;
    if (ws && ws.readyState === WebSocket.OPEN && list.length) {
      ws.send(JSON.stringify({ action: 'subscribe', symbols: list }));
    }
  }

  return prices;
}
