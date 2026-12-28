// Observed attack height of every first blow: node tools/qa/run.js $PWD tools/qa/heights-audit.js  (window.__KEYS limits fighters)
// Result rows: {key,cmd,air,d,r:[stand,crouch,guardStand,guardCrouch],cls}; r letters: H hit, B blocked, M miss.
// cls: high1 (ducked), body (both guards, not ducked), mid (中段: standing guard only), low (crouch guard only), ? other.
const idle={h:0,down:false,up:false,btn:null,sup:false,ff:false,bb:false,charge:false};
const KEYS=window.__KEYS||['ninja','brawler','staff','psychic','paladin','kappa','gunman','salary','alchemist','kagu','mirai','tamer','miles','kanade','kourai'];
const B=[['U','lp'],['I','hp'],['J','lk'],['K','hk']];
const cmds=[];for(const [n,b] of B){cmds.push([n,{btn:b}]);cmds.push(['d'+n,{btn:b,down:true}]);cmds.push(['ff'+n,{btn:b,ff:true}]);cmds.push(['bb'+n,{btn:b,bb:true}]);cmds.push(['bf'+n,{btn:b,bf:true}]);}
const modes=['stand','crouch','guardS','guardC'];
function run(key,inp,mode,dist,air){
 const opp=key==='brawler'?'ninja':'brawler';
 game.p1Char=key;game.p2Char=opp;startMatch(true,false,false);game.paused=false;const [a,o]=fighters;for(let i=0;i<60;i++)fightTick();
 a.x=480-dist/2;o.x=480+dist/2;a.facing=1;o.facing=-1;a.hp=o.hp=99999;a.meter=o.meter=0;
 if(air){a.y=100;a.vy=0;a.state='jump';}
 let n=0;a.ctrl={read:()=>{n++;return n===2?{...idle,...inp}:idle;}};
 o.ctrl={read:()=>mode==='stand'?idle:mode==='crouch'?{...idle,down:true}:mode==='guardS'?{...idle,h:1}:{...idle,h:1,down:true}};
 const hp0=o.hp,g0=o.guard;let blk=false,hit=false,used=false;window.__lab=null;
 for(let t=0;t<70;t++){fightTick();if(a.state==='attack'){used=true;if(!window.__lab&&a.move)window.__lab=(a.move.label||a.move.id)+(a.move.ratBranch?'':'');}if(o.state==='blockstun')blk=true;if(o.state==='hitstun'||o.state==='knock'||o.state==='stunned'||o.state==='slashed')hit=true;}
 if(!used)return null;
 const dmg=hp0-o.hp, gd=g0-o.guard;
 return blk||(gd>0&&!hit)?'B':(hit||dmg>0)?'H':'M';
}
const out=[];
for(const key of KEYS){for(const air of [false,true]){for(const [nm,inp] of cmds){
  let found=null;
  for(const d of (air?[60,100,150,220]:[60,100,150,220,300])){const r=run(key,inp,'stand',d,air);if(r===null){found=undefined;break;}if(r==='H'||r==='B'){found=d;break;}}
  if(!found)continue;
  const r=modes.map(m=>run(key,inp,m,found,air)||'-');
  let cls='?';const [s,c,gs,gc]=r;
  if(c==='M'&&gs==='B'&&gc==='M')cls='high1';
  else if(c==='H'&&gs==='B'&&gc==='B')cls='body';
  else if(c==='H'&&gs==='B'&&gc==='H')cls='mid';
  else if(c==='H'&&gs==='H'&&gc==='B')cls='low';
  out.push({key,cmd:nm,air,lab:window.__lab,d:found,r:r.join(''),cls});
}}}
return out;
