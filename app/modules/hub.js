// Connector Hub and the connection dialog. No field here ever accepts a password or key.
import { TAGS, record, badge, esc } from '../lib/provenance.js';
import { card } from '../lib/ui.js';

export const STATUS = {
  live_public: { name: 'Live public', mark: '●' },
  pending_auth: { name: 'Needs your account', mark: '○' },
  paid_pending: { name: 'Paid', mark: '$' },
  proprietary_pending: { name: 'Company data', mark: '🔒' },
  experimental: { name: 'Experimental', mark: '⚗' },
};
let connectors = [], live = new Map(), demo = true;
export function setup(list, statusRows, config) {
  connectors = list;
  live = new Map((statusRows || []).map((r) => [r.id, r]));
  demo = config?.demo_mode !== false;
}
const find = (id) => connectors.find((c) => c.id === id);
const connected = (id) => live.get(id)?.connected === true;

const chip = (c) => `<span class="con-chip con-${c.status}"><i aria-hidden="true">${STATUS[c.status].mark}</i> ${STATUS[c.status].name}</span>`;
const tag = (status) => `<span class="badge tag-${status}"><i aria-hidden="true"></i>${TAGS[status].short}</span>`;
// Connector wording that contains a number carries that connector's badge.
const text = (c, value) => (/\d/.test(value) ? `<span data-prov="${record(`CON-${c.id}`).status}">${esc(value)} ${badge(`CON-${c.id}`)}</span>` : `<span data-label>${esc(value)}</span>`);
const feeds = (c) => c.feeds_dashboard.map((f) => f.replace(/[._]/g, ' ')).join(', ');
const action = (c) => (c.status === 'live_public' ? 'Details' : c.status === 'proprietary_pending' ? 'Explain access' : 'Connect');
const isPending = (c) => c.status !== 'live_public' && !connected(c.id);

export function ribbon(id) {
  const c = find(id);
  if (!c || !isPending(c)) return '';
  return `<button type="button" class="ribbon" data-connect="${c.id}">Pending connection: <span data-label>${esc(c.name)}</span></button>`;
}
export const pending = () => connectors.filter(isPending);

export function dialogHtml(id, tried = false) {
  const c = find(id);
  const modal = c.modal || {};
  const docs = /^https:\/\//.test(c.docs_url || '') ? `<a href="${esc(c.docs_url)}" target="_blank" rel="noopener noreferrer">Open the provider's page</a>` : 'No public page recorded.';
  const company = c.status === 'proprietary_pending';
  const env = c.env_vars ? `<p>Put these lines in the <span data-label>.env</span> file on the server, with your own values after the equals sign:</p><pre data-label>${c.env_vars.map((v) => `${esc(v)}=••••••`).join('\n')}</pre>` : '';
  const path = company
    ? `<p><b>A candidate cannot connect this without employer approval.</b></p><p>Day-one path: ask for written approval, sign in with company single sign-on, then have any token stored on the server only.</p>${env}`
    : env || '<p>No server key name is defined for this one yet. Sign in on the provider\'s own page.</p>';
  let primary = '';
  if (c.status !== 'live_public') {
    const label = modal.primary_action || 'How to connect';
    if (!tried) primary = `<button type="button" class="pill primary" data-try="${c.id}">${esc(label)}</button>`;
    else if (demo) primary = '<p class="demo" role="status"><b>Not connected in demo mode.</b> The sample data stays on screen.</p>';
    else primary = `<div role="status">${path}<p>${docs}</p></div>`;
  }
  return `<h3 data-label>${esc(modal.title || c.name)}</h3><p>${chip(c)}</p>${modal.body ? `<p>${text(c, modal.body)}</p>` : ''}
    <h4>What this unlocks</h4><p>${text(c, c.provides)}</p><p>Feeds: <span data-label>${esc(feeds(c))}</span></p>
    <h4>What you see meanwhile</h4><p>${tag(c.fallback_status)} ${text(c, c.fallback_when_not_connected)}</p>
    <h4>Access</h4><p>Sign-in method: ${text(c, c.auth_method)}</p><p>Cost: ${text(c, c.cost)}</p><p>Terms: ${text(c, c.rate_limits_or_terms)}</p><p>${docs}</p>
    ${company ? '<p><b>A candidate cannot connect this without employer approval.</b> Day one: written approval, company single sign-on, token kept on the server.</p>' : ''}
    ${primary}${c.status !== 'live_public' ? '<form method="dialog"><button class="pill">Keep using sample data</button></form>' : ''}
    <p class="sub">This dashboard never sees your password. Keys stay on the server.</p>`;
}

export const init = () => ({ only: 'all' });
export const controls = () => '';
export function results(s) {
  const counts = Object.entries(STATUS).map(([key, v]) => `<button type="button" class="pill" data-set="only" data-v="${key}" aria-pressed="${s.only === key}">${v.name}: <span data-label>${connectors.filter((c) => c.status === key).length}</span></button>`).join('');
  const groups = Object.keys(STATUS).filter((k) => s.only === 'all' || s.only === k).map((key) => `<h3>${STATUS[key].name}</h3><div class="two">${connectors.filter((c) => c.status === key).map((c) => `<article class="card con con-${key}">
      <h4 data-label>${esc(c.name)}</h4><p>${chip(c)} ${connected(c.id) ? 'Connected' : key === 'live_public' ? 'Available, not fetched yet' : 'Not connected'}</p>
      <details><summary>What would real data change</summary><p>Today: ${tag(c.fallback_status)} ${text(c, c.fallback_when_not_connected)}</p><p>With a connection: ${text(c, c.provides)}</p></details>
      <button type="button" class="pill" data-connect="${c.id}">${action(c)}</button></article>`).join('')}</div>`).join('');
  return card('Connector Hub', `<p>${demo ? 'Demo mode is on. Nothing connects and the app calls no outside services.' : 'Demo mode is off.'}</p><div class="row"><button type="button" class="pill" data-set="only" data-v="all" aria-pressed="${s.only === 'all'}">All: <span data-label>${connectors.length}</span></button>${counts}</div>`) + groups;
}
export function set(s, key, value) { s[key] = value; }
