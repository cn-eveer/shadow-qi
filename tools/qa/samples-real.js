// Plays every sample combo through the REAL game loop (tick(): hit pause, lift limit, slow motion), which step() alone skips.
// Lists samples that don't finish, and presses whose move never hurt anyone (a throw press or a parry stance is expected there).
// usage: node tools/qa/run.js $PWD tools/qa/samples-real.js
trainingUpkeep=function(){}; const out=[]; for(const key of CHAR_ORDER){ (COMBO_SET[key]||[]).forEach((d,i)=>{ game.p1Char=key; game.p2Char='brawler'; game.demoSet='combos'; startMatch(true,false,true); setupDemo(i); game.phase='fight'; game.demoState.phase='run'; game.demoState.t=0; const [a,b]=fighters; let hp=b.hp,cur=null; const moves=[];
 for(let t=0;t<1500;t++){ tick(); if(a.state==='attack'&&a.move&&(!cur||cur.mv!==a.move)){ cur={mv:a.move,l:a.move.label,n:0}; moves.push(cur); } if(b.hp<hp&&cur) cur.n++; hp=b.hp; if(game.demoState.phase==='outro') break; }
 const miss=moves.filter(m=>!m.n).map(m=>m.l); if(game.demoState.i<d.steps.length||(key==='alchemist'&&miss.length)) out.push(key+' | '+d.name+' | '+game.demoState.i+'/'+d.steps.length+(miss.length?' | no damage: '+miss.join(', '):'')); }); } return out;
