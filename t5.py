import asyncio,os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ['CHROME']);pg=await b.new_page(viewport={'width':390,'height':780});log=[]
        pg.on('pageerror',lambda e:log.append(str(e)));pg.on('console',lambda m:log.append(m.text) if m.type in('error','warning') else None)
        pg.on('response',lambda r:log.append(f'{r.status} {r.url}') if r.status>=400 else None)
        await pg.goto('http://localhost:8765/');await pg.wait_for_function('window.READY');await pg.wait_for_timeout(500)
        await pg.click('[data-a=start]');await pg.wait_for_timeout(1500)
        print(await pg.evaluate("[G.mode,G.job,VER,CFG.job.sword.reach]"),log);await b.close()
asyncio.run(main())
