# Design decisions and deviations

Source of truth: the "Thesis app screens" design canvas (11 screens, 390×844).

## Tokens (src/theme.ts)

Background #F7F7F5 · cards #FFFFFF with 1px #E4E4E0 · text #1C1917 · muted #6B7280 · tracks #E8E8E4 ·
primary buttons #1C1917 · one accent #3B4BA8 (scores, progress, selected) · status green #2F7D5B,
red #B4443C, caution #8A5A00 with tints #E9F4EE, #F8EAE8, #FAF3E3, #EEF0FA · Inter · radius 12 cards,
8 buttons and chips · no emoji, gradients, neon or dark mode.

Derived tokens already used in the canvas and kept: #EFEFEB / #44403C (neutral chips), #6B4600 (text on
the caution tint, for contrast), #9CA3AF (unselected radio rings, dashed chips), #2E3C8A (link hover).
`npm run audit:design` fails on any other colour.

## Deliberate deviations from the canvas (and why)

| Screen | Canvas | Build | Reason |
|---|---|---|---|
| 1 Assessment | Slider shown at 80% | Starts at 50% | 80% was an example state; a neutral start avoids anchoring the answer (Topic 08, anchoring) |
| 2 Baseline | Score 58 from bars 45/52/38/70 | Score = average of the four bars | The canvas numbers were illustrative; the build uses one transparent formula |
| 3 Markets | Tiles + categories | Adds a "look up a company" card | Needed to reach screen 4 with real filings |
| 4 Company | "[TICKER] · Tech stock" | "[TICKER] · Single stock" | Any ticker can be looked up; calling every company "tech" would be wrong |
| 7 Learn | "42 ratios…" | "17 ratios…" (live count) | MVP scope agreed in the revised description (about 15, growing to 42); the header counts what exists |
| 7 Learn | Ratio list | Adds "Risk and uncertainty" at the top | The lesson that unlocks high-risk paper trading has to be reachable |
| 8 Lesson | Calculator 120/80 | Same, labelled "Example figures", plus "Fill from a real filing" | Example numbers must not look like real company data |
| 10 Group | "3-week streak" | "Decision streak · N weeks" | Streak counts decisions and reviews, never trading activity |
| 11 Decision room | Slider + choices for "you" | Ballot for the member whose turn it is, with a pass-the-phone cover screen and a "sources used" question | Keeps votes private on a shared phone until accounts exist; "sources used" powers the overconfidence flag from the brief |
| 11 Decision room | Vote only | Adds pre-mortem, reveal, bias flags, second-chance meeting, paper decision, review | Required by the brief and by Janis's groupthink remedies |
