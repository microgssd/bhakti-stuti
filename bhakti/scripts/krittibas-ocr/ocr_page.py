# OCR one page of the 1932 Krittibasi Ramayan: 300 dpi greyscale, split at the column gutter, Bengali only.
import sys, subprocess, json, os, numpy as np
from PIL import Image
pdf, page, outdir = sys.argv[1], int(sys.argv[2]), sys.argv[3]
os.makedirs(outdir, exist_ok=True)
base = f"/tmp/kbwork/p{page:04d}"
os.makedirs("/tmp/kbwork", exist_ok=True)
subprocess.run(["pdftoppm", "-f", str(page), "-l", str(page), "-r", "300", "-gray", "-png", "-singlefile", pdf, base], check=True)
im = Image.open(base + ".png").convert("L"); a = np.array(im); H, W = a.shape
dark = (a < 128).mean(0); mid = dark[W // 3: 2 * W // 3]
g = W // 3 + int(np.argmin(np.convolve(mid, np.ones(40) / 40, "same")))
BL = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz|[]{}<>~^_`@#$%&*+=\\"
cols = []
env = dict(os.environ, OMP_THREAD_LIMIT="1")
for i, (x0, x1) in enumerate([(0, g), (g, W)]):
    cp = f"{base}c{i}.png"
    im.crop((x0, 0, x1, H)).save(cp)
    r = subprocess.run(["tesseract", cp, "stdout", "-l", "ben", "--psm", "4", "-c", f"tessedit_char_blacklist={BL}", "tsv"],
                       capture_output=True, text=True, env=env)
    words = []
    for line in r.stdout.splitlines()[1:]:
        f = line.split("\t")
        if len(f) == 12 and f[11].strip():
            words.append([int(f[2]), int(f[3]), int(f[4]), float(f[10]), f[11], int(f[6]), int(f[7]), int(f[9])])  # block,par,line,conf,text,left,top,height
    cols.append(words)
    os.remove(cp)
os.remove(base + ".png")
json.dump({"page": page, "gutter": g, "W": W, "H": H, "cols": cols}, open(f"{outdir}/{page:04d}.json", "w"), ensure_ascii=False)
