import re,random,math,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageFont
src=open('/home/claude/key920-alt/innerpeace/src/sprites.js',encoding='utf8').read()
SPR={m[1]:re.findall(r'"([^"]*)"',m[2]) for m in re.finditer(r'^  (\w+): \[\n(.*?)\n  \],',src,re.S|re.M)}
W,H,S=180,320,5
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
def spr(rows,pal,k=1):
    w=max(map(len,rows));im=Image.new('RGBA',(w,len(rows)))
    for y,r in enumerate(rows):
        for x,c in enumerate(r):
            if c in pal: im.putpixel((x,y),hx(pal[c])+(255,))
    return im.resize((w*k,len(rows)*k),0)
def outline(im,c):
    a=im.split()[3].point(lambda v:255 if v>0 else 0)
    big=Image.new('L',(im.width+2,im.height+2));
    for dx,dy in((0,1),(2,1),(1,0),(1,2)):
        t=Image.new('L',big.size);t.paste(a,(dx,dy));big=ImageChops.lighter(big,t)
    o=Image.new('RGBA',big.size);o.paste(hx(c)+(255,),(0,0),big);o.alpha_composite(im,(1,1));return o
def dragon(p):
    w,h=84,74;im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im);cx=42
    def both(pts,c):
        d.polygon(pts,fill=c);d.polygon([(2*cx-x-1,y) for x,y in pts],fill=c)
    def line(pts,c,wd=1):
        d.line(pts,fill=c,width=wd);d.line([(2*cx-x-1,y) for x,y in pts],fill=c,width=wd)
    # tail
    for i in range(24):
        x=cx-1+round(3*math.sin(i/5));r=max(1,5-i//5);d.rectangle((x-r,46+i,x+r,46+i),fill=p['b']);d.point((x,46+i),fill=p['h'])
    d.polygon([(cx-5+round(3*math.sin(4.6)),67),(cx+3+round(3*math.sin(4.6)),67),(cx-1+round(3*math.sin(4.6)),73)],fill=p['h'])
    # wings
    both([(38,28),(26,14),(10,12),(1,26),(3,40),(9,35),(14,46),(20,38),(27,48),(37,42)],p['m'])
    both([(38,30),(27,22),(14,22),(5,33),(9,34),(14,43),(20,36),(27,45),(37,40)],p['m2'])
    line([(37,29),(26,14),(10,12),(1,26)],p['b'],3);line([(26,15),(14,44)],p['b']);line([(26,15),(27,46)],p['b']);line([(25,14),(4,38)],p['b'])
    line([(37,28),(26,13),(11,11)],p['l'])
    both([(9,12),(6,7),(12,10)],p['h'])
    # legs/body/neck/head
    both([(36,44),(31,50),(33,53),(38,50)],p['d'])
    d.ellipse((cx-9,24,cx+8,52),fill=p['b']);d.ellipse((cx-9,24,cx-4,52),fill=p['d']);d.ellipse((cx-7,25,cx+7,50),fill=p['b'])
    d.rectangle((cx-4,14,cx+3,28),fill=p['b']);d.line((cx-4,14,cx-4,26),fill=p['d'])
    d.polygon([(cx-6,8),(cx-3,1),(cx+2,1),(cx+5,8),(cx+4,14),(cx-5,14)],fill=p['b']);d.line((cx-2,2,cx-3,8),fill=p['l'])
    both([(37,11),(33,18),(35,19),(39,13)],p['h'])
    im.putpixel((cx-5,8),hx(p['e'])+(255,));im.putpixel((cx+4,8),hx(p['e'])+(255,))
    for y in(16,20,24,50): d.polygon([(cx-2,y+2),(cx+1,y+2),(cx,y-1),(cx-1,y-1)],fill=p['h'])
    return outline(im,p['o'])
def rider(hair,cloth):
    rows=[r.replace('S','H').replace('E','H') if i<7 else r for i,r in enumerate(SPR['archer'][:11])]
    f=lambda c,k:'#%02x%02x%02x'%tuple(int(v*k) for v in hx(c))
    return spr(rows,{'O':'#1c241e','H':hair,'h':f(hair,.78),'T':cloth,'C':f(cloth,.6),'G':'#e8c668','P':'#2c364c','W':'#c58a4a','S':'#f6d6ba','B':'#5c402a'})
def tree(im,x,y,r,cs):
    d=ImageDraw.Draw(im);d.ellipse((x-r+2,y-r+4,x+r+2,y+r+4),fill=cs[0]);d.ellipse((x-r,y-r,x+r,y+r),fill=cs[1])
    d.ellipse((x-r+1,y-r,x+r-3,y+r-4),fill=cs[2]);d.ellipse((x-r+3,y-r+1,x+1,y-1),fill=cs[3])
def cloud(im,x,y,k,cs,rng):
    d=ImageDraw.Draw(im);b=[(x+rng.randint(-14,14)*k,y+rng.randint(-3,3)*k,rng.randint(5,9)*k) for _ in range(7)]
    for o,c in((3,cs[0]),(0,cs[1]),(-2,cs[2])):
        for a,e,r in b:
            q=r if o>=0 else r-3
            if q>0:d.ellipse((a-q,e-q*.7+o,a+q,e+q*.7+o),fill=c)
def bgA(r):
    im=Image.new('RGB',(W,H),'#7cc65a');d=ImageDraw.Draw(im)
    for _ in range(260):
        x,y=r.randrange(W),r.randrange(H);d.line((x,y,x+1,y),fill=r.choice(['#92d96c','#69b34c']))
    riv=[(100+38*math.sin(y/48),y) for y in range(-5,H+5)]
    for ww,c in((19,'#dcc98a'),(16,'#3f9bd6'),(12,'#58b8ec')):
        for x,y in riv:d.line((x-ww,y,x+ww,y),fill=c)
    for _ in range(26):
        x,y=riv[r.randrange(H)];x+=r.randint(-8,5);d.line((x,y,x+4,y),fill='#b4e6ff')
    for _ in range(40):
        x,y=r.randrange(W),r.randrange(H)
        if abs(x-riv[y][0])>22:d.rectangle((x,y,x+1,y+1),fill=r.choice(['#ffd84a','#ff8fb8','#ffffff']))
    for y in sorted(r.randrange(H+10) for _ in range(95)):
        x=r.randrange(-4,W+4);q=r.randint(7,12)
        if abs(x-riv[min(y,H-1)][0])>q+20:tree(im,x,y,q,['#3f7d38','#3c8b3e','#55ab48','#83d163'])
    return im
def bgB(r):
    im=Image.new('RGB',(W,H),'#0f1a33');d=ImageDraw.Draw(im)
    riv=[(80-34*math.sin(y/52),y) for y in range(-5,H+5)]
    for ww,c in((17,'#0c2a4a'),(13,'#12406b'),(7,'#1b5f8f')):
        for x,y in riv:d.line((x-ww,y,x+ww,y),fill=c)
    for y in sorted(r.randrange(H+10) for _ in range(130)):
        x=r.randrange(-4,W+4);q=r.randint(8,14)
        if abs(x-riv[min(y,H-1)][0])>q+13:tree(im,x,y,q,['#080f20','#12283f','#183a50','#235266'])
    return im
def bgC(r):
    im=Image.new('RGB',(W,H));d=ImageDraw.Draw(im)
    st=['#5a4a9c','#7a55a8','#a562ae','#d072a6','#f08a94','#ffab86','#ffcb8c']
    bay=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
    for y in range(H):
        for x in range(W):
            t=y/H*(len(st)-1.01);i=int(t);im.putpixel((x,y),hx(st[i+(1 if (t-i)*16>bay[y%4][x%4] else 0)]))
    for x,y,k in((34,120,1),(148,212,1.3)):
        d.polygon([(x-22*k,y),(x+22*k,y),(x+10*k,y+16*k),(x+2*k,y+28*k),(x-9*k,y+17*k)],fill='#6b4a78');d.polygon([(x-22*k,y),(x,y),(x-3*k,y+26*k),(x-9*k,y+17*k)],fill='#85608c')
        d.ellipse((x-22*k,y-5*k,x+22*k,y+5*k),fill='#8fc77a')
        for a in(-13,-3,8):tree(im,int(x+a*k),int(y-6*k),int(5*k),['#4f7d62','#5d9468','#7cb872','#b5e08a'])
    for x,y,k in((20,60,1),(160,96,1),(20,190,1.3),(100,250,1.2),(165,290,1.6),(30,305,1.8),(95,318,1.6)):cloud(im,x,y,k,['#c878a8','#ffc2b0','#ffe6cc'],r)
    return im
ST={
'A':dict(bg=bgA,o='#1c241e',arrow=('#ffffff','#46b03c'),aura='#b8ff7a',eb=('#ffffff','#f03c5a','#7a1030'),glow=0,ui='#24352a',hair='#c8d6ec',cl='#3d7fb3',
 dr=dict(b='#e0503a',d='#a83028',l='#ff9a70',m='#c23c34',m2='#f59a4c',h='#ffe9b8',e='#fff04a',o='#1c241e')),
'B':dict(bg=bgB,o='#060a16',arrow=('#ffffff','#40ff9c'),aura='#2cff9a',eb=('#ffffff','#ff3cc8','#7a10a0'),glow=1,ui='#0a1226',hair='#c8d6ec',cl='#6a4a9a',
 dr=dict(b='#8a2436',d='#571628',l='#ff6a4a',m='#6c1c34',m2='#c8402e',h='#ffcf7a',e='#ffff80',o='#060a16')),
'C':dict(bg=bgC,o='#3a2450',arrow=('#ffffff','#38b8a8'),aura='#d8fff0',eb=('#ffffff','#7a48e8','#3a1c88'),glow=.45,ui='#3a2450',hair='#f0cc6a',cl='#3f8a4a',
 dr=dict(b='#f07a6a',d='#c0505e',l='#ffc0a0',m='#d85a6a',m2='#ffb27a',h='#fff2d0',e='#fff27a',o='#3a2450'))}
MP=lambda o:{'slime':{'O':o,'L':'#dcffc8','H':'#78d25a','D':'#46963c','E':'#1c241e','M':'#285a28'},'bat':{'O':o,'W':'#b48ae0','B':'#6a48a0','E':'#ffffff'},
 'mush':{'O':o,'R':'#d25046','W':'#ffecdc','C':'#f0dec4','E':'#1c241e'},'queen':{'O':o,'W':'#ffc8e6','G':'#ffd65c','H':'#faeaa8','S':'#f6d6ba','E':'#1e325a','D':'#be78e6'}}
def font(s):
    import subprocess
    p=subprocess.check_output(['fc-match','-f','%{file}|%{index}',':lang=ko:bold']).decode().split('|');return ImageFont.truetype(p[0],s,index=int(p[1]))
