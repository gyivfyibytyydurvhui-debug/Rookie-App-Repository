import React, { useState } from 'react';
import { View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Button, Callout, Card, CheckRow, Disclaimer, Field, Header, OptionRow, Row, Screen, T } from '../../../../src/components/ui';
import { brier, MOVE_LABEL, suggestedMove, type ReviewResult } from '../../../../src/logic/scoring';
import { today, useStore, fmtDate } from '../../../../src/store/store';
import { colors } from '../../../../src/theme';

// Review (MNG304 Topic 08, Parts 10-12): result vs the pass mark set in advance, the four moves,
// a Learning Card, and calibration per member. Profit is shown last and is not the score.
const RESULTS: { k: ReviewResult; label: string }[] = [
  { k: 'held', label: 'The hypothesis held: we met the pass mark' },
  { k: 'failed', label: 'It failed: the pass mark was missed or the stopping rule was hit' },
  { k: 'unclear', label: 'We can’t tell yet: too little time or data' },
];

export default function Review() {
  const { id, ideaId } = useLocalSearchParams<{ id: string; ideaId: string }>();
  const { state, dispatch } = useStore();
  const g = state.groups.find((x) => x.id === id);
  const idea = g?.ideas.find((x) => x.id === ideaId);
  const [result, setResult] = useState<ReviewResult | null>(idea?.review?.result ?? null);
  const [learnedValue, setLearnedValue] = useState(false);
  const [exitPrice, setExitPrice] = useState(idea?.review?.exitPrice ? String(idea.review.exitPrice) : '');
  const [observed, setObserved] = useState(idea?.review?.observed ?? '');
  const [learned, setLearned] = useState(idea?.review?.learned ?? '');
  const [therefore, setTherefore] = useState(idea?.review?.therefore ?? '');
  if (!g || !idea) return null;

  const early = Date.now() < new Date(idea.reviewDate).getTime();
  const name = (mid: string) => g.members.find((m) => m.id === mid)?.name ?? 'Someone';
  const move = result ? suggestedMove(result, learnedValue) : null;
  const exit = parseFloat(exitPrice);
  const pnl = idea.paper && exit > 0 ? Math.round(idea.paper.amount * (exit / idea.paper.entryPrice - 1) * 100) / 100 : null;
  const reviewed = !!idea.review;

  const saveReview = () => {
    if (!result || !move) return;
    const back = idea.paper && exit > 0 ? idea.paper.amount + (pnl ?? 0) : 0;
    dispatch({
      type: 'saveGroup',
      group: {
        ...g,
        balance: g.balance + (reviewed ? 0 : back),
        activeWeeks: [...g.activeWeeks, today()],
        ideas: g.ideas.map((x) =>
          x.id === idea.id
            ? { ...x, review: { result, exitPrice: exit > 0 ? exit : undefined, observed, learned, therefore, move, reviewedAt: Date.now() } }
            : x,
        ),
      },
    });
  };

  return (
    <Screen footer={<Button label={reviewed ? 'Update the review' : 'Save the review'} onPress={saveReview} disabled={!result || !observed.trim() || !learned.trim() || !therefore.trim()} />}>
      <Header label={`Review · ${g.name}`} />
      <T v="h1" style={{ fontSize: 26, lineHeight: 32 }}>{idea.asset}</T>
      {early ? (
        <Callout tone="caution" icon="clock">
          {`The review date is ${fmtDate(idea.reviewDate)}. Reviewing early usually means “we can’t tell yet”.`}
        </Callout>
      ) : null}
      <Card style={{ gap: 6 }}>
        <T v="caption" weight="semibold" color={colors.muted}>What we tested</T>
        <T v="small">{idea.hypothesis}</T>
        <T v="small"><T v="small" weight="semibold">Right if: </T>{idea.passMark}</T>
        <T v="small"><T v="small" weight="semibold">Wrong if: </T>{idea.disconfirmer}</T>
      </Card>

      <T v="title">Compared with the pass mark, the result is…</T>
      {RESULTS.map((r) => (
        <OptionRow key={r.k} label={r.label} selected={result === r.k} onPress={() => setResult(r.k)} />
      ))}
      {result === 'failed' ? (
        <CheckRow label="We learned where the value might be instead" checked={learnedValue} onPress={() => setLearnedValue(!learnedValue)} />
      ) : null}
      {move ? (
        <Card tone="accent" style={{ gap: 4 }}>
          <T v="caption" weight="semibold" color={colors.accent}>Next move</T>
          <T v="title">{MOVE_LABEL[move]}</T>
        </Card>
      ) : null}

      <Card style={{ gap: 10 }}>
        <T v="title">Learning Card</T>
        <Field label="We observed…" value={observed} onChangeText={setObserved} multiline />
        <Field label="From that we learned…" value={learned} onChangeText={setLearned} multiline />
        <Field label="Therefore we will…" value={therefore} onChangeText={setTherefore} multiline />
      </Card>

      {result && result !== 'unclear' && idea.votes.length ? (
        <Card style={{ gap: 8 }}>
          <T v="title">How calibrated was each member?</T>
          <T v="caption" color={colors.muted}>Brier score: 0 is perfect, 1 is confidently wrong. Votes for “buy small” count as backing the hypothesis.</T>
          {idea.votes.map((v) => {
            const backed = v.choice === 'buy';
            const conf = backed ? v.confidence : 100 - v.confidence;
            const s = brier(conf, result === 'held');
            return (
              <Row key={v.memberId} style={{ justifyContent: 'space-between' }}>
                <T v="small">{name(v.memberId)}</T>
                <T v="small" weight="semibold" color={s < 0.25 ? colors.green : s >= 0.5 ? colors.red : colors.text}>{s.toFixed(2)}</T>
              </Row>
            );
          })}
        </Card>
      ) : null}

      {idea.paper ? (
        <Card style={{ gap: 8 }}>
          <T v="title">Paper result</T>
          <Field label="Price at review" value={exitPrice} onChangeText={setExitPrice} keyboardType="decimal-pad" />
          {pnl !== null ? <T v="small">{`Paper ${pnl >= 0 ? 'gain' : 'loss'}: ${pnl >= 0 ? '+' : ''}${pnl} on ${idea.paper.amount}`}</T> : null}
          <T v="caption" color={colors.muted}>
            Profit is not the score. Under uncertainty a good decision can lose and a bad one can win, so Thesis judges the
            hypothesis, the evidence and the calibration.
          </T>
        </Card>
      ) : null}
      <View style={{ height: 4 }} />
      <Disclaimer extra="Paper trading only." />
    </Screen>
  );
}
