import asyncio,os,re
from playwright.async_api import async_playwright
bot=re.search(r'BOT="""(.*?)"""',open('test.py').read(),re.S)[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ['CHROME']);pg=await b.new_page(viewport={'width':390,'height':780});err=[]
        pg.on('pageerror',lambda e:err.append(str(e)))
        await pg.goto('file:///home/claude/dragon-sky/dist/드래곤라이더_시험판.html');await pg.wait_for_function('window.READY');await pg.add_script_tag(content=bot);await pg.evaluate("()=>{HOLD=1;SAVE.open=1;SAVE.hard=true}")
        for nm,sk in(('보통','{react:.24,v:210,err:18,save:.6,see:20}'),('고수','{react:.1,v:300,err:6,save:.9,see:24}')):
            r=await pg.evaluate("()=>{const o=[];for(const j of JK){SAVE.job=j;for(let i=0;i<1;i++)o.push(sim(%s,4))}return o}"%sk);print('어려움',nm,'쓰러진 구역',[sum(q['end']=='dead' and q['loop']==i for q in r) for i in range(4)],'완주',sum(q['end']=='home' for q in r),'/32 최고점',max(q['score'] for q in r),'규칙 위반',sum(q['score']>30000+q['t']*2000 or q['score']>2000000 for q in r))
        await pg.evaluate("()=>{SAVE.hard=false;UI.title();HOLD=0;UI.at=0}");await pg.wait_for_timeout(500);await pg.click('[data-a=hard]');await pg.wait_for_timeout(1200);await pg.screenshot(path='/tmp/h.png');print('난이도',await pg.evaluate('SAVE.hard'),'오류',err)
        await pg.evaluate("()=>{HOLD=1;UI.hide();start();DBG.god=1;G.loop=3;for(let i=0;i<200;i++)shot(R(0,360),R(0,600),1,0);G.dark=.8;bossIn()}");print('그리기 ms',await pg.evaluate("()=>{const t=performance.now();for(let i=0;i<100;i++)draw();return ((performance.now()-t)/100).toFixed(2)}"));await b.close()
asyncio.run(main())
