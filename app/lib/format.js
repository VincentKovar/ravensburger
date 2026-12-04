export function format(value, unit) {
  if (value === null || value === undefined) return 'TBA';
  if (unit === 'usd') return '$' + value.toFixed(2);
  if (unit === 'ratio') return +(value * 100).toFixed(1) + '%';
  if (unit === 'percent') return value + '%';
  if (unit === 'multiple') return value.toFixed(1) + 'x';
  if (unit === 'months') return value + ' mo';
  if (unit === 'count') return value >= 1e6 ? (value / 1e6).toFixed(2) + 'M' : value.toLocaleString('en-US');
  return String(value);
}

// Synthetic trend that ends at the current value. See record KS-001.
export function sparkline(value, dir, seed) {
  const pts = Array.from({ length: 12 }, (_, i) => value * (1 - dir * 0.16 * ((11 - i) / 11) + 0.025 * Math.sin(i * 1.9 + seed)));
  const min = Math.min(...pts);
  const span = Math.max(...pts) - min || 1;
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${(i / 11 * 180).toFixed(1)} ${(27 - (p - min) / span * 22).toFixed(1)}`).join('');
  return `<svg viewBox="0 0 180 30" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2"/></svg>`;
}
