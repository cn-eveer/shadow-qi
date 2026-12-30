// the gathering of a power-up (O): what stops it, from which distance, when the opponent reacts R frames after the press
// one fighter: put window.SK = "psychic" in front. node tools/qa/run.js $PWD FILE
trainingUpkeep=()=>{};const idle={h:0,down:false,up:false,btn:null,sup:false,ff:false,bb:false,charge:false},B={U:'lp',I:'hp',J:'lk',K:'hk',O:'hp'},inp=c=>({...idle,btn:B[c.slice(-1)],sup:c.slice(-1)==='O',down:/^d/.test(c),ff:/^ff/.test(c),bb:/^bb/.test(c)});const free=s=>['stand','crouch','walk','guard'].includes(s);
const out=[],K=window.SK;
for(const F of ['ninja','paladin','miles','gunman'])for(const g of [120,200,280,360,440]){const w=[];let tot=0;for(const p of ['U','I','ffU','ffI','ffJ','ffK','bbO','ffO']){
 game.p1Char=K;game.p2Char=F;startMatch(true,false,false);const[a,o]=fighters;for(let i=0;i<60;i++)fightTick();game.dummyMode='stand';a.x=480-g/2;o.x=480+g/2;a.facing=1;o.facing=-1;a.meter=100;o.meter=300;a.hp=1000;let t=0,sent=0,hit=0,end=-1;a.ctrl={read:()=>t===2?inp('O'):idle};
 o.ctrl={read:()=>{if(t<2+18)return idle;if(p==='U'||p==='I'){if(!sent&&Math.abs(o.x-a.x)<(p==='U'?135:145)){sent=1;return inp(p);}return sent?idle:{...idle,h:-1};}if(!sent){sent=1;return inp(p);}return idle;}};
 for(;t<150;t++){tick();if(a.state==='attack')end=t;if(a.hp<1000){hit=t;break;}if(end>0&&a.state!=='attack'&&t>20)break;}if(!hit)tot=t-2;if(hit)w.push(p+'@'+(hit-2));}
 out.push([K,F,g,'len',tot,w.join(' ')].join(' '));}
return out;
