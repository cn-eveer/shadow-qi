// Measures every row of the move list on a standing Tetsu (Kagura for him): damage on a hit, damage and guard meter when guarded, MP the opponent gets either way.
// usage: one fighter per process: put  window.MD_ONLY = '<key>';  in front, then  node tools/qa/run.js $PWD <copy>  ->  rows for js/move-damage.js (see tools/qa/move-damage.sh)
const idle={h:0,down:false,up:false,btn:null,sup:false,ff:false,bb:false,charge:false};
const B={U:'lp',I:'hp',J:'lk',K:'hk'};
const tok=c=>{const m=c.match(/^(ff|bb|bf|d)?([UIJKOG])$/);if(!m)return null;const p=m[1]||'',i={...idle};if(m[2]==='O'){i.btn='hp';i.sup=true;}else if(m[2]==='G'){i.btn='hp';i.grab=true;}else i.btn=B[m[2]];if(p==='ff')i.ff=true;if(p==='bb')i.bb=true;if(p==='bf')i.bf=true;if(p==='d')i.down=true;return i;};
const k=window.MD_ONLY||'ninja',foe=k==='brawler'?'kagu':'brawler',codes=[];
for(const tr of document.querySelectorAll('article.card[data-lang="en"][data-tab="'+k+'"] .scroll:not(.combo) tbody tr:not(.sec)')){if(tr.children.length<2)continue;const c=window.mdRow(tr);if(c&&!codes.includes(c))codes.push(c);}
game.p1Char=k;game.p2Char=foe;startMatch(true,false,false);trainingUpkeep=function(){};for(let q=0;q<45;q++)fightTick();
const RE=['hitstun','knock','down','getup','blockstun','stunned','caught','gbreak'];
function run(code,gap,mode,press){resetPositions();const[a,o]=fighters;for(let q=0;q<4;q++)fightTick();a.x=560;o.x=560+gap;a.hp=o.hp=1000;a.guard=o.guard=100;a.guardOutT=o.guardOutT=0;a.meter=300;o.meter=0;a.facing=1;o.facing=-1;projs.length=0;
  const fm=(code.match(/^(angel|devil):/)||[])[1];if(k==='salary'){if(fm)startPossession(a,fm);else if(a.taMode){a.taMode=null;a.taModeT=0;a.ch=CHARS.salary;}}code=code.replace(/^(angel|devil):/,'');
  const air=code.startsWith('air:'),T=(air?code.slice(4):code).split(',').map(tok);let i=0,t=0,cur=null,last=0,hits=0,blocks=0,bad=0;const h0=o.hp,b=applyHit;let gMin=100,pr=0;
  applyHit=function(x,d,h){const r=b.apply(this,arguments);if(x===a&&d===o){if(r&&h.proj)pr=1;if(r==='hit'){hits++;last=t;}if(r==='block'){blocks++;last=t;}}return r;};
  a.ctrl={read:()=>{if(air&&t<3)return{...idle,up:true,h:gap>90?1:0};if(i===0){if(t===(air?press:2)){i=1;return{...T[0]};}return idle;}
    if(i<T.length){if(a.move&&a.move!==cur){if(cur!==null&&cur!==a.move){i++;}cur=a.move;}if(i<T.length&&a.move&&a.mf>=a.move.startup+2&&t%4===0)return{...T[i]};}return idle;}};
  o.ctrl={read:()=>{if(mode==='hit')return idle;const m=a.move,low=m&&(heightOfLabel(k,m.label)==='low');return{...idle,h:a.x<=o.x?1:-1,down:mode==='gc'?true:mode==='gs'?false:!!low};}};
  let max=0;for(t=0;t<330;t++){fightTick();gMin=Math.min(gMin,o.guard);if(t>(air?70:46)&&a.state!=='attack'&&!RE.includes(o.state)&&t-last>50)break;if(o.hp<=0||game.phase!=='fight')break;}applyHit=b;
  const steps=i;return{d:Math.round(h0-o.hp),m:Math.round(o.meter*10)/10,g:Math.round(100-gMin),hits,blocks,steps,pr};}
const projs=typeof projectiles!=='undefined'?projectiles:[];
const out={};for(const c of codes){let H=null,G=null;const air=/(^|:)air:/.test(c);for(const gap of air?[60,120,200]:[70,130,200,290])for(const pr of air?[10,18,25]:[2]){const r=run(c,gap,'hit',pr);if(r.d>0&&(!H||r.d>H.d))H={...r,gap,pr,pr1:r.pr};}
  if(!H)continue;for(const md of ['g','gs','gc']){const r=run(c,H.gap,md,H.pr);if(r.blocks&&!r.hits&&(!G||r.d>G.d))G=r;}
  if(!G)for(const gap of air?[60,120,200]:[70,130,200,290])for(const pr of air?[10,18,25]:[2])for(const md of ['gs','gc']){const r=run(c,gap,md,pr);if(r.blocks&&!r.hits&&(!G||r.d>G.d))G=r;}
  out[c]=[H.d,G?G.d:-1,G?G.g:H.g,H.m,G?G.m:0,H.pr1];}
return out;
