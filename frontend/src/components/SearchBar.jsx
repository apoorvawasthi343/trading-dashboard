import { useState } from 'react';

// Controlled search input. Emits an uppercased, trimmed symbol on submit.
export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const symbol = value.trim().toUpperCase();
    if (symbol) onSearch(symbol);
  };

  return (
    <form className="search-bar" onSubmit={submit}>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search a symbol — e.g. IBM"
        aria-label="Stock symbol"
        autoComplete="off"
        spellCheck="false"
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Loading…' : 'Search'}
      </button>
    </form>
  );
}
