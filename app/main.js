import { TAGS, register, record, legendHtml, applyFilter, cardHtml, esc } from './lib/provenance.js';
import * as kpi from './modules/kpi.js';
import { TABS, tabModule } from './modules/tabs.js';
import * as dataroom from './modules/dataroom.js';
import * as hub from './modules/hub.js';
import * as showcase from './modules/showcase.js';
import { loadAll } from './lib/records.js';

const $ = (s) => document.querySelector(s);
const shown = new Set(Object.keys(TAGS));
const states = {};
let phase = 'launch', connectors = [];
// Checklist ticks and the launch month are kept in this browser only.
const KEEP = { team: ['done'], plan: ['done'], cal: ['start', 'year', 'done'] };
function restore(id, s) {
  try { for (const k of KEEP[id] || []) { const v = JSON.parse(localStorage.getItem(`lorc_${id}_${k}`)); if (v !== null) s[k] = v; } } catch { /* storage blocked */ }
}
function keep(id, s) {
  try { for (const k of KEEP[id] || []) localStorage.setItem(`lorc_${id}_${k}`, JSON.stringify(s[k])); } catch { /* storage blocked */ }
}
const current = () => (TABS.some(([id]) => id === location.hash.slice(1)) ? location.hash.slice(1) : 'mission');

function download(name, text) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([text]));
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

// Redrawing replaces the buttons, so put keyboard focus back on the same control.
function keepFocus(change) {
  const el = document.activeElement;
  const attrs = el && el !== document.body ? [...el.attributes].filter((a) => a.name === 'id' || a.name.startsWith('data-')) : [];
  change();
  if (attrs.length && !el.isConnected) $(el.tagName.toLowerCase() + attrs.map((a) => `[${a.name}="${CSS.escape(a.value)}"]`).join(''))?.focus({ preventScroll: true });
}

const draw = () => keepFocus(paint);

function paint() {
  const id = current(), view = $('#view');
  $('#tabs').innerHTML = TABS.map(([t, name]) => `<a href="#${t}" data-label ${t === id ? 'aria-current="page"' : ''}>${esc(name)}</a>`).join('');
  document.querySelectorAll('[data-phase]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.phase === phase)));
  if (id === 'score') kpi.render(view, connectors, phase, draw);
  else {
    const tab = tabModule(id);
    const key = `${id}:${phase}`;
    if (!states[key]) { states[key] = tab.init(phase); restore(id, states[key]); }
    const s = states[key];
    const controls = tab.controls(s);
    view.innerHTML = `<h2 class="sr" data-label>${esc(TABS.find(([t]) => t === id)[1])}</h2><div class="${controls ? 'split flip' : ''}">${controls ? `<div id="controls">${controls}</div>` : ''}<div id="results">${tab.results(s, phase)}</div></div>`;
    const results = () => keepFocus(() => { $('#results').innerHTML = tab.results(s, phase); applyFilter(view, shown); });
    // Sliders update only the results and their own readout, so dragging is not interrupted.
    view.onchange = (e) => {
      const file = e.target.matches('[data-csv]') && e.target.files[0];
      if (file) file.text().then((t) => { tab.set(s, 'csv', t); draw(); });
    };
    view.oninput = (e) => {
      const el = e.target.closest('[data-key]');
      if (!el) return;
      tab.set(s, el.dataset.key, el.type === 'checkbox' ? el.checked : el.value);
      const out = view.querySelector(`output[data-for="${el.dataset.key}"]`);
      if (out) out.firstElementChild.firstChild.textContent = `${tab.format(el.dataset.key, Number(el.value))} `;
      keep(id, s);
      results();
    };
    view.onclick = (e) => {
      const pick = e.target.closest('[data-set]');
      if (pick) { tab.set(s, pick.dataset.set, pick.dataset.v); draw(); return; }
      if (e.target.closest('[data-reset]')) { delete states[key]; draw(); return; }
      const out = e.target.closest('[data-export]');
      if (out) download(`${id}.${out.dataset.export}`, tab.exportText(s, out.dataset.export));
    };
  }
  if (id === 'score') { view.oninput = null; view.onclick = null; view.onchange = null; }
  applyFilter(view, shown);
}

// The walkthrough moves between tabs and explains each one in a bar above the page.
function walk(step) {
  const bar = $('#walk'), s = showcase.STEPS[step];
  bar.hidden = !s;
  if (!s) return;
  bar.innerHTML = showcase.barHtml(Number(step));
  if (s.view) states[`${s.tab}:${phase}`] = { view: s.view };
  if (current() === s.tab) draw(); else location.hash = s.tab;
  scrollTo(0, 0);
  bar.querySelector('.primary').focus({ preventScroll: true });
}

function legend() {
  $('#legend').innerHTML = legendHtml(shown);
  $('#legend').querySelectorAll('[data-filter]').forEach((b) => {
    b.onclick = () => {
      const key = b.dataset.filter;
      if (shown.has(key)) shown.delete(key); else shown.add(key);
      legend();
      applyFilter($('#view'), shown);
    };
  });
}

async function start() {
  const data = await loadAll(async (name) => {
    const res = await fetch(`../data/${name}.json`);
    if (!res.ok) throw new Error(`Could not load ${name}`);
    return res.json();
  });
  register(data.records);
  // The status endpoint exists only when the harness runs. Without it, everything counts as not connected.
  const optional = (url) => fetch(url).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const [status, config] = await Promise.all([optional('../api/connectors'), optional('../config/app.config.json')]);
  hub.setup(data.connectors, status, config);
  connectors = data.connectors;
  dataroom.useIds(data.records.map((r) => r.id));
  kpi.addDerived();
  $('#legendBtn').onclick = () => {
    $('#legend').hidden = !$('#legend').hidden;
    $('#legendBtn').setAttribute('aria-expanded', String(!$('#legend').hidden));
  };
  document.querySelectorAll('[data-phase]').forEach((b) => { b.onclick = () => { phase = b.dataset.phase; draw(); }; });
  document.addEventListener('click', (e) => {
    const w = e.target.closest('[data-walk]');
    if (w) { walk(w.dataset.walk); return; }
    const c = e.target.closest('[data-connect], [data-try]');
    if (c) {
      $('#cardBody').innerHTML = hub.dialogHtml(c.dataset.connect || c.dataset.try, Boolean(c.dataset.try));
      if (!$('#card').open) $('#card').showModal();
      return;
    }
    const b = e.target.closest('[data-card]');
    if (!b) return;
    e.preventDefault();
    $('#cardBody').innerHTML = cardHtml(record(b.dataset.card).id);
    if (!$('#card').open) $('#card').showModal();
  });
  $('#skip').onclick = (e) => { e.preventDefault(); $('#view').focus(); };
  addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });
  legend();
  draw();
}

start().catch((err) => {
  $('#view').textContent = 'The data did not load. Open this page through a local server, not by double-clicking the file. ' + err.message;
});
