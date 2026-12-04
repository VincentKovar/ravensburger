# Provenance spec

Every data record carries one of four tags. The machine rules live in `data/schema/provenance.schema.json` and are enforced by `scripts/validate_data.py`.

| Tag | Badge | Shape and color | Needs |
|---|---|---|---|
| researched | R | Blue circle | A dated source URL, or source candidates plus a verify flag. Also `as_of` and `confidence`. |
| assumed | A | Amber diamond | A `method` that says why this value was chosen |
| synthetic | S | Purple square | A `method` and the generator `seed` |
| TBA | TBA | Grey dashed outline | `value` must be null |

## Rules
1. Color is never the only signal. Shape and a text label always appear.
2. A record from a secondary source names that secondary source.
3. Revenue figures say gross or net.
4. Conflicts keep both values with a `conflict` note and `verify_before_publish` true.
5. Weakest tag wins in a calculation: TBA, then assumed, then synthetic, then researched.
6. IDs are permanent. New facts get new IDs.

## Data card fields (shown when a badge is clicked)
Value, tag, source name and link, as-of date, confidence, sample basis, gross or net, method, notes, conflict, verify flag.

## ID ranges
| Range | File | Content |
|---|---|---|
| B-001 to B-018 | benchmarks.json | Researched benchmarks |
| B-101 to B-110 | benchmarks.json | Assumed planning values |
| B-201 to B-210 | benchmarks.json | TBA items |
| M-xxx | market.json | Newzoo, Steam, VGI, ICv2, Ravensburger |
| C-xxx | comps.json | Comparable games |
| F-xxx | facts.json | Confirmed facts and TBA list |
