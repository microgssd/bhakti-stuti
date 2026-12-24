import json, glob, re
def page_lines(path):
    d = json.load(open(path))
    out = []
    for ci, words in enumerate(d["cols"]):
        cur = None; buf = []
        for b, p, l, conf, t, left, top, h in words:
            key = (b, p, l)
            if key != cur:
                if buf: out.append((ci, cur, buf))
                cur, buf = key, []
            buf.append((t, conf, top, h, left))
        if buf: out.append((ci, cur, buf))
    res = []
    for ci, key, buf in out:
        res.append(dict(col=ci, text=" ".join(w[0] for w in buf), conf=min(w[1] for w in buf), top=min(w[2] for w in buf), h=max(w[3] for w in buf), left=min(w[4] for w in buf), words=buf))
    return d, res
