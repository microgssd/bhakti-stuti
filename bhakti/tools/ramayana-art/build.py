import sys, os, importlib
from compose import compose
KANDA = {"bala": "Bala Kanda", "ayodhya": "Ayodhya Kanda", "aranya": "Aranya Kanda", "kishkindha": "Kishkindha Kanda", "sundara": "Sundara Kanda", "yuddha": "Yuddha Kanda", "uttara": "Uttara Kanda"}
def build(k, only=None):
    mod = importlib.import_module("specs_" + k)
    rows = getattr(mod, k.upper())
    os.makedirs(f"svg/{k}", exist_ok=True)
    for n, title, spec in rows:
        if only and n not in only: continue
        cap = f"{KANDA[k]} · Sarga {n} · {title}" if len(title) < 46 else f"{KANDA[k]} · Sarga {n}"
        svg = compose(spec, cap, seed=n * 7919 + len(k))
        open(f"svg/{k}/{n:03d}.svg", "w").write(svg)
    return rows
if __name__ == "__main__":
    k = sys.argv[1]
    rows = build(k)
    print(k, len(rows))
