import { useState, useEffect, useCallback } from 'react';
import { getPortfolio, addHolding, removeHolding, getQuote } from '../api';

// Server-backed portfolio holdings + a map of current prices per symbol.
// Prices are fetched per unique symbol; failures (e.g. demo-key limits) leave
// that symbol's price undefined so the UI can degrade gracefully.
export function usePortfolio() {
  const [holdings, setHoldings] = useState([]);
  const [prices, setPrices] = useState({}); // { SYMBOL: number }
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const loadPrices = useCallback(async (rows) => {
    const symbols = [...new Set(rows.map((h) => h.symbol))];
    const results = await Promise.allSettled(symbols.map((s) => getQuote(s)));
    const map = {};
    results.forEach((res, i) => {
      if (res.status === 'fulfilled') map[symbols[i]] = res.value.price;
    });
    setPrices(map);
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const rows = await getPortfolio();
      setHoldings(rows);
      setError('');
      await loadPrices(rows);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [loadPrices]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(
    async (holding) => {
      const created = await addHolding(holding);
      setHoldings((prev) => [created, ...prev]);
      // Fetch the new symbol's price if we don't already have it.
      if (prices[created.symbol] === undefined) {
        try {
          const q = await getQuote(created.symbol);
          setPrices((prev) => ({ ...prev, [created.symbol]: q.price }));
        } catch {
          /* price stays unavailable; UI shows a dash */
        }
      }
    },
    [prices]
  );

  const remove = useCallback(async (id) => {
    await removeHolding(id);
    setHoldings((prev) => prev.filter((h) => h.id !== id));
  }, []);

  return { holdings, prices, add, remove, refresh, error, loading };
}
