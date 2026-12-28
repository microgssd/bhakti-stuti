"""Split the Wikisource wikitext into chapters and verses (Devanagari only)."""
import re, json, sys
t = open("wikisource/chanakyaniti-darpana.wiki", encoding="utf-8").read()
t = re.sub(r"</?poem>|\{\{[^}]*\}\}|\[\[[^\]]*\]\]|<[^>]+>", "", t)
# drop Bengali-script headings/lines
lines = [l for l in t.split("\n") if not re.search("[\u0980-\u09FF]", l) or re.search("[\u0900-\u097F]{3}", l)]
t = "\n".join(re.sub("[\u0980-\u09FF]+[^\u0900-\u097F\n]*", "", l) for l in lines)
ORD = ["प्रथम","द्वितीय","तृतीय","चतुर्थ","पञ्चम","षष्ठ","सप्तम","अष्टम","नवम","दशम","एकादश","द्वादश","त्रयोदश","चतुर्दश","पञ्चदश","षोडश","सप्तदश"]
DIG = str.maketrans("०१२३४५६७८९", "0123456789")
# chapter boundaries: heading lines "<ord>ोऽध्यायः" (possibly prefixed "(n)")
t = re.sub(r"इति\s*चाणक्यनीतिदर्पणे\s*\S*ऽध्यायः\s*॥\s*[०-९]+\s*॥", "", t)
heads = []
for m in re.finditer(r"^\s*(\S+?)ो\s?ऽध्यायः[\s.]*$", t, re.M):
    if m.group(1) in ORD and m.group(1) not in [h[1] for h in heads]: heads.append((m.start(), m.group(1)))
misc = t.find("प्रकीर्णश्लोकाः")
out = []
for i, (pos, name) in enumerate(heads):
    end = heads[i+1][0] if i+1 < len(heads) else (misc if misc > pos else len(t))
    body = t[pos:end]
    body = re.sub(r"इति\s*चाणक्यनीतिदर्पणे.*", "", body)
    body = body.split("\n", 1)[1] if "\n" in body else ""
    # verses end with ॥<num>॥ (num may be "1.10" etc)
    vs = re.findall(r"(.+?)॥\s*([०-९0-9.]+)\s*॥", body, re.S)
    verses = []
    for txt, num in vs:
        n = num.translate(DIG).split(".")[-1]
        txt = re.sub(r"[ \t]+", " ", txt.strip())
        txt = "\n".join(l.strip() for l in txt.split("\n") if l.strip())
        verses.append({"num": int(n), "sa": txt + " ॥"})
    out.append({"head": name, "verses": verses})
miscv = []
if misc > 0:
    for txt, num in re.findall(r"(.+?)॥\s*([०-९0-9.]+)\s*॥", t[misc+len("प्रकीर्णश्लोकाः"):], re.S):
        miscv.append({"num": int(num.translate(DIG).split(".")[-1]), "sa": "\n".join(l.strip() for l in txt.strip().split("\n") if l.strip()) + " ॥"})
json.dump({"chapters": out, "misc": miscv}, open("wikisource/parsed.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
for i, c in enumerate(out):
    nums = [v["num"] for v in c["verses"]]
    print(i+1, c["head"], len(nums), "seq-ok" if nums == list(range(1, len(nums)+1)) else f"NUMS {nums}")
print("misc", len(miscv), [v['num'] for v in miscv][:30])
