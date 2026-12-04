import { ribbon } from './hub.js';
import { record, badge, esc } from '../lib/provenance.js';
import { card, slider, calc, val, outs, tagged, money, compact, pct } from '../lib/ui.js';

const SL = [['cpm', 'CPM (cost per thousand impressions)', 3, 25, 0.5, (v) => '$' + v.toFixed(1), 'Auction price for attention.'],
  ['ctr', 'Click-through rate', 0.003, 0.03, 0.0005, (v) => pct(v, 2), 'Ad creative and targeting.'],
  ['cvr', 'Store conversion (click to install)', 0.1, 0.5, 0.01, (v) => pct(v), 'Store page and promise match.'],
  ['acct', 'Account created', 0.5, 0.98, 0.01, (v) => pct(v), 'Sign-up friction.'],
  ['tut', 'Tutorial completed', 0.3, 0.9, 0.01, (v) => pct(v), 'First-session design.'],
  ['d1', 'Came back the next day (of completers)', 0.3, 0.9, 0.01, (v) => pct(v), 'Reason to come back.'],
  ['pay', 'Paid (of returners)', 0.02, 0.2, 0.005, (v) => pct(v, 1), 'Offer and fit.']];

// Researched CPI figures by region. Nothing is blended or filled in.
export const REGIONS = {
  global: ['Global', [['B-010', 'usd', 'Mobile games, blended'], ['B-012', 'usd', 'Strategy games']]],
  na: ['North America', [['B-011', 'usd', 'Games, blended'], ['B-013', 'north_america_usd', 'Midcore games']]],
  latam: ['Latin America', [['B-013', 'latam_usd', 'Midcore games']]],
  casual: ['Casual games by phone type', [['B-014', 'ios_usd', 'iOS'], ['B-014', 'android_usd', 'Android']]],
};

function regionCard(s, cpi) {
  const [name, rows] = REGIONS[s.region];
  const values = rows.map(([id, key]) => record(id).value[key]);
  const where = cpi < Math.min(...values) ? 'below' : cpi > Math.max(...values) ? 'above' : 'inside';
  return card('Region CPI', `<div class="row">${Object.entries(REGIONS).map(([k, [n]]) => `<button type="button" class="pill" data-set="region" data-v="${k}" aria-pressed="${s.region === k}">${n}</button>`).join('')}</div>
    <table>${rows.map(([id, key, what]) => `<tr><th>${what}</th><td data-prov="${record(id).status}">${money(record(id).value[key])} ${badge(id)}</td></tr>`).join('')}</table>
    <p>Your funnel CPI is ${where} the ${values.length > 1 ? 'researched range' : 'single researched figure'} for ${esc(name)}.</p>`, 'Public ad network figures. Different studies, so compare with care.');
}

function prereg() {
  const r = record('SYN-prereg').value;
  const signups = r.visitors * r.signup, confirmed = signups * r.confirmed, installs = confirmed * r.install, played = installs * r.first_match;
  return ribbon('crm') + card('Pre-registration funnel', tagged('SYN-prereg', `<table>${[['Sign-up page visitors', r.visitors], ['Signed up', signups], ['Confirmed', confirmed], ['Installed at launch', installs], ['Played a first match', played]].map(([n, v]) => `<tr><th>${n}</th><td>${compact(v)}</td></tr>`).join('')}</table>`), 'Example only, for the DisneyLorcana.com/digital sign-up.');
}

const privacy = () => card('Tracking and privacy', `<p>Share of prompted iOS users who allow tracking: <span data-prov="${record('B-017').status}">${record('B-017').value.pct}% ${badge('B-017')}</span></p>
  <p>Plan measurement that still works when most people say no.</p>
  <p data-prov="${record('F-040').status}">${esc(record('F-040').fact)} ${badge('F-040')}</p>
  <p>The audience includes families and may include children under thirteen. Do not build retargeting that relies on their behavior. This is a planning note, not legal advice.</p>`);

export const init = () => ({ ...record('PL-funnel').value, region: 'na' });
export const format = (key, v) => SL.find((x) => x[0] === key)[5](v);
export const controls = (s) => card('Funnel levers', SL.map(([k, n, a, b, step, f, hint]) => slider(k, n, a, b, step, s[k], f(s[k]), 'PL-funnel', hint)).join(''));
export function results(s) {
  const cpi = s.cpm / 1000 / (s.ctr * s.cvr);
  const id = calc('C-funnel', 'Funnel results', ['PL-funnel']);
  const imp = s.impressions;
  const clicks = imp * s.ctr, inst = clicks * s.cvr, acct = inst * s.acct, tut = acct * s.tut, back = tut * s.d1, pay = back * s.pay;
  const steps = [['Impressions', imp], ['Clicks', clicks], ['Installs', inst], ['Accounts', acct], ['Tutorial done', tut], ['Back next day', back], ['Paying players', pay]];
  const spend = imp / 1000 * s.cpm;
  const bars = steps.map(([n, v], i) => `<div class="hbar"><span>${n}</span><div class="t"><i style="width:${Math.max(6, Math.log10(v + 1) / Math.log10(imp) * 100)}%"></i></div><b>${compact(v)}</b><small>${i ? pct(v / steps[i - 1][1]) + ' of prior' : 'start'}</small></div>`).join('');
  return card('Paid acquisition funnel', `${ribbon('mmp')}<p>Starting from ${val(compact(imp), 'PL-funnel')} impressions. Bars use a log scale.</p>${tagged(id, bars)}
    ${outs([['Spend', money(spend)], ['CPI', money(spend / inst)], ['Next-day retention', pct(back / inst)], ['Install to payer', pct(pay / inst, 1)], ['CAC (per payer)', money(spend / pay)]], id)}`)
    + regionCard(s, cpi) + prereg() + privacy();
}
export function set(s, key, value) { s[key] = key === 'region' ? value : Number(value); }
