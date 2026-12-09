// Ratio library. The MVP ships 17 ratios across the five groups and grows towards 42.
// Calculator defaults are EXAMPLE figures and are labelled as such in the UI until the
// Markets data layer fills them from a real filing (see src/services/marketData.ts).

export type RatioGroup = 'profitability' | 'liquidity' | 'leverage' | 'valuation' | 'efficiency';

export const GROUP_LABEL: Record<RatioGroup, string> = {
  profitability: 'Profitability',
  liquidity: 'Liquidity',
  leverage: 'Leverage',
  valuation: 'Valuation',
  efficiency: 'Efficiency',
};

export type RatioInput = { key: string; label: string; example: number; exercise: number };

export type Ratio = {
  id: string;
  name: string;
  group: RatioGroup;
  minutes: number;
  short: string; // the formula in words, e.g. "D/E"
  numerator: string;
  denominator: string;
  inputs: [RatioInput, RatioInput];
  unit: 'x' | '%';
  meaning: string;
  interpretation: string;
  higherMeans: string;
  limits: string;
  check: { prompt: string; options: string[]; correct: number; why: string };
};

const r = (x: Ratio) => x;

export const RATIOS: Ratio[] = [
  // ---------- Leverage ----------
  r({
    id: 'debt-to-equity',
    name: 'Debt-to-equity',
    group: 'leverage',
    minutes: 4,
    short: 'D/E',
    numerator: 'Total debt',
    denominator: 'Shareholders’ equity',
    inputs: [
      { key: 'a', label: 'Total debt', example: 120, exercise: 300 },
      { key: 'b', label: 'Equity', example: 80, exercise: 150 },
    ],
    unit: 'x',
    meaning: 'How much the company borrows for every 1 of its owners’ money.',
    interpretation: 'Above 1 means more debt than equity. Debt raises returns in good years and risk in bad ones.',
    higherMeans: 'The company relies more on borrowed money',
    limits: 'What counts as high depends on the industry. Banks and utilities normally run far higher than software firms, so compare within one industry.',
    check: {
      prompt: 'Two companies both have D/E of 1.8. One is a utility, one is a software firm. What should you do?',
      options: ['Compare each with others in its own industry', 'Conclude both are equally risky', 'Ignore D/E for both'],
      correct: 0,
      why: 'Normal debt levels differ by industry, so the same number can be ordinary for one and high for another.',
    },
  }),
  r({
    id: 'interest-coverage',
    name: 'Interest coverage',
    group: 'leverage',
    minutes: 4,
    short: 'EBIT / interest',
    numerator: 'Operating profit (EBIT)',
    denominator: 'Interest expense',
    inputs: [
      { key: 'a', label: 'Operating profit (EBIT)', example: 50, exercise: 30 },
      { key: 'b', label: 'Interest expense', example: 10, exercise: 12 },
    ],
    unit: 'x',
    meaning: 'How many times operating profit covers the interest the company must pay.',
    interpretation: 'Below about 1.5 means a small drop in profit could make interest hard to pay.',
    higherMeans: 'Interest payments are easier to afford',
    limits: 'Profit can swing from year to year, and EBIT is not cash. Check several years.',
    check: {
      prompt: 'Coverage was 6x last year, but profits are very seasonal. What is the best next step?',
      options: ['Look at coverage over several years', 'Assume 6x is permanent', 'Use revenue instead of EBIT'],
      correct: 0,
      why: 'One year can be unusual. Several years show whether coverage is stable.',
    },
  }),
  r({
    id: 'net-debt-ebitda',
    name: 'Net debt to EBITDA',
    group: 'leverage',
    minutes: 5,
    short: 'Net debt / EBITDA',
    numerator: 'Net debt (debt − cash)',
    denominator: 'EBITDA',
    inputs: [
      { key: 'a', label: 'Net debt', example: 90, exercise: 200 },
      { key: 'b', label: 'EBITDA', example: 45, exercise: 50 },
    ],
    unit: 'x',
    meaning: 'Roughly how many years of operating earnings it would take to repay net debt.',
    interpretation: 'Higher means heavier debt relative to earnings. Negative means more cash than debt.',
    higherMeans: 'Debt is heavier relative to earnings',
    limits: 'EBITDA ignores capital spending, interest and taxes, so it flatters capital-heavy firms.',
    check: {
      prompt: 'A company’s net debt is negative. What does that mean?',
      options: ['It holds more cash than debt', 'It is losing money', 'The ratio was calculated wrongly'],
      correct: 0,
      why: 'Net debt = debt − cash. If cash is larger, net debt is negative.',
    },
  }),
  r({
    id: 'equity-ratio',
    name: 'Equity ratio',
    group: 'leverage',
    minutes: 3,
    short: 'Equity / assets',
    numerator: 'Shareholders’ equity',
    denominator: 'Total assets',
    inputs: [
      { key: 'a', label: 'Equity', example: 80, exercise: 120 },
      { key: 'b', label: 'Total assets', example: 200, exercise: 400 },
    ],
    unit: '%',
    meaning: 'The share of the company’s assets financed by its owners rather than by creditors.',
    interpretation: 'A higher share means more of the business is owned outright.',
    higherMeans: 'More of the assets are financed by owners',
    limits: 'Book equity can be far from market value, and share buybacks reduce it.',
    check: {
      prompt: 'A company bought back many shares and its equity ratio fell. What happened?',
      options: ['Buybacks reduced book equity', 'The company became unprofitable', 'Its assets doubled'],
      correct: 0,
      why: 'Buybacks pay cash to owners and reduce equity on the balance sheet.',
    },
  }),

  // ---------- Liquidity ----------
  r({
    id: 'current-ratio',
    name: 'Current ratio',
    group: 'liquidity',
    minutes: 3,
    short: 'CA / CL',
    numerator: 'Current assets',
    denominator: 'Current liabilities',
    inputs: [
      { key: 'a', label: 'Current assets', example: 150, exercise: 90 },
      { key: 'b', label: 'Current liabilities', example: 100, exercise: 120 },
    ],
    unit: 'x',
    meaning: 'Whether assets that turn into cash within a year cover bills due within a year.',
    interpretation: 'Below 1 can signal tight liquidity; far above 2 can mean idle cash or slow stock.',
    higherMeans: 'Short-term bills are better covered',
    limits: 'Includes inventory that may be hard to sell quickly. The quick ratio is stricter.',
    check: {
      prompt: 'Most of a retailer’s current assets are unsold stock. Which ratio is the stricter check?',
      options: ['Quick ratio', 'P/E', 'Net margin'],
      correct: 0,
      why: 'The quick ratio leaves out inventory, which may not turn into cash fast.',
    },
  }),
  r({
    id: 'quick-ratio',
    name: 'Quick ratio',
    group: 'liquidity',
    minutes: 3,
    short: '(CA − inventory) / CL',
    numerator: 'Current assets − inventory',
    denominator: 'Current liabilities',
    inputs: [
      { key: 'a', label: 'Current assets − inventory', example: 110, exercise: 60 },
      { key: 'b', label: 'Current liabilities', example: 100, exercise: 80 },
    ],
    unit: 'x',
    meaning: 'Whether the company could pay short-term bills without selling inventory.',
    interpretation: 'Around 1 or above is usually comfortable.',
    higherMeans: 'Bills can be paid without selling stock',
    limits: 'Receivables are included but may be slow to collect.',
    check: {
      prompt: 'Why is the quick ratio usually lower than the current ratio?',
      options: ['It leaves out inventory', 'It includes long-term debt', 'It uses share price'],
      correct: 0,
      why: 'Removing inventory from current assets makes the top of the ratio smaller.',
    },
  }),
  r({
    id: 'cash-ratio',
    name: 'Cash ratio',
    group: 'liquidity',
    minutes: 3,
    short: 'Cash / CL',
    numerator: 'Cash and equivalents',
    denominator: 'Current liabilities',
    inputs: [
      { key: 'a', label: 'Cash and equivalents', example: 40, exercise: 30 },
      { key: 'b', label: 'Current liabilities', example: 100, exercise: 60 },
    ],
    unit: 'x',
    meaning: 'How much of the short-term bills could be paid with cash today.',
    interpretation: 'The strictest liquidity test. Few healthy firms keep it above 1.',
    higherMeans: 'More bills could be paid with cash today',
    limits: 'Very high cash can mean money is not being put to work.',
    check: {
      prompt: 'A healthy company has a cash ratio of 0.4. Is that a problem on its own?',
      options: ['Not necessarily: many healthy firms run below 1', 'Yes: it will go bankrupt', 'Yes: it means losses'],
      correct: 0,
      why: 'Firms also pay bills from incoming sales, so a cash ratio below 1 is common.',
    },
  }),

  // ---------- Profitability ----------
  r({
    id: 'gross-margin',
    name: 'Gross margin',
    group: 'profitability',
    minutes: 3,
    short: 'Gross profit / revenue',
    numerator: 'Gross profit',
    denominator: 'Revenue',
    inputs: [
      { key: 'a', label: 'Gross profit', example: 60, exercise: 45 },
      { key: 'b', label: 'Revenue', example: 150, exercise: 180 },
    ],
    unit: '%',
    meaning: 'The share of each sale left after the direct cost of making it.',
    interpretation: 'Software often runs 70%+; supermarkets often below 30%.',
    higherMeans: 'More of each sale is left after direct costs',
    limits: 'Ignores overheads such as marketing and research.',
    check: {
      prompt: 'A supermarket has a 25% gross margin and a software firm 80%. Which is “better”?',
      options: ['Neither by itself: industries differ', 'The software firm', 'The supermarket'],
      correct: 0,
      why: 'Margins reflect the business model. Compare companies in the same industry.',
    },
  }),
  r({
    id: 'operating-margin',
    name: 'Operating margin',
    group: 'profitability',
    minutes: 3,
    short: 'EBIT / revenue',
    numerator: 'Operating profit (EBIT)',
    denominator: 'Revenue',
    inputs: [
      { key: 'a', label: 'Operating profit', example: 30, exercise: 18 },
      { key: 'b', label: 'Revenue', example: 150, exercise: 120 },
    ],
    unit: '%',
    meaning: 'Profit from the core business, before interest and tax, per unit of sales.',
    interpretation: 'Shows how efficiently the business turns sales into operating profit.',
    higherMeans: 'The core business keeps more of each sale',
    limits: 'One-off costs can distort a single year.',
    check: {
      prompt: 'Operating margin jumped because the firm sold a building. What should you do?',
      options: ['Adjust for the one-off gain', 'Treat it as the new normal', 'Ignore operating margin'],
      correct: 0,
      why: 'One-off items do not repeat, so they say little about the core business.',
    },
  }),
  r({
    id: 'net-margin',
    name: 'Net margin',
    group: 'profitability',
    minutes: 3,
    short: 'Net income / revenue',
    numerator: 'Net income',
    denominator: 'Revenue',
    inputs: [
      { key: 'a', label: 'Net income', example: 15, exercise: 8 },
      { key: 'b', label: 'Revenue', example: 150, exercise: 200 },
    ],
    unit: '%',
    meaning: 'The share of each sale that ends up as profit after all costs.',
    interpretation: '5% means 5 of every 100 in sales becomes profit.',
    higherMeans: 'More of each sale becomes profit',
    limits: 'Taxes, interest and one-off items affect it, so compare several years.',
    check: {
      prompt: 'Revenue doubled but net margin fell from 10% to 4%. What does this suggest?',
      options: ['Costs grew faster than sales', 'The company became more efficient', 'Nothing important'],
      correct: 0,
      why: 'A falling margin with rising sales means each sale now keeps less profit.',
    },
  }),
  r({
    id: 'roe',
    name: 'Return on equity',
    group: 'profitability',
    minutes: 4,
    short: 'Net income / equity',
    numerator: 'Net income',
    denominator: 'Shareholders’ equity',
    inputs: [
      { key: 'a', label: 'Net income', example: 15, exercise: 24 },
      { key: 'b', label: 'Equity', example: 80, exercise: 120 },
    ],
    unit: '%',
    meaning: 'Profit earned for every unit of owners’ money.',
    interpretation: 'Higher is better, but check how it was achieved.',
    higherMeans: 'Owners’ money earns more profit',
    limits: 'Debt can inflate ROE: borrowing shrinks equity and pushes ROE up while raising risk.',
    check: {
      prompt: 'Two firms have ROE of 25%. One has D/E of 0.2, the other 4.0. What differs?',
      options: ['The second takes far more debt risk to get there', 'Nothing: ROE is the same', 'The first is cheaper'],
      correct: 0,
      why: 'High debt makes equity small, which can inflate ROE.',
    },
  }),
  r({
    id: 'roa',
    name: 'Return on assets',
    group: 'profitability',
    minutes: 3,
    short: 'Net income / assets',
    numerator: 'Net income',
    denominator: 'Total assets',
    inputs: [
      { key: 'a', label: 'Net income', example: 15, exercise: 10 },
      { key: 'b', label: 'Total assets', example: 200, exercise: 250 },
    ],
    unit: '%',
    meaning: 'Profit earned for every unit of assets the company controls.',
    interpretation: 'Less affected by debt than ROE.',
    higherMeans: 'Assets are used more profitably',
    limits: 'Asset-heavy industries naturally show lower ROA.',
    check: {
      prompt: 'Why can ROA be fairer than ROE when comparing two firms?',
      options: ['Debt affects it less', 'It uses share price', 'It ignores profit'],
      correct: 0,
      why: 'ROA divides by all assets, however they were financed.',
    },
  }),

  // ---------- Valuation ----------
  r({
    id: 'pe',
    name: 'P/E',
    group: 'valuation',
    minutes: 4,
    short: 'Price / EPS',
    numerator: 'Share price',
    denominator: 'Earnings per share',
    inputs: [
      { key: 'a', label: 'Share price', example: 60, exercise: 90 },
      { key: 'b', label: 'Earnings per share', example: 3, exercise: 2 },
    ],
    unit: 'x',
    meaning: 'How much investors pay for each unit of the company’s yearly profit per share.',
    interpretation: 'A high P/E means high expectations are already in the price.',
    higherMeans: 'Investors pay more for today’s profit',
    limits: 'Meaningless when earnings are tiny or negative, and earnings can be one-off.',
    check: {
      prompt: 'A company has a P/E of 200. What is the most careful reading?',
      options: ['Very high growth is already expected in the price', 'It is a bargain', 'It has no debt'],
      correct: 0,
      why: 'A high P/E means investors expect profits to grow a lot. If they don’t, the price can fall.',
    },
  }),
  r({
    id: 'ps',
    name: 'Price-to-sales',
    group: 'valuation',
    minutes: 3,
    short: 'Market cap / revenue',
    numerator: 'Market value',
    denominator: 'Revenue',
    inputs: [
      { key: 'a', label: 'Market value', example: 900, exercise: 1200 },
      { key: 'b', label: 'Revenue', example: 150, exercise: 100 },
    ],
    unit: 'x',
    meaning: 'How much investors pay for each unit of sales.',
    interpretation: 'Useful when there is no profit yet; very high values need very fast growth.',
    higherMeans: 'Investors pay more for each unit of sales',
    limits: 'Ignores profit entirely: sales that lose money look the same as profitable sales.',
    check: {
      prompt: 'Why is P/S used for young companies with no profit?',
      options: ['P/E cannot be calculated without profit', 'P/S is always more accurate', 'Sales never change'],
      correct: 0,
      why: 'With zero or negative earnings, P/E has no meaning, so sales are used instead.',
    },
  }),
  r({
    id: 'fcf-yield',
    name: 'Free cash flow yield',
    group: 'valuation',
    minutes: 4,
    short: 'FCF / market cap',
    numerator: 'Free cash flow',
    denominator: 'Market value',
    inputs: [
      { key: 'a', label: 'Free cash flow', example: 45, exercise: 30 },
      { key: 'b', label: 'Market value', example: 900, exercise: 1000 },
    ],
    unit: '%',
    meaning: 'Cash the business generates each year as a share of what the whole company costs.',
    interpretation: 'Higher means more cash per unit paid.',
    higherMeans: 'More cash is generated per unit of price',
    limits: 'Free cash flow is lumpy; one big investment year can make it negative.',
    check: {
      prompt: 'FCF yield is negative this year because of a big new factory. Best reading?',
      options: ['Check several years before judging', 'The company is failing', 'FCF yield is useless'],
      correct: 0,
      why: 'Large investments make single years misleading.',
    },
  }),

  // ---------- Efficiency ----------
  r({
    id: 'asset-turnover',
    name: 'Asset turnover',
    group: 'efficiency',
    minutes: 3,
    short: 'Revenue / assets',
    numerator: 'Revenue',
    denominator: 'Total assets',
    inputs: [
      { key: 'a', label: 'Revenue', example: 150, exercise: 300 },
      { key: 'b', label: 'Total assets', example: 200, exercise: 150 },
    ],
    unit: 'x',
    meaning: 'How much in sales each unit of assets produces.',
    interpretation: 'Retailers turn assets fast; utilities slowly.',
    higherMeans: 'Assets produce more sales',
    limits: 'Compare within an industry; business models differ hugely.',
    check: {
      prompt: 'A supermarket has turnover of 2.5x and a power company 0.3x. What explains it?',
      options: ['Different business models', 'The power company is badly run', 'An error in the data'],
      correct: 0,
      why: 'Power plants need huge assets per unit of sales; shops do not.',
    },
  }),
  r({
    id: 'inventory-turnover',
    name: 'Inventory turnover',
    group: 'efficiency',
    minutes: 3,
    short: 'COGS / inventory',
    numerator: 'Cost of goods sold',
    denominator: 'Average inventory',
    inputs: [
      { key: 'a', label: 'Cost of goods sold', example: 90, exercise: 120 },
      { key: 'b', label: 'Average inventory', example: 15, exercise: 40 },
    ],
    unit: 'x',
    meaning: 'How many times a year the company sells through its stock.',
    interpretation: 'Falling turnover can mean products are not selling.',
    higherMeans: 'Stock sells through faster',
    limits: 'Seasonal stock levels distort it; use an average.',
    check: {
      prompt: 'Inventory turnover fell from 8x to 4x. What could it signal?',
      options: ['Products are selling more slowly', 'Sales doubled', 'Debt fell'],
      correct: 0,
      why: 'Stock is sitting longer before it is sold.',
    },
  }),
];

export function computeRatio(ratio: Ratio, a: number, b: number): number | null {
  if (!isFinite(a) || !isFinite(b) || b === 0) return null;
  const v = a / b;
  return ratio.unit === '%' ? v * 100 : v;
}

export function formatRatio(ratio: Ratio, v: number | null): string {
  if (v === null) return '–';
  if (ratio.unit === '%') return `${Math.round(v * 10) / 10}%`;
  return `${Math.round(v * 100) / 100}`;
}

export const ratioById = (id: string) => RATIOS.find((x) => x.id === id);

export const RISK_LESSON_ID = 'risk-and-uncertainty';
