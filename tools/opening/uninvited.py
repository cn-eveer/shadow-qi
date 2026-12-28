# The minute of "The Uninvited" (Casey and Leo break into the last fight, each beats two at once, and end up side by side) between the old track's last fight and its final chord.
# python3 uninvited.py OLD.mp3 OUT.wav   (run in a copy of this folder; needs numpy, ffmpeg, fluidsynth, fluid-soundfont-gm). OLD.mp3 = assets/opening.mp3 as it was in commit e1dce13, before this scene.
# The old recording is kept as it is: up to the first guitar chord it is untouched, there it is cut dead, and everything from its final chord on is moved to the new title.
# D minor at 150 bpm like the rest. Beat 0 = the guitar chord, beat 149 = the title; SCENE / TITLE / OLDTITLE are seconds of the film (openingFilm().realOf(1100), .REAL, and .REAL of the film without the scene).
import sys,re,subprocess,wave,os,numpy as np
SCENE=67.429167;TITLE=127.083333;OLDTITLE=68.970833;B0=.05
# the parts, in beats, as in js/opening-film.js
AA=23;SP=AA+10;LL=SP+17;BB=LL+13;UG=BB+24;DD=UG+6;PW=DD+18;FL=PW+7;CC=PW+21;ED=CC+10;END=ED+7
src=open('sound.py').read().replace("json.load(open('ev.json'))","{'REAL':59.65,'LEN':59.75,'cuts':[0],'ev':[]}");exec(src[:src.index("S={ # K shadow")])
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
S['step']=lambda:mixs((0,boom()*1.1),(.02,stones(.3,9)*.4))
S['blow']=lambda:mixs((0,boom()*1.1),(0,body()*.7),(0,shieldhit()*.25),(0,air(.3,300,2200,.2)*.5))
S['blade']=lambda:mixs((0,F(P(D(74,30),1.2),1.2)*.35),(0,F(O(93,40,2.),1.)*.2),(0,air(.3,1800,5000,.2)*.5))
S['cymbal']=lambda:mixs((0,bp(ns(1.6),3500,11000)*env(1.6,.002,3.2)*.9),(0,F(O(76,33,3.),1.4)*.3),(0,body()*.7),(0,boom()*.7))
S['floor']=lambda:mixs((0,sw(.9,160,42,.8)*env(.9,.003,4)*1.1),(0,boom()*.8),(.02,stones(.35,8)*.35))
S['keys']=lambda:mixs((0,boom()*1.5),(0,P(O(47,33,3.),.8)*.6),*[(i*.024,F(P(D(38+i*7,12),1.2),1.8)*.3) for i in range(5)],(.04,stones(.5,16)*.5))
S['shot']=lambda:mixs((0,bp(ns(.25),500,8000)*env(.25,.0005,22)*1.6),(0,body()*.5),(.03,air(.4,2500,700,.1)*.5))
S['sleep']=lambda:mixs(*[(i*.13,F(O(86-(0,3,7,12)[i],74,1.4),.8)*.3) for i in range(4)])
S['burst']=lambda:mixs((0,boom()*1.8),(0,beast(33,2.4,5)*1.1),(.04,beast(40,2.,6)*.7),(.12,beast(45,1.7,5)*.5),(0,air(1.6,120,2400,.2)*.9),(0,P(O(47,33,3.),.8)*.9),(.05,glass(12,.3)*.4))
S['jaws']=lambda:mixs((0,beast(43,.8,6)*.9),(0,boom()*.9),(0,shieldhit()*.5),(0,F(P(D(74,30),1.2),1.2)*.3))
S['circle']=lambda:mixs((0,air(.9,500,3800,.6)*.5),(0,F(O(62,50,2.),.9)*.3),(.1,F(O(69,50,2.),.8)*.25))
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
# 1 the chord that stops the war (0-6)
for g in('gl','gr'):notes(g,0,'0:38+45+50+57:5',122)
notes('lead',0,'0:62+69:1.6 1.6:74:3.4',104);notes('timp',0,'0:38:2',110)
# 2 the player alone on the roof (6-13.5)
notes('lead',6,'0:74:.75 .75:69:.25 1:72:.5 1.5:74:.5 2:77:1 3:76:.5 3.5:72:.5 4:74:1 5:69:.5 5.5:72:.5 6:67:.5 6.5:69:.5 7:74:.45',112);notes('rhy',6,'0:50+57:1.9 2:46+53:1.9 4:48+55:1.9 6:43+50:1 7:45+52:.45',86)
# 3 one instrument after the other (13.5-21.5), all of them (21.5)
kit(13.5,'0:kc .5:h 1:s 1.5:h 2:k 2.5:kh 3:s 3.5:h 4:k 4.5:h 5:s 5.5:h 6:k 6.5:kh 7:s 7.5:a 7.75:b',108)
notes('bass',15.5,'0:38:.5 .5:50:.25 .75:48:.25 1:46:.5 1.5:46:.5 2:48:.5 2.5:48:.5 3:43:.5 3.5:43:.5 4:45:.5 4.5:45:.5 5:45:.5 5.5:52:.25 5.75:57:.25',112)
notes('piano',17.5,'0:57+62+65+74:.5 .5:69+77:.25 .75:74+81:.25 1:60+64+67+76:.5 1.5:72+79:.5 2:58+62+67+79:.5 2.5:74:.25 2.75:79:.25 3:57+61+64+76:.5 3.5:69+73:.5',112)
notes('voice',18.5,'0:77:.5 .5:81:.5 1:82:.5 1.5:81:.9',116);notes('voice',18.5,'0:69:.5 .5:73:.5 1:74:.5 1.5:73:.9',100)
notes('rhy',13.5,'0:50+57:1.9 2:46+53:1.9 4:43+50:1.9 6:45+52+57:1.9',88)
kit(21.5,'0:kC',118)
for g in('gl','gr'):notes(g,21.5,'0:38+45+50:1.4',116)
notes('lead',21.5,'0:74+81:1.4',110)
# 4 CASEY'S COMBO: thin on purpose. A closed hat keeps the time ; each blow is one stroke of his strings and the one instrument that strikes
b=AA
kit(b,' '.join(f'{i*.5}:h' for i in range(19)),70)
for x,k in((1,'62+69'),(3,'58+65'),(5,'60+67'),(7,'62+69'),(9,'57+64')):notes('lead',b+x-.5,f'0:{k[:2]}:.3 .5:{k}:.8',104)
kit(b,'.5:s .75:s 1:kcs 6.5:a 6.75:b 7:kcs',122)
notes('bass',b+2.5,'0:33:.25 .25:36:.25 .5:38:1.2',126);notes('bass',b+8,'0:33:.25 .25:36:.25 .5:41:.25 .75:43:.25 1:45:1',126)
notes('piano',b+4.4,'0:81:.15 .15:77:.15 .3:74:.15 .45:69:.15 .6:38+45+50+57+62:1.2',122)
# 5 THE LIVE CONCERT: one strum, and for the first time everybody plays ; three pushes, a fill, the last chord rings out
b=SP
notes('clean',b+.4,'0:69:.5 .5:74:.5 1:77:.5',84)
for x,l,lo,hi in((2,1.9,'38+45+50+57','74+77+81'),(4,1.4,'46+53+58','74+77+82'),(5.5,1.4,'48+55+60','76+79+84'),(7,1.4,'45+52+57','76+81+85'),(10,4.2,'38+45+50+57','74+81+86')):
    for g in('gl','gr'):notes(g,b+x,f'0:{lo}:{l}',124)
    notes('piano',b+x,f'0:{lo}:{l} 0:{hi}:{l}',110);notes('voice',b+x,f'0:{hi[-2:]}:{l} 0:{hi[:2]}:{l}',116);notes('bass',b+x,f'0:{lo[:2]}:{l}',118);notes('timp',b+x,f'0:{lo[:2]}:{min(l,2)}',112)
notes('lead',b+2,'0:86:.75 .75:84:.25 1:81:.5 1.5:77:.5 2:82:.75 2.75:81:.25 3:79:.5 3.5:84:.75 4.25:82:.25 4.5:81:.5 5:85:1.4 6.5:81:.25 6.75:85:.25 7:88:.9 8:86:4.2',118)
kit(b,'1.5:s 1.75:s 2:kcC 2.5:h 3:s 3.5:kh 4:kc 4.5:h 5:s 5.5:kcs 6:h 6.5:s 7:kcC 7.5:k 8:s 8.25:s 8.5:s 8.75:a 9:a 9.25:b 9.5:d 9.75:e 10:kcC 10.75:k',122)
notes('bass',b+8,'0:45:.4 .5:45:.4 1:45:.4 1.5:49:.4',116);notes('voice',b+8.2,'0:85:1.6',112)
notes('clean',b+14.6,'0:62:1.8',58)
# 6 silence, then a heavy man walks in: his steps, a low drone, no tune
notes('low',LL+3.6,'0:26+38:9.2',76)
for i in range(4):notes('taiko',LL+3.6+2*i,'0:36:2',118);notes('timp',LL+3.6+2*i,'0:38:1.5',96)
notes('taiko',LL+10.6,'0:43:.3 .5:43:.3 1:43:.3 1.25:43:.3 1.5:48:.3 1.75:48:.3 2:48:.2 2.2:48:.2',98)
# 7 LEO'S COMBO: low drums only, one great stroke for each of his blows
b=BB
notes('low',b,'0:26+38:6.9 7:27+39:3.5 10.6:26+38:3.9',88)
notes('taiko',b,' '.join(f'{x}:36:.9' for x in(2,3,5,6,7,8,9,10.6)),124);notes('timp',b,' '.join(f'{x}:{n}:.8' for x,n in((2,38),(3,38),(5,41),(6,38),(7,43),(8,41),(9,38),(10.6,38))),118)
notes('taiko',b,' '.join(f'{x+y}:{n}:.2' for x in(0,1,4) for y,n in((0,43),(.25,43),(.5,48),(.75,43))),100);notes('taiko',b,' '.join(f'{x+.5}:43:.2 {x+.75}:48:.2' for x in(2,3,5,6,7,8,9)),98)
notes('taiko',b+9.5,'.25:43:.2 .5:43:.2 .75:48:.2 .92:48:.2',108);notes('taiko',b+12,'0:43:.3 .5:43:.3 1:36:.3 1.25:43:.2 1.5:43:.2 1.75:48:.2 2:48:.2 2.2:48:.2 2.4:48:.2 2.6:48:.2',112)
notes('taiko',b+14.8,'0:36:1.5',120);notes('timp',b+14.8,'0:39:2',112)
notes('timp',b+17.2,'0:38:.4 .3:38:.4 1.5:38:.4 1.8:38:.4 3:38:.4 3.3:38:.4 4.5:38:.4 4.8:38:.4 5.7:38:.4 5.95:38:.4',40);notes('koto',b+20.2,'0:62:1.4',62)
# the dragon: the first brass of the whole scene
b=UG
notes('tbn',b,'0:38+45+50:3.9 4:41+48+53:1.9',126);notes('horn',b,'0:50+57+62:1 1:57:.5 1.5:58:.5 2:62:1.9 4:65:.5 4.5:64:.5 5:67:.9',124);notes('low',b,'0:26+38:5.8',118);notes('choir',b,'0:62+69+74:3.9 4:65+72+77:1.9',122);notes('timp',b,'0:38:2.5 4:41:1',122);notes('taiko',b,'0:36:1 1:43:.4 1.5:43:.4 2:36:.5 2.5:48:.25 2.75:48:.25 3:36:.5 3.5:43:.3 4:36:.5 4.5:43:.3 5:48:.25 5.25:48:.25 5.5:48:.25 5.75:48:.25',124);kit(b,'0:kcC',126)
for g in('gl','gr'):notes(g,b,'0:26+38+45:5.7',112)
# 8 LEO AND THE DRAGON: brass for the dragon's blows, drums for his own
def low8(b0,n,q,v=104):notes('str',b0,' '.join(f'{i*.5}:{q}+{q+12}:.4' for i in range(n)),v);notes('low',b0,f'0:{q-12}:{n*.5}',v)
b=DD
low8(b,10,50);low8(b+5,8,51);low8(b+9,6,53);low8(b+12,6,55)
notes('horn',b,'0:62:.7 .75:62:.25 1:63:.5 1.5:65:.45 2:62:.9 3:57:.45 3.5:58:.45 4:60:.9 5:63:1.4 6.5:58:.45 7:63:1.4 8.5:65:.45 9:65:.9 10:67:.45 10.5:65:.45 11:69:.9 12:74:1.9 14:72:.5 14.5:70:.45 15:74:1.8',118)
for x,k,l in((2,'38+45+50',2.4),(5,'39+46+51',1.4),(7,'39+46+51',1.7),(12,'41+48+53',2.4),(15,'38+45+50',2.8)):notes('tbn',b+x,f'0:{k}:{l}',126);notes('choir',b+x,f'0:{int(k[-2:])+12}+{int(k[-2:])+19}:{l}',114);notes('timp',b+x,f'0:{k[:2]}:{min(l,1.5)}',118);kit(b+x,'0:kC',116)
notes('taiko',b,' '.join(f'{x}:36:.8' for x in(2,3,4,5,6,7,9,11,12,13,15)),122);notes('taiko',b,' '.join(f'{x+.5}:43:.2 {x+.75}:48:.2' for x in range(12)),100);notes('taiko',b+13.5,'0:43:.2 .25:43:.2 .5:43:.2 .75:43:.2 1:48:.2 1.25:48:.2 1.4:48:.1',112)
for g in('gl','gr'):notes(g,b+15,'0:38+45+50:2.8',108)
notes('trem',b+16.6,'0:57+61+64:1.4',84)
b=PW
for i,m in enumerate((50,57,62,65,69,74)):n_('trem',m,b+i*.8,5-i*.8,70+i*9)
notes('horn',b,'0:50:.95 1:57:.95 2:58:.95 3:62:.95 4:64:.95',112);notes('low',b,'0:33:4.9',104);notes('taiko',b,' '.join(f'{i*.25}:{43 if i%2 else 36}:.2' for i in range(20)),112);kit(b+3,' '.join(f'{i*.125:.3f}:s' for i in range(16)),92)
b=PW+5
notes('tbn',b,'0:38+45+50+53:1.9',124);notes('choir',b,'0:69+74+77+81:1.9',122);notes('horn',b,'0:62+69:1.9',118);notes('low',b,'0:26+38:1.9',114);kit(b,'0:kcC',122);notes('timp',b,'0:38:1.8',118)
# the flight: the dragon's four notes, broad
b=FL
low8(b,14,50,108);notes('taiko',b,'0:36:.5 .5:43:.3 1:36:.5 1.5:43:.3 2:36:.5 2.5:43:.3 3:36:.5 3.5:43:.3 4:36:.5 4.5:43:.3 5:36:.5 5.5:43:.25 5.75:43:.25 6:48:.25 6.25:48:.25 6.5:48:.25 6.75:48:.2',120)
notes('horn',b,'0:50+62:1.4 1.5:57+69:1.4 3:58+70:1.4 4.5:62+74:1.4 6:64+76:.95',122);notes('tbn',b,'0:38+45:2.9 3:46+53:1.4 4.5:43+50:1.4 6:45+52+57:.95',116);notes('choir',b,'0:62+69:2.9 3:65+70:1.4 4.5:67+70:1.4 6:64+69+73:.95',112)
b=FL+7
for x,l,lo,hi in((0,1.9,'38+45+50','69+74+77'),(2,1.9,'46+53+58','70+74+77'),(4,2.8,'38+45+50','69+74+78')):
    notes('tbn',b+x,f'0:{lo}:{l}',126);notes('choir',b+x,f'0:{hi}:{l}',122);notes('low',b+x,f'0:{int(lo[:2])-12}+{lo[:2]}:{l}',118);notes('str',b+x,f'0:{hi}:{l}',108);notes('timp',b+x,f'0:{lo[:2]}:{l}',118)
    for g in('gl','gr'):notes(g,b+x,f'0:{lo}:{l}',104)
notes('horn',b,'0:62:.75 .75:69:.75 1.5:70:.5 2:74:1.4 3.5:72:.5 4:74:2.8',122);kit(b,'0:kcC 1:k 2:kc 3:k 3.5:s 4:kcC',118);notes('taiko',b,'0:36:1 1:36:.5 1.5:43:.4 2:36:1 3:43:.3 3.5:43:.3 4:36:2',120)
# 9 a breath: the dragon goes, one soft note of the guitar, a low answer
b=CC
notes('low',b,'0:38:9.6',58);notes('str',b,'.4:62+69:3.4',52);notes('clean',b+4.6,'0:62:3 .03:69:3 .06:77:3',100);notes('horn',b+6.4,'0:50:3.2 .02:57:3.2',84);notes('koto',b+6.4,'0:50:2 .5:57:1.5 1:62:1.5',84);notes('clean',b+8,'0:74:1.8',72)
# 10 side by side, up to the title
b=ED
for x,l,lo,hi in((0,2,'46+53+58','70+74+77'),(2,2,'48+55+60','72+76+79'),(4,1,'43+50+55','70+74+79'),(5,2,'45+52+57','73+76+81')):
    for g in('gl','gr'):notes(g,b+x,f'0:{lo}:{l*.96}',102)
    notes('str',b+x,f'0:{hi}:{l}',94);notes('choir',b+x,f'0:{hi}:{l}',102);notes('horn',b+x,f'0:{lo}:{l}',102);notes('tbn',b+x,f'0:{lo}:{l}',94);notes('piano',b+x,f'0:{lo}:{l} .5:{hi[:2]}:.5',96)
notes('lead',b,'0:74:.75 .75:77:.25 1:82:1 2:79:.75 2.75:76:.25 3:84:1 4:82:.5 4.5:79:.5 5:81:.5 5.5:85:1.4',112);notes('bass',b,' '.join(f'{i*.5}:{(46,46,46,46,48,48,48,48,43,43,45,45,45,45)[i]}:.45' for i in range(14)),108)
kit(b,'0:kcC .5:h 1:s 1.5:h 2:kc 2.5:k 3:s 3.5:k 4:kc 4.5:k 5:sc 5.5:s 6:s 6.25:s 6.5:a 6.62:b 6.75:d 6.87:e',110);notes('taiko',b,'0:36:1 1:43:.5 2:36:1 3:43:.5 4:36:.5 5:36:.5 6:43:.25 6.25:43:.25 6.5:43:.25 6.75:43:.25',112)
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
EV=[(0,'chord',1,0),(1.6,'wind',.45,0),(13.5,'ghost',.3,-.3),(15.5,'ghost',.3,-.15),(17.5,'ghost',.3,.15),(18.5,'ghost',.35,.3),(21.5,'land',.6,0)]
EV+=[(AA+n,k,g,p) for n,k,g,p in((.4,'dash',.35,.3),(1,'cymbal',.95,.3),(3,'floor',1,-.3),(5,'keys',1.05,.3),(7,'cymbal',.95,-.3),(9,'floor',1.1,0))]
EV+=[(SP+n,k,g,p) for n,k,g,p in((1.7,'circle',.4,0),(2,'chord',.7,0),(4.4,'push',.7,0),(5.9,'push',.9,0),(7.4,'push',1.15,0),(10,'chord',1.15,0),(10.05,'meet',.8,0),(10.35,'dash',.8,0),(14,'ghost',.25,0))]
EV+=[(LL+n,k,g,p) for n,k,g,p in((.4,'wind',.35,.1),(3.6,'step',.8,.2),(5.6,'step',.85,.15),(7.6,'step',.95,.1),(9.6,'step',1.05,.1))]
EV+=[(BB+n,k,g,p) for n,k,g,p in((1,'dash',.6,-.2),(1.02,'blade',.4,-.1),(2,'blow',1.05,-.2),(3,'blow',1.05,.2),(4,'dash',.6,-.2),(5,'blow',1.05,-.2),(5.9,'dash',.5,.2),(6,'floor',.7,.2),(7,'blow',1.1,-.2),(8,'blow',1.05,.3),(9,'blow',1,-.2),(9.6,'dash',.6,0),(10.6,'blow',1.2,.3),(10.62,'blade',.5,.3),(14.7,'dash',.6,0),(14.8,'blade',1.1,0),(14.8,'step',.8,0),(24,'burst',1.3,0),(24.1,'chord',.4,0),(26.6,'roar',.8,-.3))]
EV+=[(DD+n,k,g,p) for n,k,g,p in((1.1,'circle',.45,-.1),(2,'jaws',.95,-.2),(3,'blow',1,.25),(5,'jaws',.8,-.2),(5.2,'circle',.4,.3),(7,'blow',1.1,.35),(7.02,'jaws',.6,.35),(9,'blow',1.05,-.2),(9.9,'dash',.55,.1),(10.7,'step',.5,-.1),(11,'blow',1,-.1),(11.1,'circle',.45,-.2),(12,'floor',1,-.2),(12,'roar',.8,-.2),(15,'blow',1.2,-.2),(15.02,'jaws',.6,-.2),(15.95,'step',1.1,-.2))]
EV+=[(PW+n,k,g,p) for n,k,g,p in((.6,'circle',.6,.1),(1,'grind',.45,.1),(5,'roar',.95,.1),(5,'blow',.8,.1))]+[(FL+n,k,g,p) for n,k,g,p in((.6,'dash',.7,.4),(2,'roar',.8,.2),(4.6,'dash',.6,0),(7,'thunder',1.3,-.1),(7,'burst',.8,-.1),(9.2,'thunder',.5,-.2),(11.4,'roar',.45,.2))]
EV+=[(CC+.7,'ghost',.35,.2),(CC+1.4,'ghost',.25,.3)]
for n,k,g,p in EV:
    x=np.nan_to_num(S[k]());x=x-x.mean();m=int(.1*SR);x=drv(x*(.3/np.sqrt(run(x**2,m).max())),1.6)*.8;t=tb(n);put(fx,x,t,g,p)
    if k in('chord','thunder','cymbal','floor','keys','meet','fist','burst','jaws','blow'):i=int(t*SR);j=min(int(.5*SR),N-i);duck[i:i+j]=np.minimum(duck[i:i+j],1-.45*np.exp(-np.arange(j)/(.15*SR)))
fx+=conv(fx,hall(1.3,9))*.28
AUTO=[(0,2),(5.9,3.5),(13.4,.5),(AA-.2,-5),(SP-.1,-4),(SP+1.9,1.5),(SP+13,-1),(SP+14.4,-6),(LL-.1,-6),(LL+3.5,-3),(BB-.1,-.5),(BB+15.2,-5),(UG-.02,3),(DD,0),(PW,-1.5),(PW+4.9,.5),(FL+6.9,1.5),(CC,-6),(ED-.1,-1),(ED+3,0),(END-.4,-16),(END,-16)];auto=np.zeros(N)
for (a,db),(b,_) in zip(AUTO,AUTO[1:]+[(199,0)]):auto[int(tb(a)*SR):int(min(tb(b)*SR,N))]=db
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
Q=(0,6,13.5,AA,SP,SP+2,SP+10,SP+14,LL,LL+3.5,BB,BB+14.6,UG,DD,PW,FL,CC,ED,END);print('per shot',[(round(n,1),db(new[:,int(tb(n)*SR):int(tb(m)*SR)])) for n,m in zip(Q,Q[1:])])
