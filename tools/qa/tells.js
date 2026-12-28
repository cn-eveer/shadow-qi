// usage: one fighter per process: put  window.MA_ONLY = '<key>';  in front, then  node tools/qa/run.js $PWD <copy>
// Tell audit: per special / Guard Dash / throw: when the DRAWN body has visibly left the stance, and how different it is from the fighter's other moves
const idle={h:0,down:false,up:false,btn:null,sup:false,ff:false,bb:false,charge:false};
const KEYS=window.MA_ONLY?[window.MA_ONLY]:['ninja'];const out=[];
const B=[['U','lp'],['I','hp'],['J','lk'],['K','hk']],cmds=[];
for(const [n,b] of B){cmds.push(['→→'+n,{btn:b,ff:true},0]);cmds.push(['←←'+n,{btn:b,bb:true},0]);}
cmds.push(['dashO',{btn:'hp',sup:true,down:true},0],['throw',{btn:'lp',grab:true},0]);
for(const [n,b] of B){cmds.push(['a→→'+n,{btn:b,ff:true},1]);cmds.push(['a←←'+n,{btn:b,bb:true},1]);}
for(const [n,b] of B)cmds.push(['n'+n,{btn:b},0]);
const PT=['h1','h2','f1','f2','head'];
for(const key of KEYS){const R=[];
 for(const [nm,inp,air] of cmds){game.p1Char=key;game.p2Char=key==='brawler'?'ninja':'brawler';startMatch(true,false,false);game.paused=false;const[a,o]=fighters;for(let i=0;i<50;i++)fightTick();
  a.x=270;o.x=690;a.facing=1;o.facing=-1;a.guard=100;let n=0;const at=air?14:3;a.ctrl={read:()=>{n++;return n===at?{...idle,...inp}:(air&&n===1)?{...idle,up:true}:idle;}};o.ctrl={read:()=>idle};
  const fr=[];let cur=null;const bd=DRAWERS[key];DRAWERS[key]=function(J,C,op){if(!(op&&(op.tint||op.ghost||op.alpha<1))){const hu=a.hipUp||0;cur={};for(const q of PT)if(J[q])cur[q]=[J[q][0],J[q][1]+hu];}return bd.apply(this,arguments);};
  let first=0,label='',base=null,t0=-1;
  for(let t=0;t<90;t++){cur=null;fightTick();render();if(t0<0&&a.state==='attack'){t0=t;label=a.move.label||a.move.id;}
   if(t0<0){if(cur)base=cur;}else{fr.push(cur);if(!first&&a.move&&a.mf>(a.move.hitFrom??a.move.startup))first=t-t0+1;if(a.state!=='attack')break;}}
  DRAWERS[key]=bd;
  const dist=(p,q)=>{if(!p||!q)return 0;let s=0;for(const k of PT)if(p[k]&&q[k])s=Math.max(s,Math.hypot(p[k][0]-q[k][0],p[k][1]-q[k][1]));return s;};
  const D=fr.map(p=>Math.round(dist(p,base)));const vis=D.findIndex(d=>d>=30)+1;
  R.push({nm,label:String(label),first,vis,D:D.slice(0,16),fr:fr.slice(0,40),miss:t0<0});}
 const dd=(p,q)=>{let s=0,c=0;for(const k of PT)if(p&&q&&p[k]&&q[k]){s+=Math.hypot(p[k][0]-q[k][0],p[k][1]-q[k][1]);c++;}return c?s/c:0;};
 for(const r of R){let m=1e9,w='';for(const q of R)if(q!==r&&!q.miss&&!r.miss&&q.nm[0]==='a'===(r.nm[0]==='a')&&q.label!==r.label){let s=0,c=0;for(let i=2;i<9;i++)if(r.fr[i]&&q.fr[i]){c++;s=Math.max(s,dd(r.fr[i],q.fr[i]));}if(!c)continue;if(s<m){m=s;w=q.nm;}}r.near=Math.round(m)+' '+w;}
 for(const r of R)out.push(key+' | '+r.nm+' | '+(r.miss?'NO MOVE':r.label+' | hit '+r.first+' | vis '+r.vis+' | react '+(r.first-r.vis)+' | near '+r.near+' | '+r.D.join(' ')));}
// face check: no arm of a start-up shape crosses the face
const face=[];const seg=(p,a,b)=>{const vx=b[0]-a[0],vy=b[1]-a[1],L=vx*vx+vy*vy||1,t=Math.max(0,Math.min(1,((p[0]-a[0])*vx+(p[1]-a[1])*vy)/L));return Math.hypot(p[0]-a[0]-vx*t,p[1]-a[1]-vy*t);};
for(const k in TELL_S)for(const n of new Set([...Object.values(TELL_MOVE[k]),'dash','throw'])){if(!n)continue;const O=TELL_X[k+'|'+n]||{},p={};for(const c of TELL_K)p[c]=O[c]!=null?O[c]:(TELL_P[n][c]||0)+(TELL_S[k][c]||0);const J=solve(p),D=J.hdir||[0,1],f=[J.head[0]+D[1]*6,J.head[1]-D[0]*6];const d=Math.min(seg(f,J.e1,J.h1),seg(f,J.s1,J.e1),seg(f,J.e2,J.h2));if(d<SEG.HEAD*0.75)face.push(k+' '+n+' '+d.toFixed(1)+' / '+SEG.HEAD);}


if(face.length)out.push('FACE COVERED: '+face.join(', '));return out;
