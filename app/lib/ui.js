// Small HTML builders shared by the tabs. Every number goes through val(), chart() or tagged().
import { register, record, num, badge, weakest, esc } from './provenance.js';

export const money = (v) => (v < 0 ? '-' : '') + '$' + (Math.abs(v) >= 1e6 ? (Math.abs(v) / 1e6).toFixed(2) + 'M' : Math.abs(v) >= 1e4 ? Math.round(Math.abs(v) / 1e3) + 'k' : Math.abs(v) >= 100 ? Math.round(Math.abs(v)).toLocaleString('en-US') : Math.abs(v).toFixed(2));
export const compact = (v) => (Math.abs(v) >= 1e6 ? (v / 1e6).toFixed(2) + 'M' : Math.abs(v) >= 1e3 ? (v / 1e3).toFixed(1) + 'k' : String(Math.round(v)));
export const pct = (v, d = 0) => (v * 100).toFixed(d) + '%';
export const label = (t) => `<span data-label>${esc(t)}</span>`;

// A calculated record takes the weakest tag of its inputs.
export function calc(id, metric, inputs, basis = 'n/a') {
  const used = inputs.map(record);
  register([{ id, metric, value: 'Calculated live from your inputs', status: weakest(used.map((r) => r.status)),
    as_of: used[0].as_of, basis_type: basis, method: `Calculated from records ${inputs.join(', ')} and any slider changes you made.` }]);
  return id;
}
export const val = (text, id) => num(text, id) + (['gross', 'net'].includes(record(id).basis_type) && /\$|x$/.test(text) ? ` <small class="basis">${record(id).basis_type}</small>` : '');
export const tagged = (id, html, cls = '') => `<div class="${cls}" data-prov="${record(id).status}"><p class="tagline">${badge(id)}</p>${html}</div>`;
export const card = (title, body, sub = '') => `<section class="card"><h3>${esc(title)}</h3>${sub ? `<p class="sub">${sub}</p>` : ''}${body}</section>`;
export const outs = (rows, id) => `<div class="out">${rows.map(([name, text]) => `<div class="o"><small data-label>${esc(name)}</small><b>${val(text, id)}</b></div>`).join('')}</div>`;

export function slider(key, name, min, max, step, value, text, id, hint = '') {
  return `<div class="sl"><label for="s_${key}" data-label>${esc(name)}</label><output data-for="${key}">${val(text, id)}</output>
    <input type="range" id="s_${key}" data-key="${key}" min="${min}" max="${max}" step="${step}" value="${value}">${hint ? `<small data-label>${esc(hint)}</small>` : ''}</div>`;
}

export function chart({ labels, series, fmt, id, aria, max, bands = [] }) {
  const W = 640, H = 240, L = 56, B = 26, T = 14;
  const top = max ?? Math.max(...series.flatMap((s) => s.data)) * 1.1;
  const X = (i) => L + (W - L - 12) * i / (labels.length - 1);
  const Y = (v) => H - B - (H - B - T) * v / (top || 1);
  const tag = record(id).status;
  let s = `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(aria)}">`;
  for (let i = 0; i <= 4; i++) s += `<line class="grid" x1="${L}" x2="${W - 12}" y1="${Y(top * i / 4)}" y2="${Y(top * i / 4)}"/><text x="${L - 6}" y="${Y(top * i / 4) + 4}" text-anchor="end">${fmt(top * i / 4)}</text>`;
  const step = Math.ceil(labels.length / 10);
  labels.forEach((t, i) => { if (i % step === 0) s += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle">${t}</text>`; });
  bands.forEach((i) => { s += `<rect x="${X(i) - 12}" y="${T}" width="24" height="${H - B - T}" fill="#ffd400" opacity=".3"/>`; });
  // Each line also gets its own dash pattern, so color is never the only difference.
  const dashes = series.map((se, i) => (se.dash ? ['6 5', '2 4', '10 4'] : ['', '12 3 3 3', '3 3', '14 5'])[i % (se.dash ? 3 : 4)]);
  series.forEach((se, n) => {
    s += `<path fill="none" stroke="${se.color}" stroke-width="2.5" ${dashes[n] ? `stroke-dasharray="${dashes[n]}"` : ''} d="${se.data.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('')}"/>`;
    se.data.forEach((v, i) => { s += `<circle cx="${X(i)}" cy="${Y(v)}" r="5" fill="transparent"><title>${labels[i]} ${se.name}: ${fmt(v)} (${tag})</title></circle>`; });
  });
  const key = series.map((se, n) => `<span><svg width="28" height="8" aria-hidden="true"><line x1="0" y1="4" x2="28" y2="4" stroke="${se.color}" stroke-width="3" ${dashes[n] ? `stroke-dasharray="${dashes[n]}"` : ''}/></svg> ${esc(se.name)}</span>`).join('');
  const table = `<details><summary>Show as table</summary><div class="scroll"><table><tr><th></th>${series.map((se) => `<th data-label>${esc(se.name)}</th>`).join('')}</tr>${labels.map((t, i) => `<tr><th>${t}</th>${series.map((se) => `<td>${fmt(se.data[i])}</td>`).join('')}</tr>`).join('')}</table></div></details>`;
  return `<figure data-prov="${tag}">${s}</svg><figcaption>${key} ${badge(id)}</figcaption>${table}</figure>`;
}
