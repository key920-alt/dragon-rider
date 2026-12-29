import asyncio,os,re,sys
from playwright.async_api import async_playwright
bot=re.search(r'BOT="""(.*?)"""',open('test.py').read(),re.S)[1]
NAV='{react:.38,v:150,err:34,save:.3,see:16}';MID='{react:.24,v:210,err:18,save:.6,see:20}'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ['CHROME']);cx=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=2,has_touch=True,is_mobile=True);pg=await cx.new_page();err=[]
        pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:err.append(m.text) if m.type in('error','warning') else None)
        await pg.goto('file:///home/claude/dragon-sky/dist/드래곤라이더_시험판.html');await pg.wait_for_function('window.READY');await pg.wait_for_timeout(1500);await pg.add_script_tag(content=bot)
        jobs=['archer','mage','sword','fighter']
        if 'shot' in sys.argv:
            for j,h,c in zip(jobs,(0,2,3,1),(0,3,1,5)):
                await pg.wait_for_timeout(600);await pg.tap(f'[data-job={j}]');await pg.wait_for_timeout(400);await pg.tap(f'[data-hair="{h}"]');await pg.wait_for_timeout(400);await pg.tap(f'[data-cloth="{c}"]');await pg.wait_for_timeout(3600);await pg.screenshot(path=f'/tmp/j_{j}_0.png')
                await pg.evaluate("""()=>{HOLD=1;UI.hide();start();DBG.god=true;DBG.bot=mkbot({react:.1,v:300,err:4,save:0,see:24});const ks=Object.keys(SK).filter(k=>SK[k].job===G.job);ks.forEach(k=>G.sk[k]=2);G.lv=4;let n=0;while(n++<9000&&!(G.wt>30&&G.mobs.filter(m=>m.y>40).length>2)){step(1/60);if(G.mode=='pick')choose(document.querySelector('#ov [data-k]').dataset.k);}G.p.inv=0;G.banner=null;draw()}""");await pg.screenshot(path=f'/tmp/j_{j}_1.png')
                await pg.evaluate("""()=>{let n=0;while(n++<9000&&!(G.boss&&G.boss.t>4)){step(1/60);if(G.mode=='pick')choose(document.querySelector('#ov [data-k]').dataset.k);}G.ult=1;useUlt();for(let i=0;i<70;i++)step(1/60);G.shake=0;draw()}""");await pg.screenshot(path=f'/tmp/j_{j}_2.png')
                await pg.evaluate("()=>{for(let i=0;i<64;i++)step(1/60);G.shake=0;draw()}");await pg.screenshot(path=f'/tmp/j_{j}_3.png')
                await pg.evaluate("()=>{DBG.god=false;DBG.bot=null;UI.title();HOLD=0}")
        if 'shot' in sys.argv:print('오류',err);await b.close();return
        await pg.evaluate('HOLD=1')
        for j in jobs:
            for nm,sk in(('서툼',NAV),('보통',MID)):
                r=await pg.evaluate("([j])=>{SAVE.job=j;return Array.from({length:40},()=>sim(%s,4))}"%sk,[j]);n=len(r);bt=[q['bossT'][0] for q in r if q['bossT']];b4=[q['bossT'][3] for q in r if len(q['bossT'])>3]
                print(j,nm,'1단계',sum(q['loop']>0 or q['end']=='home' for q in r),'/40 완주',sum(q['end']=='home' for q in r),'보스1',round(sum(bt)/max(1,len(bt)),1),'보스4',round(sum(b4)/max(1,len(b4)),1),'레벨',round(sum(q['lv'] for q in r)/n,1),'처치/초',round(sum(q['kills'] for q in r)/sum(q['t'] for q in r),2))
        print('오류',err[:5]);await b.close()
asyncio.run(main())
