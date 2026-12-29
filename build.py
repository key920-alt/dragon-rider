import re,json,subprocess,os
F=['cfg','art','game','job','zone','rank','draw','ui'];out={}
for i,f in enumerate(F):
    s=open(f'src/{f}.js',encoding='utf8').read();s='\n'.join(l.strip() for l in s.split('\n') if l.strip() and not re.fullmatch(r'/\*.*\*/',l.strip()))
    n='abcdefgh'[i]+'.js';open(n,'w',encoding='utf8').write(s);subprocess.run(['node','--check',n],check=True);out[n]=s
h=open('src/index.html',encoding='utf8').read();ver=re.search(r"VER = '(.*?)'",out['a.js'])[1]
json.dump({'v':ver},open('version.json','w'))
cfg=json.loads(subprocess.check_output(['node','-e',"window={};eval(require('fs').readFileSync('src/cfg.js','utf8')+';console.log(JSON.stringify(window.CFG))')"]))
def fill(d,o):
    return {k:(fill(v,o[k]) if isinstance(v,dict) and isinstance(o.get(k),dict) else o.get(k,v)) for k,v in d.items()}
old=json.load(open('config.json')) if os.path.exists('config.json') else {}
cfg=fill(cfg,old)
if 1:json.dump({'_readme':'숫자만 고치세요. 없는 칸이나 타입이 다른 값은 무시돼요.',**cfg},open('config.json','w'),ensure_ascii=False,indent=2)
open('index.html','w').write(h.replace('<!--JS-->',''.join(f'<script src="{n}?v={ver}"></script>' for n in out)))
real={k:v for k,v in json.load(open('config.json')).items() if k[0]!='_'}
one='window.OFFLINE=1;\n'+'\n'.join(out.values()).replace("'use strict';\n",'').replace('function cfgMerge','window.CFG='+json.dumps(real)+';\nfunction cfgMerge',1)
os.makedirs('dist',exist_ok=True);open('dist/드래곤라이더_시험판.html','w').write(h.replace('<!--JS-->','<script>'+one+'</script>'));print('build ok',ver)
