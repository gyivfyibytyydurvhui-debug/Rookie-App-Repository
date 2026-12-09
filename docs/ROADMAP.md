# Build status and next stages

## Done in this build (stages 1–5)

1. Foundations: Expo Router app, design tokens, UI kit, local store (guest mode), tested scoring logic.
2. Assessment (20 questions, calibration), baseline with share card, Learn (17 ratios, 3-question exercises), risk lesson.
3. Claim check as a four-step Test Card, Idea Readiness with simulated "to raise it" gains, optional Claude helper.
4. Groups: nominal-group decision room, rotating devil's advocate, private pass-the-phone votes, bias flags,
   second-chance meeting, affordable-loss paper decision, review with persevere / pivot / stop / test again,
   Learning Card and Brier calibration.
5. Markets: categories with risk meter, company screen from SEC filings, price statistics, data proxy.

## Next stages

| Stage | Weeks (of 14) | Work |
|---|---|---|
| 6 Accounts and sync | 5–8 | Supabase Auth: anonymous sign-in at first open, upgrade to email / Sign in with Apple. Move store to Postgres with row-level security per group. |
| 7 Real groups | 9–11 | Invite links (deep links `thesis://join/<code>`), each member votes on their own phone, Supabase Realtime reveal when the last vote arrives. |
| 8 Content | 9–11 | Grow the ratio library from 17 to 42; company picker for lesson calculators; more assessment items to rotate. |
| 9 Monetisation and polish | 11 | RevenueCat for Pro, accessibility pass (VoiceOver labels exist on all controls), analytics (PostHog), privacy policy. |
| 10 Release | 12–14 | EAS Build, TestFlight with 1–2 student clubs, App Store submission (education category, paper trading stated clearly, reviewer demo account). |

## User research to run (Topic 06, The Mom Test)

Five interviews with student investors about the last tip they acted on: what happened, what they checked,
who they asked. Record date, one quote, one insight. No names.
