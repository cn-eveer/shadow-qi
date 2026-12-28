# Kanade's music (js/kanade-music.js): one short phrase for every attack on the instrument that strikes, a solo or a whole-band piece for every super, and the ten seconds of his LIVE Concert.
# Everything is in A minor at 120 bpm (one beat = 30 frames = one beat of the Concert's field). Original tune.
# Run it anywhere: `python3 tools/opening/band.py OUTDIR` writes band.wav and band.json; then
# `ffmpeg -i band.wav -ac 1 -c:a libmp3lame -b:a 80k assets/kanade.mp3`, and band.json goes into KM_MAP of js/kanade-music.js (the two always change together).
# Needs numpy, fluidsynth and fluid-soundfont-gm.
import json,numpy as np,wave,struct,subprocess,os,sys
OUT=sys.argv[1] if len(sys.argv)>1 else '.';SR=44100;S16=.125;SF='/usr/share/sounds/sf2/FluidR3_GM.sf2'
PG={'lead':(0,30),'rhy':(1,29),'bass':(2,34),'piano':(3,0),'vox':(4,53),'lead2':(5,29),'bell':(6,11),'harp':(7,46)}
def vl(n):
    o=[n&127];n>>=7
    while n:o.insert(0,(n&127)|128);n>>=7
    return bytes(o)
def render(notes,dur): # notes: (part, seconds, key, seconds long, velocity[, bend from in semitones])
    ev=[]
    for p,(c,g) in PG.items():ev+=[(0,0,bytes([0xC0|c,g])),(0,1,bytes([0xB0|c,91,0])),(0,1,bytes([0xB0|c,93,0]))]
    ev.append((0,0,bytes([0xC9,16])))
    for n in notes:
        p,t,k,l,v=n[:5];c=9 if p=='dr' else PG[p][0]
        if len(n)>5:
            for i in range(9):b=int(8192+4096*n[5]*(1-i/8));b=max(0,min(16383,b));ev.append((t+i*.012,1,bytes([0xE0|c,b&127,b>>7])))
        ev+=[(t,3,bytes([0x90|c,k,v])),(t+max(.03,l-.008),2,bytes([0x80|c,k,0]))]
    ev.sort(key=lambda e:(round(e[0]*1000),e[1]));d=b'\x00\xff\x51\x03\x0f\x42\x40';t=0
    for s,_,b in ev:ms=round(s*1000);d+=vl(ms-t)+b;t=ms
    d+=vl(max(0,int(dur*1000)-t))+b'\xff\x2f\x00';m,w=OUT+'/_b.mid',OUT+'/_b.wav'
    open(m,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,1000)+b'MTrk'+struct.pack('>I',len(d))+d)
    subprocess.run(['fluidsynth','-ni','-q','-R','0','-C','0','-g','.45','-r',str(SR),'-T','wav','-O','s16','-F',w,SF,m],check=True,capture_output=True)
    q=wave.open(w);x=np.frombuffer(q.readframes(q.getnframes()),'<i2').reshape(-1,2).mean(1)/32768.;n=int(dur*SR);x=np.pad(x[:n],(0,max(0,n-len(x))));os.remove(m);os.remove(w);return x
K,SN,HH,OH,CR,CR2,T1,T2,T3,T4,CH=36,38,42,46,49,57,50,47,45,41,52
def seq(p,s,v=112,o=0): # 'start:key(+key):len' in sixteenths, ~n = bent up from n semitones below
    r=[]
    for w in s.split():
        a,k,l=w.split(':');b=None
        if '~' in l:l,b=l.split('~')
        for q in k.split('+'):r.append((p,float(a)*S16,int(q)+o,float(l)*S16,v)+((-float(b),) if b else ()))
    return r
def dr(s,v=112): # 'start:drum(+drum)'
    N=dict(k=K,s=SN,h=HH,o=OH,c=CR,C=CR2,a=T1,b=T2,d=T3,e=T4,x=CH);r=[]
    for w in s.split():
        a,k=w.split(':')
        for q in k:r.append(('dr',float(a)*S16,N[q],.2,v))
    return r
C={} # name -> (notes, seconds)
# ---- guitar: riffs. The strings go on where the first blow stopped
C['knU']=(seq('lead','0:69:2 2:72:1 3:74:1 4:76:4~1')+seq('rhy','0:45+52:2 4:45+52:4',90)+dr('0:k 4:s'),1.1)
C['knU2']=(seq('lead','0:79:2 2:76:1 3:74:1 4:72:2 6:74:3~1')+seq('rhy','0:48+55:3 4:43+50:4',90)+dr('0:k 4:s 6:k'),1.2)
C['knI']=(seq('rhy','0:45+52+57+60+64:5 6:43+50+55+59:2 8:45+52+57+60+64:6',118)+seq('bass','0:45:5 6:43:2 8:45:6',100)+dr('0:kc 4:s 6:k 8:k'),1.7)
C['knWave']=(seq('lead','0:81:3~2 3:79:1 4:76:2 6:79:2 8:81:6~1',118)+seq('rhy','0:45+52:4 4:41+48:4 8:45+52:6',96)+dr('0:kc 2:h 4:s 6:h 8:k'),1.7)
C['knSmash']=(seq('rhy','0:33+45+52+57:2 2:33+45:1 3:36+48:1 4:38+50+57:2 6:40+52+59:2 8:33+45+52+57:6',124)+dr('0:kC 2:k 4:sk 6:s 7:s 8:kC'),1.8)
C['knaU']=(seq('lead','0:76:1 1:79:1 2:81:3~1')+seq('rhy','0:45+52:4',84)+dr('0:k'),.8)
C['knaI']=(seq('rhy','0:41+48+53+57+60:3 4:43+50+55+59+62:5',116)+dr('0:kc 4:s'),1.2)
C['knaK']=(seq('rhy','0:33+45+52:2 2:36+48:2 4:33+45+52:5',120)+dr('0:kc 2:s 4:k'),1.15)
# ---- bass: funk lines
C['knJ']=(seq('bass','0:33:2 2:45:1 3:43:1 4:45:2 6:40:2',122)+dr('0:k 2:h 4:s 6:h',92),1.1)
C['knJ2']=(seq('bass','0:36:2 2:48:1 3:45:1 4:48:1 5:50:1 6:52:3',122)+dr('0:k 2:h 4:s 6:k',92),1.2)
C['knJ3']=(seq('bass','0:45:1 1:43:1 2:40:1 3:38:1 4:36:2 6:33:5',124)+dr('0:k 4:s 6:kc',96),1.4)
C['kndU']=(seq('bass','0:45:1 1:57:1 3:55:1 4:57:2',124)+dr('0:k 4:s',88),.8)
C['kndJ']=(seq('bass','0:33:2 2:36:2 4:38:2 6:40:2',120)+dr('0:k 2:h 4:s 6:h',88),1.15)
C['kndK']=(seq('bass','0:29:7 0:41:7 8:33:4',127)+dr('0:kxe 4:e 8:k'),1.5)
C['knSlide']=(seq('bass','0:45:1 1:45:1 2:48:1 3:45:1 4:50:1 5:51:1 6:52:2 8:45:4',122)+dr('0:k 2:h 4:s 6:h 7:k 8:kc',96),1.5)
C['knaJ']=(seq('bass','0:45:1 1:40:1 2:33:5',124)+dr('0:k 2:kc',94),.9)
C['knStage']=(seq('bass','0:52:1 1:48:1 2:45:1 3:40:1 4:33:8 4:45:8',126)+dr('0:e 1:e 2:d 3:d 4:kcC'),1.7)
# ---- drums: fills that end on a crash
C['knK']=(dr('0:kc 1:s 2:s 3:k 4:sc',122)+seq('rhy','0:45+52:2 4:45+52:3',70),1.1)
C['knUK']=(dr('0:kc 2:s 3:s 4:a 5:b 6:kC',122)+seq('rhy','0:41+48:4 6:45+52:4',72),1.35)
C['knJK']=(dr('0:kc 1:a 2:a 3:b 4:d 5:e 6:kC',122)+seq('bass','6:33:4',100),1.35)
C['knIK']=(dr('0:kc 2:k 3:k 4:sC 6:s 7:s 8:kcC',122)+seq('rhy','0:43+50:4 8:45+52+57:4',84),1.6)
C['knKK']=(dr('0:kC 1:k 2:s 3:k 4:kc 5:s 6:s 7:s 8:kcC',122),1.55)
C['kndI']=(dr('0:c 1:s 2:b 3:a 4:kC',122)+seq('rhy','4:45+52+57:4',78),1.1)
C['knRoll']=(dr('0:ke 1:e 2:d 3:d 3.4:kb 4:b 5:a 6:a 6.6:kcC',124)+seq('bass','0:33:3 3.4:36:3 6.6:45:4',104),1.5)
C['knTom']=(dr('0:ka 1:a 2:kb 3:d 4:kc',122),1.)
# ---- piano
C['knLid']=(seq('piano','0:33+45+57+60+64+69:6 6:52+64:1 7:55+67:1 8:57+69+72+76:6',122)+dr('0:kx 8:c',84),1.8)
C['knDrop']=(seq('piano','0:88:1 1:84:1 2:81:1 3:76:1 4:72:1 5:69:1 6:64:1 7:60:1 8:33+45+57+60+64:7',118)+dr('8:kx',90),2.)
C['knRain']=(seq('piano','0:81+84:1 1:79:1 2:76+81:1 3:74:1 4:72+76:1 5:69:1 6:67+72:1 7:64:1 8:57+69:4',116)+dr('0:k 4:s 8:k',76),1.6)
# ---- voice and the rest
C['knSing']=(seq('vox','0:76:4 4:72:4 8:69:3 11:71:1 12:69:8',118)+seq('harp','0:45:4 2:57:4 4:60:4 6:64:4 8:41:4 10:57:4 12:45:8 14:60:6 15:64:6',88),3.)
C['knRest']=(seq('bell','0:88:2 2:84:2 4:81:6',104)+seq('harp','0:57:4 4:45:6',84),1.5)
C['kGd']=(seq('rhy','0:33+45:1 1:33+45:1 2:33+45:1 3:33+45:1 4:36+48:2 6:38+50:2 8:33+45+52:4',118)+dr('0:k 2:k 4:sk 6:k 8:kc'),1.5)
C['grab']=(dr('0:s 1:s 2:s 3:s 4:s 5:s 6:s 7:s',92)+dr('8:kcC')+seq('rhy','0:45+52:7 8:41+48+53:3 12:45+52+57+64:8',104)+seq('lead','8:77:3 12:81:7~1',104),2.9)
# ---- supers: written on the frames their hits really land (60 a second, the freeze of every hit counted), so the solo IS the attack
def hits(fr,lead,parts,end,rhy=(45,41,48,43)):
    r=dr('0:s 1:s 2:s 3:s 4:a 5:b 6:d 7:e',104)+seq('lead','0:57:7.6~5',96) # one second of build-up under the cut-in
    for i,(f,k) in enumerate(zip(fr,lead)):
        t=f/60;last=i==len(fr)-1;L=(end if last else fr[i+1]/60)-t;parts(r,i,t,L,k,last)
        if not last:r.append(('dr',t+L/2,HH,.1,96))
    return r
B=[45,45,41,41,48,48,43,43,40,45]
def solo(r,i,t,L,k,last):
    r.append(('lead',t,k,L*.98,122)+((-1.,) if i%3==2 or last else ()));b=B[i%len(B)] if not last else 45
    if L>.28 and not last:r.append(('lead',t+L*.5,k-(3 if k%12 in(0,7) else 2),L*.45,104))
    r+= [('rhy',t,b,L*.95,100),('rhy',t,b+7,L*.95,100),('bass',t,b-12,L*.95,108),('dr',t,K,.2,118),('dr',t+(0 if i%2 else L/2),SN,.2,108)]
    if last:r+=[('rhy',t,57,L,110),('rhy',t,64,L,110),('dr',t,CR,.5,122),('dr',t,CR2,.5,118)]
C['knLv2']=(hits([60,80,100,118,134,150,166,182,208,236],[69,72,76,74,79,81,79,84,83,88],solo,5.4),5.4)
C['knLv2Air']=(hits([57,77,97,115,133,151,171,197],[76,79,81,84,83,79,86,93],solo,4.8),4.8)
def band(sp):
    def f(r,i,t,L,k,last):
        w=sp[i];b=B[(i//2*2)%8] if not last else 45;hf=t+L/2
        if w=='d':r+=[('dr',t,K,.2,122),('dr',t,CR if i%2==0 else SN,.3,120)]+[('dr',t+L*q,x,.2,110) for q,x in((.25,T1),(.5,T2),(.75,T4))]
        if w=='b':r+=[('bass',t+L*j/4,q,L/4.4,124) for j,q in enumerate((b-12,b,b-2,b))]+[('dr',t,K,.2,112),('dr',hf,SN,.2,96)]
        if w=='p':r+=[('piano',t,q,L*1.1,120) for q in(b-12,b,b+12,b+15 if b in(45,40) else b+16,b+19)]+[('piano',hf,b+24,L*.6,104),('piano',t+L*.75,b+31,L*.4,104),('dr',t,K,.2,100)]
        if w=='v':r+=[('vox',t,k,L*.98,122),('vox',t,k-5,L*.98,104),('harp',t,57,L,90),('harp',hf,64,L/2,90),('dr',t,CR,.4,92)]
        if last:
            r+=[('lead',t,k,L,122,-2.),('lead2',t,k-12,L,100),('vox',t,76,L,112),('vox',t,69,L,112),('bass',t,33,L,122),('dr',t,K,.3,124),('dr',t,CR,.6,124),('dr',t,CR2,.6,120)]
            r+=[('rhy',t,q,L,114) for q in(45,52,57,64)]+[('piano',t,q,L,112) for q in(33,57,60,64,69)]
    return f
C['knLv3']=(hits([62,86,104,122,148,168,188,220,240,260,290,342],[0]*10+[76,81],band('ddddbbbpppva'),7.4),7.4)
C['knLv3Air']=(hits([59,79,99,121,141,161,183,203,225,261],[0]*8+[76,81],band('ddbbppddva'),6.2),6.2)
# ---- the LIVE Concert: his song, five bars, ten seconds, the whole band
def bar(i,t,ch,b,fill=0,last=0):
    o=i*16;r=seq('rhy',' '.join(f'{o+q}:{b}+{b+7}:{l}' for q,l in((0,2),(3,1),(4,2),(6,2),(8,2),(11,1),(12,2),(14,2))) if not last else f'{o}:{b}+{b+7}+{b+12}:6 {o+6}:{b-2}+{b+5}:2 {o+8}:{b}+{b+7}+{b+12}:8',94)
    r+=seq('bass',' '.join(f'{o+q}:{b-12+(12 if q in(6,14) else 0)}:2' for q in range(0,16 if not last else 8,2))+(f' {o+8}:{b-12}:8' if last else ''),112)
    r+=seq('piano',f'{o}:{ch}:6 {o+8}:{ch}:6',84)+seq('vox',f'{o}:{ch}:15',62)
    r+=dr(' '.join(f'{o+q}:{x}' for q,x in((0,'kc' if i in(0,4) else 'k'),(4,'s'),(6,'k'),(8,'k'),(12,'s')) if not(last and q>8)),116)+dr(' '.join(f'{o+q}:h' for q in range(0,8 if last else 16,2)),80)
    if fill:r+=dr(' '.join(f'{o+q}:{x}' for q,x in((12,'a'),(13,'a'),(14,'b'),(15,'e'))),112)
    if last:r+=dr(f'{o+8}:kcC',122)
    return r
song=bar(0,0,'57+60+64',45)+bar(1,0,'53+57+60',41)+bar(2,0,'55+60+64',48)+bar(3,0,'55+59+62',43,1)+bar(4,0,'57+60+64',45,0,1)
song+=seq('lead','0:69:3 3:72:3 6:74:2 8:76:4~1 12:74:2 14:72:2 16:69:3 19:72:3 22:77:2 24:76:6~1 30:72:2 32:79:3 35:76:3 38:74:2 40:72:4 44:74:2 46:76:2 48:74:6~1 54:71:2 56:67:4 60:71:2 62:74:2 64:76:3 67:79:3 70:83:2 72:81:8~2',112)
C['live']=(song,10.2)
def bp(x,lo,hi):
    n=len(x);m=1<<int(np.ceil(np.log2(n*1.05+2048)));X=np.fft.rfft(x,m);f=np.fft.rfftfreq(m,1/SR)+1e-6;return np.fft.irfft(X/(1+(lo/f)**4)**.5/(1+(f/hi)**4)**.5,m)[:n]
g=np.random.default_rng(3);h=lambda d:(lambda n:bp(g.normal(0,1,n),200,6500)*np.exp(-6.9*np.arange(n)/n)/np.sqrt(n)*3)(int(d*SR));IR=h(.9)
def fft(a,b):m=1<<int(np.ceil(np.log2(len(a)+len(b))));return np.fft.irfft(np.fft.rfft(a,m)*np.fft.rfft(b,m),m)[:len(a)]
def rms(x):k=int(.2*SR);c=np.cumsum(np.concatenate(([0.],np.pad(x**2,(0,k)))));return np.sqrt(((c[k:]-c[:-k])/k).max())
def fin(x):
    x=bp(x,45,15000);x=x+fft(x,IR)*.16;x*=.19/rms(x);x=np.tanh(x*1.5)/1.5;n=len(x);f=min(n//3,int(.35*SR));x[-f:]*=np.linspace(1,0,f)**1.5;x[:40]*=np.linspace(0,1,40);x*=.17/rms(x);p=np.abs(x).max();return x if p<.93 else np.tanh(x*(1.3/p))/np.tanh(1.3)*.93
buf=[np.zeros(int(.1*SR)),np.ones(8)*.9,np.zeros(int(.3*SR)-8)];pos=.4;J={}   # a click at 0.1 s, like fight.mp3
for k,(n,d) in C.items():x=np.concatenate((fin(render(n,d)),np.zeros(int(.05*SR))));J[k]=[round(pos,4),round(len(x)/SR-.05,3)];buf.append(x);pos+=len(x)/SR
y=np.concatenate(buf);w=wave.open(OUT+'/band.wav','wb');w.setnchannels(1);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(y,-1,1)*32000).astype('<i2').tobytes());w.close()
json.dump(J,open(OUT+'/band.json','w'),separators=(',',':'));print(len(J),'clips',round(len(y)/SR,1),'s peak',round(float(np.abs(y[int(.4*SR):]).max()),3),'nan',np.isnan(y).any())
