import asyncio, glob
from playwright.async_api import async_playwright
async def main():
    files=sorted(glob.glob("svg/*/*.svg"))
    async with async_playwright() as p:
        b=await p.chromium.launch(args=["--disable-gpu"]); pg=await b.new_page(viewport={"width":336,"height":196})
        for fp in files:
            s=open(fp).read().replace('width="1200" height="700"','width="336" height="196"',1)
            await pg.set_content('<html><body style="margin:0">'+s+'</body></html>')
            await pg.screenshot(path=fp.replace(".svg",".thumb.png"))
        await b.close()
asyncio.run(main())
