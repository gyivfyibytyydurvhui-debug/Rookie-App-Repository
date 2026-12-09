# Build log and critique log

MNG304 Topic 09 asks for a critique log: what the AI produced, what was wrong, what we changed.
This build was written with Claude. These are the problems found by its own checks and fixed.

| Check | What was wrong | Fix |
|---|---|---|
| Design audit | The assessment's "How sure are you?" label came from a component default, so the agreed text was not visible in the screen file | Passed the label explicitly |
| Type check | Company lookup could read the SEC ticker list before TypeScript could prove it was loaded | Rewrote the cache read so the value is always defined |
| Filing parser review | A 10-K also contains quarterly values; the first version could have shown a quarter as the yearly revenue | Only full-year periods (300+ days) count; unit test added |
| Design review | "Ready" chip colours did not match the canvas (67 green, 41 caution, 18 red) | One shared threshold function for status and chip colour |
| Content review | Calling every looked-up company a "Tech stock" would be false | Label changed to "Single stock" |
| Theory review | "Learn from real market outcomes" taught outcome bias | Review judges hypothesis, evidence and calibration; profit shown last and labelled "not the score" |
| Theory review | Assessment slider started at 80% as in the mock-up, which anchors answers | Starts at 50% |
| Honesty review | Calculator example numbers could be mistaken for a real company | Labelled "Example figures" with a "Fill from a real filing" option |
| Code structure | A constant was exported from a route file (Expo Router treats route files as screens) | Moved to the store module |

## Second pass: real libraries and a real browser

Installed Expo SDK 58 (React Native 0.88, React 19.3), ran the real TypeScript check, built the web
version and clicked through every main flow in headless Chrome on a 390×844 screen.

| Check | What was wrong | Fix |
|---|---|---|
| Real type check | Tab-bar icon colour type did not match React Navigation's | Typed the icon colour as `ColorValue` |
| Real type check | Tests lacked Node type definitions | Added `@types/node` |
| Browser screenshots | Focused text fields showed a thick black browser outline (not in the design) | Focus ring uses the accent colour |
| Browser screenshots | "1 sources" | Correct singular and plural |
| Browser screenshots | A vote with no evidence raised no flag | New flag: "The group voted with no evidence at all" (+ test) |
| Browser screenshots | Calibration 0.25 (a coin flip) shown in green | Green only when better than a coin flip |
| Browser screenshots | Dates like 3/9/2027 are ambiguous in Europe | Dates shown as "9 Mar 2027" |
| Offline test | Company screen without data access | Shows the design's placeholders and a clear message; no crash |

Not testable in this environment: live SEC EDGAR and CoinGecko calls (the sandbox only allows package
servers). The filing parser is unit-tested with sample data.

## Live data stage

| Check | What was wrong | Fix |
|---|---|---|
| Unit test | US share classes (BRK.B) were routed as European because of the dot | Only 2+ letter suffixes count as exchanges |
| Screenshot | European companies showed an empty "SEC EDGAR" filing card | Hidden for European tickers; price sections shown instead |
| Simulation | Ran the real server function against fake provider responses: routing, ETF stand-in for indices, one provider call per symbol thanks to the cache | Passed |

## Motion stage

Added a small motion system (src/components/motion.tsx): screens fade and glide in, assessment questions,
claim-check steps and exercise questions slide in like cards, answers cascade, buttons and chips press down
with a spring, scores count up, bars fill, and phones get haptic taps (success and warning on answers).
Everything turns off with the system "Reduce motion" setting. Checked by recording the flow in a mobile
browser: no errors or warnings, and the frames show the transitions running.

| Check | What was wrong | Fix |
|---|---|---|
| Hosting test | Netlify Drop showed a white screen: fonts sat in a node_modules folder that upload tools skip, and the app waited for fonts forever | Folders renamed in the web package; app now starts with the system font if fonts fail or take over 4 seconds |

## Where the user sees the course model in the app

- Steps: claim check (Test Card), decision room (nominal group), review (persevere / pivot / stop).
- Score: Baseline Readiness with calibration, Idea Readiness with confidence gap, evidence strength.
- Warning: bias flags, 48-hour wait, honest check before deciding, risk lesson gate.
