const idle={h:0,down:false,up:false,btn:null,sup:false,ff:false,bb:false,charge:false};
const KEYS=window.__KEYS||['ninja','brawler','staff','psychic','paladin','kappa','gunman','salary','alchemist','kagu','mirai','tamer','miles','kanade','kourai'];
const B=[['U','lp'],['I','hp'],['J','lk'],['K','hk']];
const cmds=[]; for(const [n,b] of B){cmds.push([n,{btn:b}]);cmds.push(['d'+n,{btn:b,down:true}]);cmds.push(['ff'+n,{btn:b,ff:true}]);cmds.push(['bb'+n,{btn:b,bb:true}]);cmds.push(['bf'+n,{btn:b,bf:true}]);}
const free=s=>s==='stand'||s==='crouch'||s==='walk'||s==='guard';
const out=[];
function run(key,inp,mode,dist,spam){
 const opp=key==='brawler'?'ninja':'brawler';
 game.p1Char=key; game.p2Char=opp; startMatch(true,false,false); game.paused=false; const [a,o]=fighters; for(let i=0;i<60;i++)fightTick();
 const mid=480; a.x=mid-dist/2; o.x=mid+dist/2; a.facing=1;o.facing=-1;a.hp=o.hp=99999;o.meter=a.meter=0;
 let n=0, pressT=-1; a.ctrl={read:()=>{n++; if(n===2){pressT=t;return {...idle,...inp};} if(spam&&a.state==='attack')return {...idle,btn:'lp'}; return idle;}};
 const crouchB=mode==='blockLow'; o.ctrl={read:()=>mode.startsWith('block')?{...idle,h:1,down:crouchB}:idle};
 let t=0,hitT=-1,mv0=null,tgt=null,aFree=-1,dFree=-1,serial0=null,newSer=-1,aAtkEnd=-1,hit=false,kind=null;
 for(t=0;t<200;t++){ fightTick(); 
  if(!mv0&&a.state==='attack'&&a.move){mv0={su:a.move.startup,ac:a.move.active,rc:a.move.recovery,id:a.move.id||a.move.label};serial0=a.serial; try{tgt=F171.targetOf(a,a.move)}catch(e){} }
  if(!hit&&(o.state==='blockstun'||o.state==='hitstun'||o.state==='knock')){hit=true;hitT=t;kind=o.state;}
  if(spam&&serial0!=null&&a.serial!==serial0&&newSer<0)newSer=t;
  if(mv0&&aAtkEnd<0&&a.state!=='attack')aAtkEnd=t;
  if(hit){ if(aFree<0&&free(a.state))aFree=t; if(dFree<0&&free(o.state))dFree=t; } }
 return {pressT,hitT,mv0,tgt:tgt&&{su:tgt.su,rec:tgt.rec,blk:tgt.blk,hit:tgt.hit},aFree,dFree,aAtkEnd,newSer,kind};
}
for(const key of KEYS) for(const [nm,inp] of cmds){
 const row={key,nm};
 const w=run(key,inp,'whiff',900,false); row.W=w.mv0?{tot:w.mv0.su+w.mv0.ac+w.mv0.rc,run:w.aAtkEnd-w.pressT,id:w.mv0.id}:null;
 if(!w.mv0){continue;}
 const sp=run(key,inp,'whiff',900,true); row.S=sp.newSer>0?{newSer:sp.newSer-sp.pressT,end:sp.aAtkEnd-sp.pressT}:null;
 for(const mode of ['block','blockLow','hit']){ for(const dist of [70,130,200,300]){ const r=run(key,inp,mode,dist,false); const ok=mode==='hit'?(r.hit!==undefined&&r.hitT>=0&&r.kind!=='blockstun'):(r.hitT>=0&&r.kind==='blockstun'); if(ok){row[mode]={d:dist,su:r.hitT-r.pressT,adv:r.dFree-r.aFree,tgt:r.tgt};break;} } }
 out.push(row);
}
return out;
