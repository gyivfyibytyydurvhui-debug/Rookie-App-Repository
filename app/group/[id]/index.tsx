import React from 'react';
import { Share, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Card, Chip, Disclaimer, Header, ListLink, Row, Screen, T } from '../../../src/components/ui';
import { groupIdeaReadiness, readinessTone } from '../../../src/logic/scoring';
import { useStore, weekStreak, fmtDate } from '../../../src/store/store';
import { colors, toneColors } from '../../../src/theme';

const AVATAR_TONES = ['accent', 'green', 'caution', 'neutral', 'red'] as const;

// Design screen 10.
export default function GroupHome() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state } = useStore();
  const g = state.groups.find((x) => x.id === id);
  if (!g) return null;

  const open = g.ideas.filter((x) => !x.review);
  const done = g.ideas.filter((x) => x.review);
  const avg = open.length ? Math.round(open.reduce((s, x) => s + groupIdeaReadiness(x), 0) / open.length) : null;
  const streak = weekStreak(g.activeWeeks);

  const invite = () =>
    Share.share({ message: `Join "${g.name}" on Thesis: we decide on evidence, not hype. (Invite links work once accounts are on.)` });

  const subtitle = (x: (typeof g.ideas)[number]) => {
    const proposer = g.members.find((m) => m.id === x.proposedBy)?.name ?? 'Someone';
    if (x.paper && !x.review) return `${proposer} · review ${fmtDate(x.reviewDate)}`;
    if (x.revealed) return `${proposer} · votes revealed`;
    if (x.votes.length) return `${proposer} · ${x.votes.length} of ${g.members.length} voted`;
    if (!x.evidence.length) return 'No evidence yet';
    return `${proposer} · ${x.evidence.length} evidence items`;
  };

  return (
    <Screen
      footer={
        <>
          <Disclaimer extra="Paper trading only." />
          <Button label="Add an idea" onPress={() => router.push(`/group/${g.id}/propose`)} />
        </>
      }
    >
      <Header
        label="Group"
        right={<Button variant="secondary" label="Invite" icon="plus" onPress={invite} style={{ height: 40, paddingHorizontal: 14 }} />}
      />
      <T v="h1" accessibilityRole="header">{g.name}</T>
      <Row gap={10}>
        <Row gap={0}>
          {g.members.slice(0, 5).map((m, i) => {
            const t = toneColors[AVATAR_TONES[i % AVATAR_TONES.length]];
            return (
              <View
                key={m.id}
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: t.bg,
                  borderWidth: 2,
                  borderColor: colors.bg,
                  marginLeft: i ? -8 : 0,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <T v="caption" weight="semibold" color={t.fg}>{m.name.slice(0, 2).toUpperCase()}</T>
              </View>
            );
          })}
        </Row>
        <T v="small" color={colors.muted} style={{ fontSize: 14 }}>{`${g.members.length} members`}</T>
      </Row>

      <Row gap={10} style={{ alignItems: 'stretch' }}>
        <Card style={{ flex: 1, gap: 4, padding: 14 }}>
          <T v="caption" weight="medium" color={colors.muted}>Decision streak</T>
          <T v="h1" style={{ fontSize: 22 }}>{`${streak} ${streak === 1 ? 'week' : 'weeks'}`}</T>
        </Card>
        <Card style={{ flex: 1, gap: 4, padding: 14 }}>
          <T v="caption" weight="medium" color={colors.muted}>Avg. group readiness</T>
          <T v="h1" color={colors.accent} style={{ fontSize: 22 }}>{avg === null ? '–' : `${avg}`}<T v="small" color={colors.muted}>{avg === null ? '' : '/100'}</T></T>
        </Card>
      </Row>

      <T v="overline" color={colors.muted}>Open ideas</T>
      {open.length ? (
        <Card style={{ padding: 0 }}>
          {open.map((x, i) => {
            const r = groupIdeaReadiness(x);
            return (
              <ListLink
                key={x.id}
                title={x.asset}
                subtitle={subtitle(x)}
                onPress={() => router.push(`/group/${g.id}/idea/${x.id}`)}
                right={<Chip label={`Ready ${r}`} tone={readinessTone(r)} />}
                last={i === open.length - 1}
              />
            );
          })}
        </Card>
      ) : (
        <T v="small" color={colors.muted}>No open ideas. Add the next tip someone shares in your chat.</T>
      )}

      {done.length ? (
        <>
          <T v="overline" color={colors.muted}>Reviewed</T>
          <Card style={{ padding: 0 }}>
            {done.map((x, i) => (
              <ListLink
                key={x.id}
                title={x.asset}
                subtitle={x.review?.result === 'held' ? 'Hypothesis held' : x.review?.result === 'failed' ? 'Hypothesis failed' : 'Unclear: test again'}
                onPress={() => router.push(`/group/${g.id}/review/${x.id}`)}
                last={i === done.length - 1}
              />
            ))}
          </Card>
        </>
      ) : null}
      <T v="caption" color={colors.muted}>{`Paper balance: ${Math.round(g.balance)}`}</T>
    </Screen>
  );
}
