import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Callout, Card, Header, Row, Screen, Segmented, T } from '../../src/components/ui';
import { GROUP_LABEL, RATIOS, computeRatio, formatRatio, ratioById, RISK_LESSON_ID } from '../../src/data/ratios';
import { FREE_LESSON_LIMIT, useStore } from '../../src/store/store';
import { colors, fonts, radius } from '../../src/theme';
import RiskLesson from '../../src/screens/RiskLesson';

// Design screen 8.
export default function Lesson() {
  const { id, a: qa, b: qb, source } = useLocalSearchParams<{ id: string; a?: string; b?: string; source?: string }>();
  const { state } = useStore();
  const ratio = ratioById(String(id));
  const [tab, setTab] = useState<'formula' | 'meaning' | 'limits'>('formula');
  const [a, setA] = useState(qa ?? (ratio ? String(ratio.inputs[0].example) : ''));
  const [b, setB] = useState(qb ?? (ratio ? String(ratio.inputs[1].example) : ''));

  if (id === RISK_LESSON_ID) return <RiskLesson />;
  if (!ratio)
    return (
      <Screen>
        <Header />
        <T v="body">This lesson does not exist.</T>
      </Screen>
    );

  const sameGroup = RATIOS.filter((r) => r.group === ratio.group);
  const position = sameGroup.findIndex((r) => r.id === ratio.id) + 1;
  const value = computeRatio(ratio, parseFloat(a), parseFloat(b));
  const isDone = state.lessonsDone.includes(ratio.id);
  const locked = !state.isPro && !isDone && state.lessonsDone.length >= FREE_LESSON_LIMIT;

  const field = (label: string, v: string, set: (t: string) => void) => (
    <View style={{ flex: 1, gap: 6 }}>
      <T v="caption" weight="medium" color={colors.muted}>{label}</T>
      <TextInput
        accessibilityLabel={label}
        value={v}
        onChangeText={set}
        keyboardType="decimal-pad"
        style={{
          height: 44,
          borderRadius: radius.control,
          borderWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: 12,
          fontSize: 16,
          fontFamily: fonts.semibold,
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
        locked ? (
          <Button label="Unlock with Pro" onPress={() => router.push('/paywall')} />
        ) : (
          <Button label="Do the exercise (3 questions)" onPress={() => router.push(`/exercise/${ratio.id}`)} />
        )
      }
    >
      <Header label={`${GROUP_LABEL[ratio.group]} · Lesson ${position} of ${sameGroup.length}`} />
      <T v="h1" accessibilityRole="header" style={{ fontSize: 26, lineHeight: 32 }}>{ratio.name}</T>

      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { key: 'formula', label: 'Formula' },
          { key: 'meaning', label: 'Meaning' },
          { key: 'limits', label: 'Limits' },
        ]}
      />

      {tab === 'formula' ? (
        <Card style={{ gap: 10 }}>
          <Row gap={12}>
            <T v="title">{`${ratio.short.split(' ')[0] === ratio.short ? ratio.short : ratio.name} =`}</T>
            <View style={{ alignItems: 'center', gap: 4, flex: 1 }}>
              <T v="title" style={{ textAlign: 'center' }}>{ratio.numerator}</T>
              <View style={{ height: 1.5, alignSelf: 'stretch', backgroundColor: colors.text }} />
              <T v="title" style={{ textAlign: 'center' }}>{ratio.denominator}</T>
            </View>
            {ratio.unit === '%' ? <T v="title">× 100</T> : null}
          </Row>
          <T v="small" color={colors.muted} style={{ fontSize: 14, lineHeight: 20 }}>{ratio.meaning}</T>
        </Card>
      ) : tab === 'meaning' ? (
        <Card style={{ gap: 8 }}>
          <T v="title">What it tells you</T>
          <T v="body">{ratio.meaning}</T>
          <T v="title" style={{ marginTop: 4 }}>How to read it</T>
          <T v="body">{ratio.interpretation}</T>
          <T v="small" color={colors.muted}>{`Higher usually means: ${ratio.higherMeans.toLowerCase()}.`}</T>
        </Card>
      ) : (
        <Card style={{ gap: 8 }}>
          <T v="title">Limitations</T>
          <T v="body">{ratio.limits}</T>
        </Card>
      )}

      <Card style={{ gap: 12 }}>
        <Row style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
          <T v="title">Try it</T>
          <T v="caption" color={colors.muted}>{source ? String(source) : 'Example figures'}</T>
        </Row>
        <Row gap={12} style={{ alignItems: 'flex-start' }}>
          {field(ratio.inputs[0].label, a, setA)}
          {field(ratio.inputs[1].label, b, setB)}
        </Row>
        <Row
          style={{
            justifyContent: 'space-between',
            padding: 12,
            paddingHorizontal: 14,
            borderRadius: radius.control,
            backgroundColor: colors.accentTint,
          }}
        >
          <T v="small" weight="medium" style={{ fontSize: 14 }}>{ratio.name}</T>
          <T v="h2" weight="bold" color={colors.accent} style={{ fontSize: 26 }}>{formatRatio(ratio, value)}</T>
        </Row>
        <T v="small" color={colors.muted}>
          {value === null
            ? `Enter a ${ratio.inputs[1].label.toLowerCase()} above zero to see the ratio.`
            : ratio.unit === '%'
              ? `${formatRatio(ratio, value)} of ${ratio.denominator.toLowerCase()}.`
              : `${formatRatio(ratio, value)} of ${ratio.numerator.toLowerCase()} for every 1 of ${ratio.denominator.toLowerCase()}.`}
        </T>
        {!source ? (
          <Button
            variant="secondary"
            label="Fill from a real filing"
            icon="file-text"
            onPress={() => router.push({ pathname: '/(tabs)/markets', params: { pickFor: ratio.id } })}
          />
        ) : null}
      </Card>

      <Callout tone="caution" icon="alert-triangle">
        {`Limitation: ${ratio.limits}`}
      </Callout>
    </Screen>
  );
}
