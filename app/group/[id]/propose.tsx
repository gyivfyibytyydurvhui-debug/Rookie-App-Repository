import React, { useState } from 'react';
import { View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Callout, Field, Header, Row, Screen, T, ToggleChip } from '../../../src/components/ui';
import { checkHypothesis } from '../../../src/logic/scoring';
import { uid, useStore } from '../../../src/store/store';
import { colors } from '../../../src/theme';

const MONTHS = [1, 3, 6, 12];
const SEEN = [
  { label: 'Today', hours: 0 },
  { label: 'Yesterday', hours: 24 },
  { label: 'This week', hours: 72 },
  { label: 'Earlier', hours: 24 * 14 },
];

export default function Propose() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, dispatch } = useStore();
  const g = state.groups.find((x) => x.id === id);
  const [asset, setAsset] = useState('');
  const [hypothesis, setHypothesis] = useState('');
  const [passMark, setPassMark] = useState('');
  const [disconfirmer, setDisconfirmer] = useState('');
  const [months, setMonths] = useState(3);
  const [seen, setSeen] = useState(0);
  const [proposer, setProposer] = useState<string | null>(null);
  if (!g) return null;

  const hyp = checkHypothesis(hypothesis);
  const valid = asset.trim() && hyp.ok && passMark.trim().length >= 5 && disconfirmer.trim().length >= 10 && proposer;

  const create = () => {
    if (!proposer) return;
    // Rotating devil's advocate: the next member in line who did not propose the idea.
    let idx = g.devilIndex % g.members.length;
    if (g.members[idx].id === proposer) idx = (idx + 1) % g.members.length;
    const review = new Date();
    review.setMonth(review.getMonth() + months);
    const ideaId = uid();
    dispatch({
      type: 'saveGroup',
      group: {
        ...g,
        devilIndex: idx + 1,
        ideas: [
          {
            id: ideaId,
            createdAt: Date.now(),
            tipSeenAt: Date.now() - SEEN[seen].hours * 3600 * 1000,
            proposedBy: proposer,
            asset: asset.trim(),
            hypothesis: hypothesis.trim(),
            passMark: passMark.trim(),
            disconfirmer: disconfirmer.trim(),
            reviewDate: review.toISOString(),
            evidence: [],
            devilsAdvocate: g.members[idx].id,
            devilsArgument: '',
            premortem: '',
            votes: [],
            revealed: false,
            secondChanceDone: false,
          },
          ...g.ideas,
        ],
      },
    });
    router.replace(`/group/${g.id}/idea/${ideaId}`);
  };

  return (
    <Screen footer={<Button label="Open the decision room" onPress={create} disabled={!valid} />}>
      <Header label={`${g.name} · New idea`} />
      <T v="h1">Propose an idea as a test</T>
      <View style={{ gap: 8 }}>
        <T v="small" weight="semibold" style={{ fontSize: 14 }}>Who is proposing it?</T>
        <Row style={{ flexWrap: 'wrap' }}>
          {g.members.map((m) => (
            <ToggleChip key={m.id} label={m.name} selected={proposer === m.id} onPress={() => setProposer(m.id)} />
          ))}
        </Row>
      </View>
      <Field label="Idea" value={asset} onChangeText={setAsset} placeholder="Gold ETF" />
      <Field label="Hypothesis" hint="If X, then Y within Z" value={hypothesis} onChangeText={setHypothesis} multiline emphasis placeholder="If inflation stays above 3%, then a gold ETF will beat cash within 6 months." />
      {hypothesis.length > 10 && !hyp.ok ? <T v="caption" color={colors.caution}>{`Still missing: ${hyp.missing.join(', ')}.`}</T> : null}
      <Field label="We are right if" hint="pass mark, set now" value={passMark} onChangeText={setPassMark} placeholder="The ETF returns more than the savings rate" />
      <Field label="What would prove us wrong" hint="our stopping rule" value={disconfirmer} onChangeText={setDisconfirmer} multiline placeholder="Inflation falls below 2% for two months in a row" />
      <View style={{ gap: 8 }}>
        <T v="small" weight="semibold" style={{ fontSize: 14 }}>Review in</T>
        <Row>
          {MONTHS.map((m) => (
            <ToggleChip key={m} label={`${m} ${m === 1 ? 'month' : 'months'}`} selected={months === m} onPress={() => setMonths(m)} />
          ))}
        </Row>
      </View>
      <View style={{ gap: 8 }}>
        <T v="small" weight="semibold" style={{ fontSize: 14 }}>When did the tip appear?</T>
        <Row style={{ flexWrap: 'wrap' }}>
          {SEEN.map((s, i) => (
            <ToggleChip key={s.label} label={s.label} selected={seen === i} onPress={() => setSeen(i)} />
          ))}
        </Row>
      </View>
      <Callout icon="info">
        Setting the pass mark before any evidence comes in stops the group from agreeing afterwards that whatever happened
        was good enough.
      </Callout>
    </Screen>
  );
}
