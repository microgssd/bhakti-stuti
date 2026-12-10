import json, sys, re
from names import norm
B="/home/claude/bhakti/data/mahabharata"
p=sys.argv[1]; kws=sys.argv[2:]
d=json.load(open(f"{B}/{p}.json"))
res=[]
for s in d["sections"]:
    t=norm(" ".join(s["paras"]))
    sc=[len(re.findall(k,t)) for k in kws]
    if all(sc): res.append((sum(sc),s["n"],sc))
print(p, kws, sorted(res,reverse=True)[:6])
