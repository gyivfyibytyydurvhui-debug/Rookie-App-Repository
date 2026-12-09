import React from 'react';
import { View } from 'react-native';
import { router } from 'expo-router';
import { Button, Callout, Card, Chip, ListLink, Screen, T } from '../../src/components/ui';
import { toInputs } from '../../src/logic/ideaInputs';
import { readinessTone, scoreReadiness } from '../../src/logic/scoring';
import { useStore, fmtDate } from '../../src/store/store';
import { colors } from '../../src/theme';

export default function Check() {
  const { state } = useStore();
  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <T v="h1" accessibilityRole="header">Claim check</T>
        <T v="small" color={colors.muted} style={{ fontSize: 14 }}>
          Turn a tip into a hypothesis you can test against real statements.
        </T>
      </View>
      <Button label="Check a new tip" icon="plus" onPress={() => router.push('/claim/new')} />
      <Callout icon="info">
        Thesis does not scan links or screenshots, and it never says whether to buy. It checks how well-grounded your
        decision is.
      </Callout>
      {state.ideas.length ? (
        <Card style={{ padding: 0 }}>
          {state.ideas.map((idea, i) => {
            const r = scoreReadiness(toInputs(idea, state.lessonsDone));
            return (
              <ListLink
                key={idea.id}
                title={idea.asset || 'Untitled idea'}
                subtitle={`From ${idea.claimSource} · ${fmtDate(idea.createdAt)}`}
                onPress={() => router.push(`/idea/${idea.id}`)}
                right={<Chip label={`Ready ${r.total}`} tone={readinessTone(r.total)} />}
                last={i === state.ideas.length - 1}
              />
            );
          })}
        </Card>
      ) : (
        <T v="small" color={colors.muted}>Your checked ideas will appear here.</T>
      )}
    </Screen>
  );
}
