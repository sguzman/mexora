#!/usr/bin/env python3
"""Read-only reproducible maintenance audit; never promotes or merges claims."""
import argparse
from collections import Counter, defaultdict
from datetime import date, timedelta
import json
from pathlib import Path
import re
import unicodedata

ROOT = Path(__file__).resolve().parents[1]

def load(name):
    return json.loads((ROOT / "data" / (name + ".json")).read_text())

def normalize(value):
    return "".join(c for c in unicodedata.normalize("NFKD", value).casefold() if c.isalnum())

def duplicates(rows, key):
    groups = defaultdict(list)
    for r in rows:
        k = key(r)
        if k:
            groups[k].append(r["id"])
    return [{"key": k, "ids": sorted(v)} for k, v in sorted(groups.items()) if len(v) > 1]

def audit(today, stale_days):
    e, s, r, o, c = [load(n) for n in ("entities", "sources", "relationships", "opportunities", "coverage")]
    cutoff = (today - timedelta(days=stale_days)).isoformat()
    day = today.isoformat()
    degrees = Counter(k for edge in r for k in (edge["from_id"], edge["to_id"]))
    counts = Counter(state for entity in e for state in {l["state"] for l in entity["locations"] if l["state"]})
    return {
        "as_of": day, "stale_days": stale_days,
        "totals": dict(entities=len(e), sources=len(s), relationships=len(r), opportunities=len(o), states=len(c)),
        "duplicate_names": duplicates(e, lambda x: normalize(x["name"])),
        "duplicate_source_urls": duplicates(s, lambda x: x["url"]),
        "duplicate_edges": duplicates(r, lambda x: "|".join(x[k] for k in ("from_id","kind","to_id"))),
        "past_announced": sorted(x["id"] for x in e if x.get("event_status") == "announced" and x.get("start_date") and (x.get("end_date") or x["start_date"]) < day),
        "undated_events": sorted(x["id"] for x in e if x.get("event_status") and not x.get("start_date")),
        "elapsed_opportunities": sorted(x["id"] for x in o if x.get("deadline") and x["deadline"] < day),
        "stale": {name: sorted(x["id"] for x in rows if x[field] < cutoff) for name, rows, field in (("entities", e, "last_reviewed"),("sources",s,"accessed_on"),("relationships",r,"last_reviewed"),("opportunities",o,"last_reviewed"))},
        "coverage": [{"state": x["state"], "status": x["status"], "associated_entities": counts[x["state"]]} for x in sorted(c,key=lambda x:x["state"])],
        "without_state": sorted(x["id"] for x in e if not any(l["state"] for l in x["locations"])),
        "isolated": sorted(x["id"] for x in e if not degrees[x["id"]]),
    }

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--as-of", type=date.fromisoformat, default=date.today())
    p.add_argument("--stale-days", type=int, default=90)
    args = p.parse_args()
    if args.stale_days < 1:
        p.error("--stale-days must be positive")
    print(json.dumps(audit(args.as_of,args.stale_days),ensure_ascii=False,indent=2,sort_keys=True))

if __name__ == "__main__":
    main()
