const out={}; const IN=new Set(['hitstun','knock','stunned','slashed','recover']);
for (const key of Object.keys(COMBO_SET)) { if (typeof HIDDEN_CHARS !== 'undefined' && HIDDEN_CHARS.has(key)) continue; out[key]=[]; const n=COMBO_SET[key].length;
 for (let idx=0; idx<n; idx++) { game.p1Char=key; game.demoSet='combos'; try { startMatch(true,false,true); setupDemo(idx); } catch(e){ out[key].push({idx,err:String(e).slice(0,60)}); continue; }
  game.demoUpto=null; game.phase='fight'; game.phaseT=0; game.demoState.phase='run'; game.demoState.t=0; const a=fighters[0],b=fighters[1]; const d=COMBO_SET[key][idx]; let last=b.hp, hits=0, broke=[], maxc=0, prevIn=false, prevJ=false;
  for (let t=0;t<700;t++){ const pst=b.state, pj=!!b.juggle, pin=IN.has(pst)||pj||b.y>0&&pst!=='stand'; step(); maxc=Math.max(maxc,b.combo||0); if (b.hp<last && game.demoState.phase!=='outro'){ hits++; if (hits>1 && !pin && !(b.combo>1)) broke.push(t+':'+pst+':i'+game.demoState.i+':'+((d.steps[Math.max(0,Math.min(d.steps.length-1,game.demoState.i-1))]||{}).when)+':'+((d.steps[Math.max(0,Math.min(d.steps.length-1,game.demoState.i-1))]||{}).key)); last=b.hp; } else if (b.hp>last) last=b.hp; if(game.demoState.phase==='outro') break; }
  out[key].push({idx,name:d.name,steps:d.steps.length,done:game.demoState.i,hits,maxc,broke}); } }
return out;
