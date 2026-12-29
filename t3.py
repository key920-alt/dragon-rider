import asyncio,os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ['CHROME']);pg=await b.new_page(viewport={'width':390,'height':780})
        await pg.goto('file:///home/claude/dragon-sky/play/index.html');await pg.wait_for_function('window.READY');await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/t.png')
        await pg.click('[data-a=start]');await pg.wait_for_timeout(1000);print(await pg.evaluate('[G.mode,G.t]'));await b.close()
asyncio.run(main())
