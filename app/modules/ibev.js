import { ribbon } from './hub.js';
import { record, badge, esc } from '../lib/provenance.js';
import { card, slider, calc, val, outs, tagged, chart, money, compact, pct } from '../lib/ui.js';
import { ibev, ladder, breakEvenCpi } from '../lib/model.js';
import { feePanel, setShare, blendedMargin, fees, FEE_NAMES } from '../lib/fees.js';

const SL = [['cost', 'Campaign cost', 1000, 250000, 1000, money], ['aov', 'Average order value', 3, 60, 1, (v) => '$' + v],
  ['opp', 'Orders per payer in the window', 1, 5, 0.1, (v) => v.toFixed(1)], ['conv', 'Install to payer rate', 0.01, 0.08, 0.001, (v) => pct(v, 1)],
  ['sales', 'Attributed sales so far', 0, 100000, 500, money], ['total', 'Expected total attributable sales', 1000, 150000, 500, money],
  ['cm', 'Custom contribution margin', 0.1, 0.95, 0.01, pct]];

export const init = () => ({ ...record('PL-ibev').value, basis: 'rev', rows: record('PL-ladder').value.map((r) => [...r]), note: '' });
export const format = (key, v) => SL.find((x) => x[0] === key)[5](v);
const margin = (s) => (s.basis === 'rev' ? 1 : s.basis === 'net' ? blendedMargin() : s.cm);

// Reads "cost,sales" lines. A header line and blank lines are skipped.
export function parseRounds(text) {
  return text.split(/\r?\n/).map((line) => line.split(',').map((x) => x.trim()))
    .filter((c) => c.length >= 2 && c[0] !== '' && c[1] !== '').map((c) => c.slice(-2).map(Number))
    .filter((c) => c.every((n) => Number.isFinite(n) && n >= 0));
}

export function controls(s) {
  const pills = [['rev', 'Gross sales'], ['net', 'Net of fee mix'], ['cm', 'Custom margin']].map(([id, t]) => `<button type="button" class="pill" data-set="basis" data-v="${id}" aria-pressed="${s.basis === id}">${t}</button>`).join('');
  const rounds = s.rows.map((r, i) => `<tr><th>Round ${i + 1}</th>${[0, 1].map((k) => `<td><input type="number" min="0" step="500" value="${r[k]}" data-key="row-${i}-${k}" aria-label="Round ${i + 1} ${k ? 'sales' : 'cost'}"></td>`).join('')}</tr>`).join('');
  return card('Campaign inputs', `<div class="row">${pills}</div>` + SL.filter((x) => x[0] !== 'cm' || s.basis === 'cm').map(([k, n, a, b, step, f]) => slider(k, n, a, b, step, s[k], f(s[k]), 'PL-ibev')).join(''), 'Choose how strictly you count a dollar of sales.')
    + card('Fee mix', feePanel(), 'Used when you pick net of fee mix.')
    + card('Ladder rounds', tagged('PL-ladder', `<table><tr><th></th><th>Cost</th><th>Attributed sales</th></tr>${rounds}</table>`)
      + `<div class="row"><button type="button" class="pill" data-set="add" data-v="1">Add a round</button><button type="button" class="pill" data-set="remove" data-v="1">Remove last round</button></div>
      <p><label>Import rounds from CSV (columns: cost, sales) <input type="file" accept=".csv,text/csv" data-csv></label></p><p role="status">${esc(s.note)}</p>
      <p data-prov="assumed"><label>Next round cost <input type="number" min="0" step="500" value="${s.next}" data-key="next"></label> ${badge('PL-ibev')}</p>`);
}

export function results(s) {
  const inputs = ['PL-ibev', 'PL-ladder', 'B-105', 'PL-rules'];
  const id = calc('C-ibev', 'IBEV sales results', inputs, 'gross');
  const netId = calc('C-ibev-net', 'IBEV profit or loss', inputs, 'net');
  const f = margin(s);
  const need = ibev(s.cost, f), orders = need / s.aov, payers = orders / s.opp, installs = payers / s.conv;
  const progress = s.sales / need, net = s.sales * f - s.cost;
  const verdict = progress >= 1 ? 'Break-even reached' : progress >= record('PL-rules').value.ibev_close_share ? 'Close' : 'Below break-even';
  const { weeks, weekly_decay: decay } = record('PL-ibev').value;
  const w = Array.from({ length: weeks }, (_, k) => decay ** k);
  const all = w.reduce((a, b) => a + b, 0);
  let c = 0;
  const cum = w.map((x) => (c += s.total * x / all));
  const cross = cum.findIndex((v) => v >= need - 1e-9);
  const rows = ladder(s.rows, f);
  const end = rows.length ? rows[rows.length - 1].cum : 0;
  const next = ibev(s.next, f) + Math.max(0, -end) / f;
  const scenarios = Object.entries(FEE_NAMES).map(([k, name]) => {
    const m = 1 - fees()[k], n = ibev(s.cost, m);
    return `<tr><th data-label>${esc(name)}</th><td>${pct(m)}</td><td>${money(n)}</td><td>${money(breakEvenCpi(s.conv, s.opp, s.aov, m))}</td><td>${(1 / m).toFixed(2)}x</td><td>${money(s.sales * m - s.cost)}</td></tr>`;
  }).join('');
  return ribbon('mmp') + card('What break-even requires', `<p>IBEV is campaign cost divided by margin. Margin in use: ${val(pct(f, 1), s.basis === 'net' ? 'B-105' : 'PL-ibev')}</p>`
    + outs([['IBEV (sales needed)', money(need)], ['Orders needed', compact(orders)], ['Paying players', compact(payers)], ['Installs needed', compact(installs)], ['Break-even CPI', money(breakEvenCpi(s.conv, s.opp, s.aov, f))], ['Break-even ROAS', (1 / f).toFixed(2) + 'x']], id))
    + card('Progress to break-even', `<p><b>${verdict}</b></p>` + outs([['Share of IBEV', pct(progress)], ['Sales so far', money(s.sales)], ['Still to sell', money(Math.max(0, need - s.sales))]], id) + outs([[net >= 0 ? 'Profit so far' : 'Loss so far', money(Math.abs(net))]], netId))
    + card('When does the campaign cross the line?', chart({ id, aria: 'Cumulative sales against IBEV', fmt: money, labels: cum.map((_, i) => 'Wk ' + (i + 1)), max: Math.max(s.total, need) * 1.1,
      series: [{ name: 'Forecast cumulative gross sales', color: '#139a6a', data: cum }, { name: 'IBEV', color: '#d32749', data: cum.map(() => need), dash: true }] })
      + `<p>${cross >= 0 ? `Forecast break-even in week ${val(String(cross + 1), id)}` : `No break-even in the window. Short by ${val(money(need - s.total), id)}`}</p>`, 'A forecast, front-loaded the way many campaigns behave.')
    + card('Same campaign under each fee', tagged(id, `<div class="scroll"><table><tr><th>Store route</th><th>Margin</th><th>IBEV</th><th>Break-even CPI</th><th>Break-even ROAS</th><th>Net so far</th></tr>${scenarios}</table></div>`))
    + card('The iteration ladder', tagged(id, `<div class="scroll"><table><tr><th>Round</th><th>IBEV</th><th>Target with deficit</th><th>Coverage</th><th>Net</th><th>Cumulative net</th></tr>${rows.map((r, i) => `<tr><th>Round ${i + 1}</th><td>${money(r.ibev)}</td><td>${money(r.target)}</td><td>${pct(r.coverage)}</td><td>${money(r.net)}</td><td>${money(r.cum)}</td></tr>`).join('')}</table></div>`)
      + `<p>The next round must sell ${val(money(next), id)} to break even and clear any deficit.</p>`);
}
export function set(s, key, value) {
  if (key === 'basis') { s.basis = value; return; }
  if (key === 'add') { s.rows.push([s.next, 0]); return; }
  if (key === 'remove') { s.rows.pop(); return; }
  if (key === 'csv') {
    const rows = parseRounds(value);
    if (rows.length) { s.rows = rows; s.note = 'Rounds imported. They are your figures, still shown as planning values.'; } else s.note = 'No rounds found. Each line needs a cost and a sales figure with no commas or currency signs inside.';
    return;
  }
  if (key.startsWith('fee:')) { setShare(key, value); return; }
  const row = key.match(/^row-(\d+)-(\d)$/);
  if (row) s.rows[Number(row[1])][Number(row[2])] = Number(value) || 0;
  else s[key] = Number(value) || 0;
}
