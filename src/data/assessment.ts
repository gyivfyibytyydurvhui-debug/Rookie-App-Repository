// The 20-question Baseline Readiness assessment. No market data is used.
// Dimensions: understanding (knowledge of statements), information habits and bias resistance.
// Calibration is measured on every question: confidence (0-100%) is compared with accuracy.
// Bias questions follow the "hidden traps" taught in MNG304 Topic 08, Part 5
// (Hammond, Keeney and Raiffa) plus herding, FOMO and loss aversion.

export type Dimension = 'understanding' | 'information' | 'bias';

export type Option = { label: string; score: number }; // score 100 = best answer

export type Question = {
  id: string;
  dimension: Dimension;
  prompt: string;
  options: Option[];
  explanation: string;
  concept?: string; // course concept tested, shown in the review
};

export const DIMENSION_LABEL: Record<Dimension, string> = {
  understanding: 'Understanding',
  information: 'Information habits',
  bias: 'Bias resistance',
};

export const QUESTIONS: Question[] = [
  // ---- Understanding (8) ----
  {
    id: 'u1',
    dimension: 'understanding',
    prompt: 'A company’s revenue is…',
    options: [
      { label: 'The money it brings in from sales, before costs', score: 100 },
      { label: 'The profit left after all costs', score: 0 },
      { label: 'I don’t know', score: 0 },
    ],
    explanation: 'Revenue is the top line: sales before any costs. Profit (net income) is what is left after costs.',
  },
  {
    id: 'u2',
    dimension: 'understanding',
    prompt: 'A net margin of 5% means the company…',
    options: [
      { label: 'Keeps about 5 of every 100 in sales as profit', score: 100 },
      { label: 'Grew its sales by 5%', score: 0 },
      { label: 'I don’t know', score: 0 },
    ],
    explanation: 'Net margin = net income ÷ revenue. 5% means 5 of every 100 in sales becomes profit.',
  },
  {
    id: 'u3',
    dimension: 'understanding',
    prompt: 'Free cash flow is usually calculated as…',
    options: [
      { label: 'Cash from operations minus capital spending', score: 100 },
      { label: 'Revenue minus net income', score: 0 },
      { label: 'I don’t know', score: 0 },
    ],
    explanation: 'Free cash flow = operating cash flow − capital expenditure: cash left after keeping the business running.',
  },
  {
    id: 'u4',
    dimension: 'understanding',
    prompt: 'A company has debt-to-equity of 2.0. Compared with one at 0.5, it relies…',
    options: [
      { label: 'More on borrowed money', score: 100 },
      { label: 'Less on borrowed money', score: 0 },
      { label: 'I don’t know', score: 0 },
    ],
    explanation: 'Debt-to-equity = total debt ÷ shareholders’ equity. 2.0 means 2 of debt for every 1 of owners’ money.',
  },
  {
    id: 'u5',
    dimension: 'understanding',
    prompt: 'A current ratio below 1.0 means…',
    options: [
      { label: 'Bills due within a year are larger than assets that turn into cash within a year', score: 100 },
      { label: 'The company is unprofitable', score: 0 },
      { label: 'I don’t know', score: 0 },
    ],
    explanation: 'Current ratio = current assets ÷ current liabilities. Below 1 can signal tight liquidity; it says nothing directly about profit.',
  },
  {
    id: 'u6',
    dimension: 'understanding',
    prompt: 'Company A has a P/E of 40 and company B a P/E of 15. This means…',
    options: [
      { label: 'Investors pay more for each unit of A’s current profit', score: 100 },
      { label: 'A is cheaper than B', score: 0 },
      { label: 'I don’t know', score: 0 },
    ],
    explanation: 'P/E = price ÷ earnings per share. A higher P/E means a higher price per unit of today’s profit, usually because of higher expectations.',
  },
  {
    id: 'u7',
    dimension: 'understanding',
    prompt: 'Where do you find the audited financial statements of a US-listed company?',
    options: [
      { label: 'In its annual report (10-K) filed with the SEC', score: 100 },
      { label: 'On the company’s social media accounts', score: 0 },
      { label: 'I don’t know', score: 0 },
    ],
    explanation: 'The 10-K is filed with the SEC and is free on EDGAR. It is a primary document.',
    concept: 'Evidence strength (Topic 08, Part 8)',
  },
  {
    id: 'u8',
    dimension: 'understanding',
    prompt: 'Revenue rose 30% but net income fell. The most likely reason is…',
    options: [
      { label: 'Costs grew faster than revenue', score: 100 },
      { label: 'The share price fell', score: 0 },
      { label: 'I don’t know', score: 0 },
    ],
    explanation: 'Net income = revenue − costs. If costs grow faster than sales, profit can fall while sales rise.',
  },

  // ---- Information habits (6) ----
  {
    id: 'i1',
    dimension: 'information',
    prompt: 'A finfluencer posts a stock pick. What do you check first?',
    options: [
      { label: 'Whether they disclose being paid, and what data they use', score: 100 },
      { label: 'How many followers and likes they have', score: 0 },
      { label: 'Whether my friends liked the video', score: 0 },
    ],
    explanation: 'Popularity is not evidence. Ask: who paid, what data, when, and does the author sell it? ("Report or advert?", Topic 06).',
    concept: 'Report or advert? (Topic 06)',
  },
  {
    id: 'i2',
    dimension: 'information',
    prompt: 'Before making a decision about an investment idea, you look for…',
    options: [
      { label: 'At least two independent sources, including one primary document', score: 100 },
      { label: 'One detailed video that explains it well', score: 30 },
      { label: 'What most people in my group chat think', score: 0 },
    ],
    explanation: 'Independent sources protect against one person’s mistake or agenda. Primary documents (filings) are the strongest evidence.',
    concept: 'Evidence-based management (Topic 08, Part 3)',
  },
  {
    id: 'i3',
    dimension: 'information',
    prompt: 'A free “trend report” says a coin will rise. It was published by a company that sells that coin. You…',
    options: [
      { label: 'Treat it as an advert until you know the data behind it', score: 100 },
      { label: 'Trust it because it is a report, not a video', score: 0 },
      { label: 'Share it with friends to see what they think', score: 0 },
    ],
    explanation: 'Many trend reports are marketing. Check who paid, what data, when, and whether the author sells it.',
    concept: 'Report or advert? (Topic 06)',
  },
  {
    id: 'i4',
    dimension: 'information',
    prompt: 'Which is the strongest evidence about a company’s sales last year?',
    options: [
      { label: 'The revenue figure in its filed annual report', score: 100 },
      { label: 'The CEO saying in an interview that sales were “amazing”', score: 30 },
      { label: 'A popular thread saying everyone is buying the product', score: 0 },
    ],
    explanation: 'Recorded, audited figures beat what people say. The course calls this the evidence ladder: say → do → pay.',
    concept: 'Evidence strength (Topic 08, Part 8)',
  },
  {
    id: 'i5',
    dimension: 'information',
    prompt: 'You find a convincing article about a company. It is from 2021. You…',
    options: [
      { label: 'Check the latest filing before relying on it', score: 100 },
      { label: 'Use it: good analysis does not go out of date', score: 0 },
      { label: 'I don’t know', score: 0 },
    ],
    explanation: 'Old information can be wrong today. Always check the date and the latest primary data.',
  },
  {
    id: 'i6',
    dimension: 'information',
    prompt: 'Everyone in your club chat agrees an idea is great. The best next step is…',
    options: [
      { label: 'Ask someone outside the group to argue against it', score: 100 },
      { label: 'Decide quickly while everyone agrees', score: 0 },
      { label: 'Post more articles that support it', score: 0 },
    ],
    explanation: 'Agreement in a close group can be groupthink. Janis recommends outside challengers and a devil’s advocate.',
    concept: 'Groupthink (Topic 08, Part 6)',
  },

  // ---- Bias resistance (6) ----
  {
    id: 'b1',
    dimension: 'bias',
    prompt: 'A stock rose 40% this week and everyone online is buying. You…',
    options: [
      { label: 'Wait 48 hours and write down a testable hypothesis first', score: 100 },
      { label: 'Buy a small amount now so you don’t miss out', score: 20 },
      { label: 'Buy now: it is clearly going up', score: 0 },
    ],
    explanation: 'Fear of missing out pushes people to act fast. A waiting rule and a written hypothesis slow the decision down.',
    concept: 'FOMO and herding',
  },
  {
    id: 'b2',
    dimension: 'bias',
    prompt: 'In a club meeting, nine of ten members vote “yes” out loud before your turn. Your evidence says “no”. You…',
    options: [
      { label: 'Vote what your evidence says and suggest private votes next time', score: 100 },
      { label: 'Vote “yes”: nine people can’t all be wrong', score: 0 },
      { label: 'Abstain to avoid conflict', score: 20 },
    ],
    explanation: 'Open voting invites herding and self-censorship. Nominal groups vote privately so every judgement stays independent.',
    concept: 'Nominal group, groupthink (Topic 08, Part 6)',
  },
  {
    id: 'b3',
    dimension: 'bias',
    prompt: 'You believe a stock will rise. When you research it, you search for…',
    options: [
      { label: 'The strongest arguments that it will fall', score: 100 },
      { label: '“Why this stock will go up”', score: 0 },
      { label: 'Videos from people I already follow', score: 10 },
    ],
    explanation: 'Seeking only what supports you is the confirming-evidence trap. Look for what would prove you wrong.',
    concept: 'Confirming evidence (Topic 08, Part 5)',
  },
  {
    id: 'b4',
    dimension: 'bias',
    prompt: 'Your paper investment is down 30%. You wrote a rule to exit if it fell 25%. You…',
    options: [
      { label: 'Follow the rule you set before', score: 100 },
      { label: 'Hold until it gets back to what you paid', score: 0 },
      { label: 'Buy more so the average price is lower', score: 0 },
    ],
    explanation: 'Waiting to “get back to even” is loss aversion and sunk cost. A rule set in advance protects against escalation of commitment.',
    concept: 'Escalation of commitment (Topic 08, Part 5)',
  },
  {
    id: 'b5',
    dimension: 'bias',
    prompt: 'An influencer says a stock trading at 100 has a “target of 500”. How should that number affect you?',
    options: [
      { label: 'Not at all until I see the data behind it', score: 100 },
      { label: 'Even if 500 is too high, 300 seems realistic', score: 0 },
      { label: 'I don’t know', score: 0 },
    ],
    explanation: 'Adjusting from someone else’s number is anchoring: the first figure pulls your estimate even when it has no basis.',
    concept: 'Anchoring (Topic 08, Part 5)',
  },
  {
    id: 'b6',
    dimension: 'bias',
    prompt: 'You won three paper trades in a row. What does that tell you?',
    options: [
      { label: 'Little, until I check whether my hypotheses held or I was lucky', score: 100 },
      { label: 'I have a talent for picking winners', score: 0 },
      { label: 'I should take bigger positions', score: 0 },
    ],
    explanation: 'Under uncertainty a poor decision can win and a good one can lose. Judge the decision, not only the result.',
    concept: 'Overconfidence; decisions under uncertainty (Topic 08)',
  },
];

// Order: understanding first so that question 4 is the debt-to-equity question shown in the design.
export const QUESTION_COUNT = QUESTIONS.length;
