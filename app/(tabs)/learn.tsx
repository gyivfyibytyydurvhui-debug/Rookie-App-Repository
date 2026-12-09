import React, { useMemo, useState } from 'react';
import { ScrollView, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Card, Chip, ListLink, ProgressBar, Row, Screen, T, ToggleChip } from '../../src/components/ui';
import { GROUP_LABEL, RATIOS, RatioGroup, RISK_LESSON_ID } from '../../src/data/ratios';
import { QUESTIONS } from '../../src/data/assessment';
import { scoreBaseline } from '../../src/logic/scoring';
import { useStore } from '../../src/store/store';
import { colors, fonts, radius } from '../../src/theme';
import { FadeIn } from '../../src/components/motion';

// Design screen 7.
export default function Learn() {
  const { state } = useStore();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<RatioGroup | 'all'>('all');

  // Learning path: if understanding is weak, start with leverage and profitability basics.
  const nextUp = useMemo(() => {
    const b = scoreBaseline(QUESTIONS, state.answers);
    const order = b.understanding < 50
      ? ['debt-to-equity', 'net-margin', 'current-ratio', 'pe']
      : ['pe', 'roe', 'interest-coverage', 'fcf-yield'];
    return order.find((id) => !state.lessonsDone.includes(id)) ?? RATIOS.find((r) => !state.lessonsDone.includes(r.id))?.id;
  }, [state.answers, state.lessonsDone]);

  const list = RATIOS.filter(
    (r) => (group === 'all' || r.group === group) && r.name.toLowerCase().includes(query.trim().toLowerCase()),
  ).sort((a, b) => (a.id === nextUp ? -1 : b.id === nextUp ? 1 : 0));

  const done = state.lessonsDone.filter((id) => RATIOS.some((r) => r.id === id)).length;

  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <T v="h1" accessibilityRole="header">Learn</T>
        <T v="small" color={colors.muted} style={{ fontSize: 14 }}>
          {`${RATIOS.length} ratios, taught with real company statements`}
        </T>
      </View>

      <View>
        <Feather name="search" size={18} color={colors.muted} style={{ position: 'absolute', left: 14, top: 13, zIndex: 1 }} />
        <TextInput
          accessibilityLabel="Search ratios"
          placeholder="Search ratios"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={setQuery}
          style={{
            height: 44,
            borderRadius: radius.control,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.card,
            paddingLeft: 42,
            paddingRight: 14,
            fontFamily: fonts.regular,
            fontSize: 15,
            color: colors.text,
            outlineColor: colors.accent, // web focus ring in the accent colour
          }}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 20 }} style={{ marginRight: -20, flexGrow: 0 }}>
        <ToggleChip label="All" solid selected={group === 'all'} onPress={() => setGroup('all')} />
        {(Object.keys(GROUP_LABEL) as RatioGroup[]).map((g) => (
          <ToggleChip key={g} label={GROUP_LABEL[g]} solid selected={group === g} onPress={() => setGroup(g)} />
        ))}
      </ScrollView>

      <Card style={{ gap: 8, paddingVertical: 12 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="small" weight="semibold">Your progress</T>
          <T v="small" color={colors.muted}>{`${done} of ${RATIOS.length} ratios`}</T>
        </Row>
        <ProgressBar value={(done / RATIOS.length) * 100} label="Lessons completed" />
      </Card>

      <Card style={{ padding: 0 }}>
        <ListLink
          title="Risk and uncertainty"
          subtitle="Decisions · 6 min · unlocks higher-risk paper trading"
          onPress={() => router.push(`/lesson/${RISK_LESSON_ID}`)}
          right={state.riskLessonDone ? <Chip label="Done" tone="green" icon="check" /> : undefined}
        />
        {list.map((r, i) => {
          const isDone = state.lessonsDone.includes(r.id);
          return (
            <FadeIn key={r.id} delay={40 + Math.min(i, 8) * 35} distance={8}>
            <ListLink
              key={r.id}
              title={r.name}
              subtitle={`${GROUP_LABEL[r.group]} · ${r.minutes} min`}
              onPress={() => router.push(`/lesson/${r.id}`)}
              last={i === list.length - 1}
              right={
                isDone ? (
                  <Chip label="Done" tone="green" icon="check" />
                ) : r.id === nextUp ? (
                  <Chip label="Next up" tone="accent" />
                ) : undefined
              }
            />
            </FadeIn>
          );
        })}
        {list.length === 0 ? (
          <View style={{ padding: 16 }}>
            <T v="small" color={colors.muted}>No ratio matches that search.</T>
          </View>
        ) : null}
      </Card>
    </Screen>
  );
}
