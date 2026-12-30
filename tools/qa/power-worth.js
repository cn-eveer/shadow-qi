// What a power-up is worth: CPU against CPU, 14 opponents, health lost and dealt per 10 s with it kept on and without (noise about 12). One fighter per process: put window.SK='kappa';window.PS=[1,2,3,4]; in front.  node tools/qa/run.js ROOT FILE
// powered (kept on) vs not, CPU v CPU without meter: damage dealt / taken / healed per 10 s
const K=window.SK,ORDER='ninja brawler staff psychic paladin kappa gunman salary alchemist kagu mirai tamer miles kanade kourai'.split(' '),N=window.PN||1800,SEEDS=window.PS||[1,2];
let ms=1;Math.random=()=>{ms=(Math.imul(ms,1103515245)+12345)>>>0;return ((ms>>>8)&0xffffff)/16777216;};
const out={};
for(const on of [0,1]){const S={d:0,t:0,h:0,n:0,err:0,win:[]};
 for(const foe of ORDER){if(foe===K)continue;for(const sd of SEEDS){
  game.p1Char=sd%2?K:foe;game.p2Char=sd%2?foe:K;ms=sd*7919+ORDER.indexOf(foe)*131;rngState=(sd*104729+ORDER.indexOf(foe)*977)>>>0;startMatch(false,true,false);
  for(let q=0;q<400&&game.phase!=='fight';q++)fightTick();
  const a=fighters[sd%2?0:1],o=fighters[sd%2?1:0];let dd=0,tk=0,hl=0;
  for(let t=0;t<N;t++){a.hp=o.hp=600;a.meter=o.meter=0;if(on){if(K==='alchemist'){if(!(a.fuseT>0)&&a.state!=='knock')armourUp(a);}else if(!(a.kAwake>0)&&a.knLast==null)specPowerOn(a);}
   if(game.timer!=null&&game.timer<50)game.timer=99;if(game.time!=null)game.time=99;
   try{fightTick();}catch(e){S.err++;S.e=String(e).slice(0,100);break;}
   if(game.phase!=='fight'){S.ph=(S.ph||0)+1;break;}
   dd+=Math.max(0,600-o.hp);if(a.hp<600)tk+=600-a.hp;else hl+=a.hp-600;S.n++;}
  S.d+=dd;S.t+=tk;S.h+=hl;}}
 const q=600/S.n;out[on?'on':'off']={dealt:Math.round(S.d*q),taken:Math.round(S.t*q),heal:Math.round(S.h*q),net:Math.round((S.d-S.t+S.h)*q),n:S.n,ph:S.ph||0,err:S.err,e:S.e};}
out.gain=out.on.net-out.off.net;return out;
