import { useState, useMemo } from 'react';

const money = (n) =>
  n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const signedMoney = (n) => `${n >= 0 ? '+' : '-'}$${money(Math.abs(n))}`;
const signedPct = (n) => `${n >= 0 ? '+' : ''}${money(n)}%`;
const dirClass = (n) => (n >= 0 ? 'up' : 'down');

// Compute per-row metrics from a holding + its (maybe missing) current price.
function computeRow(h, currentPrice) {
  const costBasis = h.shares * h.purchasePrice;
  const hasPrice = typeof currentPrice === 'number';
  const marketValue = hasPrice ? h.shares * currentPrice : null;
  const gain = hasPrice ? marketValue - costBasis : null;
  const gainPct = hasPrice && costBasis > 0 ? (gain / costBasis) * 100 : null;
  return { ...h, currentPrice, costBasis, hasPrice, marketValue, gain, gainPct };
}

const BLANK = { symbol: '', shares: '', purchasePrice: '', purchaseDate: '' };

export default function Portfolio({ holdings, prices, onAdd, onRemove }) {
  const [form, setForm] = useState(BLANK);
  const [formError, setFormError] = useState('');

  const rows = useMemo(
    () => holdings.map((h) => computeRow(h, prices[h.symbol])),
    [holdings, prices]
  );

  // Totals. Market value / gain totals only count rows with a known price.
  const totals = useMemo(() => {
    let cost = 0;
    let pricedCost = 0;
    let marketValue = 0;
    let anyPriced = false;
    for (const r of rows) {
      cost += r.costBasis;
      if (r.hasPrice) {
        anyPriced = true;
        pricedCost += r.costBasis;
        marketValue += r.marketValue;
      }
    }
    const gain = anyPriced ? marketValue - pricedCost : null;
    const gainPct = anyPriced && pricedCost > 0 ? (gain / pricedCost) * 100 : null;
    return { cost, marketValue, gain, gainPct, anyPriced };
  }, [rows]);

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      await onAdd({
        symbol: form.symbol,
        shares: Number(form.shares),
        purchasePrice: Number(form.purchasePrice),
        ...(form.purchaseDate ? { purchaseDate: form.purchaseDate } : {}),
      });
      setForm(BLANK);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  return (
    <section className="portfolio panel">
      <div className="portfolio-head">
        <h2>Portfolio</h2>
        <div className="portfolio-summary">
          <div className="sum">
            <span className="sum-label">Cost Basis</span>
            <span className="sum-value">${money(totals.cost)}</span>
          </div>
          <div className="sum">
            <span className="sum-label">Market Value</span>
            <span className="sum-value">
              {totals.anyPriced ? `$${money(totals.marketValue)}` : '—'}
            </span>
          </div>
          <div className="sum">
            <span className="sum-label">Total Gain / Loss</span>
            <span className={`sum-value ${totals.gain != null ? dirClass(totals.gain) : ''}`}>
              {totals.gain != null
                ? `${signedMoney(totals.gain)} (${signedPct(totals.gainPct)})`
                : '—'}
            </span>
          </div>
        </div>
      </div>

      <form className="holding-form" onSubmit={submit}>
        <input placeholder="Symbol" value={form.symbol} onChange={set('symbol')} aria-label="Symbol" />
        <input placeholder="Shares" type="number" step="any" min="0" value={form.shares} onChange={set('shares')} aria-label="Shares" />
        <input placeholder="Buy price" type="number" step="any" min="0" value={form.purchasePrice} onChange={set('purchasePrice')} aria-label="Purchase price" />
        <input type="date" value={form.purchaseDate} onChange={set('purchaseDate')} aria-label="Purchase date" />
        <button type="submit">Add Holding</button>
      </form>
      {formError && <div className="form-error">{formError}</div>}

      {rows.length === 0 ? (
        <div className="state">No holdings yet. Add one above to start tracking.</div>
      ) : (
        <div className="table-scroll">
          <table className="portfolio-table">
            <thead>
              <tr>
                <th>Symbol</th>
                <th>Shares</th>
                <th>Buy Price</th>
                <th>Cost Basis</th>
                <th>Current</th>
                <th>Market Value</th>
                <th>Gain / Loss</th>
                <th>%</th>
                <th>Date</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="symbol">{r.symbol}</td>
                  <td className="num">{r.shares}</td>
                  <td className="num">${money(r.purchasePrice)}</td>
                  <td className="num">${money(r.costBasis)}</td>
                  <td className="num">{r.hasPrice ? `$${money(r.currentPrice)}` : '—'}</td>
                  <td className="num">{r.hasPrice ? `$${money(r.marketValue)}` : '—'}</td>
                  <td className={`num ${r.hasPrice ? dirClass(r.gain) : ''}`}>
                    {r.hasPrice ? signedMoney(r.gain) : '—'}
                  </td>
                  <td className={`num ${r.hasPrice ? dirClass(r.gainPct) : ''}`}>
                    {r.hasPrice ? signedPct(r.gainPct) : '—'}
                  </td>
                  <td className="date-cell">{r.purchaseDate}</td>
                  <td>
                    <button
                      className="row-remove"
                      aria-label={`Delete holding ${r.id}`}
                      onClick={() => onRemove(r.id)}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
