import asyncio,os,re,json,time
from urllib.parse import urlparse
from playwright.async_api import async_playwright
bot=re.search(r'BOT="""(.*?)"""',open('test.py').read(),re.S)[1]
DB={};mode={'fail':False};last=[]
async def h(route):
    r=route.request;p=urlparse(r.url).path.replace('/dragon/','').replace('.json','').split('/')
    H={'access-control-allow-origin':'*','access-control-allow-methods':'*'}
    if mode['fail']:return await route.fulfill(status=401,headers=H,body='{"error":"Permission denied"}')
    if r.method=='PUT':
        v=json.loads(r.post_data);last.append((p,dict(v)))
        if v['l']>4:return await route.fulfill(status=401,headers=H,body='{}')
        o=DB.setdefault(p[0],{}).get(p[1])
        if o and o['s']>=v['s']:return await route.fulfill(status=401,headers=H,body='{}')
        v['t']=int(time.time()*1000);DB[p[0]][p[1]]=v;return await route.fulfill(status=200,headers=H,body=json.dumps(v))
    d=DB.get(p[0]) if len(p)==1 else DB.get(p[0],{}).get(p[1]);await route.fulfill(status=200,headers=H,content_type='application/json',body=json.dumps(d))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path=os.environ['CHROME']);cx=await b.new_context(viewport={'width':390,'height':780},device_scale_factor=2,has_touch=True,is_mobile=True);pg=await cx.new_page();err=[]
        pg.on('pageerror',lambda e:err.append(str(e)));await pg.route('**/*firebasedatabase.app/**',h)
        await pg.goto('http://localhost:8765/');await pg.wait_for_function('window.READY');await pg.add_script_tag(content=bot)
        wk=await pg.evaluate('RANK.week()');print('이번 주',wk,'경계',await pg.evaluate("[RANK.week(Date.parse('2026-12-27T14:59:00Z')),RANK.week(Date.parse('2026-12-27T15:01:00Z'))]"))
        names=['용기사','하늘이','key920','번개','<b>해커','달빛궁수','푸른검','주먹왕']
        for i,n in enumerate(names):
            j=['archer','mage','sword','fighter'][i%4];r={'n':n,'s':92000-i*9100,'j':j,'h':i%6,'c':(i*2)%6,'l':4-i//3,'d':300,'t':1}
            for bd in(wk,'all'):DB.setdefault(bd,{})[f'abcdefgh{i:02d}-x{i}-{j[0]}']=r
        async def die(sc,job='sword'):
            await pg.evaluate("([s,j])=>{SAVE.job=j;UI.hide();start();G.t=120;G.loop=1;G.score=s;G.kills=80;G.lv=9;G.ult=0;G.p.hp=1;G.p.inv=0;hitP()}",[sc,job]);await pg.wait_for_selector('#nm');await pg.wait_for_timeout(700)
        await die(50300);print('안내:',await pg.inner_text('#rh'));await pg.screenshot(path='/tmp/r1.png')
        await pg.tap('#send');print('빈 이름:',await pg.inner_text('#rh'))
        await pg.fill('#nm',' 검은<용>기사입니다요 ');await pg.tap('#send');await pg.wait_for_selector('[data-a=rank]');await pg.wait_for_timeout(300);print('올린 뒤:',await pg.inner_text('#nmbox'));print('보낸 값',last[0]);await pg.screenshot(path='/tmp/r2.png')
        await pg.tap('#nmbox [data-a=rank]');await pg.wait_for_timeout(600);await pg.screenshot(path='/tmp/r3.png');print('줄 수',await pg.locator('#rl li').count(),'태그 주입',await pg.locator('#rl li span b').count())
        await pg.tap('[data-rj=sword]');await pg.wait_for_timeout(500);print('검사만',await pg.locator('#rl li').count());await pg.tap('[data-a=back]');await pg.wait_for_timeout(500);print('닫기 후 다시 올리기 불가',await pg.locator('#nm').count()==0)
        await die(20000);print('이름 기억:',await pg.input_value('#nm'));await pg.tap('#send');await pg.wait_for_selector('#nmbox [data-a=rank]');print('낮은 점수:',(await pg.inner_text('#rh')).replace('\n',' / '))
        await die(70000,'mage');await pg.tap('#send');await pg.wait_for_selector('#nmbox [data-a=rank]');await pg.evaluate("RANK.job='';RANK.open()");await pg.wait_for_timeout(500);print('다른 직업 추가 후 모두 탭 줄',await pg.locator('#rl li').count(),'저장',len(DB['all']))
        await die(99000,'fighter');await pg.evaluate('G.loop=5;G.sub=2');await pg.tap('#send');await pg.wait_for_selector('#nmbox [data-a=rank]');print('6-2 올리기:',(await pg.inner_text('#rh')).replace('\n',' '),'저장된 스테이지',[q[1]['l'] for q in last[-4:]]);await pg.evaluate("RANK.open()");await pg.wait_for_timeout(500);print((await pg.inner_text('#rl')).replace('\n',' ')[:150]);await pg.screenshot(path='/tmp/rk.png')
        mode['fail']=True;await die(30000,'archer');await pg.tap('#send');await pg.wait_for_timeout(600);print('실패 시:',await pg.inner_text('#rh'),'|',await pg.inner_text('#send'))
        await pg.evaluate("RANK.cache={};RANK.open()");await pg.wait_for_timeout(500);print('실패 랭킹:',(await pg.inner_text('#rl')).replace('\n',' '))
        await pg.evaluate("()=>{UI.title();HOLD=1}");await pg.wait_for_timeout(300);await pg.screenshot(path='/tmp/r4.png')
        print('오류',err)
        await pg.set_viewport_size({'width':1040,'height':760});await pg.evaluate("()=>{fit();UI.title();HOLD=0}");await pg.wait_for_timeout(900);await pg.screenshot(path='/tmp/r5.png');await b.close()
asyncio.run(main())
