import json, re, unicodedata, math, sys
from collections import Counter
D=json.load(open("dutt_numbered.json"))
SA="/home/claude/bhakti/data/ramayana/sa"
# --- Devanagari -> ASCII
CONS={'क':'k','ख':'kh','ग':'g','घ':'gh','ङ':'n','च':'c','छ':'ch','ज':'j','झ':'jh','ञ':'n','ट':'t','ठ':'th','ड':'d','ढ':'dh','ण':'n','त':'t','थ':'th','द':'d','ध':'dh','न':'n','प':'p','फ':'ph','ब':'b','भ':'bh','म':'m','य':'y','र':'r','ल':'l','व':'v','श':'s','ष':'s','स':'s','ह':'h','ळ':'l'}
VOW={'अ':'a','आ':'a','इ':'i','ई':'i','उ':'u','ऊ':'u','ऋ':'r','ए':'e','ऐ':'ai','ओ':'o','औ':'au'}
SIGN={'ा':'a','ि':'i','ी':'i','ु':'u','ू':'u','ृ':'r','े':'e','ै':'ai','ो':'o','ौ':'au','ं':'n','ः':'','ँ':'n'}
def deva(w):
    o=[];i=0
    for ch in w:
        if ch in CONS: o.append(CONS[ch]+'a')
        elif ch in VOW: o.append(VOW[ch])
        elif ch in SIGN:
            if o and o[-1].endswith('a') and ch!='ं' and ch!='ः' and ch!='ँ': o[-1]=o[-1][:-1]+SIGN[ch]
            else: o.append(SIGN[ch])
        elif ch=='्':
            if o and o[-1].endswith('a'): o[-1]=o[-1][:-1]
    return ''.join(o)
def skel(s):
    s=unicodedata.normalize('NFD',s.lower()); s=''.join(c for c in s if unicodedata.category(c)!='Mn')
    s=s.replace('ç','s').replace('sh','s').replace('ch','c').replace('w','v').replace('x','ks')
    s=re.sub(r'([kgcjtdpb])h',r'\1',s)
    s=re.sub(r'[^a-z]','',s)
    s=re.sub(r'[aeiouy]','',s)  # drop vowels and y-glides
    s=re.sub(r'(.)\1+',r'\1',s)
    return s
STOP=set("""The And O Thou Thee Thy He She It They Them His Her Having Then Thereupon Hearing Being This That These Those
When What Who Whom Where While With Without For From In On At To By Of As Is Was Were Be Not No Nor But Or If So Yet
Thus Lord King Queen Brahmana Brāhmana Sir Reverend Then Saying Said Thereat Afterwards Seeing Beholding Like All One Two
Three Hundred Thousand My Me We Us Our You Your I Let May Shall Will Do Did Have Has Had Now Here There Again Even Verily
Section Gods God Heaven Earth Rākshasa Rākshasas Rakshasa Rakshasas Vānara Vānaras Monkeys Monkey Bears""".split())
def names(text):
    c=Counter()
    for m in re.finditer(r"(?<![.!?\"“‘'—]\s)(?<!^)\b([A-ZÇ][a-zāīūṛṇṭḍśṣçñṅ]+)", text):
        w=m.group(1)
        if w in STOP: continue
        k=skel(w)
        if len(k)>=3: c[k]+=1
    return c
def sarga_words(k):
    sa=json.load(open(f"{SA}/{k}.json"))["sargas"]
    out=[]
    for s in sa:
        ws=set()
        for v in s["verses"]:
            for w in re.findall(r"[ऀ-ॿ]+", v["sa"]):
                sk=skel(deva(w))
                if len(sk)>=3: ws.add(sk)
        out.append(ws)
    return out
def score_matrix(k):
    secs=D[k]; SW=sarga_words(k)
    DN=[names(" ".join(x["paras"])) for x in secs]
    # sarga-side df for idf
    allk=set(n for d in DN for n in d)
    pre={}
    def has(ws,n):
        return any(w.startswith(n) for w in ws)
    df={n:sum(1 for ws in SW if has(ws,n)) for n in allk}
    M=[[0.0]*len(SW) for _ in secs]
    for i,d in enumerate(DN):
        for n,cnt in d.items():
            if df[n]==0 or df[n]>len(SW)*0.5: continue
            w=math.log(len(SW)/df[n])*(1+math.log(cnt))
            for j,ws in enumerate(SW):
                if has(ws,n): M[i][j]+=w
        tot=sum(M[i]) or 1
    # normalise rows
    for i in range(len(M)):
        mx=max(M[i]) or 1
        M[i]=[x/mx for x in M[i]]
    return M
def align(M, band=None):
    n=len(M); m=len(M[0]); NEG=-1e9; G=-0.35
    dp=[[NEG]*(m+1) for _ in range(n+1)]; bk=[[None]*(m+1) for _ in range(n+1)]
    dp[0][0]=0
    for i in range(n+1):
        for j in range(m+1):
            if dp[i][j]==NEG: continue
            c=dp[i][j]
            def up(a,b,v,mv):
                if a<=n and b<=m and v>dp[a][b]: dp[a][b]=v; bk[a][b]=(i,j,mv)
            up(i+1,j+1,c+M[i][j] if i<n and j<m else NEG,"m")      # 1:1
            if i<n and j+1<m: up(i+1,j+2,c+(M[i][j]+M[i][j+1])*0.5+0.05,"m2")  # dutt covers 2 sargas
            if i<n: up(i+1,j,c+G,"xd")    # extra dutt section
            if j<m: up(i,j+1,c+G,"xs")    # sarga without dutt
    i,j=n,m; res={}; moves=[]
    while (i,j)!=(0,0):
        a,b,mv=bk[i][j]
        if mv=="m": res[a+1]=[b+1]
        elif mv=="m2": res[a+1]=[b+1,b+2]
        elif mv=="xd": res[a+1]=[]
        moves.append(mv); i,j=a,b
    return res
if __name__=="__main__":
    out={}
    for k in (sys.argv[1:] or D.keys()):
        M=score_matrix(k); r=align(M); out[k]=r
        extra=[i for i,v in r.items() if not v]; two=[(i,v) for i,v in r.items() if len(v)==2]
        offd=[(i,v[0]) for i,v in sorted(r.items()) if v and v[0]!=i]
        used=set(x for v in r.values() for x in v); unm=[j for j in range(1,len(M[0])+1) if j not in used]
        conf=[ (i,round(M[i-1][v[0]-1],2)) for i,v in sorted(r.items()) if v and M[i-1][v[0]-1]<0.5]
        print(k,len(M),"x",len(M[0]),"extra",extra,"two",two,"unmatched",unm,"offdiag",len(offd),offd[:12],"weak",conf[:15])
    json.dump(out,open("dutt_map.json","w"))
