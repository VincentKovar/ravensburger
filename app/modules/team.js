import { ribbon } from './hub.js';
import { esc } from '../lib/provenance.js';
import { card } from '../lib/ui.js';
import { TEAMS, READY, PLAN } from './content.js';

const check = (key, done, title, sub) => `<label class="check"><input type="checkbox" data-key="${key}" ${done ? 'checked' : ''}><span data-label>${esc(title)}<small>${esc(sub || '')}</small></span></label>`;
const list = (a) => `<ul>${a.map((x) => `<li data-label>${esc(x)}</li>`).join('')}</ul>`;

export const team = {
  init: () => ({ team: 0, done: {} }),
  controls: () => '',
  results(s) {
    const t = TEAMS[s.team];
    const count = READY.filter((_, i) => s.done[i]).length;
    return ribbon('slack-jira-asana') + card('Your partner network', `<div class="row">${TEAMS.map((x, i) => `<button type="button" class="pill" data-set="team" data-v="${i}" aria-pressed="${i === s.team}">${esc(x.n)}</button>`).join('')}</div>
        <h4 data-label>${esc(t.n)}</h4><p data-label>Rhythm: ${esc(t.c)}</p><div class="cols"><div><b>What you need from them</b>${list(t.g)}</div><div><b>What they need from you</b>${list(t.y)}</div><div><b>Influence tip</b><p data-label>${esc(t.tip)}</p></div></div>`)
      + card('Launch readiness gates', `<p data-label>${count} of ${READY.length} confirmed by you</p>` + READY.map(([a, b], i) => check(i, s.done[i], a, b)).join(''), 'The go or no-go call comes from this list.');
  },
  set(s, key, value) { if (key === 'team') s.team = Number(value); else s.done[key] = value; },
};

export const plan = {
  init: () => ({ done: {} }),
  controls: () => '',
  results: (s) => `<div class="two">${PLAN.map((p, i) => card(p.t, p.items.map(([a, b], j) => check(`${i}-${j}`, s.done[`${i}-${j}`], a, b)).join('')).replace('<h3>', '<h3 data-label>')).join('')}</div>`,
  set(s, key, value) { s.done[key] = value; },
};
