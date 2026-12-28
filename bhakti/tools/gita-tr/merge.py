"""Merge tools/gita-tr/chNN.txt (ref / hindi / bangla, 3 lines per verse) into data/gita/ch-NN.json.
Checks: every missing verse covered, Hindi in Devanagari, Bangla in Bengali script, no stray Latin. --check only reports."""
import json, re, sys, glob, os
check = "--check" in sys.argv
DEV = re.compile(r"[\u0900-\u097F]"); BEN = re.compile(r"[\u0980-\u09FF]"); LAT = re.compile(r"[A-Za-z]")
total = bad = 0
for c in range(1, 19):
    src = f"tools/gita-tr/ch{c:02d}.txt"
    if not os.path.exists(src): continue
    lines = [l.strip() for l in open(src, encoding="utf8") if l.strip()]
    assert len(lines) % 3 == 0, (src, len(lines))
    tr = {}
    for i in range(0, len(lines), 3):
        ref, hi, bn = lines[i:i+3]
        assert re.fullmatch(rf"{c}\.\d+", ref), (src, ref)
        errs = []
        if BEN.search(hi) or not DEV.search(hi): errs.append("hi script")
        if DEV.search(re.sub(r"[।॥]", "", bn)) or not BEN.search(bn): errs.append("bn script")
        if LAT.search(hi + bn): errs.append("latin")
        if ref in tr: errs.append("duplicate")
        if errs: print(ref, errs); bad += 1
        tr[ref] = (hi, bn)
    f = f"data/gita/ch-{c:02d}.json"; d = json.load(open(f, encoding="utf8"))
    missing = [v["ref"] for v in d["verses"] if not (v.get("hi") and v.get("bn")) and v["ref"] not in tr]
    extra = [r for r in tr if r not in {v["ref"] for v in d["verses"]}]
    if missing or extra: print(f"ch{c}: missing {missing} extra {extra}"); bad += 1
    n = 0
    for v in d["verses"]:
        if v["ref"] in tr and not (v.get("hi") and v.get("bn")):
            v["hi"], v["bn"] = tr[v["ref"]]; v["origin"]["hi"] = v["origin"]["bn"] = "generated"; n += 1
    total += n
    if not check: json.dump(d, open(f, "w", encoding="utf8"), ensure_ascii=False)
    print(f"ch{c}: {len(tr)} translated, {n} {'would be ' if check else ''}filled")
print("total", total, "problems", bad)
