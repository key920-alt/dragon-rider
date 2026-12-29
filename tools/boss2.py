import math,inspect
import numpy as np
from PIL import Image
import boss
from boss import hx
class C(boss.C):
    f=1
    def both(s,pts,ramp,f,ol=None,sm=True,dith=.5):
        U=np.zeros((boss.H,boss.W),bool)
        for k in(1,-1):
            m=s.mask([(k*x-(k<0),y) for x,y in pts],sm);s.fill(m,ramp,lambda x,y:f(np.abs(x*k+(k<0)),y),None,dith);U|=m
        if ol:
            P=np.pad(U,1);e=U&~(P[:-2,1:-1]&P[2:,1:-1]&P[1:-1,:-2]&P[1:-1,2:]);s.a[e]=hx(ol)+(255,)
def outline(a,c):
    P=np.pad(a[...,3]>0,1);o=(P[:-2,1:-1]|P[2:,1:-1]|P[1:-1,:-2]|P[1:-1,2:])&~(a[...,3]>0);a[o]=hx(c)+(255,);return a
XX,YY,CX=boss.XX,boss.YY,boss.CX
def circ(c,x,y,r,cols,both=True,lx=-.35,ly=-.4):
    for k in((1,-1) if both else (1,)):
        X=(XX-CX+(k<0))*k-x if both else XX-CX-x;Y=YY-y;q=np.hypot(X,Y);m=q<=r
        sx=lx*(k if both else 1);v=np.clip(np.hypot(X-sx*r,Y-ly*r)/(r*1.45),0,.999)
        i=np.clip((v*len(cols)+(boss.B[YY%4,XX%4]-.5)*.5).astype(int),0,len(cols)-1);c.a[m]=np.array([hx(q)+(255,) for q in cols],np.uint8)[i][m]
def ol(c,x,y,r,col,both=True):
    for k in((1,-1) if both else (1,)):
        q=np.hypot((XX-CX+(k<0))*k-x if both else XX-CX-x,YY-y);c.a[(q<=r)]=hx(col)+(255,)
def rnd(c,o='#0a0818'):return Image.fromarray(outline(c.a,o))
def giant(b=0,rage=False):
    c=C();O='#0c1838'
    sk=['#f4fdff','#c4ecfb','#86c4ea','#5590cc','#365f9e','#223a70'] if not rage else ['#fbe8ff','#d8b8f6','#a07ce0','#7350bc','#4c3190','#2c1c60']
    ic=['#ffffff','#d8f8ff','#94e2ff','#4aaee8','#2a6cba'] if not rage else ['#ffffff','#ffd8f0','#ff94c8','#dc4a94','#8a2470']
    fur=['#f2f0ea','#cfcbd0','#9a96a8','#666480','#3e3c58']
    # back crystals
    for P in([(20,44),(26,16),(33,40)],[(29,46),(41,22),(43,48)],[(38,50),(56,36),(48,56)],[(14,40),(15,20),(23,40)]):c.both([(x,y+b*.4) for x,y in P],ic,lambda x,y:.15+(y-16)/42+(x-30)/80,O,False)
    # legs
    c.both([(5,92),(22,90),(25,108),(26,118),(6,118),(4,106)],sk,lambda x,y:.35+(x-4)/60+(y-90)/60,O)
    c.both([(4,112),(27,112),(29,121),(4,121)],fur,lambda x,y:.1+(y-110)/14,O)
    # torso
    c.both([(0,38),(18,37),(33,46),(35,60),(29,78),(25,92),(0,96)],sk,lambda x,y:.02+x/46+(y-38)/110,O)
    c.a[66:82,CX-1:CX+1]=hx(sk[3])+(255,)
    for P in([(2,62),(14,65),(26,58)],[(3,72),(12,74),(20,71)],[(3,80),(11,82),(18,79)]):c.line(P,sk[3])
    c.line([(28,50),(24,58),(15,62)],sk[4])
    # cracks
    for P in([(20,48),(17,54),(20,60),(16,68)],[(9,68),(12,75),(9,82)]):c.line(P,ic[2])
    # belt + fur
    c.both([(0,84),(27,82),(29,90),(26,100),(20,94),(15,104),(9,96),(4,107),(0,99)],fur,lambda x,y:.05+(y-82)/30+x/90,O,False)
    c.both([(0,82),(28,80),(28,86),(0,88)],['#d8a24a','#a06a2c','#683c20'],lambda x,y:x/30,O,False)
    circ(c,0,85,5,['#fff6d0','#ffd23c','#c07a24'],False);circ(c,0,85,2.6,ic[:3],False)
    # arms
    B=b
    c.both([(26,42),(40,44),(50,52+B*.5),(54,66+B),(52,80+B),(41,82+B),(40,68+B),(34,58),(26,56)],sk,lambda x,y:.1+(x-26)/52+(y-42)/90,O)
    c.both([(38,70+B),(55,68+B),(56,80+B),(39,82+B)],['#d8a24a','#a06a2c','#683c20'],lambda x,y:(x-38)/20,O,False);c.line([(39,75+B),(55,74+B)],'#ffe08a')
    c.both([(37,82+B),(57,81+B),(61,90+B),(59,99+B),(50,103+B),(40,102+B),(35,93+B)],sk[:5],lambda x,y:.05+(x-36)/60+(y-81-B)/36,O)
    for i,x in enumerate((38,43.5,49,54.5)):ol(c,x+1,99.5+B-(i in(0,3)),3.9,O);circ(c,x+1,99.5+B-(i in(0,3)),3,sk[:4])
    c.both([(35,88+B),(41,86+B),(42,95+B),(37,97+B)],sk[:4],lambda x,y:(y-86-B)/12,O)
    # pauldron fur
    c.both([(16,40),(26,34),(40,38),(46,47),(41,52),(37,47),(33,54),(28,47),(23,52),(20,45)],fur,lambda x,y:(y-34)/22,O,False)
    # horns
    c.both([(12,20),(22,20),(30,13),(31,2),(35,13),(31,25),(20,30),(12,28)],['#fff2d0','#e0c090','#a87c50','#6c4830'],lambda x,y:.1+(y-2)/34,O)
    for x,y in((22,23),(27,20),(30,15)):c.px(x,y,'#6c4830',True);c.px(x,y+1,'#6c4830',True)
    # head
    c.both([(0,10),(11,12),(16,22),(15,34),(8,42),(0,44)],sk,lambda x,y:.02+x/24+(y-12)/70,O)
    c.both([(0,8),(12,10),(17,18),(15,22),(7,20),(0,22)],['#e6eef8','#aebfd8','#7488ae','#465680'],lambda x,y:x/20+.1,O);c.line([(1,12),(10,14)],'#ffffff')
    c.both([(0,3),(3,12),(0,18)],ic,lambda x,y:(y-3)/20,O,False)
    c.a[18:40,CX-1:CX+1]=hx(sk[1])+(255,)
    ey=('#ffffff','#7af0ff') if not rage else('#ffff9a','#ff3c3c')
    for x in range(4,11):c.px(x,24+(x<6)-(x>8),'#101c40',True);c.px(x,25+(x<6)-(x>8),'#101c40',True)
    for x in range(5,10):c.px(x,26,ey[1],True)
    for x in(6,7):c.px(x,26,ey[0],True);c.px(x,27,ey[1],True)
    c.both([(0,28),(4,31),(3,33),(0,34)],[sk[1],sk[3]],lambda x,y:x/5,None,False)
    # beard of ice
    c.both([(0,35),(9,33),(15,30),(17,40),(13,52),(10,46),(8,60),(5,51),(3,66),(0,56)],ic,lambda x,y:.02+(y-32)/36+x/40,O,False)
    c.both([(0,36),(6,35),(6,38),(0,38)],['#18284e'],lambda x,y:x*0,None,False);c.px(3,37,'#ffffff',True);c.px(3,38,'#ffffff',True)
    c.line([(6,40),(7,52)],'#ffffff');c.line([(12,38),(12,46)],'#ffffff')
    return rnd(c,'#050a1c')
def phoenix(f=1,rage=False):
    c=C();O='#4a0c1c' if not rage else '#0c1450'
    fl=['#fffbd8','#ffe45a','#ffae2c','#f4682a','#c8303a','#7c1c40'] if not rage else ['#ffffff','#c8fbff','#6ad8ff','#3a92f4','#3a50cc','#2c2480']
    au=['#fff2a0','#ffc23a','#c67a34']
    def feather(x,y,a,L,w,t):
        dx,dy=math.cos(a),math.sin(a);n=(-dy,dx);P=[(x,y)]
        for q,s in((.3,1),(.7,.95)):P.append((x+dx*L*q+n[0]*w*s,y+dy*L*q+n[1]*w*s))
        P.append((x+dx*L,y+dy*L))
        for q,s in((.7,.95),(.3,1)):P.append((x+dx*L*q-n[0]*w*s,y+dy*L*q-n[1]*w*s))
        c.both(P,fl,lambda X,Y:t+.62*np.hypot(X-x,Y-y)/L,O);c.line([(x+dx*3,y+dy*3),(x+dx*L*.5,y+dy*L*.5),(x+dx*L*.86,y+dy*L*.86)],fl[1])
    # tail
    for a,L in((.42,52),(.2,60)):feather(3,68,math.pi/2-a,L,4.5,.12)
    c.one([(-1,66),(4,84),(4,104),(0,122),(-1,122),(-5,104),(-5,84)],fl,lambda x,y:.1+(y-66)/80,O)
    for x,y in((25,113),(15,121)):
        for r,q in((4,O),(3,'#ffd23c'),(1.6,'#e0389a' if not rage else '#ffffff')):ol(c,x,y-4,r,q)
    # wings: three layers
    up=(1-f)*1.25
    for i in range(9):
        a=-1.05+i*.235+up*(1-i/14);feather(12,46,a,(56-abs(i-2.4)*3.4)*(.86+.14*f),5.2,.24)
    for i in range(7):
        a=-.95+i*.27+up*(1-i/12);feather(11,46,a,38-abs(i-2)*2,4.8,.1)
    for i in range(5):
        a=-.8+i*.34+up;feather(9,46,a,23,4.6,-.02)
    # body
    c.both([(0,34),(9,38),(14,50),(12,64),(6,76),(0,82)],fl,lambda x,y:.02+x/22+(y-36)/80,O)
    c.a[38:80,CX-1:CX+1]=hx(fl[0])+(255,)
    for y,w in((48,8),(54,9),(60,8),(66,6)):
        for x in range(1,w,4):
            c.px(x,y,fl[3],True);c.px(x+1,y+1,fl[3],True);c.px(x+2,y,fl[3],True)
    c.both([(0,50),(5,54),(0,60)],['#ffffff','#7af0ff','#2a8ad8'] if not rage else ['#ffffff','#ffd0f0','#ff5ab0'],lambda x,y:(y-50)/10,'#6a3424',False)
    # talons
    c.both([(5,74),(9,76),(10,84),(8,82),(7,87),(5,82),(3,85),(4,78)],au,lambda x,y:(y-74)/14,'#5a2c18',False)
    # crest
    for x,y,a,L in((2,18,-1.45,17),(4,18,-1.08,16),(6,20,-.72,14)):feather(x,y,a,L,2.6,.05)
    # head
    c.both([(0,14),(7,16),(11,24),(9,33),(5,40),(0,42)],fl,lambda x,y:.02+x/19+(y-14)/80,O);c.a[17:38,CX-1:CX+1]=hx(fl[0])+(255,)
    c.both([(0,27),(4,30),(2,37),(0,42)],au,lambda x,y:x/5+(y-27)/30,'#5a2c18',False)
    for x,y in((3,24),(4,24),(5,23),(6,23),(7,22),(8,22)):c.px(x,y,'#3a0818',True)
    for x,y in((4,25),(5,25),(6,24),(7,24)):c.px(x,y,'#ffffff',True)
    for x,y in((5,26),(6,25)):c.px(x,y,'#28c0ff' if not rage else '#ff2a5a',True)
    c.line([(10,40),(14,44),(12,49)],'#ffd84a');
    for x,y in((10,41),(13,45)):circ(c,x,y,2,au)
    return rnd(c,'#1c0614' if not rage else '#04061c')
def elder(f=1,rage=False):
    c=C();c.f=1;O='#0c0820'
    sc=['#cfd8ff','#92a0ea','#5e68c4','#40439a','#2a2a6c','#1a183f'] if not rage else ['#ffe0c8','#f49a7a','#c4504c','#8e2c44','#5c1c3c','#30102a']
    mem=['#a070d8','#7a48b4','#562c8c','#381c64','#22103f'] if not rage else ['#ffb04a','#f06a30','#b83430','#741e34','#3c1028']
    bn=['#fff8e0','#e8d0a0','#b08c64','#6c5040'];ch=['#fff0c8','#e4c08a','#b0845c','#74503c']
    m=lambda P:[(14+(x-14)*f if x>14 else x,y+(1-f)*max(0,x-14)*.5) for x,y in P]
    # tail
    c.one([(8,84),(16,96),(26,104),(38,104),(46,97),(48,88),(53,96),(47,108),(36,114),(22,113),(8,104),(0,92)],sc,lambda x,y:.3+(y-86)/50,O)
    c.one([(46,94),(44,80),(51,72),(56,82),(53,96)],bn,lambda x,y:(y-72)/26,O)
    # wings
    W1=[(10,48),(20,30),(34,14),(52,4),(66,10),(64,26),(67,44),(58,40),(56,60),(47,52),(42,72),(33,60),(24,74),(16,66)]
    c.both(m(W1),mem,lambda x,y:.05+np.hypot(x-10,(y-50)*1.1)/72,O)
    c.both(m([(13,50),(26,34),(42,22),(54,22),(52,36),(48,46),(38,52),(28,60),(18,62)]),mem,lambda x,y:-.05+np.hypot(x-10,(y-50)*1.1)/78,None)
    for P in([(33,14),(50,24),(66,43)],[(33,15),(47,38),(56,58)],[(32,16),(38,42),(42,70)],[(30,18),(27,46),(24,72)]):
        c.line(m(P),sc[4],w=3);c.line(m([(x-.6,y-.6) for x,y in P]),sc[2])
    c.line(m([(10,48),(20,30),(33,14),(51,4),(66,9)]),sc[5],w=7);c.line(m([(10,47),(20,29),(33,13),(51,4),(65,9)]),sc[3],w=5);c.line(m([(10,45),(20,27),(33,12),(50,3)]),sc[1],w=1)
    c.both(m([(31,14),(29,2),(37,10)]),bn,lambda x,y:(y-2)/14,O,False)
    # legs/claws
    c.both([(10,80),(22,80),(28,92),(26,104),(16,106),(10,96)],sc,lambda x,y:.25+(x-8)/40+(y-80)/60,O)
    for x in(16,21,26):c.both([(x-2,102),(x+2,102),(x,112)],bn,lambda X,Y:(Y-102)/11,O,False)
    # body
    c.both([(0,46),(14,46),(23,58),(24,76),(17,94),(0,102)],sc,lambda x,y:.08+x/32+(y-48)/120,O)
    c.both([(0,50),(9,52),(12,66),(11,82),(7,94),(0,98)],ch,lambda x,y:x/16+(y-50)/130,O)
    for y in range(57,97,6):c.line([(0,y+1),(5,y),(11 if y<84 else 8,y-2)],ch[3])
    # arms
    c.both([(18,54),(29,56),(35,68),(32,80),(25,82),(26,70),(18,66)],sc,lambda x,y:.12+(x-18)/24+(y-54)/70,O)
    for x in(24,29,33):c.both([(x-2,79),(x+2,79),(x-1,90)],bn,lambda X,Y:(Y-79)/12,O,False)
    # neck + shoulders spikes
    c.both([(0,34),(11,34),(14,48),(9,56),(0,58)],sc,lambda x,y:.2+x/22,O)
    for x,y in((16,46),(22,54)):c.both([(x-3,y+3),(x+5,y-8),(x+4,y+5)],bn,lambda X,Y:(Y-y+8)/14,O,False)
    # horns
    c.both([(8,18),(15,16),(22,9),(22,2),(29,10),(25,19),(15,26),(9,25)],bn,lambda x,y:.05+(y-0)/28,O)
    c.both([(11,28),(22,25),(27,29),(20,32),(12,33)],bn,lambda x,y:(y-24)/10,O,False)
    # head
    c.both([(0,10),(8,12),(14,20),(15,30),(10,37),(9,46),(5,53),(0,55)],sc,lambda x,y:.02+x/20+(y-12)/90,O)
    c.both([(0,12),(3,14),(3,34),(0,40)],sc[:3],lambda x,y:x/4,None,False)
    for y in(15,21,27):c.both([(0,y-3),(3,y+2),(0,y+3)],bn,lambda X,Y:X/4,O,False)
    c.both([(3,25),(13,19),(14,23),(5,29)],[sc[4]],lambda x,y:x*0,None,False)
    e=('#ffffff','#ff3c50') if not rage else('#ffffff','#ffe22a')
    for x,y in((5,28),(6,28),(7,27),(8,27),(9,26),(10,26),(11,25),(6,29),(7,29),(8,28),(9,28),(10,27)):c.px(x,y,e[1],True)
    c.px(8,28,'#1a0418',True);c.px(8,27,'#1a0418',True);c.px(6,28,e[0],True);c.px(10,26,e[0],True)
    c.px(3,44,'#0c0820',True);c.px(4,44,'#0c0820',True);c.px(4,43,'#0c0820',True)
    c.both([(0,48),(8,45),(8,47),(0,50)],['#0c0820'],lambda x,y:x*0,None,False)
    for x in(2,5,7):c.px(x,49,'#ffffff',True);c.px(x,50,'#ffffff',True)
    circ(c,0,70,4.6,[ '#ffffff','#ff8ad0','#c02c8c'] if not rage else ['#ffffff','#ffe22a','#ff7a1c'],False)
    return rnd(c,'#04030f')
def golem(pal,b=0):
    c=C();r,co,ey,O=pal
    c.both([(3,74),(11,74),(12,84),(3,84)],r,lambda x,y:.3+(y-74)/14,O,False)
    c.both([(12,52+b),(21,55+b),(24,66+b),(23,76+b),(15,77+b),(14,66+b)],r,lambda x,y:.15+(x-12)/16+(y-52)/50,O,False)
    c.both([(0,48),(12,48),(17,56),(14,70),(9,77),(0,78)],r,lambda x,y:.02+x/20+(y-48)/60,O,False)
    c.both([(0,36),(8,36),(11,42),(9,50),(0,52)],r,lambda x,y:.02+x/14+(y-36)/40,O,False)
    c.both([(12,48),(18,44),(23,50),(21,57),(14,55)],r,lambda x,y:(y-44)/16,O,False)
    circ(c,0,62,5.4,[O,O],False);circ(c,0,62,4.4,co,False)
    for P in([(5,54),(8,60),(6,68)],[(17,60),(20,68)],[(4,37),(6,40)]):c.line(P,co[1])
    for x in(3,4,5,6):c.px(x,43,O,True);c.px(x,44,ey,True)
    c.px(4,44,'#ffffff',True)
    return rnd(c)
GP={'I':(['#ffffff','#cdeefc','#8cc6ea','#5488c4','#345890'],['#ffffff','#9af4ff','#38b0e8'],'#4af0ff','#101c44'),
 'R':(['#f0b08a','#c47656','#94503e','#643430','#3e2026'],['#fff6b0','#ffb02c','#f0501c'],'#ffd23c','#240c14'),
 'S':(['#d8dcf4','#a0a6cc','#6e74a4','#484c7c','#2c2e54'],['#ffffff','#d89aff','#8a3ce0'],'#e08aff','#100c2a')}
def wisp(k):
    c=C();r=['#ffffff','#e8c8ff','#b07aff','#7038d8','#3c1c90'];s=k*3
    c.one([(-9,66),(-11,56),(-6+s,46),(-4,50),(0-s,36),(4,48),(8-s,44),(11,56),(9,67),(0,73)],r,lambda x,y:np.hypot(x,(y-62)*.9)/22,'#1c0c48')
    for y in range(58,63):c.px(4,y,'#160838',True);c.px(3,y,'#160838',True)
    c.px(4,58,'#ffffff',True)
    for x in(-2,-1,0,1):c.px(x,66,'#160838')
    return rnd(c)
