import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Button, Callout, Card, Chip, Disclaimer, Header, ListLink, Row, Screen, Segmented, T } from '../../src/components/ui';
import { computeRatio, formatRatio, ratioById } from '../../src/data/ratios';
import { asOfLabel, getFinancials, getPrices, isEuropean, lookupCompany, type Prices } from '../../src/services/marketData';
import { money, RATIO_FIELDS, type Financials } from '../../src/services/stats';
import { colors } from '../../src/theme';

type Tab = 'overview' | 'financials' | 'ratios' | 'risk';

// Design screen 4. Figures come from the latest 10-K on SEC EDGAR; nothing is invented.
// Missing values show as [placeholders].
export default function Company() {
  const { ticker, pickFor } = useLocalSearchParams<{ ticker: string; pickFor?: string }>();
  const t = String(ticker).toUpperCase();
  const [tab, setTab] = useState<Tab>('overview');
  const [name, setName] = useState<string | null>(null);
  const [fin, setFin] = useState<Financials | null>(null);
  const [stats, setStats] = useState<Prices | null>(null);
  const eu = isEuropean(t);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      getPrices(t, 'stock').then((s) => alive && setStats(s)).catch(() => {});
      try {
        if (isEuropean(t)) throw new Error('Filings for European companies are not in the free data sources yet. Prices and price statistics still work.');
        const c = await lookupCompany(t);
        if (!c) throw new Error(`No US-listed company found for ${t}.`);
        if (!alive) return;
        setName(c.name);
        const f = await getFinancials(c.cik);
        if (alive) setFin(f);
      } catch (e) {
        if (alive) setError(e instanceof Error ? e.message : 'Could not load data.');
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [t]);

  const ph = (v: number | null, p: string) => (v === null ? p : money(v));
  // P/E from the last close and diluted EPS in the latest 10-K (meaningless when EPS ≤ 0, so hidden then).
  const pe = stats?.last != null && fin?.epsDiluted != null && fin.epsDiluted > 0 ? stats.last / fin.epsDiluted : null;
  const ratioValue = (id: string) => {
    const r = ratioById(id);
    const f = RATIO_FIELDS[id];
    if (!r || !f || !fin) return null;
    const a = fin[f[0]] as number | null;
    const b = fin[f[1]] as number | null;
    return a === null || b === null ? null : computeRatio(r, a, b);
  };
  const ratioRow = (id: string, last?: boolean) => {
    const r = ratioById(id)!;
    const v = ratioValue(id);
    return (
      <ListLink
        key={id}
        title={r.name}
        onPress={() => router.push(`/lesson/${id}`)}
        right={
          <Row gap={10}>
            <T v="small" weight="semibold">{v === null ? (r.unit === '%' ? '[x.x%]' : '[x.x]') : formatRatio(r, v)}</T>
            <T v="caption" weight="semibold" color={colors.accent}>Lesson</T>
          </Row>
        }
        last={last}
      />
    );
  };

  const fillLesson = () => {
    const id = String(pickFor);
    const f = RATIO_FIELDS[id];
    if (!fin || !f) return;
    const a = fin[f[0]] as number | null;
    const b = fin[f[1]] as number | null;
    if (a === null || b === null) return;
    const scale = Math.abs(b) >= 1e6 ? 1e6 : 1;
    router.replace({
      pathname: '/lesson/[id]',
      params: {
        id,
        a: String(Math.round((a / scale) * 10) / 10),
        b: String(Math.round((b / scale) * 10) / 10),
        source: `${name ?? t} 10-K FY${fin.fiscalYear ?? ''}${scale > 1 ? ' · $ millions' : ''}`,
      },
    });
  };
  const canFill = !!pickFor && !!RATIO_FIELDS[String(pickFor)] && !!fin && fin[RATIO_FIELDS[String(pickFor)][0]] !== null && fin[RATIO_FIELDS[String(pickFor)][1]] !== null;

  const figure = (label: string, v: number | null) => (
    <View style={{ width: '50%', paddingRight: 12, gap: 2 }}>
      <T v="caption" color={colors.muted}>{label}</T>
      <T v="title" style={{ fontSize: 17 }}>{ph(v, '[$x.xB]')}</T>
    </View>
  );

  return (
    <Screen
      footer={
        pickFor ? (
          <Button label="Use these figures in the lesson" onPress={fillLesson} disabled={!canFill} />
        ) : (
          <Button label="Use in my hypothesis" onPress={() => router.push({ pathname: '/claim/new', params: { asset: `${t} stock` } })} />
        )
      }
    >
      <Header label={`${t} · Single stock${eu ? ' · Europe' : ''}`} right={<Chip label="High risk" tone="caution" />} />
      <T v="h1" style={{ fontSize: 26, lineHeight: 32 }}>{name ?? (eu ? t : '[Company name]')}</T>
      <Segmented
        value={tab}
        onChange={setTab}
        options={[
          { key: 'overview', label: 'Overview' },
          { key: 'financials', label: 'Financials' },
          { key: 'ratios', label: 'Ratios' },
          { key: 'risk', label: 'Risk' },
        ]}
      />

      {loading ? <ActivityIndicator color={colors.accent} /> : null}
      {error ? <Callout tone="caution" icon="alert-triangle">{error}</Callout> : null}

      {!eu && (tab === 'overview' || tab === 'financials') ? (
        <Card style={{ gap: 10 }}>
          <Row style={{ justifyContent: 'space-between', alignItems: 'baseline' }}>
            <T v="title">From the annual filing</T>
            <T v="caption" color={colors.muted}>{`FY ${fin?.fiscalYear ?? '[year]'}`}</T>
          </Row>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 12 }}>
            {figure('Revenue', fin?.revenue ?? null)}
            {figure('Net income', fin?.netIncome ?? null)}
            {figure('Free cash flow', fin?.freeCashFlow ?? null)}
            {figure('Total debt', fin?.totalDebt ?? null)}
            {tab === 'financials' ? (
              <>
                {figure('Operating cash flow', fin?.operatingCashFlow ?? null)}
                {figure('Capital spending', fin?.capex ?? null)}
                {figure('Equity', fin?.equity ?? null)}
                {figure('Total assets', fin?.assets ?? null)}
                {figure('Current assets', fin?.currentAssets ?? null)}
                {figure('Current liabilities', fin?.currentLiabilities ?? null)}
              </>
            ) : null}
          </View>
          <T v="caption" color={colors.muted}>{`Source: SEC EDGAR, 10-K filed ${fin?.filed ?? '[date]'}`}</T>
        </Card>
      ) : null}

      {!eu && (tab === 'overview' || tab === 'ratios') ? (
        <Card style={{ padding: 0, paddingTop: 14 }}>
          <T v="title" style={{ paddingHorizontal: 16 }}>Calculated ratios</T>
          {(tab === 'ratios'
            ? ['net-margin', 'gross-margin', 'operating-margin', 'debt-to-equity', 'current-ratio', 'roe', 'roa', 'interest-coverage']
            : ['net-margin', 'debt-to-equity']
          ).map((id, i, arr) => ratioRow(id, i === arr.length - 1 && tab === 'ratios'))}
          {tab === 'overview' ? (
            <ListLink
              title="P/E"
              onPress={() => router.push('/lesson/pe')}
              right={
                <Row gap={10}>
                  <T v="small" weight="semibold">{pe === null ? '[x.x]' : String(Math.round(pe * 10) / 10)}</T>
                  <T v="caption" weight="semibold" color={colors.accent}>Lesson</T>
                </Row>
              }
              last
            />
          ) : null}
        </Card>
      ) : null}

      {eu || tab === 'overview' || tab === 'risk' ? (
        <Card style={{ gap: 10 }}>
          <T v="title">1-year price statistics</T>
          <Row style={{ alignItems: 'flex-start' }}>
            <View style={{ flex: 1, gap: 2 }}>
              <T v="caption" color={colors.muted}>Volatility (1y)</T>
              <T v="title" style={{ fontSize: 17 }}>{stats?.volatility1y != null ? `${stats.volatility1y}%` : '[xx%]'}</T>
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <T v="caption" color={colors.muted}>Biggest drop from peak</T>
              <T v="title" style={{ fontSize: 17 }}>{stats?.maxDrawdown1y != null ? `${stats.maxDrawdown1y}%` : '[−xx%]'}</T>
            </View>
          </Row>
          {stats?.last != null ? (
            <T v="small">{`Last price ${stats.last.toLocaleString(undefined, { maximumFractionDigits: 2 })}${stats.change1d != null ? ` (${stats.change1d >= 0 ? '+' : ''}${stats.change1d}% 1d)` : ''}`}</T>
          ) : null}
          {stats ? <T v="caption" color={colors.muted}>{asOfLabel(stats)}</T> : null}
          {tab === 'risk' ? (
            <T v="small" color={colors.muted}>
              One company’s future sits between risk and uncertainty: real statements exist, but expectations already in the
              price can change fast. The biggest drop is shown next to every gain so the frame is never one-sided.
            </T>
          ) : null}
        </Card>
      ) : null}

      <Disclaimer />
    </Screen>
  );
}
