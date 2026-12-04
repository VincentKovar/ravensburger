import { ribbon } from './hub.js';
import { record, badge, toRows } from '../lib/provenance.js';
import { card, slider, calc, val, outs, chart, money, compact, pct } from '../lib/ui.js';
import { forecast } from '../lib/model.js';
import { shares, blendedMargin } from '../lib/fees.js';

const SL = [['spend', 'Monthly spend', 100000, 3000000, 50000, money], ['cpi', 'Paid CPI', 0.8, 6, 0.1, (v) => '$' + v.toFixed(2)],
  ['organic', 'Organic lift', 0, 1.5, 0.05, (v) => '+' + pct(v)], ['conv', 'Install to payer', 0.01, 0.08, 0.001, (v) => pct(v, 1)],
  ['arppu', 'ARPPU per month', 4, 80, 0.01, (v) => '$' + v.toFixed(2)], ['payRet', 'Payer monthly retention', 0.5, 0.95, 0.01, pct],
  ['d30', 'Day thirty retention (drives MAU)', 0.002, 0.2, 0.001, (v) => pct(v, 1)],
  ['year2', 'Year two revenue against year one', -0.9, 0.5, 0.01, pct], ['year2_spend', 'Year two spend against year one', 0, 1.5, 0.05, pct]];
const PRESETS = [['base', 'Base: GameAnalytics P75'], ['ceiling', 'Ceiling: TCG Pocket shape'], ['cautionary', 'Cautionary: Marvel Snap shape'], ['phase', 'Phase preset']];

function load(preset, phase) {
  if (preset !== 'phase') return { ...record(`PL-sim-${preset}`).value, preset, phase, source: `PL-sim-${preset}` };
  return { ...record(`PL-preset-${phase}`).value, year2: record('B-110').value.year2_vs_year1, year2_spend: 1, preset, phase, source: `PL-preset-${phase}` };
}
export const init = (phase) => load('phase', phase);
export const format = (key, v) => SL.find((x) => x[0] === key)[5](v);
export const controls = (s) => card('Presets', `<div class="row">${PRESETS.map(([id, t]) => `<button type="button" class="pill" data-set="preset" data-v="${id}" aria-pressed="${s.preset === id}" data-label>${t}</button>`).join('')}</div>
    <p>All presets are planning assumptions. Open the badge to see how each was built: ${badge(s.source)}</p>`)
  + card('Scenario inputs', SL.map(([k, n, a, b, step, f]) => slider(k, n, a, b, step, s[k], f(s[k]), s.source)).join(''));

const inputIds = (s) => [s.source, 'B-105', 'B-110', 'PL-rules'];

export function results(s) {
  const gross = calc('C-sim-gross', 'Simulator gross results', inputIds(s), 'gross');
  const net = calc('C-sim-net', 'Simulator net results', inputIds(s), 'net');
  const id = calc('C-sim', 'Simulator counts and ratios', inputIds(s));
  const margin = blendedMargin();
  const f = forecast(s, margin), m = f.first;
  const ratio = m.ltv / m.cac;
  const target = record('B-102').value.target;
  const verdict = ratio >= target ? 'Healthy: LTV meets the target multiple of CAC.' : ratio >= record('PL-rules').value.ltv_cac_workable ? 'Workable but thin. Look at CPI, conversion and payer retention.' : 'Unsustainable at this spend. Fix efficiency before scaling.';
  const months = (v) => (v ? v + ' mo' : 'over two years');
  // The simple model counts payers and active users separately, so say so when they stop making sense together.
  const broken = m.payPct[11] > 1;
  const labels = f.mau.map((_, i) => 'M' + (i + 1));
  return ribbon('mmp') + ribbon('analytics')
    + card('Results', (broken ? '<p class="demo"><b>Check this scenario.</b> Modeled payers outnumber monthly active users, so MAU and ARPU are not usable here. The retention input is far below what the payer inputs imply.</p>' : '')
      + outs([['Installs per month, year one', compact(m.total)], ['LTV:CAC', ratio.toFixed(1) + 'x'], ['Payback', months(m.pb)], ['IBEV reached', months(m.ibevMo)], ['MAU, month 12', broken ? 'not usable' : compact(m.mau[11])], ['Payers share of MAU', broken ? 'not usable' : pct(m.payPct[11], 1)]], id)
      + outs([['Blended CPI', money(m.cpiBlend)], ['CAC per payer', money(m.cac)], ['ARPU, month 12', broken ? 'not usable' : money(m.arpu[11])], ['ROAS, one year', m.roas.toFixed(2) + 'x']], gross)
      + outs([['LTV, one year', money(m.ltv)], ['Revenue, year one', money(f.year1)], ['Revenue, year two', money(f.year2)]], net)
      + `<p class="note">${verdict} Target LTV:CAC: ${val(target + 'x', 'B-102')}</p>`)
    + card('Cumulative net revenue vs spend, two years', chart({ id: net, aria: 'Revenue against spend', fmt: money, labels,
      series: [{ name: 'Cumulative net revenue', color: '#139a6a', data: f.cumNet }, { name: 'Cumulative spend', color: '#d32749', data: f.cumSpend, dash: true }] }),
    `Net of the fee mix set on the IBEV tab. Share kept: ${val(pct(margin, 1), 'B-105')}. Year two is held flat at year one's average, then changed by your year two input.`)
    + (broken ? '' : card('MAU by month (year two is an assumption)', chart({ id, aria: 'MAU by month. Year two is an assumption, not a player forecast', fmt: compact, labels, series: [{ name: 'MAU', color: '#2f78e0', data: f.mau }] })
      + `<p class="demo"><b>Read year two with care.</b> From month thirteen, active players are held flat at the year one average, then changed by your year two revenue input: <span data-prov="${record(s.source).status}">${pct(s.year2)} ${badge(s.source)}</span>. The step at month thirteen comes from that modeling choice. It is not researched player data.</p>`))
    + card('Export', '<button type="button" class="pill" data-export="json">Export scenario (JSON)</button>', 'For the launch plan. Every row carries its tag and source.');
}

export function exportText(s) {
  results(s);
  const margin = blendedMargin(), f = forecast(s, margin);
  const inputs = Object.fromEntries(SL.map(([k]) => [k, s[k]]));
  return JSON.stringify({ forecast: true, as_of: record(s.source).as_of, preset: s.preset, tag: record('C-sim').status, inputs, fee_mix_shares: { ...shares }, margin,
    results_net_usd: { year1: f.year1, year2: f.year2, ltv_one_year: f.first.ltv }, monthly_net_usd: f.net, sources: toRows(inputIds(s)) }, null, 2);
}

export function set(s, key, value) {
  if (key === 'preset') Object.assign(s, load(value, s.phase));
  else s[key] = Number(value);
}
