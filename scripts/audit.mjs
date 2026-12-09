// Design and content audit. Fails (exit 1) if the code drifts from the decisions in the design canvas:
// colours outside the palette, emoji, gradients, dark mode, advice-like wording, or a data screen
// without the disclaimer.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const files = [];
const walk = (d) =>
  readdirSync(d).forEach((f) => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|json)$/.test(f)) files.push(p);
  });
walk(join(root, 'app'));
walk(join(root, 'src'));

const PALETTE = new Set(
  [...readFileSync(join(root, 'src/theme.ts'), 'utf8').matchAll(/#[0-9A-Fa-f]{6}\b/g)].map((m) => m[0].toUpperCase()),
);
const problems = [];
const add = (f, msg) => problems.push(`${relative(root, f)}: ${msg}`);

const emoji = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}]/u;
const banned = [
  [/LinearGradient|linear-gradient|radial-gradient/, 'gradient (design: no gradients)'],
  [/useColorScheme|userInterfaceStyle":\s*"(dark|automatic)/, 'dark mode (design: light only)'],
  [/top picks?|buy signal|strong buy|you should buy|guaranteed return/i, 'advice-like wording'],
  [/fontFamily:\s*['"](?!Inter)/, 'non-Inter font'],
];

for (const f of files) {
  const s = readFileSync(f, 'utf8');
  if (!f.endsWith('theme.ts')) {
    for (const m of s.matchAll(/#[0-9A-Fa-f]{6}\b/g)) if (!PALETTE.has(m[0].toUpperCase())) add(f, `colour ${m[0]} not in the palette`);
    if (/#[0-9A-Fa-f]{3}\b(?![0-9A-Fa-f])/.test(s.replace(/#[0-9A-Fa-f]{6}/g, ''))) add(f, 'short hex colour');
  }
  if (emoji.test(s)) add(f, 'emoji (design: no emoji)');
  for (const [re, msg] of banned) if (re.test(s)) add(f, msg);
}

// Every data screen carries the disclaimer.
const dataScreens = [
  'app/(tabs)/markets.tsx',
  'app/company/[ticker].tsx',
  'app/category/[id].tsx',
  'app/idea/[id].tsx',
  'app/claim/new.tsx',
  'app/group/[id]/index.tsx',
  'app/group/[id]/idea/[ideaId].tsx',
  'app/group/[id]/review/[ideaId].tsx',
];
for (const p of dataScreens) {
  const s = readFileSync(join(root, p), 'utf8');
  if (!/<Disclaimer|Not investment advice/.test(s)) add(join(root, p), 'data screen without "Learning tool. Not investment advice."');
}

// Agreed content from the canvas must still be present.
const mustContain = {
  'app/assessment.tsx': ['How sure are you?', 'No market data is used'],
  'app/baseline.tsx': ['Your baseline', 'Open my learning path'],
  'app/lesson/[id].tsx': ['Do the exercise (3 questions)', 'Formula', 'Meaning', 'Limits'],
  'app/claim/new.tsx': ['What would prove me wrong', 'Test with real statements', 'If X, then Y within Z'],
  'app/idea/[id].tsx': ['To raise it', 'Confidence gap'],
  'app/group/[id]/index.tsx': ['Add an idea', 'Open ideas'],
  'app/group/[id]/idea/[ideaId].tsx': ['Vote privately', 'Devil’s advocate', 'Votes stay hidden until everyone has voted'],
  'app/category/[id].tsx': ['What can go wrong', 'Evidence you can check', 'Start the lesson'],
  'app/company/[ticker].tsx': ['Use in my hypothesis', 'Overview', 'Financials', 'Ratios', 'Risk'],
};
for (const [p, phrases] of Object.entries(mustContain)) {
  const s = readFileSync(join(root, p), 'utf8');
  for (const ph of phrases) if (!s.includes(ph)) add(join(root, p), `missing agreed text "${ph}"`);
}

if (problems.length) {
  console.log(`Design/content audit: ${problems.length} problem(s)`);
  problems.forEach((p) => console.log(' - ' + p));
  process.exit(1);
}
console.log(`Design/content audit passed (${files.length} files, palette of ${PALETTE.size} colours).`);
