import re, json, html, glob, os
KMAP = [("bala","balakandam"),("ayodhya","ayodhyakandam"),("aranya","aranya-kandam"),("kishkindha","kishkindha-kandam"),
        ("sundara","sundara-kandam"),("yuddha","yuddhakandam"),("uttara","uttarakandam")]
def clean(s):
    s = re.sub(r'<a class="headerlink".*?</a>', "", s, flags=re.S)
    s = re.sub(r'<sup.*?</sup>', "", s, flags=re.S)
    s = re.sub(r"<br\s*/?>", "\n", s)
    s = re.sub(r"<[^>]+>", "", s)
    s = html.unescape(s)
    s = re.sub(r"[ \t ]+", " ", s)
    return s.strip()
out = {}
for slug, pre in KMAP:
    pages = []
    for f in glob.glob(f"raw/{pre}-part-*.html"):
        s = open(f, encoding="utf-8").read()
        ch = int(re.search(r'<h1 id="chapter-(\d+)', s).group(1))
        pages.append((ch, f, s))
    pages.sort()
    secs = []
    for ch, f, s in pages:
        # main article
        art = s[s.find("<h1 id=\"chapter-"):]
        end = re.search(r'</article>|<footer|<nav class="md-footer', art)
        if end: art = art[:end.start()]
        parts = re.split(r'(<h2 id="[^"]*"[^>]*>.*?</h2>)', art, flags=re.S)
        for i in range(1, len(parts), 2):
            label = clean(parts[i])
            body = parts[i+1]
            # remove footnotes block
            body = re.split(r'<div class="footnote"', body)[0]
            paras = [clean(p) for p in re.findall(r"<p[^>]*>(.*?)</p>", body, re.S)]
            paras = [p for p in paras if p and not re.fullmatch(r"[\d\s\.\*]+", p)]
            secs.append({"label": label, "paras": paras, "page": os.path.basename(f)})
    out[slug] = secs
    print(slug, len(secs), [x["label"] for x in secs[:2]], [x["label"] for x in secs[-2:]], sum(len(" ".join(x["paras"])) for x in secs))
json.dump(out, open("dutt_parsed.json","w"), ensure_ascii=False)
