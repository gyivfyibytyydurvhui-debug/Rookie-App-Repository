/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  chooseProvider,
  isEuropean,
  parseCoinGecko,
  parseEodhd,
  parseTwelveData,
  summarize,
  INDEX_PROXY,
} from '../supabase/functions/_shared/prices.ts';

test('routes US, European and crypto symbols to the right free source', () => {
  assert.equal(chooseProvider('AAPL', 'stock'), 'twelvedata');
  assert.equal(chooseProvider('SPY', 'etf'), 'twelvedata');
  assert.equal(chooseProvider('AAPL.US', 'stock'), 'twelvedata');
  assert.equal(chooseProvider('ASML.AS', 'stock'), 'eodhd');
  assert.equal(chooseProvider('SAP.XETRA', 'stock'), 'eodhd');
  assert.equal(chooseProvider('IWDA.AS', 'etf'), 'eodhd');
  assert.equal(chooseProvider('bitcoin', 'crypto'), 'coingecko');
  assert.equal(isEuropean('BRK.B'), false); // US share class, not an exchange suffix
  assert.equal(chooseProvider('BF.B', 'stock'), 'twelvedata');
  assert.equal(INDEX_PROXY.SPX.etf, 'SPY');
});

test('Twelve Data: newest-first values are reversed and summarised', () => {
  const s = parseTwelveData('AAPL', {
    values: [
      { datetime: '2026-12-08', close: '110' },
      { datetime: '2026-12-07', close: '100' },
      { datetime: '2026-12-04', close: '120' },
    ],
  });
  assert.equal(s.last, 110);
  assert.equal(s.change1d, 10);
  assert.equal(s.asOf, '2026-12-08');
  assert.equal(s.maxDrawdown1y, -16.7); // 120 -> 100
  assert.equal(s.source, 'Twelve Data');
  assert.throws(() => parseTwelveData('X', { status: 'error', message: 'API key invalid' }), /API key invalid/);
});

test('EODHD: uses adjusted close, oldest first', () => {
  const s = parseEodhd('ASML.AS', [
    { date: '2026-12-07', close: 700, adjusted_close: 690 },
    { date: '2026-12-08', close: 720, adjusted_close: 710 },
  ]);
  assert.equal(s.last, 710);
  assert.equal(s.asOf, '2026-12-08');
  assert.equal(s.source, 'EODHD');
  assert.throws(() => parseEodhd('X', { error: 'limit' }));
});

test('CoinGecko: live prices with attribution', () => {
  const s = parseCoinGecko('bitcoin', { prices: [[Date.UTC(2026, 11, 7), 90000], [Date.UTC(2026, 11, 8), 99000]] });
  assert.equal(s.last, 99000);
  assert.equal(s.change1d, 10);
  assert.equal(s.delayed, 'live');
  assert.match(s.source, /CoinGecko/);
});

test('summary handles empty and single-point histories without inventing numbers', () => {
  const e = summarize('X', [], null, 'src');
  assert.equal(e.last, null);
  assert.equal(e.change1d, null);
  assert.equal(e.volatility1y, null);
  const one = summarize('X', [5], '2026-12-08', 'src');
  assert.equal(one.last, 5);
  assert.equal(one.change1d, null);
});
