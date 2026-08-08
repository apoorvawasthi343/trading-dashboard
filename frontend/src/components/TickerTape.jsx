// Bloomberg-style scrolling ticker tape driven by the watchlist symbols.
// Clicking a tick loads that symbol. When live prices are available (from the
// WebSocket feed), each tick shows the price and a color-coded change.
export default function TickerTape({ items, activeSymbol, onSelect, livePrices = {} }) {
  if (!items.length) {
    return (
      <div className="ticker-tape empty">
        <span className="ticker-hint">
          TICKER TAPE — ADD SYMBOLS TO YOUR WATCHLIST TO POPULATE
        </span>
      </div>
    );
  }

  // Duplicate the sequence so the marquee loops seamlessly.
  const loop = [...items, ...items];

  return (
    <div className="ticker-tape">
      <div className="ticker-label">TAPE</div>
      <div className="ticker-viewport">
        <div className="ticker-track">
          {loop.map((item, i) => {
            const live = livePrices[item.symbol];
            const dir = live ? (live.change >= 0 ? 'up' : 'down') : '';
            return (
              <button
                key={`${item.id}-${i}`}
                className={`ticker-item ${item.symbol === activeSymbol ? 'active' : ''}`}
                onClick={() => onSelect(item.symbol)}
                tabIndex={i < items.length ? 0 : -1}
              >
                <span className="ticker-sym">{item.symbol}</span>
                {live && (
                  <>
                    <span className={`ticker-price ${dir}`}>
                      {live.price.toLocaleString('en-US', {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </span>
                    <span className={`ticker-chg ${dir}`}>
                      {live.change >= 0 ? '▲' : '▼'}
                      {Math.abs(live.changePercent).toFixed(2)}%
                    </span>
                  </>
                )}
                <span className="ticker-sep">·</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
