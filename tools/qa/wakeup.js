// Getting up from a knockdown as a game: every choice of the attacker x every choice of the one who is down, forced, frame-exact (1.8.8). Set window.V = 'now' | 'old' | 'sf6' | 't8' | 'mix', window.A = attacker, window.OV = his overhead (CPU_MV height m), window.CORNER = 0 | 1 before it.
// Result per pair: A = the attacker lands, D = the other one lands, - = nobody; then damage dealt / taken and the frame of the hit (0 = lying down).
trainingUpkeep=()=>{};const I={h:0,down:false,up:false,btn:null,sup:false,ff:false,bb:false,charge:false,tap:0},B={U:'lp',I:'hp',J:'lk',K:'hk'};
const cmd=c=>({...I,btn:B[c.slice(-1)],ff:c.startsWith('ff'),bb:c.startsWith('bb'),down:c[0]==='d'});
const VAR={old:{inv:8,thr:8,after:6,back:{n:24,inv:24,px:132},fwd:{n:24,inv:24,px:132}},now:null,sf6:{inv:0,thr:1,back:{n:18,inv:18,px:90},fwd:null},t8:{inv:0,thr:0,back:{n:32,inv:20,px:120,g:1},fwd:{n:32,inv:20,px:132,g:1}},mix:{inv:0,thr:4,back:{n:30,inv:20,px:110,g:1},fwd:{n:32,inv:16,px:132}}};
const v=VAR[window.V];if(v){WAKE.inv=v.inv;WAKE.thr=v.thr;WAKE.back=v.back;if(v.fwd)WAKE.fwd=v.fwd;if(v.after){const b=setState;setState=function(f,s){const w=f.state;b.apply(this,arguments);if(w==='roll'&&s==='stand')f.invul=v.after;};}
 const b=update;update=function(f,o,inp){if(f.state==='roll'&&rollOf(f).g&&f.st>=rollOf(f).inv){f.state='recover';f.st=0;f.stun=rollOf(f).n-rollOf(f).inv;f.vx=0;f.combo=0;f.otgUsed=false;f.facing=Math.sign(o.x-f.x)||f.facing;}return b.apply(this,arguments);};}
let HIT=null;{const b=applyHit;applyHit=function(x,d,h){const r=b.apply(this,arguments);if(r==='hit'&&!HIT)HIT=d;return r;};}
const ov=window.OV,GAP=80;
const sim=(atk,def,press)=>{game.p1Char=window.A;game.p2Char=window.D||'brawler';startMatch(true,false,false);game.phase='fight';const[a,o]=fighters;for(let i=0;i<60;i++)fightTick();o.x=window.CORNER?900:500;a.x=o.x-GAP;a.facing=1;o.facing=-1;setState(o,'down');o.y=0;o.vx=0;a.meter=o.meter=200;HIT=null;
 let t=0,seen=0,up=-1,ha=a.hp,hd=o.hp,first=null,dA=0,dD=0,did=false,did2=false,rolled=0;const S=()=>o.x-a.x;
 a.ctrl={read:()=>{const tw=Math.sign(S())||1,bk={...I,h:-tw};
  if(atk!=='wait'){if(t===press&&!did){did=true;return atk==='throw'?{...I,btn:'lp',grab:true}:cmd(atk==='chase'?CH:atk==='strike'?'U':atk==='low'?'dJ':ov);}return did&&a.state!=='attack'?bk:I;}
  if(o.state==='roll'||o.state==='recover')rolled++;if(rolled>=18&&!did&&['roll','recover'].includes(o.state)){const g=Math.abs(S());if(g<130){did=true;return cmd('U');}return{...I,h:tw};}
  if(!did&&o.state==='attack'&&!o.move.super&&o.mf>o.move.startup+4&&a.state!=='blockstun'&&Math.abs(S())<150){did=true;return cmd('U');}
  if(!did&&o.state==='jump'){return I;}return bk;}};
 o.ctrl={read:()=>{const tw=Math.sign(-S())||-1;if(def.startsWith('roll')&&o.state==='down'&&o.st===18)return{...I,tap:def==='rollB'?-tw:tw};
  const free=['getup','stand','walk','guard','crouch'].includes(o.state);const g={...I,h:-tw};if(def==='idle')return I;if(up<0&&!did2&&a.state==='attack'&&a.move&&a.mf>a.move.startup+4&&Math.abs(S())<150&&['stand','walk','guard','crouch'].includes(o.state)&&t>58){if(a.mf>a.move.startup+a.move.active||a.lastResult==='block'&&a.move.serial!==0&&a.hitConnected){did2=true;return cmd('U');}}
  if(def==='block'||def.startsWith('roll'))return g;if(def==='crouch')return{...g,down:true};
  if(def==='jump')return{...I,up:true,h:-tw};
  if(def==='jab')return o.state==='getup'||up<0?cmd('U'):g;if(def==='throw')return o.state==='getup'||up<0?{...I,btn:'lp',grab:true}:g;if(def==='super')return o.state==='getup'||up<0?{...I,btn:'hp',sup:true,bb:true}:g;return g;}};
 for(t=0;t<190;t++){fightTick();if(up<0&&o.state==='attack')up=t;if(!first&&HIT)first=[t,HIT===a?'D':'A'];if(first&&t>first[0]+70)break;}
 const x=ha-a.hp,y=hd-o.hp;return [first?first[1]:'-',Math.round(y),Math.round(x),first?first[0]:0];};
// time each attack for the first frame a riser who does nothing can be hit
const CH=Object.entries(CPU_MV[window.A]).filter(([c,m])=>/^(ff|bb)/.test(c)&&m[1]>=300&&!/p/.test(m[4])&&m[2]<=24).sort((a,b)=>a[1][2]-b[1][2]).map(x=>x[0])[0];
const T={ch:CH};if(CH)for(let p=8;p<60;p++){const r=sim('chase','rollB',p);if(r[0]==='A'){T.chase=p;break;}}
for(const k of ['strike','low','throw','over']){let best=null;const fast=k==='over'?18:0;for(let p=30;p<72;p++){const r=sim(k,'idle',p);if(r[0]==='A'&&r[3]>=62){best=p;break;}}T[k]=best;}
const DEF=['block','crouch','jab','throw','jump','super','rollB'].concat(v&&!v.fwd?[]:['rollT']),out={T,m:{}};
for(const k of ['strike','low','over','throw','chase','wait']){out.m[k]={};for(const d of DEF)out.m[k][d]=sim(k,d,T[k]==null?999:T[k]);}
return out;
