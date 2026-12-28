# The 59 seconds of "The Uninvited" (Casey and Leo break into the last fight, beat everybody and then meet) between the old track's last fight and its final chord.
# python3 uninvited.py OLD.mp3 OUT.wav   (run in a copy of this folder; needs numpy, ffmpeg, fluidsynth, fluid-soundfont-gm)
# The old recording is kept as it is: up to the first guitar chord it is untouched, there it is cut dead, and everything from its final chord on is moved to the new title.
# D minor at 150 bpm like the rest. Beat 0 = the guitar chord, beat 148 = the title; SCENE / TITLE / OLDTITLE are seconds of the film (openingFilm().realOf(1100), .REAL, and .REAL of the film without the scene).
import sys,re,subprocess,wave,os,numpy as np
SCENE=67.429167;TITLE=126.683333;OLDTITLE=68.970833;B0=.05
# the three fights, in beats (AA, BB, CC in js/opening-film.js): Casey, Leo, Casey against Leo
AA=34.6;BB=73;CC=121.4
src=open('sound.py').read().replace("json.load(open('ev.json'))","{'REAL':59.25,'LEN':59.35,'cuts':[0],'ev':[]}");exec(src[:src.index("S={ # K shadow")])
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
# 2 the player alone on the roof (6-14.5)
notes('lead',6,'0:74:.75 .75:69:.25 1:72:.5 1.5:74:.5 2:77:1 3:76:.5 3.5:72:.5 4:74:1 5:69:.5 5.5:72:.5 6:67:.5 6.5:69:.5 7:74:1.4',112);notes('rhy',6,'0:50+57:1.9 2:46+53:1.9 4:48+55:1.9 6:43+50:1 7:45+52:1.4',86)
# 3 one instrument after the other (14.5-23), all of them (23)
kit(14.5,'0:kc .5:h 1:s 1.5:h 2:k 2.5:kh 3:s 3.5:h 4:k 4.5:h 5:s 5.5:h 6:k 6.5:kh 7:s 7.5:a 7.75:b 8:d 8.25:e',108)
notes('bass',16.5,'0:38:.5 .5:50:.25 .75:48:.25 1:46:.5 1.5:46:.5 2:48:.5 2.5:48:.5 3:43:.5 3.5:43:.5 4:45:.5 4.5:45:.5 5:45:.5 5.5:52:.25 5.75:57:.25',112)
notes('piano',18.5,'0:57+62+65+74:.5 .5:69+77:.25 .75:74+81:.25 1:60+64+67+76:.5 1.5:72+79:.5 2:58+62+67+79:.5 2.5:74:.25 2.75:79:.25 3:57+61+64+76:.5 3.5:69+73:.5 4:81:.25 4.25:76:.25',112)
notes('voice',20.5,'0:77:.5 .5:81:.5 1:82:.5 1.5:81:.9',116);notes('voice',20.5,'0:69:.5 .5:73:.5 1:74:.5 1.5:73:.9',100)
notes('rhy',14.5,'0:50+57:1.9 2:46+53:1.9 4:43+50:1.9 6:45+52+57:2.4',88)
kit(23,'0:kC',118)
for g in('gl','gr'):notes(g,23,'0:38+45+50:1.9',116)
notes('lead',23,'0:74+81:1.9',110)
# 4 a man in gold walks in: low drums, a low drone, no tune (25.4-34.6)
notes('low',25.5,'0:26+38:4.4 4.5:26+38:4.4',92)
for i in range(4):notes('taiko',26+2*i,'0:36:2',118);notes('timp',26+2*i,'0:38:1.5',92)
notes('taiko',26,'1:43:.4 3:43:.4 5:43:.4 5.5:43:.4 7:43:.3 7.25:43:.3 7.5:48:.3 7.75:48:.3 8:36:.8',94)
# 5 CASEY'S FIGHT: the riff of his band underneath, and one instrument in front for each of his arts
def riff(b0,n,v=96):
    for i in range(n):
        a,c=((38,'50+57'),(38,'50+57'),(46,'46+53'),(48,'48+55'))[i%4];x=b0+i*2
        notes('bass',x,f'0:{a}:.45 .5:{a}:.25 .75:{a}:.25 1:{a+12 if a<46 else a}:.45 1.5:{a}:.45',v);notes('rhy',x,f'0:{c}:.7 1.5:{c}:.4',v-8)
b=AA
kit(b,'0:kc .5:h 1:s 1.5:h 2:k 2.5:k',104);riff(b,1);notes('bass',b+2,'0:46:.5 .5:46:.5',100);notes('lead',b,'.4:74:.5 1.4:77:.5 2.4:81:.6',108)
kit(b+3,'0:s .25:s .5:a .75:a 1:b 1.2:d',116);kit(b+4.42,'0:kcC .75:k 1:s 1.5:k 1.75:k 2:sc 2.4:a 2.7:e',122);notes('rhy',b+4.42,'0:38+45+50:2.6',108)
b=AA+7.4
notes('bass',b,'0:38:.25 .25:38:.25 .5:41:.25 .75:43:.25 1:45:.25 1.25:43:.25 1.5:41:.25 1.75:36:.25 2:38:.25 2.25:45:.25 2.6:26+38:1.4 4:41:.25 4.25:40:.25 4.5:38:.6',124);kit(b,'0:kh .5:h 1:sh 1.5:h 2:k 2.6:kc 3.6:s 4:k 4.6:s 4.9:s',98)
b=AA+12.6
notes('piano',b,'0:50+57+62:.5 .5:65:.25 .75:69:.25 1:74:.4 2:73+76:.4 2.5:74+77:.4 3:86:.2 3.12:84:.2 3.24:81:.2 3.36:77:.2 3.48:74:.2 3.6:69:.2 3.7:62:.2 3.82:26+33+38+45+50:2 4.7:57+61+64:.4 5.2:62+65+69:.7',122);notes('low',b+3.82,'0:26:1.8',104);kit(b,'0:kc 1:s 2:k 3:s 3.82:kC 5:s 5.5:k',98);notes('bass',b,'0:38:.9 1:38:.9 2:45:.9 3:45:.7',90)
b=AA+18.6
notes('voice',b,'0:77:1 1:81:.5 1.5:79:.5 2:77:1 3:74:1 4:72:.75 4.75:69:1.1',112);notes('voice',b,'0:69:1 1:74:1 2:70:1 3:67:1 4:64:.75 4.75:62:1.1',92);notes('piano',b,'0:50:1 .33:57:.5 .66:62:.5 1:65:1 2:46:1 2.33:53:.5 2.66:58:.5 3:62:1 4:48:1 4.75:50+57:1',72);notes('clean',b,'0:50+57+65:2 2:46+53+62:2 4:48+55+64:1.8',70)
b=AA+24.6
kit(b,'0:k .5:k 1:k 1.5:k 2:kh 2.5:k 3:kh 3.25:h 3.5:k 3.75:h 4:ks 4.25:s 4.5:ks 4.75:s 5:s 5.12:s 5.25:a 5.33:b',112);notes('bass',b,' '.join(f'{i*.5}:{(38,38,41,41,43,43,45,45,45,45)[i]}:.45' for i in range(10)),110)
notes('rhy',b+1,'0:50+57:.9 1:53+60:.9 2:55+62:.9 3:57+64:1.2',104);notes('piano',b+2,'0:74+77+81:.45 .5:74+77+81:.45 1:76+79+82:.45 1.5:76+79+82:.45 2:76+81+85:.45 2.5:76+81+85:.7',108);notes('voice',b+3,'0:76:1 1:81:1.2',110);notes('lead',b+3.4,'0:69:.25 .25:73:.25 .5:76:.25 .75:81:.25 1:85:.8',110)
b=AA+30
for x,l,lo,hi in((0,2.9,'38+45+50+57','74+77+81'),(3,1.9,'46+53+58','74+77+82'),(5,1.9,'48+55+60','72+76+79'),(7,1.4,'50+57+62','74+77+81')):
    for g in('gl','gr'):notes(g,b+x,f'0:{lo}:{l}',122)
    notes('piano',b+x,f'0:{lo}:{l} 0:{hi}:{l} .5:{hi[:2]}:.5 1:{hi[3:5]}:.5',106);notes('voice',b+x,f'0:{hi[-2:]}:{l} 0:{hi[:2]}:{l}',114);notes('bass',b+x,f'0:{int(lo[:2])}:{l}',116)
notes('lead',b,'0:86:1.4 1.5:84:.5 2:81:1 3:82:1 4:86:1 5:84:.75 5.75:79:.25 6:88:1 7:86:1.4',118);kit(b,'0:kcC .75:k 1:s 1.5:k 2:kh 2.5:h 3:kc 3.5:k 4:s 4.5:h 5:kc 5.5:k 6:s 6.25:s 6.5:s 6.75:a 7:kcC 8:e',116);notes('timp',b,'0:38:3 3:46:1.5 5:36:1.5 7:38:1.5',106)
# 6 LEO'S FIGHT: only drums and one low string until he has had enough
b=BB
notes('low',b,'0:26+38:6.8 7:26+38:5.8 13:27+39:4.4',84)
notes('taiko',b,'0:36:.5 .5:43:.3 .75:43:.3 1:36:.5 1.5:43:.3 1.75:48:.3 2:36:.4 2.25:43:.3 2.8:36:1.5 4:43:.3 4.25:43:.3 4.5:48:.4 5:43:.3 5.25:43:.3 5.6:36:1 6.3:43:.3 6.6:43:.3',118)
notes('taiko',b+7,'0:36:.5 .5:43:.3 .75:43:.3 1:36:.4 1.25:48:.3 1.5:48:.3 2:36:.8 2.6:43:.3 2.85:43:.3 3.1:48:.3 3.6:36:1 4.4:43:.3 4.65:43:.3 5:36:.5 5.5:43:.3 5.75:48:.3',118)
notes('taiko',b+13,'0:36:.4 .25:43:.2 .5:43:.2 .75:48:.2 1:48:.2 1.4:36:.6 2:43:.25 2.25:43:.25 2.5:43:.25 2.75:43:.25 3:48:.2 3.2:48:.2 3.4:48:.2 3.6:48:.2 3.8:36:1 4.4:36:2.5',122)
notes('timp',b,'2.8:38:1 5.6:38:1 9:38:.8 10.6:38:1 14.4:39:.8 16.8:39:.6 17.4:38:2.5',112)
notes('timp',b+18.4,'0:38:.4 .3:38:.4 1.4:38:.4 1.7:38:.4 2.4:38:.4 2.6:38:.4',40);notes('koto',b+19.8,'0:62:1.4',62)
# the dragon: the first brass of the whole scene
b=BB+22
notes('tbn',b,'0:38+45+50:2.9',126);notes('horn',b,'0:50+57+62:1 1:57:.5 1.5:58:.5 2:62:.95',124);notes('low',b,'0:26+38:2.9',118);notes('choir',b,'0:62+69+74:2.9',122);notes('timp',b,'0:38:2.5',122);notes('taiko',b,'0:36:1 1:43:.4 1.5:43:.4 2:36:.5 2.5:48:.25 2.75:48:.25',124);kit(b,'0:kcC',126)
for g in('gl','gr'):notes(g,b,'0:26+38+45:2.8',112)
def low8(b0,n,q,v=104):notes('str',b0,' '.join(f'{i*.5}:{q}+{q+12}:.4' for i in range(n)),v);notes('low',b0,f'0:{q-12}:{n*.5}',v)
for b,c,ln,q,k,m in((BB+25,1.6,3.2,50,'38+45+50','62:.4 .4:57:.4 .8:62:.8'),(BB+28.2,1.6,3,51,'39+46+51','63:.4 .4:58:.4 .8:63:.8'),(BB+31.2,1.7,3,53,'41+48+53','65:.4 .4:60:.4 .8:65:.8')):
    low8(b,3,q);notes('horn',b,'0:'+m[:2]+':.5 .6:'+m[:2]+':.3 .9:'+str(int(m[:2])+1)+':.5',112);notes('taiko',b,f'0:36:.4 .5:43:.3 1:43:.3 1.25:48:.2 {c}:36:1 {c+.7}:43:.3',118)
    notes('tbn',b+c,f'0:{k}:1.2',124);notes('choir',b+c,f'0:{int(k[-2:])+12}+{int(k[-2:])+19}:1.2',112);notes('timp',b+c,f'0:{k[:2]}:1',116);notes('kit' if 0 else 'horn',b+c,f'0:{m}',116);kit(b+c,'0:kC',116)
b=BB+34.2
for i,m in enumerate((50,57,62,65,69,74)):n_('trem',m,b+i*.5,3.4-i*.5,70+i*9)
notes('horn',b,'0:50:.8 .8:57:.8 1.6:58:.8 2.4:62:.95',112);notes('low',b,'0:33:3.3',104);notes('taiko',b,' '.join(f'{i*.25}:{43 if i%2 else 36}:.2' for i in range(13)),112);kit(b+1.4,' '.join(f'{i*.125:.3f}:s' for i in range(16)),92)
b=BB+37.6
notes('tbn',b,'0:38+45+50+53:1.9',124);notes('choir',b,'0:69+74+77+81:1.9',122);notes('horn',b,'0:62+69:1.9',118);notes('low',b,'0:26+38:1.9',114);kit(b,'0:kcC',122);notes('timp',b,'0:38:1.8',118)
# his flight: the dragon's four notes, broad
b=BB+39.6
low8(b,8,50,108);notes('taiko',b,'0:36:.5 .5:43:.3 1:36:.5 1.5:43:.3 2:36:.5 2.5:43:.25 2.75:43:.25 3:48:.25 3.25:48:.25 3.5:48:.25 3.75:48:.2',120)
notes('horn',b,'0:50+62:.9 1:57+69:.9 2:58+70:.9 3:62+74:.95',122);notes('tbn',b,'0:38+45:1.9 2:46+53:.9 3:45+52+57:.95',116);notes('choir',b,'0:62+69:1.9 2:65+70:.9 3:64+69+73:.95',112)
b=BB+43.6
for x,l,lo,hi in((0,1.9,'38+45+50','69+74+77'),(2,1.4,'46+53+58','70+74+77'),(3.4,1.3,'45+52+57','69+73+76')):
    notes('tbn',b+x,f'0:{lo}:{l}',126);notes('choir',b+x,f'0:{hi}:{l}',122);notes('low',b+x,f'0:{int(lo[:2])-12}+{lo[:2]}:{l}',118);notes('str',b+x,f'0:{hi}:{l}',108);notes('timp',b+x,f'0:{lo[:2]}:{l}',118)
    for g in('gl','gr'):notes(g,b+x,f'0:{lo}:{l}',104)
notes('horn',b,'0:62:.75 .75:69:.75 1.5:70:.5 2:74:1.4 3.4:73:1.3',122);kit(b,'0:kcC 1:k 2:kc 3:k 3.4:kc 4.2:e',118);notes('taiko',b,'0:36:1 1:36:.5 1.5:43:.4 2:36:1 3:43:.3 3.4:36:1 4:43:.3 4.25:43:.3 4.5:48:.3',120)
# 7 THE TWO OF THEM: he asks, the other answers, then both at once
b=CC
notes('lead',b,'1:74:.5 1.5:77:.4',112);notes('rhy',b,'1:50+57:1',96);notes('bass',b,'1:38:1',96);notes('horn',b,'2:50+57:.5 2.5:58+62:.5',118);notes('tbn',b,'2:38+45:.9',108);notes('taiko',b,'0:36:.8 2:43:.4 2.5:48:.25 2.75:48:.25',108);kit(b+1,'0:k .5:h .75:h',94)
for x,lo,hi in((3,'46+53+58','70+74+77'),(4.4,'46+53+58','74+77+82'),(5.6,'48+55+60','72+76+79'),(6.8,'50+57+62','74+77+81'),(8,'51+58+63','75+79+82'),(9.2,'53+60+65','77+81+84')):
    l=1.35 if x==3 else 1.15 if x<9 else .85
    for g in('gl','gr'):notes(g,b+x,f'0:{lo}:{l}',110)
    notes('choir',b+x,f'0:{hi}:{l}',112);notes('tbn',b+x,f'0:{lo}:{l}',110);notes('str',b+x,f'0:{hi}:{l}',100);notes('bass',b+x,f'0:{lo[:2]}:{l*.5} {l*.5}:{lo[:2]}:{l*.45}',110);notes('timp',b+x,f'0:{lo[:2]}:1',108)
notes('piano',b+3,' '.join(f'{i*.35:.2f}:{(70,74,77,82)[i%4]+(0,0,0,0,2,2,2,2,4,4,4,4,5,5,5,5,7,7,7,7)[i]}:.3' for i in range(20)),92)
notes('lead',b+3,'0:77:.7 .7:74:.6 1.4:82:.8 2.2:81:.4 2.6:84:.8 3.4:79:.4 3.8:86:.8 4.6:81:.4 5:87:.8 5.8:82:.4 6.2:89:1 7.2:88:.7',116);notes('horn',b+3,'0:58:1.3 1.4:58:.6 2:65:.6 2.6:67:1.1 3.8:69:1.1 5:70:1.1 6.2:72:.9 7.2:69:.7',116)
kit(b+3,'0:k .7:s 1.4:kC 2:sk 2.6:kc 3.2:s 3.8:kc 4.4:s 4.7:k 5:kc 5.6:s 5.9:k 6.2:kc 6.5:s 6.8:s 7.1:s 7.4:s 7.7:s',112);notes('taiko',b+3,'1.4:36:.6 2:43:.5 2.6:36:.6 3.2:43:.5 3.8:36:.6 4.4:43:.5 5:36:.6 5.6:43:.3 5.9:43:.3 6.2:36:.5 6.8:43:.3 7.1:48:.3 7.4:48:.3',114)
# the fist on the wave: everything stops just before it
for g in('gl','gr'):notes(g,b+10.2,'0:57+61+64:.8',112)
for i in range(9):n_('kit',38,b+11+i*.125,.1,78+i*5);n_('taiko',43+i%2*5,b+11+i*.125,.2,80+i*4)
notes('trem',b+11,'0:57+61+64+69:1.1',112)
b=CC+12.6
for g in('gl','gr'):notes(g,b,'0:33+40+45:1.6',118)
notes('tbn',b,'0:33+45:1.7',118);notes('timp',b,'0:33:1.8',118);kit(b,'0:kcC',124)
# 8 a breath: one line for each of them
b=CC+14.6
notes('clean',b,'0:62:2 .02:69:2 .5:74:1.5 1:77:1.8 1.8:81:1.4',92);notes('koto',b+2.6,'0:50:2 .5:57:1.5 1:62:1.5 1.6:65:1',98);notes('horn',b+2.6,'0:50:2',76);notes('low',b,'0:38:4.8',62)
# 9 side by side, up to the title
b=CC+19.6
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
EV=[(0,'chord',1,0),(1.6,'wind',.45,0),(14.5,'ghost',.3,-.3),(16.5,'ghost',.3,-.15),(18.5,'ghost',.3,.15),(20.5,'ghost',.35,.3),(23,'land',.6,0),(25.4,'wind',.35,.2),(26,'step',.8,.15),(28,'step',.85,.15),(30,'step',.9,.1),(32,'step',.8,.1)]
EV+=[(AA+n,k,g,p) for n,k,g,p in((.4,'push',.45,-.1),(1.4,'push',.45,-.1),(2.6,'dash',.5,.2),(3.6,'dash',.6,-.1),(4.42,'cymbal',.95,.1),(5.7,'skid',.4,.3),(9.1,'dash',.55,.2),(9.2,'floor',.6,-.2),(10,'floor',1,.05),(11.6,'step',.5,.2),(13.7,'shot',.7,.35),(14.25,'shot',.7,.35),(15.7,'dash',.5,.3),(16.42,'keys',1.1,.25),(17.7,'step',.5,.3),(19.6,'ghost',.35,-.2),(22,'sleep',.5,.15),(24.9,'ghost',.35,-.3),(30,'chord',1.1,0),(30.05,'meet',.9,0),(30.3,'dash',.6,.3),(32.4,'step',.6,.5))]
EV+=[(BB+n,k,g,p) for n,k,g,p in((1.9,'dash',.5,-.1),(2.8,'blow',1.05,0),(5.6,'blow',1.05,-.1),(5.9,'skid',.4,-.3),(8.8,'blade',.6,.1),(8.85,'dash',.6,.1),(10.6,'blow',1.05,.2),(10.62,'blade',.5,.2),(10.9,'skid',.45,.3),(14.35,'blade',.6,-.1),(14.4,'dash',.6,0),(16.8,'blow',1.1,0),(17.4,'step',.9,0),(22,'burst',1.3,0),(22.1,'chord',.4,0),(25.7,'circle',.5,.1),(26.6,'jaws',.95,0),(28.6,'circle',.5,.2),(29.8,'blow',1.1,.2),(29.82,'jaws',.6,.2),(31.8,'circle',.5,-.1),(32.8,'roar',.7,-.1),(32.9,'floor',1,-.1),(34.8,'circle',.6,.1),(35.2,'grind',.45,.1),(37.6,'roar',.95,.1),(37.6,'blow',.8,.1),(40.2,'dash',.7,.4),(41,'roar',.8,.2),(43.6,'thunder',1.3,-.1),(43.6,'burst',.8,-.1),(45,'thunder',.5,-.2))]
EV+=[(CC+n,k,g,p) for n,k,g,p in((1.7,'roar',.55,.3),(3.4,'push',.6,-.2),(4.4,'meet',1,0),(4.5,'grind',.6,0),(7.4,'grind',.6,0),(8.1,'meet',.8,0),(11.1,'dash',.7,.2),(12.6,'fist',1.3,0),(13,'skid',.6,0),(20.2,'roar',.4,.3))]
for n,k,g,p in EV:
    x=np.nan_to_num(S[k]());x=x-x.mean();m=int(.1*SR);x=drv(x*(.3/np.sqrt(run(x**2,m).max())),1.6)*.8;t=tb(n);put(fx,x,t,g,p)
    if k in('chord','thunder','cymbal','floor','keys','meet','fist','burst','jaws','blow'):i=int(t*SR);j=min(int(.5*SR),N-i);duck[i:i+j]=np.minimum(duck[i:i+j],1-.45*np.exp(-np.arange(j)/(.15*SR)))
fx+=conv(fx,hall(1.3,9))*.28
AUTO=[(0,2),(5.9,3.5),(14.4,.5),(25.3,-3),(AA,.5),(AA+7.4,.5),(AA+18.6,-2),(AA+24.6,-1.5),(AA+29.75,-12),(AA+29.98,1.5),(BB-.1,-1.5),(BB+7,-1),(BB+18,-5),(BB+21.98,3),(BB+25,-.5),(BB+34.2,-1.5),(BB+37.5,.5),(BB+43.5,1.5),(CC,-1),(CC+3,0),(CC+12.28,-18),(CC+12.58,1),(CC+14.2,-2.5),(CC+19.5,-1.5),(CC+22,-.5),(147.6,-16),(148,-16)];auto=np.zeros(N)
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
print('per shot',[(n,db(new[:,int(tb(n)*SR):int(tb(m)*SR)])) for n,m in((0,6),(6,14.5),(14.5,25.4),(25.4,AA),(AA,AA+7.4),(AA+7.4,AA+12.6),(AA+12.6,AA+18.6),(AA+18.6,AA+24.6),(AA+24.6,AA+30),(AA+30,BB),(BB,BB+7),(BB+7,BB+18),(BB+18,BB+22),(BB+22,BB+25),(BB+25,BB+34.2),(BB+34.2,BB+39.6),(BB+39.6,CC),(CC,CC+3),(CC+3,CC+12.6),(CC+12.6,CC+14.4),(CC+14.4,CC+19.6),(CC+19.6,148))])
