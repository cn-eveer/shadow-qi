# The fight sounds of js/fight-sounds.js: nine for each fighter, layered from the same recordings as the opening film.
# Run in a copy of this folder (see README.md): writes fight.wav (one long track of clips) and fight.json (name -> [start, length, volume]).
import json
src2=open('sound2.py').read();exec(src2[:src2.index("SST=R.bit_generator.state")])
g=lambda x,v:x*v
crack=lambda v=1.:nz(.03,1800,11000,4)*v                                   # the snap at the front of a blow
lt=lambda x,d=.3:F(x,d)                                                    # cut short
s=lambda n:(lambda:S[n]())
C={
# sw light swing · sh heavy swing · hl light hit · hh heavy hit · gd guard · st footwork · t1 t2 technique · su super
'ninja':dict(sw=lambda:air(.13,2200,9500,.4),sh=s('K_slash'),hl=lambda:mixs((0,air(.1,2500,11000,.2)*.8),(.01,body()*.55),(.01,F(P(D(53,16),2.3),.2)*.2)),hh=lambda:mixs((0,body()),(0,air(.16,1500,9000,.2)),(.01,lt(clang(1.35),.5)*.5)),gd=lambda:lt(clang(1.5),.4),st=lambda:air(.16,700,2600,.4)*.7,t1=lambda:mixs((0,lt(S['K_dragon'](),.55)),),t2=lambda:mixs((0,air(.3,300,4000,.7)),(.08,F(P(O(116,60),1.8),.2)*.4)),su=lambda:mixs((0,S['K_charge']()),(.2,S['K_dragon']()*.7))),
'brawler':dict(sw=lambda:air(.15,220,1900,.45),sh=s('T_whoosh'),hl=lambda:mixs((0,P(body(),1.18)),(0,crack(.6))),hh=lambda:mixs((0,body()),(0,boom()*.7),(0,P(O(47,40,2.),1.)*.4)),gd=s('T_guard'),st=lambda:mixs((0,P(O(116,52),.95)*.7),(0,nz(.09,120,900,5)*.5)),t1=lambda:mixs((0,F(vox([50,57],.45,53),.45)*.7),(.0,air(.4,150,1500,.7))),t2=lambda:lt(S['T_palm'](),.7),su=lambda:mixs((0,S['T_charge']()),(.4,S['T_palm']()))),
'staff':dict(sw=lambda:air(.15,500,3600,.45),sh=lambda:lt(S['M_whirl'](),.4),hl=lambda:mixs((0,P(O(115,64),1.1)),(0,P(D(75,16),1.)*.6),(0,crack(.4))),hh=s('M_hit'),gd=lambda:mixs((0,P(O(115,70),1.2)),(.05,P(O(115,66),1.2)*.5)),st=lambda:mixs((0,air(.14,900,3000,.4)*.6),(.05,P(O(115,76),1.5)*.25)),t1=s('M_whirl'),t2=lambda:mixs((0,lt(S['M_whirl'](),.3)),(.22,F(P(O(14,74,2.),1.),.5)*.3)),su=lambda:mixs((0,F(P(D(52,16),1.),1.2)*.5),(.0,S['M_whirl']()),(.4,harp([74,76,79,81,86],.05,107,.5)))),
'psychic':dict(sw=lambda:mixs((0,F(O(98,91,1.),.3)*.5),(0,air(.16,2500,9000,.5)*.4)),sh=lambda:mixs((0,harp([81,86,89],.05,98,.45)),(0,air(.25,1500,7000,.6)*.5)),hl=lambda:lt(glass(4,.03,88,104),.4),hh=lambda:mixs((0,glass(9,.08)),(0,thud(.3,120,50,.2)*.8)),gd=lambda:lt(S['L_shield'](),.45),st=lambda:mixs((0,F(O(9,98,.6),.25)*.4),(.05,F(O(9,103,.6),.25)*.3)),t1=lambda:mixs((0,harp([74,77,81,86,89],.05,98,.45)),),t2=lambda:lt(S['L_spike'](),.7),su=lambda:mixs((0,S['L_cast']()),(.7,S['L_big']()))),
'paladin':dict(sw=lambda:air(.2,300,2600,.5),sh=lambda:lt(S['A_sword'](),.5),hl=lambda:mixs((0,body()*.7),(0,lt(clang(.95),.35)*.6)),hh=lambda:mixs((0,boom()*.6),(0,body()),(0,lt(clang(.75),.7)*.7)),gd=lambda:lt(shieldhit(),.6),st=lambda:mixs((0,P(O(116,50),1.)*.5),(0,F(P(D(54,16),1.),.14)*.35)),t1=lambda:mixs((0,F(P(O(14,67,2.),1.),.7)*.45),(0,air(.35,200,2400,.5))),t2=lambda:mixs((0,lt(shieldhit(),.7)),(0,boom()*.5)),su=lambda:mixs((0,S['A_aegis']()),(.5,S['A_big']()))),
'kappa':dict(sw=lambda:mixs((0,air(.13,400,2400,.4)*.7),(.03,F(P(O(76,86,.4),(1.,1.6)),.1)*.35)),sh=lambda:mixs((0,air(.24,250,1800,.5)),(.05,F(P(O(76,80,.4),(1.,1.7)),.14)*.4)),hl=lambda:mixs((0,P(body(),1.25)*.7),(0,nz(.16,700,6000,5)*.6),(.03,F(P(O(76,88,.4),(1.,1.5)),.1)*.35)),hh=lambda:mixs((0,body()*.8),(0,lt(S['P_splash'](),.6))),gd=lambda:lt(S['P_shell'](),.4),st=lambda:mixs((0,nz(.1,400,3500,5)*.5),(.02,F(P(O(76,76,.4),(1.,1.4)),.1)*.4)),t1=lambda:lt(S['P_splash'](),.65),t2=lambda:lt(S['P_spin'](),.6),su=lambda:mixs((0,S['P_splash']()),(.15,boom()*.6),(.3,S['P_splash']()))),
'gunman':dict(sw=lambda:mixs((0,air(.14,900,4200,.4)*.6),(.02,F(P(D(37,16),1.9),.05)*.6)),sh=lambda:mixs((0,F(P(D(75,16),1.7),.06)*.6),(.06,F(P(D(37,16),1.5),.07)*.7),(0,air(.2,500,2600,.5)*.7)),hl=lambda:mixs((0,body()*.6),(0,crack()),(.02,lt(S['J_ping'](),.25)*.5)),hh=lambda:mixs((0,body()),(0,crack(1.2)),(.02,S['J_ping']())),gd=s('J_ping'),st=lambda:mixs((0,P(O(116,60),1.3)*.4),(.03,F(P(D(54,16),1.4),.12)*.45)),t1=s('J_spin'),t2=lambda:lt(S['J_shot'](),.8),su=lambda:mixs((0,S['J_spin']()),(.35,S['J_shot']()),(.5,S['J_shot']()*.8),(.65,S['J_shot']()))),
'salary':dict(sw=lambda:mixs((0,air(.15,600,3000,.45)*.8),(0,nz(.05,2500,9000,3)*.25)),sh=lambda:mixs((0,air(.26,200,1700,.5)),(.02,F(P(D(39,40),.8),.1)*.3)),hl=lambda:mixs((0,F(P(D(39,40),.85),.12)),(0,P(body(),1.1)*.5)),hh=lambda:mixs((0,body()),(0,P(O(115,45),.7)*.7),(.04,nz(.2,2600,9000,3)*.4)),gd=lambda:mixs((0,P(O(115,50),.8)*.8),(0,F(P(D(37,40),.8),.08)*.5)),st=s('S_step'),t1=s('S_card'),t2=lambda:mixs((0,air(.35,150,1500,.6)),(.1,F(O(9,93,.6),.4)*.4)),su=lambda:mixs((0,F(P(O(56,58,2.,120),1.),.6)*.5),(.35,S['S_swing']()),(.5,boom()))),
'angel':dict(sw=lambda:mixs((0,air(.17,2000,8000,.5)*.6),(0,F(O(46,86,.8),.25)*.3)),sh=lambda:mixs((0,air(.3,900,5000,.5)*.7),(0,harp([78,81,86],.045,46,.45))),hl=lambda:mixs((0,body()*.6),(0,F(O(14,86,1.),.4)*.4)),hh=lambda:mixs((0,body()),(0,F(O(14,74,2.),.8)*.5),(0,harp([81,86,90],.02,46,.4))),gd=lambda:F(O(14,81,1.5),.5)*.8,st=lambda:air(.2,1200,4500,.5)*.6,t1=lambda:mixs((0,vox([69,74,78],.6)*.7),(0,harp([74,78,81,86],.05,46,.4))),t2=lambda:lt(S['A_dome'](),.8),su=lambda:lt(S['S_angel'](),2.)),
'devil':dict(sw=lambda:mixs((0,air(.17,150,1300,.5)),(0,beast(43,.16,3)*.25)),sh=s('S_swing'),hl=lambda:mixs((0,body()),(0,lt(fire(.3),.3)*.5)),hh=lambda:mixs((0,boom()*.8),(0,body()),(0,lt(fire(.5),.5)*.7)),gd=lambda:mixs((0,P(O(116,50),.9)),(0,beast(38,.22,4)*.3)),st=lambda:mixs((0,air(.2,120,900,.4)),(.02,P(O(116,46),1.)*.4)),t1=s('S_growl'),t2=lambda:mixs((0,lt(fire(.6),.6)),(0,beast(33,.5,5)*.5)),su=lambda:lt(S['S_demon'](),1.7)),
'alchemist':dict(sw=lambda:mixs((0,air(.18,180,1200,.5)*.7),(.02,stones(.15,5)*.6)),sh=lambda:mixs((0,air(.28,100,900,.5)),(.04,stones(.24,10)*.7)),hl=lambda:mixs((0,P(O(116,48),1.)),(0,stones(.16,7)*.8),(0,crack(.4))),hh=lambda:mixs((0,boom()*.8),(0,lt(S['H_stone'](),.6))),gd=lambda:mixs((0,P(O(115,40),.6)),(0,stones(.2,6)*.6)),st=lambda:mixs((0,P(O(116,42),.9)*.5),(.03,stones(.12,3)*.5)),t1=s('H_glass'),t2=lambda:lt(S['H_crumble'](),.8),su=lambda:mixs((0,lt(S['H_rumble'](),1.)),(.7,S['H_big']()))),
'kagu':dict(sw=lambda:air(.16,1200,7000,.45),sh=s('G_slash'),hl=lambda:mixs((0,body()*.6),(0,air(.14,2000,10000,.15)),(.01,F(P(D(53,16),1.9),.25)*.25)),hh=lambda:mixs((0,body()),(0,air(.2,900,9000,.15)*1.2),(.01,lt(clang(1.05),.6)*.5)),gd=lambda:lt(S['G_ring'](),.5),st=lambda:mixs((0,air(.13,600,2000,.4)*.6),(.03,P(O(115,58),1.)*.25)),t1=lambda:lt(S['G_fire'](),.7),t2=lambda:mixs((0,S['G_slash']()),(.05,lt(fire(.45),.45)*.7)),su=lambda:mixs((0,S['G_fire']()),(.45,S['G_big']()))),
'mirai':dict(sw=lambda:mixs((0,air(.13,1000,5000,.4)*.7),(0,F(P(O(80,74,.4),(1.,1.8)),.1)*.2)),sh=lambda:lt(S['R_jet'](),.4),hl=lambda:mixs((0,P(body(),1.2)*.8),(0,F(P(O(80,86,.4),(1.6,.7)),.11)*.35)),hh=s('R_hit'),gd=lambda:mixs((0,F(P(O(14,88,1.),1.4),.3)*.5),(0,F(P(O(80,81,.4),(1.3,.8)),.14)*.35)),st=lambda:lt(S['R_spring'](),.3),t1=s('R_spring'),t2=s('R_jet'),su=lambda:mixs((0,S['R_jet']()),(.4,S['R_beam']()))),
'tamer':dict(sw=lambda:mixs((0,air(.15,400,2600,.45)),(.02,P(O(115,72),1.6)*.15)),sh=lambda:mixs((0,air(.24,250,1900,.5)),(.03,beast(48,.2,3)*.2)),hl=lambda:mixs((0,body()*.8),(0,P(O(116,66),1.4)*.5)),hh=lambda:mixs((0,body()),(0,P(O(47,43,2.),1.)*.6),(0,P(O(116,50),1.)*.6)),gd=lambda:mixs((0,P(O(115,55),1.)),(0,P(O(116,62),1.2)*.4)),st=lambda:P(O(116,66),1.5)*.5,t1=lambda:lt(S['U_flute2'](),.55),t2=lambda:lt(S['U_stomp'](),.7),su=lambda:mixs((0,S['U_roar']()),(.35,S['U_trumpet']()),(.8,S['U_stomp']()))),
'miles':dict(sw=lambda:air(.11,2500,8000,.3),sh=lambda:lt(S['V_dash'](),.3),hl=lambda:mixs((0,P(body(),1.35)*.8),(0,air(.07,2500,11000,.2)*.8)),hh=lambda:mixs((0,S['V_kick']()),(0,crack(.8))),gd=lambda:mixs((0,P(O(116,68),1.6)*.8),(0,crack(.5))),st=lambda:lt(S['V_land'](),.3)*.7,t1=s('V_dash'),t2=lambda:lt(S['V_charge'](),.45),su=lambda:mixs((0,S['V_charge']()),(.42,S['V_dash']()),(.6,S['V_boom']()))),
}
# light and heavy hits and swings with little of the shared body thump, so nobody sounds like anybody else
C['ninja'].update(hl=lambda:mixs((0,air(.09,3500,13000,.12)*1.4),(.0,lt(clang(1.9),.12)*.45),(0,body()*.2)),hh=lambda:mixs((0,air(.2,2200,12000,.12)*1.3),(.01,lt(clang(1.6),.5)*.7),(0,body()*.35)))
C['brawler'].update(hl=lambda:mixs((0,P(body(),.9)),(0,P(O(117,41),1.)*.5)),hh=lambda:mixs((0,P(body(),.8)),(0,boom()),(0,P(O(47,36,2.),1.)*.6)))
C['staff'].update(sw=lambda:mixs((0,air(.17,900,2600,.6)*.8),(.04,F(P(O(75,72,.4),1.),.08)*.25)))
C['gunman'].update(hl=lambda:mixs((0,crack(1.2)),(0,nz(.07,900,6000,4)*.8),(.01,F(P(D(37,16),1.6),.07)*.6),(0,body()*.25)),hh=lambda:mixs((0,nz(.22,300,8000,4)*1.),(0,crack(1.3)),(.03,S['J_ping']()*1.2),(0,body()*.4)))
C['salary'].update(sw=lambda:mixs((0,nz(.12,3000,9000,3)*.5),(0,air(.12,1500,5200,.3)*.6)),hl=lambda:mixs((0,F(P(D(39,40),.85),.14)*1.2),(.02,nz(.09,3500,11000,3)*.35)),hh=lambda:mixs((0,P(O(115,43),.62)),(0,F(P(D(38,40),.7),.2)),(.05,nz(.3,3000,10000,2.4)*.6),(0,body()*.35)))
C['devil'].update(hl=lambda:mixs((0,lt(fire(.32),.32)*1.),(0,beast(45,.18,4)*.6),(0,body()*.35)),hh=lambda:mixs((0,lt(fire(.65),.65)*1.1),(0,beast(36,.5,5)*.7),(0,boom()*.6)))
C['kagu'].update(hl=lambda:mixs((0,air(.12,1500,6000,.15)),(.01,lt(fire(.3),.3)*.8),(0,body()*.3)),hh=lambda:mixs((0,air(.2,1100,7000,.15)),(.0,lt(fire(.6),.6)*.9),(.01,lt(clang(.85),.6)*.6),(0,body()*.4)))
C['mirai'].update(hl=lambda:mixs((0,F(P(O(80,88,.4),(1.8,.6)),.12)*.6),(0,F(O(14,96,.8),.2)*.3),(0,body()*.3)),hh=lambda:mixs((0,F(P(O(80,76,.5),(2.,.4)),.3)*.6),(0,lt(S['R_jet'](),.35)*.6),(0,F(O(14,91,1.),.5)*.3),(0,body()*.4)))
C['tamer'].update(sw=lambda:mixs((0,air(.15,250,1100,.5)),(.0,P(O(116,74),1.8)*.35)),hl=lambda:mixs((0,P(O(116,67),1.4)),(.03,P(O(116,71),1.5)*.4),(0,body()*.25)),hh=lambda:mixs((0,P(O(116,55),1.)),(.07,P(O(116,60),1.)*.6),(0,P(O(47,45,2.),1.)*.6),(0,body()*.4)))
C['miles'].update(hl=lambda:mixs((0,P(body(),1.7)*.6),(0,air(.06,4000,13000,.2)*1.1)))
C['tamer'].update(eagle=lambda:lt(S['U_eagle'](),.6),tiger=lambda:lt(S['U_roar'](),.75),mammoth=lambda:lt(S['U_trumpet'](),.9))   # his three friends' voices
SST=R.bit_generator.state
for _ in range(3):
    for k in C:
        for n in C[k]:C[k][n]()
load();R.bit_generator.state=SST
LEV=dict(sw=.17,sh=.3,hl=.9,hh=1.6,gd=.7,st=.13,t1=.48,t2=.62,su=1.4,eagle=.5,tiger=.6,mammoth=.6)
CAP=dict(sw=.26,sh=.45,hl=.36,hh=.7,gd=.45,st=.24,t1=.7,t2=.8,su=1.9)
def make(x,ro): # one clip: a little room of its own, evened out, faded
    x=np.nan_to_num(x);x=x-x.mean()
    if ro in('hl','hh','gd'):i=int(np.argmax(np.abs(x)>.4*np.abs(x[:int(.3*SR)]).max()));x=x[max(0,i-int(.004*SR)):]    # a blow is heard the moment it lands
    d=min(len(x)/SR,CAP.get(ro,.85));x=x[:int(d*SR)]
    ir=hall_(.45 if ro!='su' else .9);w=fftc(np.pad(x,(0,int(.12*SR))),ir)
    x=np.pad(x,(0,int(.12*SR)))+w*.2;pk=np.sqrt(max((run_(x**2)).max(),1e-12));x=np.tanh(x*(.3/pk)*1.6)/1.6*1.5
    e=np.nonzero(np.abs(x)>.004)[0];x=x[max(0,e[0]-20):e[-1]+1];f=min(len(x)//2,int(.14*SR));x[-f:]*=np.linspace(1,0,f);x[:30]*=np.linspace(0,1,30)
    q=np.sqrt(max(run_(x**2).max(),1e-12));x=x*(.2/q);m=np.abs(x).max();return x if m<.95 else np.tanh(x*(1.4/m))/np.tanh(1.4)*.95
def hall_(d):r=np.random.default_rng(4);n=int(d*SR);return bp(r.normal(0,1,n),200,6000)*np.exp(-6.9*np.arange(n)/n)/np.sqrt(n)*3
def fftc(a,b):m=1<<int(np.ceil(np.log2(len(a)+len(b))));return np.fft.irfft(np.fft.rfft(a,m)*np.fft.rfft(b,m),m)[:len(a)]
def run_(e):k=int(.05*SR);c=np.cumsum(np.concatenate(([0.],np.pad(e,(0,k)))));return (c[k:]-c[:-k])/k
buf=[np.zeros(int(.1*SR)),np.ones(8)*.9,np.zeros(int(.3*SR)-8)];pos=.4;J={}                # a click at 0.1 s: the game finds it to know how far the decoder shifted the track
for k in C:
    for n in C[k]:
        x=make(C[k][n](),n);J[k+'_'+n]=[round(pos,4),round(len(x)/SR,3),LEV[n]];gap=int(.05*SR);x=np.concatenate((x,np.zeros(gap)));buf.append(x);pos+=len(x)/SR
y=np.concatenate(buf);y/=max(1,np.abs(y).max()/.97)
w=wave.open('fight.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes());w.close()
json.dump(J,open('fight.json','w'),separators=(',',':'));print(len(J),'clips',round(len(y)/SR,1),'s, nan',np.isnan(y).any(),'longest',sorted(((v[1],k) for k,v in J.items()),reverse=True)[:4])
