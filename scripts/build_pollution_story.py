"""Regenerate the Atlas visual guide from existing Lab data and OEHHA's July 2026 CSV.

Run python scripts/build_pollution_story.py path/to/calenviroscreen50_070126.csv
from the repository root. Only the standard library is required.
The output is checked in. This script never runs on the visitor's device.
"""
import collections
import csv
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
LOCAL = PUBLIC / "community-v1"
OUT = ROOT / "app/pollution/storyData.json"


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def particle_scale():
    # EPA comparison, 70 µm typical hair and a 2.5 µm particle. The illustrated
    # cross section is schematic. All 28 dots are drawn at the diameter ratio.
    hair, fine = 70, 2.5
    count = round(hair / fine)
    diameter = 252
    step = diameter / count
    centers = [158 - diameter / 2 + (i + .5) * step for i in range(count)]
    # Etched contours give the hair texture. They are illustrative, not data.
    contours = []
    for j in range(1, 17):
        path = []
        for i in range(100):
            angle = 2 * math.pi * i / 100
            r = 7*j + 1.8*math.sin(7*angle+j*.4) + 1.4*math.cos(4*angle+j*.3)
            path.append(f"{158+r*math.cos(angle):.1f},{159+r*math.sin(angle):.1f}")
        contours.append("M" + " ".join(path) + "Z")
    return dict(hair=hair, fine=fine, centers=centers, radius=step/2, contours=contours)


def cities():
    # Use Census place boundaries and only the block populations in the city.
    places = {p["id"]:p for p in load(LOCAL/"index.json")}
    result = []
    for place_id in ("67000","44000"):
        city = places[place_id]
        width, height, paths = load(LOCAL/f"{int(place_id)%24}.json")[place_id]
        rows = city["rows"]
        assert len(paths)==len(rows) and sum(r[1] for r in rows)==city["pop"]
        def mean(i):
            return sum(row[1]*row[i] for row in rows)/city["pop"]
        def bin_index(v,breaks):
            return sum(v>=b for b in breaks)
        # Same classes as the Atlas county map. Combine paths with identical
        # pairs of classes to animate a few SVG fills instead of 1,355 nodes.
        paths_by_color = collections.defaultdict(list)
        for row,shape in zip(rows,paths):
            air = bin_index(row[2],(6.5,8,9.5,11))
            burden = bin_index(row[3],(20,40,60,80))
            paths_by_color[air,burden].append(shape)
        groups = [dict(air=a,burden=b,path="".join(shapes))
                  for (a,b),shapes in paths_by_color.items()]
        result.append(dict(name=city["name"],id=place_id,tracts=len(rows),
                           air=f"{mean(2):.2f}",burden=f"{mean(3):.1f}",
                           viewBox=f"-12 -12 {width+24} {height+24}",shapes=groups))
    assert [p["name"] for p in result]==["San Francisco","Los Angeles"]
    assert result[0]["air"]=="6.99" and result[1]["air"]=="10.37"
    return result


def compare(csv_path):
    groups = collections.defaultdict(list)
    with csv_path.open(encoding="utf-8-sig",newline="") as src:
        for row in csv.DictReader(src):
            if float(row["ACS2024Pop"]) > 0:
                groups[row["county"]].append(row)
    def average(name, key, places):
        parts = [(float(r["ACS2024Pop"]), float(r[key])) for r in groups[name]
                 if r[key] not in ("","NA")]
        return round(sum(w*v for w,v in parts)/sum(w for w,v in parts),places)
    assert len(groups)==58
    data = {name:(average(name,"pm",2),average(name,"PollutionP",1)) for name in groups}
    for c in load(ROOT/"app/coast/county-snapshot.json")["counties"]:
        assert data[c["name"]] == (c["pm25"], c["pollutionPercentile"])
    result = []
    for name in ("Tulare","Imperial"):
        pm, pb = data[name]
        ranks = [1+sum(v[i]>data[name][i] for v in data.values()) for i in (0,1)]
        result.append(dict(name=name, air=f"{pm:.2f}", burden=f"{pb:.1f}",
                           water=f"{average(name,'drinkP',1):.1f}",
                           diesel=f"{average(name,'dieselP',1):.1f}",
                           ranks=ranks, y=[64+(n-1)*32 for n in ranks]))
    assert [r["ranks"] for r in result] == [[1,7],[7,1]], "Review the narrative and chart scale"
    return result


if __name__ == "__main__":
    story = dict(scale=particle_scale(), cities=cities(), counties=compare(Path(sys.argv[1])))
    OUT.write_text(json.dumps(story,indent=2,ensure_ascii=False)+"\n", encoding="utf-8", newline="\n")
    print([(p["name"],p["air"],p["burden"],p["tracts"]) for p in story["cities"]])
