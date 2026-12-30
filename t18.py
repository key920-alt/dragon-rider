import asyncio,os
from playwright.async_api import async_playwright
HID="Object.defineProperty(navigator,'webdriver',{get:()=>false})"
GLOW="()=>{const d=document.createElement('div');d.id='claude-agent-glow-border';d.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:9999;box-shadow:inset 0 0 20px orange';document.body.append(d)}"
IDLE="()=>{const s=document.createElement('style');s.id='claude-agent-animation-styles';document.head.append(s);const d=document.createElement('div');d.id='claude-static-indicator-container';d.textContent='x';document.body.append(d);const e=document.createElement('div');e.id='claude-agent-glow-border';e.style.display='none';document.body.append(e)}"
FAKE="()=>{const c=document.getElementById('cv');for(let i=0;i<9;i++)c.dispatchEvent(new PointerEvent('pointermove',{pointerId:1,clientX:i*9,clientY:400,bubbles:true}))}"
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ['CHROME'])
        async def play(nm,js,hide=True,build='live',shot=None):
            cx=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True,device_scale_factor=2);pg=await cx.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)))
            if hide:await pg.add_init_script(HID)
            await pg.route('**/*firebasedatabase.app/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*'},body='null'))
            await pg.goto('http://localhost:8765/');await pg.wait_for_selector('html[data-ready]');await pg.wait_for_timeout(400);await pg.tap('[data-a=start]');await pg.wait_for_timeout(2500 if hide else 0)
            if js:await pg.evaluate(js)
            t=asyncio.get_event_loop().time()
            if shot:await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/g0.png')
            try:
                await pg.wait_for_selector('.big',timeout=9000);dt=asyncio.get_event_loop().time()-t;tx=await pg.inner_text('#nmbox')
                print(nm,'→ 끝남',round(dt,1),'초 |','감지 문구' if '감지' in tx else '일반 종료','| 이름칸',await pg.locator('#nm').count(),err)
                if shot:await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/g1.png')
            except Exception:print(nm,'→ 9초 뒤에도 계속 플레이 중',err)
            await cx.close()
        await play('일반 플레이',None);await play('클로드 설치만(조종 안 함)',IDLE);await play('클로드가 조종 중',GLOW,shot=1);await play('스크립트 가짜 터치',FAKE);await play('자동화 브라우저',None,hide=False);await b.close()
asyncio.run(main())
