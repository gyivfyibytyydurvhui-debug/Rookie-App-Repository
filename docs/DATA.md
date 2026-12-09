# Live data: sources, setup and licences

## Sources (all free to start)

| Data | Source | Key | Free limits | Licence note |
|---|---|---|---|---|
| US company filings (revenue, profit, cash flow, debt, EPS) | SEC EDGAR | none | about 10 requests/second; User-Agent with contact required | Public data |
| US stocks and ETFs (end of day, 1 year) | Twelve Data, Basic plan | `TWELVE_DATA_KEY` | 8 calls/min, 800/day, US only | Basic is for evaluation, not commercial use |
| European stocks and ETFs (end of day, 1 year) | EODHD, Free plan | `EODHD_KEY` | 20 calls/day, past year only | Personal use |
| Crypto and memecoins | CoinGecko public API | none | rate-limited | Attribution required: "Data provided by CoinGecko" |
| S&P 500 and Nasdaq-100 tiles | shown via SPY and QQQ ETFs | – | – | Index levels are licensed separately; ETFs are a labelled stand-in |
| European company filings | not in free sources yet | – | – | Future: ESEF filings (filings.xbrl.org) or a paid fundamentals plan |

How the limits are respected: each symbol costs **one** end-of-day history call per day. That single call
gives last close, 1-day change, 1-year volatility and biggest drop. Results are stored in the
`market_cache` table and shared by all users. If a provider fails, the last cached value is served.

**Before charging for Pro or publishing widely:** move Twelve Data and EODHD to plans whose licence allows
display in a commercial app (student discounts exist), and re-read each provider's current terms.

## Setup (about 15 minutes)

1. Create free accounts and copy the API keys:
   - Twelve Data: https://twelvedata.com/register
   - EODHD: https://eodhd.com/register
2. Create a free Supabase project. Install the Supabase CLI, then in this folder:
   ```bash
   supabase login
   supabase link --project-ref <your-project-ref>
   supabase db push                       # creates the market_cache table
   supabase secrets set SEC_USER_AGENT="Thesis your@email.com" TWELVE_DATA_KEY=<key> EODHD_KEY=<key>
   supabase functions deploy market-data --no-verify-jwt
   ```
3. Copy `.env.example` to `.env` and set:
   `EXPO_PUBLIC_DATA_PROXY_URL=https://<your-project-ref>.supabase.co/functions/v1/market-data`
4. Restart `npx expo start`. Markets tiles, company prices, volatility, biggest drop and P/E now fill in.

Keys never go in `.env` or the app: only in Supabase secrets.

## Ticker formats

- US: `NVDA`, `AAPL`, share classes like `BRK.B`
- Europe (EODHD exchange codes): `ASML.AS` (Amsterdam), `SAP.XETRA` (Frankfurt), `MC.PA` (Paris),
  `NOVO-B.CO` (Copenhagen), `IWDA.AS` (an ETF). Full list: EODHD's exchanges page.
- Crypto: CoinGecko ids, e.g. `bitcoin`, `solana`.
