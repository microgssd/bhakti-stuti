import sys, asyncio, glob, os
from playwright.async_api import async_playwright
from PIL import Image
async def main(files, out, w=400, cols=4):
    h = int(w * 700 / 1200)
    tiles = []
    async with async_playwright() as p:
        b = await p.chromium.launch(args=["--disable-gpu"])
        pg = await b.new_page(viewport={"width": w, "height": h})
        for fpath in files:
            s = open(fpath).read().replace('width="1200" height="700"', f'width="{w}" height="{h}"', 1)
            await pg.set_content('<html><body style="margin:0">' + s + '</body></html>')
            png = fpath.replace(".svg", f".{w}.png")
            await pg.screenshot(path=png, timeout=120000)
            tiles.append(png)
        await b.close()
    if out:
        rows = (len(tiles) + cols - 1) // cols
        sheet = Image.new("RGB", (cols * w, rows * h), "white")
        for i, t in enumerate(tiles):
            sheet.paste(Image.open(t), ((i % cols) * w, (i // cols) * h))
        sheet.save(out)
if __name__ == "__main__":
    files = sys.argv[3:]
    asyncio.run(main(files, sys.argv[1], int(sys.argv[2])))
