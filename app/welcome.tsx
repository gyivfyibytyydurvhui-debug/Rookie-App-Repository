import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Callout, Card, Screen, T } from '../src/components/ui';
import { colors } from '../src/theme';

// First open (guest mode). Quiz-based onboarding ending in a personalised result.
export default function Welcome() {
  return (
    <Screen
      footer={
        <>
          <Button label="Start the assessment" onPress={() => router.push('/assessment')} />
          <T v="caption" color={colors.muted} style={{ textAlign: 'center' }}>
            No account needed. You can create one later to save your progress.
          </T>
        </>
      }
    >
      <View style={{ gap: 12, marginTop: 24 }}>
        <T v="overline" color={colors.accent}>Thesis</T>
        <T v="h1" style={{ fontSize: 30, lineHeight: 36 }}>Evidence over hype.</T>
        <T v="body" color={colors.muted}>
          Before you act on the next tip, find out how ready you are to make a decision based on evidence.
        </T>
      </View>
      <Card style={{ gap: 12 }}>
        <T v="title">20 questions · about 6 minutes</T>
        <T v="small" color={colors.muted}>
          After each answer you rate how sure you are. Thesis compares your confidence with your accuracy, then gives you
          a Baseline Readiness score out of 100 and a learning path.
        </T>
      </Card>
      <Callout icon="shield">
        Thesis never tells you what to buy. All investing in the app is paper trading with simulated money.
      </Callout>
    </Screen>
  );
}
