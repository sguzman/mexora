#!/usr/bin/env python3
"""Offline registry integrity checks (standard library only)."""
import json
from pathlib import Path
from datetime import date
from urllib.parse import urlparse
import re

ROOT = Path(__file__).resolve().parents[1]
def read(name):
    return json.loads((ROOT / "data" / (name + ".json")).read_text(encoding="utf-8"))
def require(condition, message):
    if not condition:
        raise ValueError(message)
def index(rows):
    out = {}
    for row in rows:
        key = row["id"]
        require(re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", key), f"invalid id {key}")
        require(key not in out, f"duplicate id {key}")
        out[key] = row
    return out
def day(value):
    date.fromisoformat(value)
def evidence(items, sources):
    require(bool(items), "missing evidence")
    for item in items:
        require(item["source_id"] in sources, "unknown evidence source")
        require(bool(item["fields"]) and bool(item["note"]), "empty evidence")
def main():
    sources, entities, leads, edges = [index(read(n)) for n in ("sources","entities","leads","relationships")]
    coverage = read("coverage")
    states = {x["state"] for x in coverage}
    require(states == set(["Aguascalientes","Baja California","Baja California Sur","Campeche","Chiapas","Chihuahua","Ciudad de México","Coahuila","Colima","Durango","Estado de México","Guanajuato","Guerrero","Hidalgo","Jalisco","Michoacán","Morelos","Nayarit","Nuevo León","Oaxaca","Puebla","Querétaro","Quintana Roo","San Luis Potosí","Sinaloa","Sonora","Tabasco","Tamaulipas","Tlaxcala","Veracruz","Yucatán","Zacatecas"]) and len(coverage)==32, "coverage must include all 32 states")
    for row in coverage:
        require(row["status"] in ("not_started","in_progress","reviewed"), "bad coverage status")
        require(row["status"] == "not_started" or bool(row["notes"]), "coverage needs notes")
    for row in sources.values():
        u = urlparse(row["url"])
        require(u.scheme in ("http","https") and bool(u.netloc), "bad source URL")
        day(row["accessed_on"])
    for row in entities.values():
        require(bool(row["name"]) and bool(row["description"]), "missing entity content")
        require(row["kind"] in ["community","coalition","trade_association","professional_society","industry_cluster","conference_series","workshop_series","event_edition","hackathon","makerspace","research_institution","academic_unit","incubator","accelerator","public_program","technology_park","network","other"], "bad entity kind")
        require(row["scope"] in ("local","regional","national","international","online","unknown"), "bad scope")
        require(row["status"] in ("active","dormant","defunct","unknown"), "bad entity status")
        require(row["verification"] in ("source_supported","primary_verified","corroborated"), "bad verification")
        day(row["last_reviewed"])
        evidence(row["evidence"], sources)
        for location in row["locations"]:
            require(location["state"] is None or location["state"] in states, "unknown state")
            require(location["precision"] in ("venue","city","region","online","unknown"), "bad precision")
            lat, lon = location["latitude"], location["longitude"]
            require((lat is None) == (lon is None), "partial coordinates")
            if lat is not None:
                require(type(lat) in (int,float) and type(lon) in (int,float) and -90<=lat<=90 and -180<=lon<=180, "bad coordinates")
                require(location["precision"] in ("venue","city","region"), "unmappable precision")
                require(any(any(f.startswith("locations") for f in e["fields"]) for e in row["evidence"]), "coordinate evidence missing")
        if row["kind"] == "event_edition" or "event_status" in row:
            require(row["kind"] in ("event_edition", "hackathon"), "event status on non-edition")
            require(row.get("event_status") in ("announced", "completed", "cancelled", "postponed", "unknown"), "bad event status")
            require(any("event_status" in ev["fields"] for ev in row["evidence"]), "event status evidence missing")
        for key in ("start_date","end_date"):
            if row.get(key):
                day(row[key])
        if row.get("start_date") and row.get("end_date"):
            require(row["start_date"]<=row["end_date"], "reversed event dates")
    for row in leads.values():
        require(row["source_id"] in sources, "unknown lead source")
        require(row["status"] in ("pending","resolved","unresolved","excluded"), "bad lead status")
        if row["status"]=="resolved":
            require(row["resolved_entity_id"] in entities, "unknown resolved entity")
        else:
            require(row["resolved_entity_id"] is None, "unexpected resolution")
        if row["status"] in ("unresolved","excluded"):
            require(bool(row.get("rationale")), "missing disposition rationale")
    for row in edges.values():
        require(row["from_id"] in entities and row["to_id"] in entities and row["from_id"] != row["to_id"], "bad edge endpoints")
        require(bool(row["kind"]), "missing edge type")
        evidence(row["evidence"], sources)
        day(row["last_reviewed"])
    opportunities = index(read("opportunities"))
    for row in opportunities.values():
        require(row["entity_id"] in entities, "unknown opportunity entity")
        require(row["kind"] in ("membership","event","training","funding","collaboration"), "bad opportunity kind")
        require(row["availability"] in ("route_listed","listed_open","listed_closed","unknown"), "bad opportunity availability")
        require(bool(row["title"]), "missing opportunity title")
        u = urlparse(row["url"])
        require(u.scheme in ("http","https") and bool(u.netloc), "bad opportunity URL")
        day(row["last_reviewed"])
        if row["deadline"] is not None:
            day(row["deadline"])
        evidence(row["evidence"], sources)
        require(any("availability" in ev["fields"] for ev in row["evidence"]), "missing opportunity availability evidence")
    print(f"PASS: {len(sources)} sources, {len(entities)} entities, {len(leads)} leads, {len(edges)} edges, {len(states)} states")
if __name__ == "__main__":
    main()
