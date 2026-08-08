import { useState, useEffect, useCallback } from 'react';
import { getWatchlist, addToWatchlist, removeFromWatchlist } from '../api';

// Server-backed watchlist. Loads from the API on mount and mutates through it,
// keeping local state in sync so the UI updates immediately.
export function useWatchlist() {
  const [items, setItems] = useState([]); // [{ id, symbol, addedDate }]
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      setItems(await getWatchlist());
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const add = useCallback(async (symbol) => {
    const item = await addToWatchlist(symbol);
    // Replace-or-append so idempotent adds don't duplicate.
    setItems((prev) =>
      prev.some((i) => i.symbol === item.symbol) ? prev : [item, ...prev]
    );
  }, []);

  const remove = useCallback(async (symbol) => {
    await removeFromWatchlist(symbol);
    setItems((prev) => prev.filter((i) => i.symbol !== symbol));
  }, []);

  const has = useCallback((symbol) => items.some((i) => i.symbol === symbol), [items]);

  const symbols = items.map((i) => i.symbol);

  return { items, symbols, add, remove, has, error, refresh };
}
