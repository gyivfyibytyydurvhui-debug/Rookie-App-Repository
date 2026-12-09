import React, { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Feather } from '@expo/vector-icons';
import { Button, Callout, Card, Chip, Disclaimer, Field, Row, Screen, T } from '../../src/components/ui';
import { CATEGORIES } from '../../src/data/categories';
import { ratioById } from '../../src/data/ratios';
import { asOfLabel, getPrices, type Prices } from '../../src/services/marketData';
import { colors } from '../../src/theme';

const TILES: { name: string; symbol: string; kind: 'index' | 'crypto' }[] = [
  { name: 'S&P 500', symbol: 'SPX', kind: 'index' },
  { name: 'Nasdaq-100', symbol: 'NDX', kind: 'index' },
  { name: 'Bitcoin', symbol: 'bitcoin', kind: 'crypto' },
];

// Design screen 3. Real data as evidence, no rankings, no picks.
export default function Markets() {
  const { pickFor } = useLocalSearchParams<{ pickFor?: string }>();
  const [quotes, setQuotes] = useState<Record<string, Prices | null>>({});
  const [ticker, setTicker] = useState('');

  useEffect(() => {
    TILES.forEach((t) =>
      getPrices(t.symbol, t.kind)
        .then((q) => setQuotes((s) => ({ ...s, [t.symbol]: q })))
        .catch(() => setQuotes((s) => ({ ...s, [t.symbol]: null }))),
    );
  }, []);

  const fmtPrice = (q?: Prices | null) =>
    q?.last != null ? q.last.toLocaleString(undefined, { maximumFractionDigits: q.last < 10 ? 4 : q.last < 1000 ? 2 : 0 }) : '[price]';
  const fmtChange = (q?: Prices | null) => (q?.change1d != null ? `${q.change1d >= 0 ? '+' : ''}${q.change1d.toFixed(1)}%` : '[+x.x%]');
  const sources = Array.from(new Set(Object.values(quotes).filter(Boolean).map((q) => (q as Prices).source)));

  return (
    <Screen>
      <View style={{ gap: 4 }}>
        <T v="h1" accessibilityRole="header">Markets</T>
        <T v="small" color={colors.muted} style={{ fontSize: 14 }}>Real data to use as evidence. No rankings, no picks.</T>
      </View>

      {pickFor ? (
        <Callout icon="file-text">
          {`Look up a company to fill the ${ratioById(String(pickFor))?.name ?? 'ratio'} calculator with figures from its latest annual report.`}
        </Callout>
      ) : null}

      <Row gap={8} style={{ alignItems: 'stretch' }}>
        {TILES.map((t) => (
          <Card key={t.symbol} style={{ flex: 1, padding: 12, gap: 6 }}>
            <T v="caption" weight="semibold" color={colors.muted}>{t.name}</T>
            <T v="title">{fmtPrice(quotes[t.symbol])}</T>
            <T v="caption" color={colors.muted}>{`${fmtChange(quotes[t.symbol])} 1d`}</T>
            {quotes[t.symbol]?.note ? <T v="caption" color={colors.muted} style={{ fontSize: 11 }}>{quotes[t.symbol]?.note}</T> : null}
          </Card>
        ))}
      </Row>
      {sources.length ? (
        <T v="caption" color={colors.muted}>{`End-of-day prices for stocks and ETFs. ${sources.join(' · ')}.`}</T>
      ) : null}

      <Card style={{ gap: 10 }}>
        <T v="title">Look up a company</T>
        <Field label="Ticker" hint="US, or Europe with exchange" value={ticker} onChangeText={(t) => setTicker(t.toUpperCase())} placeholder="e.g. NVDA, ASML.AS, SAP.XETRA" />
        <Button
          variant="secondary"
          label="Open financials"
          icon="search"
          disabled={!ticker.trim()}
          onPress={() => router.push({ pathname: '/company/[ticker]', params: { ticker: ticker.trim(), pickFor: pickFor ?? '' } })}
        />
      </Card>

      <View style={{ gap: 8 }}>
        <T v="overline" color={colors.muted}>Categories by risk</T>
        <Card style={{ padding: 0 }}>
          {CATEGORIES.map((c, i) => (
            <Pressable
              key={c.id}
              accessibilityRole="button"
              onPress={() => router.push(`/category/${c.id}`)}
              style={{
                minHeight: 64,
                paddingHorizontal: 16,
                paddingVertical: 10,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                borderBottomWidth: i === CATEGORIES.length - 1 ? 0 : 1,
                borderBottomColor: colors.border,
              }}
            >
              <View style={{ flex: 1, gap: 2 }}>
                <T v="title">{c.name}</T>
                <T v="small" color={colors.muted}>{c.subtitle}</T>
              </View>
              <Chip label={c.risk} tone={c.tone} />
              <Feather name="chevron-right" size={16} color={colors.muted} />
            </Pressable>
          ))}
        </Card>
      </View>
      <Disclaimer />
    </Screen>
  );
}
