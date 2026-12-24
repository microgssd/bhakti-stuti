"""Build data/chanakya.json from tools/chanakya/src/chNN.json (Sanskrit + our own EN/HI/BN meanings).
Bengali script and Roman (IAST) are generated from the Devanagari, so all three always match."""
import json, os, re, sys
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
from translit import to_bengali, sa_roman

out = {"chapters": []}
for n in range(1, 18):
    p = os.path.join(here, "src", f"ch{n:02d}.json")
    if not os.path.exists(p):
        out["chapters"].append({"n": n, "verses": []}); continue
    src = json.load(open(p, encoding="utf-8"))
    vs = []
    for v in src["verses"]:
        sa = v["sa"].strip()
        assert re.fullmatch(r"[\u0900-\u097F\s।॥ऽ\-']+", sa.replace("\n", " ")), f"{n}.{v['n']}: stray characters"
        for k in ("en", "hi", "bn"):
            assert v.get(k, "").strip(), f"{n}.{v['n']}: missing {k}"
        vs.append({"n": v["n"], "sa": sa, "beng": to_bengali(sa), "latn": "\n".join(sa_roman(l) for l in sa.split("\n")),
                   "en": v["en"], "hi": v["hi"], "bn": v["bn"], **({"era": True} if v.get("era") else {})})
    assert [v["n"] for v in vs] == list(range(1, len(vs) + 1)), f"chapter {n}: verse numbers not 1..N"
    out["chapters"].append({"n": n, "verses": vs})
dst = os.path.join(here, "..", "..", "data", "chanakya.json")
json.dump(out, open(dst, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("chapters with text:", sum(1 for c in out["chapters"] if c["verses"]), "verses:", sum(len(c["verses"]) for c in out["chapters"]))
