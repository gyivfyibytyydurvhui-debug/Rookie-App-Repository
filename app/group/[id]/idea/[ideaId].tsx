import React, { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Button,
  Callout,
  Card,
  Chip,
  ConfidenceSlider,
  Disclaimer,
  Field,
  Header,
  Row,
  Screen,
  T,
  ToggleChip,
} from '../../../../src/components/ui';
import { biasFlags, tally, type EvidenceStrength, type Vote } from '../../../../src/logic/scoring';
import { MAX_PAPER_SHARE, today, uid, useStore, fmtDate } from '../../../../src/store/store';
import type { Group, GroupIdea } from '../../../../src/store/types';
import { colors, radius, toneColors } from '../../../../src/theme';
import { FadeIn, haptic } from '../../../../src/components/motion';

// Design screen 11: a nominal-group decision (MNG304 Topic 08, Part 6).
// Evidence is listed first, a rotating devil's advocate argues the other side, then each member
// votes privately on the shared phone. Votes stay hidden until everyone has voted.

const CHOICES: { key: Vote['choice']; label: string }[] = [
  { key: 'skip', label: 'Skip' },
  { key: 'wait', label: 'Wait' },
  { key: 'buy', label: 'Buy small' },
];
const STRENGTH: { k: EvidenceStrength; label: string }[] = [
  { k: 1, label: 'Opinion' },
  { k: 2, label: 'Report' },
  { k: 3, label: 'Company record' },
];
const SOURCES_USED = [0, 1, 2, 3];

export default function DecisionRoom() {
  const { id, ideaId } = useLocalSearchParams<{ id: string; ideaId: string }>();
  const { state, dispatch } = useStore();
  const g = state.groups.find((x) => x.id === id);
  const idea = g?.ideas.find((x) => x.id === ideaId);

  const [side, setSide] = useState<'for' | 'against'>('for');
  const [evText, setEvText] = useState('');
  const [evStrength, setEvStrength] = useState<EvidenceStrength>(2);
  const [evBy, setEvBy] = useState<string | null>(null);
  const [confidence, setConfidence] = useState(50);
  const [choice, setChoice] = useState<Vote['choice'] | null>(null);
  const [sourcesUsed, setSourcesUsed] = useState(1);
  const [covered, setCovered] = useState(false);
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');

  if (!g || !idea) return null;
  const save = (patch: Partial<GroupIdea>, groupPatch: Partial<Group> = {}) =>
    dispatch({ type: 'saveGroup', group: { ...g, ...groupPatch, ideas: g.ideas.map((x) => (x.id === idea.id ? { ...idea, ...patch } : x)) } });

  const name = (mid: string) => g.members.find((m) => m.id === mid)?.name ?? 'Someone';
  const voter = g.members.find((m) => !idea.votes.some((v) => v.memberId === m.id));
  const allVoted = !voter;
  const forEv = idea.evidence.filter((e) => e.side === 'for');
  const againstEv = idea.evidence.filter((e) => e.side === 'against');
  const hoursSinceTip = (Date.now() - idea.tipSeenAt) / 3600000;
  const flags = biasFlags({
    votes: idea.votes,
    evidence: idea.evidence,
    devilsAdvocateArgued: idea.devilsArgument.trim().length >= 10,
    hoursSinceTip,
  });
  const t = tally(idea.votes);
  const majority = (Object.entries(t) as [Vote['choice'], number][]).sort((a, b) => b[1] - a[1])[0][0];
  const maxAmount = Math.floor(g.balance * MAX_PAPER_SHARE);

  const reveal = () => {
    save({ revealed: true }, { activeWeeks: [...g.activeWeeks, today()] });
    haptic.success();
  };

  const addEvidence = () => {
    if (!evText.trim() || !evBy) return;
    save({ evidence: [...idea.evidence, { id: uid(), side, text: evText.trim(), strength: evStrength, by: evBy }] });
    setEvText('');
  };

  const castVote = () => {
    if (!voter || !choice) return;
    save({ votes: [...idea.votes, { memberId: voter.id, choice, confidence, sourcesUsed }] });
    setChoice(null);
    setConfidence(50);
    setSourcesUsed(1);
    setCovered(true);
  };

  const evidenceList = (items: typeof idea.evidence, tone: 'green' | 'red', title: string) => (
    <View style={{ flex: 1, backgroundColor: toneColors[tone].bg, borderRadius: radius.card, padding: 12, gap: 6 }}>
      <T v="small" weight="semibold" color={toneColors[tone].fg}>{`${title} · ${items.length}`}</T>
      {items.length ? (
        items.map((e) => (
          <View key={e.id} style={{ gap: 2 }}>
            <T v="small">{e.text}</T>
            <T v="caption" color={colors.muted}>{`${STRENGTH.find((s) => s.k === e.strength)?.label} · ${name(e.by)}`}</T>
          </View>
        ))
      ) : (
        <T v="caption" color={colors.muted}>None yet</T>
      )}
    </View>
  );

  // ---- Cover screen between voters on the shared phone ----
  if (covered) {
    return (
      <Screen
        footer={
          voter ? (
            <Button label={`I’m ${voter.name}, show my ballot`} onPress={() => setCovered(false)} />
          ) : (
            <Button label="Reveal the votes" onPress={() => { reveal(); setCovered(false); }} />
          )
        }
      >
        <View style={{ flex: 1, justifyContent: 'center', gap: 12 }}>
          <FadeIn from="none" duration={240}><Chip label="Vote saved and hidden" tone="accent" icon="lock" /></FadeIn>
          <T v="h1">{voter ? `Pass the phone to ${voter.name}` : 'Everyone has voted'}</T>
          <T v="body" color={colors.muted}>
            {voter
              ? 'Votes stay hidden until everyone has voted, so no one is pulled along by the first opinion.'
              : 'Now reveal the votes together, with bias flags.'}
          </T>
        </View>
      </Screen>
    );
  }

  return (
    <Screen
      footer={
        !idea.revealed ? (
          <>
            <Button label="Vote privately" icon="lock" onPress={castVote} disabled={!choice || !voter} />
            <T v="caption" color={colors.muted} style={{ textAlign: 'center' }}>
              {`Votes stay hidden until everyone has voted (${idea.votes.length} of ${g.members.length} so far). Paper trading only. Not investment advice.`}
            </T>
          </>
        ) : undefined
      }
    >
      <Header label={`Decision room · ${g.name}`} />
      <View style={{ gap: 2 }}>
        <T v="h1" accessibilityRole="header" style={{ fontSize: 26, lineHeight: 32 }}>{idea.asset}</T>
        <T v="small" color={colors.muted}>{`Proposed by ${name(idea.proposedBy)} · review ${fmtDate(idea.reviewDate)}`}</T>
      </View>

      <Card style={{ gap: 4, paddingVertical: 12 }}>
        <T v="caption" weight="semibold" color={colors.muted}>Hypothesis</T>
        <T v="body" style={{ fontSize: 14, lineHeight: 20 }}>{idea.hypothesis}</T>
        <T v="caption" color={colors.muted}>{`Right if: ${idea.passMark} · Wrong if: ${idea.disconfirmer}`}</T>
      </Card>

      <Row gap={8} style={{ alignItems: 'stretch' }}>
        {evidenceList(forEv, 'green', 'Evidence for')}
        {evidenceList(againstEv, 'red', 'Evidence against')}
      </Row>

      {!idea.revealed ? (
        <Card style={{ gap: 10 }}>
          <T v="title">Add evidence</T>
          <Row>
            <ToggleChip label="For" selected={side === 'for'} onPress={() => setSide('for')} />
            <ToggleChip label="Against" selected={side === 'against'} onPress={() => setSide('against')} />
          </Row>
          <Field label="What is the evidence?" value={evText} onChangeText={setEvText} placeholder="e.g. Fund factsheet: fee 0.25% a year" />
          <Row style={{ flexWrap: 'wrap' }}>
            {STRENGTH.map((s) => (
              <ToggleChip key={s.k} label={s.label} selected={evStrength === s.k} onPress={() => setEvStrength(s.k)} />
            ))}
          </Row>
          <Row style={{ flexWrap: 'wrap' }}>
            {g.members.map((m) => (
              <ToggleChip key={m.id} label={m.name} selected={evBy === m.id} onPress={() => setEvBy(m.id)} />
            ))}
          </Row>
          <Button variant="secondary" label="Add evidence" icon="plus" onPress={addEvidence} disabled={!evText.trim() || !evBy} />
        </Card>
      ) : null}

      <Card style={{ gap: 8 }}>
        <Row>
          <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.greenTint, alignItems: 'center', justifyContent: 'center' }}>
            <T v="small" weight="semibold" color={colors.green}>{name(idea.devilsAdvocate).slice(0, 2).toUpperCase()}</T>
          </View>
          <T v="small" weight="semibold" style={{ flex: 1 }}>{`Devil’s advocate · ${name(idea.devilsAdvocate)}`}</T>
        </Row>
        {idea.revealed ? (
          <T v="small">{idea.devilsArgument ? `“${idea.devilsArgument}”` : 'No argument was made.'}</T>
        ) : (
          <Field label="The strongest case against" value={idea.devilsArgument} onChangeText={(v) => save({ devilsArgument: v })} multiline placeholder="Argue the other side, even if you agree." />
        )}
        {!idea.revealed ? (
          <Field label="Pre-mortem" hint="it’s the review date and this failed: why?" value={idea.premortem} onChangeText={(v) => save({ premortem: v })} multiline />
        ) : null}
      </Card>

      {!idea.revealed && voter ? (
        <>
          <Card tone="accent" style={{ gap: 4 }}>
            <T v="title">{`Voting now: ${voter.name}`}</T>
            <T v="small">Only this person should see the next part. Others, look away.</T>
          </Card>
          <ConfidenceSlider value={confidence} onChange={setConfidence} />
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8 }}>
            {CHOICES.map((c) => (
              <View key={c.key} style={{ flex: 1 }}>
                <ToggleChip full label={c.label} selected={choice === c.key} onPress={() => setChoice(c.key)} />
              </View>
            ))}
          </View>
          <View style={{ gap: 6 }}>
            <T v="small" weight="semibold">How many independent sources is your view based on?</T>
            <Row>
              {SOURCES_USED.map((n) => (
                <ToggleChip key={n} label={n === 3 ? '3+' : String(n)} selected={sourcesUsed === n} onPress={() => setSourcesUsed(n)} />
              ))}
            </Row>
          </View>
        </>
      ) : null}

      {!idea.revealed && allVoted ? (
        <Button label="Reveal the votes" onPress={reveal} />
      ) : null}

      {idea.revealed ? (
        <>
          <FadeIn delay={80}>
          <Card style={{ gap: 10 }}>
            <T v="title">Results</T>
            <Row gap={8}>
              {CHOICES.map((c) => (
                <View key={c.key} style={{ flex: 1, padding: 10, borderRadius: radius.control, backgroundColor: majority === c.key ? colors.accentTint : colors.bg, alignItems: 'center' }}>
                  <T v="h2" color={majority === c.key ? colors.accent : colors.text}>{String(t[c.key])}</T>
                  <T v="caption" color={colors.muted}>{c.label}</T>
                </View>
              ))}
            </Row>
            {idea.votes.map((v) => (
              <Row key={v.memberId} style={{ justifyContent: 'space-between' }}>
                <T v="small">{name(v.memberId)}</T>
                <T v="small" color={colors.muted}>{`${CHOICES.find((c) => c.key === v.choice)?.label} · ${v.confidence}% · ${v.sourcesUsed === 3 ? '3+ sources' : v.sourcesUsed === 1 ? '1 source' : `${v.sourcesUsed} sources`}`}</T>
              </Row>
            ))}
          </Card>
          </FadeIn>

          <FadeIn delay={260}>
          {flags.length ? (
            <Card tone="caution" style={{ gap: 8 }}>
              <T v="title" color={colors.cautionText}>Bias flags</T>
              {flags.map((f) => (
                <View key={f.id} style={{ gap: 2 }}>
                  <T v="small" color={colors.cautionText}>{f.text}</T>
                  <T v="caption" color={colors.caution}>{f.concept}</T>
                </View>
              ))}
            </Card>
          ) : (
            <Callout tone="green" icon="check-circle">No bias flags. Evidence on both sides, independent votes.</Callout>
          )}
          </FadeIn>

          {!idea.secondChanceDone ? (
            <Card style={{ gap: 8 }}>
              <T v="title">Second-chance meeting</T>
              <T v="small" color={colors.muted}>
                Janis’s remedy for groupthink: before the decision is final, anyone can raise a remaining doubt. Talk about
                the flags above, then confirm.
              </T>
              <Row>
                <Button variant="secondary" label="Vote again" style={{ flex: 1 }} onPress={() => save({ votes: [], revealed: false })} />
                <Button label="Confirm" style={{ flex: 1 }} onPress={() => save({ secondChanceDone: true })} />
              </Row>
            </Card>
          ) : null}

          {idea.secondChanceDone && !idea.paper && majority === 'buy' ? (
            <Card style={{ gap: 10 }}>
              <T v="title">Paper-invest a small amount</T>
              <T v="small" color={colors.muted}>{`Affordable loss: at most ${Math.round(MAX_PAPER_SHARE * 100)}% of the paper balance (${maxAmount}).`}</T>
              <Field label="Amount" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" placeholder={`up to ${maxAmount}`} />
              <Field label="Price today" hint="from Markets or the fund’s page" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
              <Button
                label="Record the paper decision"
                disabled={!(parseFloat(amount) > 0 && parseFloat(amount) <= maxAmount && parseFloat(price) > 0)}
                onPress={() =>
                  save(
                    { paper: { amount: parseFloat(amount), entryPrice: parseFloat(price), decidedAt: Date.now() } },
                    { balance: g.balance - parseFloat(amount), activeWeeks: [...g.activeWeeks, today()] },
                  )
                }
              />
            </Card>
          ) : null}

          {idea.secondChanceDone && (idea.paper || majority !== 'buy') ? (
            <Card style={{ gap: 8 }}>
              <T v="title">{idea.paper ? `Paper position: ${idea.paper.amount} at ${idea.paper.entryPrice}` : `Decision: ${majority === 'wait' ? 'wait' : 'skip'}`}</T>
              <T v="small" color={colors.muted}>{`Review on ${fmtDate(idea.reviewDate)}: did the hypothesis hold?`}</T>
              <Button variant="secondary" label="Review the decision" onPress={() => router.push(`/group/${g.id}/review/${idea.id}`)} />
            </Card>
          ) : null}
          <Disclaimer extra="Paper trading only." />
        </>
      ) : null}
    </Screen>
  );
}
