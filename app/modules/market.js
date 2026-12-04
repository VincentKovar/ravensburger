// Market and competitors: researched records only, with gross, net or forecast labels.
import { record, badge, esc } from '../lib/provenance.js';
import { card } from '../lib/ui.js';
import { recordRows, show } from '../lib/rows.js';
import { ribbon } from './hub.js';

const COMPS = ['C-001', 'C-002', 'C-003', 'C-004', 'C-005', 'C-006', 'C-007', 'C-008', 'C-099'];
const KNOWN = ['F-001', 'F-002', 'F-003', 'F-101'];
export const init = () => ({ comp: 'C-001' });
export const controls = () => '';

function comparables() {
  return `<div class="scroll"><table><tr><th>Game</th><th>Launch</th><th>Scale</th><th>Basis</th><th>Lesson</th></tr>${COMPS.map((id) => {
    const r = record(id);
    return `<tr data-prov="${r.status}"><th>${esc(r.name)} ${badge(id)}</th><td>${esc(r.launch || 'TBA')}</td><td>${r.scale && Object.keys(r.scale).length ? show(r.scale) : 'No figures recorded'}</td><td>${esc(r.basis_type || 'n/a')}</td><td>${esc(r.lesson || r.notes || '')}</td></tr>`;
  }).join('')}</table></div>`;
}

function compare(s) {
  const r = record(s.comp);
  const pills = COMPS.filter((id) => record(id).launch).map((id) => `<button type="button" class="pill" data-set="comp" data-v="${id}" aria-pressed="${s.comp === id}" data-label>${esc(record(id).name)}</button>`).join('');
  return card('Compare to Lorcana', `<div class="row">${pills}</div><div class="two"><article data-prov="${r.status}"><h4>${esc(r.name)} ${badge(r.id)}</h4>
    <p>Launch: ${esc(r.launch)}</p><p>Model: ${esc(r.model)}</p><p>Scale (${esc(r.basis_type)}):<br>${r.scale && Object.keys(r.scale).length ? show(r.scale) : 'No figures recorded'}</p><p>Lesson: ${esc(r.lesson)}</p></article>
    <article><h4>Disney Lorcana digital</h4>${recordRows(KNOWN)}</article></div>`);
}

export function results(s) {
  return card('Newzoo: the games market', recordRows(['M-001', 'M-002', 'M-003', 'M-004', 'M-005', 'M-006', 'M-007', 'M-008', 'M-009', 'M-010', 'M-011', 'M-012', 'M-013']), 'Forecast rows are labeled forecast.')
    + card('Steam', `<p class="demo" data-prov="TBA"><b>Whether digital Lorcana ships on Steam is TBA.</b> ${badge('F-101')}</p>${ribbon('vgi')} ${ribbon('steam-partner')}${recordRows(['M-020', 'M-021', 'M-022', 'M-023', 'M-024', 'M-025', 'M-030'])}`, 'Use the event dates only if the game ships there.')
    + card('Comparable digital card games', comparables()) + compare(s)
    + card('Lorcana as a physical game', `<p class="demo" data-prov="researched"><b>Sources disagree on rank.</b> ${esc(record('M-040').notes)} ${badge('M-040')}</p>${recordRows(['M-040', 'M-041', 'M-042', 'M-043'])}`)
    + card('Platform economics: what is reported', recordRows(['F-060', 'F-061', 'F-062', 'F-050', 'M-010']))
    + card('Platform economics: fee presets used in the math', recordRows(['B-105']), 'Planning presets, kept apart from the reported facts.');
}
export function set(s, key, value) { s[key] = value; }
