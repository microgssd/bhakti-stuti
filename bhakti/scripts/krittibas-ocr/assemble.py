# Turns per-page OCR into Krittibas kandas and sections (palas), dropping headers, footnotes and the editor's notes.
import sys, json, glob, re, difflib, collections
sys.path.insert(0, "/tmp/kb")
from lines import page_lines

KANDAS = [("bala", "আদিকাণ্ড"), ("ayodhya", "অযোধ্যাকাণ্ড"), ("aranya", "অরণ্যকাণ্ড"), ("kishkindha", "কিষ্কিন্ধ্যাকাণ্ড"),
          ("sundara", "সুন্দরাকাণ্ড"), ("yuddha", "লঙ্কাকাণ্ড"), ("uttara", "উত্তরাকাণ্ড")]
BN_DIGIT = "০১২৩৪৫৬৭৮৯"
FOOT = re.compile(r"^\s*[\(\[]\s*[০-৯>]\s*[\)\]]")
MARK = re.compile(r"\s*[\(\[]\s*[০-৯>২৩]{1,2}\s*[\)\]]\s*")

def bengali_ratio(s):
    letters = [c for c in s if not c.isspace()]
    return sum(1 for c in letters if "ঀ" <= c <= "৿") / max(1, len(letters))

def header_scores(text):
    """How well a running header matches each kanda name (0..1)."""
    t = re.sub(r"[^\u0980-\u09FF]", "", text)
    out = {}
    for slug, name in KANDAS:
        best = 0
        for i in range(max(1, len(t) - 3)):
            best = max(best, difflib.SequenceMatcher(None, t[i:i + len(name)], name).ratio())
        out[slug] = best
    return out


def clean_line(s):
    s = MARK.sub(" ", s)
    s = s.replace("।॥", "॥").replace("॥।", "॥").replace("।।", "॥").replace("!", "").replace("\"", "").replace("'", "")
    s = re.sub(r"\s+([।॥,])", r" \1", s)       # keep a space before danda, as the book prints
    s = re.sub(r"\s{2,}", " ", s).strip()
    return s

def page_blocks(path):
    d, ls = page_lines(path)
    header_kanda = None
    out = []  # (kind, text)
    for col in (0, 1):
        rows = sorted([l for l in ls if l["col"] == col], key=lambda l: l["top"])
        body = []
        for l in rows:
            if l["top"] < 1180:                  # running header / page number
                sc = header_scores(l["text"])
                if header_kanda is None or max(sc.values()) > max(header_kanda.values()): header_kanda = sc
                continue
            body.append(l)
        # footnotes: from the first "(১) …" line, the separator rule, or the tighter-leaded block at the bottom
        cut = len(body)
        gaps0 = [b["top"] - a["top"] for a, b in zip(body, body[1:])]
        norm0 = sorted(gaps0)[len(gaps0) // 2] if gaps0 else 160
        for i, l in enumerate(body):
            t = l["text"]
            junk = l["h"] < 60 or bengali_ratio(t) < 0.5 or t.count("ে") > len(t) * 0.25
            gloss = ("—" in t or "--" in t or ";" in t) and not re.search(r"[।॥]\s*$", t)
            tight = i > len(body) * 0.5 and i > 0 and body[i]["top"] - body[i - 1]["top"] < norm0 * 0.75
            if FOOT.match(t) or (i > 3 and (junk or gloss or tight)):
                cut = i; break
        body = body[:cut]
        while body and not re.search(r"[।॥]\s*$", clean_line(body[-1]["text"])):
            body.pop()
        if not body: continue
        gaps = [b["top"] - a["top"] for a, b in zip(body, body[1:])]
        normal = sorted(gaps)[len(gaps) // 2] if gaps else 160
        lefts = sorted(l["left"] for l in body)
        margin = lefts[len(lefts) // 4]
        width = max(1, max(l["left"] for l in body) - margin) + 600
        ends = lambda x: re.search(r"[।॥,?]\s*[-—“”]?\s*$", clean_line(x["text"])) is not None
        i = 0
        while i < len(body):
            j = i
            while j < len(body) and not ends(body[j]) and j - i < 5: j += 1
            run = body[i:j]
            if run and (j == len(body) or ends(body[j])) and len(run) <= 5:
                before = body[i]["top"] - body[i - 1]["top"] if i > 0 else 9999
                indented = any(x["left"] - margin > width * 0.08 for x in run)
                if before > normal * 1.3 or (i == 0 and indented):
                    txt = " ".join(clean_line(x["text"]) for x in run).strip()
                    if txt and bengali_ratio(txt) > 0.6: out.append(("head", txt))
                    i = j; continue
            c = clean_line(body[i]["text"])
            if c and bengali_ratio(c) > 0.7: out.append(("verse", c))
            i += 1
    return header_kanda, out

if __name__ == "__main__":
    files = sorted(glob.glob("/tmp/kb/out/*.json"))
    for f in files[int(sys.argv[1]):int(sys.argv[2])]:
        k, blocks = page_blocks(f)
        print("==", f[-9:-5], k, len(blocks))
        for kind, t in blocks[:8]: print("  ", kind, t[:80])
