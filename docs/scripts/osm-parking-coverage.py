"""Measure how complete OpenStreetMap parking data is for downtown Seattle.

Reads an Overpass JSON dump (amenity=parking facilities + amenity=parking_entrance
nodes) and reports, per facility type, how many carry fee, hours, operator,
access and a mapped vehicle entrance. Usage: python3 -I osm-parking-coverage.py <dump.json>
"""
import json, math, sys
from collections import Counter

CORE = (47.598, -122.345, 47.6205, -122.326)  # south, west, north, east
ENTRANCE_M = 25  # an entrance within this many metres of a facility counts

def metres(a, b):
    """Equirectangular distance in metres between (lat, lon) points."""
    k = 111_320
    dx = (a[1] - b[1]) * k * math.cos(math.radians((a[0] + b[0]) / 2))
    dy = (a[0] - b[0]) * k
    return math.hypot(dx, dy)

def seg_dist(p, a, b):
    """Distance in metres from p to segment ab (local flat approximation)."""
    k = 111_320; c = math.cos(math.radians(p[0]))
    P = (p[1]*k*c, p[0]*k); A = (a[1]*k*c, a[0]*k); B = (b[1]*k*c, b[0]*k)
    vx, vy = B[0]-A[0], B[1]-A[1]; L = vx*vx + vy*vy
    t = 0 if L == 0 else max(0, min(1, ((P[0]-A[0])*vx + (P[1]-A[1])*vy) / L))
    return math.hypot(P[0]-A[0]-t*vx, P[1]-A[1]-t*vy)

def inside(p, ring):
    """Ray-casting point-in-polygon on (lat, lon) ring."""
    y, x = p; hit = False
    for i in range(len(ring)):
        (y1, x1), (y2, x2) = ring[i], ring[i-1]
        if (y1 > y) != (y2 > y) and x < (x2-x1)*(y-y1)/(y2-y1) + x1:
            hit = not hit
    return hit

def main(path):
    data = json.load(open(path))["elements"]
    entrances = [(e["lat"], e["lon"]) for e in data
                 if e["type"] == "node" and e.get("tags", {}).get("amenity") == "parking_entrance"]
    facilities = []
    for e in data:
        t = e.get("tags", {})
        if t.get("amenity") != "parking":
            continue
        if e["type"] == "node":
            pts = [(e["lat"], e["lon"])]
        elif e["type"] == "way":
            pts = [(g["lat"], g["lon"]) for g in e.get("geometry", [])]
        else:  # relation: use outer member geometry
            pts = [(g["lat"], g["lon"]) for m in e.get("members", []) if m.get("role") == "outer"
                   for g in m.get("geometry", [])]
        if not pts:
            continue
        clat = sum(p[0] for p in pts)/len(pts); clon = sum(p[1] for p in pts)/len(pts)
        s, w, n, ea = CORE
        if not (s <= clat <= n and w <= clon <= ea):
            continue
        if len(pts) > 2:
            near = any(inside(q, pts) or min(seg_dist(q, pts[i], pts[i-1]) for i in range(len(pts))) <= ENTRANCE_M
                       for q in entrances)
        else:
            near = any(metres(q, pts[0]) <= ENTRANCE_M * 2 for q in entrances)
        kind = t.get("parking", "untagged")
        facilities.append((kind, t, near))

    def row(label, rows):
        n = len(rows)
        if not n: return
        f = lambda key: sum(1 for _, t, _ in rows if key in t)
        ent = sum(1 for *_, near in rows if near)
        print(f"{label:<22} n={n:<4} fee={f('fee'):<4} hours={f('opening_hours'):<4} operator={f('operator'):<4} "
              f"access={f('access'):<4} name={f('name'):<4} maxheight={f('maxheight'):<4} entrance_mapped={ent}")

    print(f"OSM snapshot core bbox {CORE}; parking_entrance nodes in padded bbox: {len(entrances)}")
    print("facility types:", dict(Counter(k for k, _, _ in facilities).most_common()))
    garages = [r for r in facilities if r[0] in ("multi-storey", "underground", "rooftop")]
    row("garages (multi/under)", garages)
    row("surface lots", [r for r in facilities if r[0] == "surface"])
    row("all facilities", facilities)
    acc = Counter(t.get("access", "-") for _, t, _ in garages)
    print("garage access values:", dict(acc.most_common()))

if __name__ == "__main__":
    main(sys.argv[1])
