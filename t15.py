import asyncio,os
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ['CHROME']);cx=await b.new_context(viewport={'width':390,'height':780},has_touch=True,is_mobile=True);pg=await cx.new_page();err=[];pg.on('pageerror',lambda e:err.append(str(e)))
        await pg.route('**/*firebasedatabase.app/**',lambda r:r.fulfill(status=200,headers={'access-control-allow-origin':'*'},body='null'))
        await pg.goto('http://localhost:8765/');await pg.wait_for_selector('html[data-ready]');await pg.wait_for_timeout(500);await pg.tap('[data-a=start]');await pg.wait_for_timeout(500)
        for k in('G','DBG','CFG','SAVE','RANK','step','hitP','useUlt','start','UI','bossIn'):
            v=await pg.evaluate("k=>{try{return typeof (0,eval)(k)}catch(e){return '없음'}}",k);print(k,v,end=' | ')
        print();sc="()=>{const g=document.getElementById('cv').getContext('2d').getImageData(0,0,1,1);return document.getElementById('ov').hidden}"
        print('게임 중',await pg.evaluate(sc))
        await pg.evaluate("()=>{const c=document.getElementById('cv');for(let i=0;i<30;i++){c.dispatchEvent(new PointerEvent('pointerdown',{pointerId:9,clientX:200,clientY:600,bubbles:true}));c.dispatchEvent(new PointerEvent('pointermove',{pointerId:9,clientX:20,clientY:300,bubbles:true}))}}");await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/a0.png')
        await pg.mouse.move(200,600);await pg.mouse.down();await pg.mouse.move(90,520,steps=8);await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/a1.png');await pg.mouse.up()
        await pg.wait_for_selector('#nm',timeout=120000);print('끝까지 진행됨:',await pg.inner_text('#ov h2'),'오류',err);await b.close()
asyncio.run(main())
