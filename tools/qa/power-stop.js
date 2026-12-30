// Can a powered-up fighter be stopped? One fighter per process: put window.SK='brawler'; in front (window.OFF=1: without the power-up). node tools/qa/run.js ROOT FILE
// The foe strikes at every moment of every ground attack: for the start-up, the active frames and the recovery it counts how often the blow stopped him and how often he shrugged it off.
const K=window.SK,F=window.FOE||(K==='kourai'?'kanade':'kourai');trainingUpkeep=()=>{};
const idle={h:0,down:false,up:false,btn:null,sup:false,ff:false,bb:false,charge:false},B={U:'lp',I:'hp',J:'lk',K:'hk'},inp=c=>c==='T'?{...idle,btn:'lp',grab:true}:({...idle,btn:B[c.slice(-1)],down:/^d/.test(c),ff:/^ff/.test(c),bb:/^bb/.test(c)});
const CM=window.CM||['U','I','J','K','dU','dI','dJ','dK','ffU','ffI','ffJ','ffK','bbU','bbI','bbJ','bbK'],AN=window.AN||['U','I','dI','dJ','bbK','T'];// (light, heavy, uppercut, low, armor break of Leo, throw)
const out={};
for(const c of CM){for(const n of AN){const S={su:[0,0],ac:[0,0],re:[0,0],dmg:0,n:0};let lab=null;
 for(let off=-10;off<=46;off+=4){game.p1Char=K;game.p2Char=F;startMatch(true,false,false);const[a,o]=fighters;for(let i=0;i<60;i++)fightTick();
  a.x=430;o.x=530;a.facing=1;o.facing=-1;a.hp=o.hp=1000;a.meter=o.meter=0;if(!window.OFF){if(K==='alchemist')armourUp(a);else specPowerOn(a);}
  const p=14;let t=0,ph=null,m=null;a.ctrl={read:()=>t===p?inp(c):idle};o.ctrl={read:()=>t===p+off?inp(n):{...idle,h:off>8?1:0}};// (he guards until it is his turn)
  let hp=1000;for(t=0;t<p+90;t++){const mv=a.state==='attack'&&a.move,mf=a.mf;if(mv&&!m){m=mv;lab=mv.label||mv.id;}const was=mv&&mv===m?(a.pre>0||mf<m.startup?'su':mf<=m.startup+(m.active||0)?'ac':'re'):null;fightTick();
   if(a.hp<hp){if(was){const st=['hitstun','knock','down','stunned','caught','slashed','gbreak'].includes(a.state)||(n==='T'&&a.state!=='attack');S[was][st?0:1]++;S.dmg+=hp-a.hp;S.n++;}break;}
   if(o.state==='attack'&&o.lastResult==='armor'){if(was)S[was][1]++;break;}
   if(t>p+off+2&&o.state!=='attack'&&t>p+off+40)break;}}
 (out[c]=out[c]||{l:lab})[n]=[S.su,S.ac,S.re].map(x=>x.join(':')).join(' ')+(S.n?' d'+Math.round(S.dmg/S.n):'');}}
return Object.entries(out).map(([c,r])=>c+' '+JSON.stringify(r));
