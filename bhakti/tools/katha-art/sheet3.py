import sys,os,subprocess,glob
from PIL import Image,ImageDraw
from concurrent.futures import ThreadPoolExecutor
os.makedirs('/tmp/s3',exist_ok=True)
sl=sys.argv[2:]; W=480;H=280
def r(a):
    s,i=a; p=f'/tmp/s3/{s}{i}.png'; q=subprocess.run(['rsvg-convert','-w',str(W),f'out3/{s}/{i:03d}.svg','-o',p],capture_output=True,text=True)
    if q.stderr: print(s,i,q.stderr[:200])
    return p
jobs=[(s,i) for s in sl for i in range(1,7)]
with ThreadPoolExecutor(2) as ex: ps=list(ex.map(r,jobs))
im=Image.new('RGB',(W*3,(H+0)*2*len(sl)),'white'); d=ImageDraw.Draw(im)
for n,((s,i),p) in enumerate(zip(jobs,ps)):
    try: t=Image.open(p).convert('RGB')
    except Exception as e: print('bad',s,i); continue
    x,y=(n%3)*W,(n//3)*H; im.paste(t,(x,y)); d.text((x+14,y+12),f'{s} {i}',fill='red')
im.save(sys.argv[1],quality=85)
