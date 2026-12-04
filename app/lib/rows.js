// Draws data records as tables. Each row carries its record's tag.
import { record, badge, esc } from './provenance.js';

const words = (k) => k.replace(/_/g, ' ').replace(/\busd\b/g, 'USD').replace(/\beur\b/g, 'EUR').replace(/\bbn\b/g, 'billions').replace(/\bpct\b/g, 'percent').replace(/\byoy\b/g, 'year on year').replace(/ m\b/g, ' millions');
export const show = (v) => {
  if (v === null || v === undefined) return 'TBA';
  if (Array.isArray(v)) return esc(v.join(', '));
  if (typeof v === 'object') return Object.entries(v).map(([k, x]) => `<span class="kv">${esc(words(k))}: <b>${show(x)}</b></span>`).join('<br>');
  return esc(v);
};
const BASIS = { gross: 'gross', net: 'net', forecast: 'forecast', estimate: 'estimate', official: 'company figure' };

export function recordRows(ids) {
  return `<div class="scroll"><table>${ids.map((id) => {
    const r = record(id);
    const basis = BASIS[r.basis_type] ? ` <small class="basis">${BASIS[r.basis_type]}</small>` : '';
    return `<tr data-prov="${r.status}"><th>${esc(r.metric || r.topic || r.id)}</th><td>${r.fact ? esc(r.fact) : show(r.value)}${basis} ${badge(id)}${r.notes ? `<br><small>${esc(r.notes)}</small>` : ''}</td></tr>`;
  }).join('')}</table></div>`;
}
