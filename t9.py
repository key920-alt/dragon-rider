import asyncio,os,re,collections
from playwright.async_api import async_playwright
bot=re.search(r'BOT="""(.*?)"""',open('test.py').read(),re.S)[1]
SK={'서툼':'{react:.38,v:150,err:34,save:.3,see:16}','보통':'{react:.24,v:210,err:18,save:.6,see:20}','고수':'{react:.1,v:300,err:6,save:.9,see:24}'}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ['CHROME']);pg=await b.new_page(viewport={'width':390,'height':780},device_scale_factor=2);err=[]
        pg.on('pageerror',lambda e:err.append(str(e)))
        await pg.goto('file:///home/claude/dragon-sky/dist/드래곤라이더_시험판.html');await pg.wait_for_function('window.READY');await pg.add_script_tag(content=bot);await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/e0.png');await pg.evaluate('HOLD=1')
        tr=await pg.evaluate("""()=>{UI.hide();start();DBG.god=true;DBG.bot=mkbot({react:.1,v:300,err:6,save:0,see:24});const o=[];let l='';for(let n=0;n<60*60*14&&G.loop<5;n++){step(1/60);if(G.mode=='pick')choose(document.querySelector('#ov [data-k]').dataset.k);if(G.mode=='ending'){o.push('엔딩');G.mode='play';nextStage();}const k=stageName();if(k!=l){l=k;o.push(k+'@'+Math.round(G.t)+(G.boss?'B':''))}if(!['play','pick'].includes(G.mode))o.push('멈춤 '+G.mode)}DBG.god=false;return [o,G.lv,G.score]}""");print('진행',tr)
        r=await pg.evaluate("()=>{const o=[];for(const j of JK){SAVE.job=j;for(let i=0;i<4;i++)o.push(sim({react:.24,v:210,err:18,save:.6,see:20},30))}return o}");print('보통',sorted(q['stage'] for q in r))
        await pg.evaluate("()=>{SAVE.job='sword';UI.hide();start();DBG.god=true;DBG.bot=mkbot({react:.1,v:300,err:6,save:0,see:24});G.sub=1;let n=0;while(n++<9000&&!(G.sub==2&&G.wt>.5)){step(1/60);if(G.mode=='pick')choose(document.querySelector('#ov [data-k]').dataset.k);}draw()}");await pg.screenshot(path='/tmp/e1.png')
        await pg.evaluate("()=>{DBG.god=true;G.loop=3;G.sub=3;G.score=338420;let n=0;while(n++<20000&&G.mode!='ending'){step(1/60);if(G.mode=='pick')choose(document.querySelector('#ov [data-k]').dataset.k);}G.banner=null;draw()}");await pg.wait_for_timeout(500);await pg.screenshot(path='/tmp/e1.png')
        await pg.click('[data-a=next]');await pg.evaluate("()=>{for(let i=0;i<40;i++)step(1/60);G.p.inv=0;draw()}");print('이어하기',await pg.evaluate('[G.mode,stageName(),G.score>338420]'));await pg.screenshot(path='/tmp/e2.png')
        await pg.evaluate("()=>{G.loop=3;G.sub=3;G.won=0;G.clear=0;G.boss=null;nextStage()}");await pg.wait_for_timeout(500);await pg.click('[data-a=stop]');await pg.wait_for_timeout(400);print('마치기',(await pg.inner_text('#ov h2')),await pg.locator('#nm').count(),await pg.evaluate('SAVE.stage'));await pg.screenshot(path='/tmp/e3.png');await pg.evaluate("()=>{DBG.god=false;DBG.bot=null}")
        await pg.evaluate("()=>{UI.hide();start();for(const k in SK)G.sk[k]=SK[k].m;G.p.shield=1;G.lv=20;G.xp=9999;G.wt=1;for(let i=0;i<5;i++)step(1/60)}");print('스킬을 다 배운 뒤',await pg.evaluate('G.mode'),'오류',err);await b.close()
asyncio.run(main())
