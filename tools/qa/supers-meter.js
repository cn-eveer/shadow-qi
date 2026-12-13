const idle={h:0,down:false,up:false,btn:null,sup:false,ff:false,bb:false,charge:false};
function run(cmd,air,dist){ game.p1Char='miles'; game.p2Char='brawler'; startMatch(true,false,false); game.paused=false; const [a,o]=fighters; for(let i=0;i<60;i++)fightTick();
 a.x=450-dist/2;o.x=450+dist/2;a.facing=1;o.facing=-1;a.hp=o.hp=99999;a.meter=300;o.meter=0; if(air){a.y=air;a.vy=0;a.state='jump';}
 let n=0;a.ctrl={read:()=>{n++;return n===2?{...idle,...cmd}:idle;}};o.ctrl={read:()=>idle};
 let lbl=null,maxAw=0,minAlpha=1,hitT=null,m0=a.meter; for(let t=0;t<260;t++){fightTick(); if(a.move&&!lbl)lbl=a.move.label; maxAw=Math.max(maxAw,a.kAwake||0); if(a.mlAlpha!=null)minAlpha=Math.min(minAlpha,a.mlAlpha); if(hitT===null&&['hitstun','knock','down'].includes(o.state))hitT=t;}
 return {lbl,hitT,dmg:99999-o.hp,awake:maxAw,meterUsed:m0-a.meter,minAlpha:+minAlpha.toFixed(2),endState:a.state,oState:o.state}; }
return {powerup:run({btn:'hp',sup:true},0,200), lv2:run({btn:'hp',sup:true,bb:true},0,200), lv3:run({btn:'hp',sup:true,ff:true},0,200), lv2air:run({btn:'hp',sup:true,bb:true},120,200), lv3air:run({btn:'hp',sup:true,ff:true},120,200)};
