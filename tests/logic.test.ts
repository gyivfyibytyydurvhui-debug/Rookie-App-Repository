/// <reference types="node" />
// Run with: node --experimental-strip-types --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { QUESTIONS } from '../src/data/assessment.ts';
import { RATIOS, computeRatio, formatRatio } from '../src/data/ratios.ts';
import {
  scoreBaseline,
  calibrationStatus,
  scoreReadiness,
  improvements,
  checkHypothesis,
  biasFlags,
  suggestedMove,
  brier,
  expectedValue,
  groupIdeaReadiness,
  WAIT_MS,
  type IdeaInputs,
} from '../src/logic/scoring.ts';
import { buildExercise } from '../src/logic/exercises.ts';

test('assessment has 20 questions, 8/6/6, each with exactly one best answer', () => {
  assert.equal(QUESTIONS.length, 20);
  const by = (d: string) => QUESTIONS.filter((q) => q.dimension === d).length;
  assert.deepEqual([by('understanding'), by('information'), by('bias')], [8, 6, 6]);
  for (const q of QUESTIONS) assert.equal(q.options.filter((o) => o.score === 100).length, 1, q.id);
  assert.match(QUESTIONS[3].prompt, /debt-to-equity of 2\.0/); // design screen 1: question 4
  assert.equal(new Set(QUESTIONS.map((q) => q.id)).size, 20);
});

test('perfect and calibrated answers give 100', () => {
  const answers = Object.fromEntries(
    QUESTIONS.map((q) => [q.id, { choice: q.options.findIndex((o) => o.score === 100), confidence: 100 }]),
  );
  const b = scoreBaseline(QUESTIONS, answers);
  assert.equal(b.total, 100);
  assert.equal(b.calibration, 100);
  assert.equal(b.confidenceGap, 0);
});

test('overconfidence is detected: all wrong at 90% confidence', () => {
  const answers = Object.fromEntries(
    QUESTIONS.map((q) => [q.id, { choice: q.options.findIndex((o) => o.score !== 100), confidence: 90 }]),
  );
  const b = scoreBaseline(QUESTIONS, answers);
  assert.equal(b.accuracy, 0);
  assert.equal(b.confidenceGap, 90);
  assert.equal(b.calibration, 0);
  assert.equal(calibrationStatus(b.confidenceGap).label, 'Overconfident');
});

test('"I don\'t know" at low confidence is well calibrated', () => {
  const answers = Object.fromEntries(QUESTIONS.map((q) => [q.id, { choice: q.options.length - 1, confidence: 0 }]));
  const b = scoreBaseline(QUESTIONS, answers);
  assert.ok(b.calibration >= 90, `calibration ${b.calibration}`);
});

const baseIdea = (o: Partial<IdeaInputs> = {}): IdeaInputs => ({
  ratioIds: ['pe', 'net-margin'],
  ratioValuesEntered: 0,
  lessonsDone: [],
  readAnnualReport: false,
  sources: [{ kind: 'social', independent: false }],
  tipChecks: { whoPaid: false, dataShown: false, dateChecked: false, authorSells: false },
  feelsUrgent: true,
  onlyAgreeing: true,
  priceTarget: true,
  createdAt: 0,
  now: 1000,
  confidence: 85,
  hasTestableHypothesis: true,
  hasDisconfirmer: true,
  ...o,
});

test('a TikTok-only, urgent idea is not ready; doing the work raises it', () => {
  const low = scoreReadiness(baseIdea());
  assert.equal(low.status.label, 'Not ready yet');
  assert.ok(low.confidenceGap > 30);
  const high = scoreReadiness(
    baseIdea({
      ratioValuesEntered: 2,
      lessonsDone: ['pe', 'net-margin'],
      readAnnualReport: true,
      sources: [
        { kind: 'filing', independent: true },
        { kind: 'news', independent: true },
      ],
      tipChecks: { whoPaid: true, dataShown: true, dateChecked: true, authorSells: true },
      onlyAgreeing: false,
      now: WAIT_MS + 1,
      confidence: 70,
    }),
  );
  assert.ok(high.total >= 70, `high ${high.total}`);
  assert.equal(high.status.label, 'Ready to decide');
});

test('improvements are simulated, positive and sorted', () => {
  const list = improvements(baseIdea(), (id) => id);
  assert.ok(list.length >= 3);
  for (let k = 1; k < list.length; k++) assert.ok(list[k - 1].gain >= list[k].gain);
  assert.ok(list.every((x) => x.gain > 0));
  assert.ok(list.some((x) => x.id === 'wait'));
});

test('hypothesis check needs condition, result, time and a measure', () => {
  assert.equal(checkHypothesis('This stock will 10x').ok, false);
  const good = checkHypothesis('If revenue keeps growing over 40% a year, then net income will double within 12 months.');
  assert.equal(good.ok, true, good.missing.join(','));
});

test('bias flags reproduce the design example', () => {
  const flags = biasFlags({
    votes: [
      { memberId: 'a', choice: 'buy', confidence: 95, sourcesUsed: 1 },
      { memberId: 'b', choice: 'buy', confidence: 92, sourcesUsed: 1 },
      { memberId: 'c', choice: 'buy', confidence: 60, sourcesUsed: 3 },
    ],
    evidence: [{ side: 'for', strength: 1 }],
    devilsAdvocateArgued: false,
    hoursSinceTip: 10,
  });
  const texts = flags.map((f) => f.text);
  assert.ok(texts.includes('2 members were 90%+ sure on one source'));
  assert.ok(flags.some((f) => f.id === 'unanimity'));
  assert.ok(flags.some((f) => f.id === 'confirmation'));
});

test('group idea readiness: empty idea is low, a complete process is 100', () => {
  const empty = groupIdeaReadiness({ hypothesis: 'to the moon', passMark: '', disconfirmer: '', evidence: [{ side: 'for', strength: 1 }], devilsArgument: '', premortem: '' });
  assert.ok(empty <= 20, `empty ${empty}`);
  const full = groupIdeaReadiness({
    hypothesis: 'If inflation stays above 3%, then a gold ETF will beat cash within 6 months.',
    passMark: 'ETF return > cash rate',
    disconfirmer: 'Inflation falls below 2% for two months',
    evidence: [
      { side: 'for', strength: 3 },
      { side: 'against', strength: 2 },
    ],
    devilsArgument: 'Gold pays no income and falls when rates rise',
    premortem: 'Rates rose faster than expected',
  });
  assert.equal(full, 100);
});

test('voting with no evidence is flagged', () => {
  const flags = biasFlags({ votes: [{ memberId: 'a', choice: 'buy', confidence: 50, sourcesUsed: 0 }], evidence: [], devilsAdvocateArgued: true, hoursSinceTip: 100 });
  assert.ok(flags.some((f) => f.id === 'noevidence'));
});

test('review: four moves and Brier score', () => {
  assert.equal(suggestedMove('held', false), 'persevere');
  assert.equal(suggestedMove('failed', true), 'pivot');
  assert.equal(suggestedMove('failed', false), 'stop');
  assert.equal(suggestedMove('unclear', false), 'test-again');
  assert.equal(brier(90, false), 0.81);
  assert.equal(brier(90, true), 0.01);
});

test('expected value', () => {
  const r = expectedValue([
    { value: 100, probability: 0.25 },
    { value: -20, probability: 0.75 },
  ]);
  assert.equal(r.ev, 10);
  assert.equal(r.probabilitiesValid, true);
});

test('ratio library: unique ids, design example D/E 120/80 = 1.5', () => {
  assert.equal(new Set(RATIOS.map((r) => r.id)).size, RATIOS.length);
  const de = RATIOS.find((r) => r.id === 'debt-to-equity')!;
  assert.equal(formatRatio(de, computeRatio(de, 120, 80)), '1.5');
  assert.equal(computeRatio(de, 1, 0), null);
  for (const g of ['profitability', 'liquidity', 'leverage', 'valuation', 'efficiency'])
    assert.ok(RATIOS.some((r) => r.group === g), g);
});

test('every ratio builds 3 valid exercise questions with distinct options', () => {
  for (const r of RATIOS) {
    const ex = buildExercise(r, RATIOS);
    assert.equal(ex.length, 3);
    for (const q of ex) {
      assert.ok(q.correct >= 0 && q.correct < q.options.length, `${r.id}: ${q.prompt}`);
      assert.equal(new Set(q.options).size, q.options.length, `${r.id} duplicate options: ${q.options}`);
    }
    // the calculation answer must be the real ratio
    assert.equal(ex[0].options[ex[0].correct], formatRatio(r, computeRatio(r, r.inputs[0].exercise, r.inputs[1].exercise)));
    assert.equal(ex[2].options[ex[2].correct], r.check.options[r.check.correct]);
  }
});
