// Start-up / active / recovery, frames until free on a miss, guard advantage and armored frames of every ground command. window.SK='ninja'; in front (salary:angel / salary:devil too). node tools/qa/run.js ROOT FILE (ROOT = another checkout to compare)
const [K,FORM]=window.SK.split(':');trainingUpkeep=()=>{};
const idle={h:0,down:false,up:false,btn:null,sup:false,ff:false,bb:false,charge:false},B={U:'lp',I:'hp',J:'lk',K:'hk'},inp=c=>({...idle,btn:B[c.slice(-1)],down:/^d/.test(c),ff:/^ff/.test(c),bb:/^bb/.test(c)});
const free=s=>['stand','crouch','walk','guard'].includes(s),CM=['U','I','J','K','dU','dI','dJ','dK','ffU','ffI','ffJ','ffK','bbU','bbI','bbJ','bbK'],F=K==='brawler'?'ninja':'brawler';
function run(c,gap,g){game.p1Char=K;game.p2Char=F;startMatch(true,false,false);const[a,o]=fighters;for(let i=0;i<60;i++)fightTick();game.dummyMode='stand';a.x=480-gap/2;o.x=480+gap/2;a.facing=1;o.facing=-1;a.meter=o.meter=0;if(FORM)setDummyForm(a,FORM);a.hp=o.hp=1000;
 let t=0,m=null,r={},hit=-1,aF=-1,dF=-1;a.ctrl={read:()=>t===2?inp(c):idle};o.ctrl={read:()=>g?{...idle,h:1,down:g==='gl'}:idle};
 for(t=0;t<220;t++){fightTick();const mv=a.state==='attack'&&a.move;if(mv&&!m){m=mv;r.l=mv.label||mv.id;r.kind=mv.parry?'counter':mv.grab||mv.kGrab?'throw':mv.trap?'trap':'';}
  if(mv&&mv.startup<900)r.p=[mv.startup,mv.active,mv.recovery];if(mv&&t>2&&hasArmor(a))(r.arm=r.arm||[]).push(t-2);
  if(hit<0&&['blockstun','hitstun','knock','stunned','down'].includes(o.state)){hit=t;r.st=o.state;}
  if(m&&aF<0&&free(a.state)&&a.y<=0)aF=t;if(hit>=0&&dF<0&&free(o.state)&&o.y<=0)dF=t;if(aF>=0&&(hit<0||dF>=0))break;}
 r.end=aF-2;r.adv=hit>=0&&r.st==='blockstun'?dF-aF:null;return r;}
return CM.map(c=>{const w=run(c,860);if(!w.l)return null;let g=null;for(const d of [100,170,260,340]){for(const md of ['g','gl']){const r=run(c,d,md);if(r.adv!=null){g=r.adv;break;}}if(g!=null)break;}return JSON.stringify([c,w.l,w.kind,w.p,w.end,g,w.arm?[w.arm[0],w.arm[w.arm.length-1]]:null]);}).filter(Boolean);
