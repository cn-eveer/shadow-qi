'use strict';
/* ===== Jesse: LEAD STORM (1.7.24 work, owner: "10 hit combo, 4 + 4 + 2 string, heavy recoil style, keep the frame data proper") =====
   Heavy Recoil movement: every shot kicks his arms up, slides him back on his heels, then he re-sets for the next one. Same machinery as Miles's Sprint Barrage / Lyra's Spell Route.
     STRING A (works on guard)   1 U Hip Shot (his normal, must connect close: < 120 px)  2 U Second Shot  3 U Cross Draw  4 K Point-Blank Blast
     STRING B (needs 4 to HIT)   5 → → + U Fan the Hammer  6 J Shin Shot  7 I Twin Shot  8 ← ← + K Showdown Draw (lifts them, no juggle count)
     STRING C (needs 8 to HIT)   9 ← ← + I Make 'em Dance  10 ↓ + K Ground Shot (knockdown, no bounce)
   Every step plays its whole start-up + active + recovery (frame limits: normals 10-14 / techniques 16+); the blow is applied by hand at the contact frame, `checkHits` is off while a step plays,
   the opponent is carried in plain hit-stun (no juggle, no bounce). Guarded: steps 2-4 only (minus -10, the 4th -16); a step after a guarded 4th never starts. JB_ON = false switches it off.
   His old U string (Hip Shot -> Second Shot -> ...) is replaced by this route (Hip Shot loses its chain). */
let JB_ON = true, JB_FX = true;
const JB_BUF = 36, JB_HOLD = 12, JB_WIN = 14, JB_GMIN = -10, JB_GFIN = -16, JB_GLEFT = 8, JB_PLUS = 4;
Object.assign(LABEL_JA, { 'Showdown Draw': 'ショーダウン・ドロー' });
Object.assign(POSES, (() => { const P = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l }); return {
  jbKick: P(-22, 150, 132, 40, 60, 52, 18, -48, -30), jbKick2: P(-24, 150, 134, 146, 128, 54, 20, -50, -30), jbKickLow: { ...POSES.gLow, t: 18, a1u: 126, a1l: 112, a2u: 40, a2l: 60 },
  jbKickFan: P(-26, 150, 140, 90, 130, 56, 22, -52, -34), jbSet: P(10, 70, 80, 40, 62, 34, 4, -34, -12),
}; })());
// su/ac/rc = frames, aim/kick = poses, ds = distance in front of him at the start (px), st = slide-back distance, y = muzzle height, opp = [frames after contact, dx, height]
const JBS = {
  2: { b: 'lp', lab: 'Second Shot', su: 10, ac: 12, rc: 14, dmg: 22, h: 'high', shell: 'p', aim: 'gAim', kick: 'jbKick', ds: 118, st: 26, y: 118, opp: [[0, 6, 0]] },
  3: { b: 'lp', lab: 'Cross Draw', su: 10, ac: 12, rc: 14, dmg: 24, h: 'mid', shell: 'p', aim: 'gAim', kick: 'jbKick', ds: 120, st: 26, y: 104, opp: [[0, 8, 0]] },
  4: { b: 'hk', lab: 'Point-Blank Blast', su: 14, ac: 12, rc: 18, dmg: 40, h: 'mid', shell: 'k', aim: 'gTwin', kick: 'jbKick2', ds: 104, st: 44, y: 100, opp: [[0, 14, 0]], big: 1 },
  5: { b: 'lp', ff: 1, lab: 'Fan the Hammer', su: 16, ac: 15, rc: 15, dmg: 24, h: 'mid', shell: 'p', aim: 'gAim', kick: 'jbKickFan', ds: 116, st: 30, y: 100, opp: [[0, 12, 0]], rapid: 4 },
  6: { b: 'lk', lab: 'Shin Shot', su: 10, ac: 12, rc: 14, dmg: 22, h: 'low', shell: 'k', aim: 'gLow', kick: 'jbKickLow', ds: 122, st: 24, y: 44, opp: [[0, 14, 0]] },
  7: { b: 'hp', lab: 'Twin Shot', su: 12, ac: 14, rc: 16, dmg: 28, h: 'mid', shell: 'p', aim: 'gTwin', kick: 'jbKick2', ds: 112, st: 34, y: 108, opp: [[0, 18, 0]], rapid: 2 },
  8: { b: 'hk', bb: 1, lab: 'Showdown Draw', su: 16, ac: 15, rc: 18, dmg: 44, h: 'mid', shell: 'k', aim: 'gAim', kick: 'jbKick', ds: 106, st: 46, y: 104, opp: [[0, 18, 0], [10, 22, 80]], big: 1 },
  9: { b: 'hp', bb: 1, lab: "Make 'em Dance", su: 16, ac: 16, rc: 18, dmg: 26, h: 'low', shell: 'p', aim: 'gLow', kick: 'jbKickLow', ds: 130, st: 26, y: 30, opp: [[0, 24, 70], [8, 28, 20]], rapid: 3 },
  10: { b: 'hk', dn: 1, lab: 'Ground Shot', su: 16, ac: 16, rc: 20, dmg: 66, h: 'low', shell: 'k', aim: 'gLow', kick: 'jbKickLow', ds: 128, st: 52, y: 36, kd: true, opp: [[0, 28, 36]], big: 2 },
};
const jbAlive = f => !!(f && f.jbR && f.jbR.alive);
const jbEase = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 2.2);
function jbOpp(S, R, mfc) { let pd = 0, py = R.y0, pt = 0, d = 0, y = py; for (const k of S.opp) { if (mfc >= k[0]) { pd = k[1]; py = k[2]; pt = k[0]; d = pd; y = py; } else { const e = jbEase((mfc - pt) / Math.max(1, k[0] - pt)); return { d: pd + (k[1] - pd) * e, y: py + (k[2] - py) * e }; } } return { d, y }; }
function jbPlace(S, mf) { // {pose, dist}: draw, aim at the contact frame, then the kick throws his arms up and slides him back; he re-sets over the last frames
  const tc = S.su + 1, tot = S.su + S.ac + S.rc, back = S.st, G = k => POSES[k] || POSES.gAim;
  if (mf < tc) return { pose: lerpPose(POSES.jbSet, G(S.aim), jbEase(mf / tc)), dist: S.ds };
  const k = jbEase((mf - tc) / 8), dist = S.ds + back * k; let pose = lerpPose(G(S.aim), G(S.kick), jbEase((mf - tc) / 3));
  const r = tot - 8; if (mf > r) { const e = jbEase((mf - r) / 8); pose = lerpPose(pose, POSES.jbSet, e); return { pose, dist: dist - back * e }; }
  return { pose, dist }; }
/* ---- effects (drawing only) ---- */
const JB_COL = ['255,225,150', '255,200,110', '255,160,80', '255,120,70', '255,230,120', '255,190,100', '255,150,70', '255,255,255', '255,140,60', '255,80,40'];
function jbMuzzle(f, S) { return { x: f.x + f.facing * 62, y: GROUND - f.y - S.y }; }
function jbFxShot(f, o, n, S, res) { const col = JB_COL[n - 1], m = jbMuzzle(f, S), hx = o.x - f.facing * 6, hy = GROUND - Math.max(o.y, 0) - (S.h === 'low' ? 24 : S.y - 30), big = S.big || 0, cnt = S.rapid || 1;
  parts.push({ type: 'ring', x: m.x, y: m.y, r: 6, vr: 4 + 2 * big, life: 7, max: 7, col }); parts.push({ type: 'star', x: m.x, y: m.y, r: 14 + 8 * big, vr: 1, life: 5, max: 5, col: '255,255,230', rot: 0.5 });
  for (let i = 0; i < cnt; i++) parts.push({ type: 'ray', x: m.x, y: m.y + (i - (cnt - 1) / 2) * 5, x1: hx, y1: hy + (i - (cnt - 1) / 2) * 5, life: 4, max: 4, col: i % 2 ? '255,255,230' : col, w: 1.1 }); // tracers
  for (let i = 0; i < 3 + big * 2; i++) parts.push({ type: 'spark', x: f.x + f.facing * 10, y: GROUND - f.y - 90, vx: -f.facing * rnd(1, 3), vy: -rnd(3, 6), life: 14, max: 14, col: '255,215,120' }); // shell casings
  dustAt(f.x - f.facing * 20, big > 0); // the heels dig in
  if (res === 'block') { sparks(hx, hy, 'block'); game.shake = Math.max(game.shake, 1.5); return; }
  parts.push({ type: 'star', x: hx, y: hy, r: 18 + 8 * big, vr: 1, life: 9, max: 9, col, rot: 0.3 * n }); parts.push({ type: 'ring', x: hx, y: hy, r: 6, vr: 5 + 2 * big, life: 12, max: 12, col });
  for (let i = 0; i < 6 + n; i++) { const a = rnd(0, 6.283); parts.push({ type: 'spark', x: hx, y: hy, vx: Math.cos(a) * rnd(2, 7), vy: Math.sin(a) * rnd(2, 7), life: 12, max: 12, col }); }
  game.shake = Math.max(game.shake, 2 + big * 3 + (n >> 2));
  if (big) { game.freeze = Math.max(game.freeze, big === 2 ? 8 : 4); sfx('hitH'); } else sfx('hitL');
  if (big === 2) { for (let r = 0; r < 3; r++) parts.push({ type: 'ering', x: o.x, y: GROUND - 4, r: 8 + r * 6, vr: 7 + r * 2, life: 16 + r * 3, max: 16 + r * 3, col: r === 1 ? '255,255,255' : col }); dustAt(o.x, true); } }
function jbFxSlide(f, n, S, mf) { const age = mf - (S.su + 1); if (age < 0 || age > 8 || game.frame % 2) return; // the recoil slide: dust and speed lines behind his heels
  parts.push({ type: 'speed', x: f.x - f.facing * 14, y: GROUND - f.y - 20 - rnd(0, 30), vx: -f.facing * 5, vy: 0, life: 8, max: 8, col: JB_COL[n - 1] }); if (age % 4 === 0) dustAt(f.x - f.facing * 26, false); }
function jbStrike(f, o, S) { const mv = f.move, side = Math.sign(o.x - f.x) || f.facing, hu = hurtbox(o, false, false);
  const hit = { dmg: S.dmg, stun: S.su + (mv.active || 8) + (mv.recovery || 4) + 24, bstun: 10, gbstun: 45, push: 0, kd: !!S.kd, type: mv.type, low: S.h === 'low', overhead: false, height: S.h, hitstop: mv.hitstop, chip: mv.chip, bpush: 0, guardPop: false,
    str: 1, proj: false, gdrain: 8, rushTag: false, tech: false, label: S.lab, slash: false, iai: false, heavy: false, kdVx: S.kd ? 2 : undefined, kdVy: S.kd ? 0 : undefined, noGrace: true, launch: false, launchVy: 0, bounce: false, jbRoute: true };
  const touch = { x0: hu.x0, x1: hu.x1, y0: hu.y0, y1: hu.y1 };
  const y0 = o.y; o.y = 0; const res = applyHit(f, o, hit, side, touch, hu); o.y = y0;
  if (res === 'hit' && o.state !== 'hitstun' && o.state !== 'down' && o.state !== 'getup' && !S.kd) { o.state = 'hitstun'; o.st = 0; o.stun = S.su + 24; o.vx = 0; o.vy = 0; }
  o.juggle = false; o.kJug = false; o.bounced = false; if (S.kd && res) { o.vy = -13; o.vx = 0; o.mbAir = false; }
  if (res) { f.hitCount++; f.lastHitMf = f.mf; f.hitConnected = true; f.lastResult = res; } return res; }
function jbRelease(f, o) { const R = f.jbR; f.jbR = null; if (!R || !o) return; o.mbAir = false;
  if (o.y > 4 && (o.state === 'hitstun' || o.state === 'recover')) { o.state = 'knock'; o.vx = 0; o.vy = Math.min(o.vy || 0, 0); o.juggle = false; o.kJug = false; o.bounced = true; } }
function jbBegin(f, o, n, mv) { const S = JBS[n], R = f.jbR; if (!S || !R) return;
  mv.jbN = n; mv.label = S.lab; mv.startup = S.su; mv.active = S.ac; mv.recovery = S.rc; mv.dmg = S.dmg; mv.multi = 1; mv.hitbox = null; mv.hitFrom = null; mv.chain = null; mv.cx = null; mv.st = 0; mv.pre = 0; f.pre = 0;
  mv.manualY = true; mv.selfMove = true; mv.hfClass = null; mv.hfG = null; mv.noPush = true; mv.jbRoute = true; mv.kd = false; mv.launch = false; mv.bounce = false; mv.height = S.h; mv.f171t = null; mv.blockAdv = null; mv.advHit = null;
  mv.onFrame = null; mv.shots = null; mv.shot = null; mv.crouch = S.h === 'low'; mv.poseFn = (ff, mf) => jbPlace(S, Math.max(0, mf)).pose;
  R.n = n; R.hit = false; R.endAt = null; R.tc = S.su + 1; R.y0 = o.y;
  if (f.fd) { f.fd.su = S.su + 1; f.fd.act = mv.active; f.fd.rec = mv.recovery; f.fd.label = S.lab; } }
{ const base = startMove; startMove = function (f, mv, str, keep) {
  if (JB_ON && f && f.key === 'gunman' && jbAlive(f) && mv && !f.jbForce) { const o = other(f); f.jbR = null; jbRelease(f, o); }
  if (JB_ON && f && f.jbForce) { const R = f.jbForce; f.jbForce = null; const r = base.call(this, f, mv, str, keep); if (f.move) jbBegin(f, R.o, R.n + 1, f.move); return r; }
  const r = base.apply(this, arguments);
  if (JB_ON && f && f.key === 'gunman' && f.move && f.move.label === 'Hip Shot' && f.move.normal) f.move.chain = null; // (the route replaces his old U string)
  return r; }; }
const jbNext = R => { const N = JBS[R.n + 1]; return !!(R.buf && N && game.frame - R.buf.t <= JB_BUF && R.buf.btn === N.b && !!R.buf.ff === !!N.ff && !!R.buf.bb === !!N.bb && !!R.buf.dn === !!N.dn); }; // (1.8.3: only the RIGHT next button holds them until it comes; any other press used to do it too, an endless combo)
{ const base = restAfter; restAfter = function (f) { if (JB_ON && jbAlive(f)) return; return base.apply(this, arguments); }; }
{ const base = checkHits; checkHits = function (a, o) { if (JB_ON && a && a.key === 'gunman' && a.jbR && a.jbR.alive && a.move && a.move.jbRoute) return; return base.apply(this, arguments); }; }
{ const base = update; update = function (f, o, inp) {
  if (JB_ON && f && f.key === 'gunman' && o) {
    let R = f.jbR;
    if (!R && f.state === 'attack' && f.move && f.move.label === 'Hip Shot' && f.move.normal && f.hitConnected && (f.lastResult === 'hit' || f.lastResult === 'block') && (o.state === 'hitstun' || o.state === 'blockstun') && f.y <= 0 && !f.move.jbRoute) {
      R = f.jbR = { alive: true, o, n: 1, dir: Math.sign(o.x - f.x) || f.facing, x0: o.x, y0: o.y, hit: true, lastRes: f.lastResult, endAt: null, tc: 0 }; f.move.jbN = 1;
      if (JB_FX) parts.push({ type: 'ring', x: o.x, y: GROUND - 90, r: 10, vr: 7, life: 14, max: 14, col: JB_COL[0] }, { type: 'star', x: o.x, y: GROUND - 90, r: 20, vr: 1, life: 9, max: 9, col: JB_COL[0], rot: 0.2 }); }
    if (!R && f.state === 'attack' && f.move && f.move.label === 'Hip Shot' && inp && inp.btn) f.jbPre = { btn: inp.btn, ff: !!inp.ff, bb: !!inp.bb, dn: !!inp.down, t: game.frame };
    if (R && R.alive && !R.buf && f.jbPre && game.frame - f.jbPre.t <= 40) { R.buf = f.jbPre; f.jbPre = null; }
    if (R && R.alive && inp && inp.btn) R.buf = { btn: inp.btn, ff: !!inp.ff, bb: !!inp.bb, dn: !!inp.down, t: game.frame };
    if (R && R.alive) { const S = JBS[R.n + 1], mv0 = f.state === 'attack' && f.move && f.move.jbN === R.n ? f.move : null, B = R.buf;
      if (S && B && game.frame - B.t <= JB_BUF && R.hit && (R.n + 1 < 5 || R.lastRes === 'hit') && (!mv0 || f.mf >= mv0.startup + mv0.active + mv0.recovery - 1) && B.btn === S.b && !!B.ff === !!S.ff && !!B.bb === !!S.bb && !!B.dn === !!S.dn) {
        R.buf = null; f.jbForce = R; f.recBuf = null; const nm = normalMove(f.ch, S.shell, S.shell === 'k' ? 1 : 0, 's'); if (nm) { startMove(f, nm, S.shell === 'k' ? 1 : 0); R = f.jbR; } else f.jbForce = null; } }
    if (R && R.alive) { f.recBuf = null; if (inp && inp.btn && f.state === 'attack' && f.move && f.move.jbRoute) { inp.btn = null; inp.ff = false; inp.bb = false; inp.sup = false; inp.down = false; } }
    if (R && R.alive) { f.resting = 0; f.atkCD = 0; f.pexch = null;
      const mv = f.state === 'attack' && f.move && f.move.jbN === R.n ? f.move : null;
      if (!mv && R.endAt == null) R.endAt = game.frame;
      if ((!mv && game.frame - R.endAt > JB_WIN) || o.state === 'down' || o.state === 'attack' || o.state === 'jump' || o.state === 'getup' || (f.state !== 'attack' && f.state !== 'stand' && f.state !== 'crouch')) { f.jbR = null; jbRelease(f, o); R = null; } }
  }
  const r = base.apply(this, arguments);
  if (JB_ON && f && f.key === 'gunman' && f.jbR && f.jbR.alive && o) { const R = f.jbR, S = JBS[R.n], mv = f.state === 'attack' && f.move && f.move.jbN === R.n ? f.move : null;
    if (R.n >= 2 && mv && S) { const pl = jbPlace(S, f.mf); f.vx = 0; f.vy = 0; f.y = 0; f.facing = R.dir; f.x = clamp(o.x - R.dir * pl.dist, WALL_L, WALL_R);
      if (R.hit) { mv.active = S.ac; mv.recovery = R.gRec != null ? R.gRec : S.rc; }
      if (JB_FX) jbFxSlide(f, R.n, S, f.mf);
      if (!R.hit && f.mf === R.tc) { const res = jbStrike(f, o, S); R.hit = true; R.lastRes = res; R.gRec = null;
        if (res === 'block') R.gRec = Math.max(S.rc, JB_GLEFT - (R.n === 4 ? JB_GFIN : JB_GMIN) - S.ac);
        if (res !== 'hit' && res !== 'block') { f.jbR = null; jbRelease(f, o); return r; }
        if (JB_FX) jbFxShot(f, o, R.n, S, res); if (S.kd) { f.jbR.alive = false; f.jbR = null; o.mbAir = false; return r; } } }
    if (R.n >= 2 && mv && (o.state === 'hitstun' || o.state === 'blockstun')) { const gd = o.state === 'blockstun';
      if (gd && f.mf > R.tc) { const left = Math.max(1, mv.startup + mv.active + mv.recovery - f.mf); o.stun = (o.st || 0) + Math.max(1, left + (R.n === 4 ? JB_GFIN : JB_GMIN)); }
      else if (f.mf > R.tc && !jbNext(R)) { const left = Math.max(1, mv.startup + mv.active + mv.recovery - f.mf); o.stun = (o.st || 0) + left + JB_PLUS; }
      else o.stun = Math.max(o.stun || 0, (o.st || 0) + JB_HOLD);
      o.vx = 0; o.vy = 0; o.juggle = false; o.kJug = false;
      let q; if (f.mf < R.tc) { const e = jbEase(f.mf / Math.max(1, R.tc)); q = { d: S.opp[0][1] * e, y: R.y0 + (S.opp[0][2] - R.y0) * e }; } else q = jbOpp(S, R, f.mf - R.tc);
      o.x = clamp(R.x0 + R.dir * q.d, WALL_L, WALL_R); o.y = gd ? 0 : Math.max(0, q.y); o.mbAir = o.y > 6; R.y1 = o.y; R.x1 = o.x; }
    else if (R.n >= 2 && R.x1 != null && o.state === 'hitstun') { o.x = R.x1; o.y = R.y1; o.mbAir = o.y > 6; } }
  return r; }; }
