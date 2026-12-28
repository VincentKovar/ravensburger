// Game-player fit: five signals for a repeatable playable tutorial, shown in the order a player moves through them.
import { record } from '../lib/provenance.js';
import { card, val, tagged, label, pct } from '../lib/ui.js';

const ID = 'SYN-fit';

const rows = (v) => [
  ['Return', 'Do they replay the tutorial?', [['Runs per player', v.runs.toFixed(1)], ['Replayed after finishing', pct(v.replay)]],
    'A replay after finishing says more than a retry after getting stuck.'],
  ['Learn', 'Do they solve the puzzles?', [['Puzzle solve rate', pct(v.solve)]],
    'Very low can mean the lesson is unclear. Very high can mean it is too easy.'],
  ['Invite', 'Do they bring a friend or form a group of five?', [['Invites accepted per hundred players', String(v.invites)], ['Groups of five formed', String(v.groups)]],
    'Players recruiting players.'],
  ['Talk', 'Are they talking about it?', [['Mentions per week', String(v.mentions)], ['Net sentiment', pct(v.sentiment)]],
    'How much people say, and whether it is good.'],
  ['Show up', 'Does live attendance go up?', [['Sign-ups where codes were offered', String(v.withCodes)], ['Sign-ups in similar areas without codes', String(v.withoutCodes)]],
    'Comparing areas helps separate the tutorial from everything else going on.'],
];

export const init = () => ({});
export const controls = () => '';
export function results() {
  const body = rows(record(ID).value).map(([step, question, measures, reading], i) => `<tr><th>${label(`${i + 1}. ${step}`)}</th><td>${question}</td>
    <td>${measures.map(([name, text]) => `<div>${name}: <b>${val(text, ID)}</b></div>`).join('')}</td><td>${reading}</td></tr>`).join('');
  return card('Game-player fit', tagged(ID, `<div class="scroll"><table><tr><th>Step</th><th>Question</th><th>Sample week</th><th>How to read it</th></tr>${body}</table></div>`),
    'Do they come back, get better, bring friends, talk about it and show up? Every number here is made up to show the method.')
    + card('Care with children', '<p>Count groups and invite codes, not individual children. Do not track or retarget a child. This is a planning note, not legal advice.</p>');
}
export function set() {}
