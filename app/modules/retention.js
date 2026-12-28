import { ribbon } from './hub.js';
import { record, badge } from '../lib/provenance.js';
import { card, slider, calc, outs, tagged, chart, compact, pct } from '../lib/ui.js';

const SL = [['d1', 'Day one', 0.05, 0.6], ['d7', 'Day seven', 0.01, 0.35], ['d30', 'Day thirty', 0.002, 0.2]];
export const init = (phase) => { const p = record(`PL-preset-${phase}`).value; return { d1: p.d1, d7: p.d7, d30: p.d30, phase }; };
export const format = (key, v) => pct(v, 1);
export const controls = (s) => card('Your retention inputs', SL.map(([k, n, a, b]) => slider(k, n, a, b, 0.001, s[k], pct(s[k], 1), `PL-preset-${s.phase}`)).join(''), 'Compared with public mobile benchmarks.');

const anchors = (q) => ({ d1: record('B-001').value[q] / 100, d7: record('B-002').value[q] / 100, d30: record('B-003').value[q] / 100 });

// Smooth line through the day one, seven and thirty anchors.
export function retentionAt(a, d) {
  const [x0, y0, x1, y1] = d <= 7 ? [1, a.d1, 7, a.d7] : [7, a.d7, 30, a.d30];
  return y0 * (y1 / y0) ** ((Math.log(d) - Math.log(x0)) / (Math.log(x1) - Math.log(x0)));
}
const curve = (a) => Array.from({ length: 30 }, (_, i) => retentionAt(a, i + 1));

// Weekly activity built from the synthetic cohorts: this week's daily installs plus returning players from earlier weeks.
export function activity(cohorts) {
  const a = (c) => ({ d1: c.d1_pct / 100, d7: c.d7_pct / 100, d30: c.d30_pct / 100 });
  const dau = cohorts.map((_, w) => Math.round(cohorts.slice(0, w + 1).reduce((sum, c, i) => sum + (i === w ? c.installs / 7 : c.installs * retentionAt(a(c), Math.min(30, 7 * (w - i)))), 0)));
  const mau = cohorts.map((_, w) => Math.round(cohorts.slice(0, w + 1).reduce((sum, c, i) => sum + (w - i < 4 ? c.installs : c.installs * a(c).d30), 0)));
  return { dau, mau, drops: cohorts.flatMap((c, i) => (c.set_week ? [i] : [])) };
}

function heat(cohorts) {
  const cell = (v) => `<td style="background:rgba(47,120,224,${Math.min(0.55, v / 50)})">${v.toFixed(1)}%</td>`;
  return `<div class="scroll"><table><tr><th>Cohort</th><th data-label>D1</th><th data-label>D7</th><th data-label>D30</th></tr>${cohorts.map((c) => `<tr><th>Wk ${c.week}${c.set_week ? ' (set week)' : ''}</th>${cell(c.d1_pct)}${cell(c.d7_pct)}${cell(c.d30_pct)}</tr>`).join('')}</table></div>`;
}

function yearTwo() {
  const change = record('B-110').value.year2_vs_year1;
  const id = calc('C-decay', 'Year two stress case', ['B-110', 'B-018'], 'net');
  const data = Array.from({ length: 24 }, (_, i) => (i < 12 ? 100 : 100 * (1 + change)));
  return card('Year two stress case', chart({ id, aria: 'Net revenue index over two years', fmt: (v) => String(Math.round(v)), labels: data.map((_, i) => 'M' + (i + 1)), series: [{ name: 'Net revenue index', color: '#d32749', data }] })
    + `<p>Planning change in year two: <span data-prov="assumed">${pct(change)} ${badge('B-110')}</span> Observed in one comparable: <span data-prov="researched">${record('B-018').value.change_pct}% ${badge('B-018')}</span></p>`, 'Year one is set to an index level so the drop is easy to see. A stress case, not a forecast.');
}

export function results(s) {
  const id = calc('C-retcurve', 'Retention curves', [`PL-preset-${s.phase}`, 'B-001', 'B-002', 'B-003']);
  const cohorts = record('SYN-cohorts').rows;
  const { dau, mau, drops } = activity(cohorts);
  const last = dau.length - 1;
  return ribbon('analytics') + card('Retention curve, first month', chart({ id, aria: 'Retention curve', fmt: (v) => pct(v), labels: Array.from({ length: 30 }, (_, i) => 'D' + (i + 1)),
    series: [{ name: 'Your curve', color: '#0b2e8f', data: curve(s) }, { name: 'Benchmark P50', color: '#6f7f92', data: curve(anchors('p50')), dash: true }, { name: 'Benchmark P75', color: '#e39a00', data: curve(anchors('p75')), dash: true }] })
    + `<p>Benchmark sources: ${badge('B-001')} ${badge('B-002')} ${badge('B-003')}</p>`)
    + card('DAU and MAU over twelve weeks', chart({ id: 'SYN-cohorts', aria: 'DAU and MAU', fmt: compact, bands: drops, labels: dau.map((_, i) => 'W' + (i + 1)),
      series: [{ name: 'MAU', color: '#2f78e0', data: mau }, { name: 'DAU', color: '#0b2e8f', data: dau }] })
      + outs([['Latest DAU', compact(dau[last])], ['Latest MAU', compact(mau[last])], ['DAU/MAU', pct(dau[last] / mau[last])]], 'SYN-cohorts'), 'Built from made-up cohorts. Yellow bands mark set weeks.')
    + card('Weekly cohort retention heatmap', tagged('SYN-cohorts', heat(cohorts)))
    + card('How I would test set-week lift', `<ol><li>Pick the metric before the set date, such as returning players or event entry.</li><li>Set the baseline from the ordinary weeks just before it, leaving out holidays and other campaigns.</li><li>Where you can, hold back a comparable region or random group from the campaign.</li><li>Compare the set week with both the baseline and the held-back group.</li><li>Check again later to see if the lift stayed or only moved play earlier.</li></ol>`, 'A lift claim needs something to compare against.')
    + yearTwo();
}
export function set(s, key, value) { s[key] = Number(value); }
