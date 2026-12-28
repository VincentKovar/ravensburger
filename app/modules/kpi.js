import { record, num, badge, weakest, register, esc, toRows, toCsv } from '../lib/provenance.js';
import { format, sparkline } from '../lib/format.js';
import { ribbon } from './hub.js';
import { CATS, BENCH, METRICS } from './kpi-defs.js';

const state = { cat: 'all', id: 'cac', phase: 'launch' };
const key = (id) => (state.phase === 'live' ? `${id}-live` : id);

// LTV:CAC is calculated here, so it takes the weakest tag of its two inputs.
export function addDerived() {
  ['', '-live'].forEach((end) => {
    const ltv = record(`KV-ltv${end}`);
    const cac = record(`KV-cac${end}`);
    register([{ id: `KV-ratio${end}`, metric: 'LTV to CAC ratio', value: ltv.value / cac.value, unit: 'multiple',
      status: weakest([ltv.status, cac.status]), as_of: ltv.as_of, basis_type: 'n/a',
      method: `Calculated: KV-ltv${end} divided by KV-cac${end}. Shows the weakest tag of the two.` }]);
  });
}

function view(m) {
  const bench = BENCH[m.id];
  if (bench) {
    const r = record(bench);
    const unit = m.id === 'arppu' ? 'usd' : 'percent';
    return { id: bench, raw: r.value.p50, value: format(r.value.p50, unit), target: format(r.value.p75, unit), targetId: bench,
      baseLabel: 'Baseline (P50)', targetLabel: 'Target (P75)', status: ['info', 'Benchmark'] };
  }
  const v = record(key(`KV-${m.id}`));
  const t = record(key(`KT-${m.id}`));
  const ok = m.dir === 1 ? v.value >= t.value : v.value <= t.value;
  const near = m.dir === 1 ? v.value >= t.value * 0.85 : v.value <= t.value * 1.15;
  return { id: v.id, raw: v.value, value: format(v.value, v.unit), target: format(t.value, t.unit), targetId: t.id,
    baseLabel: 'Planning value', targetLabel: 'Target', status: ok ? ['good', 'On track'] : near ? ['warn', 'Watch'] : ['bad', 'Off track'] };
}

const label = (m) => `<span data-label>${esc(m.name)}</span>`;
const basis = (id) => {
  const b = record(id).basis_type;
  return b === 'gross' || b === 'net' ? `<small class="basis">${b}</small>` : '';
};

export function recordIds() {
  return [...new Set(METRICS.flatMap((m) => { const v = view(m); return [v.id, v.targetId]; }).concat('B-007', 'B-010', 'KS-001'))];
}

function download(name, text, type) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

function detail(m, connectors) {
  const v = view(m);
  const extra = m.id === 'cpi' ? `<p>Public global benchmark for comparison: ${num(format(record('B-010').value.usd, 'usd'), 'B-010')}</p>`
    : m.id === 'd1' ? `<p>PC benchmark (median): ${num(format(record('B-007').value.p50, 'percent'), 'B-007')}</p>` : '';
  const c = connectors.find((x) => x.id === m.connector);
  const source = record(v.id);
  return `<h3>${label(m)}</h3><p class="sub" data-label>${esc(m.full)}</p>
    <p class="big">${num(v.value, v.id)} ${basis(v.id)}</p>
    <p><span data-label>${v.targetLabel}</span>: ${num(v.target, v.targetId)}. ${m.dir === 1 ? 'Higher is better.' : 'Lower is better.'}</p>${extra}
    <h4>Formula</h4><p data-label>${esc(m.formula)}</p><h4>Why it matters</h4><p data-label>${esc(m.why)}</p>
    <h4>Levers</h4><p data-label>${esc(m.levers)}</p><h4>What I would recommend</h4><p data-label>${esc(m.habit)}</p>
    <h4>Source</h4><p data-label>${esc(source.source_name || source.method)} (as of ${esc(source.as_of)}) ${badge(v.id)}</p>
    ${ribbon(m.connector)}<h4>What real data would change</h4><p data-label>${c ? `With access, I can replace this value with real figures from ${esc(c.name)}.` : 'No connector yet.'}</p>`;
}

export function html(connectors, phase) {
  state.phase = phase;
  const list = METRICS.filter((m) => state.cat === 'all' || m.cat === state.cat);
  if (!list.some((m) => m.id === state.id)) state.id = list[0].id;
  const seed = record('KS-001').seed;
  return `<p>Click a tile for the formula and levers. Click a badge to see where a number comes from.</p>
    <p class="note">The game is cross-platform. These benchmarks are for mobile. PC percentiles are thinner.</p>
    <div class="row">${CATS.map(([id, t]) => `<button type="button" class="pill" data-cat="${id}" aria-pressed="${state.cat === id}">${t}</button>`).join('')}
      <span class="spacer"></span><button type="button" class="pill" data-export="csv">Export CSV</button><button type="button" class="pill" data-export="json">Export JSON</button></div>
    <div class="split"><div class="tiles">${list.map((m, i) => {
    const v = view(m);
    return `<article class="tile ${m.id === state.id ? 'on' : ''}">
        <header><button type="button" class="open" data-metric="${m.id}">${label(m)}</button><span class="status ${v.status[0]}">${v.status[1]}</span></header>
        <p class="big">${num(v.value, v.id)} ${basis(v.id)}</p>
        <p class="sub">${v.baseLabel === 'Planning value' ? '' : `<span data-label>${v.baseLabel}</span>. `}<span data-label>${v.targetLabel}</span>: ${num(v.target, v.targetId)}</p>
        <div class="spark" data-prov="synthetic">${sparkline(v.raw, m.dir, seed + i)}<small>Example trend ${badge('KS-001')}</small></div>
        ${ribbon(m.connector)}</article>`;
  }).join('')}</div><aside class="detail">${detail(METRICS.find((m) => m.id === state.id), connectors)}</aside></div>`;
}

export function select(id) { state.id = id; }

export function render(root, connectors, phase, redraw) {
  root.innerHTML = html(connectors, phase);
  root.querySelectorAll('[data-cat]').forEach((b) => { b.onclick = () => { state.cat = b.dataset.cat; redraw(); }; });
  root.querySelectorAll('[data-metric]').forEach((b) => { b.onclick = () => { state.id = b.dataset.metric; redraw(); }; });
  root.querySelectorAll('[data-export]').forEach((b) => {
    b.onclick = () => {
      const rows = toRows(recordIds());
      if (b.dataset.export === 'csv') download('kpi-scoreboard.csv', toCsv(rows), 'text/csv');
      else download('kpi-scoreboard.json', JSON.stringify(rows, null, 2), 'application/json');
    };
  });
}
