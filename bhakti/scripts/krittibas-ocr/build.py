# Builds data/ramayana/krittibas.json from the OCR pages: kanda assignment, sections, conservative corrections.
import sys, json, glob, re, collections, difflib
sys.path.insert(0, "/tmp/kb")
from assemble import page_blocks, KANDAS

STEMS = {"bala": "আদি", "ayodhya": "অযোধ্যা", "aranya": "অরণ্য", "kishkindha": "কিষ্কিন্ধ্যা", "sundara": "সুন্দর", "yuddha": "লঙ্কা", "uttara": "উত্তর"}
SLUGS = [k for k, _ in KANDAS]
def bengali_ratio_t(s):
    t=[c for c in s if not c.isspace()]
    return sum(1 for c in t if '\u0980'<=c<='\u09FF')/max(1,len(t))

def stem_scores(text):
    t = re.sub(r"[^ঀ-৿]", "", text).replace("কাণ্ড", "").replace("কাও", "").replace("কাণ", "")
    out = {}
    for slug, st in STEMS.items():
        best = 0
        for i in range(max(1, len(t) - 1)):
            best = max(best, difflib.SequenceMatcher(None, t[i:i + len(st)], st).ratio())
        out[slug] = best
    return out

# ---- 1. read pages
pages = []
for f in sorted(glob.glob("/tmp/kb/out/*.json")):
    n = int(f[-9:-5])
    d = json.load(open(f))
    # header text = lines near the top of the page
    from lines import page_lines
    _, ls = page_lines(f)
    head = " ".join(l["text"] for l in ls if l["top"] < 1180)
    _, blocks = page_blocks(f)
    # a kanda title page has the kanda name as a large heading
    big = " ".join(l["text"] for l in ls if l["h"] > 180)
    pages.append(dict(n=n, head=head, big=big, blocks=blocks))

# ---- 2. assign kandas in book order (monotonic best path)
FIRST_TEXT_PAGE = int(sys.argv[1]) if len(sys.argv) > 1 else 21
body = [p for p in pages if p["n"] >= FIRST_TEXT_PAGE and p["blocks"]]
S = len(SLUGS)
score = []
for p in body:
    sc = stem_scores(p["head"] + " " + p["big"])
    score.append([sc[s] if sc[s] >= 0.5 else 0 for s in SLUGS])
INF = -1e9
best = [[INF] * S for _ in body]; back = [[0] * S for _ in body]
for k in range(S): best[0][k] = score[0][k] - (0.3 * k)
for i in range(1, len(body)):
    for k in range(S):
        prev = max(range(k + 1), key=lambda j: best[i - 1][j])
        best[i][k] = best[i - 1][prev] + score[i][k] - (0.8 if prev != k else 0)
        back[i][k] = prev
k = max(range(S), key=lambda j: best[-1][j]); path = [k]
for i in range(len(body) - 1, 0, -1):
    k = back[i][k]; path.append(k)
path.reverse()
for p, k in zip(body, path): p["kanda"] = SLUGS[k]
starts = {}
for p in body: starts.setdefault(p["kanda"], p["n"])
print("kanda start pages:", starts)

# ---- 3. sections
kandas = {s: [] for s in SLUGS}
for p in body:
    secs = kandas[p["kanda"]]
    merged = []
    for kind, t in p["blocks"]:
        if kind == "head" and merged and merged[-1][0] == "head": merged[-1] = ("head", merged[-1][1] + " " + t)
        else: merged.append((kind, t))
    for kind, t in merged:
        if kind == "head" and len(re.findall(r"[\u0995-\u09B9]", t)) < 6:   # junk "title": keep nothing
            continue
        if kind == "head" or not secs:
            secs.append({"title": t if kind == "head" else "", "lines": []})
            if kind == "head": continue
        secs[-1]["lines"].append(t)

# ---- 4. corrections
def fix_line(s):
    s = re.sub(r"(^|\s)[গপ্]রী(?=রাম|হরি|কৃষ্ণ|মতী)", r"\1শ্রী", s)   # শ্রী often misread
    s = re.sub(r"(^|[\s\-“(])(?:[পগমণদভসলজ](?:্র)?|স্র)ী(?=রাম|হরি)", r"\1শ্রী", s)
    s = s.replace("দ্রীরাম", "শ্রীরাম").replace("ভীরাম", "শ্রীরাম").replace("প্ীরাম", "শ্রীরাম")
    s = re.sub(r"(?<=[ঀ-৿])।(?=\s+\S)", "া", s)      # mid-line danda → aa-kar
    s = re.sub(r"(?<=[ঀ-৿])1(?=[\s,।॥]|$)", "া", s)   # digit 1 misread for aa-kar
    s = re.sub(r"(?<=[\u0980-\u09FF])।(?=[\u0980-\u09FF])", "া", s)   # danda inside a word = aa-kar
    s = s.replace("৷", "।").replace(" ।", " ।")
    s = re.sub(r"[\(\)\[\]₹£©®°§/\\|<>]", "", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s

for secs in kandas.values():
    for sec in secs:
        sec["title"] = fix_line(sec["title"]).rstrip("।").strip()
        sec["lines"] = [fix_line(l) for l in sec["lines"] if fix_line(l)]

TOKEN = re.compile(r"[ঀ-৥ৰ-৿‌‍]+")
freq = collections.Counter(w for secs in kandas.values() for sec in secs for l in sec["lines"] for w in TOKEN.findall(l))
CONFUSE = [("ফ", "ক"), ("ন", "ব"), ("ন", "ল"), ("র", "ব"), ("স", "ম"), ("দ", "ছ"), ("দ", "দ্ব"), ("ঞ", "এ"), ("ট", "উ"), ("প", "গ"),
           ("ন্ম", "হ্ম"), ("শ", "ল"), ("ছ", "হ"), ("য", "ষ"), ("ধ", "ব"), ("ভ", "ড"), ("ঢ", "ট"), ("ত্ব", "ত্ত"), ("ব্র", "ত্র"), ("ক্র", "ক্ত"), ("্‌", "")]
def variants(w):
    for a, b in CONFUSE:
        for x, y in ((a, b), (b, a)):
            i = w.find(x)
            while i >= 0:
                yield w[:i] + y + w[i + len(x):]
                i = w.find(x, i + 1)
LEX = set(open("/tmp/kb/lexicon.txt", encoding="utf-8").read().split())
changes = collections.Counter()
fixmap = {}
for w, c in freq.items():
    if c > 3 or len(w) < 3 or w in LEX: continue        # real dictionary words are never "corrected"
    cands = [(freq[v], v) for v in set(variants(w)) if freq[v] >= max(8, 6 * c)]
    if not cands: continue
    cands.sort(reverse=True)
    if len(cands) == 1 or cands[0][0] >= 4 * cands[1][0]:
        tgt = cands[0][1]
        if tgt in LEX or cands[0][0] >= 40: fixmap[w] = tgt
# systematic misreads of this typeface: fix even dictionary words when the other form dominates the book
STRONG = [("ফ", "ক"), ("দ্ব", "দ"), ("ছ", "হ")]
for w, c in freq.items():
    if w in fixmap or c > 15: continue
    for a, b in STRONG:
        if a not in w: continue
        v = w.replace(a, b)
        if v != w and freq[v] >= max(20, 10 * c) and (v in LEX or freq[v] >= 40):
            fixmap[w] = v; break
# ক printed in this typeface is often read as ফ: switch when the ক form is clearly the book's usual spelling
REAL_PH = ("ফুল", "ফল", "ফির", "ফের", "ফেল", "ফাট", "ফণ", "ফাঁ", "ফুক", "ফোঁ", "ফুট", "ফাল্গুন", "ফাগ", "ফিঙ", "ফুৎ", "ফটক", "ফেনা", "ফুকার")
for w, c in list(freq.items()):
    if "ফ" not in w or w in fixmap: continue
    v = w.replace("ফ", "ক")
    if any(w.startswith(r) for r in REAL_PH) and not (freq[v] >= 2 * c and v in LEX): continue
    if freq[v] > 0 or v in LEX:
        fixmap[w] = v
def apply(l):
    def rep(m):
        w = m.group(0); r = fixmap.get(w)
        if r: changes[(w, r)] += 1
        return r or w
    return TOKEN.sub(rep, l)
for secs in kandas.values():
    for sec in secs:
        sec["lines"] = [apply(l) for l in sec["lines"]]
        sec["title"] = apply(sec["title"])
print("word corrections:", sum(changes.values()), "distinct:", len(changes))
for (a, b), n in changes.most_common(25): print("  ", a, "→", b, n)

# ---- 4b. titles that are mostly unreadable are blanked (the site then shows the first verse line)
def known(w): return w in LEX or freq[w] >= 5
for secs in kandas.values():
    for sec in secs:
        toks = TOKEN.findall(sec["title"])
        if not toks or sum(known(w) for w in toks) / len(toks) < 0.6 or bengali_ratio_t(sec["title"]) < 0.85:
            sec["title"] = ""
# ---- quality report
alltok = [w for secs in kandas.values() for sec in secs for l in sec["lines"] for w in TOKEN.findall(l)]
unk = [w for w in alltok if not known(w)]
print(f"tokens {len(alltok)}  unrecognised {len(unk)} ({100*len(unk)/len(alltok):.1f}%)")
# ---- 5. write
TITLES = {"bala": "আদিকাণ্ড", "ayodhya": "অযোধ্যাকাণ্ড", "aranya": "অরণ্যকাণ্ড", "kishkindha": "কিষ্কিন্ধ্যাকাণ্ড", "sundara": "সুন্দরাকাণ্ড", "yuddha": "লঙ্কাকাণ্ড", "uttara": "উত্তরাকাণ্ড"}
out = {"source": "সচিত্র কৃত্তিবাসী রামায়ণ (Indian Press, 1932) — OCR; verse only, editor's notes and illustrations omitted", "kandas": {}}
for slug, secs in kandas.items():
    joined = []
    for s_ in secs:
        if joined and len(s_["lines"]) < 6:
            joined[-1]["lines"] += s_["lines"]           # too short to be a real section: part of the previous one
        else: joined.append(s_)
    secs = [s for s in joined if len(s["lines"]) >= 2]
    if not secs: continue
    out["kandas"][slug] = {"title": TITLES[slug], "sections": [{"n": i + 1, "title": s["title"], "text": "\n".join(s["lines"])} for i, s in enumerate(secs)]}
    print(f"{slug:11} {len(secs):4} sections {sum(len(s['lines']) for s in secs):6} lines")
json.dump(out, open(sys.argv[2] if len(sys.argv) > 2 else "/tmp/kb/krittibas.json", "w"), ensure_ascii=False)
