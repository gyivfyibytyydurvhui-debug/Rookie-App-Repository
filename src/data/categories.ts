import type { Tone } from '../theme';

export type CategoryId = 'indices' | 'etfs' | 'tech' | 'crypto' | 'memecoins';

export type Category = {
  id: CategoryId;
  name: string;
  subtitle: string;
  risk: 'Moderate' | 'High' | 'Very high' | 'Extreme';
  level: 2 | 3 | 4 | 5; // 1-5 on the risk meter
  tone: Tone;
  condition: string; // Knight: can the odds be estimated?
  whatItIs: string;
  wrong: string[];
  evidence: string[];
  needsRiskLesson: boolean;
};

export const CATEGORIES: Category[] = [
  {
    id: 'indices',
    name: 'Indices',
    subtitle: 'S&P 500, Nasdaq-100',
    risk: 'Moderate',
    level: 2,
    tone: 'neutral',
    condition: 'Closer to risk: decades of price history let you estimate how often and how far they fall.',
    whatItIs: 'A basket that tracks many large companies at once, so no single company decides the result.',
    wrong: ['Falls of 30% or more have happened several times', 'Recoveries can take years', 'Concentrated in a few large companies'],
    evidence: ['1-year volatility', 'Biggest drop from peak', 'Fees of the fund that tracks it'],
    needsRiskLesson: false,
  },
  {
    id: 'etfs',
    name: 'ETFs',
    subtitle: 'Broad, bond and commodity funds',
    risk: 'Moderate',
    level: 2,
    tone: 'neutral',
    condition: 'Mostly risk: broad funds have long histories; narrow or new themes do not.',
    whatItIs: 'A fund traded like a share. It can hold an index, bonds, gold or a narrow theme.',
    wrong: ['Narrow theme ETFs can fall hard', 'Fees eat returns over time', 'Leveraged ETFs lose value in choppy markets'],
    evidence: ['Factsheet: what it holds', 'Yearly fee', 'Tracking difference vs its index'],
    needsRiskLesson: false,
  },
  {
    id: 'tech',
    name: 'Tech stocks',
    subtitle: 'Single companies, filings included',
    risk: 'High',
    level: 3,
    tone: 'caution',
    condition: 'Between risk and uncertainty: the company files real statements, but one company’s future is hard to price.',
    whatItIs: 'Shares of one company. The result depends on that company alone.',
    wrong: ['High expectations can already be in the price', 'One bad quarter can move the price sharply', 'Competition changes fast'],
    evidence: ['Revenue, net income and free cash flow from the 10-K', 'Debt-to-equity', 'P/E against its own history'],
    needsRiskLesson: false,
  },
  {
    id: 'crypto',
    name: 'Crypto',
    subtitle: 'Paper trading after risk lesson',
    risk: 'Very high',
    level: 4,
    tone: 'red',
    condition: 'Mostly uncertainty: short histories, no cash flows to measure, prices driven by sentiment.',
    whatItIs: 'Digital tokens on a blockchain. There are no company statements behind most of them.',
    wrong: ['Drops of 70% or more have happened', 'Exchanges can fail', 'Prices move on sentiment and news'],
    evidence: ['1-year volatility', 'Biggest drop from peak', 'Trading volume and liquidity'],
    needsRiskLesson: true,
  },
  {
    id: 'memecoins',
    name: 'Memecoins',
    subtitle: 'Solana and others · lesson first',
    risk: 'Extreme',
    level: 5,
    tone: 'solidRed',
    condition: 'Uncertainty: even the possible outcomes are unclear, and the odds cannot be estimated.',
    whatItIs: 'Tokens priced by attention and community, not revenue. There are no financial statements to read.',
    wrong: [
      'Price can fall near zero and stay there',
      'Low liquidity: selling can be hard',
      'A few wallets often hold most supply',
      'Scams and rug pulls are common',
    ],
    evidence: ['Holder concentration', '24h trading volume', 'Biggest drop from peak', 'Token age and supply'],
    needsRiskLesson: true,
  },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
