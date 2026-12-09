// Pure scoring functions. No React Native imports, so they run in plain Node tests.
// Every score here measures the PERSON (how well-grounded a decision is), never whether an
// investment is good.

import type { Dimension, Question } from '../data/assessment';
import type { Tone } from '../theme';

export const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));
const mean = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

// ---------------------------------------------------------------------------
// Baseline Readiness (assessment)
// ---------------------------------------------------------------------------

export type Answer = { choice: number; confidence: number }; // confidence 0-100

export type Baseline = {
  total: number;
  understanding: number;
  information: number;
  bias: number;
  calibration: number;
  confidenceGap: number; // mean confidence minus accuracy, in points (+ = overconfident)
  accuracy: number; // % of best answers across all questions
  meanConfidence: number;
};

/**
 * Calibration compares stated confidence with actual accuracy (Topic 08: overconfidence,
 * "being surer of your estimates than the evidence allows").
 * gap = mean confidence − accuracy. Score = 100 − 2 × |gap|.
 */
export function scoreBaseline(questions: Question[], answers: Record<string, Answer>): Baseline {
  const dimScores: Record<Dimension, number[]> = { understanding: [], information: [], bias: [] };
  const correct: number[] = [];
  const conf: number[] = [];
  for (const q of questions) {
    const a = answers[q.id];
    if (!a) continue;
    const opt = q.options[a.choice];
    const s = opt ? opt.score : 0;
    dimScores[q.dimension].push(s);
    correct.push(s === 100 ? 100 : 0);
    conf.push(clamp(a.confidence));
  }
  const understanding = Math.round(mean(dimScores.understanding));
  const information = Math.round(mean(dimScores.information));
  const bias = Math.round(mean(dimScores.bias));
  const accuracy = mean(correct);
  const meanConfidence = mean(conf);
  const gap = meanConfidence - accuracy;
  const calibration = Math.round(clamp(100 - 2 * Math.abs(gap)));
  const total = Math.round((understanding + information + bias + calibration) / 4);
  return {
    total,
    understanding,
    information,
    bias,
    calibration,
    confidenceGap: Math.round(gap),
    accuracy: Math.round(accuracy),
    meanConfidence: Math.round(meanConfidence),
  };
}

export function levelStatus(v: number): { label: string; tone: Tone } {
  if (v >= 65) return { label: 'Strong', tone: 'green' };
  if (v >= 50) return { label: 'Fair', tone: 'caution' };
  return { label: 'Building', tone: 'caution' };
}

export function calibrationStatus(gap: number): { label: string; tone: Tone } {
  if (gap > 10) return { label: 'Overconfident', tone: 'red' };
  if (gap < -10) return { label: 'Underconfident', tone: 'caution' };
  return { label: 'Calibrated', tone: 'green' };
}

export function baselineSummary(b: Baseline): string {
  const parts: [string, number][] = [
    ['understanding', b.understanding],
    ['information habits', b.information],
    ['calibration', b.calibration],
    ['bias resistance', b.bias],
  ];
  const weakest = parts.reduce((m, p) => (p[1] < m[1] ? p : m));
  if (weakest[0] === 'calibration') {
    return b.confidenceGap > 0
      ? `Calibration is your biggest lever: you were ${b.confidenceGap} points more sure than your answers justified.`
      : `Calibration is your biggest lever: you were ${Math.abs(b.confidenceGap)} points less sure than your answers justified.`;
  }
  return `Your biggest lever is ${weakest[0]}. Your learning path starts there.`;
}

// ---------------------------------------------------------------------------
// Idea Readiness (claim check)
// ---------------------------------------------------------------------------

export type EvidenceStrength = 1 | 2 | 3; // 1 opinion/tip (say), 2 report/news, 3 company record (filing)
export type SourceKind = 'social' | 'friend' | 'news' | 'analysis' | 'filing';

export const SOURCE_STRENGTH: Record<SourceKind, EvidenceStrength> = {
  social: 1,
  friend: 1,
  news: 2,
  analysis: 2,
  filing: 3,
};

export type IdeaInputs = {
  ratioIds: string[];
  ratioValuesEntered: number; // how many selected ratios have both inputs filled
  lessonsDone: string[];
  readAnnualReport: boolean;
  sources: { kind: SourceKind; independent: boolean }[];
  tipChecks: { whoPaid: boolean; dataShown: boolean; dateChecked: boolean; authorSells: boolean };
  feelsUrgent: boolean; // wants to act within 24 hours
  onlyAgreeing: boolean; // only discussed with people who agree
  priceTarget: boolean; // tip contained a price target (anchor)
  createdAt: number; // ms
  now: number; // ms
  confidence: number; // 0-100
  hasTestableHypothesis: boolean;
  hasDisconfirmer: boolean; // wrote what would prove them wrong
};

export type Readiness = {
  total: number;
  understanding: number;
  information: number;
  biasRisk: number; // higher is worse
  confidenceGap: number; // confidence − evidence, points
  status: { label: string; tone: Tone };
};

export const WAIT_MS = 48 * 60 * 60 * 1000;

export function scoreReadiness(i: IdeaInputs): Readiness {
  const n = Math.max(1, i.ratioIds.length);
  const lessonShare = i.ratioIds.length ? i.ratioIds.filter((id) => i.lessonsDone.includes(id)).length / n : 0;
  const valuesShare = i.ratioIds.length ? Math.min(1, i.ratioValuesEntered / n) : 0;
  const understanding = Math.round(
    clamp(45 * lessonShare + 25 * valuesShare + 20 * (i.readAnnualReport ? 1 : 0) + 10 * (i.hasTestableHypothesis ? 1 : 0)),
  );

  const independent = i.sources.filter((s) => s.independent && s.kind !== 'social' && s.kind !== 'friend').length;
  const hasFiling = i.sources.some((s) => s.kind === 'filing');
  const checks = Object.values(i.tipChecks).filter(Boolean).length; // 0-4
  const information = Math.round(
    clamp((independent >= 2 ? 40 : independent === 1 ? 20 : 0) + (hasFiling ? 30 : 0) + 7.5 * checks),
  );

  const waited = i.now - i.createdAt >= WAIT_MS;
  const socialOnly = i.sources.length === 0 || i.sources.every((s) => s.kind === 'social' || s.kind === 'friend');
  const biasRisk = Math.round(
    clamp(
      (i.feelsUrgent && !waited ? 30 : 0) +
        (i.onlyAgreeing ? 25 : 0) +
        (socialOnly ? 25 : 0) +
        (i.priceTarget ? 10 : 0) +
        (i.hasDisconfirmer ? 0 : 10),
    ),
  );

  const evidence = (understanding + information) / 2;
  const confidenceGap = Math.round(clamp(i.confidence) - evidence);
  const gapScore = clamp(100 - 2 * Math.max(0, confidenceGap));

  const total = Math.round(0.3 * understanding + 0.3 * information + 0.2 * (100 - biasRisk) + 0.2 * gapScore);
  return { total, understanding, information, biasRisk, confidenceGap, status: readinessStatus(total) };
}

export function readinessStatus(total: number): { label: string; tone: Tone } {
  if (total >= 60) return { label: 'Ready to decide', tone: 'green' };
  if (total >= 45) return { label: 'Getting there', tone: 'caution' };
  return { label: 'Not ready yet', tone: 'caution' };
}

/** Chip colour for "Ready NN" chips (design: 67 green, 41 caution, 18 red). */
export function readinessTone(total: number): Tone {
  if (total >= 60) return 'green';
  if (total >= 30) return 'caution';
  return 'red';
}

export type Improvement = { id: string; label: string; gain: number; apply: (i: IdeaInputs) => IdeaInputs };

/** "To raise it": each action is simulated, so the shown gain is what the score would really do. */
export function improvements(i: IdeaInputs, ratioName: (id: string) => string): Improvement[] {
  const base = scoreReadiness(i).total;
  const missingLessons = i.ratioIds.filter((id) => !i.lessonsDone.includes(id));
  const candidates: Omit<Improvement, 'gain'>[] = [];
  if (missingLessons.length) {
    const names = missingLessons.slice(0, 2).map(ratioName).join(' and ');
    candidates.push({
      id: 'lessons',
      label: `Learn ${names}`,
      apply: (x) => ({ ...x, lessonsDone: [...x.lessonsDone, ...missingLessons] }),
    });
  }
  if (!i.readAnnualReport)
    candidates.push({ id: 'report', label: 'Read the latest annual report', apply: (x) => ({ ...x, readAnnualReport: true }) });
  const indep = i.sources.filter((s) => s.independent && s.kind !== 'social' && s.kind !== 'friend').length;
  if (indep < 2 || !i.sources.some((s) => s.kind === 'filing'))
    candidates.push({
      id: 'sources',
      label: 'Find 2 independent sources, one a filing',
      apply: (x) => ({
        ...x,
        sources: [...x.sources, { kind: 'filing', independent: true }, { kind: 'news', independent: true }],
      }),
    });
  if (i.feelsUrgent && i.now - i.createdAt < WAIT_MS)
    candidates.push({ id: 'wait', label: 'Wait 48 hours before deciding', apply: (x) => ({ ...x, now: x.createdAt + WAIT_MS }) });
  if (i.onlyAgreeing)
    candidates.push({ id: 'disagree', label: 'Ask someone who disagrees', apply: (x) => ({ ...x, onlyAgreeing: false }) });
  if (!i.hasDisconfirmer)
    candidates.push({ id: 'disconfirm', label: 'Write what would prove you wrong', apply: (x) => ({ ...x, hasDisconfirmer: true }) });
  return candidates
    .map((c) => ({ ...c, gain: Math.max(0, scoreReadiness(c.apply(i)).total - base) }))
    .filter((c) => c.gain > 0)
    .sort((a, b) => b.gain - a.gain);
}

/** A hypothesis is testable when it names a condition, a result and a time limit (Popper; Topic 08 Part 7). */
export function checkHypothesis(text: string): { ok: boolean; missing: string[] } {
  const t = text.toLowerCase();
  const missing: string[] = [];
  if (!/\bif\b/.test(t)) missing.push('a condition ("If …")');
  if (!/\bthen\b/.test(t) && !/,\s*\w+/.test(t)) missing.push('a result ("then …")');
  if (!/(within|by|in \d|months?|weeks?|days?|year|quarter)/.test(t)) missing.push('a time limit ("within …")');
  if (!/\d/.test(t) && !/(double|halve|grow|fall|rise|above|below|more|less)/.test(t))
    missing.push('something measurable');
  return { ok: missing.length === 0 && t.trim().length >= 25, missing };
}

// ---------------------------------------------------------------------------
// Group decisions: bias flags (Topic 08 Parts 5-6)
// ---------------------------------------------------------------------------

export type Vote = { memberId: string; choice: 'skip' | 'wait' | 'buy'; confidence: number; sourcesUsed: number };
export type GroupEvidence = { side: 'for' | 'against'; strength: EvidenceStrength };

export type BiasFlag = { id: string; text: string; concept: string };

export function biasFlags(params: {
  votes: Vote[];
  evidence: GroupEvidence[];
  devilsAdvocateArgued: boolean;
  hoursSinceTip: number;
}): BiasFlag[] {
  const { votes, evidence, devilsAdvocateArgued, hoursSinceTip } = params;
  const flags: BiasFlag[] = [];
  const sureOnOne = votes.filter((v) => v.confidence >= 90 && v.sourcesUsed <= 1).length;
  if (sureOnOne >= 2)
    flags.push({
      id: 'overconfidence',
      text: `${sureOnOne} members were 90%+ sure on one source`,
      concept: 'Overconfidence',
    });
  const forN = evidence.filter((e) => e.side === 'for').length;
  const againstN = evidence.filter((e) => e.side === 'against').length;
  if (evidence.length === 0)
    flags.push({ id: 'noevidence', text: 'The group voted with no evidence at all', concept: 'Evidence-based management' });
  else if (againstN === 0 && forN > 0)
    flags.push({ id: 'confirmation', text: 'No evidence against was added', concept: 'Confirming evidence' });
  else if (forN >= 3 * Math.max(1, againstN) && forN >= 3)
    flags.push({ id: 'confirmation', text: `Evidence is ${forN} for vs ${againstN} against`, concept: 'Confirming evidence' });
  const choices = new Set(votes.map((v) => v.choice));
  if (votes.length >= 3 && choices.size === 1)
    flags.push({
      id: 'unanimity',
      text: 'Everyone voted the same way. Check this is not an illusion of unanimity',
      concept: 'Groupthink (Janis)',
    });
  if (!devilsAdvocateArgued)
    flags.push({ id: 'devil', text: 'The devil’s advocate has not argued the other side yet', concept: 'Groupthink remedy' });
  const weak = evidence.length > 0 && evidence.every((e) => e.strength === 1);
  if (weak) flags.push({ id: 'weak', text: 'All evidence is opinion; none is from a company record', concept: 'Evidence strength' });
  if (hoursSinceTip < 48)
    flags.push({ id: 'urgency', text: 'Less than 48 hours since the tip appeared', concept: 'Herding and FOMO' });
  return flags;
}

/**
 * Group idea readiness (0-100): how well-grounded the GROUP's decision process is.
 * 40 test design (hypothesis, pass mark, stopping rule) + 40 evidence (strength, both sides)
 * + 20 groupthink guards (devil's advocate argued, pre-mortem written).
 */
export function groupIdeaReadiness(i: {
  hypothesis: string;
  passMark: string;
  disconfirmer: string;
  evidence: GroupEvidence[];
  devilsArgument: string;
  premortem: string;
}): number {
  let s = 0;
  if (checkHypothesis(i.hypothesis).ok) s += 20;
  if (i.passMark.trim().length >= 5) s += 10;
  if (i.disconfirmer.trim().length >= 10) s += 10;
  const best = i.evidence.reduce((m, e) => Math.max(m, e.strength), 0);
  s += best === 3 ? 20 : best === 2 ? 12 : best === 1 ? 5 : 0;
  if (i.evidence.filter((e) => e.strength >= 2).length >= 2) s += 10;
  if (i.evidence.some((e) => e.side === 'against')) s += 10;
  if (i.devilsArgument.trim().length >= 10) s += 10;
  if (i.premortem.trim().length >= 10) s += 10;
  return Math.round(clamp(s));
}

export function tally(votes: Vote[]) {
  const t = { skip: 0, wait: 0, buy: 0 };
  votes.forEach((v) => (t[v.choice] += 1));
  return t;
}

// ---------------------------------------------------------------------------
// Review: judge the decision, not only the result (Topic 08 Parts 10-12)
// ---------------------------------------------------------------------------

export type ReviewResult = 'held' | 'failed' | 'unclear';
export type NextMove = 'persevere' | 'pivot' | 'stop' | 'test-again';

export function suggestedMove(result: ReviewResult, learnedWhereValueIs: boolean): NextMove {
  if (result === 'held') return 'persevere';
  if (result === 'unclear') return 'test-again';
  return learnedWhereValueIs ? 'pivot' : 'stop';
}

export const MOVE_LABEL: Record<NextMove, string> = {
  persevere: 'Persevere: test the next assumption',
  pivot: 'Pivot: change one part of the hypothesis',
  stop: 'Stop: close the paper position',
  'test-again': 'Test again: more time or a stronger test',
};

/** Brier score per member: (confidence − outcome)². Lower is better calibrated. */
export function brier(confidence: number, held: boolean) {
  const p = clamp(confidence) / 100;
  const o = held ? 1 : 0;
  return Math.round((p - o) * (p - o) * 100) / 100;
}

// ---------------------------------------------------------------------------
// Expected value under risk (risk lesson, Topic 08 Part 2)
// ---------------------------------------------------------------------------

export function expectedValue(outcomes: { value: number; probability: number }[]) {
  const pSum = outcomes.reduce((a, o) => a + o.probability, 0);
  const ev = outcomes.reduce((a, o) => a + o.value * o.probability, 0);
  return { ev: Math.round(ev * 100) / 100, probabilitiesValid: Math.abs(pSum - 1) < 0.001 };
}
