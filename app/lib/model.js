// Twelve month model carried over from the first dashboard.
export function model(p, margin) {
  const paid = p.spend / p.cpi;
  const total = paid * (1 + p.organic);
  const keep = (m) => (m === 0 ? 1 : Math.min(1, p.d30 * 1.6) * 0.82 ** (m - 1));
  const mau = [], payers = [], cumNet = [], cumSpend = [];
  let net = 0;
  for (let t = 0; t < 12; t++) {
    let active = 0, paying = 0;
    for (let m = 0; m <= t; m++) { active += total * keep(m); paying += total * p.conv * p.payRet ** m; }
    mau.push(active); payers.push(paying);
    net += paying * p.arppu * margin; cumNet.push(net); cumSpend.push(p.spend * (t + 1));
  }
  const sum = (months, f) => Array.from({ length: months }, (_, m) => f(m)).reduce((a, b) => a + b, 0);
  const firstMonth = (monthly) => { let c = 0; for (let m = 0; m < 24; m++) { c += monthly * p.payRet ** m; if (c >= p.spend) return m + 1; } return null; };
  const cohort = total * p.conv * p.arppu;
  return { total, mau, payers, cumNet, cumSpend,
    cac: p.spend / (total * p.conv),
    ltv: sum(12, (m) => p.arppu * margin * p.payRet ** m),
    pb: firstMonth(cohort * margin), ibevMo: firstMonth(cohort),
    roas: sum(12, (m) => cohort * p.payRet ** m) / p.spend,
    cpiBlend: p.spend / total,
    arpu: payers.map((v, i) => v * p.arppu / mau[i]),
    payPct: payers.map((v, i) => v / mau[i]) };
}

export const ibev = (cost, margin) => cost / margin;

export function ladder(rounds, margin) {
  let cum = 0;
  return rounds.map(([cost, sales]) => {
    const target = ibev(cost, margin) + Math.max(0, -cum) / margin;
    const net = sales * margin - cost;
    cum += net;
    return { cost, sales, ibev: ibev(cost, margin), target, coverage: cost ? sales / ibev(cost, margin) : 0, net, cum };
  });
}

export const breakEvenCpi = (conv, ordersPerPayer, orderValue, margin) => conv * ordersPerPayer * orderValue * margin;

// Margin left after a fee mix blended by share of revenue.
export function marginFromMix(fees, shares) {
  const total = Object.values(shares).reduce((a, b) => a + b, 0);
  if (!total) return 1;
  return 1 - Object.entries(shares).reduce((a, [k, v]) => a + fees[k] * v, 0) / total;
}

// Year one is the monthly model. Year two is held flat at year one's average, changed by p.year2.
export function forecast(p, margin) {
  const first = model(p, margin);
  const mean = (a) => a.reduce((x, y) => x + y, 0) / a.length;
  const change = 1 + p.year2;
  const netMonthly = first.cumNet.map((v, i) => v - (i ? first.cumNet[i - 1] : 0));
  const net = [...netMonthly, ...Array(12).fill(mean(netMonthly) * change)];
  const mau = [...first.mau, ...Array(12).fill(mean(first.mau) * change)];
  const spend = [...Array(12).fill(p.spend), ...Array(12).fill(p.spend * p.year2_spend)];
  const running = (a) => a.reduce((out, v) => [...out, (out[out.length - 1] || 0) + v], []);
  const sum = (a) => a.reduce((x, y) => x + y, 0);
  return { first, net, mau, cumNet: running(net), cumSpend: running(spend), year1: sum(net.slice(0, 12)), year2: sum(net.slice(12)) };
}
