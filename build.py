import re,json,subprocess,os
F=['cfg','art','game','job','zone','guard','rank','draw','ui','gm','log','king','touch'];out={}
for f in F:
    s=open(f'src/{f}.js',encoding='utf8').read();out[f]='\n'.join(l.strip() for l in s.split('\n') if l.strip() and not re.fullmatch(r'/\*.*\*/',l.strip()))
h=open('src/index.html',encoding='utf8').read();ver=re.search(r"VER = '(.*?)'",out['cfg'])[1]
json.dump({'v':ver},open('version.json','w'))
cfg=json.loads(subprocess.check_output(['node','-e',"window={};eval(require('fs').readFileSync('src/cfg.js','utf8')+';console.log(JSON.stringify(window.CFG))')"]))
def fill(d,o):
    return {k:(fill(v,o[k]) if isinstance(v,dict) and isinstance(o.get(k),dict) else o.get(k,v)) for k,v in d.items()}
old=json.load(open('config.json')) if os.path.exists('config.json') else {}
cfg=fill(cfg,old)
if 1:json.dump({'_readme':'숫자만 고치세요. 없는 칸이나 타입이 다른 값은 무시돼요.',**cfg},open('config.json','w'),ensure_ascii=False,indent=2)
# 배포용: 테스트 기능(무적·자동 플레이·일시정지)을 지우고, 전부 함수 하나로 감싸 밖에서 못 건드리게 한다
live='\n'.join(out[f] for f in F if f!='art').replace("'use strict';\n",'')
def cut(a,b=''):
    global live
    assert a in live,('빌드: 지울 코드가 없음',a);live=live.replace(a,b)
cut(" if (D.god) { p.inv = .5; G.hits++; return true; }");cut(" if (D.bot) D.bot(dt);");cut("D.stats.dmg = (D.stats.dmg || 0) + d;\n");cut(" D.stats.bossT = G.t - b.t0;");cut("const D = window.DBG = { god: false, bot: null, stats: {} };\n")
cut(" if (window.HOLD) return;");cut("window.READY = true;","document.documentElement.dataset.ready = 1;");cut("window.CFG = {","const CFG = {");cut("window.G = ")
for w in('DBG','D.god','D.bot','D.stats','window.G','HOLD','window.CFG'):assert w not in live,('빌드: 테스트 코드가 남음',w)
open('g.js','w',encoding='utf8').write("(() => {\n'use strict';\n"+live+"\n})();\n");open('a.js','w',encoding='utf8').write(out['art'])
for n in('a.js','g.js'):subprocess.run(['node','--check',n],check=True)
open('index.html','w').write(h.replace('<!--JS-->',f'<script src="a.js?v={ver}"></script><script src="g.js?v={ver}"></script>'))
real={k:v for k,v in json.load(open('config.json')).items() if k[0]!='_'}
one='window.OFFLINE=1;\n'+'\n'.join(out[f] for f in F).replace("'use strict';\n",'').replace('function cfgMerge','window.CFG='+json.dumps(real)+';\nfunction cfgMerge',1)
os.makedirs('dist',exist_ok=True);open('dist/드래곤라이더_시험판.html','w').write(h.replace('<!--JS-->','<script>'+one+'</script>'));print('build ok',ver)
