// Loads every data file and gives each record an id the app can point to.
export async function loadAll(read) {
  const names = ['benchmarks', 'market', 'comps', 'facts', 'lorcana_sets', 'kpis', 'planning'];
  const files = await Promise.all(names.map(read));
  const records = files.flatMap((f, i) => f.records.map((r) => (names[i] === 'lorcana_sets' ? { ...r, id: `SET-${r.set}`, metric: `Set release dates: ${r.name}` } : r)));
  const syn = await read('sample/synthetic_cohorts');
  records.push({ ...syn.cohorts[0], id: 'SYN-cohorts', metric: 'Synthetic cohorts sample file', value: `${syn.cohorts.length} rows`, rows: syn.cohorts, seed: syn.seed });
  const file = await read('connectors');
  records.push(...file.records.map((c) => ({ id: `CON-${c.id}`, metric: `Connector description: ${c.name}`, status: 'assumed', as_of: file.generated, basis_type: 'n/a', confidence: 'n/a',
    method: 'Limits and costs noted in the first research pass and not rechecked. Confirm on the provider page.', value: c.cost })));
  // Collector output exists only after someone runs the collectors. Without it the app works as before.
  for (const [name, id, metric] of [['lorcast', 'LIVE-lorcast', 'Lorcast card and price snapshot'], ['youtube', 'LIVE-youtube', 'YouTube search counts'], ['twitch', 'LIVE-twitch', 'Twitch live viewers']]) {
    const live = await read(`live/${name}`).catch(() => null);
    if (live) records.push({ id, metric, status: 'researched', as_of: live.fetched_at.slice(0, 10), source_url: live.source_url, basis_type: 'n/a', value: 'Fetched by a local collector', live });
  }
  return { records, connectors: file.records };
}
