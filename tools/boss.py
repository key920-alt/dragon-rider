import math,numpy as np
from PIL import Image,ImageDraw
hx=lambda s:tuple(int(s[i:i+2],16) for i in(1,3,5))
W,H=136,124;CX=68
B=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16
YY,XX=np.mgrid[0:H,0:W]
def spline(p,closed=True,n=10):
    P=p if closed else [p[0]]+p+[p[-1]];N=len(P);o=[]
    for i in range(N if closed else N-3):
        a,b,c,d=[np.array(P[(i+j+(-1 if closed else 0))%N],float) for j in range(4)]
        for t in np.linspace(0,1,n,endpoint=False):
            o.append(tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)))
    if not closed:o.append(tuple(P[-2]))
    return o
class C:
    def __init__(s):s.a=np.zeros((H,W,4),np.uint8)
    def mask(s,pts,sm=True):
        m=Image.new('L',(W,H));ImageDraw.Draw(m).polygon([(CX+x,y) for x,y in(spline(pts) if sm else pts)],fill=255);return np.array(m)>0
    def fill(s,m,ramp,f,ol=None,dith=.5):
        v=np.clip(f(XX-CX+.0,YY+.0),0,.999)*len(ramp);i=np.clip(np.floor(v+(B[YY%4,XX%4]-.5)*dith),0,len(ramp)-1).astype(int)
        s.a[m]=np.array([hx(c)+(255,) for c in ramp],np.uint8)[i][m]
        if ol:
            e=m&~(np.roll(m,1,0)&np.roll(m,-1,0)&np.roll(m,1,1)&np.roll(m,-1,1));s.a[e]=hx(ol)+(255,)
    def both(s,pts,ramp,f,ol=None,sm=True,dith=.5):
        for k in(1,-1):
            m=s.mask([(k*x-(k<0),y) for x,y in pts],sm);s.fill(m,ramp,lambda x,y:f(x*k,y),ol,dith)
    def one(s,pts,ramp,f,ol=None,sm=True,dith=.5):s.fill(s.mask(pts,sm),ramp,f,ol,dith)
    def line(s,pts,c,both=True,w=1,clip=None):
        for k in((1,-1) if both else(1,)):
            m=Image.new('L',(W,H));ImageDraw.Draw(m).line([(CX+k*x-(k<0),y) for x,y in spline(pts,False)],fill=255,width=w);m=np.array(m)>0
            s.a[m]=hx(c)+(255,)
    def px(s,x,y,c,both=False):
        for q in((x,-x-1) if both else(x,)):s.a[y,CX+q]=hx(c)+(255,)
def outline(a,c):
    m=a[...,3]>0;o=(np.roll(m,1,0)|np.roll(m,-1,0)|np.roll(m,1,1)|np.roll(m,-1,1))&~m;a[o]=hx(c)+(255,);return a
def queen():
    c=C();OL='#2a0f3c'
    wing=['#ffe9fb','#ffb6ec','#f47ad8','#c04cc4','#7c2fa0','#46206e']
    dist=lambda x0,y0,r:(lambda x,y:np.hypot(x-x0,(y-y0)*1.1)/r)
    # lower wings with tails
    c.both([(4,58),(22,58),(40,64),(46,76),(40,86),(36,92),(41,104),(38,113),(31,104),(27,93),(16,84),(7,72)],['#d8fff8','#8af0ea','#48b8dc','#3a78c4','#38489c','#2c2a6c'],dist(6,60,50),OL)
    for p in([(8,62),(24,68),(37,84)],[(7,64),(20,76),(33,98)],[(9,61),(28,63),(43,74)]):c.line(p,'#c8fff6')
    # upper wings
    c.both([(4,56),(10,38),(24,17),(43,6),(60,5),(63,14),(58,22),(61,31),(55,38),(55,47),(46,52),(36,60),(18,61)],wing,dist(4,54,72),OL)
    for p in([(6,54),(22,34),(55,8)],[(7,55),(28,41),(57,21)],[(8,56),(30,47),(57,32)],[(8,57),(28,53),(50,48)]):c.line(p,'#ffd8f8')
    c.line([(6,52),(14,34),(28,17),(44,8),(60,6)],'#ffe9fb')
    for x,y,r in((44,19,6),(45,38,4),(36,74,4)):
        for q,co in((r,OL),(r-1,'#ffc23a'),(r-2,'#fff2a0'),(r-3,'#e0389a')):
            if q>0:
                for k in(1,-1):c.a[((XX-CX+(k<0))*k-x)**2+(YY-y)**2<=q*q]=hx(co)+(255,)
    for x,y in((58,12),(55,27),(51,43),(41,55),(33,88),(37,104)):
        for dx,dy in((0,0),(1,0),(0,1),(1,1)):c.px(x+dx-3,y+dy,'#ffffff',True)
    # back hair
    hair=['#fff6c4','#ffe07a','#f4b844','#c67a34','#7e4430']
    c.both([(0,20),(9,20),(14,29),(14,42),(18,54),(16,66),(20,78),(13,74),(9,62),(0,50)],hair,lambda x,y:.25+x/26+(y-20)/140,'#5a2c30')
    for p in([(9,30),(10,46),(14,60),(15,70)],[(11,28),(13,44),(16,56)]):c.line(p,'#ffe07a')
    # skirt: layered petals
    pr=['#ffd0f4','#e88ae6','#b858d4','#8038b4','#54248c','#341660']
    c.both([(2,60),(14,70),(23,84),(27,98),(21,103),(12,98),(3,80)],pr,lambda x,y:.35+(y-60)/80+x/70,OL)
    c.both([(0,58),(10,68),(16,84),(17,100),(11,110),(4,102),(0,84)],pr,lambda x,y:.2+(y-60)/85+x/50,OL)
    c.one([(-1,58),(6,66),(10,82),(8,100),(0,117),(-2,117),(-10,100),(-12,82),(-8,66)],pr,lambda x,y:.05+(y-60)/90+np.abs(x+1)/26,OL)
    for p in([(0,64),(0,88),(0,110)],[(3,66),(6,82),(5,98)]):c.line(p,'#ffd0f4')
    c.line([(14,76),(20,90),(20,99)],'#e88ae6');c.line([(11,74),(14,90),(12,104)],'#ffb0ee')
    for x,y in((23,98),(12,106)):
        for dx in(0,1):
            for dy in(0,1):c.px(x+dx-1,y+dy,'#ffe07a',True)
    # arms
    sk=['#fff4e6','#ffdcc4','#eeb49c','#b8748a']
    c.both([(7,43),(11,42),(20,48),(29,44),(31,46),(29,49),(20,54),(10,49)],sk,lambda x,y:(y-41)/13,'#6a2c50')
    c.both([(17,48),(27,44),(29,49),(25,56),(26,66),(19,58)],pr,lambda x,y:(y-44)/26,OL)
    # torso
    c.both([(0,40),(7,41),(9,45),(7,52),(5,58),(7,64),(0,66)],pr,lambda x,y:.1+x/14+(y-40)/70,OL)
    c.one([(-4,34),(3,34),(3,40),(7,42),(3,47),(-1,49),(-4,47),(-8,42),(-4,40)],sk,lambda x,y:.1+(38-y)*.16*(y<39)+np.abs(x)*.03,None,False)
    c.both([(4,40),(12,39),(15,43),(11,47),(6,45)],['#fff2a0','#ffc23a','#c67a34'],lambda x,y:(y-39)/8,'#6a3424')
    for y in(53,57):c.px(0,y,'#ffe07a',True)
    c.one([(-1,47),(2,50),(-1,54),(-4,50)][::1],['#ffffff','#7af0ff','#2a8ad8'],lambda x,y:(y-47)/7,'#6a3424',False)
    c.both([(0,59),(7,60),(8,63),(0,65)],['#fff2a0','#ffc23a','#c67a34'],lambda x,y:x/8,None,False)
    # ears + face
    c.both([(8,26),(17,21),(12,31),(8,31)],sk,lambda x,y:.3+(y-20)/16,'#6a2c50',False)
    c.both([(0,15),(8,17),(10,25),(8,32),(3,37),(0,38)],sk,lambda x,y:.05+x/22+(y>34)*.3,'#6a2c50')
    c.a[18:36,CX-2:CX+2][c.a[18:36,CX-2:CX+2][...,2]<100]=hx('#fff4e6')+(255,)
    c.a[17:36,CX-1:CX+1]=hx('#fff4e6')+(255,)
    # eyes: glowing, sharp
    for x,y,co in[(2,25,'#3a1040'),(3,24,'#3a1040'),(4,24,'#3a1040'),(5,24,'#3a1040'),(6,23,'#3a1040'),(7,23,'#3a1040'),
      (2,26,'#ffffff'),(3,25,'#7a18a8'),(4,25,'#7a18a8'),(5,25,'#ffffff'),(6,24,'#3a1040'),(3,26,'#ff3cc8'),(4,26,'#ff3cc8'),(5,26,'#ffffff'),(3,27,'#ffb0f0'),(4,27,'#ffb0f0'),(5,27,'#c888a8'),
      (6,29,'#ffb0b8'),(7,29,'#ffb0b8')]:c.px(x,y,co,True)
    c.px(0,30,'#eeb49c');c.px(-1,33,'#c0305c');c.px(0,33,'#c0305c');c.px(1,32,'#c0305c');c.px(-2,32,'#c0305c')
    # bangs
    c.both([(0,11),(8,13),(12,20),(12,33),(10,37),(9,28),(7,21),(3,19),(0,23)],hair,lambda x,y:.05+x/22+(y-12)/60,'#7e4430')
    c.a[12:18,CX-1:CX+1]=hx('#ffe07a')+(255,)
    c.line([(3,14),(8,18),(10,28)],'#fff6c4')
    # crown
    g=['#fffbd0','#ffd84a','#e09a2a','#94542a']
    c.both([(0,2),(2,8),(4,9),(6,4),(8,10),(11,7),(10,15),(0,13)],g,lambda x,y:x/14+(y-3)/24,'#6a3424',False)
    c.a[4:13,CX-1:CX+1]=hx('#ffd84a')+(255,);c.a[7:11,CX-2:CX+2]=hx('#ff3cc8')+(255,);c.a[7:9,CX-1:CX]=hx('#ffffff')+(255,)
    c.px(6,3,'#7af0ff',True);c.px(11,6,'#7af0ff',True)
    # orbs in hands
    for k in(1,-1):
        X=(XX-CX+(k<0))*k-33;Y=YY-41;q=np.hypot(X,Y)
        for r,co in((6.2,'#7a10a0'),(5.2,'#ff3cc8'),(3.6,'#ff9ae8'),(2,'#ffffff')):c.a[q<=r]=hx(co)+(255,)
    return Image.fromarray(outline(c.a,'#120820'))
if __name__=='__main__':
    q=queen();b=Image.new('RGBA',q.size,'#16263f');b.alpha_composite(q);b.resize((W*8,H*8),0).save('queen_test.png')
