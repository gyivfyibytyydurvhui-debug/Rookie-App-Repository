# Thesis

An educational app that helps young investors and student investment clubs decide on evidence, not hype.
Expo (React Native) + Expo Router, TypeScript, Supabase Edge Functions, Claude API. Paper trading only.
Learning tool. Not investment advice.

## Run it on your phone (first time)

You need: Node.js LTS, and the **Expo Go** app on your phone.

```bash
cd thesis-app
npm install          # installs the exact versions this build was tested with (Expo SDK 58)
npx expo start       # scan the QR code with your phone's camera (iOS) or Expo Go (Android)
```

Press `w` in the terminal to open the web version. If Expo Go on your phone asks for a newer SDK,
run `npx expo install --fix` to move every library to matching versions.

Everything works offline in guest mode: assessment, baseline, Learn, claim check, readiness, groups
(pass-the-phone voting) and reviews. Data is saved on the phone.

## Turn on live market data (free)

US filings (SEC), US prices (Twelve Data), European prices (EODHD) and crypto (CoinGecko), through a
Supabase function that keeps keys secret and caches one call per symbol per day. Step-by-step setup:
**docs/DATA.md**. Without it, the phone app still reads SEC filings and crypto directly; stock prices show
`[placeholders]`.

Claude helper (optional): `supabase secrets set ANTHROPIC_API_KEY=...`, deploy `hypothesis-helper`,
set `EXPO_PUBLIC_AI_HELPER_URL`. Never put secret keys in `.env`: `EXPO_PUBLIC_` values ship inside the app.

## Check the build

```bash
npm test             # 23 unit tests: scoring, calibration, readiness, bias flags, exercises, filings
npm run audit:design # fails on colours outside the palette, emoji, gradients, dark mode,
                     # advice-like wording, missing disclaimers or missing agreed screen text
npm run typecheck    # real TypeScript check
```

## Where things are

| Path | What |
|---|---|
| `app/` | Screens (Expo Router). The 11 design screens map to `assessment`, `baseline`, `(tabs)/markets`, `company/[ticker]`, `category/[id]`, `claim/new`, `(tabs)/learn`, `lesson/[id]`, `idea/[id]`, `group/[id]`, `group/[id]/idea/[ideaId]` |
| `src/theme.ts` | Design tokens from the canvas |
| `src/components/ui.tsx` | Shared UI kit |
| `src/logic/` | Pure scoring logic (tested) |
| `src/data/` | Assessment questions, ratio library, categories |
| `src/services/` | Market data layer and filing parser |
| `supabase/functions/` | `market-data` proxy and `hypothesis-helper` (Claude API) |
| `docs/` | Theory map, design decisions, data sources, roadmap, build log |
