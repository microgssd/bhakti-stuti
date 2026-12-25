import json,sys
c=int(sys.argv[1])
for v in json.load(open(f'data/gita/ch-{c:02d}.json'))['verses']:
    if v.get('bn') and v.get('hi'): continue
    print(v['ref'], v['devanagari'].replace('\n',' / '), '||', v['en'])
