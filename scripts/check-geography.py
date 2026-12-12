import json
from pathlib import Path
root = Path(__file__).resolve().parents[1]
states = {c["state"] for c in json.loads((root / "data/coverage.json").read_text())}
features = json.loads((root / "data/geography/mexico-states.geojson").read_text())["features"]
assert len(features) == len(states) == 32
assert {f["properties"]["state"] for f in features} == states
for f in features:
    g = f["geometry"]
    assert g["type"] in ("Polygon", "MultiPolygon")
    polygons = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
    for polygon in polygons:
        for ring in polygon:
            assert len(ring) >= 4 and ring[0] == ring[-1]
            assert all(-180 <= p[0] <= 180 and -90 <= p[1] <= 90 for p in ring)
print("Geographic boundary join and ring validation passed.")
