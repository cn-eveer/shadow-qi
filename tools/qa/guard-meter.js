window.__delay=5000;const idle={h:0,down:false,up:false,btn:null,sup:false,ff:false,bb:false,charge:false};
game.p1Char='ninja'; game.p2Char='brawler'; startMatch(true,false,false); game.paused=false; const [a,o]=fighters; for(let i=0;i<60;i++)fightTick();
a.x=420;o.x=500;a.facing=1;o.facing=-1;a.hp=o.hp=99999;
let tt=0, stop=false; a.ctrl={read:()=>({...idle,btn:((!stop&&tt%8<2)||(window.__brk!=null&&tt===window.__brk+(window.__delay||100)))?'lp':null})}; o.ctrl={read:()=>({...idle,h:1})};
let tEmpty=null, brk=null, back=null, maxH=0, hitsAtBrk=null, gAfter=null, wait=0;
for(tt=0;tt<6000;tt++){ a.x=Math.min(a.x,o.x-80); fightTick(); a.hp=o.hp=99999;
 if(o.guardOutT>0&&tEmpty===null)tEmpty=tt;
 maxH=Math.max(maxH,o.guardOutHits||0);
 if(o.state==='gbreak'&&brk===null){brk=tt;window.__stun=o.stun;window.__brk=tt;hitsAtBrk=o.guardOutHits;stop=true;}
 if(brk!==null){ if(window.__l!==o.state){(window.__tr=window.__tr||[]).push([tt-brk,o.state,Math.round(o.guard)]);window.__l=o.state;} }
 if(brk!==null&&!['gbreak','hitstun','knock','down','getup'].includes(o.state)){back=tt;gAfter=Math.round(o.guard);break;} }
return {tr:window.__tr,stunSet:window.__stun,endState:o.state,hpLoss:0,tEmpty,maxHits:maxH,brk,hitsAtBrk,stunFrames:back-brk,guardAfter:gAfter};
