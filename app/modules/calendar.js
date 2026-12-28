import { esc, record, badge } from '../lib/provenance.js';
import { card, tagged } from '../lib/ui.js';
import { LANES, MONTHS, SEASONS, PLAYBOOK, ROLLOUT, BRIDGE, PRIVACY } from './content.js';

export function items(start) {
  const list = [{ lane: 'launch', m: 0, n: 'Global launch' }];
  [0, 3, 6, 9].forEach((m, i) => list.push({ lane: 'set', m, n: `Set ${i + 1} drop` }));
  [[2, 'ranked play'], [5, 'deck sharing'], [8, 'spectator mode'], [11, 'guilds']].forEach(([m, n]) => list.push({ lane: 'feat', m, n: `Feature: ${n} (example)` }));
  for (let m = 0; m < 12; m++) list.push({ lane: 'evt', m, n: 'Weekend event' });
  for (let m = 0; m < 12; m++) if (SEASONS[(start + m) % 12]) list.push({ lane: 'season', m, n: SEASONS[(start + m) % 12] });
  return list.map((x, id) => ({ ...x, id }));
}

export const init = () => { const d = record('PL-digital-plan').value; return { start: d.month, year: d.year, sel: 0, done: {} }; };

const sets = () => Array.from({ length: 30 }, (_, i) => `SET-${i}`).flatMap((id) => { try { return [record(id)]; } catch { return []; } });
const quarter = (y, m) => `${y} Q${Math.floor(m / 3) + 1}`;
// A set with only wording such as "Spring or Q2 2027" has no exact date, so it is listed apart.
const exact = (r) => /^\d{4}-\d{2}-\d{2}$/.test(r.wide || '');

function layers(s) {
  const dated = sets().filter(exact);
  const first = Math.min(s.year, 2027) - 1;
  const quarters = Array.from({ length: (s.year - first + 2) * 4 }, (_, i) => [first + Math.floor(i / 4), (i % 4) * 3]);
  const plan = (off) => { const t = s.year * 12 + s.start + off; return quarter(Math.floor(t / 12), t % 12); };
  const moves = [[-9, 'Closed test'], [-6, 'Regional test'], [-3, 'Pre-registration push'], [0, 'Digital launch'], [1, 'Thirty day retro']];
  const rows = quarters.map(([y, m]) => {
    const q = quarter(y, m);
    const physical = dated.filter((r) => quarter(Number(r.wide.slice(0, 4)), Number(r.wide.slice(5, 7)) - 1) === q);
    const digital = moves.filter(([off]) => plan(off) === q);
    return `<tr><th data-label>${q}</th><td>${physical.map((r) => `<span data-prov="${r.status}">Set ${r.set}: ${esc(r.name)}, ${r.wide} ${badge(r.id)}</span>`).join('<br>')}</td><td>${digital.length ? `<span data-prov="assumed">${digital.map((d) => d[1]).join(', ')} ${badge('PL-digital-plan')}</span>` : ''}</td></tr>`;
  }).join('');
  const loose = sets().filter((r) => !exact(r)).map((r) => `<li data-prov="${r.status}">Set ${r.set}: ${esc(r.name)}, ${esc(r.wide || 'date unknown')} ${badge(r.id)}</li>`).join('');
  return card('Two layers: physical sets and the digital plan', `<div class="scroll"><table><tr><th>Quarter</th><th>Physical sets</th><th>Digital plan</th></tr>${rows}</table></div>${loose ? `<p>Sets without an exact date:</p><ul>${loose}</ul>` : ''}`);
}

const timing = () => {
  const t = record('B-109').value;
  return card('When could the digital game arrive?', `<p data-prov="${record('B-109').status}">Test: ${esc(t.closed_or_regional_test)}. Broad launch: ${esc(t.broad_launch)}. ${badge('B-109')}</p>
    <p data-prov="TBA"><b>Real release date: TBA.</b> ${badge('F-101')}</p>`);
};

function plans(s) {
  return card('Soft launch to global rollout', tagged('PL-rollout', `<ol>${ROLLOUT.map(([t, x]) => `<li><b>${esc(t)}.</b> ${esc(x)}</li>`).join('')}</ol>`))
    + card('Paper to digital bridge: three options', tagged('PL-rollout', `<table>${BRIDGE.map(([t, x, tba]) => `<tr><th>${esc(t)}${tba ? ` <span data-prov="TBA">${badge('F-101')}</span>` : ''}</th><td>${esc(x)}</td></tr>`).join('')}</table>`))
    + card('Kids\' privacy checklist', tagged('PL-rollout', PRIVACY.map((x, i) => `<p><label><input type="checkbox" data-key="done:${i}" ${s.done[i] ? 'checked' : ''}> ${esc(x)}</label></p>`).join('')), 'A planning aid, not legal advice.');
}
const STAGES = [
  ['12 to 8 weeks before launch', 'Open sign-ups. Release the playable tutorial, the weekly puzzle and the first card pages.', 'Legal and kids privacy checks are signed off.'],
  ['7 to 3 weeks before launch', 'Test ads. Give ambassadors early reveals with trackable links to official pages.', 'Players replay the tutorial and solve the puzzles.'],
  ['Last 2 weeks', 'Raise paid spend and add the web deck builder links to every reveal.', 'Raise spend only if replay and solve rates meet targets agreed with the team.'],
];
const TRAFFIC = [
  ['Looking up a card', 'A web page for every card, built to show up in searches', 'Searches that land on official pages'],
  ['Practicing', 'The tutorial plus a new puzzle each week', 'Weekly puzzle returns'],
  ['Building and sharing decks', 'A web deck builder with a shareable link', 'Shared decks opened'],
];
const table = (head, rows) => `<div class="scroll"><table><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr>${rows.map((r) => `<tr>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
function prelaunch() {
  return card('How I would run the prelaunch', tagged('PL-prelaunch', table(['When', 'What I would do', 'Gate to pass'], STAGES)), 'Weeks count back from a launch date that has not been announced.')
    + card('Owned traffic: be the best answer', tagged('PL-prelaunch', table(['What players look for', 'Official answer', 'What I would measure'], TRAFFIC)
      + '<p>Later: news and reveals on the official site first, rules answers, event recaps and creator links.</p><p>The companion app already has deck building. Check for an existing web version before proposing one.</p>'), 'No fan site sponsorships and no shared data feed.');
}
export const controls = () => '';
export function results(s) {
  const all = items(s.start);
  const month = (m) => MONTHS[(s.start + m) % 12];
  const years = [2027, 2028, 2029];
  const grid = `<div class="scroll"><table class="cal"><tr><th></th>${Array.from({ length: 12 }, (_, m) => `<th>${month(m)}<br>M${m}</th>`).join('')}</tr>${LANES.map(([lane, name, color]) => `<tr><th>${esc(name)}</th>${Array.from({ length: 12 }, (_, m) => `<td>${all.filter((x) => x.lane === lane && x.m === m).map((x) => `<button type="button" class="ev" style="background:${color}" data-set="sel" data-v="${x.id}" aria-pressed="${s.sel === x.id}">${esc(x.n)}</button>`).join('')}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const it = all[s.sel] || all[0];
  const play = PLAYBOOK[it.lane];
  return prelaunch() + timing() + `<p data-prov="assumed"><label>Digital launch month <select data-key="start">${MONTHS.map((m, i) => `<option value="${i}" ${i === s.start ? 'selected' : ''}>${m}</option>`).join('')}</select></label> <label>Year <select data-key="year">${years.map((y) => `<option value="${y}" ${y === s.year ? 'selected' : ''}>${y}</option>`).join('')}</select></label> ${badge('PL-digital-plan')}</p>`
    + layers(s)
    + card('Template year', tagged('PL-calendar', grid), 'A planning template, not an announced schedule. Feature names are examples.')
    + card(`${month(it.m)}: countdown playbook`, tagged('PL-calendar', `<p><b>${esc(it.n)}</b></p><table>${play.steps.map(([t, x]) => `<tr><th>${t}</th><td>${esc(x)}</td></tr>`).join('')}</table><p><b>Metrics to watch:</b> ${play.kpi.map(esc).join(', ')}</p>`))
    + plans(s);
}
export function set(s, key, value) {
  if (key.startsWith('done:')) s.done[key.slice(5)] = Boolean(value);
  else s[key] = Number(value);
}
