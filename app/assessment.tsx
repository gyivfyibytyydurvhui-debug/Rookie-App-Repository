import React, { useState } from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import {
  Button,
  Callout,
  ConfidenceSlider,
  Header,
  OptionRow,
  ProgressBar,
  Screen,
  T,
} from '../src/components/ui';
import { DIMENSION_LABEL, QUESTIONS } from '../src/data/assessment';
import { scoreBaseline } from '../src/logic/scoring';
import { useStore } from '../src/store/store';
import { colors } from '../src/theme';
import { FadeIn, haptic } from '../src/components/motion';

// Design screen 1. One question per step, confidence after each answer, no market data.
export default function Assessment() {
  const { state, dispatch } = useStore();
  const firstUnanswered = QUESTIONS.findIndex((q) => !state.answers[q.id]);
  const [index, setIndex] = useState(firstUnanswered === -1 ? 0 : firstUnanswered);
  const q = QUESTIONS[index];
  const saved = state.answers[q.id];
  const [choice, setChoice] = useState<number | null>(saved ? saved.choice : null);
  const [confidence, setConfidence] = useState<number>(saved ? saved.confidence : 50);

  const goTo = (i: number) => {
    const next = QUESTIONS[i];
    const a = state.answers[next.id];
    setIndex(i);
    setChoice(a ? a.choice : null);
    setConfidence(a ? a.confidence : 50);
  };

  const onContinue = () => {
    if (choice === null) return;
    dispatch({ type: 'answer', qid: q.id, answer: { choice, confidence } });
    if (index < QUESTIONS.length - 1) {
      goTo(index + 1);
    } else {
      const answers = { ...state.answers, [q.id]: { choice, confidence } };
      const b = scoreBaseline(QUESTIONS, answers);
      dispatch({ type: 'finishAssessment', total: b.total });
      haptic.success();
      router.replace('/baseline');
    }
  };

  return (
    <Screen
      footer={
        <Button
          label={index === QUESTIONS.length - 1 ? 'See my baseline' : 'Continue'}
          onPress={onContinue}
          disabled={choice === null}
        />
      }
    >
      <View style={{ gap: 12 }}>
        <Header
          label={`Question ${index + 1} of ${QUESTIONS.length} · ${DIMENSION_LABEL[q.dimension]}`}
          onBack={() => (index > 0 ? goTo(index - 1) : router.back())}
        />
        <ProgressBar value={((index + 1) / QUESTIONS.length) * 100} label="Assessment progress" />
      </View>

      <FadeIn key={q.id} from="right" distance={28} style={{ gap: 16 }}>
        <T v="h2" accessibilityRole="header">{q.prompt}</T>
        <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
          {q.options.map((o, i) => (
            <FadeIn key={o.label} delay={60 + i * 50} distance={8}>
              <OptionRow label={o.label} selected={choice === i} onPress={() => setChoice(i)} />
            </FadeIn>
          ))}
        </View>
      </FadeIn>

      <ConfidenceSlider label="How sure are you?" value={confidence} onChange={setConfidence} />

      <Callout icon="info">
        Your confidence is compared with your accuracy to measure calibration. No market data is used in this
        assessment.
      </Callout>
      <T v="caption" color={colors.muted} style={{ textAlign: 'center' }}>
        Choosing “I don’t know” with low confidence counts as well calibrated.
      </T>
    </Screen>
  );
}
