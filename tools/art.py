import base64,io,json,math,random,inspect,re
import numpy as np
from PIL import Image,ImageDraw
import base,boss
from boss import C,outline,hx
# ---- dragon with wing frames
src=inspect.getsource(base.dragon).replace('def dragon(p):','def dragon2(p,f=1,ph=0):\n    m=lambda P:[((38-(38-x)*f) if x<36 else x,y+(1-f)*(36-x)*.35 if x<36 else y) for x,y in P]')
src=src.replace("def both(pts,c):","def both(pts,c):\n        pts=m(pts)").replace("def line(pts,c,wd=1):","def line(pts,c,wd=1):\n        pts=m(pts)").replace('math.sin(i/5)','math.sin(i/5+ph)').replace('math.sin(4.6)','math.sin(4.6+ph)')
exec(src,base.__dict__);dragon=base.dragon2
# ---- queen with wing frames / rage palette
s=open('boss.py',encoding='utf8').read();s=s[:s.index("if __name__")]
s=s.replace("def queen():\n    c=C()","def queen(f=1,rage=False):\n    c=C();c.f=f")
s=s.replace("    def both(s,pts,ramp,f,ol=None,sm=True,dith=.5):\n","    f=1\n    def mp(s,P):return [((4+(x-4)*s.f if x>4 else x),y+(1-s.f)*x*.12) for x,y in P]\n    def both(s,pts,ramp,f,ol=None,sm=True,dith=.5):\n        pts=s.mp(pts)\n")
s=s.replace("both=True,w=1,clip=None):\n","both=True,w=1,clip=None):\n        pts=s.mp(pts)\n")
s=s.replace("(36,74,4)):\n","(36,74,4)):\n        x,y=c.mp([(x,y)])[0]\n").replace("(33,88),(37,104)):\n","(33,88),(37,104)):\n        x,y=map(int,c.mp([(x,y)])[0])\n")
s=s.replace("    # back hair\n","    c.f=1\n    # back hair\n")
s=s.replace("    # lower wings with tails\n","    if rage:wing=['#fff0c0','#ffb060','#ff5a4a','#d02848','#8a1440','#4a0c2c']\n    low=['#ffe0a0','#ff9a5a','#e0483c','#a82440','#6c1838','#3a0c28'] if rage else ['#d8fff8','#8af0ea','#48b8dc','#3a78c4','#38489c','#2c2a6c']\n    # lower wings with tails\n")
s=s.replace("(7,72)],['#d8fff8','#8af0ea','#48b8dc','#3a78c4','#38489c','#2c2a6c']","(7,72)],low").replace("'#c8fff6')","'#ffd8a0' if rage else '#c8fff6')")
s=s.replace("'#ff3cc8'),(4,26,'#ff3cc8')","'#ff2020' if rage else '#ff3cc8'),(4,26,'#ff2020' if rage else '#ff3cc8')")
ns={};exec(s,ns);queen=ns['queen']
def crop(im,w,y0,y1):return im.crop((68-w,y0,68+w,y1))
def fin(c,o='#0a0818'):return Image.fromarray(outline(c.a,o))
def bat(up):
    c=C();r=['#e4c8ff','#b48ae8','#7e54c0','#50308c','#341c60']
    y=-9 if up else 5
    P=[(4,60),(10,55+y//2),(17,50+y),(23,54+y),(22,62+y*.6),(18,60+y*.5),(15,67+y*.3),(11,63+y*.2),(7,69)]
    c.both(P,r,lambda x,yy:x/26+.1,'#1e0e3c')
    for p in([(4,61),(17,51+y)],[(4,62),(15,66+y*.3)]):c.line(p,'#341c60')
    c.both([(2,50),(6,45),(8,54)],r,lambda x,yy:.5,'#1e0e3c',False)
    c.one([(-8,60),(-6,53),(0,51),(5,53),(7,60),(5,67),(0,70),(-6,67)],r,lambda x,yy:.15+(yy-51)/26+np.abs(x)/22,'#1e0e3c')
    for x,yy,k in((2,58,'#fff6a0'),(3,58,'#ffe040'),(4,57,'#ffe040'),(3,59,'#ff9a2a'),(2,59,'#ff9a2a'),(1,64,'#ffffff'),(1,65,'#ffffff'),(0,63,'#2a0f3c'),(2,63,'#2a0f3c')):c.px(x,yy,k,True)
    return crop(fin(c),26,38,76)
def leafwing(c,up):
    y=-6 if up else 4
    c.both([(12,58),(19,50+y),(27,49+y),(28,56+y),(20,62+y*.4)],['#f0fff8','#b4f4ec','#6cc8dc','#3c84b4'],lambda x,yy:(x-12)/18,'#143048');c.line([(13,58),(26,51+y)],'#ffffff')
def slime(up):
    c=C();leafwing(c,up);r=['#f0ffc8','#b4f47a','#68d058','#34a058','#1c6c58']
    c.one([(-15,72),(-14,60),(-7,52),(0,50),(7,52),(14,60),(15,72),(8,76),(-8,76)],r,lambda x,y:((x+5)**2*.6+(y-55)**2)**.5/24,'#0c2c30')
    c.both([(0,51),(3,43),(10,42),(8,48)],['#e0ff9a','#6cd850','#2c8840'],lambda x,y:x/11,'#0c2c30',False)
    for dx in range(2):
        for dy in range(4):c.px(5+dx,62+dy,'#0c2028',True)
    c.px(5,62,'#ffffff',True);c.px(8,67,'#ff9ab0',True);c.px(9,67,'#ff9ab0',True)
    for x in(-2,1):c.px(x,68,'#0c2028')
    c.px(-1,69,'#0c2028');c.px(0,69,'#0c2028')
    for x,y in((-9,57),(-8,56),(-7,55),(-10,58),(-9,58)):c.px(x,y,'#ffffff')
    return crop(fin(c),30,38,80)
def mush(up):
    c=C();leafwing(c,up)
    c.one([(-8,60),(7,60),(9,74),(4,78),(-5,78),(-10,74)],['#fff8e4','#f4dcc0','#d0a890','#94687c'],lambda x,y:.1+np.abs(x+2)/16+(y-60)/50,'#3c1830')
    c.one([(-18,62),(-15,50),(-6,43),(5,43),(14,50),(17,62),(8,65),(-9,65)],['#ffc0a0','#ff7a5c','#e03c4c','#a82050','#6c1448'],lambda x,y:((x+6)**2*.5+(y-46)**2)**.5/24,'#3c1030')
    for x,y,q in((-8,51,3),(4,48,2.4),(10,56,2.8),(-13,59,1.8),(-1,57,2.2)):
        m=(ns['XX']-68-x)**2+(ns['YY']-y)**2<=q*q;c.a[m]=hx('#fff4d8')+(255,)
    for dy in range(3):c.px(3,68+dy,'#2a1028',True);c.px(4,68+dy,'#2a1028',True)
    c.px(3,68,'#ffffff',True);c.px(2,67,'#2a1028',True);c.px(5,66,'#2a1028',True);c.px(4,66,'#2a1028',True)
    c.px(-1,73,'#a03050');c.px(0,73,'#a03050')
    return crop(fin(c),30,36,82)
HR=['#ff00f0','#ff00f1','#ff00f2','#ff00f3'];CR=['#00ff10','#00ff11','#00ff12','#00ff13']
def rider(job):
    c=C();hd='#1c2440';co='#0e1a38'
    def body(w=8,y0=58):c.one([(-w+2,y0),(w-3,y0),(w,72),(4,75),(0,72),(-5,75),(-w-1,72)],CR,lambda x,y:np.abs(x+1.5)/14+(y-y0)/34,co)
    def hair(y1=62):
        c.one([(-7,53),(-5,47),(0,45),(5,47),(7,53),(6,59),(0,y1),(-6,59)],HR,lambda x,y:((x+3)**2+(y-49)**2)**.5/15,hd)
        c.line([(-2,48),(-4,53),(-3,59)],HR[2],False);c.line([(2,48),(3,54),(2,59)],HR[2],False)
    if job=='archer':
        body()
        for i in range(11):c.px(-5+i,60+i if 60+i<71 else 70,'#a06a3c')
        hair();c.line([(8,48),(13,54),(13,64),(8,71)],'#ffcf6a',False,2);c.line([(8,48),(8,71)],'#fff8e0',False)
    if job=='mage':
        body(9,59);hair(65)
        c.line([(12,50),(12,74)],'#a06a3c',False,2)
        for r,k in((4.4,'#1a4a8a'),(3.4,'#4ab0ff'),(2,'#d8f6ff')):
            m=(ns['XX']-68-12)**2+(ns['YY']-47)**2<=r*r;c.a[m]=hx(k)+(255,)
        c.one([(-13,55),(-8,50),(0,48),(8,50),(12,55),(8,59),(0,61),(-9,59)],CR,lambda x,y:((x+5)**2*.5+(y-51)**2)**.5/12,co)
        c.one([(-6,55),(-5,49),(-2,43),(3,39),(8,41),(4,45),(5,51),(6,55),(0,58)],CR,lambda x,y:.05+(x+6)/15,co)
        c.line([(-6,55),(0,57),(6,55)],'#ffd84a',False,2)
    if job=='sword':
        body(9);c.both([(5,57),(11,56),(13,61),(9,64),(5,62)],['#ffffff','#c4d0e4','#8494b4','#50607e'],lambda x,y:(x-4)/14+(y-56)/14,hd)
        hair()
        c.one([(14,40),(16,43),(16,63),(12,63),(12,43)],['#ffffff','#d4e6ff','#8ab4e8'],lambda x,y:(x-11)/5,'#1c3060',False)
        c.one([(9,63),(19,63),(19,66),(9,66)],['#ffe27a','#d89a2a'],lambda x,y:(y-62)/4,'#5a3410',False);c.line([(14,66),(14,72)],'#7a4a2a',False,2)
    if job=='fighter':
        body(7,60);c.both([(4,58),(10,58),(13,64),(9,66),(4,63)],['#ffe4cc','#f0b898','#b87860'],lambda x,y:(x-3)/11,'#4a2028')
        for k in(-14,13):
            for r,q in((5,'#4a0c18'),(4,'#c82c3c'),(2.4,'#ff7a6a')):
                m=(ns['XX']-68-k)**2+(ns['YY']-61)**2<=r*r;c.a[m]=hx(q)+(255,)
        hair(60);c.line([(-6,52),(0,53),(6,52)],'#ff3c4c',False,3);c.line([(5,53),(9,58),(8,65)],'#ff3c4c',False,2);c.line([(4,54),(6,60),(4,67)],'#c01c34',False,2)
        for x,y in((-5,46),(-1,44),(3,45)):c.px(x,y-1,HR[1]);c.px(x,y,HR[0])
    return fin(c).crop((48,36,88,80))
def egg():
    c=C();c.one([(-9,64),(-7,54),(0,46),(7,54),(9,64),(5,73),(-5,73)],['#fff6d0','#ffc870','#f07a3c','#b83c38','#701c3c'],lambda x,y:((x+3)**2+(y-54)**2)**.5/24,'#3c1020')
    for x,y in((-3,58),(3,64),(-4,68),(4,55)):
        for a,b in((0,0),(1,0),(0,1),(1,1)):c.px(x+a,y+b,'#fff0a0')
    return crop(fin(c),12,43,77)
def bg():
    r=random.Random(5);h=640;im=Image.new('RGB',(180,h),'#0f1a33')
    rx=lambda y:88+42*math.sin(y*2*math.pi/320)+14*math.sin(y*2*math.pi/640+1)
    d=ImageDraw.Draw(im)
    for ww,c in((19,'#0c2546'),(15,'#123c64'),(8,'#1a5680')):
        for y in range(h):d.line((rx(y)-ww,y,rx(y)+ww,y),fill=c)
    for _ in range(70):
        y=r.randrange(h);x=rx(y)+r.randint(-11,8);d.line((x,y,x+r.randint(2,5),y),fill='#3a86ac')
    T=sorted((r.randrange(h),r.randrange(-4,184),r.randint(8,14)) for _ in range(270))
    for y,x,q in T:
        if abs(x-rx(y))>q+15:
            for o in(-h,0,h):
                if -20<y+o<h+20:base.tree(im,x,y+o,q,['#080f20','#12283f','#183a50','#235266'])
    for _ in range(46):
        y=r.randrange(6,h-6);x=r.randrange(180)
        if abs(x-rx(y))>20:
            cc=r.choice(['#5affc8','#7ae0ff','#c88aff']);d.rectangle((x-1,y,x+1,y),fill=cc);d.point((x,y-1),fill='#ffffff')
    return im.convert('P',palette=Image.ADAPTIVE,colors=32)
P=base.ST['B']['dr'];A={}
for i,(f,ph) in enumerate(((1,0),(.86,.5),(.66,1),(.86,1.5))):A['dragon%d'%i]=dragon(P,f,ph)
for i,f in enumerate((1,.88,.72)):
    A['queen%d'%i]=queen(f);A['queenR%d'%i]=queen(f,True)
for n,fn in(('bat',bat),('slime',slime),('mush',mush)):A[n+'0']=fn(1);A[n+'1']=fn(0)

for j in('archer','mage','sword','fighter'):A['r_'+j]=rider(j)
A['egg']=egg();A['logo']=Image.open('/home/claude/key920-alt/innerpeace/src/logo_word.png').convert('RGBA')
A['bg']=bg()
o={}
for k,im in A.items():
    b=io.BytesIO();im.save(b,'PNG',optimize=True);o[k]='data:image/png;base64,'+base64.b64encode(b.getvalue()).decode()
open('../src/art.js','w').write("'use strict';\nconst ART="+json.dumps(o)+";\n")
print(sum(map(len,o.values())),{k:v.size for k,v in A.items()})
sh=Image.new('RGBA',(620,480),'#16263f');x=y=0;mh=0
for k,im in A.items():
    if k in('bg','logo'):continue
    if x+im.width>620:x=0;y+=mh+4;mh=0
    sh.alpha_composite(im.convert('RGBA'),(x,y));x+=im.width+4;mh=max(mh,im.height)
sh.resize((1860,1440),0).save('/tmp/sheet.png');A['bg'].convert('RGB').save('/tmp/bg.png')

def ramp(b,h):
    b=np.array(hx(h),float);return [tuple(int(v) for v in np.clip(b*k+q,0,255)) for k,q in((1.05,45),(1,8),(.74,0),(.5,4))]
t=Image.new('RGBA',(400,100),'#16263f')
for i,(j,h,k) in enumerate((('archer','#c8d6ec','#3d7fb3'),('mage','#8c4632','#6a4a9a'),('sword','#f0cc6a','#b04040'),('fighter','#2a2a3a','#e3e8ef'))):
    im=A['r_'+j].copy();a=np.array(im)
    for R_,rr in((HR,ramp(1,h)),(CR,ramp(1,k))):
        for m,v in zip(R_,rr):a[(a[...,:3]==hx(m)).all(-1),:3]=v
    d=A['dragon0'].copy();d.alpha_composite(Image.fromarray(a),(22,14));t.alpha_composite(d,(6+i*98,10))
t.resize((1600,400),0).save('/tmp/riders.png')
