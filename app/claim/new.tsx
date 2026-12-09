import React, { useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  Button,
  Callout,
  Card,
  CheckRow,
  Chip,
  ConfidenceSlider,
  Disclaimer,
  Field,
  Header,
  Row,
  Screen,
  T,
  ToggleChip,
} from '../../src/components/ui';
import { RATIOS, computeRatio, formatRatio, ratioById } from '../../src/data/ratios';
import { checkHypothesis, SOURCE_STRENGTH, type SourceKind } from '../../src/logic/scoring';
import { uid, useStore } from '../../src/store/store';
import type { Idea } from '../../src/store/types';
import { colors, fonts, radius } from '../../src/theme';
import { FadeIn } from '../../src/components/motion';

// Design screen 6, as a four-step Test Card (MNG304 Topic 08, Parts 7-8).
const SOURCES = ['TikTok', 'YouTube', 'Instagram', 'Reddit', 'Group chat', 'Friend', 'News', 'Other'];
const KIND_LABEL: Record<SourceKind, string> = {
  social: 'Social post',
  friend: 'Friend or chat',
  news: 'News article',
  analysis: 'Analyst report',
  filing: 'Company filing',
};
const STRENGTH_LABEL = { 1: 'Opinion', 2: 'Report', 3: 'Company record' } as const;
const SUGGESTED = ['net-margin', 'pe', 'debt-to-equity', 'fcf-yield', 'ps'];
const AI_URL = process.env.EXPO_PUBLIC_AI_HELPER_URL; // optional Claude helper (supabase/functions/hypothesis-helper)

const emptyIdea = (): Idea => ({
  id: uid(),
  createdAt: Date.now(),
  claim: '',
  claimSource: 'TikTok',
  asset: '',
  hypothesis: '',
  disconfirmer: '',
  ratioIds: [],
  ratioValues: {},
  sources: [],
  tipChecks: { whoPaid: false, dataShown: false, dateChecked: false, authorSells: false },
  readAnnualReport: false,
  confidence: 50,
  feelsUrgent: false,
  onlyAgreeing: false,
  priceTarget: false,
});

export default function ClaimCheck() {
  const { id, asset } = useLocalSearchParams<{ id?: string; asset?: string }>();
  const { state, dispatch } = useStore();
  const existing = id ? state.ideas.find((i) => i.id === id) : undefined;
  const [idea, setIdea] = useState<Idea>(existing ?? { ...emptyIdea(), asset: asset ? String(asset) : '' });
  const [step, setStep] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [newSource, setNewSource] = useState<{ kind: SourceKind; title: string; independent: boolean }>({
    kind: 'filing',
    title: '',
    independent: true,
  });

  const set = (patch: Partial<Idea>) => setIdea((x) => ({ ...x, ...patch }));
  const hyp = useMemo(() => checkHypothesis(idea.hypothesis), [idea.hypothesis]);
  const save = (next: Idea = idea) => dispatch({ type: 'saveIdea', idea: next });

  const canNext =
    step === 1
      ? idea.claim.trim().length > 3 && idea.asset.trim().length > 0
      : step === 2
        ? hyp.ok && idea.disconfirmer.trim().length >= 10 && idea.ratioIds.length > 0
        : true;

  const next = () => {
    save();
    if (step < 4) setStep(step + 1);
    else router.replace(`/idea/${idea.id}`);
  };

  const toggleRatio = (rid: string) =>
    set({ ratioIds: idea.ratioIds.includes(rid) ? idea.ratioIds.filter((x) => x !== rid) : [...idea.ratioIds, rid] });

  const nextLabel = ['', 'Write the hypothesis', 'Test with real statements', 'Reflect before deciding', 'See my readiness'][step];

  const numberInput = (label: string, value: string, onChange: (t: string) => void) => (
    <View style={{ flex: 1, gap: 4 }}>
      <T v="caption" color={colors.muted}>{label}</T>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        keyboardType="decimal-pad"
        placeholder="from the filing"
        placeholderTextColor={colors.muted}
        style={{
          height: 44,
          borderRadius: radius.control,
          borderWidth: 1,
          borderColor: colors.border,
          paddingHorizontal: 10,
          fontFamily: fonts.medium,
          fontSize: 15,
          color: colors.text,
          outlineColor: colors.accent, // web focus ring in the accent colour
          backgroundColor: colors.card,
        }}
      />
    </View>
  );

  return (
    <Screen
      footer={
        <>
          {step >= 3 ? <Disclaimer /> : null}
          <Button label={nextLabel} onPress={next} disabled={!canNext} />
        </>
      }
    >
      <View style={{ gap: 8 }}>
        <Header label={`Claim check · Step ${step} of 4`} onBack={() => (step > 1 ? setStep(step - 1) : router.back())} />
        <Row gap={4}>
          {[1, 2, 3, 4].map((k) => (
            <View key={k} style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: k <= step ? colors.accent : colors.track }} />
          ))}
        </Row>
      </View>

      <FadeIn key={step} from="right" distance={28} style={{ gap: 16 }}>
      {step === 1 ? (
        <>
          <T v="h2" accessibilityRole="header">What did the tip say?</T>
          <Field label="The claim" value={idea.claim} onChangeText={(t) => set({ claim: t })} placeholder="This stock will 10x this year" multiline />
          <Field label="What is it about?" value={idea.asset} onChangeText={(t) => set({ asset: t })} placeholder="e.g. NVDA stock" />
          <T v="small" weight="semibold" style={{ fontSize: 14 }}>Where did you see it?</T>
          <Row style={{ flexWrap: 'wrap' }}>
            {SOURCES.map((s) => (
              <ToggleChip key={s} label={s} selected={idea.claimSource === s} onPress={() => set({ claimSource: s })} />
            ))}
          </Row>
        </>
      ) : null}

      {step === 2 ? (
        <>
          <T v="h2" accessibilityRole="header">Turn the tip into something you can test</T>
          <Card style={{ gap: 6, paddingVertical: 12 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <T v="caption" weight="semibold" color={colors.muted}>The claim</T>
              <Chip label={`Source: ${idea.claimSource}`} />
            </Row>
            <T v="body" weight="semibold" style={{ fontSize: 16 }}>{`“${idea.claim}”`}</T>
          </Card>
          <Field
            label="Your hypothesis"
            hint="If X, then Y within Z"
            value={idea.hypothesis}
            onChangeText={(t) => set({ hypothesis: t })}
            placeholder="If revenue keeps growing over 40% a year, then net income will at least double within 12 months."
            multiline
            emphasis
          />
          {idea.hypothesis.length > 10 && !hyp.ok ? (
            <T v="caption" color={colors.caution}>{`Still missing: ${hyp.missing.join(', ')}.`}</T>
          ) : null}
          {AI_URL ? (
            <View style={{ gap: 4 }}>
              <Button
                variant="secondary"
                icon="edit-3"
                label={aiBusy ? 'Thinking…' : 'Suggest a testable version'}
                disabled={aiBusy}
                onPress={async () => {
                  setAiBusy(true);
                  try {
                    const res = await fetch(AI_URL, {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ claim: idea.claim, asset: idea.asset }),
                    });
                    const s = (await res.json()) as { hypothesis?: string; disconfirmer?: string; ratios?: string[] };
                    if (s.hypothesis)
                      set({
                        hypothesis: s.hypothesis,
                        disconfirmer: idea.disconfirmer || s.disconfirmer || '',
                        ratioIds: Array.from(new Set([...idea.ratioIds, ...(s.ratios ?? []).filter((r) => !!ratioById(r))])),
                      });
                  } catch {
                    // The helper is optional; the user can always write the hypothesis themselves.
                  } finally {
                    setAiBusy(false);
                  }
                }}
              />
              <T v="caption" color={colors.muted}>AI suggestion: check and edit it. It rewrites your tip; it does not judge the investment.</T>
            </View>
          ) : null}
          <Field
            label="What would prove me wrong"
            value={idea.disconfirmer}
            onChangeText={(t) => set({ disconfirmer: t })}
            placeholder="Revenue growth falls below 20% in the next two quarterly reports, or net margin shrinks."
            multiline
          />
          <View style={{ gap: 8 }}>
            <T v="small" weight="semibold" style={{ fontSize: 14 }}>Ratios that test it</T>
            <Row style={{ flexWrap: 'wrap' }}>
              {(showAll ? RATIOS.map((r) => r.id) : Array.from(new Set([...SUGGESTED, ...idea.ratioIds]))).map((rid) => (
                <ToggleChip key={rid} label={ratioById(rid)?.name ?? rid} selected={idea.ratioIds.includes(rid)} onPress={() => toggleRatio(rid)} />
              ))}
              {!showAll ? <ToggleChip label="+ Add ratio" dashed onPress={() => setShowAll(true)} /> : null}
            </Row>
          </View>
        </>
      ) : null}

      {step === 3 ? (
        <>
          <T v="h2" accessibilityRole="header">Check it against real statements</T>
          <Callout icon="file-text">
            Find these figures in the latest annual report (10-K, free on SEC EDGAR) or the company’s investor page.
          </Callout>
          {idea.ratioIds.map((rid) => {
            const r = ratioById(rid);
            if (!r) return null;
            const v = idea.ratioValues[rid] ?? { a: '', b: '' };
            const val = computeRatio(r, parseFloat(v.a), parseFloat(v.b));
            const update = (k: 'a' | 'b', t: string) => set({ ratioValues: { ...idea.ratioValues, [rid]: { ...v, [k]: t } } });
            const learned = state.lessonsDone.includes(rid);
            return (
              <Card key={rid} style={{ gap: 10 }}>
                <Row style={{ justifyContent: 'space-between' }}>
                  <T v="title">{r.name}</T>
                  <T v="title" color={colors.accent}>{formatRatio(r, val)}</T>
                </Row>
                <Row gap={10} style={{ alignItems: 'flex-start' }}>
                  {numberInput(r.inputs[0].label, v.a, (t) => update('a', t))}
                  {numberInput(r.inputs[1].label, v.b, (t) => update('b', t))}
                </Row>
                <Button
                  variant="ghost"
                  label={learned ? 'Lesson done · review it' : 'Learn this ratio first'}
                  icon="book"
                  onPress={() => {
                    save();
                    router.push(`/lesson/${rid}`);
                  }}
                  style={{ height: 40, alignSelf: 'flex-start', paddingHorizontal: 0 }}
                />
              </Card>
            );
          })}

          <Card style={{ gap: 10 }}>
            <T v="title">Sources</T>
            {idea.sources.map((s) => (
              <Row key={s.id} style={{ justifyContent: 'space-between' }}>
                <T v="small" style={{ flex: 1 }}>{s.title || KIND_LABEL[s.kind]}</T>
                <Chip label={STRENGTH_LABEL[SOURCE_STRENGTH[s.kind]]} tone={SOURCE_STRENGTH[s.kind] === 3 ? 'green' : SOURCE_STRENGTH[s.kind] === 2 ? 'accent' : 'neutral'} />
              </Row>
            ))}
            <Row style={{ flexWrap: 'wrap' }}>
              {(Object.keys(KIND_LABEL) as SourceKind[]).map((k) => (
                <ToggleChip key={k} label={KIND_LABEL[k]} selected={newSource.kind === k} onPress={() => setNewSource({ ...newSource, kind: k })} />
              ))}
            </Row>
            <Field label="Source name" value={newSource.title} onChangeText={(t) => setNewSource({ ...newSource, title: t })} placeholder="e.g. 10-K 2025, Reuters article" />
            <CheckRow
              label="Independent of the original tip (not the same person, channel or seller)"
              checked={newSource.independent}
              onPress={() => setNewSource({ ...newSource, independent: !newSource.independent })}
            />
            <Button
              variant="secondary"
              label="Add source"
              icon="plus"
              onPress={() => {
                set({ sources: [...idea.sources, { id: uid(), ...newSource }] });
                setNewSource({ kind: 'news', title: '', independent: true });
              }}
            />
            <T v="caption" color={colors.muted}>Evidence ladder: opinion → report → company record. The more a source records what actually happened, the stronger it is.</T>
          </Card>

          <Card style={{ gap: 4 }}>
            <T v="title">Report or advert? Check the tip</T>
            <CheckRow label="I know who made it and whether they were paid" checked={idea.tipChecks.whoPaid} onPress={() => set({ tipChecks: { ...idea.tipChecks, whoPaid: !idea.tipChecks.whoPaid } })} />
            <CheckRow label="It shows the data behind the claim" checked={idea.tipChecks.dataShown} onPress={() => set({ tipChecks: { ...idea.tipChecks, dataShown: !idea.tipChecks.dataShown } })} />
            <CheckRow label="I checked when it was made" checked={idea.tipChecks.dateChecked} onPress={() => set({ tipChecks: { ...idea.tipChecks, dateChecked: !idea.tipChecks.dateChecked } })} />
            <CheckRow label="I checked whether the author sells or holds it" checked={idea.tipChecks.authorSells} onPress={() => set({ tipChecks: { ...idea.tipChecks, authorSells: !idea.tipChecks.authorSells } })} />
            <CheckRow label="I read the latest annual report" checked={idea.readAnnualReport} onPress={() => set({ readAnnualReport: !idea.readAnnualReport })} />
          </Card>
        </>
      ) : null}

      {step === 4 ? (
        <>
          <T v="h2" accessibilityRole="header">Before you decide</T>
          <Card style={{ gap: 8 }}>
            <T v="overline" color={colors.muted}>Your Test Card</T>
            <T v="small"><T v="small" weight="semibold">We believe </T>{idea.hypothesis}</T>
            <T v="small"><T v="small" weight="semibold">We will check </T>{idea.ratioIds.map((r) => ratioById(r)?.name).join(', ')}</T>
            <T v="small"><T v="small" weight="semibold">We are wrong if </T>{idea.disconfirmer}</T>
          </Card>
          <ConfidenceSlider value={idea.confidence} onChange={(v) => set({ confidence: v })} />
          <Card style={{ gap: 4 }}>
            <T v="title">Honest check</T>
            <CheckRow label="I feel I need to act within 24 hours" checked={idea.feelsUrgent} onPress={() => set({ feelsUrgent: !idea.feelsUrgent })} />
            <CheckRow label="I have only talked to people who agree" checked={idea.onlyAgreeing} onPress={() => set({ onlyAgreeing: !idea.onlyAgreeing })} />
            <CheckRow label="The tip gave a price target" checked={idea.priceTarget} onPress={() => set({ priceTarget: !idea.priceTarget })} />
          </Card>
          <T v="caption" color={colors.muted}>
            A gut feeling is a hypothesis, not evidence. Kahneman and Klein: intuition is only reliable in a predictable
            setting you have practised for years.
          </T>
        </>
      ) : null}
      </FadeIn>
    </Screen>
  );
}
