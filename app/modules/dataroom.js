import { TAGS, record, badge, esc, toRows, toCsv } from '../lib/provenance.js';
import { card, label } from '../lib/ui.js';
import { ribbon, pending } from './hub.js';

export let ids = [];
export const useIds = (list) => { ids = list; };
export const init = () => ({ q: '', tag: 'all' });
const text = (r) => r.metric || r.fact || r.name || r.id;
const matches = (s) => ids.map(record).filter((r) => (s.tag === 'all' || r.status === s.tag) && `${r.id} ${text(r)}`.toLowerCase().includes(s.q.toLowerCase()));
export const controls = (s) => card('Find a record', `<label>Search <input type="search" data-key="q" value="${esc(s.q)}"></label>
  <div class="row"><button type="button" class="pill" data-set="tag" data-v="all" aria-pressed="${s.tag === 'all'}">All</button>${Object.keys(TAGS).map((t) => `<button type="button" class="pill" data-set="tag" data-v="${t}" aria-pressed="${s.tag === t}">${TAGS[t].label}</button>`).join('')}</div>
  <div class="row"><button type="button" class="pill" data-export="csv">Download CSV</button><button type="button" class="pill" data-export="json">Download JSON</button></div>`);
export function results(s) {
  const all = ids.map(record);
  const open = all.filter((r) => r.verify_before_publish || r.conflict);
  const found = matches(s);
  const row = (r) => `<tr data-prov="${r.status}"><td>${badge(r.id)}</td><td data-label>${esc(r.id)}</td><td data-label>${esc(text(r))}</td></tr>`;
  const counts = Object.keys(TAGS).map((t) => `${TAGS[t].label}: ${label(String(all.filter((r) => r.status === t).length))}`).join(' · ');
  return card('Pending connections', pending().map((c) => ribbon(c.id)).join('')) + card('Count by tag', `<p>${counts}</p>`) + card('Open issues', `<table>${open.map(row).join('')}</table>`, 'Records with a verify flag or a source conflict.')
    + card('All records', `<p>Showing ${label(String(found.length))}</p><div class="scroll"><table>${found.map(row).join('')}</table></div>`);
}
export function set(s, key, value) { s[key] = value; }
export const exportText = (s, kind) => { const rows = toRows(matches(s).map((r) => r.id)); return kind === 'csv' ? toCsv(rows) : JSON.stringify(rows, null, 2); };
