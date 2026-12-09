import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Button, Card, Header, Row, Screen, T } from '../src/components/ui';
import { FREE_GROUP_LIMIT, FREE_LESSON_LIMIT, useStore } from '../src/store/store';
import { colors } from '../src/theme';

// Soft paywall. The core (assessment, claim check, one group) stays free.
// Purchases are wired through RevenueCat in the release build (see docs/ROADMAP.md);
// in development the button toggles Pro locally so every screen can be tested.
export default function Paywall() {
  const { state, dispatch } = useStore();
  const item = (text: string) => (
    <Row gap={10}>
      <Feather name="check" size={16} color={colors.accent} />
      <T v="body" style={{ flex: 1 }}>{text}</T>
    </Row>
  );
  return (
    <Screen
      footer={
        <>
          <Button
            label={state.isPro ? 'Pro is active' : 'Try Pro'}
            disabled={state.isPro}
            onPress={() => {
              dispatch({ type: 'setPro', value: true });
              router.back();
            }}
          />
          <Button variant="ghost" label="Not now" onPress={() => router.back()} />
        </>
      }
    >
      <Header label="Thesis Pro" />
      <T v="h1">Keep learning without limits</T>
      <Card style={{ gap: 12 }}>
        {item('Unlimited ratio lessons')}
        {item('Unlimited groups for your club and friends')}
        {item('Full decision history and review reports')}
      </Card>
      <View style={{ gap: 6 }}>
        <T v="small" color={colors.muted}>
          {`Free includes the assessment, claim checks, ${FREE_LESSON_LIMIT} lessons and ${FREE_GROUP_LIMIT} group.`}
        </T>
        <T v="small" color={colors.muted}>Pro never adds trading signals or picks. It is a learning tool, not investment advice.</T>
      </View>
    </Screen>
  );
}
