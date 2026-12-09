import type { Idea } from '../store/types';
import { checkHypothesis, type IdeaInputs } from './scoring';

export function toInputs(idea: Idea, lessonsDone: string[], now = Date.now()): IdeaInputs {
  const entered = idea.ratioIds.filter((id) => {
    const v = idea.ratioValues[id];
    return v && v.a.trim() !== '' && v.b.trim() !== '' && !isNaN(parseFloat(v.a)) && !isNaN(parseFloat(v.b));
  }).length;
  return {
    ratioIds: idea.ratioIds,
    ratioValuesEntered: entered,
    lessonsDone,
    readAnnualReport: idea.readAnnualReport,
    sources: idea.sources.map((s) => ({ kind: s.kind, independent: s.independent })),
    tipChecks: idea.tipChecks,
    feelsUrgent: idea.feelsUrgent,
    onlyAgreeing: idea.onlyAgreeing,
    priceTarget: idea.priceTarget,
    createdAt: idea.createdAt,
    now,
    confidence: idea.confidence,
    hasTestableHypothesis: checkHypothesis(idea.hypothesis).ok,
    hasDisconfirmer: idea.disconfirmer.trim().length >= 10,
  };
}
