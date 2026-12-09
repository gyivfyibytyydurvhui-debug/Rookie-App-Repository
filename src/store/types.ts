import type { Answer, EvidenceStrength, NextMove, ReviewResult, SourceKind, Vote } from '../logic/scoring';

export type BaselineRecord = { date: string; total: number };

export type IdeaSource = { id: string; kind: SourceKind; title: string; independent: boolean };

export type Idea = {
  id: string;
  createdAt: number;
  // step 1: the claim
  claim: string;
  claimSource: string; // TikTok, YouTube, Instagram, Reddit, Group chat, Friend, News, Other
  asset: string; // e.g. "NVDA stock"
  // step 2: the Test Card
  hypothesis: string;
  disconfirmer: string; // what would prove me wrong (also the stopping rule)
  ratioIds: string[];
  // step 3: evidence
  ratioValues: Record<string, { a: string; b: string }>;
  sources: IdeaSource[];
  tipChecks: { whoPaid: boolean; dataShown: boolean; dateChecked: boolean; authorSells: boolean };
  readAnnualReport: boolean;
  // step 4: reflect
  confidence: number;
  feelsUrgent: boolean;
  onlyAgreeing: boolean;
  priceTarget: boolean;
};

export type Member = { id: string; name: string };

export type GroupEvidenceItem = {
  id: string;
  side: 'for' | 'against';
  text: string;
  strength: EvidenceStrength;
  by: string; // member id
};

export type GroupIdea = {
  id: string;
  createdAt: number;
  tipSeenAt: number;
  proposedBy: string;
  asset: string;
  hypothesis: string;
  passMark: string; // "we are right if"
  disconfirmer: string;
  reviewDate: string; // ISO date
  evidence: GroupEvidenceItem[];
  devilsAdvocate: string; // member id
  devilsArgument: string;
  premortem: string;
  votes: Vote[];
  revealed: boolean;
  secondChanceDone: boolean;
  paper?: { amount: number; entryPrice: number; decidedAt: number };
  review?: {
    result: ReviewResult;
    exitPrice?: number;
    observed: string;
    learned: string;
    therefore: string;
    move: NextMove;
    reviewedAt: number;
  };
};

export type Group = {
  id: string;
  name: string;
  members: Member[];
  createdAt: number;
  balance: number; // virtual paper balance
  ideas: GroupIdea[];
  devilIndex: number; // rotates each new idea
  activeWeeks: string[]; // ISO week keys with a completed decision step
};

export type AppState = {
  hydrated: boolean;
  answers: Record<string, Answer>;
  assessmentDone: boolean;
  baselineHistory: BaselineRecord[];
  lessonsDone: string[];
  exercisesDone: string[];
  riskLessonDone: boolean;
  ideas: Idea[];
  groups: Group[];
  activeDays: string[]; // learning streak: days with a lesson, evidence or a 48h wait completed
  isPro: boolean;
  accountPromptDismissed: boolean;
};
