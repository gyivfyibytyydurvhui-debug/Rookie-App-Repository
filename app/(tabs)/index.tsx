import React from 'react';
import { Pressable, View } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Button, Card, Chip, ListLink, ProgressBar, Row, Screen, T } from '../../src/components/ui';
import { QUESTIONS } from '../../src/data/assessment';
import { groupIdeaReadiness, readinessTone, scoreBaseline } from '../../src/logic/scoring';
import { useStore, weekStreak } from '../../src/store/store';
import { colors } from '../../src/theme';

export default function Home() {
  const { state, dispatch } = useStore();
  const b = scoreBaseline(QUESTIONS, state.answers);
  const streak = weekStreak(state.activeDays);

  return (
    <Screen>
      <Row style={{ justifyContent: 'space-between' }}>
        <T v="h1" accessibilityRole="header">Thesis</T>
        <Chip label={`${streak}-week learning streak`} tone={streak > 0 ? 'accent' : 'neutral'} />
      </Row>

      {!state.accountPromptDismissed ? (
        <Card tone="accent" style={{ gap: 8 }}>
          <T v="title">Save your progress</T>
          <T v="small">You are using Thesis as a guest. Create a free account to keep your scores and join groups on other phones.</T>
          <Row>
            <Button label="Create account" style={{ height: 40, flex: 1 }} onPress={() => router.push('/account')} />
            <Button variant="ghost" label="Later" style={{ height: 40 }} onPress={() => dispatch({ type: 'dismissAccountPrompt' })} />
          </Row>
        </Card>
      ) : null}

      <Pressable accessibilityRole="button" onPress={() => router.push('/baseline')}>
        <Card style={{ gap: 8 }}>
          <Row style={{ justifyContent: 'space-between' }}>
            <T v="small" weight="medium" color={colors.muted}>Baseline Readiness</T>
            <Feather name="chevron-right" size={16} color={colors.muted} />
          </Row>
          <Row gap={4} style={{ alignItems: 'baseline' }}>
            <T v="h1" color={colors.accent} style={{ fontSize: 36, lineHeight: 40 }}>{String(b.total)}</T>
            <T v="body" color={colors.muted}>/100</T>
          </Row>
          <ProgressBar value={b.total} label="Baseline Readiness" />
        </Card>
      </Pressable>

      <Button label="Check a tip" icon="check-circle" onPress={() => router.push('/claim/new')} />

      <View style={{ gap: 8 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="overline" color={colors.muted}>Your groups</T>
          <Pressable accessibilityRole="button" onPress={() => router.push('/group/new')} style={{ minHeight: 44, justifyContent: 'center' }}>
            <T v="small" weight="semibold" color={colors.accent}>New group</T>
          </Pressable>
        </Row>
        {state.groups.length ? (
          <Card style={{ padding: 0 }}>
            {state.groups.map((g, i) => {
              const open = g.ideas.filter((x) => !x.review);
              const avg = open.length ? Math.round(open.reduce((s, x) => s + groupIdeaReadiness(x), 0) / open.length) : null;
              return (
                <ListLink
                  key={g.id}
                  title={g.name}
                  subtitle={`${g.members.length} members · ${open.length} open ideas`}
                  onPress={() => router.push(`/group/${g.id}`)}
                  right={avg !== null ? <Chip label={`Ready ${avg}`} tone={readinessTone(avg)} /> : undefined}
                  last={i === state.groups.length - 1}
                />
              );
            })}
          </Card>
        ) : (
          <Card style={{ gap: 6 }}>
            <T v="title">Decide together, without groupthink</T>
            <T v="small" color={colors.muted}>
              Create a group for your club or friends. Members add evidence for and against, a devil’s advocate argues the
              other side, and votes stay private until everyone has voted.
            </T>
          </Card>
        )}
      </View>
    </Screen>
  );
}
