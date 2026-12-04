import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { weakest, register, num, toRows, toCsv } from '../app/lib/provenance.js';
import { BENCH, METRICS } from '../app/modules/kpi-defs.js';

const load = (n) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url))).records;
register([...load('benchmarks'), ...load('kpis')]);

test('weakest tag order', () => {
  assert.equal(weakest(['researched', 'synthetic']), 'synthetic');
  assert.equal(weakest(['researched', 'assumed', 'synthetic']), 'assumed');
  assert.equal(weakest(['assumed', 'TBA']), 'TBA');
  assert.equal(weakest([]), 'TBA');
});

test('a number cannot be drawn without a record', () => {
  assert.match(num('1', 'B-001'), /data-prov="researched".*data-card="B-001"/);
  assert.throws(() => num('1', 'nope'));
});

test('every metric has records and a real connector', () => {
  const ids = new Set(load('connectors').map((c) => c.id));
  assert.equal(METRICS.length, 23);
  for (const m of METRICS) {
    assert.ok(ids.has(m.connector), m.id);
    if (BENCH[m.id] || m.id === 'ratio') continue;
    assert.doesNotThrow(() => { num('x', `KV-${m.id}`); num('x', `KT-${m.id}`); }, m.id);
  }
});

test('export rows carry tag and source', () => {
  const rows = toRows(['B-001', 'KV-cac']);
  for (const r of rows) assert.ok(r.tag && r.source);
  assert.match(toCsv(rows), /^id,metric,value,tag,source/);
});

test('metric wording holds no loose numbers', () => {
  for (const m of METRICS) {
    for (const key of ['formula', 'why', 'levers', 'habit']) assert.doesNotMatch(m[key], /\d/, `${m.id} ${key}`);
  }
});
