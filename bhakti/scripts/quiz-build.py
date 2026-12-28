#!/usr/bin/env python3
"""Validate supabase/quiz/src/r1..r9.json and write SQL to load them into public.quiz_questions.

Source format (one file per rank, 50 items = 5 tests x 10 questions, in order):
  {"en": [question, CORRECT, wrong, wrong, wrong, explanation], "hi": [...], "bn": [...], "t": optional topic}
The correct option is always written first; this script shuffles the options (same order in all
three languages, fixed seed so re-runs give the same result) and records the answer index.

Usage: python3 scripts/quiz-build.py [out.sql]
"""
import json, random, re, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / "supabase" / "quiz" / "src"
LANGS = ("en", "hi", "bn")
DEVA = re.compile(r"[ऀ-ॿ]")
BENG = re.compile(r"[ঀ-৿]")

def check(rank, i, item, errs):
    where = f"r{rank} #{i + 1} (test {i // 10 + 1} q{i % 10 + 1})"
    for l in LANGS:
        row = item.get(l)
        if not isinstance(row, list) or len(row) != 6 or not all(isinstance(x, str) and x.strip() for x in row):
            errs.append(f"{where} {l}: needs 6 non-empty strings"); continue
        opts = [o.strip() for o in row[1:5]]
        if len(set(opts)) != 4: errs.append(f"{where} {l}: duplicate options")
        text = " ".join(row)
        if l == "hi" and BENG.search(text): errs.append(f"{where} hi: Bengali letters")
        if l == "bn" and DEVA.search(re.sub("[ॐ\u0964\u0965]", "", text)): errs.append(f"{where} bn: Devanagari letters")
        if l in ("hi", "bn") and re.search(r"[0-9]", " ".join(row[1:5])): errs.append(f"{where} {l}: ASCII digits in options")
        if l == "hi" and not DEVA.search(row[0]): errs.append(f"{where} hi: question not in Devanagari")
        if l == "bn" and not BENG.search(row[0]): errs.append(f"{where} bn: question not in Bengali")
    if all(isinstance(item.get(l), list) and len(item[l]) == 6 for l in LANGS):
        # numeric options must agree across languages (e.g. 18 / १८ / ১৮)
        def norm(s):
            return s.translate(str.maketrans("०१२३४५६७८९০১২৩৪৫৬৭৮৯", "01234567890123456789"))
        en = [re.sub(r"\D", "", o) for o in item["en"][1:5]]
        if not all(re.fullmatch(r"[\d,]+", o.strip()) for o in item["en"][1:5]): return
        for l in ("hi", "bn"):
            other = [re.sub(r"\D", "", norm(o)) for o in item[l][1:5]]
            if en != other: errs.append(f"{where} {l}: numbers differ from English {en} vs {other}")

def esc(s):
    return s.replace("'", "''")

def main():
    out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
    errs, rows, seen = [], [], {}
    for rank in range(1, 10):
        f = SRC / f"r{rank}.json"
        if not f.exists(): continue
        items = json.loads(f.read_text(encoding="utf-8"))
        if len(items) != 50: errs.append(f"r{rank}: {len(items)} items, expected 50")
        for i, it in enumerate(items):
            check(rank, i, it, errs)
            key = it["en"][0].strip().lower()
            if key in seen: errs.append(f"r{rank} #{i + 1}: same question as {seen[key]}")
            seen[key] = f"r{rank} #{i + 1}"
            order = [0, 1, 2, 3]
            random.Random(rank * 1000 + i).shuffle(order)
            q = {l: it[l][0] for l in LANGS}
            opts = {l: [it[l][1 + k] for k in order] for l in LANGS}
            exp = {l: it[l][5] for l in LANGS}
            rows.append((rank, i // 10 + 1, i % 10 + 1, q, opts, order.index(0), exp, it.get("t")))
    for e in errs: print("ERROR", e)
    from collections import Counter
    print(f"{len(rows)} questions; answer positions:", dict(Counter(r[5] for r in rows)))
    if errs: sys.exit(1)
    if out:
        lines = []
        for r in rows:
            j = lambda x: "'" + esc(json.dumps(x, ensure_ascii=False)) + "'::jsonb"
            topic = "null" if not r[7] else "'" + esc(r[7]) + "'"
            lines.append(f"({r[0]},{r[1]},{r[2]},{j(r[3])},{j(r[4])},{r[5]},{j(r[6])},{topic})")
        ranks = sorted({r[0] for r in rows})
        sql = (f"delete from public.quiz_questions where rank in ({','.join(map(str, ranks))});\n"
               "insert into public.quiz_questions (rank,test,pos,q,opts,answer,explain,topic) values\n" + ",\n".join(lines) + ";\n")
        out.write_text(sql, encoding="utf-8")
        print("wrote", out, len(sql), "bytes")
    seed = ROOT / "supabase" / "quiz" / "seed.json"
    seed.write_text(json.dumps([{"rank": r[0], "test": r[1], "pos": r[2], "q": r[3], "opts": r[4], "answer": r[5], "explain": r[6], "topic": r[7]} for r in rows], ensure_ascii=False), encoding="utf-8")
    print("wrote", seed)

main()
