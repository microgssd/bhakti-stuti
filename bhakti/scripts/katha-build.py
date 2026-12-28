#!/usr/bin/env python3
"""Validate supabase/katha/src/*.json (children's stories) and write seed.json + seed.sql for public.katha_stories.

Each story: slug, group, order, age, minutes, title/summary/lesson {en,hi,bn}, pages [{en,hi,bn}].
Paintings for page N live in the `art` bucket at katha/<slug>/NN.svg (+ thumb/NN.webp).
Usage: python3 scripts/katha-build.py
"""
import json, re, sys, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "supabase" / "katha" / "src"
LANGS = ("en", "hi", "bn")
GROUPS = {"avatars", "ramayana", "mahabharata", "devotees", "ganesha-krishna"}
DEVA, BENG = re.compile(r"[ऀ-ॣ०-ॿ]"), re.compile(r"[ঀ-৿]")

def check_text(where, d, errs):
    for l in LANGS:
        t = (d or {}).get(l)
        if not isinstance(t, str) or not t.strip():
            errs.append(f"{where}: missing {l}"); continue
        if l == "hi" and (BENG.search(t) or not DEVA.search(t)): errs.append(f"{where}: hi script")
        if l == "bn" and (DEVA.search(t.replace("ॐ", "")) or not BENG.search(t)): errs.append(f"{where}: bn script")
        if l == "en" and (DEVA.search(t) or BENG.search(t)): errs.append(f"{where}: en has Indic letters")
        if t.count('"') % 2: errs.append(f"{where} {l}: unbalanced quotes")

errs, rows = [], []
for f in sorted(SRC.glob("*.json")):
    s = json.loads(f.read_text(encoding="utf-8"))
    w = s.get("slug", f.stem)
    if w != f.stem: errs.append(f"{f.name}: slug mismatch")
    if s.get("group") not in GROUPS: errs.append(f"{w}: bad group")
    for k in ("title", "summary", "lesson"): check_text(f"{w}.{k}", s.get(k), errs)
    pages = s.get("pages") or []
    if not 4 <= len(pages) <= 10: errs.append(f"{w}: {len(pages)} pages")
    for i, p in enumerate(pages, 1): check_text(f"{w} p{i}", p, errs)
    words = sum(len(p["en"].split()) for p in pages)
    rows.append({"slug": w, "grp": s["group"], "ord": s["order"], "age": s["age"], "minutes": s["minutes"],
                 "title": s["title"], "summary": s["summary"], "lesson": s["lesson"], "pages": pages, "published": True})
    print(f"{w:22} {s['group']:16} {len(pages)} pages  {words} words (en)")
for e in errs: print("ERROR", e)
if errs: sys.exit(1)
out = ROOT / "supabase" / "katha"
(out / "seed.json").write_text(json.dumps(rows, ensure_ascii=False), encoding="utf-8")
esc = lambda x: "'" + json.dumps(x, ensure_ascii=False).replace("'", "''") + "'::jsonb"
vals = ",\n".join(f"('{r['slug']}','{r['grp']}',{r['ord']},{r['age']},{r['minutes']},{esc(r['title'])},{esc(r['summary'])},{esc(r['lesson'])},{esc(r['pages'])},true)" for r in rows)
(out / "seed.sql").write_text("insert into public.katha_stories (slug,grp,ord,age,minutes,title,summary,lesson,pages,published) values\n" + vals +
  "\non conflict (slug) do update set grp=excluded.grp, ord=excluded.ord, age=excluded.age, minutes=excluded.minutes, title=excluded.title, summary=excluded.summary, lesson=excluded.lesson, pages=excluded.pages, published=excluded.published, updated_at=now();\n", encoding="utf-8")
print(len(rows), "stories OK")
