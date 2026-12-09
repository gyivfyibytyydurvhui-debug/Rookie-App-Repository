/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractFinancials, maxDrawdown, money, volatility, type CompanyFacts } from '../src/services/stats.ts';
import { readFileSync } from 'node:fs';

const f = (val: number, end: string, start?: string, form = '10-K', fp = 'FY', filed = '2025-02-01') => ({ val, end, start, form, fp, filed });

const fixture: CompanyFacts = {
  entityName: 'Example Corp',
  facts: {
    'us-gaap': {
      Revenues: { units: { USD: [f(900, '2023-12-31', '2023-01-01'), f(1000, '2024-12-31', '2024-01-01'), f(300, '2024-12-31', '2024-10-01')] } },
      NetIncomeLoss: { units: { USD: [f(100, '2024-12-31', '2024-01-01'), f(50, '2024-06-30', '2024-01-01', '10-Q', 'Q2')] } },
      NetCashProvidedByUsedInOperatingActivities: { units: { USD: [f(200, '2024-12-31', '2024-01-01')] } },
      PaymentsToAcquirePropertyPlantAndEquipment: { units: { USD: [f(50, '2024-12-31', '2024-01-01')] } },
      LongTermDebtNoncurrent: { units: { USD: [f(300, '2024-12-31')] } },
      LongTermDebtCurrent: { units: { USD: [f(20, '2024-12-31')] } },
      StockholdersEquity: { units: { USD: [f(400, '2024-12-31')] } },
      EarningsPerShareDiluted: { units: { 'USD/shares': [f(2.5, '2024-12-31', '2024-01-01')] } },
    },
  },
};

test('extracts the latest full-year 10-K values and skips quarters', () => {
  const x = extractFinancials(fixture);
  assert.equal(x.revenue, 1000); // not the 300 quarter inside the 10-K, not 2023
  assert.equal(x.fiscalYear, 2024);
  assert.equal(x.netIncome, 100); // the 10-Q value is ignored
  assert.equal(x.freeCashFlow, 150);
  assert.equal(x.totalDebt, 320);
  assert.equal(x.equity, 400);
  assert.equal(x.epsDiluted, 2.5);
  assert.equal(x.grossProfit, null); // missing stays null -> shown as a placeholder, never invented
});

test('price statistics', () => {
  assert.equal(maxDrawdown([100, 120, 60, 90]), -50);
  assert.equal(maxDrawdown([1, 2, 3]), 0);
  assert.equal(volatility([100, 100, 100, 100]), 0);
  assert.ok((volatility([100, 110, 99, 108, 97]) ?? 0) > 50);
  assert.equal(volatility([1]), null);
});

test('money formatting', () => {
  assert.equal(money(2_500_000_000), '$2.5B');
  assert.equal(money(-3_000_000), '−$3.0M');
  assert.equal(money(null), '–');
});

test('edge function uses an identical copy of stats.ts', () => {
  const a = readFileSync(new URL('../src/services/stats.ts', import.meta.url), 'utf8');
  const b = readFileSync(new URL('../supabase/functions/_shared/stats.ts', import.meta.url), 'utf8');
  assert.equal(a, b, 'run: cp src/services/stats.ts supabase/functions/_shared/stats.ts');
});
