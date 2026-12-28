// Movement audit: run with  node tools/qa/run.js $PWD .claude/skills/fighting-game-animation/scripts/move-audit.js
// Plays every ground command of every fighter (whiffed, 420 px) and reads the DRAWN pose each frame.
// Flags: pop (a joint turns > POP deg in one frame), knee/elbow bent the wrong way, both feet off the floor while grounded, head under the hips.
const POP = 70, REV = 25, FLOAT = 14;
const idle = { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, charge: false };
const KEYS = ['ninja', 'brawler', 'staff', 'psychic', 'paladin', 'kappa', 'gunman', 'salary', 'alchemist', 'kagu', 'mirai', 'tamer', 'miles', 'kanade', 'kourai'];
const only = (typeof window !== 'undefined' && window.MA_ONLY) || null;
const B = [['U', 'lp'], ['I', 'hp'], ['J', 'lk'], ['K', 'hk']], cmds = [];
for (const [n, b] of B) { cmds.push([n, { btn: b }]); cmds.push(['↓' + n, { btn: b, down: true }]); cmds.push(['→→' + n, { btn: b, ff: true }]); cmds.push(['←←' + n, { btn: b, bb: true }]); }
cmds.push(['walk→', { h: 1 }, 1], ['walk←', { h: -1 }, 1], ['jump', { up: true }], ['crouch', { down: true }, 1]);
const J8 = ['t', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l'], dA = (a, b) => Math.abs(((a - b) + 540) % 360 - 180), sg = (a, b) => ((a - b) + 540) % 360 - 180;
const rows = [], sum = {};
for (const key of KEYS) { if (only && only !== key) continue; sum[key] = { moves: 0, pop: 0, knee: 0, elbow: 0, float: 0, head: 0 };
  for (const [nm, inp, hold] of cmds) {
    game.p1Char = key; game.p2Char = key === 'brawler' ? 'ninja' : 'brawler'; startMatch(true, false, false); game.paused = false; const [a, o] = fighters; for (let i = 0; i < 50; i++) fightTick();
    a.x = 270; o.x = 690; a.facing = 1; o.facing = -1; a.hp = o.hp = 99999; a.guard = 100;
    let n = 0; a.ctrl = { read: () => { n++; return (hold ? n < 40 : n === 2) ? { ...idle, ...inp } : idle; } }; o.ctrl = { read: () => idle };
    let prev = null, pop = 0, popK = '', popF = 0, knee = 0, elbow = 0, flt = 0, head = 0, frames = 0, label = '';
    const bd = drawBody; drawBody = function (k, pose, x, y, face, hu, op) {
      if (k === key && !(op && (op.tint || op.ghost || op.alpha < 1)) && Math.abs(x - a.x) < 3) { const Jn = solve(pose); frames++; if (a.move && !label) label = a.move.label || a.move.id || '';
        if (prev && prev.f === game.frame - 1) for (const q of J8) { const d = dA(pose[q] || 0, prev.p[q] || 0); const strike = a.move && a.mf >= (a.move.startup || 0) - 2 && a.mf <= (a.move.startup || 0) + (a.move.active || 0) + 1; /* the blow itself snaps out and back: that is proper */ if (d > pop && !strike) { pop = d; popK = q; popF = a.move ? a.mf : -1; } }
        if (sg(pose.l1l, pose.l1u) > REV || sg(pose.l2l, pose.l2u) > REV) knee++;
        if (sg(pose.a1l, pose.a1u) < -REV - 20 || sg(pose.a2l, pose.a2u) < -REV - 20) elbow++;
        if (a.y <= 0 && a.state !== 'jump' && Math.min(Jn.f1[1], Jn.f2[1]) + hu > FLOAT) flt++;
        if (a.y <= 0 && Jn.head[1] < -4) head++;
        prev = { f: game.frame, p: { ...pose } }; }
      return bd.apply(this, arguments); };
    for (let t = 0; t < 110; t++) { fightTick(); render(); }
    drawBody = bd; const S = sum[key]; S.moves++;
    const fl = []; if (pop > POP) { fl.push('pop ' + Math.round(pop) + '° ' + popK + '@' + popF); S.pop++; } if (knee > 2) { fl.push('knee-reversed ' + knee + 'f'); S.knee++; } if (elbow > 2) { fl.push('elbow-reversed ' + elbow + 'f'); S.elbow++; }
    if (flt > 3) { fl.push('feet-off-floor ' + flt + 'f'); S.float++; } if (head > 2) { fl.push('head-under-hips ' + head + 'f'); S.head++; }
    if (fl.length) rows.push(key + ' | ' + nm + ' | ' + String(label).slice(0, 28) + ' | ' + fl.join(', ')); } }
return { sum, rows };
