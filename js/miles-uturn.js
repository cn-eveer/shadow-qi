'use strict';
/* ================= Miles: the U-Turn (1.8.2, owner approved the table) =================
   After a run special that hit OR was guarded (Cutting Line, Low Pass, Straight Line, Vertical Liner, Charge Dash) one plain button turns him round:
     U Slingshot Knee (上段（胴）, lifts)   I Hairpin Heel (中段, bounces)   J Skid Trip (下段, small lift)   K Return Lap (上段（胴）, runs through, bounces, ends on the other side)
   - The special plays its WHOLE recovery first; the press is kept (from the frame it made contact) and comes out the frame he is free, or up to UT_WIN frames later.
   - The blow touches 6 frames after it starts, so after a clean hit (+8) it still connects; the way is at most UT_RUN px, from farther away it falls short.
   - Two per special, never the same twice; after a guarded one only a single try, and a guarded U-Turn leaves him UT_GUARD behind.
   Same machinery as his Sprint Barrage (a scripted step on a normal move), but the blow is a real one: guard, height, jumps and parries all count.
   Below: the four styles of trick / combo samples (the list Miles shows), the guarding partner the tricks need, and the CPU. UT_ON = false switches it all off. */
let UT_ON = true;
const UT_WIN = 10, UT_RUN = 320, UT_MAX = 2, UT_GUARD = -16, UT_UP = 200, UT_V = 14;
const UT_SRC = new Set(['Cutting Line', 'Low Pass', 'Straight Line', 'Vertical Liner', 'Rising Liner', 'Charge Dash']);
{ const P = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l }); Object.assign(POSES, {
  utSkid: P(-20, 58, 104, 20, 66, 66, 30, 14, -48), // (the brake: heels dug in, leaning away from the run)
  utKnee: P(4, 70, 128, -40, 30, 112, -6, -22, -44), utKneeE: P(10, 60, 116, -20, 50, 78, -18, -16, -36),
  utFlip: P(-30, 74, 120, 40, 100, 120, 30, 96, 0), utHeel: P(26, 62, 112, 24, 84, 84, 76, -26, -58), utHeelE: P(38, 58, 104, 20, 74, 70, 4, 10, -62),
  utSlide: P(-34, 40, 84, -46, -10, 96, 90, 52, -46), utSlideE: P(8, 56, 104, 10, 60, 92, 40, 44, -80),
  utLap: P(58, -44, -20, 52, 104, 98, 96, -52, -70), utLapE: P(-18, 60, 96, 20, 66, 70, 32, 18, -42) }); }
// stop: px in front of them where he ends the way (negative = past them); lift: arc height of the way; box: [behind, ahead, low, high] from his place
const UT = {
  lp: { n: 'Slingshot Knee', ja: '弾き返り膝', h: 'mid', su: 5, ac: 15, rc: 18, dmg: 56, stop: 54, lift: 0, box: [-20, 74, 45, 112], launch: true, vy: 13, poses: ['utSkid', 'utKnee', 'utKneeE'] },
  hp: { n: 'Hairpin Heel', ja: '折り返しかかと', h: 'ovh', su: 5, ac: 15, rc: 18, dmg: 56, stop: 52, lift: 96, box: [-20, 84, 20, 130], launch: true, bounce: true, poses: ['utSkid', 'utHeel', 'utHeelE'], flip: true },
  lk: { n: 'Skid Trip', ja: '滑り返し', h: 'low', su: 5, ac: 15, rc: 18, dmg: 46, stop: 56, lift: 0, box: [-20, 90, 0, 40], launch: true, vy: 9.5, poses: ['utSkid', 'utSlide', 'utSlideE'], crouch: true },
  hk: { n: 'Return Lap', ja: '往復ラップ', h: 'mid', su: 5, ac: 15, rc: 18, dmg: 56, stop: -96, lift: 46, box: [-30, 60, 10, 90], launch: true, bounce: true, poses: ['utSkid', 'utLap', 'utLapE'] },
};
HEIGHTS.miles = HEIGHTS.miles || {};
for (const U of Object.values(UT)) { LABEL_JA[U.n] = U.ja; HEIGHTS.miles[U.n] = U.h; if (U.h !== 'ovh') OVH_EXEMPT.add(U.n); } // (only the heel is a 中段, even though Return Lap leaves the floor)
const utBtn = i => i && i.btn && UT[i.btn] && !i.ff && !i.bb && !i.bf && !i.down && !i.sup && !i.grab && !i.fuse;
const utAir = o => o.state === 'knock' && o.y > 12;

function utBegin(f, o, b) { // the step starts: its own numbers on the move the engine just made, and the way is planned
  const U = UT[b], mv = f.move, d = Math.sign(o.x - f.x) || f.facing;
  Object.assign(mv, { label: U.n, ut: b, startup: U.su, active: U.ac, recovery: U.rc, dmg: U.dmg, multi: 1, hitbox: null, hitFrom: null, chain: null, cx: null, st: 0, pre: 0, preTotal: 0, manualY: true, selfMove: true, noPush: true, airFollow: true,
    hfClass: null, hfG: null, hfPF: null, kd: false, launch: false, bounce: false, height: U.h, f171t: null, blockAdv: null, advHit: null, normal: false, inString: false, crouch: !!U.crouch, low: U.h === 'low', overhead: false, foot: null, drawFX: null, kRot: null, otDone: true, activeAdd: 0 });
  f.pre = 0; f.facing = f.kDir = d; f.hitConnected = false; f.hitCount = 0; f.lastResult = null;
  const P = mv.utP = { d, x0: f.x, y0: f.y, x: f.x, done: false, res: null }; utAim(f, o, P, U);
  mv.poseFn = (ff, mf) => { const [a, c, e] = U.poses.map(n => POSES[n]); return mf <= 1 ? a : mf <= U.su ? lerpPose(a, U.flip ? POSES.utFlip : c, clamp((mf - 1) / 3, 0, 1)) : mf <= U.su + 9 ? (U.flip && mf === U.su + 1 ? lerpPose(POSES.utFlip, c, 0.6) : c) : lerpPose(c, e, clamp((mf - U.su - 9) / 8, 0, 1)); };
  if (U.flip) mv.kRot = (ff, mf) => mf >= 2 && mf <= U.su ? ff.facing * Math.PI * 2 * ((mf - 1) / U.su) : 0;
  if (f.fd) { f.fd.su = U.su + 1; f.fd.act = U.ac; f.fd.rec = U.rc; f.fd.label = U.n; }
  f.mlTrail = []; f.mlGhost = { x: f.x, y: f.y, face: d, pose: { ...POSES.utSkid }, t: game.frame, on: true };
  mlSkid(f, -d); parts.push({ type: 'ering', x: f.x, y: GROUND - 4, r: 6, vr: 5, life: 12, max: 12, col: '120,225,255' }); sfx('vanish'); }
function utAim(f, o, P, U) { const want = Math.max((o.x - P.x0) * P.d - U.stop, 0); P.go = Math.min(want, UT_RUN); P.air = utAir(o); P.ty = P.air ? clamp(o.y - (U.h === 'low' ? 0 : 20), 0, UT_UP) : 0; }
function utBox(f, U, P, px) { // swept over the ground he covered this frame: a streak cannot skip over them
  const a = Math.min(px * P.d, f.x * P.d) + U.box[0], c = Math.max(px * P.d, f.x * P.d) + U.box[1], q = P.d > 0 ? [a, c] : [-c, -a], air = P.air ? 26 : 0;
  return { x0: q[0], x1: q[1], y0: Math.max(0, f.y + U.box[2] - air), y1: f.y + U.box[3] + air }; }
function utMove(f, o, mv) {
  const U = UT[mv.ut], P = mv.utP, mf = f.mf, px = f.x;
  if (P.hold) return;
  if (P.air && !P.done && mf <= U.su) utAim(f, o, P, U); // (only a juggled body is followed, and only on the way in)
  const n = U.stop < 0 ? U.su + 3 : U.su, q = clamp((mf - 1) / Math.max(1, n - 1), 0, 1); // (one frame of brake, then the way; Return Lap is still running when it touches them)
  if (mf <= n) { f.x = clamp(P.x0 + P.d * P.go * q, WALL_L, WALL_R); f.y = Math.max(0, P.y0 + (P.ty - P.y0) * q + U.lift * Math.sin(Math.PI * Math.min(0.86, q))); }
  else f.y = Math.max(0, f.y - UT_V);
  f.vx = 0; f.vy = f.y > 0 ? Math.min(f.vy || 0, 0) : 0; f.mlAlpha = mf >= 2 && mf < n ? 0.22 : 1; f.facing = f.kDir = P.d;
  if (mf >= 2 && mf <= n + 1) f.mlTrail.push([f.x, f.y + 66, game.frame]);
  if (mf === n) { puff(f.x, f.y + 12); if (!P.ty) mlSkid(f, P.d); }
  if (P.done && mf > U.su + 5 && Math.sign(o.x - f.x)) { if (o.y > 0 || Math.abs(o.x - f.x) > 30) f.facing = f.kDir = Math.sign(o.x - f.x); } // (past them: he looks back at them)
  P.x = f.x; mv.dbgBoxMf = null;
  if (P.done || mf <= U.su || mf > U.su + U.ac || ['down', 'getup', 'roll', 'broll', 'ko'].includes(o.state)) { if (P.box && mf - P.boxAt <= 6) P.show = P.box; else P.show = null; return; }
  const bx = utBox(f, U, P, px), hu = hurtbox(o, false, false); P.show = P.box = bx; P.boxAt = mf;
  if (!hu || !overlap(bx, hu)) return;
  const left = mv.startup + mv.active + mv.recovery - mf, side = Math.sign(o.x - P.x0) || P.d;
  const res = applyHit(f, o, { dmg: U.dmg, stun: 24, bstun: 16, gbstun: 45, push: 0.001, bpush: 0.001, lastPush: 0.001, kd: false, type: U.h === 'low' ? 'low' : 'mid', low: U.h === 'low', overhead: U.h === 'ovh', height: U.h === 'low' ? 'low' : 'mid', hitstop: 9, chip: true, guardPop: false, str: 1, proj: false, gdrain: 8, tech: true, label: U.n, heavy: true,
    launch: true, launchVy: U.vy, bounce: !!U.bounce }, side, { x0: Math.max(bx.x0, hu.x0), x1: Math.min(bx.x1, hu.x1), y0: Math.max(bx.y0, hu.y0), y1: Math.min(bx.y1, hu.y1) }, hu);
  if (!res) return;
  P.done = true; P.res = res; f.hitConnected = true; f.hitCount = 1; f.lastHitMf = mf; f.lastResult = res;
  if (res === 'hit') { parts.push({ type: 'slashx', x: o.x, y: GROUND - o.y - 74, r: 34, rot: -0.6 * P.d, life: 10, max: 10, col: '170,238,255' }, { type: 'ring', x: o.x, y: GROUND - o.y - 74, r: 8, vr: 8, life: 12, max: 12, col: '255,255,255' }); game.shake = Math.max(game.shake, 4);
    if (o.state === 'knock' && U.vy && o.kRefuseT !== game.frame) o.vy = Math.max(o.vy, 0) && U.vy; }
  else if (res === 'block') { P.left = left; mv.recovery = U.rc; mv.active = U.ac; }
}

{ const base = startMove; startMove = function (f) { // any other move closes the window
  if (UT_ON && f && f.ut && !f.utForce) f.ut = null;
  return base.apply(this, arguments); }; }
{ const base = restAfter; restAfter = function (f) { if (UT_ON && f && f.ut) return; return base.apply(this, arguments); }; }
{ const base = update; update = function (f, o, inp) {
  if (!UT_ON || !f || f.key !== 'miles' || !isSpec(f) || !o) return base.apply(this, arguments);
  const mv = f.state === 'attack' && f.move, last = mv && f.lastResult;
  // open: the special (or the first U-Turn) has made contact
  if (mv && !mv.utSeen && f.hitConnected && (last === 'hit' || last === 'block') && ((mv.ut && mv.utU && last === 'hit') || (UT_SRC.has(mv.label) && !mv.mbRoute && !mv.super && !mv.abOpen && mv.mlPlan))) {
    mv.utSeen = true; const u = mv.utU || { n: 0, used: {}, max: last === 'block' ? 1 : UT_MAX };
    f.ut = u.n < u.max ? { ...u, src: mv, buf: null, end: null } : null; }
  let T = f.ut;
  if (T && (['hitstun', 'blockstun', 'knock', 'down', 'getup', 'stunned', 'ko', 'guard', 'dash'].includes(f.state) || ( f.state === 'jump' && (!T.src.ut || f.vy > 2)))) { /* (a U-Turn that ended in the air may still go on; a real jump closes the window) */ f.ut = T = null; }
  if (T && f.ctrl instanceof CPU && !T.cpu && !f.ctrl.route /* (a combo route presses its own) */) { T.cpu = 1; if (Math.random() < 0.6) { const L = Object.keys(UT).filter(b => !T.used[b]), k = last === 'block' ? ['hp', 'lk'] : L; T.buf = { btn: k[Math.floor(Math.random() * k.length)], t: game.frame }; } }
  if (T && utBtn(inp)) { const own = !T.used[inp.btn]; if (own || mv) { if (own) T.buf = { btn: inp.btn, t: game.frame }; arguments[2] = inp = { ...inp, btn: null }; } } // (the button already used: ignored while he is still in the move)
  else if (T && inp && inp.btn) { T.buf = null; }
  if (T) {
    f.recBuf = null;
    const over = !mv || (mv === T.src && f.mf >= mv.startup + mv.active + mv.recovery - 1);
    if (over && T.end == null) T.end = game.frame;
    if (over && T.buf && (f.y <= 14 || T.src.ut) && o.state !== 'ko') {
      const b = T.buf.btn, nm = normalMove(f.ch, UT[b].poses && (b === 'lp' || b === 'hp') ? 'p' : 'k', 0, 's');
      if (nm) { f.utForce = true; f.atkCD = 0; f.resting = 0; f.chainQ = null; f.recBuf = null; try { startMove(f, nm, 0); } finally { f.utForce = false; }
        if (f.move) { f.move.utU = { n: T.n + 1, used: { ...T.used, [b]: 1 }, max: T.max }; utBegin(f, o, b); } }
      f.ut = null; }
    else if (T.end != null && game.frame - T.end > UT_WIN) f.ut = null; }
  const r = base.call(this, f, o, inp), m2 = f.state === 'attack' && f.move && f.move.ut ? f.move : null;
  if (m2) { utMove(f, o, m2); const P = m2.utP;
    if (P.res === 'block' && o.state === 'blockstun') o.stun = (o.st || 0) + Math.max(1, m2.startup + m2.active + m2.recovery - f.mf + UT_GUARD); } // (guarded: they are free |UT_GUARD| frames before him)
  return r; }; }
{ const base = drawHitboxDebug; drawHitboxDebug = function () { const r = base.apply(this, arguments);
  for (const f of fighters) { const m = f.key === 'miles' && f.state === 'attack' && f.move; if (m && m.utP && m.utP.show) drawHitBox(m.utP.show, '255,70,70', 0.3, 0.95); } return r; }; }

/* ===== the samples: eight STYLES, four combos and four tricks (the partner guards the way a person does) ===== */
{ const P = 'lp', H = 'hp', J = 'lk', K = 'hk', s = (key, when, btn, ex) => S(key, when, { ...(btn ? { btn } : {}), ...(ex || {}) }), u = (key, btn) => s(key, 'utPress', btn), ff = { ff: true }, bb = { bb: true }, jump = () => S('W', 'jump', { up: true });
  const g = (st, d) => { st.g = d; return st; }; // (what the partner is ready for from this step on: 's' stands and guards, 'c' crouches and guards)
  const barrage = COMBO_SET.miles.find(d => /Sprint Barrage/.test(d.name));
  const L = [
    ['Pinball', 'ピンボール', '← ← + I bounces them with the heel, U comes back knee first (lift), K runs through again (bounce), then a jump with U and ← ← + K.', '←←＋Iのかかとで弾ませ、Uの膝で戻って打ち上げ、Kでもう一度駆け抜けてバウンド、ジャンプしてU、←←＋K。',
      { ax: 430, bx: 530, steps: [s('← ← + I', 'start', H, bb), u('U', P), u('K', K), jump(), s('U', 'airHit', P), s('← ← + K', 'cancel', K, bb)] }],
    ['Sky Runner', 'スカイランナー', '↓ + I lifts them; jump, J, then → → + K in the air, and again after the bounce.', '↓＋Iで打ち上げ、ジャンプJから空中→→＋K、弾んだところをもう一度空中で。',
      { ax: 400, bx: 470, steps: [s('↓ + I', 'start', H, { down: true }), jump(), s('J', 'airHit', J), s('→ → + K', 'cancel', K, ff), jump(), s('K', 'airHit', K), s('← ← + K', 'cancel', K, bb)] }],
    ['Slingshot', 'スリングショット', '→ → + I cuts through them, I flips back over with the heel (bounce), U lifts them again, then a jump with I and ← ← + K.', '→→＋Iで駆け抜け、Iの宙返りかかとで弾ませ、Uの膝でもう一度打ち上げ、ジャンプしてI、←←＋K。',
      { ax: 400, bx: 560, steps: [s('→ → + I', 'start', H, ff), u('I', H), u('U', P), jump(), s('I', 'airHit', H), s('← ← + K', 'cancel', K, bb)] }],
    null,
    ['Trick: Now You See Me', '惑わせ：消えて背後', 'They guard U, U, J from the front. I vanishes and hooks them from BEHIND before they can turn their guard round; J and K follow.', 'U、U、Jを正面でガードさせる。Iで消えて背後に現れ、向き直る前に後ろからフック。そのままJ、K。',
      { ax: 400, bx: 490, trick: true, steps: [g(s('U', 'start', P), 's'), s('U', 'mbRoute', P), s('J', 'mbRoute', J), s('I', 'mbRoute', H), s('J', 'mbRoute', J), s('K', 'mbRoute', K)] }],
    ['Trick: Heel or Toe', '惑わせ：かかとか、つま先か', 'Twice the same start. → → + J is guarded crouching, so I drops the heel on the crouching guard. The next time they stand up for the heel, and J takes their feet.', '同じ出だしを2回。→→＋Jをしゃがみガードさせ、Iのかかとでしゃがみガードを崩す。次は立って待つ相手の足元をJで払う。',
      { ax: 400, bx: 520, trick: true, tmax: 900, steps: [g(s('→ → + J', 'start', J, ff), 'c'), g(u('I', H), 'c'), g(s('→ → + J', 'reset', J, ff), 'c'), g(u('J', J), 's')] }],
    ['Trick: Fake Escape', '惑わせ：逃げるふり', '← ← + U looks like he runs away. They wait and guard; → → + U is suddenly behind them, and U + I throws.', '←←＋Uで逃げると見せる。守って待つ相手の背後へ→→＋U、そのままU＋Iで投げる。',
      { ax: 420, bx: 520, trick: true, steps: [g(s('← ← + U', 'start', P, bb), 's'), s('→ → + U', 'start', P, ff), s('U + I', 'near', P, { grab: true, reach: 70 })] }],
    ['Trick: Broken Rhythm', '惑わせ：リズム崩し', 'U, U starts the ten-hit route. They keep guarding for the third hit; he stops, and throws with U + I.', 'U、Uで10連撃の出だし。3発目に備えて守り続ける相手に、手を止めてU＋Iで投げる。',
      { ax: 400, bx: 490, trick: true, steps: [g(s('U', 'start', P), 's'), s('U', 'mbRoute', P), s('U + I', 'near', P, { grab: true, reach: 70, wait: 12 })] }],
  ];
  const list = L.map((e, i) => { if (!e) { const nm = (i + 1) + '. ' + barrage.name.replace(/^\d+\.\s/, ''), j = JA_DEMO[barrage.name] || {}; return { ...barrage, name: nm, ja: { n: (i + 1) + '. スプリントバラージ：10ヒット', tail: j.tail || '', note: j.note || '' } }; }
    const [n, ja, note, jnote, d] = e, tail = d.steps.filter(q => q.key !== 'W').map(q => q.key).join(', ');
    return { name: (i + 1) + '. ' + n, tail, note, aMeter: 0, ...d, ...(d.trick ? { dummy: { human: true } } : {}), ja: { n: (i + 1) + '. ' + ja, tail, note: jnote } }; });
  COMBO_SET.miles = list; DEMOS.miles = [...DEMOS.miles, ...list.filter(d => !d.trick && !DEMOS.miles.includes(d))]; }

// the tricks' partner: guards what they see, 12 frames late (which side he is on), at the height they expect; never attacks
const UT_LAG = 12;
{ const base = Dummy.prototype.read; Dummy.prototype.read = function (f, frame, o) {
  if (game.demo) { const st = game.demoState, d = curDemos()[game.demoIdx];
    if (d && d.dummy && d.dummy.human && st && st.phase === 'run') {
      const H = st.see = st.see || []; H.push(Math.sign(o.x - f.x) || 1); const side = H[Math.max(0, H.length - 1 - UT_LAG)];
      const at = Math.min(st.i, d.steps.length - 1); let g = 's'; for (let i = 0; i <= at; i++) if (d.steps[i].g && (i < at || !(o.state === 'attack' && o.move && o.move.mlPlan && !o.hitConnected))) g = d.steps[i].g; // (they change their mind only after the last blow has reached them)
      const near = Math.abs(o.x - f.x) < 420 && (st.i > 0 || o.state === 'attack' || st.t > 2);
      return { h: near ? -side : 0, down: g === 'c', up: false, btn: null, sup: false, ff: false, bb: false, charge: false, hold: true }; } }
  return base.apply(this, arguments); }; }
