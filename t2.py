import asyncio,os,re
from playwright.async_api import async_playwright
bot=re.search(r'BOT="""(.*?)"""',open('test.py').read(),re.S)[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ['CHROME']);cx=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=2,has_touch=True,is_mobile=True);pg=await cx.new_page();err=[]
        pg.on('pageerror',lambda e:err.append(str(e)))
        await pg.goto('file:///home/claude/dragon-sky/dist/드래곤라이더_시험판.html');await pg.wait_for_function('window.READY');await pg.wait_for_timeout(300)
        await pg.tap('[data-a=s2]');await pg.wait_for_timeout(400);await pg.tap('[data-a=start]');await pg.wait_for_timeout(1500);print('실시간 진행',await pg.evaluate('[G.mode,G.t.toFixed(1),SAVE.bossSize]'))
        ok=0;why=[]
        for i in range(20):
            q=await pg.evaluate("()=>{HOLD=1;UI.hide();start();G.p.inv=0;hitP();draw();const r=cv.getBoundingClientRect(),q=ULTP();return [r.left+q.x*r.width/W,r.top+q.y*r.height/H]}")
            await pg.touchscreen.tap(*q);s=await pg.evaluate('[G.saves,G.p.hp,!!G.u,G.mode]');ok+=s==[1,3,True,'play'];why.append(s) if s!=[1,3,True,'play'] else 0
        print('탈출 버튼 20회 중',ok,why[:3])
        await pg.add_script_tag(content=bot)
        for nm,sk in(('초보','{react:.38,v:150,err:34,save:.3,see:16}'),('보통','{react:.24,v:210,err:18,save:.6,see:20}')):
            r=await pg.evaluate('()=>{SAVE.bossSize=1;return Array.from({length:30},()=>sim(%s,4))}'%sk);print(nm,'1단계 통과',sum(q['loop']>0 or q['end']=='home' for q in r),'/30 완주',sum(q['end']=='home' for q in r))
        await pg.evaluate("""()=>{SAVE.bossSize=2;UI.hide();start();DBG.god=true;DBG.bot=mkbot({react:.1,v:300,err:4,save:0,see:24});let n=0;while(n++<9000&&!(G.boss&&G.boss.t>5)){step(1/60);if(G.mode=='pick')choose(document.querySelector('#ov [data-k]').dataset.k);}G.p.inv=0;draw()}""");await pg.screenshot(path='/tmp/small.png');print('오류',err);await b.close()
asyncio.run(main())
