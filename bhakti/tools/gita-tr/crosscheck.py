"""Cross-checks each drafted meaning against its own Sanskrit verse:
1. speaker lines (X उवाच) must appear as a speaker tag in both translations, and no tag may be invented;
2. every name of address in the Sanskrit (पार्थ, कौन्तेय, ...) must appear in both translations;
3. length sanity: translation not far shorter/longer than the Sanskrit."""
import json, re, glob
SPK = {"धृतराष्ट्र": ("धृतराष्ट्र", "ধৃতরাষ্ট্র"), "सञ्जय": ("संजय", "সঞ্জয়"), "अर्जुन": ("अर्जुन", "অর্জুন"), "श्रीभगवान": ("श्रीभगवान", "শ্রীভগবান")}
VOC = {"पार्थ": ("पार्थ","পার্থ"), "कौन्तेय": ("कौन्तेय","কৌন্তেয়"), "भारत": ("भारत","ভারত"), "महाबाहो": ("महाबाह","মহাবাহু"), "परन्तप": ("परंतप","পরন্তপ"),
       "धनञ्जय": ("धनञ्जय","ধনঞ্জয়"), "केशव": ("केशव","কেশব"), "जनार्दन": ("जनार्दन","জনার্দন"), "मधुसूदन": ("मधुसूदन","মধুসূদন"), "कुरुनन्दन": ("कुरुनन्दन","কুরুনন্দন"),
       "पाण्डव": ("पाण्डव","পাণ্ডব"), "भरतर्षभ": ("भरतश्रेष्ठ","ভরতশ্রেষ্ঠ"), "अनघ": ("निष्पाप","নিষ্পাপ"), "गुडाकेश": ("गुडाकेश","গুড়াকেশ"), "माधव": ("माधव","মাধব"),
       "वार्ष्णेय": ("वार्ष्णेय","বার্ষ্ণেয়"), "हृषीकेश": ("हृषीकेश","হৃষীকেশ"), "गोविन्द": ("गोविन्द","গোবিন্দ"), "अच्युत": ("अच्युत","অচ্যুত"), "कुरुश्रेष्ठ": ("कुरुश्रेष्ठ","কুরুশ্রেষ্ঠ")}
issues = []
for f in sorted(glob.glob("tools/gita-tr/ch*.txt")):
    c = int(f[-6:-4]); d = {v["ref"]: v for v in json.load(open(f"data/gita/ch-{c:02d}.json"))["verses"]}
    L = [l.strip() for l in open(f) if l.strip()]
    for i in range(0, len(L), 3):
        ref, hi, bn = L[i:i+3]; sa = d[ref]["devanagari"]
        for k, (h, b) in SPK.items():
            has = re.search(k + r"(?:\s*उवाच|ुवाच)", sa) is not None
            tag_h = re.search(h + r"\s*(बोले)", hi) is not None; tag_b = re.search(b + r"\s*বললেন", bn) is not None
            if has and not (tag_h and tag_b): issues.append((ref, "speaker missing", k))
            if not has and (tag_h or tag_b): issues.append((ref, "speaker invented", k))
        for k, (h, b) in VOC.items():
            if re.search(k + r"(?![\u0900-\u097F])", sa) and (h not in hi or b not in bn):
                issues.append((ref, "address", k, h in hi, b in bn))
        r = len(hi) / max(1, len(sa))
        if r < 0.8 or r > 4.5: issues.append((ref, "length ratio", round(r, 2)))
for x in issues: print(x)
print(len(issues), "flags")
