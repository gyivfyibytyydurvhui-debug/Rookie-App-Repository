import { Platform } from 'react-native';
import { extractFinancials, type CompanyFacts, type Financials } from './stats';
import { isEuropean, parseCoinGecko, type Kind, type PriceSummary } from '../../supabase/functions/_shared/prices';

// Data layer. Two modes:
// 1. EXPO_PUBLIC_DATA_PROXY_URL set (recommended; required on web): calls our Supabase Edge
//    Function, which holds the API keys, caches one end-of-day call per symbol per day for all users,
//    and routes US symbols to Twelve Data, European symbols (e.g. ASML.AS) to EODHD, crypto to CoinGecko.
// 2. No proxy: on iOS/Android the app reads SEC EDGAR filings and CoinGecko crypto directly.
//    Stock and ETF prices need a key, so they stay [placeholders] until the proxy is deployed.
// See docs/DATA.md for licences.

export type { PriceSummary } from '../../supabase/functions/_shared/prices';
export type Prices = PriceSummary & { note?: string };

const PROXY = process.env.EXPO_PUBLIC_DATA_PROXY_URL;
const SEC_UA = process.env.EXPO_PUBLIC_SEC_USER_AGENT ?? 'Thesis student app contact@example.com';

export const hasProxy = !!PROXY;
export { isEuropean };

async function getJson<T>(url: string, headers: Record<string, string> = {}): Promise<T> {
  const res = await fetch(url, { headers });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error((body as { error?: string } | null)?.error ?? `HTTP ${res.status}`);
  return body as T;
}

let tickerMap: Record<string, { cik_str: number; ticker: string; title: string }> | null = null;

/** US companies only: SEC EDGAR covers US filers. */
export async function lookupCompany(ticker: string): Promise<{ cik: string; name: string } | null> {
  const t = ticker.trim().toUpperCase();
  if (!t || isEuropean(t)) return null;
  if (PROXY) return getJson(`${PROXY}/company?ticker=${encodeURIComponent(t)}`);
  if (Platform.OS === 'web') throw new Error('Company filings on web need the data proxy (EXPO_PUBLIC_DATA_PROXY_URL).');
  const map =
    tickerMap ??
    (tickerMap = await getJson<NonNullable<typeof tickerMap>>('https://www.sec.gov/files/company_tickers.json', {
      'User-Agent': SEC_UA,
    }));
  const hit = Object.values(map).find((x) => x.ticker === t);
  return hit ? { cik: String(hit.cik_str).padStart(10, '0'), name: hit.title } : null;
}

export async function getFinancials(cik: string): Promise<Financials> {
  if (PROXY) return getJson(`${PROXY}/financials?cik=${cik}`);
  const facts = await getJson<CompanyFacts>(`https://data.sec.gov/api/xbrl/companyfacts/CIK${cik}.json`, { 'User-Agent': SEC_UA });
  return extractFinancials(facts);
}

/** One call gives last price, 1-day change, 1-year volatility and biggest drop. Null = not available. */
export async function getPrices(symbol: string, kind: Kind): Promise<Prices | null> {
  if (PROXY) return getJson<Prices>(`${PROXY}/prices?symbol=${encodeURIComponent(symbol)}&kind=${kind}`);
  if (kind !== 'crypto') return null;
  const body = await getJson(
    `https://api.coingecko.com/api/v3/coins/${encodeURIComponent(symbol)}/market_chart?vs_currency=usd&days=365&interval=daily`,
  );
  return parseCoinGecko(symbol, body);
}

export function asOfLabel(p: Prices | null): string {
  if (!p) return '';
  const parts = [p.note, p.asOf ? `${p.delayed === 'live' ? 'as of' : 'close'} ${p.asOf}` : '', p.source].filter(Boolean);
  return parts.join(' · ');
}
