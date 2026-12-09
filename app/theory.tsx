import React from 'react';
import { View } from 'react-native';
import { Card, Chip, Header, Row, Screen, T } from '../src/components/ui';
import { colors } from '../src/theme';

// In-app explanation of the course model (MNG304 Topic 08). The model also works inside the
// screens themselves; this page only names where.
const ITEMS: { concept: string; where: string; pattern: 'Steps' | 'Score' | 'Warning' }[] = [
  { concept: 'Decisions under risk and uncertainty (Knight)', where: 'Risk levels on every category; the risk lesson unlocks high-risk paper trading; reviews judge the decision, not the profit.', pattern: 'Steps' },
  { concept: 'Hypotheses and falsifiability (Popper)', where: 'Claim check turns a tip into “If X, then Y within Z” plus what would prove you wrong.', pattern: 'Steps' },
  { concept: 'Test Card and evidence strength (Bland and Osterwalder)', where: 'Every source is rated opinion, report or company record.', pattern: 'Score' },
  { concept: 'Overconfidence', where: 'Confidence is compared with accuracy (calibration) and with evidence (confidence gap).', pattern: 'Score' },
  { concept: 'Confirming evidence, anchoring, sunk cost (hidden traps)', where: 'Assessment scenarios, the honest check before deciding, and bias flags.', pattern: 'Warning' },
  { concept: 'Herding and FOMO', where: 'The 48-hour wait and private votes hidden until everyone has voted.', pattern: 'Warning' },
  { concept: 'Group decisions and groupthink (Janis)', where: 'Nominal-group decision room, rotating devil’s advocate, pre-mortem and a second-chance meeting.', pattern: 'Steps' },
  { concept: 'Persevere, pivot or stop; Learning Card (Ries; Bland and Osterwalder)', where: 'Each review compares the result with the pass mark set in advance.', pattern: 'Steps' },
];

export default function Theory() {
  return (
    <Screen>
      <Header label="Course theory" />
      <T v="h1">How Thesis uses the theory</T>
      <T v="small" color={colors.muted}>From MNG304 Topic 08, Experimentation and Entrepreneurial Decision-Making.</T>
      {ITEMS.map((i) => (
        <Card key={i.concept} style={{ gap: 6 }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <T v="title" style={{ flex: 1 }}>{i.concept}</T>
            <Chip label={i.pattern} tone="accent" />
          </Row>
          <T v="small" color={colors.muted}>{i.where}</T>
        </Card>
      ))}
      <View style={{ height: 8 }} />
    </Screen>
  );
}
