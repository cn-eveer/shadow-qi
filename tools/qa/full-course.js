// The "Strongest" sample of every fighter (js/full-course.js) in the real loop: damage of the longest stretch the opponent cannot leave, hits, lifts (L) and bounces (B), steps played.
// node tools/qa/run.js <root> tools/qa/full-course.js   (about 20 s)
trainingUpkeep = () => {}; const out = {};
for (const key of Object.keys(COMBO_SET)) { const i = COMBO_SET[key].findIndex(d => key === 'kagu' ? /^\d+\. Kesa, Fire/.test(d.name) : /Strongest|three lifts/.test(d.name)); if (i < 0) { out[key] = 'no such sample'; continue; } // (Kagura: her sample 2; Tanaka: his Longest)
  game.p1Char = key; game.p2Char = 'brawler'; game.demoSet = 'combos'; startMatch(true, false, true); setupDemo(i); game.phase = 'fight'; game.demoState.phase = 'run'; game.demoState.t = 0;
  const b = fighters[1]; let hp = b.hp, seg = 0, best = 0, n = 0, pc = 0, brk = 0, rs = '';
  for (let t = 0; t < 1500 && game.demoState.phase !== 'outro'; t++) { tick(); if ((b.rises || '').length > rs.length) rs = b.rises; if (b.hp < hp) { const c = b.combo || 0; if (n && c <= 1 && c <= pc) { brk++; seg = 0; } pc = c; seg += hp - b.hp; best = Math.max(best, seg); n++; } hp = b.hp; }
  out[key] = `damage ${Math.round(best)}, hits ${n}, ${rs}, steps ${game.demoState.i}/${COMBO_SET[key][i].steps.length}${brk ? ', BREAKS ' + brk : ''}`; }
return out;
