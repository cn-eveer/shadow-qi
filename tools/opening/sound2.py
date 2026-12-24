# Score for recorded instruments (FluidR3 GM, played by fluidsynth) and effects layered from recordings. Mixed in stems with one shared hall.
import json,numpy as np,wave,struct,subprocess,os,re
from concurrent.futures import ThreadPoolExecutor
src=open('sound.py').read(); exec(src[:src.index("S={ # K shadow")])      # the small tools: whoosh, thud, sw, bp, env, stones...
SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'; W='stems'; os.makedirs(W,exist_ok=True)
def vl(n):
    o=[n&127]; n>>=7
    while n:o.insert(0,(n&127)|128);n>>=7
    return bytes(o)
def midi(fn,ev): # ev: (ms, bytes)
    ev=sorted(ev,key=lambda e:(e[0],e[1][0]&0xF0!=0xC0 and e[1][0]&0xF0!=0xB0,e[1][0]&0xF0!=0x80));d=b'\x00\xff\x51\x03\x0f\x42\x40';t=0
    for ms,b in ev:ms=int(ms);d+=vl(ms-t)+b;t=ms
    d+=b'\x00\xff\x2f\x00';open(fn,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,1000)+b'MTrk'+struct.pack('>I',len(d))+d)
def render(name,ev):
    midi(f'{W}/{name}.mid',ev);subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','.5','-r',str(SR),'-T','wav','-O','s16','-F',f'{W}/{name}.wav',SF,f'{W}/{name}.mid'],check=True,capture_output=True)
    w=wave.open(f'{W}/{name}.wav');return np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).T/32768.
sel=lambda ch,bank,prog:[bytes([0xB0|ch,0,bank]),bytes([0xC0|ch,prog])]
def fit(x,n=N):y=np.zeros((2,n));m=min(n,x.shape[1]);y[:,:m]=x[:,:m];return y
# ---------- one-shots ----------
ONE={} ; order=[]
def O(prog,key,d=1.,vel=112,bank=0):
    k=(bank,prog,key,d,vel)
    if k not in ONE:ONE[k]=None;order.append(k);return np.zeros(int(.3*SR))+1e-6
    return ONE[k] if ONE[k] is not None else np.zeros(int(.3*SR))+1e-6
D=lambda key,kit=16,vel=118,d=1.:O(kit,key,d,vel,128)
def load():
    ev=[]
    for i,(b,p,key,d,v) in enumerate(order):
        T=i*5000;ch=9 if b==128 else 0;ev+=[(T,x) for x in (sel(ch,b,p) if ch==0 else [bytes([0xC9,p])])];ev+=[(T+40,bytes([0x90|ch,key,v])),(T+40+d*1000,bytes([0x80|ch,key,0]))]
    y=render('ones',ev).mean(0)
    for i,k in enumerate(order):
        a=y[int((i*5+.04)*SR):int((i*5+4.6)*SR)];m=np.abs(a).max()
        if m<1e-4:print('SILENT one-shot',k)
        nz=np.nonzero(np.abs(a)>m*.012)[0];s0=max(0,(nz[0] if len(nz) else 0)-40);e0=(nz[-1] if len(nz) else 1000)+400;a=a[s0:e0]/max(m,1e-6);ONE[k]=a*np.minimum(1,(len(a)-np.arange(len(a)))/800)
def P(x,r): # play faster / slower (r may glide: a pair)
    n=len(x);r0,r1=(r if isinstance(r,tuple) else (r,r));m=int(n/((r0+r1)/2));pos=np.cumsum(np.linspace(r0,r1,m));pos=pos[pos<n-1];return np.interp(pos,np.arange(n),x)
def F(x,d,a=.004): # cut to length with a fade
    n=int(d*SR);x=np.pad(x[:n],(0,max(0,n-len(x))));n=len(x);x*=np.minimum(1,np.arange(n)/(a*SR))*np.clip((n-np.arange(n))/(.35*n),0,1);return x
drv=lambda x,g:np.tanh(x*g)/np.tanh(g)
rev=lambda x:x[::-1]
def am(x,f,d):t=np.arange(len(x))/SR;return x*(1+d*np.sin(2*np.pi*f*t+2*np.sin(2*np.pi*3.1*t)))
nz=lambda d,lo,hi,k=6:bp(ns(d),lo,hi)*env(d,.001,k)
boom=lambda g=1.:mixs((0,D(35,48)*1.1),(0,P(O(116,43,1.5),.8)*.9),(0,thud(.55,95,33,.15)*.9),(0,nz(.05,900,6000)*.5))
body=lambda:mixs((0,P(D(36,16),.9)),(0,P(O(116,55),1.05)*.8),(0,nz(.06,500,5000)*.9),(0,F(D(39,16),.09)*.35))        # a blow on a body or a glove
clang=lambda r=1.:mixs((0,F(P(D(55,16),1.35*r),.7)*.55),(0,F(P(D(53,16),1.5*r),.9)*.5),(0,F(P(O(14,84,2.),1.41*r),.9)*.33),(.004,F(P(O(14,91,2.),1.09*r),.7)*.25),(0,nz(.03,2500,14000,4)*.9))
shieldhit=lambda:mixs((0,F(P(O(14,60,2.),1.0),1.1)*.5),(0,F(P(D(52,16),1.2),.5)*.45),(0,P(O(116,55),1.2)*.8),(0,F(P(O(114,55),.72),.5)*.45),(0,nz(.05,600,7000)*.8))
air=lambda d,lo,hi,p=.45:whoosh(d,lo,hi,p)*.8+F(np.pad(P(O(121,60,2.),1.3),(0,SR*2)),d)[:int(d*SR)]*0
glass=lambda n=9,sp=.12,lo=84,hi=103:mixs(*[(R.uniform(0,sp),F(P(O(98 if i%3 else 9,int(lo+i*3%(hi-lo)),1.2,100),R.uniform(1.0,1.5)),.7)*R.uniform(.2,.5)) for i in range(n)],(0,nz(.16,4500,15000,5)*.35))
harp=lambda ks_,st,p=46,g=.5:mixs(*[(i*st,O(p,k_,1.2,104)*g) for i,k_ in enumerate(ks_)])
vox=lambda ks_,d,p=52:sum(F(np.pad(O(p,k_,3.5,108),(0,SR*4)),d,.09) for k_ in ks_)/len(ks_)**.6
beast=lambda key,d,g=5,p=57,rate=24:drv(am(F(P(O(p,key,2.5,120),(.86,.62)),d,.05),rate,.7),g)*.8+F(bp(np.pad(ns(d),(0,10)),200,1500),d,.08)*.35
S={
'K_dragon':lambda:mixs((0,air(.75,140,1500,.72)*1.2),(0,beast(36,.7,4)*.5),(.1,F(rev(P(D(49,16),.8)[:int(.6*SR)]),.6)*.35)),'K_hit':body,'K_slash':lambda:mixs((0,air(.24,1500,9000)*1.2),(.05,F(P(D(53,16),2.1),.45)*.22)),'K_blade':lambda:clang(1.25),
'K_jump':lambda:air(.36,400,3000,.4),'K_charge':lambda:mixs((0,F(rev(P(D(49,48),.7)[:int(1.05*SR)]),1.05,.3)*.6),(0,beast(33,1.05,3)*.5),(0,F(np.pad(O(77,50,2.),(0,SR*2)),1.)*.4)),
'T_guard':lambda:mixs((0,body()),(0,P(O(116,60),1.2)*.5)),'T_whoosh':lambda:air(.28,180,1700,.55),'T_charge':lambda:mixs((0,F(rev(P(D(49,16),1.)[:int(.45*SR)]),.45,.1)*.5),(0,vox([50,57],.45,53)*.6)),
'T_charge2':lambda:mixs((0,F(rev(P(D(49,48),.75)[:int(1.3*SR)]),1.3,.5)*.7),(0,vox([38,50,57],1.3,53)*np.linspace(.2,1,int(1.3*SR))[:int(1.3*SR)]*.7),(0,sw(1.3,60,240,1.5)*np.linspace(0,.4,int(1.3*SR)))),
'T_palm':lambda:mixs((0,boom()),(0,D(57,48)*.35),(0,P(O(47,38,2.),.9)*.7),(0,air(.4,250,2500,.2)*.7)),
'M_hit':lambda:mixs((0,P(O(115,60),1.0)),(0,P(O(12,48),1.)*.6),(0,P(D(75,16),.85)*.7),(0,P(O(116,60),1.4)*.35),(0,nz(.02,1500,8000,4)*.5)),'M_whirl':lambda:mixs(*[(i*.08,air(.15,350+i*90,2100+i*350)*(.55+.12*i)) for i in range(4)]),
'G_ring':lambda:clang(.9),'G_slash':lambda:mixs((0,air(.3,600,6500,.4)*1.2),(.06,F(P(D(53,16),1.7),.6)*.28)),'G_fire':lambda:mixs((0,fire(.95)*.9),(0,air(.6,120,1100,.3))),'G_big':lambda:mixs((0,boom()*.8),(0,air(.35,400,6000,.3)),(.03,clang(.85)*.55),(.04,fire(1.2)*1.0)),
'A_fall':lambda:air(.45,3000,260,.8),'A_land':lambda:mixs((0,boom()*1.2),(0,shieldhit()*.6),(.04,stones(.4,14)*.5)),'A_shield':shieldhit,'A_sword':lambda:mixs((0,air(.36,220,2600,.5)*1.3),(.12,F(P(O(14,72,2.),1.2),.7)*.2)),'A_big':lambda:mixs((0,boom()),(0,clang(.62)*.7),(0,F(O(14,50,3.),1.8)*.5),(0,air(.4,250,3000,.3))),
'A_aegis':lambda:mixs((0,F(rev(P(D(49,16),1.1)[:int(.3*SR)]),.3)*.4),(.06,F(P(O(14,62,3.),1.),2.)*.4),(.06,vox([62,69,74,78],1.8)*.7),(.06,harp([74,78,81,86,90],.035,98,.3)),(.06,thud(.5,120,45,.1)*.6)),
'A_dome':lambda:mixs((0,F(P(O(98,79,2.),1.),1.)*.5),(0,F(O(14,79,2.),1.1)*.4),(0,F(P(D(53,16),.9),.6)*.3),(0,P(O(116,57),1.1)*.7)),'A_break':lambda:mixs((0,glass(18,.3,80,106)*1.1),(0,D(57,16)*.4),(0,boom()*.7)),
'J_shot':lambda:mixs((0,F(P(O(127,60,2.),1.),1.2)*1.1),(0,P(D(38,16),.8)*.55),(0,P(D(36,16),.85)*.8),(0,nz(.09,300,9000,5)*1.1)),'J_ping':lambda:F(P(O(14,96,1.),(1.9,.9)),.42)*.45+0,'J_spin':lambda:mixs(*[(i*.055,F(P(D(75 if i%2 else 37,16),1.9),.06)*.5) for i in range(8)]),
'R_jet':lambda:mixs((0,bp(ns(.65),300,5200)*np.sin(np.pi*tt(.65)/.65)**.6*.9),(0,F(P(O(125,60,2.),1.8),.6)*.3)),'R_spring':lambda:mixs((0,F(P(O(114,72,1.),(.7,1.7)),.5)*.6),(0,F(P(O(107,50,1.),(.8,1.9)),.4)*.6)),'R_hit':lambda:mixs((0,body()*.9),(0,F(P(O(80,76,.5),(1.4,.6)),.14)*.25),(0,P(D(40,24),1.)*.5)),
'R_beam':lambda:mixs((0,am(F(np.pad(O(87,45,3.),(0,SR*3)),1.1,.03),31,.35)*.6),(0,am(F(np.pad(O(81,69,3.),(0,SR*3)),1.1,.03),23,.3)*.3),(0,bp(ns(1.1),1800,9000)*env(1.1,.03,2)*.25),(0,D(36,24)*.6)),
'L_cast':lambda:mixs((0,harp([62,65,69,74,77,81,86,89,93],.075,46,.45)),(0,harp([86,89,93,98],.17,98,.3)),(0,vox([62,69,74],1.4)*.55)),'L_big':lambda:mixs((0,boom()),(0,glass(12,.1)*.8),(0,F(O(14,74,3.),1.6)*.35),(0,vox([62,69,74,81],1.1)*.7),(0,D(55,48)*.4)),'L_glass':lambda:glass(8),
'L_spike':lambda:mixs((0,boom()*.55),(0,glass(12,.14,80,106)),(0,F(P(O(98,74,2.),.8),.9)*.4),(.02,stones(.25,7)*.4)),'L_shield':lambda:mixs((0,F(O(98,86,2.),1.)*.55),(0,F(O(14,86,2.),.9)*.4),(0,F(O(92,74,2.),.6)*.4),(0,P(O(116,60),1.4)*.5)),'L_bolt':lambda:mixs((0,F(P(O(98,96,1.),(1.6,.6)),.3)*.6),(0,air(.26,900,6000,.3)),(0,F(P(O(46,86,1.),(1.5,.7)),.3)*.4)),
'V_kick':lambda:mixs((0,body()),(0,air(.14,1500,9000,.3)*.9)),'V_land':lambda:mixs((0,P(O(116,55),1.)*.6),(0,bp(ns(.35),900,5000)*env(.35,.004,4)*.45)),'V_charge':lambda:mixs((0,F(rev(P(D(49,16),1.3)[:int(.42*SR)]),.42,.1)*.7),(0,F(P(O(90,57,1.),(.6,2.2)),.42,.1)*.4)),
'V_dash':lambda:mixs((0,air(.4,7000,380,.25)*1.3),(0,F(P(D(57,16),1.6),.5)*.2)),'V_boom':lambda:mixs((0,boom()*1.2),(0,D(57,48)*.45),(0,nz(.25,300,9000,6)*.8)),
'P_shell':lambda:mixs((0,P(O(115,50),.8)),(.07,P(O(115,45),.75)*.8),(0,P(O(12,40),1.)*.6)),'P_clonk':lambda:mixs((0,P(O(115,43),.62)*1.),(0,P(O(114,48),.6)*.35),(0,P(O(116,55),1.)*.7)),'P_spin':lambda:mixs(*[(.09*i*(1-.02*i),F(P(D(69,16),.6+.03*i),.12)*(.3+.05*i)) for i in range(15)],(0,air(1.4,160,900,.5)*.8)),
'P_splash':lambda:mixs((0,F(P(O(122,60,2.),2.2)[int(.35*SR):],.7,.01)*.8),(0,nz(.35,600,7000,5)*.6),*[(R.uniform(.04,.45),F(P(O(76,74+_*3,.4),(1.,1.5)),.16)*.35) for _ in range(6)]),'P_drop':lambda:mixs((0,F(P(O(102,72,1.),1.),.4)*.6),(.11,F(P(O(76,84,.4),(.9,1.5)),.18)*.6)),'P_sparkle':lambda:harp([86,90,93,98],.06,9,.4),
'S_step':lambda:mixs((0,F(P(D(37,40),.7),.08)*.7),(.05,F(P(D(37,40),.9),.06)*.45)),'S_card':lambda:mixs((0,F(P(D(39,40),1.2),.12)*.8),(.08,nz(.13,2600,9000,3)*.4)),'S_imps':lambda:mixs(*[(i*.09,(F(P(O(70,40,.4),1.),.1)*.7 if i%2 else F(O(9,86+i,.6),.4)*.45)) for i in range(8)]),
'S_demon':lambda:mixs((0,boom()),(0,beast(31,1.5,6)*.9),(.02,vox([38,39,44],1.6,52)*.8),(0,F(O(19,26,3.),1.6)*.5),(0,F(P(D(52,48),.6),1.4)*.35)),'S_growl':lambda:beast(34,.55,6),'S_swing':lambda:mixs((0,air(.36,130,1500,.6)*1.4),(0,beast(36,.34,4)*.4)),
'S_angel':lambda:mixs((0,vox([62,66,69,74,78],3.2)*1.1),(.05,harp([62,66,69,74,78,81,86,90],.09,46,.5)),(.1,F(O(14,74,3.),2.4)*.4)),'S_clap':lambda:mixs((0,F(D(39,16),.12)*.7),(0,P(O(116,64),1.5)*.35)),
'H_glass':lambda:mixs((0,F(O(98,98,1.),.5)*.45),(.1,F(O(9,96,1.),.5)*.4)),'H_rumble':lambda:mixs((0,bp(ns(1.7),28,150)*2.*np.sin(np.pi*tt(1.7)/1.7)),*[(i*.11,P(O(116,40),.7+.03*i)*(.2+.04*i)) for i in range(13)],(.1,stones(1.3,34)*.6)),'H_stone':lambda:mixs((0,boom()*.8),(0,stones(.35,14)*.9),(0,P(D(41,48),.7)*.5)),'H_big':lambda:mixs((0,boom()*1.3),(0,D(57,48)*.4),(.02,stones(.9,34)*.9)),'H_crumble':lambda:stones(.8,34,130)*.9,
'U_flute':lambda:mixs((0,F(O(77,81,.5),.5)*.8),(.27,F(O(77,84,.4),.4)*.7),(.45,F(O(77,86,1.2),1.3)*.9)),'U_flute2':lambda:mixs(*[(i*.1,F(O(77,k_,.4),.4)*.8) for i,k_ in enumerate([81,86,89])]),'U_purr':lambda:am(F(P(O(43,31,2.5),.7),.95,.1),23,.95)*.9,'U_roar':lambda:mixs((0,beast(38,.85,7,58,29)*1.1),(0,P(O(116,43),.7)*.4)),'U_tusk':lambda:mixs((0,body()),(0,F(P(O(12,43),.8),.4)*.8),(0,clang(.9)*.3)),
'U_eagle':lambda:mixs((0,am(F(P(O(111,88,1.5,120),(1.35,.95)),.6,.02),34,.3)*.55),(.02,am(F(P(O(111,89,1.5,120),(1.4,.93)),.55,.02),31,.3)*.35)),'U_trumpet':lambda:mixs((0,drv(am(F(P(O(56,70,2.,124),(.8,1.12)),.95,.02),38,.35),4)*.6),(0,drv(am(F(P(O(57,58,2.,124),(.8,1.1)),.95,.02),33,.4),4)*.5)),'U_stomp':lambda:mixs((0,boom()),(0,stones(.2,5)*.3)),
'X_final':lambda:mixs((0,boom()*1.6),(.0,D(57,48)*.7),(0,P(O(47,33,3.),.8)*.9),(0,F(O(14,50,3.),3.)*.7),(0,clang(.55)*.6),(0,sw(1.2,700,45,.5)*env(1.2,.002,4)*.5))}
SST=R.bit_generator.state
for n in S:
    for _ in range(2):S[n]()
load();R.bit_generator.state=SST
# ---------- the score ----------
B=.4;q=lambda t:round(t/B);bt=[q(c) for c in CUT];END=q(REAL);evt=lambda n,k=0:[t for t,nm,_,s in E['ev'] if nm==n][k]
L={} ; H=np.random.default_rng(3)
LANE={ # bank, program, gain, pan, hall
'sham':(0,106,.50,.12,.22),'koto':(0,107,.42,-.3,.3),'shaku':(0,77,.50,.15,.42),'str':(0,48,.46,-.15,.4),'low':(0,43,.42,.2,.3),'trem':(0,44,.36,0,.4),'viol':(0,40,.30,-.3,.4),'horn':(0,60,.50,-.2,.42),'brass':(0,61,.42,.2,.34),'tbn':(0,57,.40,.25,.34),'choir':(0,52,.42,0,.55),'pizz':(0,45,.62,-.12,.3),'bsn':(0,70,.48,.25,.25),'mar':(0,12,.42,.3,.25),'harp':(0,46,.46,.3,.42),'cel':(0,8,.30,-.35,.45),'bass':(0,34,.50,0,.03),'gl':(0,30,.27,-.75,.1),'gr':(0,29,.27,.75,.1),'pm':(0,28,.36,.1,.1),'timp':(0,47,.52,-.1,.35),'taiko':(0,116,.80,0,.28),'taiko2':(0,117,.42,.35,.28),'kit':(128,16,.62,0,.12),'orch':(128,48,.50,0,.35),'wood':(128,0,.40,.3,.2),'organ':(0,19,.24,0,.5),'bell':(0,14,.36,0,.5)}
def n_(ln,m,b,l,v=90):
    if b*B>=LEN:return
    t=b*B*1000+(H.normal(0,4) if ln not in('kit','bass','gl','gr') else H.normal(0,1.5));t=max(0,t);v=int(np.clip(v+H.normal(0,4),20,127));ch=9 if LANE[ln][0]==128 else 0
    L.setdefault(ln,[]).extend([(t,bytes([0x90|ch,m,v])),(t+max(.05,l*B-.012)*1000,bytes([0x80|ch,m,0]))])
def ph(ln,ns_,b0,b1,tr=0,v=92,leg=.95):
    for o,m,l in ns_:
        if b0+o<b1-.01:n_(ln,m+tr,b0+o,min(l,b1-b0-o)*leg,v+(8 if o%4==0 else 0))
TH=[(0,74,1.5),(1.5,69,.5),(2,72,1),(3,74,1),(4,77,1.5),(5.5,76,.5),(6,74,1),(7,72,1),(8,70,1.5),(9.5,72,.5),(10,74,1),(11,77,1),(12,76,2),(14,73,1),(15,69,1)]
TB=[(0,81,1.5),(1.5,79,.5),(2,77,1),(3,79,1),(4,81,1),(5,84,1),(6,81,1),(7,79,1),(8,77,1.5),(9.5,74,.5),(10,77,1),(11,79,1),(12,76,1),(13,77,.5),(13.5,76,.5),(14,73,1),(15,76,1)]
PR=[[38,53,57,62],[41,53,57,60],[34,53,58,62],[33,52,57,61]] # Dm F Bb A
SHR=[(0,62,.5),(.5,62,.25),(.75,69,.25),(1,74,.5),(1.5,72,.25),(1.75,69,.25),(2,70,.5),(2.5,69,.25),(2.75,67,.25),(3,69,.5),(3.5,65,.25),(3.75,64,.25)] # shamisen riff
def drums(b0,b1,kind,v=100,fill=True):
    for b in range(b0,b1):
        u=(b-b0)%4;last=fill and b==b1-1
        if last:
            for i in range(4):n_('kit',[48,47,45,43][i],b+i*.25,.2,96+i*8);n_('taiko',50-i*2,b+i*.25,.4,92+i*8)
            continue
        if kind=='rock':
            if u in(0,2):n_('kit',36,b,.3,v+14)
            if u==2:n_('kit',36,b+.5,.3,v)
            if u in(1,3):n_('kit',38,b,.3,v+16)
            for h in(0,.5):n_('kit',42 if h else 46 if u==3 else 42,b+h,.2,v-30+(0 if h else 14))
        elif kind=='gallop':
            n_('kit',36,b,.2,v+14);n_('kit',36,b+.5,.2,v);n_('kit',36,b+.75,.2,v)
            if u in(1,3):n_('kit',38,b,.3,v+18)
            n_('kit',51,b,.3,v-26);n_('kit',42,b+.5,.2,v-34)
        elif kind=='break':
            for h,k_,x in {0:[(0,36,16),(.5,42,-30)],1:[(0,38,18),(.75,38,-36)],2:[(.25,38,-40),(.5,36,12),(.75,42,-26)],3:[(0,38,18),(.5,36,6)]}[u]:n_('kit',k_,b+h,.2,v+x)
            for h in(0,.25,.5,.75):n_('kit',42,b+h,.1,v-44+(16 if h in(0,.5) else 0))
        if kind in('taiko','rock','gallop'):
            T=[[(0,43,22),(.75,50,-20)],[(.5,48,-8),(.75,50,-14)],[(0,43,12),(.5,50,-18)],[(0,48,0),(.25,50,-24),(.5,48,-6),(.75,50,-12)]][u]
            for h,k_,x in T:n_('taiko',k_,b+h,.7,v+x-(0 if kind=='taiko' else 12))
def riff(b0,b1,pat,v=100):
    for b in range(b0,b1,4):
        r=PR[((b-b0)//4)%4][0]
        r=r if r>=36 else r+12
        for i,h in enumerate(pat):
            ln=(pat[i+1] if i+1<len(pat) else 4)-h
            if b+h<b1:
                for g in('gl','gr'):
                    for m in(r,r+7,r+12):n_(g,m,b+h,min(ln,1.5)*.9,v+(8 if h==0 else 0))
def bassl(b0,b1,step=.5,v=104):
    for b in range(b0,b1):
        c=PR[((b-b0)//4)%4][0];c=c if c<41 else c-12
        for i in range(int(1/step)):n_('bass',c if c>=28 else c+12,b+i*step,step*.86,v+(8 if i==0 else 0))
def ost(b0,b1,v=84,ln='str',step=.5,up=12): # driving short strings
    for b in range(b0,b1):
        c=PR[((b-b0)//4)%4];pat=[c[1],c[2],c[3],c[2]]
        for i in range(int(1/step)):n_(ln,pat[int((b-b0)/step*1+i)%4]+up,b+i*step,step*.55,v+(16 if i==0 else 0))
def pad(b0,b1,ln='str',v=70,tr=0,Q=PR,ln2=4):
    for b in range(b0,b1,ln2):
        for m in Q[((b-b0)//ln2)%len(Q)][1:]:n_(ln,m+tr,b,min(ln2,b1-b)*1.0,v)
def crash_(b,v=112):n_('orch',57,b,3,v);n_('kit',49,b,2,v-14)
def rise(b,beats=2,v=90):
    for i in range(int(beats*8)):n_('orch',38,b-beats+i/8,.1,int(30+v*(i/(beats*8))**1.3*.8));n_('timp',38 if i%2 else 45,b-beats+i/8,.12,int(28+v*(i/(beats*8))**1.3*.8))
b=bt+[END]
i0,i1,i2,i3,i4,i5,i6,i7,i8,i9,iU,iH,iF,iL,iE=b
# 1  duel and fire: shamisen riff, taiko; the tune enters with the second pair
crash_(0);n_('taiko',36,0,2,124);n_('timp',38,0,2,118)
for b_ in range(0,i1,4):ph('sham',SHR,b_,i1,0,104,.9)
drums(0,8,'taiko',98);drums(8,i1,'rock',98);bassl(8,i1);riff(8,i1,(0,1.5,3),92);pad(0,i1,'trem',58);ph('shaku',TH,4,i1,0,96)
crash_(i1);drums(i1,i2,'rock',100);bassl(i1,i2);riff(i1,i2,(0,.75,1.5,2.5,3),96);ost(i1,i2,78);ph('sham',TH,i1,i2,0,110);ph('viol',TH,i1,i2,12,84)
# 2  the knight: horns, choir, bell
crash_(i2);n_('bell',50,i2,4,110);A1=i2;drums(A1,i4,'taiko',104,False);drums(A1+8,i4,'rock',88);bassl(A1,i4,1);ph('horn',TH+[(o+16,m,l) for o,m,l in TB],A1,i4,-12,112);ph('tbn',TH,A1,i4,-24,100);pad(A1,i4,'choir',88);ost(A1,i4,72,step=.25)
# 3  gun and gadgets
crash_(i4);drums(i4,i5,'rock',106,False);ph('sham',TH,i4,i5,0,108)
crash_(i5,90);bassl(i4,i6);riff(i4,i5,(0,.5,1.5,2,3),96);LY=q(evt('L_cast'))
drums(i5,LY,'break',104);ph('viol',TB,i5,LY,0,92);ost(i5,LY,78)
# Lyra casts: harp, celesta, choir; the drums drop out and come back on her blast
BL=q(evt('L_big'))
for b_ in range(LY,BL):
    c=PR[((b_-LY)//4)%4]
    for k_ in range(4):n_('harp',c[1+(k_+b_)%3]+12+12*(k_//3),b_+k_*.25,.9,86);n_('cel',c[1+(k_*2+b_)%3]+24,b_+k_*.25,.6,70)
pad(LY,i6,'choir',92,12);rise(BL,2);crash_(BL);drums(BL,i6,'break',104)
# 4  Lyra and Miles: fast, strings racing
crash_(i6,96);drums(i6,i7,'break',110);bassl(i6,i7);ost(i6,i7,86,step=.25);ph('viol',TB+[(o+16,m,l) for o,m,l in TH],i6,i7,0,104);ph('sham',TB+[(o+16,m,l) for o,m,l in TH],i6,i7,0,96);riff(i6,i7,(0,1.5,3),84);pad(i6,i7,'choir',66)
# 5  the turtle, the businessman: bassoon, pizzicato, marimba, wood
BN=[(0,50,.5),(1,57,.5),(2,53,.5),(3,57,.5)]
TN=[(0,74,.5),(.5,77,.5),(1,76,.5),(1.5,74,.5),(2,69,1),(3,72,.5),(3.5,73,.5),(4,74,.5),(4.5,81,.5),(5,79,.5),(5.5,77,.5),(6,76,.5),(6.5,73,.5),(7,74,1)]
crash_(i7,70)
for b_ in range(i7,iU):
    u=(b_-i7)%4;k_=(b_-i7)//4%4;tr=[0,0,-4,-5][k_]
    n_('bsn',BN[u][1]+tr-(0),b_,.45,96);n_('pizz',BN[u][1]+tr+12,b_+.5,.4,88);n_('pizz',BN[u][1]+tr-12,b_,.4,96);n_('wood',76 if u%2 else 77,b_+(.5 if u==1 else 0),.2,84)
    if b_<i9:n_('taiko2',55 if u%2 else 48,b_,.4,84);n_('kit',42,b_+.5,.1,60)
for r_ in range(i7,iU,8):ph('mar' if (r_-i7)//8%2 else 'pizz',TN,r_,iU,12 if (r_-i7)//8%2 else 0,104,.8)
ph('koto',TN,i9,iU,0,100)
# 6  the boy and his animals: shakuhachi over koto, then the stampede
RR=q(min(t for t,n,_,s in E['ev'] if n=='U_roar'))
for b_ in range(iU,RR):
    c=[[50,57,62,66],[48,55,60,64],[46,53,58,62],[45,52,57,61]][((b_-iU)//4)%4]
    for h in(0,.5):n_('koto',c[int((b_-iU)*2+h*2)%4]+12,b_+h,1.4,78)
pad(iU,RR,'str',56,0,[[0,57,62,66],[0,55,60,64],[0,53,58,62],[0,52,57,61]])
ph('shaku',[(0,81,1.5),(1.5,78,.5),(2,81,1),(3,86,1),(4,84,1.5),(5.5,81,.5),(6,79,1),(7,76,1),(8,77,1.5),(9.5,81,.5),(10,82,2)],iU,RR,0,100)
rise(RR,2);crash_(RR);drums(RR,iH,'taiko',112);drums(RR,iH,'rock',90,False);bassl(RR,iH);riff(RR,iH,(0,1.5,2,3.5),96);ph('horn',TH,RR,iH,-12,118);ph('tbn',TH,RR,iH,-24,110);ph('shaku',TB,RR,iH,0,96);ost(RR,iH,80)
# 7  stone, the devil, the angel
AN=q(evt('S_angel'));DM=q(evt('S_demon'))
for b_ in range(iH,DM):
    u=(b_-iH)%4
    if u==0:n_('taiko',40,b_,1.5,108);n_('low',38 if (b_-iH)//4%2==0 else 39,b_,3.9,96);n_('tbn',38 if (b_-iH)//4%2==0 else 39,b_,3.6,84)
    if u in(1,3):n_('taiko',46,b_+.5,.6,74)
    for h in(0,.5):n_('pizz',[50,53,57,56][int(u)]+(12 if h else 0),b_+h,.4,82)
ph('bsn',[(0,62,2),(2,63,1),(3,62,1),(4,57,3),(8,65,2),(10,64,1),(11,62,1),(12,61,4)],iH,DM,-12,90)
rise(DM,2);crash_(DM,120);n_('organ',38,DM,min(AN-DM,16),104);n_('organ',45,DM,min(AN-DM,16),100)
for b_ in range(DM,AN):
    u=(b_-DM)%4;r_=[38,38,39,37][((b_-DM)//4)%4]
    n_('bass',r_,b_,.4,110);n_('bass',r_,b_+.5,.4,96)
    if u==0:
        for m in(r_+12,r_+19,r_+24):n_('brass',m,b_,1.6,112)
        for m in(r_+24,r_+27,r_+30):n_('trem',m,b_,4,92);n_('choir',m,b_,4,92)
    if u==2:
        for m in(r_+13,r_+20):n_('brass',m,b_+.5,1.2,108)
drums(DM,AN,'taiko',112);drums(DM,AN,'rock',94,False);riff(DM,AN,(0,1.5,3),92)
AQ=[[50,57,62,66],[47,54,59,62],[43,55,59,62],[45,52,57,61]]
pad(AN,iF,'choir',100,12,AQ);pad(AN,iF,'str',76,12,AQ)
for b_ in range(AN,iF):
    c=AQ[((b_-AN)//4)%4]
    for k_ in range(4):n_('harp',c[k_]+(12 if (b_-AN)%2 else 24),b_+k_*.25,1.2,84)
    if (b_-AN)%4==0:n_('low',c[0]-0,b_,4,84);n_('bell',c[0]+12,b_,3,80)
ph('horn',[(0,66,2),(2,69,2),(4,74,3),(7,73,1),(8,71,2),(10,69,2),(12,69,1),(13,71,1),(14,73,2)],AN,iF,0,92)
# 8  all of them: everything plays the tune
rise(iF,3,100);crash_(iF,124);drums(iF,iL,'gallop',110);bassl(iF,iL);riff(iF,iL,(0,.75,1.5,2,2.75,3.5),100);ost(iF,iL,86,step=.25);ph('horn',TH,iF,iL,0,120);ph('brass',TH,iF,iL,-12,108);ph('sham',TH,iF,iL,0,114);ph('viol',TH,iF,iL,12,100);pad(iF,iL,'choir',96,12)
# 9  the last two: a heartbeat, breath, then the rise into the blow
XB=evt('X_final')/B;ST=evt('T_charge2')/B-1
crash_(iL,90);drums(iL,int(ST)-0,'taiko',104,False)
for b_ in np.arange(np.ceil(ST),np.floor(XB)-1):
    if int(b_)%2==0:n_('taiko',38,b_,1.5,112);n_('taiko',38,b_+.45,1.5,82)
ph('shaku',[(0,74,2),(2,75,.5),(2.5,74,1.5),(4,69,2),(6,70,1),(7,69,2)],int(ST),XB,0,104);ph('sham',SHR,iL,int(ST),0,104)
for m in(38,45,50):n_('trem',m+12,iL,XB-iL,70);n_('low',m,iL,XB-iL,78) if m>40 else None
for i,m in enumerate((62,63,69,74)):n_('trem',m,max(iL,XB-6+i),min(6,6-i),70+i*12)
rise(XB,4,110)
# title
T0=REAL/B;crash_(T0,124);n_('taiko',36,T0,3,127);n_('timp',38,T0,3,124);n_('bell',62,T0,5,112);n_('orch',52,T0,5,110)
for m in(38,50,57):n_('tbn',m,T0,7,112);n_('low',m,T0,8,104)
for m in(50,57,62,65):n_('horn',m,T0,7,112)
for m in(62,65,69,74):n_('str',m,T0,8,100);n_('choir',m,T0,8,112)
for g in('gl','gr'):
    for m in(38,45,50):n_(g,m,T0,6,104)
ph('sham',[(1,74,.5),(1.5,69,.5),(2,72,.5),(2.5,74,.5),(3,77,1.5),(4.5,74,3)],T0,T0+9,0,116);ph('koto',[(3,74,2),(3.25,77,2),(3.5,81,2),(3.75,86,3)],T0,T0+9,0,96)
def lane(k):
    ch=9 if LANE[k][0]==128 else 0;return k,fit(render(k,[(0,x) for x in (sel(0,LANE[k][0],LANE[k][1]) if not ch else [bytes([0xC9,LANE[k][1]])])]+L[k]))
with ThreadPoolExecutor(4) as ex:ST_=dict(ex.map(lane,L))
# ---------- hall and mix ----------
def put(buf,x,t,g=1,p=0):
    i=int(t*SR);x=x[:max(0,N-i)]
    if i>=0 and len(x):buf[0,i:i+len(x)]+=x*g*np.sqrt((1-p)/2)*1.414;buf[1,i:i+len(x)]+=x*g*np.sqrt((1+p)/2)*1.414
def hall(d,seed):
    r=np.random.default_rng(seed);n=int(d*SR);t=np.arange(n)/SR;x=r.normal(0,1,(2,n));y=sum(np.stack([bp(x[c],lo,hi) for c in(0,1)])*np.exp(-6.9*t/(d*k)) for lo,hi,k in[(120,700,1.),(700,2800,.8),(2800,9000,.45)]);y[:,:int(.012*SR)]=0
    for i in range(9):
        o=int(r.uniform(.011,.07)*SR);y[i%2,o]+=14*(1-i/12)
    return y/np.sqrt((y**2).sum(1,keepdims=True))
def conv(x,ir):m=1<<int(np.ceil(np.log2(x.shape[1]+ir.shape[1])));return np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(ir,m),m)[:,:x.shape[1]]
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
def run(e,k):c=np.cumsum(np.concatenate(([0.],np.pad(e,(0,k)))));return (c[k:]-c[:-k])/k
def loud(x):e=(x**2).mean(0);k=int(.4*SR);e=run(e,k)[::2000];e=e[e>e.max()*.05];return np.sqrt(e.mean())
mu=np.zeros((2,N));wet=np.zeros((2,N))
for k,x in ST_.items():
    _,_,g,p,w=LANE[k];x=x/loud(x)*.1*g
    if k in('gl','gr'):x=np.stack([bp(c,95,5200) for c in x]);x=np.stack([x.mean(0)]*2)
    if k=='gr':x=np.roll(x,int(.011*SR),1)
    if k=='bass':x=np.tanh(x*7)/7;x=np.stack([bp(c,35,3500) for c in x])
    pg=np.array([[np.sqrt((1-p)/2)],[np.sqrt((1+p)/2)]])*1.414;x=x*pg;mu+=x;wet+=x*w
IR=hall(1.9,5);mu+=conv(wet,IR)*1.25
fx=np.zeros((2,N));duck=np.ones(N);PAN={'T':-.2,'K':.2,'M':.25,'G':-.25,'A':-.05,'J':.3,'R':-.3,'L':.15,'V':-.05,'P':-.2,'S':.25,'H':-.25};BIG={'T_palm','G_big','A_land','A_big','L_big','V_boom','S_demon','H_big','X_final','U_stomp','J_shot','A_break'};miss=set()
dyn={'S_step':.35,'S_card':.5,'J_ping':.4,'J_spin':.45,'P_drop':.5,'H_glass':.45,'U_purr':.55,'S_clap':.5,'L_glass':.6,'K_slash':.7,'M_whirl':.7,'T_whoosh':.6,'G_slash':.75,'K_jump':.55,'A_sword':.75}
for t,n,g,_ in E['ev']:
    if n not in S:miss.add(n);continue
    x=P(np.nan_to_num(S[n]()),R.uniform(.965,1.035));x=x-x.mean();k=int(.1*SR);pk=np.sqrt(run(x**2,k).max());x=drv(x*(.3/pk),1.6)*.8;put(fx,x,t,g*dyn.get(n,1)*(1.15 if n in BIG else .8),PAN.get(n[0],0))
    if n in BIG:i=int(t*SR);m=min(int(.5*SR),N-i);duck[i:i+m]=np.minimum(duck[i:i+m],1-.5*min(1,g)*np.exp(-np.arange(m)/(.17*SR)))
print('no sound for',miss,'| fighters\' sounds',len(S),'| instruments',len(L),'| notes',sum(len(v) for v in L.values())//2)
fx+=conv(fx,hall(1.1,9))*.24
i=int(evt('X_final')*SR);j=int(REAL*SR);gate=np.ones(N);gate[i:j]=np.linspace(.8,.35,j-i)
auto=np.zeros(N)
for (s0,db),(s1,_) in zip(*(lambda K:(K,K[1:]+[(LEN+1,0)]))([(0,0),(CUT[1],.5),(CUT[2],1),(CUT[4],.5),(evt('L_cast'),-3),(evt('L_big'),1),(CUT[7],-3.5),(CUT[10],-5),(evt('U_roar'),1.5),(CUT[11],-3),(evt('S_demon'),1.5),(evt('S_angel'),-1),(CUT[12],2.5),(CUT[13],0),(evt('T_charge2')-.4,-4),(evt('X_final')-1.2,1),(REAL,3)])):auto[int(s0*SR):int(s1*SR)]=db
auto=run(auto,int(.12*SR))[:N];mu=np.stack([c+.55*bp(c,3000,15000) for c in mu]);mu=mu*10**(auto/20)
mu*=duck*gate;mu*=.118/loud(mu);fx*=.085/rms(fx)
mix=mu+fx;end=int(LEN*SR);f=int(1.2*SR);mix[:,end-f:end]*=np.linspace(1,0,f)**1.5;mix=mix[:,:end]
def save(fn,x,g=1.):
    w=wave.open(fn,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x.T*g,-1,1)*32000).astype('<i2').tobytes());w.close()
g=.89/np.abs(mix).max();save('premix.wav',mix,g);save('music.wav',mu,g);save('fx.wav',fx,g)
VOL=float(os.environ.get('VOL','3'))
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','premix.wav','-af','highpass=f=28,equalizer=f=280:t=q:w=1:g=-1.5,equalizer=f=9000:t=h:w=4000:g=2,acompressor=threshold=-14dB:ratio=1.7:attack=20:release=220:knee=6,volume=VOLdB,alimiter=limit=0.84:attack=3:release=80:level=false'.replace('VOL',str(VOL)),'-ar','44100','mix.wav'],check=True)
print('nan',np.isnan(mix).any(),'lane check (relative loudness)',{k:round(float(loud(v)),4) for k,v in ST_.items()})
