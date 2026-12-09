import React from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Callout, Card, Disclaimer, Header, Row, Screen, T } from '../../src/components/ui';
import { categoryById } from '../../src/data/categories';
import { RISK_LESSON_ID } from '../../src/data/ratios';
import { useStore } from '../../src/store/store';
import { colors, toneColors } from '../../src/theme';

const LEVELS = ['Low', 'Moderate', 'High', 'Very high', 'Extreme'];

// Design screen 5 (memecoins), used for every category.
export default function CategoryScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useStore();
  const c = categoryById(String(id));
  if (!c) return null;
  const meterColor = c.level >= 4 ? colors.red : c.level === 3 ? colors.caution : colors.accent;
  const locked = c.needsRiskLesson && !state.riskLessonDone;

  return (
    <Screen
      footer={
        locked ? (
          <Button label="Start the lesson" onPress={() => router.push(`/lesson/${RISK_LESSON_ID}`)} />
        ) : (
          <Button variant="secondary" label="Check a tip in this category" onPress={() => router.push('/claim/new')} />
        )
      }
    >
      <Header label="Markets · Category" />
      <T v="h1" accessibilityRole="header" style={{ fontSize: 26, lineHeight: 32 }}>{c.name}</T>

      <Card style={{ gap: 10 }}>
        <Row style={{ justifyContent: 'space-between' }}>
          <T v="small" weight="semibold" color={colors.muted}>Risk level</T>
          <T v="title" weight="bold" color={c.level >= 4 ? colors.red : c.level === 3 ? colors.caution : colors.text}>{c.risk}</T>
        </Row>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Risk level"
          accessibilityValue={{ min: 1, max: 5, now: c.level, text: c.risk }}
          style={{ flexDirection: 'row', gap: 4 }}
        >
          {[1, 2, 3, 4, 5].map((k) => (
            <View key={k} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: k <= c.level ? meterColor : colors.track }} />
          ))}
        </View>
        <Row style={{ justifyContent: 'space-between' }}>
          {LEVELS.map((l) => (
            <T key={l} v="caption" color={colors.muted} style={{ fontSize: 11 }}>{l}</T>
          ))}
        </Row>
        <T v="body" style={{ fontSize: 14, lineHeight: 20 }}>
          <T v="body" weight="semibold" style={{ fontSize: 14 }}>What it is. </T>
          {c.whatItIs}
        </T>
        <T v="caption" color={colors.muted}>{c.condition}</T>
      </Card>

      <Card style={{ gap: 8 }}>
        <T v="title">What can go wrong</T>
        {c.wrong.map((w) => (
          <Row key={w} gap={10} style={{ alignItems: 'flex-start' }}>
            <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: toneColors.red.fg, marginTop: 7 }} />
            <T v="body" style={{ flex: 1, fontSize: 14, lineHeight: 20 }}>{w}</T>
          </Row>
        ))}
      </Card>

      <Card style={{ gap: 8 }}>
        <T v="title">Evidence you can check</T>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 8 }}>
          {c.evidence.map((e) => (
            <T key={e} v="small" style={{ width: '50%', paddingRight: 8 }}>{e}</T>
          ))}
        </View>
      </Card>

      {c.needsRiskLesson ? (
        <Callout tone={locked ? 'caution' : 'green'} icon={locked ? 'lock' : 'unlock'}>
          {locked ? 'Paper trading unlocks after the risk lesson (6 min).' : 'Risk lesson done: paper trading is unlocked.'}
        </Callout>
      ) : null}
      <Disclaimer />
    </Screen>
  );
}
