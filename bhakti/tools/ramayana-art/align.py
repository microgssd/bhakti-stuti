import json, unicodedata, re, collections
from scan import scan
D="/home/claude/bhakti/data/ramayana"
EN={"rama":"Rama","raghu":"Rama","lakshman":"Laks","sita":"Sita","maithil":"Sita","janak":"Sita","bharat":"Bharata","dasaratha":"Dasha","kaikeyi":"Kaikeyi","kausalya":"Kausalya","hanuman":"Hanuman","sugriva":"Sugriva","bali":"Vali","angad":"Angada","jambavan":"Jambavan","ravan":"Ravana","vibhishan":"Vibhish","kumbhakarna":"Kumbha","indrajit":"Indrajit","meghanad":"Indrajit","surpanakha":"Shurpa","maricha":"Maricha","jatayu":"Jatayu","sabari":"Shabari","agastya":"Agastya","viradha":"Viradha","khara":"Khara","kabandha":"Kabandha","lanka":"LANKA","sea":"SEA","ocean":"SEA","bridge":"BRIDGE","brahma":"Brahma","indra":"Indra","prahasta":"Prahasta","mandodari":"Mandodari","trijata":"Trijata","aksha":"Aksha","pushpak":"Pushpaka","garud":"Garuda","fire":"FIRE","battle":"WAR","fight":"WAR","weep":"GRIEF","lament":"GRIEF","grief":"GRIEF"}
def norm(s): return unicodedata.normalize("NFKD",s).encode("ascii","ignore").decode().lower()
def en_feats(c):
    t=norm(c["title"]+" "+(" ".join(c["text"]) if isinstance(c["text"],list) else str(c["text"])))
    cnt=collections.Counter()
    for k,v in EN.items(): 
        n=t.count(k)
        if n: cnt[v]+=n
    return cnt
def sim(a,b):
    ka=set(x for x,_ in a.most_common(6)); kb=set(x for x,_ in b)
    return len(ka&kb)/max(1,len(ka|kb))
STOP=set("the of and to a in his her by at is on with s".split())
def toks(t): return set(w for w in re.findall(r"[a-z]+",norm(t)) if w not in STOP and len(w)>2)
def align(k):
    import importlib
    g=json.load(open(f"{D}/{k}.json"))["cantos"]
    s=scan(k)
    T=[toks(t) for _,t,_ in getattr(importlib.import_module("specs_"+k),k.upper())]
    A=[en_feats(c) for c in g]; B=[c for _,_,c in s]
    n,m=len(A),len(B)
    import math
    # DP: each canto maps to a sarga, monotonic non-decreasing
    NEG=-1e9
    dp=[[NEG]*m for _ in range(n)]; bk=[[0]*m for _ in range(n)]
    for i in range(n):
        for j in range(m):
            pos=-abs(g[i]["n"]-(j+1))*0.06
            tt=toks(g[i]["title"]); tj=len(tt&T[j])/max(1,len(tt|T[j]))
            sc=sim(A[i],B[j])+2*tj+pos
            if i==0: dp[i][j]=sc; continue
            best=NEG;bj=0
            for jj in range(max(0,j-6),j+1):
                if dp[i-1][jj]>best: best=dp[i-1][jj]; bj=jj
            dp[i][j]=best+sc; bk[i][j]=bj
    j=max(range(m),key=lambda x:dp[n-1][x]); res=[0]*n
    for i in range(n-1,-1,-1):
        res[i]=j; j=bk[i][j]
    return {g[i]["n"]: s[res[i]][0] for i in range(n)}
if __name__=="__main__":
    out={}
    for k in ["aranya","sundara","yuddha"]:
        mp=align(k); out[k]=mp
        g=json.load(open(f"{D}/{k}.json"))["cantos"]
        print(k, [(c["n"],c["title"][:22],mp[c["n"]]) for c in g][::6])
    json.dump(out,open("canto_map.json","w"))
