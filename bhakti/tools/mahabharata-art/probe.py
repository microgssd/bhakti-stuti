import json, collections, sys
from names import CRE, norm
B="/home/claude/bhakti/data/mahabharata"
k=sys.argv[1]; d=json.load(open(f"{B}/{k}.json"))
for s in d["sections"][int(sys.argv[2]):int(sys.argv[3])]:
    t=norm(" ".join(s["paras"]))
    c=collections.Counter()
    for r,n in CRE: c[n]+=len(r.findall(t))
    sub = s["paras"][0][:40] if s["paras"][0].startswith("(") else ""
    print(s["n"], sub, [ (a,b) for a,b in c.most_common(5) if b], len(t)//1000)
