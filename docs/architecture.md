# Architecture

```
app/        static front end, no build step
  index.html, modules/, lib/, legacy/
data/       JSON records with provenance
harness/    Python: formulas, collectors, local server
scripts/    validator, generators, refresh
tests/      unit, data and UI tests
config/     settings and flags
```

## Flow
1. The browser loads `app/index.html` and the JSON in `data/`.
2. `lib/provenance.js` wraps every value in a badge and data card.
3. Modules draw charts as plain SVG.
4. In live mode the local server in `harness/server.py` serves `/api/connectors` and runs OAuth redirects. Collectors write to `data/live/`, which the app reads when present.
5. Demo mode uses only checked-in files and needs no network.

## Why these choices
- No build step keeps it easy to open and to demo.
- Python holds the formulas so they are testable, and keeps secrets off the browser.
- JSON with a schema is readable and diffable.
- SVG charts avoid third-party loading problems.

## Module list
mission, kpi, ibev, funnel, retention, sim, channels, market, pulse, calendar, team, showcase, dataroom, hub.

## CI
GitHub Actions: validate data, run tests, scan for protected assets, refresh Lorcast daily (M5). Secrets only in GitHub Secrets.
