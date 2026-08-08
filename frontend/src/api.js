// Thin API client for the backend. Unwraps the { data } / { error } envelope
// and throws a readable Error (message from the backend) on failure.
// Attaches the JWT (if present) as a Bearer token on every request.
async function fetchJson(url, options = {}) {
  const token = localStorage.getItem('auth.token');
  const headers = {
    ...(options.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
  const res = await fetch(url, { ...options, headers });

  // A 401 means the token is missing/expired — clear it and force re-login.
  if (res.status === 401) {
    localStorage.removeItem('auth.token');
    localStorage.removeItem('auth.user');
    window.dispatchEvent(new Event('auth:logout'));
  }

  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error(`Request failed (${res.status})`);
  }
  if (!res.ok) {
    throw new Error(json?.error?.message || `Request failed (${res.status})`);
  }
  return json.data;
}

export const getQuote = (symbol) =>
  fetchJson(`/api/stocks/${encodeURIComponent(symbol)}`);

export const getHistory = (symbol) =>
  fetchJson(`/api/stocks/${encodeURIComponent(symbol)}/history`);

// ---- Watchlist ----
export const getWatchlist = () => fetchJson('/api/watchlist');

export const addToWatchlist = (symbol) =>
  fetchJson('/api/watchlist', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symbol }),
  });

export const removeFromWatchlist = (symbol) =>
  fetchJson(`/api/watchlist/${encodeURIComponent(symbol)}`, { method: 'DELETE' });

// ---- Portfolio ----
export const getPortfolio = () => fetchJson('/api/portfolio');

export const addHolding = (holding) =>
  fetchJson('/api/portfolio', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(holding),
  });

export const removeHolding = (id) =>
  fetchJson(`/api/portfolio/${encodeURIComponent(id)}`, { method: 'DELETE' });
