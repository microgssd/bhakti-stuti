import json, re, math, sys
from collections import Counter
from align import D, score_matrix, align
B="/home/claude/bhakti/data/ramayana"
VEC=json.load(open(f"{B}/vectors.json"))
STOPW=set("the and of to in his he that a with by thou is was as for him on her it all be at this unto from i which thy not have my o are they had me thee so by were their them an or said one who then when be".split())
def toks(t):
    return [w for w in re.findall(r"[a-z]{3,}", t.lower()) if w not in STOPW]
def eng_matrix(k, nsarga):
    g=json.load(open(f"{B}/{k}.json"))["cantos"]
    cmap=VEC[k].get("canto",{})
    docs_d=[Counter(toks(" ".join(x["paras"]))) for x in D[k]]
    docs_g=[(cmap.get(str(c["n"])) if cmap else c["n"], Counter(toks(c["text"] if isinstance(c["text"],str) else " ".join(c["text"])))) for c in g if "Missing" not in c["title"]]
    N=len(docs_d)+len(docs_g); df=Counter()
    for d in docs_d: df.update(d.keys())
    for _,d in docs_g: df.update(d.keys())
    idf={w:math.log(N/(1+c)) for w,c in df.items()}
    def vec(d):
        v={w:(1+math.log(c))*idf[w] for w,c in d.items() if idf[w]>0.5}
        n=math.sqrt(sum(x*x for x in v.values())) or 1
        return {w:x/n for w,x in v.items()}
    vd=[vec(d) for d in docs_d]
    M=[[0.0]*nsarga for _ in docs_d]
    for s,dg in docs_g:
        if not s: continue
        vg=vec(dg)
        for i,v in enumerate(vd):
            sim=sum(x*vg.get(w,0) for w,x in v.items())
            M[i][s-1]=max(M[i][s-1],sim)
    for i in range(len(M)):
        mx=max(M[i]) or 1
        M[i]=[x/mx for x in M[i]]
    return M
out={}
for k in D:
    Mn=score_matrix(k)
    if k!="uttara":
        Me=eng_matrix(k,len(Mn[0]))
        # sargas Griffith covers: rely mostly on English; else names
        covered=[any(Me[i][j]>0 for i in range(len(Me))) for j in range(len(Mn[0]))]
        M=[[ (0.65*Me[i][j]+0.35*Mn[i][j]) if covered[j] else Mn[i][j]*0.9 for j in range(len(Mn[0]))] for i in range(len(Mn))]
    else: M=Mn
    r=align(M); out[k]=r
    extra=[i for i,v in r.items() if not v]; two=[(i,v) for i,v in r.items() if len(v)==2]
    used=set(x for v in r.values() for x in v); unm=[j for j in range(1,len(M[0])+1) if j not in used]
    weak=[(i,v[0],round(M[i-1][v[0]-1],2)) for i,v in sorted(r.items()) if v and M[i-1][v[0]-1]<0.45]
    # how often is match the row argmax
    argok=sum(1 for i,v in r.items() if v and max(range(len(M[0])),key=lambda j:M[i-1][j])+1 in v)
    print(k,len(M),"x",len(M[0]),"extra",sorted(extra),"two",two,"unmatched",unm,"argmax-agree",argok,"/",sum(1 for v in r.values() if v),"weak",weak[:12])
json.dump(out,open("dutt_map.json","w"))
