// Pure price helpers shared by the market-data Edge Function and the unit tests.
// One end-of-day history call per symbol gives everything the app shows: last close,
// 1-day change, 1-year volatility and biggest drop. That keeps free API plans within limits.

export type Kind = 'stock' | 'etf' | 'index' | 'crypto';
export type Provider = 'twelvedata' | 'eodhd' | 'coingecko';

export type PriceSummary = {
  symbol: string;
  last: number | null;
  change1d: number | null; // %
  volatility1y: number | null; // %
  maxDrawdown1y: number | null; // negative %
  asOf: string | null; // date of the last close
  source: string; // attribution shown in the app
  delayed: 'end of day' | 'live';
};

// Indices are not on free plans, so the app shows the ETF that tracks them, labelled as such.
export const INDEX_PROXY: Record<string, { etf: string; label: string }> = {
  SPX: { etf: 'SPY', label: 'via SPY ETF' },
  NDX: { etf: 'QQQ', label: 'via QQQ ETF' },
};

/**
 * European listings use an exchange suffix, e.g. ASML.AS (Amsterdam), SAP.XETRA (Frankfurt),
 * NOVO-B.CO (Copenhagen). US tickers have no suffix (AAPL) or ".US".
 */
export function isEuropean(symbol: string): boolean {
  // Exchange codes have 2+ letters (AS, PA, XETRA, LSE...). One letter after a dot is a US share
  // class (BRK.B, BF.B), so those stay US.
  const m = symbol.toUpperCase().match(/\.([A-Z]{2,})$/);
  return !!m && m[1] !== 'US';
}

export function chooseProvider(symbol: string, kind: Kind): Provider {
  if (kind === 'crypto') return 'coingecko';
  return isEuropean(symbol) ? 'eodhd' : 'twelvedata';
}

export function annualVolatility(closes: number[]): number | null {
  if (closes.length < 3) return null;
  const r: number[] = [];
  for (let i = 1; i < closes.length; i++) if (closes[i - 1] > 0 && closes[i] > 0) r.push(Math.log(closes[i] / closes[i - 1]));
  if (r.length < 2) return null;
  const m = r.reduce((a, b) => a + b, 0) / r.length;
  const v = r.reduce((a, b) => a + (b - m) * (b - m), 0) / (r.length - 1);
  return Math.round(Math.sqrt(v) * Math.sqrt(252) * 1000) / 10;
}

export function biggestDrop(closes: number[]): number | null {
  if (closes.length < 2) return null;
  let peak = closes[0];
  let worst = 0;
  for (const c of closes) {
    peak = Math.max(peak, c);
    if (peak > 0) worst = Math.min(worst, c / peak - 1);
  }
  return Math.round(worst * 1000) / 10;
}

/** closes must be oldest → newest. */
export function summarize(symbol: string, closes: number[], lastDate: string | null, source: string, delayed: PriceSummary['delayed'] = 'end of day'): PriceSummary {
  const n = closes.length;
  const last = n ? closes[n - 1] : null;
  const prev = n > 1 ? closes[n - 2] : null;
  return {
    symbol,
    last,
    change1d: last !== null && prev ? Math.round((last / prev - 1) * 1000) / 10 : null,
    volatility1y: annualVolatility(closes),
    maxDrawdown1y: biggestDrop(closes),
    asOf: lastDate,
    source,
    delayed,
  };
}

// ---- Provider response parsers (formats documented by each provider) ----

/** Twelve Data /time_series: { values: [{ datetime, close: "123.4" }, ...] }, newest first. */
export function parseTwelveData(symbol: string, body: unknown): PriceSummary {
  const b = body as { values?: { datetime: string; close: string }[]; status?: string; message?: string };
  if (!b.values) throw new Error(b.message ?? 'No prices returned');
  const rows = [...b.values].reverse();
  return summarize(symbol, rows.map((v) => Number(v.close)).filter(isFinite), rows.at(-1)?.datetime ?? null, 'Twelve Data');
}

/** EODHD /eod/{SYMBOL}?fmt=json: [{ date, close, adjusted_close, ... }], oldest first. */
export function parseEodhd(symbol: string, body: unknown): PriceSummary {
  if (!Array.isArray(body)) throw new Error('No prices returned');
  const rows = body as { date: string; close: number; adjusted_close?: number }[];
  return summarize(symbol, rows.map((r) => Number(r.adjusted_close ?? r.close)).filter(isFinite), rows.at(-1)?.date ?? null, 'EODHD');
}

/** CoinGecko /coins/{id}/market_chart: { prices: [[ms, price], ...] }, oldest first. */
export function parseCoinGecko(symbol: string, body: unknown): PriceSummary {
  const b = body as { prices?: [number, number][] };
  if (!b.prices?.length) throw new Error('No prices returned');
  const lastMs = b.prices[b.prices.length - 1][0];
  return summarize(symbol, b.prices.map((p) => p[1]), new Date(lastMs).toISOString().slice(0, 10), 'Data provided by CoinGecko', 'live');
}
