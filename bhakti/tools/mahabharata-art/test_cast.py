from lib import DEFS
from figures import figure, CAST
names=list(CAST)[list(CAST).index("krishna"):list(CAST).index("brahma")]
rows=(len(names)+9)//10
o=[f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 {rows*300}" width="1200" height="{rows*300}">',DEFS,'<rect width="100%" height="100%" fill="#F6EBD6"/>']
for i,n in enumerate(names):
    x=70+(i%10)*115; y=270+(i//10)*300
    o.append(figure(n,x,y,.85))
    o.append(f'<text x="{x}" y="{y+22}" font-size="12" text-anchor="middle" font-family="sans-serif">{n}</text>')
o.append('</svg>'); open("cast.svg","w").write("".join(o))
