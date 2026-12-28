'use strict';
/* ===== Kanade: SET LIST (1.8.6), his ten-button route. Same machinery as Miles's Sprint Barrage, Lyra's Spell Route and Jesse's Lead Storm; the whole band plays, one instrument after the other. =====
     1 U Pick Slash (his normal, hit or guarded)  2 J Bass Line  3 U Up Pick  4 K Crash Accent (works on guard up to here)
     5 I Power Chord  6 → → + U Feedback  7 J Octave Run  8 ← ← + I Piano Drop  9 K Crash  10 K Finale (each needs the one before it to have HIT)
   Every step plays its whole start-up + active + recovery; its blow is applied by hand at the contact frame, `checkHits` is off while a step plays, the opponent is carried in plain hit-stun
   (no juggle, no bounce). Guarded: -10 a step, -16 after the 4th. The pictures are the ones of his moves (`knId`, js/kanade-draw.js). KR_ON = false switches it off. */
let KR_ON = true;
const KR_BUF = 36, KR_HOLD = 12, KR_WIN = 14, KR_GMIN = -10, KR_GFIN = -16, KR_GLEFT = 8, KR_PLUS = 4;
Object.assign(LABEL_JA, { 'Finale': 'フィナーレ' });
// su/ac/rc = frames, id = the move whose picture and poses it borrows, ds = distance in front of him (px), opp = [frames after contact, dx, height]
const KRS = {
  2: { b: 'lk', id: 'knJ', lab: 'Bass Line', su: 10, ac: 12, rc: 14, dmg: 20, h: 'low', shell: 'k', ds: 112, opp: [[0, 6, 0]] },
  3: { b: 'lp', id: 'knU2', lab: 'Up Pick', su: 10, ac: 12, rc: 14, dmg: 20, h: 'mid', shell: 'p', ds: 96, opp: [[0, 8, 0]] },
  4: { b: 'hk', id: 'knUK', lab: 'Crash Accent', su: 13, ac: 12, rc: 18, dmg: 34, h: 'high', shell: 'k', ds: 118, opp: [[0, 12, 0]] },
  5: { b: 'hp', id: 'knI', lab: 'Power Chord', su: 11, ac: 14, rc: 15, dmg: 26, h: 'mid', shell: 'p', ds: 130, opp: [[0, 16, 0]] },
  6: { b: 'lp', ff: 1, id: 'knWave', lab: 'Feedback', su: 17, ac: 15, rc: 16, dmg: 26, h: 'mid', shell: 'p', ds: 170, shot: 1, opp: [[0, 22, 0]] },
  7: { b: 'lk', id: 'knJ2', lab: 'Octave Run', su: 11, ac: 14, rc: 15, dmg: 22, h: 'low', shell: 'k', ds: 124, opp: [[0, 10, 0]] },
  8: { b: 'hp', bb: 1, id: 'knDrop', lab: 'Piano Drop', su: 20, ac: 16, rc: 18, dmg: 40, h: 'mid', shell: 'p', ds: 150, spot: 150, opp: [[0, 4, 0], [10, 10, 60]] },
  9: { b: 'hk', id: 'knK', lab: 'Crash', su: 12, ac: 14, rc: 16, dmg: 28, h: 'high', shell: 'k', ds: 116, opp: [[0, 10, 50], [8, 16, 16]] },
  10: { b: 'hk', id: 'knKK', lab: 'Finale', su: 16, ac: 16, rc: 22, dmg: 64, h: 'high', shell: 'k', ds: 118, kd: true, opp: [[0, 26, 30]] },
};
const krAlive = f => !!(f && f.krR && f.krR.alive);
const krEase = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 2.2);
function krOpp(S, R, mfc) { let pd = 0, py = R.y0, pt = 0, d = 0, y = py; for (const k of S.opp) { if (mfc >= k[0]) { pd = k[1]; py = k[2]; pt = k[0]; d = pd; y = py; } else { const e = krEase((mfc - pt) / Math.max(1, k[0] - pt)); return { d: pd + (k[1] - pd) * e, y: py + (k[2] - py) * e }; } } return { d, y }; }
function krPlace(S, mf) { return { pose: KND.poseAt(S.keys, Math.max(0, mf)), dist: S.ds }; }
for (const S of Object.values(KRS)) { const R = KN[S.id]; S.keys = KND.keysOf({ ...R, su: S.su, ac: S.ac, rc: S.rc }, 'knIdle'); }
/* ---- effects (drawing only): the instruments draw themselves; here only the hit ---- */
const KR_COL = { guitar: '47,230,207', bass: '91,140,255', drums: '255,138,46', piano: '255,246,226', voice: '255,143,206' };
function krFxShot(f, o, n, S, res) { const col = KR_COL[KN[S.id].w], hx = o.x - f.facing * 6, hy = GROUND - Math.max(o.y, 0) - (S.h === 'low' ? 24 : S.h === 'high' ? 116 : 82), big = S.kd ? 2 : 0;
  if (res === 'block') { sparks(hx, hy, 'block'); game.shake = Math.max(game.shake, 1.5); return; }
  parts.push({ type: 'star', x: hx, y: hy, r: 18 + 8 * big, vr: 1, life: 9, max: 9, col, rot: 0.3 * n }); parts.push({ type: 'ring', x: hx, y: hy, r: 6, vr: 5 + 2 * big, life: 12, max: 12, col });
  for (let i = 0; i < 5 + n; i++) { const a = rnd(0, 6.283); parts.push({ type: 'spark', x: hx, y: hy, vx: Math.cos(a) * rnd(2, 7), vy: Math.sin(a) * rnd(2, 7), life: 12, max: 12, col }); }
  game.shake = Math.max(game.shake, 2 + big * 3 + (n >> 2)); sfx(big ? 'hitH' : 'hitL');
  if (big) { game.freeze = Math.max(game.freeze, 8); let i = 0; for (const c of Object.values(KR_COL)) { parts.push({ type: 'ering', x: o.x, y: GROUND - 4, r: 8 + i * 5, vr: 6 + i * 1.6, life: 16 + i * 2, max: 16 + i * 2, col: c }); i++; } dustAt(o.x, true); } }
function krStrike(f, o, S) { const mv = f.move, side = Math.sign(o.x - f.x) || f.facing, hu = hurtbox(o, false, false);
  const hit = { dmg: S.dmg, stun: S.su + (mv.active || 8) + (mv.recovery || 4) + 24, bstun: 10, gbstun: 45, push: 0, kd: !!S.kd, type: mv.type, low: S.h === 'low', overhead: false, height: S.h, hitstop: mv.hitstop, chip: mv.chip, bpush: 0, guardPop: false,
    str: 1, proj: false, gdrain: 8, rushTag: false, tech: false, label: S.lab, slash: false, iai: false, heavy: false, kdVx: S.kd ? 2 : undefined, kdVy: S.kd ? 0 : undefined, noGrace: true, launch: false, launchVy: 0, bounce: false, krRoute: true };
  const touch = { x0: hu.x0, x1: hu.x1, y0: hu.y0, y1: hu.y1 };
  const y0 = o.y; o.y = 0; const res = applyHit(f, o, hit, side, touch, hu); o.y = y0;
  if (res === 'hit' && o.state !== 'hitstun' && o.state !== 'down' && o.state !== 'getup' && !S.kd) { o.state = 'hitstun'; o.st = 0; o.stun = S.su + 24; o.vx = 0; o.vy = 0; }
  o.juggle = false; o.kJug = false; o.bounced = false; if (S.kd && res) { o.vy = -13; o.vx = 0; o.mbAir = false; }
  if (res) { f.hitCount++; f.lastHitMf = f.mf; f.hitConnected = true; f.lastResult = res; } return res; }
function krRelease(f, o) { const R = f.krR; f.krR = null; if (!R || !o) return; o.mbAir = false;
  if (o.y > 4 && (o.state === 'hitstun' || o.state === 'recover')) { o.state = 'knock'; o.vx = 0; o.vy = Math.min(o.vy || 0, 0); o.juggle = false; o.kJug = false; o.bounced = true; } }
function krBegin(f, o, n, mv) { const S = KRS[n], R = f.krR; if (!S || !R) return;
  mv.krN = n; mv.label = S.lab; mv.startup = S.su; mv.active = S.ac; mv.recovery = S.rc; mv.dmg = S.dmg; mv.multi = 1; mv.hitbox = null; mv.hitFrom = null; mv.chain = null; mv.cx = null; mv.st = 0; mv.pre = 0; f.pre = 0;
  mv.manualY = true; mv.selfMove = true; mv.hfClass = null; mv.hfG = null; mv.noPush = true; mv.krRoute = true; mv.kd = false; mv.launch = false; mv.bounce = false; mv.height = S.h; mv.f171t = null; mv.blockAdv = null; mv.advHit = null;
  mv.onFrame = null; mv.shots = null; mv.shot = null; mv.crouch = S.h === 'low'; mv.knId = S.id; mv.knR = { ...KN[S.id], su: S.su, ac: S.ac, rc: S.rc }; mv.knX0 = f.x; mv.knSpot = S.spot || 300; mv.knRt = S.shot ? S.ds : 0; mv.poseFn = (ff, mf) => krPlace(S, Math.max(0, mf)).pose;
  R.n = n; R.hit = false; R.endAt = null; R.tc = S.su + 1; R.y0 = o.y;
  if (f.fd) { f.fd.su = S.su + 1; f.fd.act = mv.active; f.fd.rec = mv.recovery; f.fd.label = S.lab; } }
{ const base = startMove; startMove = function (f, mv, str, keep) {
  if (KR_ON && f && f.key === 'kanade' && krAlive(f) && mv && !f.krForce) { const o = other(f); f.krR = null; krRelease(f, o); }
  if (KR_ON && f && f.krForce) { const R = f.krForce; f.krForce = null; const r = base.call(this, f, mv, str, keep); if (f.move) krBegin(f, R.o, R.n + 1, f.move); return r; }
  const r = base.apply(this, arguments);
  return r; }; }
const krNext = R => { const N = KRS[R.n + 1]; return !!(R.buf && N && game.frame - R.buf.t <= KR_BUF && R.buf.btn === N.b && !!R.buf.ff === !!N.ff && !!R.buf.bb === !!N.bb && !!R.buf.dn === !!N.dn); }; // (1.8.3: only the RIGHT next button holds them until it comes; any other press used to do it too, an endless combo)
{ const base = restAfter; restAfter = function (f) { if (KR_ON && krAlive(f)) return; return base.apply(this, arguments); }; }
{ const base = checkHits; checkHits = function (a, o) { if (KR_ON && a && a.key === 'kanade' && a.krR && a.krR.alive && a.move && a.move.krRoute) return; return base.apply(this, arguments); }; }
{ const base = update; update = function (f, o, inp) {
  if (KR_ON && f && f.key === 'kanade' && o) {
    let R = f.krR;
    if (!R && f.state === 'attack' && f.move && f.move.label === 'Pick Slash' && f.move.normal && f.hitConnected && (f.lastResult === 'hit' || f.lastResult === 'block') && (o.state === 'hitstun' || o.state === 'blockstun') && f.y <= 0 && !f.move.krRoute) {
      R = f.krR = { alive: true, o, n: 1, dir: Math.sign(o.x - f.x) || f.facing, x0: o.x, y0: o.y, hit: true, lastRes: f.lastResult, endAt: null, tc: 0 }; f.move.krN = 1;
      }
    if (!R && f.state === 'attack' && f.move && f.move.label === 'Pick Slash' && inp && inp.btn) f.krPre = { btn: inp.btn, ff: !!inp.ff, bb: !!inp.bb, dn: !!inp.down, t: game.frame };
    if (R && R.alive && !R.buf && f.krPre && game.frame - f.krPre.t <= 40) { R.buf = f.krPre; f.krPre = null; }
    if (R && R.alive && inp && inp.btn) R.buf = { btn: inp.btn, ff: !!inp.ff, bb: !!inp.bb, dn: !!inp.down, t: game.frame };
    if (R && R.alive) { const S = KRS[R.n + 1], mv0 = f.state === 'attack' && f.move && f.move.krN === R.n ? f.move : null, B = R.buf;
      if (S && B && game.frame - B.t <= KR_BUF && R.hit && (R.n + 1 < 5 || R.lastRes === 'hit') && (!mv0 || f.mf >= mv0.startup + mv0.active + mv0.recovery - 1) && B.btn === S.b && !!B.ff === !!S.ff && !!B.bb === !!S.bb && !!B.dn === !!S.dn) {
        R.buf = null; f.krForce = R; f.recBuf = null; const nm = normalMove(f.ch, S.shell, S.shell === 'k' ? 1 : 0, 's'); if (nm) { startMove(f, nm, S.shell === 'k' ? 1 : 0); R = f.krR; } else f.krForce = null; } }
    if (R && R.alive) { f.recBuf = null; if (inp && inp.btn && f.state === 'attack' && f.move && f.move.krRoute) { inp.btn = null; inp.ff = false; inp.bb = false; inp.sup = false; inp.down = false; } }
    if (R && R.alive) { f.resting = 0; f.atkCD = 0; f.pexch = null;
      const mv = f.state === 'attack' && f.move && f.move.krN === R.n ? f.move : null;
      if (!mv && R.endAt == null) R.endAt = game.frame;
      if ((!mv && game.frame - R.endAt > KR_WIN) || o.state === 'down' || o.state === 'attack' || o.state === 'jump' || o.state === 'getup' || (f.state !== 'attack' && f.state !== 'stand' && f.state !== 'crouch')) { f.krR = null; krRelease(f, o); R = null; } }
  }
  const r = base.apply(this, arguments);
  if (KR_ON && f && f.key === 'kanade' && f.krR && f.krR.alive && o) { const R = f.krR, S = KRS[R.n], mv = f.state === 'attack' && f.move && f.move.krN === R.n ? f.move : null;
    if (R.n >= 2 && mv && S) { const pl = krPlace(S, f.mf); f.vx = 0; f.vy = 0; f.y = 0; f.facing = R.dir; f.x = clamp(o.x - R.dir * pl.dist, WALL_L, WALL_R);
      if (R.hit) { mv.active = S.ac; mv.recovery = R.gRec != null ? R.gRec : S.rc; }
      if (!R.hit && f.mf === R.tc) { const res = krStrike(f, o, S); R.hit = true; R.lastRes = res; R.gRec = null;
        if (res === 'block') R.gRec = Math.max(S.rc, KR_GLEFT - (R.n === 4 ? KR_GFIN : KR_GMIN) - S.ac);
        if (res !== 'hit' && res !== 'block') { f.krR = null; krRelease(f, o); return r; }
        krFxShot(f, o, R.n, S, res); if (S.kd) { f.krR.alive = false; f.krR = null; o.mbAir = false; return r; } } }
    if (R.n >= 2 && mv && (o.state === 'hitstun' || o.state === 'blockstun')) { const gd = o.state === 'blockstun';
      if (gd && f.mf > R.tc) { const left = Math.max(1, mv.startup + mv.active + mv.recovery - f.mf); o.stun = (o.st || 0) + Math.max(1, left + (R.n === 4 ? KR_GFIN : KR_GMIN)); }
      else if (f.mf > R.tc && !krNext(R)) { const left = Math.max(1, mv.startup + mv.active + mv.recovery - f.mf); o.stun = (o.st || 0) + left + KR_PLUS; }
      else o.stun = Math.max(o.stun || 0, (o.st || 0) + KR_HOLD);
      o.vx = 0; o.vy = 0; o.juggle = false; o.kJug = false;
      let q; if (f.mf < R.tc) { const e = krEase(f.mf / Math.max(1, R.tc)); q = { d: S.opp[0][1] * e, y: R.y0 + (S.opp[0][2] - R.y0) * e }; } else q = krOpp(S, R, f.mf - R.tc);
      o.x = clamp(R.x0 + R.dir * q.d, WALL_L, WALL_R); o.y = gd ? 0 : Math.max(0, q.y); o.mbAir = o.y > 6; R.y1 = o.y; R.x1 = o.x; }
    else if (R.n >= 2 && R.x1 != null && o.state === 'hitstun') { o.x = R.x1; o.y = R.y1; o.mbAir = o.y > 6; } }
  return r; }; }
