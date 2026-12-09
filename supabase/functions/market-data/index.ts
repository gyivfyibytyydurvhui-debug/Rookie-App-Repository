// Supabase Edge Function: market-data proxy with a shared database cache.
//
// Free sources (check each licence before charging money for the app; see docs/DATA.md):
//   US filings ............ SEC EDGAR (no key; needs a User-Agent with contact details)
//   US stocks and ETFs .... Twelve Data free plan  (TWELVE_DATA_KEY)  8 calls/min, 800/day
//   European stocks/ETFs .. EODHD free plan        (EODHD_KEY)        20 calls/day, past year
//   Crypto and memecoins .. CoinGecko public API   (no key; attribution required)
//
// Every price route makes ONE end-of-day history call per symbol and caches it for a day in the
// market_cache table, so the whole user base shares the free quota.
//
// Setup:
//   supabase db push                                   (creates market_cache)
//   supabase secrets set SEC_USER_AGENT="Thesis you@example.com" TWELVE_DATA_KEY=... EODHD_KEY=...
//   supabase functions deploy market-data --no-verify-jwt
//   App .env: EXPO_PUBLIC_DATA_PROXY_URL=https://<project-ref>.supabase.co/functions/v1/market-data

import { extractFinancials } from '../_shared/stats.ts';
import { chooseProvider, INDEX_PROXY, parseCoinGecko, parseEodhd, parseTwelveData, type Kind, type PriceSummary } from '../_shared/prices.ts';

const SEC_UA = Deno.env.get('SEC_USER_AGENT') ?? 'Thesis student app contact@example.com';
const TD_KEY = Deno.env.get('TWELVE_DATA_KEY') ?? '';
const EOD_KEY = Deno.env.get('EODHD_KEY') ?? '';
const DB_URL = Deno.env.get('SUPABASE_URL') ?? '';
const DB_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

const HOUR = 36e5;
const TTL = { tickers: 7 * 24 * HOUR, financials: 24 * HOUR, prices: 20 * HOUR, crypto: 1 * HOUR };

const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

// ---- shared cache in Postgres (falls back to memory when the table is not set up) ----
const memory = new Map<string, { at: number; body: unknown }>();

async function readCache(key: string): Promise<{ at: number; body: unknown } | null> {
  if (DB_URL && DB_KEY) {
    const r = await fetch(`${DB_URL}/rest/v1/market_cache?key=eq.${encodeURIComponent(key)}&select=body,fetched_at`, {
      headers: { apikey: DB_KEY, Authorization: `Bearer ${DB_KEY}` },
    }).catch(() => null);
    if (r?.ok) {
      const rows = (await r.json()) as { body: unknown; fetched_at: string }[];
      if (rows[0]) return { at: Date.parse(rows[0].fetched_at), body: rows[0].body };
      return null;
    }
  }
  return memory.get(key) ?? null;
}

async function writeCache(key: string, body: unknown) {
  memory.set(key, { at: Date.now(), body });
  if (!DB_URL || !DB_KEY) return;
  await fetch(`${DB_URL}/rest/v1/market_cache`, {
    method: 'POST',
    headers: { apikey: DB_KEY, Authorization: `Bearer ${DB_KEY}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates' },
    body: JSON.stringify({ key, body, fetched_at: new Date().toISOString() }),
  }).catch(() => {});
}

/** Fresh cache → use it. Stale cache + provider error → serve stale rather than nothing. */
async function cached<T>(key: string, ttl: number, load: () => Promise<T>): Promise<T> {
  const hit = await readCache(key);
  if (hit && Date.now() - hit.at < ttl) return hit.body as T;
  try {
    const body = await load();
    await writeCache(key, body);
    return body;
  } catch (e) {
    if (hit) return hit.body as T;
    throw e;
  }
}

async function get(url: string, headers: Record<string, string> = {}) {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${new URL(url).host} ${r.status}`);
  return r.json();
}

function yearAgo() {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 1);
  return d.toISOString().slice(0, 10);
}

async function loadPrices(symbol: string, kind: Kind): Promise<PriceSummary> {
  const provider = chooseProvider(symbol, kind);
  if (provider === 'coingecko') {
    return parseCoinGecko(symbol, await get(`https://api.coingecko.com/api/v3/coins/${encodeURIComponent(symbol)}/market_chart?vs_currency=usd&days=365&interval=daily`));
  }
  if (provider === 'eodhd') {
    if (!EOD_KEY) throw new Error('European prices need EODHD_KEY');
    return parseEodhd(symbol, await get(`https://eodhd.com/api/eod/${encodeURIComponent(symbol)}?api_token=${EOD_KEY}&fmt=json&from=${yearAgo()}`));
  }
  if (!TD_KEY) throw new Error('US prices need TWELVE_DATA_KEY');
  return parseTwelveData(symbol, await get(`https://api.twelvedata.com/time_series?symbol=${encodeURIComponent(symbol)}&interval=1day&outputsize=260&apikey=${TD_KEY}`));
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  const url = new URL(req.url);
  const route = url.pathname.split('/').pop();
  const q = (k: string) => (url.searchParams.get(k) ?? '').trim();
  try {
    if (route === 'company') {
      const t = q('ticker').toUpperCase();
      const map = await cached('sec:tickers', TTL.tickers, () => get('https://www.sec.gov/files/company_tickers.json', { 'User-Agent': SEC_UA }));
      const hit = Object.values(map as Record<string, { cik_str: number; ticker: string; title: string }>).find((x) => x.ticker === t);
      return json(hit ? { cik: String(hit.cik_str).padStart(10, '0'), name: hit.title } : null);
    }
    if (route === 'financials') {
      const cik = q('cik').replace(/\D/g, '').padStart(10, '0');
      return json(
        await cached(`sec:fin:${cik}`, TTL.financials, async () =>
          extractFinancials(await get(`https://data.sec.gov/api/xbrl/companyfacts/CIK${cik}.json`, { 'User-Agent': SEC_UA })),
        ),
      );
    }
    if (route === 'prices') {
      const kind = (q('kind') || 'stock') as Kind;
      let symbol = q('symbol');
      let note = '';
      if (kind === 'index' && INDEX_PROXY[symbol.toUpperCase()]) {
        note = INDEX_PROXY[symbol.toUpperCase()].label;
        symbol = INDEX_PROXY[symbol.toUpperCase()].etf;
      }
      if (kind !== 'crypto') symbol = symbol.toUpperCase();
      const summary = await cached(`px:${kind === 'crypto' ? 'c' : 's'}:${symbol}`, kind === 'crypto' ? TTL.crypto : TTL.prices, () =>
        loadPrices(symbol, kind === 'index' ? 'etf' : kind),
      );
      return json({ ...summary, note });
    }
    return json({ error: 'Unknown route' }, 404);
  } catch (e) {
    return json({ error: e instanceof Error ? e.message : 'error' }, 502);
  }
});
