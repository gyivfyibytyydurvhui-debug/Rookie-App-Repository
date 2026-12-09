# Thesis

**Evidence over hype.** An educational app that helps young investors and student investment clubs make
decisions based on evidence, not social-media tips.

> Learning tool. Not investment advice. All investing in Thesis is paper trading with simulated money.

**Live app:** _add your Netlify link here_ · **Course:** MNG304 Principles of Management and Entrepreneurship,
ISM University · **Challenge:** F3 "Investing because TikTok said so" (Topic 08)

---

## The problem

Young people and student investment clubs pick investments from TikTok tips and group chats. Decisions
follow hype and fear of missing out, not a plan or evidence.

**Evidence**

- US Gen Z investors: 48% learn mainly from social media, 50% invested out of FOMO, 55% hold crypto
  (FINRA Foundation and CFA Institute, 2023).
- Over 70% of popular finance TikTokers show no clear qualifications (Euronews).
- In UK regulator research, half of young investors said FOMO made them invest more than they planned
  (Financial Conduct Authority).

**From our own interviews**

> _"Add one real quote from a student you interviewed."_ (name optional, year of study)

**Who it is for:** university students aged 18–25 who invest from their phone, and student investment clubs.

## What Thesis does

| Feature | What the user does |
|---|---|
| Assessment | 20 questions with a confidence rating after each answer → Baseline Readiness score out of 100 (understanding, information habits, calibration, bias resistance) |
| Claim check | Turns a tip into "If X, then Y within Z", writes what would prove them wrong, tests it with ratios from real statements |
| Idea readiness | A score for how well-grounded the **person** is on one idea (never whether the investment is good), with concrete steps to raise it |
| Learn | 17 financial ratio lessons with calculators and 3-question exercises, plus a risk-and-uncertainty lesson |
| Markets | Company filings (SEC EDGAR), prices and price statistics, risk level for every category from indices to memecoins. No rankings, no picks |
| Group decisions | Evidence for and against, a rotating devil's advocate, private votes hidden until everyone has voted, bias flags, a paper decision and a review |

## Course theory inside the app

The course model works inside the screens, as steps, scores and warnings (MNG304 Topic 08, Experimentation
and Entrepreneurial Decision-Making).

| Course concept | Where the user sees it | Pattern |
|---|---|---|
| Decisions under risk and uncertainty (Knight) | Risk level on every category; a risk lesson unlocks high-risk paper trading; reviews judge the decision, not the profit | Steps |
| Hypotheses and falsifiability (Popper) | Claim check: "If X, then Y within Z" plus what would prove you wrong | Steps |
| Test Card and evidence strength (Bland and Osterwalder) | Every source is rated opinion → report → company record | Score |
| Overconfidence | Confidence vs accuracy (calibration); confidence vs evidence (confidence gap) | Score |
| Hidden traps: confirming evidence, anchoring, sunk cost (Hammond, Keeney and Raiffa) | Assessment scenarios, the honest check before deciding, bias flags | Warning |
| Herding and FOMO | 48-hour wait; private votes hidden until all have voted | Warning |
| Group decisions and groupthink (Janis); nominal group | Decision room: write alone, list evidence, devil's advocate, pre-mortem, private vote, second-chance meeting | Steps |
| Persevere, pivot or stop; Learning Card (Ries; Bland and Osterwalder) | Review compares the result with the pass mark set in advance | Steps |

Also used: Gartner Hype Cycle and "report or advert?" source checks (Topic 06), affordable loss (Topic 05),
self-determination theory for the streak design (Topic 03), "AI is plausible, not always true" for the optional
AI helper (Topic 09). Full map: [docs/THEORY.md](docs/THEORY.md).

## Screens

Assessment · Your baseline · Markets · Company financials · Category (memecoins) · Claim check · Learn ·
Ratio lesson · Readiness check · Group home · Decision room · Review

## Build log and AI use

- **Build log** (first prompt, biggest changes, what the AI got wrong and how we fixed it):
  [docs/BUILD_LOG.md](docs/BUILD_LOG.md)
- **AI-use declaration:** the app was built with Claude (Anthropic) as a coding assistant. The team chose the
  problem, the evidence, the course model and every design decision; we checked the AI's output with automated
  tests, a design audit, type checks and by testing the app in a phone-sized browser. The optional in-app helper
  uses the Claude API only to rewrite a user's tip as a hypothesis; it never judges investments.

## Run it yourself

You need Node.js (LTS) and, for your phone, the **Expo Go** app.

```bash
npm install
npx expo start      # press w for the web version, or scan the QR code with your phone
```

| Command | What it does |
|---|---|
| `npm test` | 23 unit tests: scoring, calibration, readiness, bias flags, exercises, filings, prices |
| `npm run audit:design` | Fails on colours outside the palette, emoji, gradients, advice-like wording or missing disclaimers |
| `npm run typecheck` | TypeScript check |
| `npm run package:web` | Builds `Thesis-website.zip` for drag-and-drop hosting on Netlify |

**Live market data (optional, free):** SEC EDGAR, Twelve Data, EODHD and CoinGecko through a Supabase
function that keeps API keys secret. Setup: [docs/DATA.md](docs/DATA.md). API keys never go in this
repository.

## Tech stack

Expo (React Native) with Expo Router and TypeScript · Supabase (database, Edge Functions) · Claude API ·
works on iOS, Android and the web.

## Project structure

| Path | What |
|---|---|
| `app/` | Screens |
| `src/components/` | UI kit and motion system |
| `src/logic/` | Scoring logic (tested) |
| `src/data/` | Assessment questions, ratio library, categories |
| `src/services/` | Market data and filing parser |
| `supabase/` | Data proxy, AI helper, database setup |
| `docs/` | Theory map, design decisions, data sources, roadmap, build log |

## Roadmap

Accounts and invite links so club members vote from their own phones, more ratio lessons (17 → 42), Pro
subscription, App Store release. Details: [docs/ROADMAP.md](docs/ROADMAP.md).

---

_Learning tool. Not investment advice._
