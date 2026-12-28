import { record, esc } from '../lib/provenance.js';
import { card, tagged, label } from '../lib/ui.js';
import { STAGES, FNS, SEGS } from './content.js';

const list = (items) => `<ul>${items.map((x) => `<li data-label>${esc(x)}</li>`).join('')}</ul>`;
const pick = (kind, items, on, name) => `<div class="row">${items.map((x, i) => `<button type="button" class="pill" data-set="${kind}" data-v="${i}" aria-pressed="${i === on}" data-label>${esc(name(x))}</button>`).join('')}</div>`;

export const init = () => ({ stage: 0, fn: 0 });
export const controls = () => '';
export function results(s, phase) {
  const st = STAGES[s.stage], fn = FNS[s.fn];
  const names = ['Strategy and GTM', 'Campaign delivery', 'Launch and content planning', 'Measurement and insight', 'Partners and budget'];
  const time = record('PL-time').value[phase];
  const scores = record('PL-segments').value;
  const rows = SEGS.map((n) => { const [a, b, c] = scores[n].split('/').map(Number); return { n, a, b, c, score: a * b / c }; }).sort((x, y) => y.score - x.score);
  const max = rows[0].score;
  return card('The player lifecycle loop', `${pick('stage', STAGES, s.stage, (x) => x.n)}
      <h4 data-label>${esc(st.n)}: ${esc(st.s)}</h4><div class="cols"><div><b>Metrics I can track</b>${list(st.k)}</div><div><b>Plays I can run</b>${list(st.plays)}</div><div><b>Who helps</b><p data-label>${esc(st.own)}</p><b>Question I would ask</b><p data-label>${esc(st.q)}</p></div></div>`)
    + card('The five functions of the role', `${pick('fn', FNS, s.fn, (x) => x.t)}<div class="cols"><div><b>What I can take on</b><p data-label>${esc(fn.own)}</p><p>${fn.kpi.map((k) => label(k)).join(', ')}</p></div><div><b>My day-one moves</b>${list(fn.day1)}</div><div><b>Go deeper</b><p><a href="#${fn.tab}" data-label>Open: ${esc(fn.tl)}</a></p></div></div>`)
    + `<div class="two">${card('Where I would put the time', tagged('PL-time', time.map((v, i) => `<div class="hbar"><span>${names[i]}</span><div class="t"><i style="width:${v * 2.5}%"></i></div><b>${v}%</b></div>`).join('')))}
    ${card('Audience segments to size up', tagged('PL-segments', `<div class="scroll"><table><tr><th>Segment</th><th>Size</th><th>Fit</th><th>Cost</th><th>Priority</th><th>Validate with</th></tr>${rows.map((r) => `<tr><td>${esc(r.n)}</td><td>${r.a}</td><td>${r.b}</td><td>${r.c}</td><td>${Math.round(r.score / max * 100)}</td><td>Research, panel, CRM</td></tr>`).join('')}</table></div>`), 'Priority is size times fit divided by cost to reach.')}</div>`;
}
export function set(s, key, value) { s[key] = Number(value); }
