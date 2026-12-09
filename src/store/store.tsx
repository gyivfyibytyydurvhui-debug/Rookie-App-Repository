import React, { createContext, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Answer } from '../logic/scoring';
import type { AppState, Group, GroupIdea, Idea } from './types';

const KEY = 'thesis.state.v1';

export const FREE_GROUP_LIMIT = 1;
export const FREE_LESSON_LIMIT = 6; // soft paywall: Pro unlocks unlimited groups and lessons
export const START_BALANCE = 1000; // virtual paper money per group
export const MAX_PAPER_SHARE = 0.1; // affordable loss (effectuation): at most 10% of the balance per idea

const initial: AppState = {
  hydrated: false,
  answers: {},
  assessmentDone: false,
  baselineHistory: [],
  lessonsDone: [],
  exercisesDone: [],
  riskLessonDone: false,
  ideas: [],
  groups: [],
  activeDays: [],
  isPro: false,
  accountPromptDismissed: false,
};

export const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const today = () => new Date().toISOString().slice(0, 10);
/** Unambiguous date, e.g. "9 Mar 2027" (avoids 3/9 vs 9/3 confusion). */
export const fmtDate = (d: string | number | Date) =>
  new Date(d).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });

type Action =
  | { type: 'hydrate'; state: Partial<AppState> }
  | { type: 'answer'; qid: string; answer: Answer }
  | { type: 'finishAssessment'; total: number }
  | { type: 'restartAssessment' }
  | { type: 'lessonDone'; id: string }
  | { type: 'exerciseDone'; id: string }
  | { type: 'riskLessonDone' }
  | { type: 'saveIdea'; idea: Idea }
  | { type: 'deleteIdea'; id: string }
  | { type: 'saveGroup'; group: Group }
  | { type: 'saveGroupIdea'; groupId: string; idea: GroupIdea }
  | { type: 'markActive' }
  | { type: 'setPro'; value: boolean }
  | { type: 'dismissAccountPrompt' }
  | { type: 'reset' };

function addDay(days: string[]) {
  const d = today();
  return days.includes(d) ? days : [...days, d];
}

function reducer(s: AppState, a: Action): AppState {
  switch (a.type) {
    case 'hydrate':
      return { ...s, ...a.state, hydrated: true };
    case 'answer':
      return { ...s, answers: { ...s.answers, [a.qid]: a.answer } };
    case 'finishAssessment':
      return {
        ...s,
        assessmentDone: true,
        baselineHistory: [...s.baselineHistory, { date: new Date().toISOString(), total: a.total }],
      };
    case 'restartAssessment':
      return { ...s, answers: {} };
    case 'lessonDone':
      return s.lessonsDone.includes(a.id)
        ? s
        : { ...s, lessonsDone: [...s.lessonsDone, a.id], activeDays: addDay(s.activeDays) };
    case 'exerciseDone':
      return s.exercisesDone.includes(a.id)
        ? s
        : { ...s, exercisesDone: [...s.exercisesDone, a.id], activeDays: addDay(s.activeDays) };
    case 'riskLessonDone':
      return { ...s, riskLessonDone: true, activeDays: addDay(s.activeDays) };
    case 'saveIdea': {
      const exists = s.ideas.some((i) => i.id === a.idea.id);
      return {
        ...s,
        ideas: exists ? s.ideas.map((i) => (i.id === a.idea.id ? a.idea : i)) : [a.idea, ...s.ideas],
      };
    }
    case 'deleteIdea':
      return { ...s, ideas: s.ideas.filter((i) => i.id !== a.id) };
    case 'saveGroup': {
      const exists = s.groups.some((g) => g.id === a.group.id);
      return { ...s, groups: exists ? s.groups.map((g) => (g.id === a.group.id ? a.group : g)) : [...s.groups, a.group] };
    }
    case 'saveGroupIdea':
      return {
        ...s,
        groups: s.groups.map((g) => {
          if (g.id !== a.groupId) return g;
          const exists = g.ideas.some((i) => i.id === a.idea.id);
          return { ...g, ideas: exists ? g.ideas.map((i) => (i.id === a.idea.id ? a.idea : i)) : [a.idea, ...g.ideas] };
        }),
      };
    case 'markActive':
      return { ...s, activeDays: addDay(s.activeDays) };
    case 'setPro':
      return { ...s, isPro: a.value };
    case 'dismissAccountPrompt':
      return { ...s, accountPromptDismissed: true };
    case 'reset':
      return { ...initial, hydrated: true };
  }
}

const Ctx = createContext<{ state: AppState; dispatch: React.Dispatch<Action> } | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);
  const loaded = useRef(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        const parsed = raw ? (JSON.parse(raw) as Partial<AppState>) : {};
        dispatch({ type: 'hydrate', state: parsed });
      })
      .catch(() => dispatch({ type: 'hydrate', state: {} }))
      .finally(() => {
        loaded.current = true;
      });
  }, []);

  useEffect(() => {
    if (!loaded.current || !state.hydrated) return;
    const { hydrated, ...persist } = state;
    AsyncStorage.setItem(KEY, JSON.stringify(persist)).catch(() => {});
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useStore must be used inside StoreProvider');
  return v;
}

/** Weekly streak: consecutive ISO weeks (ending this week or last) with at least one active day. */
export function weekStreak(days: string[], now = new Date()): number {
  const weekKey = (d: Date) => {
    const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const y = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return `${t.getUTCFullYear()}-${Math.ceil(((t.getTime() - y.getTime()) / 86400000 + 1) / 7)}`;
  };
  const weeks = new Set(days.map((d) => weekKey(new Date(d))));
  let streak = 0;
  const cursor = new Date(now);
  if (!weeks.has(weekKey(cursor))) cursor.setDate(cursor.getDate() - 7);
  while (weeks.has(weekKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 7);
  }
  return streak;
}
