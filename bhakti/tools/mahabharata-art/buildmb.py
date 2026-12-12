import os, json, sys
from compose import compose
import mbspec, overrides
PN = {p: json.load(open(f"{mbspec.B}/parvas.json"))[i]["en"] for i, p in enumerate(mbspec.PARVAS)}
specs = mbspec.all_specs(overrides.O)
only = sys.argv[1:] or mbspec.PARVAS
man = {}
for p in mbspec.PARVAS:
    rows = specs[p]
    man[p] = {str(n): t for n, t, _ in rows}
    if p not in only: continue
    os.makedirs(f"svg/{p}", exist_ok=True)
    for n, title, spec in rows:
        cap = f"{PN[p]} · Section {n} · {title}" if len(title) < 44 else f"{PN[p]} · Section {n}"
        try:
            svg = compose(spec, cap, seed=n * 7919 + len(p))
        except Exception as e:
            print("FAIL", p, n, spec, e); raise
        open(f"svg/{p}/{n:03d}.svg", "w").write(svg)
json.dump(man, open("titles.json", "w"), ensure_ascii=False)
print("done", sum(len(v) for v in specs.values()))
