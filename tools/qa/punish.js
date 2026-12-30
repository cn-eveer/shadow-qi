// (for tools/qa/punish.sh; one fighter: put window.SK = "ninja" in front, Tanaka's forms are "salary:angel" and "salary:devil")
// every special incl. ↓ + I : distance, dash, armor, start-up, recovery, hit, counter, guard, and what really punishes it
const [K,FORM]=window.SK.split(':');trainingUpkeep=()=>{};
const idle={h:0,down:false,up:false,btn:null,sup:false,ff:false,bb:false,charge:false},B={U:'lp',I:'hp',J:'lk',K:'hk'},inp=c=>({...idle,btn:B[c.slice(-1)],down:/^d/.test(c),ff:/^ff/.test(c),bb:/^bb/.test(c)});
const free=s=>['stand','crouch','walk','guard'].includes(s),CM=window.CM||['dI','ffU','ffI','ffJ','ffK','bbU','bbI','bbJ','bbK'];
function run(cmd,gap,mode,foe,extra){game.p1Char=K;game.p2Char=foe;startMatch(true,false,false);const[a,o]=fighters;for(let i=0;i<60;i++)fightTick();game.dummyMode='stand';a.x=480-gap/2;o.x=480+gap/2;a.facing=1;o.facing=-1;a.meter=o.meter=0;if(FORM)setDummyForm(a,FORM);a.hp=o.hp=1000;
 let t=0,press=2,r={hit:-1,kind:null,aF:-1,dF:-1,label:null,arm:[],x0:a.x,dmg:0,proj:false,lab:null},pun=null,done=false;
 a.ctrl={read:()=>t===press?inp(cmd):idle};
 o.ctrl={read:()=>{if(extra&&extra.at===t)return inp(extra.c);if(extra&&extra.pun&&r.dF>=0&&!pun&&t>r.dF+(extra.del||0)){pun=t;return inp(extra.pun);}if(pun)return idle;return mode==='g'?{...idle,h:1}:mode==='gl'?{...idle,h:1,down:true}:idle;}};
 let m=null,hp=o.hp,ahp=a.hp,mx=0;
 for(t=0;t<260;t++){fightTick();
  if(!m&&a.state==='attack'&&a.move){m=a.move;r.label=m.label||m.id;r.parry=!!m.parry;r.grab=!!(m.grab||m.kGrab);}
  if(m&&a.move===m){r.plan=[(a.move.startup),(a.move.active),(a.move.recovery)];try{if(hasArmor(a))r.arm.push(t-press)}catch(e){}if(a.move.label!==r.label&&a.move.label)r.lab=a.move.label;}
  if(r.hit<0&&['blockstun','hitstun','knock','stunned','down'].includes(o.state)&&!(extra&&extra.pun&&pun)){r.hit=t-press;r.kind=o.state;r.trav=Math.round(Math.abs(a.x-r.x0));r.gapHit=Math.round(Math.abs(o.x-a.x));r.proj=projs.length>0;}
  if(r.hit>=0){if(o.juggle&&o.state==='knock')r.jug=true;if(o.mBounced||/bounce/i.test(o.state))r.bou=true;if(r.kind==='hitstun'&&o.state==='knock')r.kn=true;if(r.kind==='knock')r.kn=true;mx=Math.max(mx,o.y);
   if(r.aF<0&&free(a.state)&&a.y<=0)r.aF=t;if(r.dF<0&&free(o.state)&&o.y<=0){r.dF=t;r.gapFree=Math.round(Math.abs(o.x-a.x));}}
  if(!r.end&&m&&free(a.state)&&a.y<=0)r.end=t-press;
  if(pun&&!r.pun){if(['hitstun','knock','stunned','slashed'].includes(a.state)){r.pun=r.aF<0;break;}if(r.aF>=0){r.pun=false;break;}}
  if(!(extra&&extra.pun)&&r.end&&(r.hit<0||(r.aF>=0&&r.dF>=0))&&t>r.end+2)break;}
 r.y=Math.round(mx);r.dmg=Math.round(1000-o.hp);return r;}
const out=[],F=K==='brawler'?'ninja':'brawler';
for(const c of CM){const w=run(c,860,'x',F);if(!w.label)continue;const row={k:window.SK,c,label:w.label,parry:w.parry,grab:w.grab,whiff:w.end,plan:w.plan,arm:w.arm.length?[w.arm[0],w.arm[w.arm.length-1]]:null};
 let near=null,far=null,h=null,fr=null;for(let g=60;g<=620;g+=40){const r=run(c,g,'x',F);if(r.hit>=0){if(near==null)near=g;far=g;fr=r;if(!h&&g>=100)h=[g,r];}}if(!h&&near!=null)h=[near,run(c,near,'x',F)];
 row.near=near;row.far=far;if(fr){row.farTrav=fr.trav;row.farHit=fr.hit;}
 if(h){const[g,r]=h;row.g=g;row.su=r.hit;row.trav=r.trav;row.dmg=r.dmg;row.proj=r.proj;row.hitRec=r.end-r.hit;row.on=r.jug?(r.bou?'bounce':'launch'):r.kn?'kd':r.dF-r.aF;row.y=r.y;if(r.jug||r.kn)row.kdAdv=r.dF-r.aF;
  const q=run(c,g,'x',F,{at:2+r.hit-4,c:'I'});row.ctr=q.hit<0?null:q.jug?(q.bou?'bounce':'launch'):q.kn?'kd':q.dF-q.aF;
  for(const d of [g,g+60,Math.max(far-20,g)]){for(const md of ['g','gl']){const z=run(c,d,md,F);if(z.kind==='blockstun'){(row.guard=row.guard||[]).push([d,md,z.dF-z.aF,z.gapFree,z.dmg]);const ps=[];for(const p of ['U','I','dI','ffU','ffK'])for(const del of z.dF-z.aF<-30?[0,8,16,24,32]:[0])if(run(c,d,md,F,{pun:p,del}).pun){ps.push(p+(del?'@'+del:''));break;}row.guard[row.guard.length-1].push(ps.join(' '));break;}}}}
 out.push(row);}
return out.map(r=>JSON.stringify(r));
