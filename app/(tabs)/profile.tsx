import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Card, Chip, ListLink, Row, Screen, T } from '../../src/components/ui';
import { useStore, weekStreak, fmtDate } from '../../src/store/store';
import { colors, DISCLAIMER } from '../../src/theme';

export default function Profile() {
  const { state, dispatch } = useStore();
  const history = state.baselineHistory;
  return (
    <Screen>
      <T v="h1" accessibilityRole="header">Profile</T>
      <Card style={{ gap: 8 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="title">Guest</T>
          <Chip label={state.isPro ? 'Pro' : 'Free'} tone={state.isPro ? 'accent' : 'neutral'} />
        </Row>
        <T v="small" color={colors.muted}>{`${weekStreak(state.activeDays)}-week learning streak · ${state.lessonsDone.length} lessons done`}</T>
        <Button variant="secondary" label="Create an account" onPress={() => router.push('/account')} />
      </Card>

      <Card style={{ gap: 8 }}>
        <T v="title">Baseline history</T>
        {history.length ? (
          history.map((h, i) => (
            <Row key={h.date + i} style={{ justifyContent: 'space-between' }}>
              <T v="small">{fmtDate(h.date)}</T>
              <T v="small" weight="semibold" color={colors.accent}>{`${h.total}/100`}</T>
            </Row>
          ))
        ) : (
          <T v="small" color={colors.muted}>No results yet.</T>
        )}
        <Button
          variant="secondary"
          label="Retake the assessment"
          onPress={() => {
            dispatch({ type: 'restartAssessment' });
            router.push('/assessment');
          }}
        />
      </Card>

      <Card style={{ padding: 0 }}>
        <ListLink title="How Thesis uses course theory" subtitle="Decisions under uncertainty, biases, groupthink, hypotheses" onPress={() => router.push('/theory')} />
        <ListLink title={state.isPro ? 'Thesis Pro is active' : 'Thesis Pro'} subtitle="Unlimited groups and lessons" onPress={() => router.push('/paywall')} last />
      </Card>

      <View style={{ gap: 8 }}>
        <T v="caption" color={colors.muted}>{`${DISCLAIMER} All investing in Thesis is paper trading with simulated money. Thesis never recommends what to buy or sell.`}</T>
        <Button variant="ghost" label="Delete all data on this phone" onPress={() => dispatch({ type: 'reset' })} />
      </View>
    </Screen>
  );
}
