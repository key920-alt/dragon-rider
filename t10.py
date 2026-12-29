import asyncio,os,re
from playwright.async_api import async_playwright
bot=re.search(r'BOT="""(.*?)"""',open('test.py').read(),re.S)[1]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ['CHROME']);pg=await b.new_page()
        await pg.goto('file:///home/claude/dragon-sky/dist/드래곤라이더_시험판.html');await pg.wait_for_function('window.READY');await pg.add_script_tag(content=bot);await pg.evaluate('HOLD=1')
        print(await pg.evaluate("""()=>{const o={};for(let z=4;z<8;z++)for(let i=0;i<12;i++){SAVE.job=JK[i%4];UI.hide();start();DBG.god=true;DBG.bot=mkbot({react:.24,v:210,err:18,save:0,see:20});G.loop=z;G.sub=3;G.lv=13;G.p.x=G.p.tx=180;const own=Object.keys(SK).filter(k=>SK[k].job==G.job);own.forEach(k=>G.sk[k]=2);G.ult=0;let ph=0,n=0,t0=0;while(n++<60*200&&G.loop==z&&G.mode!='ending'){step(1/60);if(G.mode=='pick')choose(document.querySelector('#ov [data-k]').dataset.k);if(G.boss)t0+=1/60;if(G.hits>ph){const k=z+':'+(G.boss?(G.boss.pat?G.boss.pat.n:'쉼'):'등장전');o[k]=(o[k]||0)+1;ph=G.hits}}o[z+' 보스전 초']=(o[z+' 보스전 초']||0)+Math.round(t0/12*10)/10}
        DBG.god=false;return Object.entries(o).map(q=>q[0]+' '+(Math.round(q[1]*10)/10)).join(' | ')}"""));await b.close()
asyncio.run(main())
