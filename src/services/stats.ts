// Pure helpers for filings and prices. No network here, so they are unit-tested.

export type Fact = { val: number; fy?: number; fp?: string; form?: string; start?: string; end?: string; filed?: string };
export type CompanyFacts = { facts?: { 'us-gaap'?: Record<string, { units?: Record<string, Fact[]> }> }; entityName?: string };

export type Financials = {
  entityName: string;
  fiscalYear: number | null;
  filed: string | null;
  revenue: number | null;
  grossProfit: number | null;
  operatingIncome: number | null;
  netIncome: number | null;
  operatingCashFlow: number | null;
  capex: number | null;
  freeCashFlow: number | null;
  totalDebt: number | null;
  cash: number | null;
  equity: number | null;
  assets: number | null;
  currentAssets: number | null;
  currentLiabilities: number | null;
  interestExpense: number | null;
  epsDiluted: number | null;
};

const TAGS: Record<string, string[]> = {
  revenue: ['Revenues', 'RevenueFromContractWithCustomerExcludingAssessedTax', 'SalesRevenueNet'],
  grossProfit: ['GrossProfit'],
  operatingIncome: ['OperatingIncomeLoss'],
  netIncome: ['NetIncomeLoss'],
  operatingCashFlow: ['NetCashProvidedByUsedInOperatingActivities'],
  capex: ['PaymentsToAcquirePropertyPlantAndEquipment'],
  longTermDebt: ['LongTermDebtNoncurrent', 'LongTermDebt'],
  shortTermDebt: ['LongTermDebtCurrent', 'DebtCurrent', 'CommercialPaper'],
  cash: ['CashAndCashEquivalentsAtCarryingValue'],
  equity: ['StockholdersEquity'],
  assets: ['Assets'],
  currentAssets: ['AssetsCurrent'],
  currentLiabilities: ['LiabilitiesCurrent'],
  interestExpense: ['InterestExpense'],
  epsDiluted: ['EarningsPerShareDiluted'],
};

/** Latest annual (10-K, full year) value for the first tag that has one. */
function latestAnnual(facts: CompanyFacts, tags: string[]): Fact | null {
  const g = facts.facts?.['us-gaap'] ?? {};
  let best: Fact | null = null;
  for (const tag of tags) {
    const units = g[tag]?.units;
    if (!units) continue;
    const list = units.USD ?? units['USD/shares'] ?? Object.values(units)[0] ?? [];
    for (const f of list) {
      if (f.form !== '10-K' || f.fp !== 'FY') continue;
      // flows (revenue, cash flow) must cover a full year, not a quarter reported inside the 10-K
      if (f.start && f.end && (Date.parse(f.end) - Date.parse(f.start)) / 86400000 < 300) continue;
      if (!best || (f.end ?? '') > (best.end ?? '') || ((f.end ?? '') === (best.end ?? '') && (f.filed ?? '') > (best.filed ?? ''))) best = f;
    }
    if (best) return best;
  }
  return best;
}

export function extractFinancials(facts: CompanyFacts): Financials {
  const get = (k: string) => latestAnnual(facts, TAGS[k]);
  const rev = get('revenue');
  const v = (k: string) => get(k)?.val ?? null;
  const ocf = v('operatingCashFlow');
  const capex = v('capex');
  const ltd = v('longTermDebt');
  const std = v('shortTermDebt');
  return {
    entityName: facts.entityName ?? '',
    fiscalYear: rev?.end ? Number(rev.end.slice(0, 4)) : null,
    filed: rev?.filed ?? null,
    revenue: rev?.val ?? null,
    grossProfit: v('grossProfit'),
    operatingIncome: v('operatingIncome'),
    netIncome: v('netIncome'),
    operatingCashFlow: ocf,
    capex,
    freeCashFlow: ocf !== null && capex !== null ? ocf - capex : null,
    totalDebt: ltd === null && std === null ? null : (ltd ?? 0) + (std ?? 0),
    cash: v('cash'),
    equity: v('equity'),
    assets: v('assets'),
    currentAssets: v('currentAssets'),
    currentLiabilities: v('currentLiabilities'),
    interestExpense: v('interestExpense'),
    epsDiluted: v('epsDiluted'),
  };
}

/** Which filing figures feed each ratio's calculator (numerator, denominator). */
export const RATIO_FIELDS: Record<string, [keyof Financials, keyof Financials]> = {
  'debt-to-equity': ['totalDebt', 'equity'],
  'current-ratio': ['currentAssets', 'currentLiabilities'],
  'cash-ratio': ['cash', 'currentLiabilities'],
  'net-margin': ['netIncome', 'revenue'],
  'gross-margin': ['grossProfit', 'revenue'],
  'operating-margin': ['operatingIncome', 'revenue'],
  roe: ['netIncome', 'equity'],
  roa: ['netIncome', 'assets'],
  'equity-ratio': ['equity', 'assets'],
  'interest-coverage': ['operatingIncome', 'interestExpense'],
  'asset-turnover': ['revenue', 'assets'],
};

/** Annualised volatility of daily returns, in %. */
export function volatility(closes: number[]): number | null {
  if (closes.length < 3) return null;
  const r: number[] = [];
  for (let i = 1; i < closes.length; i++) if (closes[i - 1] > 0) r.push(Math.log(closes[i] / closes[i - 1]));
  const m = r.reduce((a, b) => a + b, 0) / r.length;
  const varr = r.reduce((a, b) => a + (b - m) * (b - m), 0) / (r.length - 1);
  return Math.round(Math.sqrt(varr) * Math.sqrt(252) * 1000) / 10;
}

/** Biggest drop from a previous peak, as a negative %. */
export function maxDrawdown(closes: number[]): number | null {
  if (closes.length < 2) return null;
  let peak = closes[0];
  let worst = 0;
  for (const c of closes) {
    peak = Math.max(peak, c);
    if (peak > 0) worst = Math.min(worst, c / peak - 1);
  }
  return Math.round(worst * 1000) / 10;
}

export function money(v: number | null): string {
  if (v === null) return '–';
  const a = Math.abs(v);
  const s = v < 0 ? '−' : '';
  if (a >= 1e12) return `${s}$${(a / 1e12).toFixed(2)}T`;
  if (a >= 1e9) return `${s}$${(a / 1e9).toFixed(1)}B`;
  if (a >= 1e6) return `${s}$${(a / 1e6).toFixed(1)}M`;
  return `${s}$${Math.round(a).toLocaleString()}`;
}
