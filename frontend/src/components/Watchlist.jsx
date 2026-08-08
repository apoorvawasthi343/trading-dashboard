// Sidebar list of saved watchlist items (from the backend DB).
// Click a row to load the symbol; ✕ deletes it.
export default function Watchlist({ items, activeSymbol, onSelect, onRemove }) {
  return (
    <div className="panel watchlist">
      <div className="watchlist-title">Watchlist</div>
      {items.length === 0 ? (
        <div className="watchlist-empty">
          No symbols yet. Search a stock and add it to your watchlist.
        </div>
      ) : (
        <ul className="watchlist-items">
          {items.map((item) => (
            <li
              key={item.id}
              className={`watchlist-item ${item.symbol === activeSymbol ? 'active' : ''}`}
            >
              <button className="watchlist-symbol" onClick={() => onSelect(item.symbol)}>
                <span className="watchlist-ticker">{item.symbol}</span>
                <span className="watchlist-date">
                  Added {new Date(item.addedDate).toLocaleDateString()}
                </span>
              </button>
              <button
                className="watchlist-remove"
                aria-label={`Remove ${item.symbol}`}
                onClick={() => onRemove(item.symbol)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
