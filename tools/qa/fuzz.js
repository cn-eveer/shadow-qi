const errs = [], seen = new Set(); let runs = 0;
const btns = ['lp', 'lk', 'hp', 'hk'];
const inps = []; for (const b of btns) { inps.push({ btn: b, ff: true }, { btn: b, bb: true }, { btn: b, bf: true }, { btn: b, down: true }, { btn: b }, { btn: b, ff: true, down: true }, { btn: b, bb: true, down: true }); }
inps.push({ btn: 'hp', sup: true }, { btn: 'hp', sup: true, ff: true }, { btn: 'hp', sup: true, bb: true }, { btn: 'hp', sup: true, down: true });
for (const key of Object.keys(CHARS)) { if (typeof HIDDEN_CHARS !== 'undefined' && HIDDEN_CHARS.has(key)) continue;
  const d = COMBO_SET[key][0], keep = d.steps;
  for (const air of [false, true]) for (const inp of inps) for (const whenCancel of [false, true]) {
    d.steps = air ? [S('W', 'jump', { up: true }), S('x', 'jumpIn', { ...inp, tLand: 0 })] : (whenCancel ? [S('U', 'start', { btn: 'lp' }), S('x', 'cancel', inp)] : [S('x', 'start', inp)]);
    game.p1Char = key; game.demoSet = 'combos'; startMatch(true, false, true); setupDemo(0); game.demoUpto = null; game.phase = 'fight'; game.phaseT = 0; game.demoState.phase = 'run'; game.demoState.t = 0; fighters[0].meter = 300;
    runs++;
    for (let t = 0; t < 110; t++) { try { step(); } catch (e) { const m = key + ' ' + JSON.stringify(inp) + (air ? ' air' : '') + (whenCancel ? ' cancel' : '') + ': ' + String(e.message).slice(0, 70); const k = e.message.slice(0, 60) + (e.stack || '').split('\n')[1]; if (!seen.has(k)) { seen.add(k); errs.push(m + ' @ ' + (e.stack || '').split('\n')[1].trim().slice(0, 90)); } break; } }
  }
  d.steps = keep; }
return { runs, errs };
