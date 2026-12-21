'use strict';
/* ===== Miles: SPRINT BARRAGE (1.7.23, owner: "10 hit combo, style B, no juggle and bounces, the air is not counted as a juggle") =====
   One route, ten hits:  U (Flash Jab), then  U  J  I  J  K  → → + K  → → + U  U  K  (each press continues the route while the last blow has HIT).
     1 U Flash Jab (his normal)   2 U Flash Cross   3 J Snap Knee   4 I Back Hook (he blinks BEHIND them)   5 J Blink Knee (back in front)   6 K Whip Roundhouse (they rise)
     7 → → + K Line Kick (run-through flying kick, ends behind them)   8 → → + U Return Streak (back through the same line)   9 U Blink Jab   10 K Meteor Heel (knockdown)
   It is a SCRIPTED COMBO like Mirai's supers: from the first hit the opponent is held in plain hit-stun (never 'knock', no juggle count, no launch, no bounce) and carried
   by the script (x, height); every step's blow is applied by `mbStrike` (a guaranteed hit while the route is alive), Miles's own place, pose and facing come from the step's keys.
   Route steps only FOLLOW each other on a hit (a guarded first jab starts nothing). A wrong or late press ends the route and lets the opponent go (a body in the air then simply falls).
   Exception to 'every hit plays its whole recovery' (owner chose style B, the fast one): route steps are short (start-up + 8F active + 4F recovery). MB_ON = false switches it all off. */
let MB_ON = true;
const MB_WIN = 14;          // frames after a step has ended in which the next press still continues the route
const MB_GMIN = -6, MB_GFIN = -16, MB_GLEFT = 8; // guard minus of a guarded step / of the sixth (the string's finisher)
const MB_BUF = 36;         // a press is kept this long (a step plays its WHOLE start-up + active + recovery before the next one starts, like every string)
const MB_HOLD = 12;         // the opponent is kept in hit-stun at least this long past the present frame
Object.assign(POSES, (() => { const P = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l }); return {
  mbCrossW: P(20, 80, 100, 20, 130, 26, -8, -26, -14), mbCross: P(34, 56, 146, 94, 94, 22, -12, -44, -58),
  mbSpinW: P(34, 40, 110, 30, 96, 46, -20, -14, -44), mbRound: P(-34, 62, 130, -48, -84, 128, 126, 4, -6),
  mbDash: P(46, -40, -80, -34, -70, 62, -6, -44, -84), mbRun1: P(46, -55, -85, 75, 125, 74, 30, -38, -78), mbRun2: P(46, 75, 125, -55, -85, -38, -78, 74, 30),
  mbSideK: P(64, -40, -74, -30, -62, 96, 98, -52, -62), mbLand: P(44, 50, 100, 30, 90, 74, -30, 40, -50), mbPalm: P(22, 132, 128, 36, 140, 56, -14, -40, -44),
  mbAxeW: P(-26, 58, 130, -30, -70, 172, 174, 0, -6), mbAxe: P(38, 66, 140, 40, 110, 62, 54, -30, -40), mbJabA: P(20, 36, 150, 34, 120, 30, -8, -26, -14),
}; })());
/* The steps. keys: [frame since the press, pose, s, y, fs] — s = Miles's signed distance in FRONT of the opponent (negative = behind them), y = his height, fs = which way he faces
   (1 = along the route, -1 = back). opp: [frames after contact, dx along the route (from where they stood when the step began), y]. su = first live frame - 1 (contact on su + 1). */
const MBS = {
  2: { b: 'lp', lab: 'Flash Cross', su: 10, ac: 10, rc: 12, sc: 1.6667, dmg: 20, h: 'high', keys: [[0, 'mbCrossW', 100, 0, 1], [7, 'mbCross', 90, 0, 1]], opp: [[0, 6, 0]] },
  3: { b: 'lk', lab: 'Snap Knee', su: 10, ac: 10, rc: 12, sc: 1.4286, dmg: 24, h: 'mid', keys: [[0, 'kneeW', 100, 0, 1], [8, 'knee', 78, 0, 1]], opp: [[0, 8, 0]] },
  4: { b: 'hp', lab: 'Back Hook', su: 12, ac: 10, rc: 12, sc: 1.5, dmg: 26, h: 'high', keys: [[0, 'hookW', -84, 0, -1], [9, 'hook', -84, 0, -1]], opp: [[0, -8, 0]] },
  5: { b: 'lk', lab: 'Blink Knee', su: 10, ac: 10, rc: 12, sc: 1.25, dmg: 26, h: 'mid', keys: [[0, 'kneeW', 74, 0, 1], [9, 'knee', 74, 0, 1]], opp: [[0, 14, 0]] },
  6: { b: 'hk', lab: 'Whip Roundhouse', su: 14, ac: 12, rc: 14, sc: 1.4, dmg: 32, h: 'high', keys: [[0, 'mbSpinW', 98, 0, 1], [11, 'mbRound', 98, 0, 1]], opp: [[0, 0, 0], [12, 74, 120]] },
  7: { id: 'mlStraight', b: 'hk', lab: 'Line Kick', su: 16, ac: 15, rc: 15, sc: 1.3333, dmg: 34, h: 'mid', keys: [[0, 'mbDash', 'S0', 0, 1], [6, 'mbRun1', 70, 0, 1], [10, 'mbRun2', 50, 20, 1], [13, 'mbSideK', 34, 92, 1], [18, 'mbSideK', -46, 72, 1], [25, 'mbLand', -190, 0, 1]],
        opp: [[0, 30, 104], [9, 62, 116]], tr: 1 },
  8: { id: 'mlFlicker', b: 'lp', lab: 'Return Streak', su: 16, ac: 15, rc: 15, sc: 1.6, dmg: 34, h: 'mid', keys: [[0, 'mbLand', 'S0', 0, -1], [3, 'mbDash', 'S0', 0, -1], [7, 'mbRun1', -80, 0, -1], [11, 'mbPalm', -52, 92, -1], [15, 'mbPalm', 80, 30, -1], [22, 'mbLand', 190, 0, -1], [24, 'mbLand', 190, 0, 1]],
        opp: [[0, 14, 132], [10, 30, 136]], tr: 1 },
  9: { b: 'lp', lab: 'Blink Jab', su: 10, ac: 10, rc: 12, sc: 1.6667, dmg: 22, h: 'high', keys: [[0, 'mbJabA', 90, 40, 1], [7, 'jab', 64, 64, 1]], opp: [[0, 20, 112], [8, 26, 84]], tr: 1 },
  10: { b: 'hk', lab: 'Meteor Heel', su: 14, ac: 12, rc: 20, sc: 1.2727, dmg: 60, h: 'mid', kd: true, keys: [[0, 'mbAxeW', 20, 150, 1], [5, 'mbAxeW', 12, 178, 1], [12, 'mbAxe', 34, 130, 1], [20, 'mbAxe', 40, 0, 1]],
        opp: [[0, 18, 70]], tr: 1 },
};
const MB_BTN = { 'Flash Jab': 'lp', 'Snap Knee': 'lk', 'Sprint Hook': 'hp', 'Flash Roundhouse': 'hk' }; // the label of his normals -> the button
const mbAlive = f => !!(f && f.mbR && f.mbR.alive);
const mbEase = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 2.2);
function mbKeys(S, mf0, s0) {
  const mf = mf0 / (S.sc || 1); // (the keys were drawn for the short preview timing; the step runs on the frame-rule numbers)
  const sv = v => v === 'S0' ? (s0 == null ? 0 : s0) : v; // {pose, s, y, fs} at frame mf of the step
  const K = S.keys; let i = 0; while (i < K.length - 1 && K[i + 1][0] <= mf) i++;
  const a = K[i], b = K[Math.min(K.length - 1, i + 1)]; if (a === b || mf >= b[0]) return { pose: POSES[b[1]] || POSES.idle, s: sv(b[2]), y: b[3], fs: b[4] };
  const e = mbEase((mf - a[0]) / Math.max(1, b[0] - a[0]));
  return { pose: lerpPose(POSES[a[1]] || POSES.idle, POSES[b[1]] || POSES.idle, e), s: sv(a[2]) + (sv(b[2]) - sv(a[2])) * e, y: a[3] + (b[3] - a[3]) * e, fs: e < 0.5 ? a[4] : b[4] };
}
function mbOpp(S, R, mfc0) {
  const mfc = mfc0 / (S.sc || 1); // the opponent's place mfc frames after contact (dx along the route from where they were, y)
  let px = 0, py = R.y0, pt = 0, x = 0, y = R.y0; const L = S.opp;
  for (const k of L) { if (mfc >= k[0]) { px = k[1]; py = k[2]; pt = k[0]; x = px; y = py; } else { const e = mbEase((mfc - pt) / Math.max(1, k[0] - pt)); x = px + (k[1] - px) * e; y = py + (k[2] - py) * e; return { x, y }; } }
  return { x, y };
}
function mbRelease(f, o) { // the route is over: let the opponent go (a body in the air just falls, no juggle, no bounce)
  const R = f.mbR; f.mbR = null; if (!R || !o) return; o.mbAir = false;
  if (o.y > 4 && (o.state === 'hitstun' || o.state === 'recover')) { o.state = 'knock'; o.vx = 0; o.vy = Math.min(o.vy || 0, 0); o.juggle = false; o.kJug = false; o.bounced = true; } }
function mbStrike(f, o, S) { // the blow of a step: applied by hand, a guaranteed hit while the route is alive
  const mv = f.move, side = Math.sign(o.x - f.x) || f.facing, hu = hurtbox(o, false, false);
  const hit = { dmg: S.dmg, stun: S.su + (mv.active || 8) + (mv.recovery || 4) + 24, bstun: 10, gbstun: 45, push: 0, kd: !!S.kd, type: mv.type, low: false, overhead: false, height: S.h, hitstop: mv.hitstop, chip: mv.chip, bpush: 0, guardPop: false,
    str: 1, proj: false, gdrain: 8, rushTag: false, tech: false, label: S.lab, slash: false, iai: false, heavy: false, kdVx: S.kd ? 2 : undefined, kdVy: S.kd ? 0 : undefined, noGrace: true, launch: false, launchVy: 0, bounce: false, mbRoute: true };
  const touch = { x0: hu.x0, x1: hu.x1, y0: hu.y0, y1: hu.y1 };
  const y0 = o.y; o.y = 0; // (an opponent in the air would be taken for a juggle: the engine sees a body on the floor, the script puts the height back)
  const res = applyHit(f, o, hit, side, touch, hu); o.y = y0;
  if (res === 'hit' && o.state !== 'hitstun' && o.state !== 'down' && o.state !== 'getup' && !S.kd) { o.state = 'hitstun'; o.st = 0; o.stun = S.su + 24; o.vx = 0; o.vy = 0; }
  o.juggle = false; o.kJug = false; o.bounced = false;
  if (S.kd && res) { o.vy = -13; o.vx = 0; o.mbAir = false; } // (the finisher slams them down: no rise, no bounce)
  if (res) { f.hitCount++; f.lastHitMf = f.mf; f.hitConnected = true; f.lastResult = res; }
  return res; }
function mbBegin(f, o, n, mv) { // a step starts: its numbers go on the move the engine just made
  const S = MBS[n], R = f.mbR; if (!S || !R) return;
  mv.mbN = n; mv.label = S.lab; mv.startup = S.su; mv.active = S.ac || 8; mv.recovery = S.rc || 4; mv.dmg = S.dmg; mv.multi = 1; mv.hitbox = null; mv.hitFrom = null; mv.chain = null; mv.cx = null; mv.st = 0; mv.pre = 0; f.pre = 0;
  mv.manualY = true; mv.selfMove = true; mv.hfClass = null; mv.hfG = null; mv.noPush = true; mv.mbRoute = true; mv.kd = false; mv.launch = false; mv.bounce = false; mv.height = S.h; mv.f171t = null; mv.blockAdv = null; mv.advHit = null;
  mv.poseFn = (ff, mf) => { const k = mbKeys(S, Math.max(0, mf), f.mbR && f.mbR.s0); return k.pose; };
  R.n = n; R.s0 = (o.x - f.x) * R.dir; R.x0 = o.x; R.y0 = o.y; R.hit = false; R.endAt = null; R.tc = S.su + 1;
  if (f.fd) { f.fd.su = S.su + 1; f.fd.act = mv.active; f.fd.rec = mv.recovery; f.fd.label = S.lab; } }
{ const base = startMove; startMove = function (f, mv, str, keep) {
  if (MB_ON && f && f.key === 'miles' && isSpec(f) && mbAlive(f) && mv && !f.mbForce) { const o = other(f); f.mbR = null; mbRelease(f, o); } // (any other move than the route's own press ends the route)
  if (MB_ON && f && f.mbForce) { const R = f.mbForce; f.mbForce = null; const r = base.call(this, f, mv, str, keep); if (f.move) mbBegin(f, R.o, R.n + 1, f.move); return r; }
  return base.apply(this, arguments); }; }
{ const base = restAfter; restAfter = function (f) { if (MB_ON && mbAlive(f)) return; return base.apply(this, arguments); }; }
{ const base = updatePose; // (the opponent in the air of the route: the air pose, though the engine state is plain hit-stun)
  updatePose = function (f) { const r = base.apply(this, arguments); if (f && f.mbAir && f.state === 'hitstun' && POSES.knock) f.pose = { ...POSES.knock }; return r; }; }
{ const base = update; update = function (f, o, inp) {
  if (MB_ON && f && f.key === 'miles' && isSpec(f) && o) {
    let R = f.mbR;
    if (!R && f.state === 'attack' && f.move && f.move.label === 'Flash Jab' && f.hitConnected && (f.lastResult === 'hit' || f.lastResult === 'block') && (o.state === 'hitstun' || o.state === 'blockstun') && f.y <= 0 && !f.move.mbRoute) { // step 1: his own jab has hit
      R = f.mbR = { alive: true, o, n: 1, dir: Math.sign(o.x - f.x) || f.facing, x0: o.x, y0: o.y, hit: true, lastRes: f.lastResult, endAt: null, tc: 0 }; f.move.mbN = 1; }
    if (!R && f.state === 'attack' && f.move && f.move.label === 'Flash Jab' && inp && inp.btn) f.mbPre = { btn: inp.btn, ff: !!inp.ff, t: game.frame }; // (a press during the jab is kept for the route)
    if (R && R.alive && !R.buf && f.mbPre && game.frame - f.mbPre.t <= 40) { R.buf = f.mbPre; f.mbPre = null; }
    if (R && R.alive && inp && inp.btn) R.buf = { btn: inp.btn, ff: !!inp.ff, t: game.frame }; // (the route reads the press itself: the engine's own buffering would start a loose normal)
    if (R && R.alive) { const S = MBS[R.n + 1], mv0 = f.state === 'attack' && f.move && f.move.mbN === R.n ? f.move : null, B = R.buf;
      if (S && B && game.frame - B.t <= MB_BUF && R.hit && (R.n + 1 < 7 || R.lastRes === 'hit') && (!mv0 || f.mf >= mv0.startup + mv0.active + mv0.recovery - 1) && B.btn === S.b && B.ff === !!S.id) {
        R.buf = null; f.mbForce = R; f.recBuf = null; const isP = S.b === 'lp' || S.b === 'hp', st = S.b === 'hp' || S.b === 'hk' ? 1 : 0;
        const nm = normalMove(f.ch, isP ? 'p' : 'k', st, 's'); if (nm) { startMove(f, nm, st); R = f.mbR; } else f.mbForce = null; } }
    if (R && R.alive) { f.recBuf = null; if (inp && inp.btn && f.state === 'attack' && f.move && f.move.mbRoute) { inp.btn = null; inp.ff = false; inp.sup = false; } } // (the route owns the buttons while a step plays: no loose normal starts)
    if (R && R.alive) { f.resting = 0; f.atkCD = 0; f.pexch = null; // (no push-back hold: the script places him)
      const mv = f.state === 'attack' && f.move && f.move.mbN === R.n ? f.move : null;
      if (!mv && R.endAt == null) R.endAt = game.frame;
      if ((!mv && game.frame - R.endAt > MB_WIN) || o.state === 'down' || o.state === 'attack' || o.state === 'jump' || o.state === 'getup' || (f.state !== 'attack' && f.state !== 'stand' && f.state !== 'crouch' && f.state !== 'jump')) { f.mbR = null; mbRelease(f, o); R = null; } }
  }
  const r = base.apply(this, arguments);
  if (MB_ON && f && f.key === 'miles' && f.mbR && f.mbR.alive && o) { const R = f.mbR, S = MBS[R.n], mv = f.state === 'attack' && f.move && f.move.mbN === R.n ? f.move : null;
    if (R.n >= 2 && mv && S) { // Miles's place, pose and facing
      const k = mbKeys(S, f.mf, R.s0); f.x = clamp(o.x - R.dir * k.s, WALL_L, WALL_R); f.y = Math.max(0, k.y); f.vx = 0; f.vy = 0; f.facing = R.dir * k.fs;
      if (S.tr && Math.abs(k.s - (R.lastS == null ? k.s : R.lastS)) > 14) { for (let i = 0; i < 2; i++) parts.push({ type: 'speed', x: f.x - f.facing * (10 + i * 22), y: GROUND - f.y - 60 - i * 8, vx: -f.facing * 4, vy: 0, life: 8, max: 8, col: f.ch.fxCol }); }
      R.lastS = k.s; if (R.hit) { mv.active = S.ac || 8; mv.recovery = R.gRec != null ? R.gRec : S.rc || 4; } // (the engine cuts a normal's active frames on contact: the route's step plays its own length)
      if (!R.hit && f.mf === R.tc) { const res = mbStrike(f, o, S); R.hit = true; R.lastRes = res; R.gRec = null; if (res === 'block') R.gRec = Math.max(S.rc || 4, MB_GLEFT - (R.n === 6 ? MB_GFIN : MB_GMIN) - (S.ac || 8));  /* guarded: Miles stays busy |minus| frames longer than their guard stun */ if (res !== 'hit' && res !== 'block') { f.mbR = null; mbRelease(f, o); return r; } R.tcFrame = game.frame; if (S.kd) { f.mbR.alive = false; f.mbR = null; o.mbAir = false; return r; } } }
    if (R.n >= 2 && mv && (o.state === 'hitstun' || o.state === 'blockstun')) { const gd = o.state === 'blockstun'; // (hit 1, the plain jab, keeps its own frame data: the hold only starts with step 2, while a step is playing) // the carry: held in plain hit-stun, placed by the script, never a juggle
      if (gd && f.mf > R.tc) { const left = Math.max(1, mv.startup + mv.active + mv.recovery - f.mf); o.stun = (o.st || 0) + Math.max(1, left + (R.n === 6 ? MB_GFIN : MB_GMIN)); } // (a guarded step: they are free |minus| frames BEFORE Miles is, the finisher −16 like every string)
      else o.stun = Math.max(o.stun || 0, (o.st || 0) + MB_HOLD); o.vx = 0; o.vy = 0; o.juggle = false; o.kJug = false;
      if (R.n >= 2 && S && mv) { let q; if (f.mf < R.tc) { const e = mbEase(f.mf / Math.max(1, R.tc)), k0 = S.opp[0]; q = { x: k0[1] * e, y: R.y0 + (k0[2] - R.y0) * e }; } else q = mbOpp(S, R, f.mf - R.tc); o.x = clamp(R.x0 + R.dir * q.x, WALL_L, WALL_R); o.y = gd ? 0 : Math.max(0, q.y); o.mbAir = o.y > 6; R.y1 = o.y; R.x1 = o.x; }
      else if (R.n >= 2 && R.x1 != null) { o.x = R.x1; o.y = R.y1; o.mbAir = o.y > 6; }
      if (R.n === 1 && !mv && R.endAt == null) R.endAt = game.frame; } }
  return r; }; }
// the opponent's hit-stun in the air must not turn into a knock-down by the engine's own height rules while the route runs: nothing to do here, update() sets y / vy every frame
