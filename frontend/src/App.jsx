import { useEffect, useState, useCallback } from 'react';
import './App.css';
import { getQuote, getHistory } from './api';
import { useWatchlist } from './hooks/useWatchlist';
import { usePortfolio } from './hooks/usePortfolio';
import { useLivePrices } from './hooks/useLivePrices';
import { useAuth } from './context/AuthContext';
import SearchBar from './components/SearchBar';
import StockDetail from './components/StockDetail';
import Watchlist from './components/Watchlist';
import Portfolio from './components/Portfolio';
import TickerTape from './components/TickerTape';
import Login from './components/Login';

// IBM works with the Alpha Vantage "demo" key, so it's a safe default.
const DEFAULT_SYMBOL = 'IBM';

const clock = () => new Date().toLocaleTimeString('en-US', { hour12: false });

// Gate: show the login screen until authenticated, then the dashboard.
function App() {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? <Dashboard /> : <Login />;
}

function Dashboard() {
  const [symbol, setSymbol] = useState(DEFAULT_SYMBOL);
  const [quote, setQuote] = useState(null);
  const [history, setHistory] = useState([]);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready' | 'error'
  const [error, setError] = useState('');
  const [now, setNow] = useState(clock);

  const { user, logout } = useAuth();
  const watchlist = useWatchlist();
  const portfolio = usePortfolio();

  // Real-time prices for the active symbol plus everything on the watchlist.
  const livePrices = useLivePrices([symbol, ...watchlist.symbols]);
  const connected = Object.keys(livePrices).length > 0;

  const load = useCallback(async (sym) => {
    setStatus('loading');
    setError('');
    try {
      // Fetch quote and history together; both come from the cached backend.
      const [q, h] = await Promise.all([getQuote(sym), getHistory(sym)]);
      setQuote(q);
      setHistory(h);
      setStatus('ready');
    } catch (err) {
      setError(err.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load(symbol);
  }, [symbol, load]);

  // Live terminal clock in the status bar.
  useEffect(() => {
    const id = setInterval(() => setNow(clock()), 1000);
    return () => clearInterval(id);
  }, []);

  const toggleWatchlist = async (sym) => {
    try {
      await (watchlist.has(sym) ? watchlist.remove(sym) : watchlist.add(sym));
    } catch (err) {
      console.error('Watchlist update failed:', err.message);
    }
  };

  // Overlay the live tick onto the loaded quote so the detail view updates in
  // real time without refetching.
  const live = livePrices[symbol];
  const displayQuote =
    quote && live
      ? { ...quote, price: live.price, change: live.change, changePercent: live.changePercent }
      : quote;

  return (
    <div className="terminal">
      <header className="term-bar">
        <div className="term-brand">
          <span className="term-logo">◧</span>
          <span className="term-name">CLAUDE TERMINAL</span>
          <span className="term-sub">EQUITIES</span>
        </div>
        <div className="term-status">
          <span className="term-status-item">
            <span className={`dot ${connected ? 'live' : ''}`} />{' '}
            {connected ? 'LIVE' : 'CONNECTING'}
          </span>
          <span className="term-status-item mono">{now} UTC</span>
          <span className="term-status-item mono">{watchlist.symbols.length} WATCH</span>
          <span className="term-status-item mono">{portfolio.holdings.length} POS</span>
          <span className="term-status-item mono term-user">
            ◆ {user?.username}
          </span>
          <button className="term-logout" onClick={logout}>
            LOGOUT
          </button>
        </div>
      </header>

      <TickerTape
        items={watchlist.items}
        activeSymbol={symbol}
        onSelect={setSymbol}
        livePrices={livePrices}
      />

      <div className="term-command">
        <SearchBar onSearch={setSymbol} loading={status === 'loading'} />
      </div>

      <div className="layout">
        <main className="main-col">
          {status === 'loading' && (
            <div className="panel state">
              <span className="blink">▮</span> LOADING {symbol}…
            </div>
          )}

          {status === 'error' && (
            <div className="panel state error">
              <strong>{symbol}</strong> — {error}
              <button className="retry-btn" onClick={() => load(symbol)}>
                RETRY
              </button>
            </div>
          )}

          {status === 'ready' && displayQuote && (
            <StockDetail
              quote={displayQuote}
              history={history}
              inWatchlist={watchlist.has(displayQuote.symbol)}
              onToggleWatchlist={toggleWatchlist}
            />
          )}
        </main>

        <aside className="side-col">
          <Watchlist
            items={watchlist.items}
            activeSymbol={symbol}
            onSelect={setSymbol}
            onRemove={watchlist.remove}
          />
        </aside>
      </div>

      <Portfolio
        holdings={portfolio.holdings}
        prices={portfolio.prices}
        onAdd={portfolio.add}
        onRemove={portfolio.remove}
      />

      <footer className="term-footer mono">
        CLAUDE TERMINAL v1.0 · DATA VIA ALPHA VANTAGE · DEMO KEY SERVES IBM ONLY
      </footer>
    </div>
  );
}

export default App;
