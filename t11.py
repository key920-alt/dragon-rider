import asyncio,os,re
from playwright.async_api import async_playwright
bot=re.search(r'BOT="""(.*?)"""',open('test.py').read(),re.S)[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ['CHROME']);pg=await b.new_page(viewport={'width':390,'height':780},device_scale_factor=2);err=[];pg.on('pageerror',lambda e:err.append(str(e)))
        await pg.goto('file:///home/claude/dragon-sky/dist/드래곤라이더_시험판.html');await pg.wait_for_function('window.READY');await pg.add_script_tag(content=bot);await pg.evaluate('HOLD=1')
        print('방향별 피격 수(제자리/위/아래/좌/우)',await pg.evaluate("""()=>[[0,0],[0,-34],[0,34],[-34,0],[34,0]].map(([dx,dy])=>{UI.hide();start();DBG.god=true;G.loop=2;G.sub=1;G.wt=0;G.spawnT=99;G.p.inv=0;const X=180,Y=460;G.p.x=G.p.tx=X;G.p.y=G.p.ty=Y;G.zt.lava=99;pillar(X,Y);G.p.tx=X+dx;G.p.ty=Y+dy;for(let i=0;i<110;i++){G.wt=0;G.spawnT=99;step(1/60)}DBG.god=false;return G.hits})"""))
        await pg.evaluate("""()=>{UI.hide();start();DBG.god=true;G.loop=2;G.sub=1;G.lv=8;G.bgy=300;G.p.x=G.p.tx=250;G.p.y=G.p.ty=520;for(let i=0;i<40;i++){G.wt=0;G.spawnT=99;G.zt.lava=99;step(1/60)}pillar(120,300);pillar(200,390);pillar(110,470);pillar(250,430,{r:36,cols:['#e08aff','#fff','#8a3ce0']});G.hz[0].t=.7;G.hz[1].t=1.2;G.hz[2].t=1.31;G.hz[2].on=1;G.hz[3].t=1.33;G.hz[3].on=1;G.p.inv=0;G.banner=null;G.shake=0;draw()}""");await pg.screenshot(path='/tmp/lv.png')
        r=await pg.evaluate("()=>{DBG.god=false;const o=[];for(const j of JK){SAVE.job=j;for(let i=0;i<6;i++)o.push(sim({react:.24,v:210,err:18,save:.6,see:20},30))}return o.map(q=>q.stage)}");print('보통',sorted(r),'오류',err);await b.close()
asyncio.run(main())
