import { record, esc } from '../lib/provenance.js';
import { card, slider, calc, outs, tagged, money, compact, pct } from '../lib/ui.js';
import { CHANNELS } from './content.js';
import { ribbon } from './hub.js';

export function init(phase) {
  const d = record('PL-mix').value, ch = record('PL-channels').value;
  return { phase, coppa: false, budget: d.budget, day: d.day, spent: d.spent_pct, ...Object.fromEntries(CHANNELS.map((c) => [c.id, ch[c.id][`${phase}_share`]])) };
}
export const format = (key, v) => (key === 'budget' ? money(v) : key === 'day' ? 'Day ' + v : key === 'spent' ? v + '%' : String(v));
export const controls = (s) => card('Mix planner', slider('budget', 'Monthly budget', 200000, 3000000, 50000, s.budget, money(s.budget), 'PL-mix')
  + CHANNELS.map((c) => slider(c.id, c.n, 0, 60, 1, s[c.id], String(s[c.id]), 'PL-channels', c.ex)).join('')
  + '<button type="button" class="pill" data-reset>Load suggested mix for this phase</button> <button type="button" class="pill" data-set="preset" data-v="prelaunch">Load prelaunch, owned traffic</button>'
  + tagged('PL-prelaunch', '<p><small>The prelaunch mix pays no fan sites. Monthly budget stays where you set it.</small></p>'), 'Channel CPIs and quality multipliers are placeholders.')
  + card('Budget pacing check', slider('day', 'Day of month', 1, 30, 1, s.day, 'Day ' + s.day, 'PL-mix') + slider('spent', 'Budget spent', 0, 100, 1, s.spent, s.spent + '%', 'PL-mix'));

export function results(s) {
  const id = calc('C-mix', 'Channel mix results', ['PL-channels', 'PL-mix', `PL-preset-${s.phase}`]);
  const ch = record('PL-channels').value, d = record('PL-mix').value, conv = record(`PL-preset-${s.phase}`).value.conv;
  const total = CHANNELS.reduce((a, c) => a + s[c.id], 0) || 1;
  const rows = CHANNELS.map((c) => {
    const share = s[c.id] / total, spend = s.budget * share;
    const cpi = ch[c.id].cpi * (Math.max(spend, 1000) / ch[c.id].reference_spend) ** d.curve_exponent;
    const installs = spend / cpi, payers = installs * conv * ch[c.id].quality;
    return { c, share, spend, cpi, installs, payers };
  });
  const sum = (k) => rows.reduce((a, r) => a + r[k], 0);
  const expected = s.day / d.days_in_month * 100, gap = s.spent - expected;
  const verdict = Math.abs(gap) <= d.on_pace_points ? 'On pace' : gap > 0 ? 'Overspending' : 'Underspending';
  return card('Spend share', tagged(id, rows.map((r) => `<div class="hbar"><span>${esc(r.c.n)}</span><div class="t"><i style="width:${Math.min(100, r.share * 167)}%;background:${r.c.c}"></i></div><b>${pct(r.share)}</b></div>`).join('')))
    + card('Channel results', ribbon('mmp') + ribbon('ads') + tagged(id, `<div class="scroll"><table><tr><th>Channel</th><th>Spend</th><th>Effective CPI</th><th>Installs</th><th>Payers</th><th>CAC</th></tr>${rows.map((r) => `<tr><td>${esc(r.c.n)}</td><td>${money(r.spend)}</td><td>${money(r.cpi)}</td><td>${compact(r.installs)}</td><td>${compact(r.payers)}</td><td>${r.payers ? money(r.spend / r.payers) : 'none'}</td></tr>`).join('')}</table></div>`)
      + outs([['Blended CPI', sum('installs') ? money(sum('spend') / sum('installs')) : 'none'], ['Blended CAC', sum('payers') ? money(sum('spend') / sum('payers')) : 'none'], ['Installs from this mix', compact(sum('installs'))], ['New payers', compact(sum('payers'))]], id))
    + card('Tactics and kids\' privacy', `<p><button type="button" class="pill" data-set="coppa" data-v="${s.coppa ? '' : '1'}" aria-pressed="${s.coppa}">COPPA-safe view</button></p>`
      + tagged('PL-coppa', CHANNELS.map((c) => `<h4>${esc(c.n)}</h4><ul>${record('PL-coppa').value[c.id].map(([t, risky]) => `<li class="${s.coppa && risky ? 'blocked' : ''}">${esc(t)}${risky ? ' <small>(relies on behavioral targeting)</small>' : ''}</li>`).join('')}</ul>`).join('')),
    'A first judgment for planning. Not legal advice. The budget math above does not change.')
    + card('Pacing result', `<p><b>${verdict}</b></p>` + outs([['Expected spent by now', expected.toFixed(0) + '%'], ['Gap in points', gap.toFixed(0)], ['Gap in dollars', money(Math.abs(gap) / 100 * s.budget)]], id));
}
export function set(s, key, value) {
  if (key === 'preset') Object.assign(s, record('PL-prelaunch').value.mix);
  else s[key] = key === 'coppa' ? Boolean(value) : Number(value);
}
