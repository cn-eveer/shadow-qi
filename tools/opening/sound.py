# score + one family of sounds per fighter, rendered to the finished film's own event times
import json,numpy as np,sys,wave
SR=44100;R=np.random.default_rng(7);E=json.load(open('ev.json'));LEN=E['LEN'];REAL=E['REAL'];CUT=E['cuts'];N=int((LEN+.3)*SR)
tt=lambda d:np.arange(int(d*SR))/SR
env=lambda d,a=.003,k=5:np.minimum(1,tt(d)/a)*np.exp(-k*tt(d)/d)*np.minimum(1,(d-tt(d))/.01)
def ns(d):return R.uniform(-1,1,int(d*SR))
def bp(x,lo,hi):
    n=len(x);m=1<<int(np.ceil(np.log2(n*1.05+2048)));X=np.fft.rfft(x,m);f=np.fft.rfftfreq(m,1/SR)+1e-6
    return np.fft.irfft(X/(1+(lo/f)**4)**.5/(1+(f/hi)**4)**.5,m)[:n]
def sw(d,f0,f1,c=1,sh='sin'):
    u=(tt(d)/d)**c;p=2*np.pi*np.cumsum(f0*(f1/f0)**u)/SR
    return np.sin(p) if sh=='sin' else 2*((p/2/np.pi)%1)-1 if sh=='saw' else np.sign(np.sin(p))
def mixs(*L):
    n=max(len(a) for _,a in L)+max(int(o*SR) for o,_ in L);y=np.zeros(n)
    for o,a in L:i=int(o*SR);y[i:i+len(a)]+=a
    return y
def metal(d,f,rs,k=5,det=0):return sum(np.sin(2*np.pi*f*r*tt(d)+i)*np.exp(-(k+i*1.2)*tt(d)/d)/(1+i*.35) for i,r in enumerate(rs))*np.minimum(1,tt(d)/.0015)/2
def whoosh(d,lo,hi,pk=.5):
    n=ns(d);u=tt(d)/d;w=np.exp(-((u-pk)/.2)**2);k=6;y=0
    for i in range(k):
        c=lo*(hi/lo)**(i/(k-1));y=y+bp(n,c*.8,c*1.25)*np.exp(-((u-(i+.5)/k)/.22)**2)*2.2
    return y*w
def thud(d,f0,f1,nz=.4):return sw(d,f0,f1,.35)*env(d,.002,6)+nz*bp(ns(d),200,2600)*env(d,.001,22)
def growl(d,f,dp=.5):
    s=sw(d,f,f*.8,1,'saw')*(1+dp*np.sin(2*np.pi*27*tt(d)+3*np.sin(2*np.pi*5*tt(d))));u=np.sin(np.pi*tt(d)/d)**.6
    return np.tanh(2.2*(bp(s,120,700)+.6*bp(s,900,1700)+.4*bp(ns(d),300,1800)))*u
def verb(x,d=.9,mix=.25,b=5000):
    ir=bp(ns(d),250,b)*np.exp(-6*tt(d)/d);m=1<<int(np.ceil(np.log2(len(x)+len(ir))));y=np.fft.irfft(np.fft.rfft(x,m)*np.fft.rfft(ir,m),m)[:len(x)+len(ir)]
    y/=np.sqrt((ir**2).sum());z=np.zeros(len(y));z[:len(x)]=x;return z+mix*y
def ks(f,d,bright=.5,dec=.996):
    p=max(2,int(SR/f));n=int(d*SR);y=np.zeros(n+p+1);b=ns(p/SR+.001)[:p];b=b-np.convolve(b,np.ones(3)/3,'same')*(1-bright);y[:p]=b
    for i in range(p,n,p):
        a=y[i-p:i];pr=np.concatenate(([y[i-p-1] if i>p else 0],a[:-1]));y[i:i+p]=dec*(.5+.5*bright*.6)*a+dec*(.5-.5*bright*.6)*pr
    return y[:n]*np.minimum(1,(d-tt(d)[:n])/.02)
def flute(f,d,vib=1):
    t=tt(d);v=1+.012*vib*np.sin(2*np.pi*5.2*t)*np.clip(t*3-.4,0,1);b=np.exp(-t*22)*.06;p=2*np.pi*np.cumsum(f*(v-b))/SR
    e=np.minimum(1,t/.05)*np.minimum(1,(d-t)/.07);return (np.sin(p)+.28*np.sin(2*p)+.1*np.sin(3*p)+.22*bp(ns(d),f*.9,f*3))*e*.6
RING=[1,1.41,2.09,2.76,3.57,4.43];BELL=[1,2.76,5.4,8.93]
def shield():return verb(mixs((0,metal(.9,310,[1,1.52,2.31,3.1,4.6],6)*1.1),(0,thud(.35,150,60,.9)*.9),(.01,metal(.4,1450,RING,8)*.25)),.7,.2)
def ring(f=2350,d=.9):return verb(mixs((0,metal(d,f,RING,6)*.75),(0,bp(ns(.05),3000,12000)*env(.05,.001,6)*1.2)),.6,.25,9000)
def shot(big=False):return verb(mixs((0,bp(ns(.32),150,7500)*env(.32,.0008,13)*2.6),(0,thud(.28,190,45,.2)*1.1),(.06,metal(.05,2900,[1,1.7],5)*.2)),1.1 if big else .7,.35)
def fire(d):
    n=bp(ns(d),90,900)*1.6+bp(ns(d),1500,5000)*.35;cr=np.zeros(int(d*SR));
    for i in R.integers(0,len(cr)-400,int(d*38)):cr[i:i+300]+=R.uniform(.3,1)*bp(ns(300/SR+.0001)[:300],900,7000)*np.exp(-np.arange(300)/50)
    return (n*(1+.4*np.sin(2*np.pi*11*tt(d)))+cr*1.3)*np.minimum(1,tt(d)/.07)*np.exp(-3*tt(d)/d)
def stones(d,n,lo=90):
    L=[(R.uniform(0,d),thud(.16,R.uniform(lo,lo*3),lo*.6,1.6)*R.uniform(.3,.9)) for _ in range(n)];return mixs(*L)
def wood(f=520):return mixs((0,metal(.16,f,[1,2.42,3.9],7)*1.3),(0,thud(.14,f*.5,f*.25,.8)*.7),(0,bp(ns(.02),1200,7000)*env(.02,.001,4)))
def drop(f):return sw(.13,f,f*2.4,1.4)*env(.13,.004,4)
def boing():
    t=tt(.5);p=2*np.pi*np.cumsum(230*(1+.7*np.exp(-5*t)*np.sin(2*np.pi*17*t))*(1+.5*t))/SR;return (np.sin(p)+.4*np.sin(2*p))*env(.5,.004,4)
def cry(f0,f1,d,r=30,q=.25):
    t=tt(d);p=2*np.pi*np.cumsum(np.interp(t/d,[0,.25,1],[f0,f1,f0*.8])*(1+q*.12*np.sin(2*np.pi*r*t)))/SR;return (np.sin(p)+.6*np.sin(2*p)+.45*np.sin(3*p)+.3*np.sin(4*p)+.25*bp(ns(d),f0,f0*6))*np.sin(np.pi*t/d)**.5*.6
def choir(d,fs,v=.5):
    y=0;t=tt(d)
    for f in fs:
        for dt in(-.4,0,.35):
            s=((f*(1+dt/100)*t+.002*np.sin(2*np.pi*5*t+dt*9))%1)*2-1;y=y+bp(s,500,1050)+.5*bp(s,2300,3000)+.3*bp(s,f*.8,f*1.3)
    return y/len(fs)*v*np.minimum(1,t/.35)*np.minimum(1,(d-t)/.5)
S={ # K shadow steel, T body and qi, M bamboo, G blade and fire, A iron, J powder, R gadgets, L crystal, V speed, P water and shell, S paper / demon / angel, H stone, U beasts
 'K_dragon':lambda:verb(mixs((0,whoosh(.75,160,1500,.75)*1.4),(0,growl(.7,72)*.45)),.8,.25),'K_hit':lambda:mixs((0,thud(.24,190,70,1)),(0,whoosh(.2,900,3500,.3)*.5)),
 'K_slash':lambda:mixs((0,whoosh(.22,1800,8000,.45)*1.1),(.05,metal(.3,3300,RING,9)*.22)),'K_blade':lambda:ring(3150,.45),'K_jump':lambda:whoosh(.4,500,2600,.4),'K_charge':lambda:verb(growl(1.05,58,.8)*.6*np.linspace(.3,1,int(1.05*SR))+whoosh(1.05,150,700,.8)*.8,.8,.3),
 'T_guard':lambda:thud(.26,165,62,1.1)*1.1,'T_whoosh':lambda:whoosh(.26,200,1300,.55),'T_charge':lambda:(sw(.4,110,420)+.4*sw(.4,221,842))*np.linspace(0,1,int(.4*SR))**1.5*.5,
 'T_charge2':lambda:(sw(1.3,70,330,1.4)+.5*sw(1.3,141,662,1.4)+.4*bp(ns(1.3),400,1500))*np.linspace(.05,1,int(1.3*SR))**1.5*.55,'T_palm':lambda:verb(mixs((0,thud(.6,230,38,.8)*1.5),(0,sw(.5,700,120)*env(.5,.003,5)*.45),(0,whoosh(.4,250,1800,.2)*.8)),.9,.3),
 'M_hit':lambda:wood(560),'M_whirl':lambda:sum(np.pad(whoosh(.13,500+i*130,1700+i*200,.5)*(.6+.12*i),(int(i*.075*SR),int((3-i)*.075*SR))) for i in range(4)),
 'G_ring':lambda:ring(1950,1.1),'G_slash':lambda:mixs((0,whoosh(.3,700,5200,.4)*1.2),(.06,metal(.6,2050,RING,7)*.3)),'G_fire':lambda:fire(.95)*1.1,'G_big':lambda:verb(mixs((0,whoosh(.35,500,5000,.3)*1.3),(.03,ring(1950,1.0)*.5),(.04,fire(1.1)*1.2),(.02,thud(.5,170,40,.6))),.9,.3),
 'A_fall':lambda:whoosh(.45,2600,300,.8),'A_land':lambda:verb(mixs((0,thud(.8,120,30,1.2)*1.5),(0,metal(.8,240,[1,1.5,2.3,3.4],6)),(.05,stones(.35,9)*.5)),1.0,.3),'A_shield':shield,
 'A_sword':lambda:mixs((0,whoosh(.38,260,2300,.5)*1.4),(.12,metal(.7,980,RING,7)*.25)),'A_big':lambda:verb(mixs((0,whoosh(.4,260,2600,.3)*1.3),(0,thud(.6,140,36,.7)*1.3),(.02,metal(1.3,523,BELL,5)*.7)),1.2,.35),
 'J_shot':shot,'J_ping':lambda:sw(.42,3900,1500,.6)*env(.42,.002,5)*.5,'J_spin':lambda:sum(np.pad(metal(.05,2300+150*(i%3),[1,1.6],5)*.6,(int(i*.055*SR),int((7-i)*.055*SR))) for i in range(8)),
 'R_jet':lambda:(bp(ns(.6),500,4200)*1.0+.25*sw(.6,190,520,1,'saw'))*np.sin(np.pi*tt(.6)/.6)**.7,'R_spring':boing,'R_hit':lambda:mixs((0,sw(.16,880,240,.5,'sq')*env(.16,.002,5)*.45),(0,thud(.2,200,80,.7))),
 'R_beam':lambda:(sw(1.1,520,610,1,'saw')*.3+sw(1.1,1044,1230,1,'saw')*.2+sw(1.1,130,152,1,'sq')*.3+bp(ns(1.1),2000,7000)*.25)*(1+.35*np.sin(2*np.pi*31*tt(1.1)))*np.minimum(1,tt(1.1)/.04)*np.minimum(1,(1.1-tt(1.1))/.15),
 'L_cast':lambda:verb(mixs(*[(i*.085,metal(.9,f,[1,2.01,3.02],5)*.42) for i,f in enumerate([587,698,880,1175,1397,1760,2349])],(0,choir(1.1,[294,440],.22))),1.2,.4,9000),
 'L_big':lambda:verb(mixs((0,thud(.8,150,34,.4)*1.4),*[(i*.012,metal(1.0,f,[1,2.76],5)*.35) for i,f in enumerate([1175,1480,1760,2349,2960])],(0,sw(.8,1500,180)*env(.8,.003,4)*.3)),1.4,.45,9000),'L_glass':lambda:mixs(*[(R.uniform(0,.12),metal(.35,R.uniform(1900,5200),[1,1.6,2.3],6)*.35) for _ in range(9)]),
 'V_kick':lambda:mixs((0,sw(.12,1900,300,.6,'saw')*env(.12,.002,4)*.3),(0,thud(.18,240,90,.8))),'L_shield':lambda:verb(mixs((0,metal(.7,1320,[1,1.5,2.51,3.8],6)*.7),(0,thud(.2,260,130,.3)*.5)),.8,.35,9000),'L_bolt':lambda:verb(mixs((0,sw(.24,2600,500)*env(.24,.003,3)*.5),(0,sw(.24,1300,250)*env(.24,.003,3)*.4)),.6,.4,9000),
 'V_charge':lambda:(sw(.4,240,1900,1.5,'saw')*.25+sw(.4,120,950,1.5)*.4)*np.linspace(.1,1,int(.4*SR)),'V_dash':lambda:mixs((0,sw(.32,2600,320,.6,'saw')*env(.32,.003,3)*.28),(0,whoosh(.36,6000,500,.25)*1.3)),'V_boom':lambda:verb(mixs((0,thud(.7,95,28,.3)*1.5),(0,bp(ns(.18),500,9000)*env(.18,.001,8))),1.1,.3),
 'P_shell':lambda:mixs((0,wood(240)),(.07,wood(190)*.8)),'P_clonk':lambda:mixs((0,metal(.32,205,[1,2.1,3.3],6)*1.3),(0,thud(.2,170,80,.7)*.8)),'P_spin':lambda:bp(ns(1.5),180,900)*(1+np.sin(2*np.pi*(8+6*tt(1.5))*tt(1.5)))*np.sin(np.pi*tt(1.5)/1.5)**.6*.9,
 'P_splash':lambda:mixs((0,bp(ns(.4),500,5000)*env(.4,.006,6)),*[(R.uniform(.05,.4),drop(R.uniform(400,1100))*.5) for _ in range(7)]),'P_drop':lambda:mixs((0,drop(420)*.9),(.11,drop(640)*.7)),'P_sparkle':lambda:mixs(*[(i*.06,metal(.4,f,[1,2],6)*.3) for i,f in enumerate([1760,2217,2637,3520])]),
 'S_step':lambda:mixs((0,thud(.07,210,120,1.4)*.6),(.05,thud(.05,260,150,1.2)*.35)),'S_card':lambda:mixs((0,bp(ns(.05),1800,9000)*env(.05,.001,5)*1.1),(.09,bp(ns(.14),2500,8000)*env(.14,.03,3)*.5)),'S_imps':lambda:mixs(*[(i*.09,(sw(.08,300+40*(i%2),210,1,'saw')*env(.08,.004,3)*.4 if i%2 else metal(.25,1568+i*70,[1,2],6)*.3)) for i in range(8)]),
 'S_demon':lambda:verb(mixs((0,growl(1.3,52,.9)*1.0),(0,thud(.9,110,28,.5)*1.2),(.1,growl(1.0,78,.7)*.5)),1.2,.35),'S_growl':lambda:growl(.5,62)*.8,'S_swing':lambda:mixs((0,whoosh(.36,140,1200,.6)*1.4),(0,growl(.32,68)*.4)),'S_angel':lambda:verb(mixs((0,choir(2.6,[294,370,440,587],.55)),*[(.1+i*.11,metal(1.2,f,BELL[:3],5)*.25) for i,f in enumerate([587,740,880,1175,1480])]),1.6,.45,9000),'S_clap':lambda:thud(.09,240,150,1.3)*.6,
 'H_glass':lambda:mixs((0,metal(.3,2900,[1,1.5],6)*.4),(.1,metal(.4,3700,[1,1.5],6)*.3)),'H_rumble':lambda:verb(mixs((0,bp(ns(1.6),28,130)*2.6*np.sin(np.pi*tt(1.6)/1.6)),(.05,stones(1.2,30))),1.0,.25),'H_stone':lambda:mixs((0,thud(.42,125,40,1.8)*1.3),(.02,stones(.3,9)*.7)),'H_big':lambda:verb(mixs((0,thud(1.0,105,24,1.2)*1.8),(.03,stones(.8,24)*.9)),1.2,.3),'H_crumble':lambda:stones(.75,24,130)*.8,
 'U_flute':lambda:verb(mixs(*[(o,flute(f,d)) for o,f,d in[(0,880,.3),(.27,1047,.2),(.45,1175,.55)]]),.9,.3)*.8,'U_flute2':lambda:verb(mixs(*[(i*.09,flute(f,.16,0)) for i,f in enumerate([1175,1397,1760])]),.7,.3)*.8,'U_purr':lambda:bp(ns(.9),60,420)*(np.sin(2*np.pi*24*tt(.9))>0)*np.sin(np.pi*tt(.9)/.9)*.9,
 'U_roar':lambda:verb(growl(.75,95,.8),.7,.25)*1.1,'U_tusk':lambda:mixs((0,wood(380)),(0,metal(.5,1700,RING,8)*.4)),'U_eagle':lambda:verb(cry(2500,3100,.5,38),.9,.3)*.55,'U_trumpet':lambda:verb(cry(370,640,.85,42,.5)+.4*growl(.85,185,.4),1.0,.3)*.9,'U_stomp':lambda:thud(.4,88,34,.6)*1.4,
 'X_final':lambda:verb(mixs((0,thud(1.6,130,24,.6)*2),(0,sw(1.2,900,70,.5)*env(1.2,.002,4)*.5),(0,metal(2.6,146,BELL,4)*.8),(0,whoosh(.9,200,6000,.1)*1.0)),1.8,.4)}
def put(buf,x,t,g=1,p=0):
    i=int(t*SR);x=x[:max(0,N-i)]
    if i>=0 and len(x):buf[0,i:i+len(x)]+=x*g*np.sqrt((1-p)/2)*1.414;buf[1,i:i+len(x)]+=x*g*np.sqrt((1+p)/2)*1.414
fx=np.zeros((2,N));duck=np.ones(N);PAN={'T':-.2,'K':.2,'M':.25,'G':-.25,'A':-.1,'J':.3,'R':-.3,'L':.15,'P':-.2,'S':.25,'H':-.25};miss=set();
for t,n,g,_ in E['ev']:
    if n not in S:miss.add(n);continue
    x=S[n]();x=x/max(1e-6,np.abs(x).max());rms=np.sqrt(np.mean(np.sort(x**2)[-int(min(len(x),.12*SR)):]));x=x*min(1,.3/rms)
    put(fx,x,t,g*.62,PAN.get(n[0],0))
    if n in('T_palm','G_big','A_land','A_big','L_big','V_boom','S_demon','H_big','X_final','U_stomp','J_shot'):
        i=int(t*SR);m=min(int(.45*SR),N-i);duck[i:i+m]=np.minimum(duck[i:i+m],1-.45*g*np.exp(-np.arange(m)/(.16*SR)))
print('no sound for',miss,'| kinds',len({e[1] for e in E['ev']}))
# ===== the score: 150 beats a minute, D minor / miyako-bushi, a new colour at every scene =====
B=.4;m2f=lambda m:440*2**((m-69)/12);mu=np.zeros((2,N));bus=np.zeros((2,N));memo={}
def note(kind,m,d):
    k=(kind,m,round(d,3))
    if k in memo:return memo[k]
    f=m2f(m)
    if kind=='sham':y=np.tanh(1.8*ks(f,min(d+.25,1.2),.95,.993))*.8;y[:300]+=bp(ns(300/SR+.0001)[:300],1500,8000)*.6
    elif kind=='koto':y=ks(f,min(d+.7,1.8),.75,.9975)
    elif kind=='pizz':y=ks(f,.35,.35,.985)*1.2
    elif kind=='flute':y=flute(f,d)
    elif kind=='bass':t=tt(d);s=((f*t)%1)*2-1;y=np.tanh(1.6*(bp(s,30,620)+.6*np.sin(2*np.pi*f*t)))*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.02)*np.exp(-1.2*t/d)
    elif kind=='gtr':
        t=tt(d);s=sum((((f*r*(1+q))*t+q*91)%1)*2-1 for r in(1,1.4983,2) for q in(-.002,.0023));y=bp(np.tanh(2.4*s),90,3600)*np.minimum(1,t/.004)*np.minimum(1,(d-t)/.025)*.42
    elif kind=='str':
        t=tt(d);s=sum((((f*(1+q))*t+q*77)%1)*2-1 for q in(-.004,-.0015,.002,.0045))/4;y=bp(s,f*.8,2600)*np.minimum(1,t/.12)*np.minimum(1,(d-t)/.12)
    elif kind=='brass':
        t=tt(d);s=sum((((f*(1+q))*t+q*55)%1)*2-1 for q in(-.0025,0,.003))/3;a=np.clip(t*9,0,1);y=np.tanh(1.7*(bp(s,f*.7,900)+a*bp(s,900,3200)*.8))*np.minimum(1,t/.03)*np.minimum(1,(d-t)/.05)
    memo[k]=y;return y
taiko=thud(.7,118,46,.35)*1.2;taiko2=thud(.4,190,88,.5);shime=mixs((0,metal(.12,430,[1,1.6,2.3],7)),(0,bp(ns(.06),900,7000)*env(.06,.001,6)));kick=thud(.26,170,44,.5)*1.2;snare=mixs((0,bp(ns(.2),900,8000)*env(.2,.001,7)*1.3),(0,thud(.13,240,150,.3)*.8));hat=bp(ns(.05),6500,15000)*env(.05,.001,6);crash=bp(ns(1.8),3000,14000)*env(1.8,.002,5);clap=wood(900);gong=verb(metal(4,98,[1,1.48,2.05,2.7,3.6,4.9],4)*1.2,2.0,.4)
CH=[[38,62,65,69],[38,62,65,69],[34,58,62,65],[36,60,64,67],[38,62,65,69],[41,60,65,69],[43,62,67,70],[33,61,64,69]] # Dm Dm Bb C Dm F Gm A
A=[(0,74,1),(1,77,.5),(1.5,76,.5),(2,74,.5),(2.5,72,.5),(3,69,1),(4,74,.5),(4.5,77,.5),(5,79,1),(6,81,1.5),(7.5,79,.5),(8,77,1),(9,74,.5),(9.5,77,.5),(10,82,1),(11,81,1),(12,79,1.5),(13.5,76,.5),(14,72,1),(15,76,1),
   (16,74,1),(17,77,.5),(17.5,79,.5),(18,81,1),(19,84,1),(20,81,1.5),(21.5,79,.5),(22,77,1),(23,72,1),(24,74,1),(25,79,.5),(25.5,82,.5),(26,81,.5),(26.5,79,.5),(27,77,1),(28,76,1),(29,73,1),(30,76,1),(31,81,1)]
Bm=[(0,69,.5),(.5,70,.5),(1,69,.5),(1.5,65,.5),(2,63,1),(3,62,1),(4,69,.5),(4.5,70,.5),(5,74,1),(6,75,.5),(6.5,74,.5),(7,70,1)] # miyako-bushi answer
q=lambda t:round(t/B)
E_ramp=min(t for t,n,_,s in E['ev'] if n=='U_roar')
cuts=[q(c) for c in CUT];cuts.append(q(REAL)) # beat of each scene
STY=['duel','fire','iron','iron','gun','spell','speed','speed','comic','manners','wild','dread','full','last']
def play(kind,m,b,l,g,p=0,wet=.12):
    x=note(kind,m,l*B);put(mu,x,b*B,g,p);put(bus,x,b*B,g*wet,-p)
def dr(x,b,g,p=0):put(mu,x,b*B,g,p)
for si,st in enumerate(STY):
    b0,b1=cuts[si],cuts[si+1];L=b1-b0;cont=si and STY[si-1]==st
    if not cont:dr(crash,b0,.16 if st not in('comic','manners') else .05)
    for b in range(b0,b1):
        u=b-b0;c=CH[(b//4)%8];last=b1-b<=2;bar=b%4
        heavy=st in('fire','iron','gun','speed','full','duel')
        if st=='wild' and b*B>=E_ramp-.1:heavy=True
        calm=st=='wild' and not heavy
        angel=st=='dread' and b*B>=next(t for t,n,_,s in E['ev'] if n=='S_angel')-.2
        stare=st=='last' and next(t for t,n,_,s in E['ev'] if n=='T_charge2')-.3<b*B<next(t for t,n,_,s in E['ev'] if s==1003.12)-.2
        if heavy:
            dr(kick,b,.34 if bar in(0,2) else .16);
            if bar in(1,3):dr(snare,b,.2)
            if st in('duel','fire','iron','full') or bar==0:dr(taiko,b,.3 if bar==0 else .12,-.15)
            for h in(0,.5):dr(hat,b+h,.07,.3)
            if st in('speed','gun','full'):dr(hat,b+.25,.04,-.3);dr(hat,b+.75,.04,-.3)
            for h in(0,.5):play('bass',c[0],b+h,.46,.23,0,0)
            pat={'duel':(0,1.5,3),'fire':(0,.5,1.5,2.5,3),'iron':(0,2),'gun':(0,.75,1.5,2.5),'speed':(0,.5,1,1.5,2,2.5,3,3.5),'full':(0,.75,1.5,2,2.75,3.5),'wild':(0,1.5,2,3.5)}[st]
            if bar==0:
                for i,h in enumerate(pat):
                    ln=(pat[i+1] if i+1<len(pat) else 4)-h
                    if b+h<b1:play('gtr',c[0]+12,b+h,min(ln,1.4)*.92,.105,-.35);play('gtr',c[0]+12,b+h+.012,min(ln,1.4)*.92,.105,.35)
        if last and b1-b<=1 and si<len(STY)-1:
            for i in range(4):dr(taiko2 if i%2 else shime,b+i*.25,.12+.05*i,(i-1.5)*.2)
        if st=='dread' and not angel:
            if bar in(0,):dr(taiko,b,.42);dr(taiko,b+.5,.2)
            play('bass',(26 if (b//4)%2 else 27)+12,b,.95,.2,0,0)
            if bar==0:play('str',50,b,4,.13,-.3,.4);play('str',56 if (b//4)%2 else 57,b,4,.11,.3,.4);play('brass',38 if (b//4)%2 else 39,b+1,1.6,.15,0,.3)
            if bar==3:dr(shime,b+.5,.12)
        if angel and bar==0:
            for i,m in enumerate([62,66,69,74] if (b//4)%2 else [59,62,67,74]):play('str',m,b,4,.085,(i-1.5)*.3,.6)
            for i,m in enumerate([74,78,81,86,81,78]):play('koto',m,b+i*.5,1,.13,(i-3)*.15,.5)
        if st=='comic' or st=='manners':
            r=[50,57,53,57][bar];play('pizz',r,b,.5,.34,-.2);play('pizz',r+12,b+.5,.5,.2,.2);dr(clap,b+(.5 if bar%2 else 0),.1,.3)
            if st=='comic':dr(kick,b,.2);dr(shime,b+.5,.1,-.3)
        if calm:
            if bar==0:
                for i,m in enumerate(c[1:]):play('str',m,b,4,.06,(i-1)*.4,.5)
            for h in(0,.5):play('koto',c[1+int(h*2+bar)%3]+12,b+h,1,.13,(-1)**bar*.3,.4)
        if stare:
            if bar in(0,2):dr(taiko,b,.34);dr(taiko,b+.35,.18)
            if bar==0:play('str',50,b,4,.09,0,.4);play('str',51 if (b//4)%2 else 57,b,4,.06,.2,.4)
        elif st=='last':
            dr(taiko,b,.4);dr(shime,b+.5,.14);dr(shime,b+.75,.14)
            if b*B<REAL-1:play('bass',38,b,.9,.2,0,0)
    # the tune, handed from one instrument to the next as the fighters change
    lead={'duel':[('sham',0,.3)],'fire':[('sham',0,.26),('flute',12,.1)],'iron':[('brass',-12,.2)],'gun':[('koto',0,.24),('gtr',-12,.05)],'spell':[('koto',12,.2),('str',0,.12)],'speed':[('sham',0,.24),('str',12,.09)],'comic':[('pizz',0,.42)],'full':[('sham',0,.27),('brass',-12,.17),('str',0,.09)]}.get(st)
    if st in('duel','full'):lead=lead and [(k,o,g) for k,o,g in lead]
    if lead:
        src=A if st not in('comic','spell') else Bm;P=32 if src is A else 8
        for r in range(0,L+P,P):
            for o,m,l in src:
                b=(b0//P)*P+r+o
                if b0<=b<b1-(.5 if si<len(STY)-1 else 0):
                    for k,tr,g in lead:play(k,m+tr,b,l*.95,g,.1 if k=='sham' else -.15,.3)
    if st=='spell': # Lyra's scene keeps its pulse under the bells
        for b in range(b0,b1):
            dr(kick,b,.28);dr(hat,b+.5,.08,.3);play('bass',CH[(b//4)%8][0],b,.46,.2,0,0);play('bass',CH[(b//4)%8][0]+12,b+.5,.4,.14,0,0)
            if b%2:dr(snare,b,.14)
    if st=='wild':
        for o,m,l in [(0,81,1.5),(1.5,79,.5),(2,77,1),(3,74,1),(4,72,1.5),(5.5,74,.5)]:
            if b0+o<b1:play('flute',m,b0+o,l,.17,.1,.5)
        for b in range(b0,b1,8):
            if b*B>=E_ramp:
                for o,m,l in[(0,62,1.5),(1.5,65,.5),(2,69,2),(4,67,1),(5,65,1),(6,64,2)]:
                    if b+o<b1:play('brass',m,b+o,l*.95,.2,0,.3)
    if st=='manners':
        for b in range(b0,b1,8):
            for o,m,l in Bm:
                if b+o<b1:play('flute' if (b//8)%2 else 'koto',m+12,b+o,l*.9,.13 if (b//8)%2 else .2,.2,.3)
# the rise into the last blow, the blow, the title
tb=next(t for t,n,_,s in E['ev'] if n=='X_final');d=1.4;put(mu,bp(ns(d),400,9000)*np.linspace(0,1,int(d*SR))**2.2,tb-d,.22)
put(mu,gong,REAL,.55);put(mu,crash,REAL,.25);put(mu,taiko,REAL,.6)
for i,m in enumerate([38,50,57,62,65,69,74]):
    x=note('brass' if m<66 else 'str',m,2.6);put(mu,x,REAL,.12,(i-3)*.12);put(bus,x,REAL,.05)
for i,m in enumerate([74,77,81,86]):put(mu,note('koto',m,1.5),REAL+.8+i*.2,.2,(i-1.5)*.2)
wet=np.stack([verb(bus[i],1.5,1,6500)[:N]-bus[i] for i in(0,1)])
gate=np.ones(N);i=int((tb)*SR);j=int(REAL*SR);gate[i:j]=.0 if False else np.linspace(1,.25,j-i)
music=(mu+wet*1.0)*duck*gate
def rms(x):return np.sqrt(np.mean(x**2))
music*=.105/rms(music);fx*=.105/rms(fx)*.95
mix=music+fx;mix=np.tanh(mix*1.05)/1.02;f=int(.9*SR);end=int(LEN*SR);mix[:,end-f:end]*=np.linspace(1,0,f);mix[:,end:]=0;mix=mix[:,:end]
def save(fn,x):
    w=wave.open(fn,'wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x.T,-1,1)*32000).astype('<i2').tobytes());w.close()
save('mix.wav',mix);save('music.wav',np.tanh(music));save('fx.wav',np.tanh(fx))
print('peak',np.abs(mix).max().round(3),'rms',rms(mix).round(3),'nan',np.isnan(mix).any())
kinds={}
for n in S:
    x=S[n]();X=np.abs(np.fft.rfft(x,65536))**2;fq=np.fft.rfftfreq(65536,1/SR);kinds.setdefault(n[0],[]).append((X*fq).sum()/X.sum())
print('mean brightness Hz per fighter',{k:int(np.mean(v)) for k,v in kinds.items()})
