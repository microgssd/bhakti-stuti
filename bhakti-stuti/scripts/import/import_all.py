"""One-time import of scripture sources into data/*.json.
Sources (see README > Content sources):
  Gita: anvaya-gita (CC0) chapter files
  Ramayana English: Griffith (public domain) via ramayana-online.github.io HTML, GPT-filled cantos excluded
  Ramayana Sanskrit: cltk/sanskrit_parallel_gitasupersite (5 kandas)
  Mahabharata English: K. M. Ganguli (public domain) via rahulnyk/mahabharata text files
Usage: python3 import_all.py <anvaya_dir> <ramayana_online_dir> <cltk_gitasupersite_dir> <ganguli_dir> <out_data_dir>
"""
import json, os, re, sys, html as H

anv, ro, cltk, kmg, out = sys.argv[1:6]

def dump(path, obj):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, ensure_ascii=False, separators=(",", ":"))

# ---------------- Gita ----------------
CH = [
 ("अर्जुनविषादयोगः","Arjuna Vishada Yoga","Arjuna's Dejection"),("साङ्ख्ययोगः","Sankhya Yoga","The Yoga of Knowledge"),
 ("कर्मयोगः","Karma Yoga","The Yoga of Action"),("ज्ञानकर्मसंन्यासयोगः","Jnana Karma Sanyasa Yoga","Knowledge and Renunciation of Action"),
 ("कर्मसंन्यासयोगः","Karma Sanyasa Yoga","The Yoga of Renunciation"),("ध्यानयोगः","Dhyana Yoga","The Yoga of Meditation"),
 ("ज्ञानविज्ञानयोगः","Jnana Vijnana Yoga","Knowledge and Realisation"),("अक्षरब्रह्मयोगः","Akshara Brahma Yoga","The Imperishable Brahman"),
 ("राजविद्याराजगुह्ययोगः","Raja Vidya Raja Guhya Yoga","The Royal Knowledge and Royal Secret"),("विभूतियोगः","Vibhuti Yoga","Divine Glories"),
 ("विश्वरूपदर्शनयोगः","Vishvarupa Darshana Yoga","The Vision of the Universal Form"),("भक्तियोगः","Bhakti Yoga","The Yoga of Devotion"),
 ("क्षेत्रक्षेत्रज्ञविभागयोगः","Kshetra Kshetrajna Vibhaga Yoga","The Field and its Knower"),("गुणत्रयविभागयोगः","Gunatraya Vibhaga Yoga","The Three Gunas"),
 ("पुरुषोत्तमयोगः","Purushottama Yoga","The Supreme Person"),("दैवासुरसम्पद्विभागयोगः","Daivasura Sampad Vibhaga Yoga","Divine and Demonic Natures"),
 ("श्रद्धात्रयविभागयोगः","Shraddhatraya Vibhaga Yoga","The Threefold Faith"),("मोक्षसंन्यासयोगः","Moksha Sanyasa Yoga","Liberation through Renunciation"),
]
chapters = []
total = 0
for c in range(1, 19):
    d = json.load(open(os.path.join(anv, "bhagavad-gita", f"ch-{c:02d}.json"), encoding="utf-8"))
    verses = []
    vs = d["verses"]
    extra = None
    if c == 13 and len(vs) == 35:
        # anvaya counts Arjuna's opening question as 13.1; the common 700-verse numbering does not.
        extra = vs[0]
        vs = vs[1:]
    for i, v in enumerate(vs, 1):
        dev = re.sub(r"\|\|[०-९\-]+\|\|", "॥", v["devanagari"]).replace(" |", " ।").strip()
        iast = re.sub(r"\|\|[0-9\-]+\|\|", "", v["iast"]).strip()
        verses.append({"ref": f"{c}.{i}", "chapter": c, "verse": i, "devanagari": dev, "iast": iast,
                       "en": v["en"], "origin": {"en": v["origin"]}})
    if extra:
        verses[0]["preface"] = {"devanagari": re.sub(r"\|\|[०-९\-]+\|\|", "॥", extra["devanagari"]).replace(" |", " ।"),
                                "iast": re.sub(r"\|\|[0-9\-]+\|\|", "", extra["iast"]).strip(), "en": extra["en"],
                                "note": "Printed in some editions as an extra opening verse (13.0)."}
    total += len(verses)
    dump(os.path.join(out, "gita", f"ch-{c:02d}.json"), {"chapter": c, "verses": verses})
    sa, tr, en = CH[c-1]
    chapters.append({"n": c, "sa": sa, "translit": tr, "en": en, "verses": len(verses)})
dump(os.path.join(out, "gita", "chapters.json"), chapters)
print("gita verses", total)

# ---------------- Ramayana ----------------
KANDAS = [("bala","Bala Kanda","बालकाण्ड","balakanda"),("ayodhya","Ayodhya Kanda","अयोध्याकाण्ड","ayodhyakanda"),
          ("aranya","Aranya Kanda","अरण्यकाण्ड","aranyakanda"),("kishkindha","Kishkindha Kanda","किष्किन्धाकाण्ड","kishkindakanda"),
          ("sundara","Sundara Kanda","सुन्दरकाण्ड","sundarakanda"),("yuddha","Yuddha Kanda","युद्धकाण्ड",None),
          ("uttara","Uttara Kanda","उत्तरकाण्ड",None)]
def clean_html(s):
    s = re.sub(r'<span class="footnote-tooltip[^"]*">.*?</span></span>', "", s, flags=re.S)
    s = re.sub(r"<br\s*/?>", "\n", s)
    s = re.sub(r"<[^>]+>", "", s)
    s = H.unescape(s)
    s = re.sub(r"[ \t]+", " ", s)
    s = re.sub(r"\n{3,}", "\n\n", s)
    return s.strip()
kidx = []
for bi, (slug, en, sa, cl) in enumerate(KANDAS, 1):
    cantos, missing = [], []
    bdir = os.path.join(ro, str(bi))
    if os.path.isdir(bdir):
        files = sorted([f for f in os.listdir(bdir) if f.endswith(".html")], key=lambda x: int(x[:-5]))
        for f in files:
            n = int(f[:-5])
            raw = open(os.path.join(bdir, f), encoding="utf-8").read()
            h1 = re.search(r'<h1[^>]*>(.*?)</h1>', raw, re.S).group(1)
            if ">GPT<" in h1 or "Generated from prose" in raw:
                missing.append(n); continue
            title = clean_html(h1)
            title = re.sub(r"^\d+\.\d+\s*[—-]\s*", "", title).rstrip(".")
            m = re.search(r'<div class="rmy-content"[^>]*>(.*?)</div>', raw, re.S)
            text = clean_html(m.group(1)) if m else ""
            cantos.append({"n": n, "title": title, "text": text})
    sanskrit = []
    if cl:
        p = os.path.join(cltk, "ramayana", f"{cl}_sanskrit.txt")
        for i, line in enumerate(open(p, encoding="utf-8").read().splitlines(), 1):
            line = line.strip()
            if not line: continue
            line = re.sub(r"\s*।।\s*$", " ॥", line).replace(" । ", " ।\n")
            sanskrit.append({"n": len(sanskrit) + 1, "devanagari": line})
    dump(os.path.join(out, "ramayana", f"{slug}.json"), {"slug": slug, "book": bi, "en": en, "sa": sa,
         "cantos": cantos, "missingCantos": missing, "sanskrit": sanskrit})
    kidx.append({"slug": slug, "book": bi, "en": en, "sa": sa, "cantos": len(cantos),
                 "cantoNumbers": [c["n"] for c in cantos], "missingCantos": missing, "sanskritVerses": len(sanskrit)})
    print("ramayana", slug, len(cantos), "missing", len(missing), "sanskrit", len(sanskrit))
dump(os.path.join(out, "ramayana", "kandas.json"), kidx)

# ---------------- Mahabharata ----------------
PARVAS = [("adi","Adi Parva","आदिपर्व"),("sabha","Sabha Parva","सभापर्व"),("vana","Vana Parva","वनपर्व"),("virata","Virata Parva","विराटपर्व"),
 ("udyoga","Udyoga Parva","उद्योगपर्व"),("bhishma","Bhishma Parva","भीष्मपर्व"),("drona","Drona Parva","द्रोणपर्व"),("karna","Karna Parva","कर्णपर्व"),
 ("shalya","Shalya Parva","शल्यपर्व"),("sauptika","Sauptika Parva","सौप्तिकपर्व"),("stri","Stri Parva","स्त्रीपर्व"),("shanti","Shanti Parva","शान्तिपर्व"),
 ("anushasana","Anushasana Parva","अनुशासनपर्व"),("ashvamedhika","Ashvamedhika Parva","आश्वमेधिकपर्व"),("ashramavasika","Ashramavasika Parva","आश्रमवासिकपर्व"),
 ("mausala","Mausala Parva","मौसलपर्व"),("mahaprasthanika","Mahaprasthanika Parva","महाप्रास्थानिकपर्व"),("svargarohana","Svargarohana Parva","स्वर्गारोहणपर्व")]
ROMAN = {"I":1,"V":5,"X":10,"L":50,"C":100,"D":500,"M":1000}
def roman(s):
    t = 0
    for i, ch in enumerate(s):
        v = ROMAN[ch]
        t += -v if i + 1 < len(s) and ROMAN[s[i+1]] > v else v
    return t
def paras(block):
    ps = [re.sub(r"\s*\n\s*", " ", p).strip() for p in re.split(r"\n\s*\n", block)]
    return [p for p in ps if p]
pidx = []
for pi, (slug, en, sa) in enumerate(PARVAS, 1):
    raw = open(os.path.join(kmg, f"{pi:02d}.txt"), encoding="utf-8", errors="replace").read().replace("\r", "")
    lines = raw.split("\n")
    marks = []
    if re.search(r"^SECTION [IVXLCDM]+\s*$", raw, re.M):
        for i, l in enumerate(lines):
            m = re.match(r"^SECTION ([IVXLCDM]+)\s*$", l)
            if m: marks.append((i, roman(m.group(1))))
    else:
        exp = 1
        for i, l in enumerate(lines):
            if l.strip() == str(exp) and (i == 0 or lines[i-1].strip() == "" or not lines[i-1].strip().endswith(",")):
                marks.append((i, exp)); exp += 1
    sections = []
    for k, (i, n) in enumerate(marks):
        end = marks[k+1][0] if k + 1 < len(marks) else len(lines)
        body = "\n".join(lines[i+1:end])
        body = re.split(r"\n\s*(?:The End|FOOTNOTES|Footnotes)\s*\n", body)[0]
        ps = paras(body)
        if ps: sections.append({"n": n, "paras": ps})
    dump(os.path.join(out, "mahabharata", f"{slug}.json"), {"slug": slug, "book": pi, "en": en, "sa": sa, "sections": sections})
    pidx.append({"slug": slug, "book": pi, "en": en, "sa": sa, "sections": len(sections)})
    print("mbh", slug, len(sections), sum(len(" ".join(s["paras"]).split()) for s in sections))
dump(os.path.join(out, "mahabharata", "parvas.json"), pidx)
