import json,re
d=json.load(open("dutt_parsed.json"))
V={'I':1,'V':5,'X':10,'L':50,'C':100}
def rom(s):
    s=s.upper(); t=0
    for i,c in enumerate(s):
        if c not in V: return None
        t+= -V[c] if i+1<len(s) and V.get(s[i+1],0)>V[c] else V[c]
    return t
out={}
for k,secs in d.items():
    flat=[]
    for x in secs:
        cur={"label":x["label"],"paras":[]}
        for p in x["paras"]:
            m=re.match(r"^\s*SECTION\s+([IVXLC]+)\.?\s*$",p)
            if m and len(p)<40: flat.append(cur); cur={"label":"Section "+m.group(1),"paras":[]}
            else: cur["paras"].append(p)
        flat.append(cur)
    labs=[]
    for x in flat:
        m=re.search(r"Section\s+([A-Za-z0-9]+)",x["label"].replace("Secti0n","Section"))
        labs.append(rom(m.group(1)) if m else None)
    N=len(flat); M=max([l for l in labs if l]+[N])+2
    INF=1e9
    # dp[i][n]: min cost assigning section i number n
    dp=[[INF]*(M+1) for _ in range(N)]; bk=[[0]*(M+1) for _ in range(N)]
    for n in range(1,M+1): dp[0][n]=(0 if labs[0]==n else 1)+0.6*(n-1)
    for i in range(1,N):
        best=INF; arg=0
        for n in range(1,M+1):
            # best over m<n of dp[i-1][m]+0.6*(n-m-1)
            c=dp[i-1][n-1] if n-1>=1 else INF
            # running min of dp[i-1][m]-0.6*m
            if n-1>=1:
                v=dp[i-1][n-1]+0.6*(n-1)  # store as dp-?; simple O(M^2) instead
        for n in range(2,M+1):
            for m in range(max(1,n-4),n):
                c=dp[i-1][m]+0.6*(n-m-1)+(0 if labs[i]==n else 1)
                if c<dp[i][n]: dp[i][n]=c; bk[i][n]=m
    n=min(range(1,M+1),key=lambda n:dp[N-1][n]); nums=[0]*N
    for i in range(N-1,-1,-1): nums[i]=n; n=bk[i][n]
    out[k]=[{"n":nums[i],"label":labs[i],"paras":flat[i]["paras"]} for i in range(N)]
    bad=[(i+1,labs[i],nums[i]) for i in range(N) if labs[i]!=nums[i]]
    gaps=[nums[i]-1 for i in range(1,N) if nums[i]!=nums[i-1]+1]
    print(k,N,"last",nums[-1],"relabel",bad,"gaps",gaps)
json.dump(out,open("dutt_numbered.json","w"),ensure_ascii=False)
