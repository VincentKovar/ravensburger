#!/usr/bin/env python3
"""Validate provenance on every data record. Exit code 1 on any violation.

Rules:
  - status must be one of researched, assumed, synthetic, TBA
  - researched needs source_url, or source_candidates plus verify_before_publish = true
  - assumed and synthetic need a method
  - TBA must have value = null
  - every record needs an as_of date
  - connectors need a valid connector status and a modal when not live_public
"""
import json, pathlib, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
STATUSES = {"researched", "assumed", "synthetic", "TBA"}
CONN_STATUSES = {"live_public", "pending_auth", "paid_pending", "proprietary_pending", "experimental"}
errors = []


def check(rec, where):
    rid = rec.get("id", "?")
    st = rec.get("status")
    if st not in STATUSES:
        errors.append(f"{where}:{rid} bad status {st!r}")
        return
    if not rec.get("as_of"):
        errors.append(f"{where}:{rid} missing as_of")
    if st == "researched":
        if not rec.get("source_url"):
            if not (rec.get("source_candidates") and rec.get("verify_before_publish") is True):
                errors.append(f"{where}:{rid} researched without source_url or verify flag")
    if st in ("assumed", "synthetic") and not rec.get("method"):
        errors.append(f"{where}:{rid} {st} without method")
    if st == "TBA" and rec.get("value") is not None:
        errors.append(f"{where}:{rid} TBA must have null value")


def main():
    data = ROOT / "data"
    for name in ("benchmarks", "market", "comps", "facts", "lorcana_sets", "kpis", "planning"):
        for rec in json.loads((data / f"{name}.json").read_text())["records"]:
            check(rec, name)
    syn = json.loads((data / "sample" / "synthetic_cohorts.json").read_text())
    for key in ("cohorts", "revenue_index", "channels"):
        for rec in syn[key]:
            if rec.get("status") != "synthetic":
                errors.append(f"synthetic:{key} record not tagged synthetic")
            if not rec.get("method"):
                errors.append(f"synthetic:{key} record missing method")
    conns = json.loads((data / "connectors.json").read_text())["records"]
    for c in conns:
        if c["status"] not in CONN_STATUSES:
            errors.append(f"connectors:{c['id']} bad status {c['status']!r}")
        if c["status"] != "live_public" and c["status"] != "experimental" and not c.get("modal"):
            errors.append(f"connectors:{c['id']} needs a modal")
        for key in c:
            if key.lower() in ("password", "secret", "token", "api_key", "client_secret") and c[key]:
                errors.append(f"connectors:{c['id']} stores a credential in field {key}")
    if errors:
        print("\n".join(errors))
        sys.exit(1)
    print("data ok")


if __name__ == "__main__":
    main()
