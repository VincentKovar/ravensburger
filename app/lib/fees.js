// The platform fee mix, shared by the IBEV calculator and the simulator.
import { record, badge, esc } from './provenance.js';
import { marginFromMix } from './model.js';
import { pct } from './ui.js';

export const FEE_NAMES = {
  legacy_30: 'Legacy store fee',
  google_new_installs_20_plus_5_billing: 'Google, new installs plus billing',
  google_existing_25_plus_5_billing: 'Google, existing installs plus billing',
  epic_12: 'Epic',
  apple_link_out_0_contested: 'Apple link-out (contested)',
};
export const shares = Object.fromEntries(Object.keys(FEE_NAMES).map((k, i) => [k, i === 0 ? 100 : 0]));
export const fees = () => record('B-105').value;
export const blendedMargin = () => marginFromMix(fees(), shares);

export function feePanel() {
  const rows = Object.entries(FEE_NAMES).map(([k, name]) => `<tr><th data-label>${esc(name)}</th><td data-prov="assumed">${pct(fees()[k])} ${badge('B-105')}</td>
    <td data-prov="assumed"><input type="number" min="0" max="100" step="5" value="${shares[k]}" data-key="fee:${k}" aria-label="${esc(name)}: share of revenue"></td></tr>`).join('');
  return `<table><tr><th>Store route</th><th>Fee</th><th>Share of revenue</th></tr>${rows}</table><p class="sub">Shares are weighted against each other. They do not need to add up to a hundred.</p>`;
}
export function setShare(key, value) { shares[key.slice(4)] = Math.max(0, Number(value) || 0); }
