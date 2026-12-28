// Candidate Showcase: walkthrough steps, job description map, fact sheet and first ninety days.
import { esc } from '../lib/provenance.js';
import { card } from '../lib/ui.js';
import { recordRows } from '../lib/rows.js';
import { pending } from './hub.js';
import { PLAN } from './content.js';

export const STEPS = [
  { title: 'The job', tab: 'mission', say: 'The role covers the whole player lifecycle. Pick a stage to see the metrics and the plays, then pick one of the five functions.', look: 'Every stage names who helps and what to ask.' },
  { title: 'The market', tab: 'market', say: 'Public research on the games market, comparable card games and Lorcana as a physical game. Compare any game with what is known about digital Lorcana.', look: 'Open any badge to see the source and its date.' },
  { title: 'The numbers', tab: 'ibev', say: 'A campaign pays for itself only when enough sales come back after store fees. Switch from gross sales to net of fee mix and watch the target rise.', look: 'The Revenue simulator tab carries the same fee mix over two years.' },
  { title: 'The launch plan', tab: 'cal', say: 'Physical card sets sit beside an assumed digital timeline. Change the digital launch month and the plan moves with it.', look: 'The real release date stays marked as unknown.' },
  { title: 'The first thirty days', tab: 'show', view: 'days', say: 'Learn before changing anything. For each stretch of the first ninety days, here are things I can check for you and the access I will need.', look: 'The fact sheet shows what is still unknown.' },
];

export function barHtml(i) {
  const s = STEPS[i];
  return `<p><b>Walkthrough, step <span data-label>${i + 1} of ${STEPS.length}</span>: ${esc(s.title)}.</b> About a minute.</p><p>${esc(s.say)} <i>${esc(s.look)}</i></p>
    <div class="row"><button type="button" class="pill" data-walk="${i - 1}" ${i === 0 ? 'disabled' : ''}>Back</button>
    <button type="button" class="pill primary" data-walk="${i + 1}">${i === STEPS.length - 1 ? 'Finish' : 'Next'}</button><button type="button" class="pill" data-walk="stop">Close walkthrough</button></div>`;
}

const link = ([tab, name]) => `<a href="#${tab}">${esc(name)}</a>`;
const M = ['mission', 'Mission map'], K = ['score', 'KPI scoreboard'], F = ['funnel', 'Funnel'], R = ['ret', 'Retention'], S = ['sim', 'Revenue simulator'], I = ['ibev', 'IBEV'], X = ['mix', 'Channel mix'], C = ['cal', 'Calendar'], N = ['market', 'Market'], P = ['pulse', 'Lorcana Pulse'], T = ['team', 'Team and readiness'], D = ['data', 'Data Room'];

export const JD = [
  ['Lead global go-to-market strategy for launch and live service', [M, C, N], 'Lifecycle map, rollout template, comparable games'],
  ['Run campaigns across paid, owned, earned, creator, platform, community and partnership channels', [X, F, P], 'Channel planner, funnel math, community signals (example data)'],
  ['Plan launches, feature updates, card set releases, events and seasons', [C], 'Countdown playbooks and three paper-to-digital options'],
  ['Own KPIs, measurement plans and dashboards', [K, I, R, D], 'Metric library, break-even math, tagged records'],
  ['Partner across teams, manage budgets and approvals', [T, X], 'Partner network, readiness gates, budget pacing'],
  ['Some travel', [['show', 'First ninety days']], 'Not modeled. Noted in the plan for the third month'],
];
export const SKILLS = [
  ['Years of digital game, growth or lifecycle marketing', [F, R, S], 'An app cannot show years of experience. These tabs show the kind of work.'],
  ['Live service and free-to-play understanding', [S, R], 'Two year simulator, second year stress case, set week lift test'],
  ['Trading card game knowledge', [C, N], 'Physical set cadence and comparable digital card games'],
  ['Interest in Disney and Lorcana', [P], 'Set timeline and the Community Code credit'],
  ['Data and measurement discipline', [D, I], 'Four tags on every figure and tested formulas'],
  ['Kids and family audience awareness', [C, X], 'Privacy checklist and a view that greys out behavioral targeting'],
];

const OUTCOMES = [
  { out: ['A written definition for every KPI the team uses', 'A list of what is tracked today and what is missing', 'Three draft north star measures with an owner each'], need: ['analytics', 'mmp', 'ravensburger-internal'] },
  { out: ['One go-to-market plan with targets, approved or sent back with reasons', 'A daily and a weekly dashboard with named owners', 'One test with a held-back group, designed and scheduled'], need: ['analytics', 'mmp', 'ads', 'crm'] },
  { out: ['One campaign run from brief to retro, judged against break-even', 'A first monthly business review', 'A budget shift backed by marginal return', 'Travel to regions and partners agreed'], need: ['ads', 'crm', 'app-store-connect', 'google-play', 'slack-jira-asana'] },
];

const table = (rows) => `<table><tr><th>What the role asks</th><th>Where to look</th><th>What you will see</th></tr>${rows.map(([ask, where, see]) => `<tr><th>${esc(ask)}</th><td>${where.map(link).join(', ')}</td><td>${esc(see)}</td></tr>`).join('')}</table>`;

const VIEWS = {
  jd: () => card('Job description map', `<p>Requirements are summarized from the public listing in this project's notes, not quoted.</p><div class="scroll">${table(JD)}</div><h4>Preferred strengths</h4><div class="scroll">${table(SKILLS)}</div>`),
  facts: () => card('Known: public and sourced', recordRows(['F-001', 'F-002', 'F-003', 'F-014', 'F-020', 'F-021', 'F-040']))
    + card('Assumed: chosen for planning', recordRows(['F-004', 'B-109', 'B-105', 'PL-digital-plan']), 'Slider defaults, presets and plans elsewhere in the app are also assumptions, each tagged where it appears.')
    + card('Made up: example data', recordRows(['SYN-prereg']), 'Cohorts and community mentions are made up too, and tagged synthetic.')
    + card('Unknown', recordRows(['F-101']))
    + card('Pending connections', `<ul>${pending().map((c) => `<li><button type="button" class="ribbon" data-connect="${c.id}"><span data-label>${esc(c.name)}</span></button></li>`).join('')}</ul>`, 'None of these is connected. No insider data is used.'),
  days: () => OUTCOMES.map((o, i) => card(PLAN[i].t, `<ul>${PLAN[i].items.map(([a]) => `<li data-label>${esc(a)}</li>`).join('')}</ul>
    <p><b>Things I can check for you</b></p><ul>${o.out.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>
    <p><b>Access I'll need</b></p><p>${o.need.map((id) => `<button type="button" class="ribbon" data-connect="${id}">${esc(id.replace(/-/g, ' '))}</button>`).join(' ')}</p>`).replace('<h3>', '<h3 data-label>')).join(''),
};

export const init = () => ({ view: 'jd' });
export const controls = () => '';
export const results = (s) => `<p><button type="button" class="pill primary" data-walk="0">Start the five minute walkthrough</button></p>
  <div class="row">${[['jd', 'Job description map'], ['facts', 'Fact sheet'], ['days', 'First ninety days']].map(([v, n]) => `<button type="button" class="pill" data-set="view" data-v="${v}" aria-pressed="${s.view === v}">${n}</button>`).join('')}</div>${VIEWS[s.view]()}`;
export function set(s, key, value) { s[key] = value; }
