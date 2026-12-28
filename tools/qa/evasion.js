// every special + Guard Dash against a jumper: how many of 15 timed jumps are hit while in the air, and the height of the feet one frame before (split KEYS over processes)
const idle={h:0,down:false,up:false,btn:null,sup:false,ff:false,bb:false,charge:false};
const IN={};for(const [n,b] of [['U','lp'],['I','hp'],['J','lk'],['K','hk']]){IN[n]={btn:b};IN['↓'+n]={btn:b,down:true};IN['→→'+n]={btn:b,ff:true};IN['←←'+n]={btn:b,bb:true};}IN['↓O']={btn:'hp',sup:true,down:true};
const KEYS=['ninja','brawler','staff','psychic','paladin','kappa','gunman','salary','alchemist','kagu','mirai','tamer','miles','kanade','kourai'];
function setup(k1,k2,gap){game.p1Char=k1;game.p2Char=k2;startMatch(true,false,false);trainingUpkeep=function(){};const[a,o]=fighters;for(let q=0;q<45;q++)fightTick();a.x=600;o.x=600+gap;a.meter=o.meter=0;a.hp=o.hp=1000;a.guard=o.guard=100;return[a,o];}
// attacker presses at tick T; defender jumps forward at tick J; hit while in the air?
const out={};
for(const k of KEYS){const row={};
 for(const c of ['↓O','→→U','→→I','→→J','→→K','←←U','←←I','←←J','←←K']){let n=0,hits=0,ys=[],lab='',aerial=false,beh=0;
  for(const gap of [140,200,260])for(const lead of [-6,0,6,12,18]){ // jump starts lead frames before (+) the attack
   const[a,o]=setup(k,'brawler',gap);let t=0;const T=20;let hit=null;
   a.ctrl={read:()=>t===T?{...idle,...IN[c]}:idle};o.ctrl={read:()=>(t>=T-lead&&t<T-lead+3)?{...idle,up:true,h:-1}:idle};
   const hp0=o.hp;for(t=0;t<100;t++){const y0=o.y,x0=o.x;fightTick();if(a.move&&t<T+12&&t>=T)lab=a.move.label;if(a.y>12&&t<T+30)aerial=true;if(o.hp<hp0){hit=y0;if(a.x>x0&&1)beh+=(o.x<a.x)?1:0;break;}if(t>T-lead+4&&o.y<=0)break;}
   n++;if(hit!=null&&hit>0){hits++;ys.push(Math.round(hit));}}
  row[c]=lab+(aerial?' (air)':'')+' '+hits+'/'+n+' feet '+(ys.length?Math.min(...ys)+'..'+Math.max(...ys)+' :'+ys.join(','):'-');}
 out[k]=row;}
return out;
