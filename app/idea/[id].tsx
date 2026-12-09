import React, { useMemo } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Button, Card, Chip, Disclaimer, Header, MetricRow, Row, Screen, T } from '../../src/components/ui';
import { ratioById } from '../../src/data/ratios';
import { toInputs } from '../../src/logic/ideaInputs';
import { improvements, scoreReadiness, WAIT_MS } from '../../src/logic/scoring';
import { useStore } from '../../src/store/store';
import { colors } from '../../src/theme';
import { FadeIn, useCountUp } from '../../src/components/motion';

// Design screen 9. Measures how well-grounded the PERSON is, not whether the investment is good.
export default function IdeaReadiness() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useStore();
  const idea = state.ideas.find((i) => i.id === id);
  const inputs = useMemo(() => (idea ? toInputs(idea, state.lessonsDone) : null), [idea, state.lessonsDone]);
  const r0 = inputs ? scoreReadiness(inputs).total : 0;
  const shown = useCountUp(r0);
  if (!idea || !inputs) return null;
  const r = scoreReadiness(inputs);
  const todo = improvements(inputs, (rid) => ratioById(rid)?.name ?? rid);
  const waitUntil = new Date(idea.createdAt + WAIT_MS);

  const go = (todoId: string) => {
    if (todoId === 'lessons') {
      const first = idea.ratioIds.find((x) => !state.lessonsDone.includes(x));
      if (first) router.push(`/lesson/${first}`);
    } else if (todoId === 'wait') {
      // nothing to open: the wait completes by itself
    } else router.push({ pathname: '/claim/new', params: { id: idea.id } });
  };

  return (
    <Screen footer={<Button variant="secondary" label="Edit the claim check" onPress={() => router.push({ pathname: '/claim/new', params: { id: idea.id } })} />}>
      <Header label="Idea readiness" />
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="h1" accessibilityRole="header" style={{ fontSize: 26, lineHeight: 32, flex: 1 }}>{idea.asset}</T>
        <Chip label={`From ${idea.claimSource}`} />
      </Row>

      <Card style={{ gap: 6 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <Row gap={4} style={{ alignItems: 'baseline' }}>
            <T v="display" color={colors.accent} style={{ fontSize: 52, lineHeight: 56 }}>{String(shown)}</T>
            <T v="h2" weight="regular" color={colors.muted} style={{ fontSize: 18 }}>/100</T>
          </Row>
          <Chip label={r.status.label} tone={r.status.tone} />
        </Row>
        <T v="small" color={colors.muted}>
          Measures how well-grounded you are on this idea, not whether it is a good investment.
        </T>
      </Card>

      <Card style={{ paddingVertical: 4 }}>
        <MetricRow label="Understanding of the company" value={r.understanding} />
        <MetricRow label="Information quality" value={r.information} />
        <MetricRow
          label="Bias risk"
          value={r.biasRisk}
          barColor={r.biasRisk >= 50 ? colors.red : colors.accent}
          status={r.biasRisk >= 50 ? { label: 'High', tone: 'red' } : undefined}
        />
        <View style={{ paddingVertical: 14, gap: 4 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="title">Confidence gap</T>
            <T v="title" color={r.confidenceGap > 10 ? colors.red : colors.text}>{`${r.confidenceGap > 0 ? '+' : ''}${r.confidenceGap} pts`}</T>
          </Row>
          <T v="caption" color={colors.muted}>
            {r.confidenceGap > 0
              ? `You are ${r.confidenceGap} points more sure than your evidence supports.`
              : 'Your confidence is in line with your evidence.'}
          </T>
        </View>
      </Card>

      <FadeIn delay={300}>
      {todo.length ? (
        <Card tone="accent" style={{ gap: 4 }}>
          <T v="title" style={{ marginBottom: 4 }}>To raise it</T>
          {todo.map((t) => (
            <Pressable key={t.id} accessibilityRole="button" onPress={() => go(t.id)} style={{ minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Feather name={t.id === 'wait' ? 'clock' : 'square'} size={16} color={colors.accent} />
              <T v="small" style={{ flex: 1, fontSize: 14 }}>
                {t.id === 'wait' ? `${t.label} (until ${waitUntil.toLocaleString([], { weekday: 'short', hour: '2-digit', minute: '2-digit' })})` : t.label}
              </T>
              <T v="caption" weight="semibold" color={colors.accent}>{`+${t.gain}`}</T>
            </Pressable>
          ))}
        </Card>
      ) : (
        <Card tone="green" style={{ gap: 4 }}>
          <T v="title">You did the work</T>
          <T v="small">Your decision is well-grounded. Whatever you decide, write down your review date and stopping rule.</T>
        </Card>
      )}
      </FadeIn>

      <Disclaimer />
    </Screen>
  );
}
