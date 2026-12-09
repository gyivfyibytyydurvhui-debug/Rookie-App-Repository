-- Shared cache for market data. Only the market-data Edge Function (service role) reads and writes it,
-- so free API quotas are spent once per symbol per day for all users, not once per user.
create table if not exists public.market_cache (
  key text primary key,
  body jsonb not null,
  fetched_at timestamptz not null default now()
);

alter table public.market_cache enable row level security;
-- No policies on purpose: the app never touches this table directly; the service role bypasses RLS.

create index if not exists market_cache_fetched_at_idx on public.market_cache (fetched_at);
