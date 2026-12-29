import asyncio,sys,json,glob,os
from playwright.async_api import async_playwright
BOT="""
window.mkbot=(skill)=>{let tm=0,gx=180,gy=500,pd=false;return dt=>{const p=G.p;
 if(G.pend>0){if(!pd){pd=true;if(Math.random()<skill.save)useUlt();}}else pd=false;
 if(G.boss&&G.ult>=2&&!G.boss.wait)useUlt();
 const L=skill.v*dt,dx=gx-p.tx,dy=gy-p.ty,dd=Math.hypot(dx,dy);if(dd>0){const k=Math.min(1,L/dd);p.tx+=dx*k;p.ty+=dy*k;}
 tm-=dt;if(tm>0)return;tm=skill.react;
 let best=1e9;const tgt=G.boss?G.boss.x:(G.mobs.filter(m=>m.y>0).sort((a,b)=>b.y-a.y)[0]||{x:180}).x;
 for(let i=0;i<25;i++){const a=i*Math.PI/6,d=i==24?0:(i<12?22:60);const X=Math.max(16,Math.min(344,p.x+Math.cos(a)*d)),Y=Math.max(H*.45,Math.min(H-34,p.y+Math.sin(a)*d));let c=Math.abs(X-tgt)*.12+Math.abs(Y-H*.78)*.12;
  for(const b of G.eb)for(const t of [.08,.18,.3,.45]){const k=Math.min(1,skill.v*t/Math.max(1,d)),q=Math.hypot(b.x+b.vx*t-(p.x+(X-p.x)*k),b.y+b.vy*t-(p.y+(Y-p.y)*k));if(q<skill.see)c+=(skill.see-q)*(skill.see-q)*.5;}
  for(const m of G.mobs){const q=Math.hypot(m.x-X,m.y-Y);if(q<60)c+=(60-q)*3;}
  for(const o of G.orbs){const q=Math.hypot(o.x-X,o.y-Y);if(q<130)c-=(130-q)*.05;}
  for(const h of (G.hz||[])){if(h.t<skill.react*.8)continue;if(h.k=='ice'){const q=Math.abs(h.x-X);if(q<22)c+=(22-q)*14;}else{const q=Math.hypot(h.x-X,h.y-Y);if(q<h.r+10)c+=(h.r+10-q)*16;}}
  if(G.boss&&G.boss.dive&&!G.boss.dive.up){const q=Math.abs(G.boss.dive.x-X);if(q<52)c+=(52-q)*14;}
  if(G.dark>.3)for(const f of G.flames){const q=Math.hypot(f.x-X,f.y-Y);c-=Math.max(0,300-q)*.12;}
  if(c<best){best=c;gx=X;gy=Y;}}
 gx+=(Math.random()-.5)*skill.err;gy+=(Math.random()-.5)*skill.err;}};
window.sim=(skill,loops)=>{UI.hide();DBG.stats={};start();DBG.bot=mkbot(skill);const log={lvAt:{},bossT:[],zh:[0,0,0,0],bh:[0,0,0,0],pats:{}};let ph=0;let n=0,maxeb=0,ls=0;
 while(n++<60*60*25){step(1/60);if(!isFinite(G.p.x+G.score))throw 'NaN';maxeb=Math.max(maxeb,G.eb.length);if(G.hits>ph){log[G.boss?'bh':'zh'][G.loop%4]+=G.hits-ph;if(G.boss&&G.boss.pat){const k=G.boss.id+':'+G.boss.pat.n;log.pats[k]=(log.pats[k]||0)+1;}ph=G.hits;}if(!log.lvAt[G.lv])log.lvAt[G.lv]=Math.round(G.t);
  if(DBG.stats.bossT){log.bossT.push(Math.round(DBG.stats.bossT));DBG.stats.bossT=0;}
  if(G.mode=='pick'){choose(document.querySelectorAll('#ov [data-k]')[Math.random()*document.querySelectorAll('#ov [data-k]').length|0].dataset.k);}
  if(G.mode=='ending'){G.mode='play';nextStage();}
  if(G.loop>=loops){log.done=1;break;}
  if(G.mode=='dead'||G.mode=='home')break;}
 DBG.bot=null;G.mode='dead';return {end:log.done?'home':'dead',stage:stageName(),loop:G.loop,boss:!!G.boss,t:Math.round(G.t),lv:G.lv,hits:G.hits,ults:G.ults,saves:G.saves,graze:G.graze,kills:G.kills,maxeb,score:G.score,...log};};
"""
async def main():
    async with async_playwright() as p:
        ex=os.environ.get('CHROME');b=await p.chromium.launch(**({'executable_path':ex} if ex else {}))
        cx=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=2,has_touch=True);pg=await cx.new_page();err=[]
        pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:err.append(m.text) if m.type in('error','warning') else None)
        await pg.add_init_script("Object.defineProperty(navigator,'webdriver',{get:()=>false})")
        await pg.goto(sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8765/');await pg.wait_for_function('window.READY');await pg.add_script_tag(content=BOT)
        await pg.wait_for_timeout(400);await pg.screenshot(path='/tmp/s_title.png')
        await pg.evaluate('HOLD=1')
        for nm,sk in(('초보','{react:.38,v:150,err:34,save:.3,see:16}'),('보통','{react:.24,v:210,err:18,save:.6,see:20}'),('고수','{react:.1,v:300,err:6,save:.9,see:24}')):
            r=await pg.evaluate('()=>Array.from({length:24},()=>sim(%s,4))'%sk);n=len(r)
            av=lambda f:round(sum(map(f,r))/n,1);bt=[x for q in r for x in q['bossT'][:1]]
            print(nm,'1단계 클리어',sum(q['loop']>0 or q['end']=='home' for q in r),'/',n,'| 끝난 단계',[sum(q['loop']==i for q in r) for i in range(4)],'| 완주',sum(q['end']=='home' for q in r),'| 시간',av(lambda q:q['t']),'레벨',av(lambda q:q['lv']),'필살',av(lambda q:q['ults']),'탈출',av(lambda q:q['saves']),'스침',av(lambda q:q['graze']),'| 1단계보스초',round(sum(bt)/max(1,len(bt)),1),'| 최대탄',max(q['maxeb'] for q in r))
        print('레벨 도달초',r[0]['lvAt'])
        # 화면
        async def snap(n):await pg.evaluate('draw()');await pg.screenshot(path=f'/tmp/s_{n}.png')
        run="(c)=>{let n=0;const f=new Function('return '+c);while(n++<9000&&!f()){step(1/60);if(G.mode=='pick')choose(document.querySelector('#ov [data-k]').dataset.k);}}"
        await pg.evaluate("()=>{UI.hide();start();DBG.god=true;DBG.bot=mkbot({react:.05,v:300,err:4,save:0})}")
        for n,c in(('early','G.t>9'),('elite',"G.mobs.some(m=>m.k=='elite'&&m.t>4)"),('boss',"G.boss&&G.boss.t>6"),('rage',"G.boss&&G.boss.rage&&G.eb.length>45")):
            await pg.evaluate(run,c);await snap(n)
        await pg.evaluate("()=>{G.ult=1;useUlt();for(let i=0;i<24;i++)step(1/60)}");await snap('ult1');await pg.evaluate("()=>{for(let i=0;i<50;i++)step(1/60)}");await snap('ult2')
        await pg.evaluate(run,"G.mode=='choice'");await snap('choice')
        await pg.evaluate("()=>{UI.pick(['pierce','blade','breath'])}");await snap('pick')
        # 실제 입력: 끌기 / 필살 버튼 / 위기 탈출
        await pg.evaluate("()=>{UI.hide();DBG.god=false;DBG.bot=null;start();draw();HOLD=0}");x0=await pg.evaluate('G.p.tx')
        await pg.mouse.move(200,600);await pg.mouse.down();await pg.mouse.move(120,560,steps=5);await pg.mouse.up();x1=await pg.evaluate('G.p.tx');print('끌기',x0,'->',round(x1,1))
        await pg.evaluate("()=>{HOLD=1;G.p.inv=0;G.hits=0;hitP()}");print('위기 대기',await pg.evaluate('G.pend>0'))
        q=await pg.evaluate("()=>{const r=cv.getBoundingClientRect(),q=ULTP();return [r.left+q.x*r.width/W,r.top+q.y*r.height/H]}");await pg.mouse.click(*q)
        print('상태',q,await pg.evaluate('[G.saves,G.p.hp,!!G.u,G.pend,G.mode,ULTP()]'));print('탈출 성공',await pg.evaluate('G.saves==1&&G.p.hp==3&&!!G.u'))
        await pg.evaluate("()=>{start();G.p.inv=0;hitP();for(let i=0;i<40;i++)step(1/60)}");print('안 누르면 하트',await pg.evaluate('G.p.hp'))
        fr=await pg.evaluate("""()=>{start();DBG.god=1;G.lv=8;for(let i=0;i<300;i++)shot(R(0,360),R(0,600),1,0);const t=performance.now();for(let i=0;i<120;i++)draw();return (performance.now()-t)/120}""");print('탄 300개 그리기 ms',round(fr,2))
        print('오류',[e for e in err if 'favicon' not in e and '404' not in e][:5]);await b.close()
asyncio.run(main())
