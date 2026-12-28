// Fails if any tab draws a number without a provenance badge.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { register } from '../app/lib/provenance.js';
import { loadAll } from '../app/lib/records.js';
import { model, ladder } from '../app/lib/model.js';
import { TABS, tabModule } from '../app/modules/tabs.js';
import * as kpi from '../app/modules/kpi.js';
import * as dataroom from '../app/modules/dataroom.js';
import * as hub from '../app/modules/hub.js';
import { METRICS } from '../app/modules/kpi-defs.js';

const data = await loadAll(async (n) => JSON.parse(readFileSync(new URL(`../data/${n}.json`, import.meta.url))));
register(data.records);
hub.setup(data.connectors, null, { demo_mode: true });
dataroom.useIds(data.records.map((r) => r.id));
kpi.addDerived();

const VOID = new Set(['input', 'br', 'img', 'hr', 'meta', 'link']);
// Visible text with a digit must sit inside an element marked data-prov or data-label.
function loose(html) {
  const stack = [], found = [];
  for (const [token, close, name, attrs] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)((?:"[^"]*"|[^">])*)>|[^<]+/g)) {
    if (!name) {
      if (/\d/.test(token.replace(/&#\d+;/g, '')) && !stack.some((x) => x.ok)) found.push(token.trim());
    } else if (close) stack.pop();
    else if (!attrs.trim().endsWith('/') && !VOID.has(name)) stack.push({ ok: /\bdata-(prov|label)\b/.test(attrs) });
  }
  return found;
}

test('the checker catches a bare number', () => {
  assert.deepEqual(loose('<p>Cost 5</p>'), ['Cost 5']);
  assert.deepEqual(loose('<p><span data-prov="assumed">5</span></p>'), []);
});

for (const phase of ['launch', 'live']) {
  test(`scoreboard numbers are badged (${phase})`, () => {
    for (const m of METRICS) { kpi.select(m.id); assert.deepEqual(loose(kpi.html(data.connectors, phase)), [], m.id); }
  });
  for (const [id] of TABS) {
    if (id === 'score') continue;
    test(`${id} numbers are badged (${phase})`, () => {
      const tab = tabModule(id), s = tab.init(phase);
      assert.deepEqual(loose(tab.controls(s) + tab.results(s, phase)), []);
    });
  }
}

test('variants are badged', () => {
  const ib = tabModule('ibev');
  for (const basis of ['rev', 'net', 'cm']) { const s = { ...ib.init(), basis }; assert.deepEqual(loose(ib.controls(s) + ib.results(s)), [], basis); }
  const cal = tabModule('cal');
  for (let sel = 0; sel < 25; sel++) assert.deepEqual(loose(cal.results({ ...cal.init(), start: 3, sel })), []);
});

test('model matches the Python test vectors', () => {
  const p = data.records.find((r) => r.id === 'PL-preset-launch').value;
  assert.equal(model(p, 0.7).ltv.toFixed(2), '110.82');
  assert.equal((10000 / 0.7).toFixed(2), '14285.71');
  const rows = ladder([[10000, 6000], [10000, 12000]], 1);
  assert.equal(rows[1].target, 14000);
  assert.equal(rows[1].cum, -2000);
});

const SECRET_FIELD = /<(input|textarea)\b|contenteditable/i;

test('every connector dialog is complete, badged and has no entry field', () => {
  for (const demo of [true, false]) {
    hub.setup(data.connectors, null, { demo_mode: demo });
    for (const c of data.connectors) {
      for (const tried of [false, true]) {
        const html = hub.dialogHtml(c.id, tried);
        assert.doesNotMatch(html, SECRET_FIELD, c.id);
        assert.deepEqual(loose(html), [], c.id);
        assert.match(html, /What you see meanwhile<\/h4><p><span class="badge tag-/, c.id);
        assert.match(html, new RegExp(`con-chip con-${c.status}`), c.id);
        if (c.status === 'proprietary_pending') assert.match(html, /cannot connect this without employer approval/, c.id);
        if (tried && demo && c.status !== 'live_public') assert.match(html, /Not connected in demo mode/, c.id);
        if (c.status !== 'live_public') assert.match(html, /Keep using sample data/, c.id);
      }
    }
  }
  hub.setup(data.connectors, null, { demo_mode: true });
});

test('every connector has a card with its status highlight and a way into the dialog', () => {
  const html = hub.results(hub.init());
  for (const c of data.connectors) assert.match(html, new RegExp(`data-connect="${c.id}"`));
  for (const status of Object.keys(hub.STATUS)) {
    const n = data.connectors.filter((c) => c.status === status).length;
    assert.equal(html.split(`card con con-${status}`).length - 1, n, status);
  }
});

test('M4 variants are badged', () => {
  const run = (id, patch) => { const tab = tabModule(id), s = tab.init('launch'); for (const [k, v] of patch) tab.set(s, k, v); assert.deepEqual(loose(tab.controls(s) + tab.results(s, 'launch')), [], `${id} ${patch}`); };
  for (const p of ['base', 'ceiling', 'cautionary']) run('sim', [['preset', p]]);
  for (const r of ['global', 'na', 'latam', 'casual']) run('funnel', [['region', r]]);
  run('mix', [['coppa', '1']]);
  run('ibev', [['basis', 'net'], ['add', '1'], ['csv', '10,20']]);
  run('ibev', [['remove', '1'], ['remove', '1'], ['remove', '1'], ['remove', '1'], ['remove', '1']]);
});

test('M5 live data and comparisons are badged, and card images are only linked', () => {
  register([
    { id: 'LIVE-lorcast', status: 'researched', as_of: '2026-12-04', live: { sets: [{ code: '1', name: 'Alpha', cards: 3, median_usd: 2, top: [{ name: 'A', version: 'B', usd: 3, image: 'https://example.test/a.avif' }] }], history: [{ date: '2026-12-03', code: '1', median_usd: 1 }, { date: '2026-12-04', code: '1', median_usd: 2 }] } },
    { id: 'LIVE-youtube', status: 'researched', as_of: '2026-12-04', live: { counts: { 'Disney Lorcana': 5, 'Marvel Snap': 15 } } },
  ]);
  const html = tabModule('pulse').results({});
  assert.deepEqual(loose(html), []);
  assert.doesNotMatch(html, /<img/i);
  assert.match(html, /Community Code/);
  const market = tabModule('market');
  for (const comp of ['C-001', 'C-004', 'C-008']) assert.deepEqual(loose(market.results({ comp })), [], comp);
});

test('M6 showcase: every view and step is badged, links work, banner is present', async () => {
  const show = await import('../app/modules/showcase.js');
  for (const view of ['jd', 'facts', 'days']) assert.deepEqual(loose(show.results({ view })), [], view);
  show.STEPS.forEach((s, i) => {
    assert.deepEqual(loose(show.barHtml(i)), []);
    assert.ok(TABS.some(([id]) => id === s.tab), s.tab);
  });
  for (const [, where] of [...show.JD, ...show.SKILLS]) for (const [tab] of where) assert.ok(TABS.some(([id]) => id === tab), tab);
  const ids = new Set(data.connectors.map((c) => c.id));
  for (const m of show.results({ view: 'days' }).matchAll(/data-connect="([^"]+)"/g)) assert.ok(ids.has(m[1]), m[1]);
  for (const page of ['index.html', 'legacy/dashboard-v1.html']) {
    assert.match(readFileSync(new URL(`../app/${page}`, import.meta.url), 'utf8'), /Not affiliated with (or endorsed by )?Ravensburger or Disney/i, page);
  }
});

test('every data card shows readable values', async () => {
  const { cardHtml } = await import('../app/lib/provenance.js');
  for (const r of data.records) assert.doesNotMatch(cardHtml(r.id), /\[object Object\]/, r.id);
});

test('exports never say null, and an empty channel mix never says NaN', async () => {
  const { toRows } = await import('../app/lib/provenance.js');
  for (const r of toRows(data.records.map((x) => x.id))) assert.notEqual(r.value, 'null', r.id);
  const mix = tabModule('mix'), s = mix.init('launch');
  for (const id of ['paid', 'owned', 'earned', 'creator', 'platform', 'community', 'partner']) mix.set(s, id, '0');
  assert.doesNotMatch(mix.results(s, 'launch'), /NaN/);
});

test('the prelaunch preset loads and stays badged', () => {
  const mix = tabModule('mix'), s = mix.init('launch');
  mix.set(s, 'preset', 'prelaunch');
  assert.equal(['paid', 'owned', 'earned', 'creator', 'platform', 'community', 'partner'].reduce((a, k) => a + s[k], 0), 100);
  assert.deepEqual(loose(mix.controls(s) + mix.results(s, 'launch')), []);
});
