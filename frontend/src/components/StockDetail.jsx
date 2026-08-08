import PriceChart from './PriceChart';

const fmt = (n) =>
  n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const signed = (n) => `${n > 0 ? '+' : ''}${fmt(n)}`;
const fmtVolume = (n) => n.toLocaleString('en-US');

// Full detail view for one symbol: quote header (color-coded) + price chart +
// Add/Remove watchlist button.
export default function StockDetail({ quote, history, inWatchlist, onToggleWatchlist }) {
  const up = quote.change >= 0;
  const dir = up ? 'up' : 'down';
  const color = up ? '#16c784' : '#ea3943';

  return (
    <div className="panel detail">
      <div className="detail-head">
        <div className="detail-id">
          <div className="detail-symbol">{quote.symbol}</div>
          <div className="detail-day">AS OF {quote.latestTradingDay}</div>
        </div>

        <div className="detail-price-block">
          <div className={`detail-price ${dir}`}>${fmt(quote.price)}</div>
          <div className={`detail-change ${dir}`}>
            {signed(quote.change)} ({signed(quote.changePercent)}%)
          </div>
        </div>

        <button
          className={`watch-btn ${inWatchlist ? 'active' : ''}`}
          onClick={() => onToggleWatchlist(quote.symbol)}
        >
          {inWatchlist ? '★ WATCHING' : '☆ WATCH'}
        </button>
      </div>

      <div className="detail-stats">
        <div className="stat">
          <span className="stat-label">Volume</span>
          <span className="stat-value">{fmtVolume(quote.volume)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Net Chg</span>
          <span className={`stat-value ${dir}`}>{signed(quote.change)}</span>
        </div>
        <div className="stat">
          <span className="stat-label">Chg %</span>
          <span className={`stat-value ${dir}`}>{signed(quote.changePercent)}%</span>
        </div>
        <div className="stat">
          <span className="stat-label">Last</span>
          <span className={`stat-value ${dir}`}>${fmt(quote.price)}</span>
        </div>
      </div>

      {history?.length > 0 && <PriceChart data={history} color={color} />}
    </div>
  );
}
