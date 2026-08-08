// components/Login.jsx — sign-in / sign-up form.
// Toggles between login and register, calls into AuthContext, and surfaces the
// backend's error message. Styling uses the shared CSS theme variables.

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isRegister = mode === 'register';

  async function handleSubmit(e) {
    e.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      if (isRegister) {
        await register(username, password);
      } else {
        await login(username, password);
      }
      // On success the AuthProvider updates state; the app swaps this view out.
    } catch (err) {
      setError(err.message || 'Something went wrong');
    } finally {
      setBusy(false);
    }
  }

  function switchMode() {
    setMode(isRegister ? 'login' : 'register');
    setError('');
  }

  return (
    <div className="auth-wrap">
      <form className="auth-card panel" onSubmit={handleSubmit}>
        <h1 className="auth-title">
          {isRegister ? 'Create account' : 'Sign in'}
        </h1>
        <p className="auth-subtitle">
          {isRegister
            ? 'Register to save your watchlist and portfolio.'
            : 'Welcome back to your trading dashboard.'}
        </p>

        <label className="auth-label" htmlFor="auth-username">
          Username
        </label>
        <input
          id="auth-username"
          className="auth-input"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="yourname"
          autoFocus
        />

        <label className="auth-label" htmlFor="auth-password">
          Password
        </label>
        <input
          id="auth-password"
          className="auth-input"
          type="password"
          autoComplete={isRegister ? 'new-password' : 'current-password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
        />

        {error ? <p className="auth-error">{error}</p> : null}

        <button className="auth-submit" type="submit" disabled={busy}>
          {busy ? 'Please wait…' : isRegister ? 'Create account' : 'Sign in'}
        </button>

        <p className="auth-switch">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
          <button type="button" className="auth-link" onClick={switchMode}>
            {isRegister ? 'Sign in' : 'Register'}
          </button>
        </p>
      </form>

      <style>{`
        .auth-wrap {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px 16px;
        }
        .auth-card {
          width: 100%;
          max-width: 380px;
          padding: 32px 28px;
          background: var(--panel);
          border: 1px solid var(--panel-border);
          border-radius: 14px;
        }
        .auth-title {
          font-size: 22px;
          font-weight: 650;
          margin: 0 0 6px;
          letter-spacing: -0.02em;
        }
        .auth-subtitle {
          font-size: 13px;
          color: var(--text-muted);
          margin: 0 0 22px;
          line-height: 1.5;
        }
        .auth-label {
          display: block;
          font-size: 11px;
          text-transform: uppercase;
          letter-spacing: 0.06em;
          color: var(--text-muted);
          margin: 14px 0 6px;
        }
        .auth-input {
          width: 100%;
          padding: 11px 14px;
          font-size: 15px;
          color: var(--text);
          background: var(--bg);
          border: 1px solid var(--panel-border);
          border-radius: 10px;
          outline: none;
          transition: border-color 0.15s ease;
        }
        .auth-input:focus {
          border-color: var(--accent);
        }
        .auth-input::placeholder {
          color: var(--text-muted);
        }
        .auth-error {
          color: var(--down);
          font-size: 13px;
          margin: 14px 0 0;
        }
        .auth-submit {
          width: 100%;
          margin-top: 22px;
          padding: 12px 0;
          font-size: 15px;
          font-weight: 600;
          color: #fff;
          background: var(--accent);
          border: none;
          border-radius: 10px;
          cursor: pointer;
          transition: opacity 0.15s ease;
        }
        .auth-submit:disabled {
          opacity: 0.6;
          cursor: default;
        }
        .auth-switch {
          font-size: 13px;
          color: var(--text-muted);
          text-align: center;
          margin: 18px 0 0;
        }
        .auth-link {
          color: var(--accent);
          background: none;
          border: none;
          padding: 0;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
        }
        .auth-link:hover {
          text-decoration: underline;
        }
      `}</style>
    </div>
  );
}
