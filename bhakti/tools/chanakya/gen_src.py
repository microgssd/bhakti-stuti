"""Make src/chNN.json for chapters 4-17: Sanskrit from Wikisource (proofread) + our meanings from meanings/*.py."""
import glob, importlib.util, json, re
ws = json.load(open("wikisource/parsed.json", encoding="utf-8"))["chapters"]

def clean(sa: str) -> str:
    lines = [l.strip() for l in sa.split("\n") if l.strip() and not re.search(r"ऽध्यायः\s*\.?$", l.strip())]
    out = []
    for l in lines:
        l = re.sub(r"\s*([।॥])\s*", r" \1 ", l).strip()
        l = re.sub(r"त\s*(?=[।॥]|$)", "त् ", l).strip()      # missing virama on a final त (प्रकाशयेत -> प्रकाशयेत्)
        l = re.sub(r"न\s*(?=[।॥]$)", "न् ", l).strip() if re.search(r"(मान|वान)\s*[।॥]$", l) else l   # भक्तिमान -> भक्तिमान्
        l = re.sub(r"\s+", " ", l)
        out.append(l)
    # Long metres come one pada per line: keep four lines (easier on phones), । after the second, ॥ at the end
    if len(out) == 4:
        out = [out[0].rstrip(" ।॥"), out[1].rstrip(" ।॥") + " ।", out[2].rstrip(" ।॥"), out[3]]
        return "\n".join(out[:3] + [out[3] if out[3].endswith("॥") else out[3].rstrip(" ।") + " ॥"])
    if not out[-1].endswith("॥"): out[-1] = out[-1].rstrip(" ।") + " ॥"
    if len(out) >= 2 and not out[0].endswith("।"): out[0] += " ।"
    return "\n".join(out)

done = set()
for f in sorted(glob.glob("meanings/ch*.py")):
    spec = importlib.util.spec_from_file_location("m", f); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    fixes = getattr(m, "FIX", {})
    for ch, rows in m.M.items():
        src = ws[ch - 1]["verses"]
        assert len(rows) == len(src), f"chapter {ch}: {len(rows)} meanings for {len(src)} verses"
        verses = []
        for i, row in enumerate(rows, 1):
            if row is None:  # verse dropped (e.g. an accidental duplicate in the source); later verses move up
                continue
            era, en, hi, bn = row
            sa = clean(src[i - 1]["sa"])
            for a, b in fixes.get(f"{ch}.{i}", []):
                assert a in sa, f"{ch}.{i}: fix '{a}' not found"; sa = sa.replace(a, b)
            verses.append({"n": len(verses) + 1, "sa": sa, "en": en, "hi": hi, "bn": bn, **({"era": True} if era else {})})
        json.dump({"chapter": ch, "verses": verses}, open(f"src/ch{ch:02d}.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
        done.add(ch)
print("wrote chapters", sorted(done))
