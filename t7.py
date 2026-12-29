import asyncio,os,re,sys,collections
from playwright.async_api import async_playwright
bot=re.search(r'BOT="""(.*?)"""',open('test.py').read(),re.S)[1]
SK={'서툼':'{react:.38,v:150,err:34,save:.3,see:16}','보통':'{react:.24,v:210,err:18,save:.6,see:20}','고수':'{react:.1,v:300,err:6,save:.9,see:24}'}
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ['CHROME']);cx=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=2);pg=await cx.new_page();err=[]
        pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:err.append(m.text) if m.type in('error','warning') else None)
        await pg.goto('file:///home/claude/dragon-sky/dist/드래곤라이더_시험판.html');await pg.wait_for_function('window.READY');await pg.add_script_tag(content=bot);await pg.evaluate('HOLD=1')
        if 'sim' in sys.argv:
            for nm,sk in SK.items():
                r=await pg.evaluate("()=>{const o=[];for(const j of JK){SAVE.job=j;for(let i=0;i<15;i++){const q=sim(%s,4);q.j=j;o.push(q)}}return o}"%sk);n=len(r)
                print(nm,'쓰러진 구역',[sum(q['end']=='dead' and q['loop']==i for q in r) for i in range(4)],'완주',sum(q['end']=='home' for q in r),'/',n,{j:sum(q['end']=='home' for q in r if q['j']==j) for j in('archer','mage','sword','fighter')})
                # 무적으로 구역별 피격
                r=await pg.evaluate("()=>{const o=[];for(const j of JK){SAVE.job=j;for(let i=0;i<8;i++){const a=start;const q=(()=>{DBG.god=true;const z=sim(%s,4);DBG.god=false;return z})();o.push(q)}}return o}"%sk);n=len(r)
                f=lambda k:[round(sum(q[k][i] for q in r)/n,1) for i in range(4)]
                c=collections.Counter();[c.update(q['pats']) for q in r]
                print('   무적 기준 피격: 웨이브',f('zh'),'보스',f('bh'),'보스전 초',[round(sum(q['bossT'][i] for q in r if len(q['bossT'])>i)/n) for i in range(4)],'시간',round(sum(q['t'] for q in r)/n),'최대탄',max(q['maxeb'] for q in r),'레벨',round(sum(q['lv'] for q in r)/n,1));print('   ',{k:round(v/n,1) for k,v in c.most_common(12)})
        if 'shot' in sys.argv:
            run="async(c)=>{let n=0;const f=new Function('return '+c);while(n++<30000&&!f()){step(1/60);if(G.mode=='pick')choose(document.querySelector('#ov [data-k]').dataset.k);}G.p.inv=0;G.banner=null;G.shake=0;draw()}"
            for z in(1,2,3):
                await pg.evaluate("([z,j])=>{SAVE.job=j;UI.hide();start();DBG.god=true;DBG.bot=mkbot({react:.1,v:300,err:4,save:0,see:24});G.loop=z-1;G.eggs=3;G.lv=[4,7,9][z-1];G.last=ZONES[z-1].boss;goOn();G.ult=0}",[z,['mage','sword','fighter'][z-1]])
                for i,c in enumerate(({1:"G.wt>36&&G.gust&&G.gust.w<=0&&G.mobs.length>2",2:"G.wt>30&&G.hz.length>0&&G.hz.some(h=>h.on)&&G.mobs.length>1",3:"(G.dark=Math.max(G.dark,.6))&&G.wt>12&&G.mobs.length>2&&(G.flames.length||(flame(110,300),1))"}[z],"G.boss&&G.boss.st=='fire'&&G.boss.pt<1.6&&G.eb.length>25",{1:"G.boss&&G.boss.rage&&G.eb.length>45",2:"G.boss&&G.boss.dive&&G.boss.dive.t>.5",3:"G.boss&&G.boss.rage&&G.eb.length>45"}[z],{1:"G.boss&&G.boss.rage&&G.hz.length>1",2:"G.boss&&G.boss.rage&&!G.boss.wait&&G.eb.length>40",3:"G.boss&&G.boss.rage&&G.boss.pat&&G.boss.pat.n=='날개바람'&&G.boss.n>2"}[z])):
                    await pg.evaluate(run,c);await pg.screenshot(path=f'/tmp/z{z}_{i}.png')
        print('오류',err[:6]);await b.close()
asyncio.run(main())
