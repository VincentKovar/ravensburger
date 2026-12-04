// Lorcana Pulse: set timeline, card prices from the local collector, and community signals.
// Card images are linked, never copied or embedded.
import { record, badge, esc } from '../lib/provenance.js';
import { card, tagged, chart, calc, val, money, pct } from '../lib/ui.js';
import { ribbon } from './hub.js';

const optional = (id) => { try { return record(id); } catch { return null; } };
const sets = () => Array.from({ length: 30 }, (_, i) => optional(`SET-${i}`)).filter(Boolean);
const link = (url, text) => (/^https:\/\//.test(url || '') ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${text}</a>` : '');
export const init = () => ({});
export const controls = () => '';

// Share of voice: one name's mentions divided by all mentions in the comparison set.
export function shareOfVoice(counts) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  return Object.fromEntries(Object.entries(counts).map(([k, v]) => [k, total ? v / total : 0]));
}

function timeline() {
  return card('Set timeline', `<div class="scroll"><table><tr><th>Set</th><th>Early release</th><th>Wide release</th><th>Notes</th></tr>${sets().map((r) => `<tr data-prov="${r.status}"><th>${r.set}: ${esc(r.name)} ${badge(r.id)}</th><td>${esc(r.prerelease || 'TBA')}</td><td>${esc(r.wide || 'TBA')}</td><td>${r.conflict || r.verify_before_publish ? '<span class="verify">conflict</span> ' : ''}${esc(r.conflict || r.notes || '')}</td></tr>`).join('')}</table></div>`);
}

function prices() {
  const r = optional('LIVE-lorcast');
  if (!r) return card('Card prices', '<p class="demo">No price snapshot on this computer yet. Run the Lorcast collector, then reload. Everything else works without it.</p>', 'Prices come from the Lorcast public data service.');
  const { sets: list, history } = r.live;
  const rows = list.map((s) => `<tr><th>${esc(s.code)}: ${esc(s.name)}</th><td>${s.cards}</td><td>${s.median_usd === null ? 'no price' : money(s.median_usd)}</td><td>${s.top.map((c) => `${esc(c.name)}${c.version ? `, ${esc(c.version)}` : ''} ${money(c.usd)} ${link(c.image, 'view image')}`).join('<br>')}</td></tr>`).join('');
  const newest = list[list.length - 1];
  const days = history.filter((h) => h.code === newest?.code && h.median_usd !== null);
  const trend = days.length > 1
    ? chart({ id: r.id, aria: 'Median card price by day', fmt: money, labels: days.map((h) => h.date.slice(5)), series: [{ name: 'Median market price, newest set', color: '#2f78e0', data: days.map((h) => h.median_usd) }] })
    : '<p>A price trend appears after snapshots on two or more days.</p>';
  return card('Card prices', tagged(r.id, `<p>Fetched ${esc(r.as_of)}. Market prices in US dollars for the normal version, not revenue. Cards sold only as foils, often the most expensive ones, are left out.</p><div class="scroll"><table><tr><th>Set</th><th>Cards</th><th>Median price</th><th>Highest priced</th></tr>${rows}</table></div>`) + trend);
}

function community() {
  const sample = record('SYN-signals').value;
  const names = Object.keys(sample);
  const weeks = sample[names[0]].length;
  calc('C-sov', 'Share of voice, example series', ['SYN-signals']);
  const shares = Array.from({ length: weeks }, (_, w) => shareOfVoice(Object.fromEntries(names.map((n) => [n, sample[n][w]]))));
  const latest = shares[weeks - 1];
  const live = [['LIVE-youtube', 'YouTube videos found, past week (approximate)'], ['LIVE-twitch', 'Twitch viewers at fetch time']].map(([id, what]) => {
    const r = optional(id);
    if (!r) return '';
    const sov = shareOfVoice(r.live.counts);
    return `<h4>${what}</h4>${tagged(id, `<table><tr><th>Name</th><th>Count</th><th>Share of voice</th></tr>${Object.entries(r.live.counts).map(([n, v]) => `<tr><th>${esc(n)}</th><td>${v}</td><td>${pct(sov[n])}</td></tr>`).join('')}</table>`)}`;
  }).join('');
  return card('Community signals and share of voice', `${ribbon('reddit')} ${ribbon('youtube')} ${ribbon('twitch')}${live}
    <h4>Example series</h4><p>Lorcana share in the latest example week: ${val(pct(latest['Disney Lorcana']), 'C-sov')}</p>`
    + chart({ id: 'SYN-signals', aria: 'Share of voice by week', fmt: (v) => pct(v), labels: shares.map((_, i) => 'W' + (i + 1)), series: names.map((n, i) => ({ name: n, color: ['#0b2e8f', '#d32749', '#139a6a', '#e39a00'][i], data: shares.map((x) => x[n]) })) }),
  'The example series is made up. The formula is in docs/formulas.md.');
}

const credit = () => `<p class="sub">Card data and prices come from ${link('https://lorcast.com', 'Lorcast')}. This free project uses trademarks and copyrights associated with Disney Lorcana TCG under ${link('https://cdn.ravensburger.com/lorcana/community-code-en', 'Ravensburger\'s Community Code Policy')}. It is not published, endorsed or approved by Disney or Ravensburger.</p>`;

export const results = () => prices() + timeline() + community() + credit();
export function set() {}
