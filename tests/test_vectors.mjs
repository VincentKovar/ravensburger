// Formula test vectors, checked against the code the browser runs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ibev, ladder, breakEvenCpi, marginFromMix, forecast, model } from '../app/lib/model.js';
import { parseRounds } from '../app/modules/ibev.js';

const load = (n) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url))).records;
const value = (file, id) => load(file).find((r) => r.id === id).value;

test('IBEV for each margin mode', () => {
  for (const [margin, want] of [[1, '10000.00'], [0.7, '14285.71'], [0.85, '11764.71'], [0.88, '11363.64'], [1, '10000.00']]) {
    assert.equal(ibev(10000, margin).toFixed(2), want);
  }
});

test('ladder carries the deficit', () => {
  const [, second] = ladder([[10000, 6000], [10000, 12000]], 1);
  assert.equal(second.target, 14000);
  assert.equal(second.cum, -2000);
});

test('break-even CPI and LTV', () => {
  assert.equal(breakEvenCpi(0.03, 2.4, 14, 1).toFixed(2), '1.01');
  assert.equal(model(value('planning', 'PL-preset-launch'), 0.7).ltv.toFixed(2), '110.82');
});

test('fee mix blends by share of revenue', () => {
  const fees = value('benchmarks', 'B-105');
  assert.equal(marginFromMix(fees, { legacy_30: 100 }), 0.7);
  assert.equal(marginFromMix(fees, { epic_12: 100 }), 0.88);
  assert.equal(marginFromMix(fees, { legacy_30: 50, apple_link_out_0_contested: 50 }), 0.85);
  assert.equal(marginFromMix(fees, {}), 1);
});

test('year two total follows the year two change, and every preset runs', () => {
  for (const name of ['base', 'ceiling', 'cautionary']) {
    const p = value('planning', `PL-sim-${name}`);
    const f = forecast(p, 0.7);
    assert.equal(f.net.length, 24);
    assert.ok(Math.abs(f.year2 / f.year1 - (1 + p.year2)) < 1e-9, name);
    assert.ok(f.cumNet.every(Number.isFinite), name);
  }
});

test('CSV rounds import', () => {
  assert.deepEqual(parseRounds('cost,sales\n10000,6000\n\n10000, 12000\nbad,row\n'), [[10000, 6000], [10000, 12000]]);
  assert.deepEqual(parseRounds('Round 1,500,700'), [[500, 700]]);
});
