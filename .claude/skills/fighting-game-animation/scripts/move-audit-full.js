// Movement audit, the parts move-audit.js does not play: air moves, strings, supers / guard dash / throw, and the defender's hit reactions.
// Run one fighter per process (window.MA_ONLY = '<key>'), or use scripts/run-parallel.js. Same flags as move-audit.js; for reactions `pop` is not counted (they snap on purpose).
const POP = 70, REV = 25, FLOAT = 14;
const idle = { h: 0, down: false, up: false, btn: null, sup: false, grab: false, ff: false, bb: false, charge: false };
const KEYS = ['ninja', 'brawler', 'staff', 'psychic', 'paladin', 'kappa', 'gunman', 'salary', 'alchemist', 'kagu', 'mirai', 'tamer', 'miles'];
const only = (typeof window !== 'undefined' && window.MA_ONLY) || null;
const BT = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' };
const inputOf = s => { const m = s.match(/^(→→|←←|↓)?([UIJKOT])$/), i = {}; if (m[2] === 'O') { i.btn = 'hp'; i.sup = true; } else if (m[2] === 'T') { i.btn = 'lp'; i.grab = true; } else i.btn = BT[m[2]];
  if (m[1] === '→→') i.ff = true; if (m[1] === '←←') i.bb = true; if (m[1] === '↓') i.down = true; return i; };
const jobs = [];
for (const c of ['U', 'I', 'J', 'K', '↓K', '↓I', '→→U', '→→I', '→→J', '→→K', '←←U', '←←I', '←←J', '←←K']) jobs.push({ cat: 'air', nm: 'air ' + c, air: true, seq: [c], gap: 420 });
for (const s of ['U,U', 'U,U,U', 'U,U,I', 'U,U,K', 'U,K', 'U,I', 'I,I', 'I,I,I', 'J,J', 'J,J,K', 'J,K', 'K,K']) jobs.push({ cat: 'string', nm: s, seq: s.split(','), gap: 110 });
for (const c of ['O', '→→O', '←←O', '↓O', 'T']) jobs.push({ cat: 'super', nm: c, seq: [c], gap: c === 'T' ? 80 : 180, frames: 420 });
for (const c of ['→→O', '←←O']) jobs.push({ cat: 'super', nm: 'air ' + c, air: true, seq: [c], gap: 180, frames: 420 });
for (const c of ['U', 'I', 'J', 'K', '↓K', '↓I', '→→I', 'T']) for (const g of [false, true]) if (!(g && c === 'T')) jobs.push({ cat: 'react', nm: (g ? 'guard ' : 'hit ') + c, seq: [c], gap: 90, guard: g, react: true, frames: 160 });
const J8 = ['t', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l'], dA = (a, b) => Math.abs(((a - b) + 540) % 360 - 180), sg = (a, b) => ((a - b) + 540) % 360 - 180;
const rows = [], sum = {}, cats = (typeof window !== 'undefined' && window.MA_CAT) || null;
const errs = [];
for (const key of KEYS) { if (only && only !== key) continue; sum[key] = {};
  for (const job of jobs) { if (cats && !cats.includes(job.cat)) continue;
    try {
    const other_ = job.react ? (key === 'brawler' ? 'ninja' : 'brawler') : key === 'brawler' ? 'ninja' : 'brawler';
    game.p1Char = job.react ? other_ : key; game.p2Char = job.react ? key : other_; startMatch(true, false, false); game.paused = false;
    const [a, o] = fighters; for (let i = 0; i < 50; i++) fightTick();
    a.x = 300; o.x = 300 + job.gap; a.facing = 1; o.facing = -1; a.hp = o.hp = 99999; a.guard = o.guard = 100; a.meter = 300;
    if (job.air) { let up = 0; a.ctrl = { read: () => (up++ === 0 ? { ...idle, up: true } : idle) }; o.ctrl = { read: () => idle }; for (let i = 0; i < 9; i++) fightTick(); }
    let n = 0, step = 0, stepAt = -99, last = null;
    a.ctrl = { read: () => { n++; if (step >= job.seq.length) return idle;
        const mv = a.move; if (mv !== last) { last = mv; stepAt = n; }
        if (step === 0 ? n === 2 : (mv && n - stepAt === 6)) { const i = { ...idle, ...inputOf(job.seq[step]) }; step++; stepAt = n + 999; return i; }
        return idle; } };
    o.ctrl = { read: () => job.guard ? { ...idle, h: 1, down: job.seq[0] === '↓K' } : idle };
    const me = job.react ? o : a;
    let prev = null, pop = 0, popK = '', popF = 0, knee = 0, elbow = 0, flt = 0, head = 0, frames = 0, label = '';
    const bd = drawBody; drawBody = function (k, pose, x, y, face, hu, op) {
      if (k === me.key && !(op && (op.tint || op.ghost || op.alpha < 1)) && Math.abs(x - me.x) < 3) { const Jn = solve(pose); frames++; const mv = me.move; if (a.move && !label) label = a.move.label || a.move.id || '';
        const strike = mv && me.mf >= (mv.startup || 0) - 2 && me.mf <= (mv.startup || 0) + (mv.active || 0) + 1;
        if (!job.react && prev && prev.f === game.frame - 1 && prev.fc === me.facing) for (const q of J8) { const d = dA(pose[q] || 0, prev.p[q] || 0); if (d > pop && !strike) { pop = d; popK = q; popF = mv ? mv && me.mf : -1; } }
        const grounded = me.y <= 0 && !['jump', 'knock', 'down', 'getup'].includes(me.state);
        if (sg(pose.l1l, pose.l1u) > REV || sg(pose.l2l, pose.l2u) > REV) knee++;
        if (sg(pose.a1l, pose.a1u) < -REV - 20 || sg(pose.a2l, pose.a2u) < -REV - 20) elbow++;
        if (grounded && Math.min(Jn.f1[1], Jn.f2[1]) + hu > FLOAT) flt++;
        if (grounded && Jn.head[1] < -4) head++;
        prev = { f: game.frame, p: { ...pose }, fc: me.facing }; }
      return bd.apply(this, arguments); };
    try { for (let t = 0; t < (job.frames || 120); t++) { fightTick(); render(); } } finally { drawBody = bd; }
    const S = sum[key][job.cat] || (sum[key][job.cat] = { moves: 0, pop: 0, knee: 0, elbow: 0, float: 0, head: 0 }); S.moves++;
    const fl = []; if (pop > POP) { fl.push('pop ' + Math.round(pop) + '° ' + popK + '@' + popF); S.pop++; } if (knee > 2) { fl.push('knee-reversed ' + knee + 'f'); S.knee++; } if (elbow > 2) { fl.push('elbow-reversed ' + elbow + 'f'); S.elbow++; }
    if (flt > 3) { fl.push('feet-off-floor ' + flt + 'f'); S.float++; } if (head > 2) { fl.push('head-under-hips ' + head + 'f'); S.head++; }
    if (fl.length) rows.push(key + ' | ' + job.cat + ' | ' + job.nm + ' | ' + String(label).slice(0, 28) + ' | ' + fl.join(', '));
    } catch (e) { errs.push(key + ' ' + job.cat + ' ' + job.nm + ': ' + e.message); } } }
return { sum, rows, errs };
