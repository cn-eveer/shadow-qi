# The 16 seconds of "The Uninvited" (Casey and Leo break into the last fight) between the old track's last fight and its final chord.
# python3 uninvited.py OLD.mp3 OUT.wav   (run in a copy of this folder; needs numpy, ffmpeg, fluidsynth, fluid-soundfont-gm)
# The old recording is kept as it is: up to the first guitar chord it is untouched, there it is cut dead, and everything from its final chord on is moved to the new title.
# D minor at 150 bpm like the rest. Beat 0 = the guitar chord, beat 40 = the title; SCENE / TITLE / OLDTITLE are seconds of the film (openingFilm().realOf(1100), .REAL, and .REAL of the film without the scene).
import sys,re,subprocess,wave,os,numpy as np
SCENE=67.429167;TITLE=83.483333;OLDTITLE=68.970833;B0=.05
src=open('sound.py').read().replace("json.load(open('ev.json'))","{'REAL':16.05,'LEN':16.05,'cuts':[0],'ev':[]}");exec(src[:src.index("S={ # K shadow")])
s2=open('sound2.py').read();cut=lambda a,b:s2[s2.index(a):s2.index(b)]
exec(cut("import json","src=open(")+cut("SF='/usr","S={\n"))
S={}
S['chord']=lambda:mixs((0,boom()*.9),(0,F(P(D(49,16),.8),1.6)*.5),(0,air(.9,3000,160,.25)*.7))
S['wind']=lambda:F(air(2.6,160,700,.5),2.6,.5)*.6
S['land']=lambda:mixs((0,boom()*.8),(0,shieldhit()*.2),(.02,stones(.2,6)*.4))
S['thunder']=lambda:mixs((0,bp(ns(.5),300,7000)*env(.5,.001,9)*1.6),(0,boom()),(.05,bp(ns(2.6),35,420)*env(2.6,.03,4)*(1+.5*np.sin(2*np.pi*7*tt(2.6)))*1.7),(.35,bp(ns(1.6),40,300)*env(1.6,.1,4)))
S['stomp']=lambda:mixs((0,boom()*1.3),(0,P(O(47,33,3.),.8)*.8),(.03,stones(.4,14)*.5))
S['roar']=lambda:mixs((0,beast(36,1.5,4)*.9),(.1,beast(43,1.2,5)*.5),(0,air(1.2,120,900,.4)*.8))
S['push']=lambda:mixs((0,air(.35,300,2600,.3)*.7),(0,body()*.45),(.02,F(P(D(53,16),1.5),.5)*.2))
S['meet']=lambda:mixs((0,boom()*1.2),(0,F(P(D(55,16),.7),1.6)*.5),(0,beast(38,.9,4)*.4))
S['grind']=lambda:mixs((0,bp(ns(1.7),60,900)*np.linspace(.15,1,int(1.7*SR))*.8),(0,am(sw(1.7,55,150,1.2,'saw'),23,.6)*np.linspace(.1,.5,int(1.7*SR))*.5),(.2,stones(1.3,16)*.4))
S['dash']=lambda:air(.42,200,2400,.75)*1.1
S['fist']=lambda:mixs((0,boom()*1.7),(0,D(57,48)*.6),(0,P(O(47,33,3.),.8)*.9),(0,glass(14,.3)*.8),(0,sw(1.2,600,45,.5)*env(1.2,.002,4)*.6),(.05,F(P(D(55,16),.6),1.5)*.4))
S['skid']=lambda:air(.6,1800,300,.2)*.6
S['ghost']=lambda:mixs((0,F(O(98,86,1.5),.7)*.35),(0,F(O(14,74,2.),.9)*.3))
ST=R.bit_generator.state
for n in S:
    for _ in range(2):S[n]()
load();R.bit_generator.state=ST
B=.4;L={};H=np.random.default_rng(3)
exec(cut("LANE={","TH=[(0,74"))
LANE.update({'lead':(0,30,.40,-.08,.3),'rhy':(0,29,.40,-.2,.12),'clean':(0,27,.40,-.12,.45),'piano':(0,0,.44,.3,.25),'voice':(0,53,.42,.2,.5)})
_n=n_
def n_(ln,m,b,l,v=90):_n(ln,m,b+B0/B,l,v)
def notes(ln,b0,s,v=100):
    for w in s.split():
        a,k,l=w.split(':')
        for q in k.split('+'):n_(ln,int(q),b0+float(a),float(l),v)
def kit(b0,s,v=100):
    N_=dict(k=36,s=38,h=42,o=46,c=49,C=57,a=50,b=48,d=45,e=43)
    for w in s.split():
        a,k=w.split(':')
        for q in k:n_('kit',N_[q],b0+float(a),.3,v)
# 1 the chord that stops the war
for g in('gl','gr'):notes(g,0,'0:38+45+50+57:3.8',122)
notes('lead',0,'0:62+69:1.6 1.6:74:2.2',104);notes('timp',0,'0:38:2',110)
# 2 the player alone on the roof
notes('lead',4,'0:74:.75 .75:69:.25 1:72:.5 1.5:74:.5 2:77:1 3:76:.5 3.5:72:.5 4:74:.9',112);notes('rhy',4,'0:50+57:1.9 2:46+53:1.9 4:50+57:.9',84)
# 3 one instrument per ghost, then he jumps
kit(9,'0:kc .5:h 1:s 1.5:h 2:k 2.5:kh 3:s 3.25:s 3.5:a 3.75:b 4:d 4.25:e',108)
notes('bass',10,'0:38:.5 .5:50:.25 .75:48:.25 1:46:.5 1.5:46:.5 2:45:.5 2.5:45:.5 3:45:.5',112)
notes('piano',11,'0:57+62+65+74:.5 .5:69+77:.25 .75:74+81:.25 1:57+61+64+76:.5 1.5:69+73:.5 2:81:.25 2.25:76:.25',112)
notes('voice',12,'0:77:.5 .5:81:1.1',116);notes('voice',12,'0:69:.5 .5:73:1.1',100)
notes('lead',9,'0:69:.5 .5:72:.5 1:74:1 2:77:.5 2.5:79:.5 3:81:1.3',110);notes('rhy',9,'0:50+57:.9 1:46+53:.9 2:45+52:.9 3:45+52+57:1.2',90)
kit(13.42,'0:kC',118);notes('rhy',13.42,'0:38+45+50:.5',116)
# 4 thunder, the boot, the dragon: only low things
notes('taiko',14,'0:36:2 .62:36:2 2:38:1.5 2.75:38:1 3:36:1.5 4:38:1 4.5:38:.5 4.75:38:.5',116)
notes('tbn',15,'1:38+45:2 3:39+46:1 4:38+45+50:1',112);notes('low',15,'0:26+38:4 4:33+45:1',100);notes('horn',16,'0:50:1 1:57:.75 1.75:58:.25 2:57:1',114)
for i,m in enumerate((50,57,62)):n_('trem',m,15+i,4-i,72+i*8)
# 5 his run against the waves
notes('taiko',19,' '.join(f'{i*.5}:{36 if i%2==0 else 43}:.4' for i in range(8)),112);kit(19,'0:c .5:k 1:k 1.5:k 2:k 2.5:k 3:k 3.25:s 3.5:s 3.75:s',104)
for b,k in((19.5,'50+57+62'),(20.5,'51+58+63'),(21.5,'53+60+65'),(22.5,'55+62+67')):notes('rhy',b,f'0:{k}:.8',112);notes('lead',b,f'0:{int(k[-2:])+12}:.7',104)
notes('low',19,'0:38:.9 1:39:.9 2:41:.9 3:43:.9',104);notes('horn',19,'0:50:.5 .5:57:.5 1:58:1 2:57:.5 2.5:60:.5 3:62:1',108)
# 6 the meeting: both of them at once, climbing
P6=[(23,'46+53+58','70+74+77'),(24,'46+53+58','70+74+77'),(25,'48+55+60','72+76+79'),(26,'50+57+62','74+77+81'),(27,'52+57+61','76+81+85')]
for b,lo,hi in P6:
    for g in('gl','gr'):notes(g,b,f'0:{lo}:.95',108)
    notes('choir',b,f'0:{hi}:.98',112);notes('tbn',b,f'0:{lo}:.95',106);notes('str',b,f'0:{hi}:.98',98)
notes('lead',23,'0:77:.75 .75:74:.25 1:82:1 2:84:.75 2.75:79:.25 3:86:.75 3.75:81:.25 4:88:1',114);notes('horn',23,'0:58:1 1:65:1 2:67:1 3:69:1 4:69:1',114)
kit(24,'0:kC 1:sk 2:kc 2.5:k 3:s 3.5:k 3.75:k 4:s 4.25:s 4.5:s 4.75:s',112);notes('taiko',24,'0:36:1 1:43:.5 1.5:43:.5 2:36:1 2.5:43:.5 3:43:.5 3.5:43:.25 3.75:43:.25',114)
# 7 the fist on the wave
for i in range(8):n_('kit',38,28+i*.125,.1,78+i*6);n_('taiko',43+i%2*5,28+i*.125,.2,80+i*5)
notes('trem',28,'0:57+61+64+69:.95',112)
for g in('gl','gr'):notes(g,29,'0:33+40+45:1.4',118)
notes('tbn',29,'0:33+45:1.6',116);kit(29,'0:kcC',124)
# 8 a breath: one line for each of them
notes('clean',31,'0:62:2 .02:69:2 .5:74:1.5 1:77:1.6 1.5:81:1',92);notes('koto',33,'0:50:2 .5:57:1.5 1:62:1.5 1.5:65:1',98);notes('horn',33,'0:50:1.9',76);notes('low',31,'0:38:4',62)
# 9 side by side, up to the title
for b,lo,hi in((35,'46+53+58','70+74+77'),(37,'48+55+60','72+76+79'),(38.5,'45+52+57','73+76+81')):
    l=2 if b==35 else 1.5
    for g in('gl','gr'):notes(g,b,f'0:{lo}:{l*.96}',100)
    notes('str',b,f'0:{hi}:{l}',94);notes('choir',b,f'0:{hi}:{l}',100);notes('horn',b,f'0:{lo}:{l}',100);notes('piano',b,f'0:{lo}:{l} .5:{hi[:2]}:.5 1:{hi[3:5]}:.5',96)
notes('lead',35,'0:74:.75 .75:77:.25 1:82:1 2:79:.75 2.75:76:.25 3:84:.5 3.5:85:1.4',110);notes('bass',35,'0:46:.5 .5:46:.5 1:46:.5 1.5:46:.5 2:48:.5 2.5:48:.5 3:48:.5 3.5:45:.5 4:45:.5 4.5:45:.45',108)
kit(35,'0:kc .5:h 1:s 1.5:h 2:k 2.5:k 3:s 3.5:kc 4:s 4.25:s 4.5:a 4.62:b 4.75:d 4.87:e',108);notes('taiko',35,'0:36:1 1:43:.5 2:36:1 3:43:.5 3.5:36:.5 4:43:.25 4.25:43:.25 4.5:43:.25 4.75:43:.25',112)
def lane(k):
    ch=9 if LANE[k][0]==128 else 0;return k,fit(render(k,[(0,x) for x in (sel(0,LANE[k][0],LANE[k][1]) if not ch else [bytes([0xC9,LANE[k][1]])])]+L[k]))
with ThreadPoolExecutor(2) as ex:ST_=dict(ex.map(lane,L))
exec(cut("def put(buf","mu=np.zeros((2,N))"))
mu=np.zeros((2,N));wet=np.zeros((2,N))
for k,x in ST_.items():
    _,_,g,p,w=LANE[k];x=x/loud(x)*.1*g
    if k in('gl','gr','rhy','lead'):x=np.stack([bp(c,95,5200) for c in x]);x=np.stack([x.mean(0)]*2)
    if k=='gr':x=np.roll(x,int(.011*SR),1)
    pg=np.array([[np.sqrt((1-p)/2)],[np.sqrt((1+p)/2)]])*1.414;x=x*pg;mu+=x;wet+=x*w
mu+=conv(wet,hall(1.9,5))*1.25
fx=np.zeros((2,N));duck=np.ones(N);tb=lambda n:B0+B*n
EV=[(0,'chord',1,0),(1.2,'wind',.45,0),(8.95,'ghost',.35,-.3),(10,'ghost',.35,-.15),(11,'ghost',.35,.15),(12,'ghost',.4,.3),(12.5,'dash',.5,-.2),(13.42,'land',.8,0),(14.02,'thunder',1.15,.1),(14.62,'stomp',1,0),(16.9,'roar',.8,.2),(20.6,'push',.7,.1),(22.05,'push',.7,.05),(22.9,'roar',.6,.2),(24,'meet',.95,0),(24.1,'grind',.65,0),(28,'dash',.7,.2),(29,'fist',1.25,0),(29.4,'skid',.6,0)]
for n,k,g,p in EV:
    x=np.nan_to_num(S[k]());x=x-x.mean();m=int(.1*SR);x=drv(x*(.3/np.sqrt(run(x**2,m).max())),1.6)*.8;t=tb(n);put(fx,x,t,g,p)
    if k in('chord','thunder','stomp','meet','fist'):i=int(t*SR);j=min(int(.5*SR),N-i);duck[i:i+j]=np.minimum(duck[i:i+j],1-.45*np.exp(-np.arange(j)/(.15*SR)))
fx+=conv(fx,hall(1.3,9))*.28
AUTO=[(0,2),(3.9,2),(8.9,-.5),(13.9,-4),(18.9,-1.5),(23,-1),(28,-1),(28.68,-18),(28.98,1),(30.3,-2.5),(34.9,-3),(37,-2),(39.6,-16),(40,-16)];auto=np.zeros(N)
for (a,db),(b,_) in zip(AUTO,AUTO[1:]+[(99,0)]):auto[int(tb(a)*SR):int(min(tb(b)*SR,N))]=db
auto=run(auto,int(.06*SR))[:N];mu=mu*10**(auto/20)*duck;mu*=.118/loud(mu);fx*=.075/rms(fx);mix=mu+fx
g=.89/np.abs(mix).max()
def save(fn,x):
    w=wave.open(fn,'wb');w.setnchannels(x.shape[0]);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(x.T,-1,1)*32767).astype('<i2').tobytes());w.close()
def load_(fn):w=wave.open(fn);return np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).T/32767.
save('_u.wav',mix*g);AF=re.search(r"'-af','(.*?)'",s2)[1].replace('VOL',os.environ.get('VOL','2'))
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','_u.wav','-af',AF,'-ar',str(SR),'_v.wav'],check=True);new=load_('_v.wav')
subprocess.run(['ffmpeg','-loglevel','error','-y','-i',sys.argv[1],'-ar',str(SR),'-ac','2','_o.wav'],check=True);old=load_('_o.wav')
# splice: old up to the chord (10 ms fade), the new part, the old final chord on the new title
c0=int((SCENE+B0)*SR);t1=int(TITLE*SR);o1=int(OLDTITLE*SR);f=int(.01*SR);out=np.zeros((2,t1+old.shape[1]-o1));out[:,:c0]=old[:,:c0];out[:,c0-f:c0]*=np.linspace(1,0,f)
a=new[:,int(B0*SR)-f:];a=a*1.;a[:,:f]*=np.linspace(0,1,f);m=min(a.shape[1],t1-c0+f);e=int(.05*SR);a=a[:,:m];a[:,-e:]*=np.linspace(1,0,e);out[:,c0-f:c0-f+m]+=a
out[:,t1:]+=old[:,o1:];save(sys.argv[2],out)
db=lambda x:round(20*np.log10(rms(x)),1);print('rms old',db(old[:,:c0]),'new',db(new),'peak old',round(np.abs(old).max(),2),'new',round(np.abs(new).max(),2),'length',round(out.shape[1]/SR,2))
print('per shot',[(n,db(new[:,int(tb(n)*SR):int(tb(m)*SR)])) for n,m in((0,2),(2,4),(4,8),(9,13),(14,16),(16,19),(19,23),(23,28),(28,29),(29,30),(31,35),(35,40))])
