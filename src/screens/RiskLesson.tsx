import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Button, Callout, Card, Header, OptionRow, Row, Screen, T } from '../components/ui';
import { expectedValue } from '../logic/scoring';
import { useStore } from '../store/store';
import { colors, fonts, radius } from '../theme';

// Risk and uncertainty lesson (MNG304 Topic 08, Parts 1-2; Topic 06 Hype Cycle).
// Completing it unlocks paper trading in the Very high and Extreme categories.

const SITUATIONS: { text: string; answer: 'certainty' | 'risk' | 'uncertainty'; why: string }[] = [
  {
    text: 'A savings account pays a fixed 3% a year, guaranteed.',
    answer: 'certainty',
    why: 'The outcome is known in advance.',
  },
  {
    text: 'An index fund: you can’t know next year’s return, but there are decades of data on how often it falls.',
    answer: 'risk',
    why: 'The outcome is unknown, but the odds can be estimated from history.',
  },
  {
    text: 'A memecoin launched last week, promoted by an anonymous account.',
    answer: 'uncertainty',
    why: 'There is no history to estimate the odds from. Even the possible outcomes are unclear.',
  },
];

const LABEL = { certainty: 'Certainty', risk: 'Risk', uncertainty: 'Uncertainty' } as const;

export default function RiskLesson() {
  const { state, dispatch } = useStore();
  const [answers, setAnswers] = useState<Record<number, keyof typeof LABEL>>({});
  const [win, setWin] = useState('100');
  const [pWin, setPWin] = useState('20');
  const [loss, setLoss] = useState('-50');

  const allAnswered = Object.keys(answers).length === SITUATIONS.length;
  const p = Math.min(100, Math.max(0, parseFloat(pWin) || 0)) / 100;
  const ev = expectedValue([
    { value: parseFloat(win) || 0, probability: p },
    { value: parseFloat(loss) || 0, probability: 1 - p },
  ]).ev;

  const input = (label: string, v: string, set: (t: string) => void) => (
    <View style={{ flex: 1, gap: 6 }}>
      <T v="caption" weight="medium" color={colors.muted}>{label}</T>
      <TextInput
        accessibilityLabel={label}
        value={v}
        onChangeText={set}
        keyboardType="numbers-and-punctuation"
        style={{
          height: 44,
          borderRadius: radius.control,
          borderWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: 12,
          fontFamily: fonts.semibold,
          fontSize: 16,
          color: colors.text,
          outlineColor: colors.accent, // web focus ring in the accent colour
          backgroundColor: colors.bg,
        }}
      />
    </View>
  );

  return (
    <Screen
      footer={
        <Button
          label={state.riskLessonDone ? 'Lesson complete' : 'Complete the lesson'}
          disabled={!allAnswered || state.riskLessonDone}
          onPress={() => {
            dispatch({ type: 'riskLessonDone' });
            router.back();
          }}
        />
      }
    >
      <Header label="Decisions · Lesson" />
      <T v="h1" accessibilityRole="header" style={{ fontSize: 26, lineHeight: 32 }}>Risk and uncertainty</T>

      <Card style={{ gap: 8 }}>
        <T v="body">
          In 1921 the economist Frank Knight drew a line that still matters. Under <T v="body" weight="semibold">risk</T>,
          you don’t know what will happen, but you can know the odds. Under <T v="body" weight="semibold">uncertainty</T>,
          you can’t even know the odds, because the situation is new.
        </T>
        <T v="small" color={colors.muted}>
          Most hyped investments live in uncertainty. When the data doesn’t exist, confidence is not evidence.
        </T>
      </Card>

      <T v="title">Sort these three situations</T>
      {SITUATIONS.map((s, i) => (
        <Card key={s.text} style={{ gap: 10 }}>
          <T v="body">{s.text}</T>
          {(Object.keys(LABEL) as (keyof typeof LABEL)[]).map((k) => (
            <OptionRow key={k} label={LABEL[k]} selected={answers[i] === k} onPress={() => setAnswers({ ...answers, [i]: k })} />
          ))}
          {answers[i] ? (
            <Callout tone={answers[i] === s.answer ? 'green' : 'red'} icon={answers[i] === s.answer ? 'check-circle' : 'x-circle'}>
              {`${answers[i] === s.answer ? 'Correct.' : `It is ${LABEL[s.answer].toLowerCase()}.`} ${s.why}`}
            </Callout>
          ) : null}
        </Card>
      ))}

      <Card style={{ gap: 12 }}>
        <T v="title">Under risk, you can calculate</T>
        <T v="small" color={colors.muted}>
          Expected value: multiply each outcome by its probability, then add them up. Try a paper bet of 100.
        </T>
        <Row gap={12} style={{ alignItems: 'flex-start' }}>
          {input('Gain if right', win, setWin)}
          {input('Chance right (%)', pWin, setPWin)}
          {input('Loss if wrong', loss, setLoss)}
        </Row>
        <Row style={{ justifyContent: 'space-between', padding: 12, borderRadius: radius.control, backgroundColor: colors.accentTint }}>
          <T v="small" weight="medium">Expected value</T>
          <T v="h2" weight="bold" color={ev >= 0 ? colors.accent : colors.red}>{`${ev >= 0 ? '+' : ''}${ev}`}</T>
        </Row>
        <T v="small" color={colors.muted}>
          Under uncertainty the probability you need does not exist yet. That is why Thesis asks for a hypothesis and
          evidence before any paper decision.
        </T>
      </Card>

      <Callout tone="caution" icon="alert-triangle">
        The Hype Cycle (Gartner): new things are over-loved, then under-loved, and only then used. A tip that arrives at
        the peak of inflated expectations feels most certain exactly when the odds are least known.
      </Callout>
    </Screen>
  );
}
