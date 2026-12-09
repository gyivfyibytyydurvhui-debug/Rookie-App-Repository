import React, { useMemo, useState } from 'react';
import { Pressable, Share, View } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Button, Card, MetricRow, ProgressBar, Row, Screen, T } from '../src/components/ui';
import { QUESTIONS } from '../src/data/assessment';
import { baselineSummary, calibrationStatus, levelStatus, scoreBaseline } from '../src/logic/scoring';
import { useStore } from '../src/store/store';
import { colors } from '../src/theme';
import { FadeIn, useCountUp } from '../src/components/motion';

// Design screen 2.
export default function BaselineScreen() {
  const { state } = useStore();
  const b = useMemo(() => scoreBaseline(QUESTIONS, state.answers), [state.answers]);
  const [showReview, setShowReview] = useState(false);
  const shown = useCountUp(b.total);
  const history = state.baselineHistory;
  const prev = history.length >= 2 ? history[history.length - 2].total : null;

  // Shareable result card: shares the readiness score, never returns or picks.
  const share = () =>
    Share.share({
      message: `My Baseline Readiness on Thesis is ${b.total}/100. Calibration: ${calibrationStatus(b.confidenceGap).label}. Evidence over hype.`,
    });

  return (
    <Screen footer={<Button label="Open my learning path" onPress={() => router.replace('/(tabs)/learn')} />}>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="h1" accessibilityRole="header">Your baseline</T>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Share result card"
          onPress={share}
          style={{
            width: 44,
            height: 44,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Feather name="share" size={18} color={colors.text} />
        </Pressable>
      </Row>

      <Card style={{ gap: 6 }}>
        <T v="small" weight="medium" color={colors.muted}>Baseline Readiness</T>
        <Row gap={6} style={{ alignItems: 'baseline' }}>
          <T v="display" color={colors.accent}>{String(shown)}</T>
          <T v="h2" weight="medium" color={colors.muted}>/100</T>
          {prev !== null ? (
            <T v="small" weight="semibold" color={b.total >= prev ? colors.green : colors.red}>
              {`${b.total >= prev ? '+' : ''}${b.total - prev} since last time`}
            </T>
          ) : null}
        </Row>
        <ProgressBar value={b.total} height={8} label="Baseline Readiness" />
        <T v="small" color={colors.muted} style={{ marginTop: 6, fontSize: 14, lineHeight: 20 }}>
          {baselineSummary(b)}
        </T>
      </Card>

      <FadeIn delay={250}>
      <Card style={{ paddingVertical: 4 }}>
        <MetricRow label="Understanding" value={b.understanding} status={levelStatus(b.understanding)} />
        <MetricRow label="Information habits" value={b.information} status={levelStatus(b.information)} />
        <MetricRow
          label="Calibration"
          value={b.calibration}
          status={calibrationStatus(b.confidenceGap)}
          note={`Average confidence ${b.meanConfidence}% · accuracy ${b.accuracy}%`}
        />
        <MetricRow label="Bias resistance" value={b.bias} status={levelStatus(b.bias)} last />
      </Card>
      </FadeIn>

      <T v="small" color={colors.muted}>
        This score uses only your 20 answers and confidence ratings. No market data, and nothing here says whether any
        investment is good.
      </T>

      <Button
        variant="secondary"
        label={showReview ? 'Hide answers' : 'Review the answers'}
        onPress={() => setShowReview((x) => !x)}
      />
      {showReview
        ? QUESTIONS.map((q, i) => {
            const a = state.answers[q.id];
            const best = q.options.findIndex((o) => o.score === 100);
            const right = a && a.choice === best;
            return (
              <Card key={q.id} style={{ gap: 6 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <T v="caption" color={colors.muted}>{`Question ${i + 1}`}</T>
                  <T v="caption" weight="semibold" color={right ? colors.green : colors.red}>
                    {right ? 'Best answer' : 'Not the best answer'}
                    {a ? ` · ${a.confidence}% sure` : ''}
                  </T>
                </Row>
                <T v="title">{q.prompt}</T>
                <T v="small">{`Best answer: ${q.options[best].label}`}</T>
                <T v="small" color={colors.muted}>{q.explanation}</T>
                {q.concept ? <T v="caption" color={colors.accent}>{q.concept}</T> : null}
              </Card>
            );
          })
        : null}
      <View style={{ height: 8 }} />
    </Screen>
  );
}
