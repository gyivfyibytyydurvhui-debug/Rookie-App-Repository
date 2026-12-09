import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Callout, Header, OptionRow, ProgressBar, Screen, T } from '../../src/components/ui';
import { RATIOS, ratioById } from '../../src/data/ratios';
import { buildExercise } from '../../src/logic/exercises';
import { useStore } from '../../src/store/store';
import { colors } from '../../src/theme';
import { FadeIn, haptic } from '../../src/components/motion';

export default function Exercise() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const ratio = ratioById(String(id));
  const { dispatch } = useStore();
  const qs = useMemo(() => (ratio ? buildExercise(ratio, RATIOS) : []), [ratio]);
  const [i, setI] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);

  if (!ratio) return null;
  const finished = i >= qs.length;

  if (finished) {
    return (
      <Screen footer={<Button label="Back to Learn" onPress={() => router.replace('/(tabs)/learn')} />}>
        <Header label={ratio.name} onBack={() => router.replace('/(tabs)/learn')} />
        <T v="h1">{`${score} of ${qs.length} correct`}</T>
        <T v="body" color={colors.muted}>
          {score === qs.length
            ? `Lesson complete. ${ratio.name} now counts towards the understanding part of your idea readiness.`
            : 'Lesson complete. Review the formula and limits, then try again any time.'}
        </T>
      </Screen>
    );
  }

  const q = qs[i];
  const correct = choice === q.correct;

  const onPress = () => {
    if (!checked) {
      setChecked(true);
      if (correct) {
        setScore((s) => s + 1);
        haptic.success();
      } else haptic.warning();
      return;
    }
    if (i === qs.length - 1) {
      dispatch({ type: 'lessonDone', id: ratio.id });
      dispatch({ type: 'exerciseDone', id: ratio.id });
    }
    setI(i + 1);
    setChoice(null);
    setChecked(false);
  };

  return (
    <Screen footer={<Button label={checked ? 'Next' : 'Check'} onPress={onPress} disabled={choice === null} />}>
      <View style={{ gap: 12 }}>
        <Header label={`${ratio.name} · Exercise ${i + 1} of ${qs.length}`} />
        <ProgressBar value={((i + 1) / qs.length) * 100} label="Exercise progress" />
      </View>
      <FadeIn key={i} from="right" distance={28} style={{ gap: 16 }}>
        <T v="h2" accessibilityRole="header">{q.prompt}</T>
        <View accessibilityRole="radiogroup" style={{ gap: 10 }}>
          {q.options.map((o, k) => (
            <OptionRow key={o} label={o} selected={choice === k} onPress={() => !checked && setChoice(k)} />
          ))}
        </View>
      </FadeIn>
      {checked ? (
        <FadeIn distance={8}>
          <Callout tone={correct ? 'green' : 'red'} icon={correct ? 'check-circle' : 'x-circle'}>
            {`${correct ? 'Correct. ' : `Not quite. The answer is “${q.options[q.correct]}”. `}${q.why}`}
          </Callout>
        </FadeIn>
      ) : null}
    </Screen>
  );
}
