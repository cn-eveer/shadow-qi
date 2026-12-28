'use strict';
/* ===== Leo (key kourai): THUNDER PROCESSION (1.8.6), his ten-button route. Same machinery as Casey's Set List (js/kanade-route.js). =====
     1 U Straight Fist (his normal, hit or guarded)  2 J Shin Cutter  3 U Heavy Elbow  4 I Closing Jaws (works on guard up to here)
     5 K Falling Claw  6 → → + J Thunder Boot  7 U Straight Fist  8 I Rising Horn (lifts them)  9 K Dragon Tail  10 K Skyfall Tail (each needs the one before it to have HIT)
   Every step plays its whole start-up + active + recovery; its blow is applied by hand at the contact frame, `checkHits` is off while a step plays, the opponent is carried in plain hit-stun
   (no juggle, no bounce). Guarded: -10 a step, -16 after the 4th. The pictures are the ones of his moves (`koId`, js/kourai-draw.js). KL_ON = false switches it off.
   Until the second button is pressed, the Straight Fist stays his plain normal: U,U and U,I, the breath after a blow and the buffered press are untouched. */
let KL_ON = true;
const KL_BUF = 36, KL_HOLD = 12, KL_WIN = 14, KL_GMIN = -10, KL_GFIN = -16, KL_GLEFT = 8, KL_PLUS = 4;
Object.assign(LABEL_JA, { 'Dragon Tail': '竜尾' });
// su = the frame it hits (counted from the press), ac/rc = frames, id = the move whose picture and poses it borrows, ds = distance in front of him (px), opp = [frames after contact, how far from where they stood, height]
const KLS = {
  2: { b: 'lk', id: 'koJ', lab: 'Shin Cutter', su: 10, ac: 12, rc: 14, dmg: 30, h: 'low', shell: 'k', ds: 92, opp: [[0, 6, 0]] },
  3: { b: 'lp', id: 'koU2', lab: 'Heavy Elbow', su: 10, ac: 12, rc: 13, dmg: 30, h: 'mid', shell: 'p', ds: 82, opp: [[0, 12, 0]] },
  4: { b: 'hp', id: 'koUI', lab: 'Closing Jaws', su: 13, ac: 14, rc: 15, dmg: 46, h: 'mid', shell: 'p', ds: 172, opp: [[0, 20, 0]] },
  5: { b: 'hk', id: 'koK', lab: 'Falling Claw', su: 14, ac: 14, rc: 15, dmg: 46, h: 'mid', shell: 'k', ds: 122, opp: [[0, 26, 0]] },
  6: { b: 'lk', ff: 1, id: 'koBoot', lab: 'Thunder Boot', su: 16, ac: 15, rc: 16, dmg: 44, h: 'mid', shell: 'k', ds: 120, opp: [[0, 34, 0], [10, 46, 0]] },
  7: { b: 'lp', id: 'koU', lab: 'Straight Fist', su: 10, ac: 12, rc: 12, dmg: 34, h: 'mid', shell: 'p', ds: 98, opp: [[0, 50, 0]] },
  8: { b: 'hp', id: 'kodI', lab: 'Rising Horn', su: 13, ac: 14, rc: 15, dmg: 50, h: 'mid', shell: 'p', ds: 112, opp: [[0, 56, 10], [12, 62, 92]] },
  9: { b: 'hk', id: 'klTail', lab: 'Dragon Tail', su: 14, ac: 14, rc: 15, dmg: 46, h: 'mid', shell: 'k', ds: 138, opp: [[0, 66, 66], [10, 78, 74]] },
  10: { b: 'hk', id: 'koTail', lab: 'Skyfall Tail', su: 20, ac: 16, rc: 22, dmg: 96, h: 'mid', shell: 'k', ds: 166, kd: true, opp: [[0, 86, 6]] },
};
// step 9: the tail of the Floor Tail, its circle opened higher up, where the lifted body is (drawing only)
KO.klTail = { ...KO.kodK, low: 0, c: undefined, id: 'klTail', n: 'Dragon Tail', j: '竜尾' };
{ const up = g => function (e) { if (!g) return; const c = ctx; c.save(); c.translate(0, 108); g(e); c.restore(); }; KOD.FX.klTail = { bg: up(KOD.FX.kodK.bg), fx: up(KOD.FX.kodK.fx) }; }
const klAlive = f => !!(f && f.klR && f.klR.alive);
const klEase = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 2.2);
const klFits = (S, B) => !!(S && B && game.frame - B.t <= KL_BUF && B.btn === S.b && !!B.ff === !!S.ff && !B.bb && !B.dn);
const klGoing = f => klAlive(f) && (f.klR.n >= 2 || klFits(KLS[2], f.klR.buf)); // (the route has really started)
function klOpp(S, R, mfc) { let pd = 0, py = R.y0, pt = 0, d = 0, y = py; for (const k of S.opp) { if (mfc >= k[0]) { pd = k[1]; py = k[2]; pt = k[0]; d = pd; y = py; } else { const e = klEase((mfc - pt) / Math.max(1, k[0] - pt)); return { d: pd + (k[1] - pd) * e, y: py + (k[2] - py) * e }; } } return { d, y }; }
for (const S of Object.values(KLS)) { const R = KO[S.id]; S.R = { ...R, su: S.su, ac: S.ac, rc: S.rc }; S.keys = koKeys(S.R, 'koidle'); }
/* ---- effects (drawing only): the fist, the boot and the dragon draw themselves; here only the hit ---- */
function klFxShot(f, o, n, S, res) { const col = n & 1 ? '255,232,140' : '255,205,70', hx = o.x - f.facing * 6, hy = GROUND - Math.max(o.y, 0) - (S.h === 'low' ? 24 : 84), big = S.kd ? 2 : 0;
  if (res === 'block') { sparks(hx, hy, 'block'); game.shake = Math.max(game.shake, 1.5); return; }
  parts.push({ type: 'star', x: hx, y: hy, r: 16 + 9 * big, vr: 1, life: 9, max: 9, col, rot: 0.3 * n }); parts.push({ type: 'ring', x: hx, y: hy, r: 6, vr: 5 + 2 * big, life: 12, max: 12, col });
  for (let i = 0; i < 4 + n; i++) { const a = rnd(0, 6.283); parts.push({ type: 'spark', x: hx, y: hy, vx: Math.cos(a) * rnd(2, 7), vy: Math.sin(a) * rnd(2, 7), life: 12, max: 12, col }); }
  game.shake = Math.max(game.shake, 2 + big * 4 + (n >> 2)); sfx(big ? 'hitH' : 'hitL');
  if (big) { game.freeze = Math.max(game.freeze, 10); for (let i = 0; i < 4; i++) parts.push({ type: 'ering', x: o.x, y: GROUND - 4, r: 10 + i * 8, vr: 7 + i * 2, life: 18 + i * 2, max: 18 + i * 2, col: i & 1 ? '255,255,255' : '255,205,70' }); dustAt(o.x, true); dustAt(o.x - f.facing * 40, true); } }
function klStrike(f, o, S) { const mv = f.move, side = Math.sign(o.x - f.x) || f.facing, hu = hurtbox(o, false, false);
  const hit = { dmg: S.dmg, stun: S.su + (mv.active || 8) + (mv.recovery || 4) + 24, bstun: 10, gbstun: 45, push: 0, kd: !!S.kd, type: mv.type, low: S.h === 'low', overhead: false, height: S.h, hitstop: mv.hitstop, chip: mv.chip, bpush: 0, guardPop: false,
    str: 1, proj: false, gdrain: 8, rushTag: false, tech: false, label: S.lab, slash: false, iai: false, heavy: false, kdVx: S.kd ? 2 : undefined, kdVy: S.kd ? 0 : undefined, noGrace: true, launch: false, launchVy: 0, bounce: false, klRoute: true };
  const touch = { x0: hu.x0, x1: hu.x1, y0: hu.y0, y1: hu.y1 };
  const y0 = o.y; o.y = 0; const res = applyHit(f, o, hit, side, touch, hu); o.y = y0;
  if (res === 'hit' && o.state !== 'hitstun' && o.state !== 'down' && o.state !== 'getup' && !S.kd) { o.state = 'hitstun'; o.st = 0; o.stun = S.su + 24; o.vx = 0; o.vy = 0; }
  o.juggle = false; o.kJug = false; o.bounced = false; if (S.kd && res) { o.vy = -13; o.vx = 0; o.mbAir = false; }
  if (res) { f.hitCount++; f.lastHitMf = f.mf; f.hitConnected = true; f.lastResult = res; } return res; }
function klRelease(f, o) { const R = f.klR; f.klR = null; if (!R || !o || R.n < 2) return; o.mbAir = false;
  if (o.y > 4 && (o.state === 'hitstun' || o.state === 'recover')) { o.state = 'knock'; o.vx = 0; o.vy = Math.min(o.vy || 0, 0); o.juggle = false; o.kJug = false; o.bounced = true; } }
function klBegin(f, o, n, mv) { const S = KLS[n], R = f.klR; if (!S || !R) return;
  mv.klN = n; mv.label = S.lab; mv.startup = S.su - 1; mv.active = S.ac; mv.recovery = S.rc; mv.dmg = S.dmg; mv.multi = 1; mv.hitbox = null; mv.hitFrom = null; mv.chain = null; mv.cx = null; mv.st = 0; mv.pre = 0; f.pre = 0;
  mv.manualY = true; mv.selfMove = true; mv.hfClass = null; mv.hfG = null; mv.noPush = true; mv.klRoute = true; mv.kd = false; mv.launch = false; mv.bounce = false; mv.height = S.h; mv.f171t = null; mv.blockAdv = null; mv.advHit = null;
  mv.onFrame = null; mv.shots = null; mv.shot = null; mv.crouch = !!S.R.low; mv.noSmear = S.R.by === 'dragon'; mv.koId = S.id; mv.koR = S.R; mv.koX0 = f.x; mv.koDir = R.dir;
  mv.poseFn = (ff, mf) => KND.poseAt(S.keys, Math.max(0, mf));
  R.n = n; R.hit = false; R.endAt = null; R.tc = S.su; R.y0 = o.y; R.d0 = R.d || 0; R.g0 = Math.abs(o.x - f.x);
  if (f.fd) { f.fd.su = S.su; f.fd.act = mv.active; f.fd.rec = mv.recovery; f.fd.label = S.lab; } }
{ const base = startMove; startMove = function (f, mv, str, keep) {
  if (KL_ON && f && f.key === 'kourai' && klAlive(f) && mv && !f.klForce) klRelease(f, other(f));
  if (KL_ON && f && f.klForce) { const R = f.klForce; f.klForce = null; const r = base.call(this, f, mv, str, keep); if (f.move) klBegin(f, R.o, R.n + 1, f.move); return r; }
  return base.apply(this, arguments); }; }
const klNext = R => klFits(KLS[R.n + 1], R.buf); // (only the RIGHT next button holds them until it comes)
{ const base = restAfter; restAfter = function (f) { if (KL_ON && klGoing(f)) return; return base.apply(this, arguments); }; }
{ const base = checkHits; checkHits = function (a, o) { if (KL_ON && a && a.key === 'kourai' && klAlive(a) && a.move && a.move.klRoute) return; return base.apply(this, arguments); }; }
{ const base = update; update = function (f, o, inp) {
  if (KL_ON && f && f.key === 'kourai' && o) {
    let R = f.klR;
    if (!R && f.state === 'attack' && f.move && f.move.label === 'Straight Fist' && f.move.normal && !f.move.klRoute && f.hitConnected && (f.lastResult === 'hit' || f.lastResult === 'block') && (o.state === 'hitstun' || o.state === 'blockstun') && f.y <= 0 && o.y <= 4) {
      R = f.klR = { alive: true, o, n: 1, dir: Math.sign(o.x - f.x) || f.facing, x0: o.x, d: 0, y0: o.y, hit: true, lastRes: f.lastResult, endAt: null, tc: 0 }; f.move.klN = 1; }
    if (!R && f.state === 'attack' && f.move && f.move.label === 'Straight Fist' && inp && inp.btn) f.klPre = { btn: inp.btn, ff: !!inp.ff, bb: !!inp.bb, dn: !!inp.down, t: game.frame };
    if (R && R.alive && !R.buf && f.klPre && game.frame - f.klPre.t <= 40) { R.buf = f.klPre; f.klPre = null; }
    if (R && R.alive && inp && inp.btn) R.buf = { btn: inp.btn, ff: !!inp.ff, bb: !!inp.bb, dn: !!inp.down, t: game.frame };
    if (R && R.alive) { const S = KLS[R.n + 1], mv0 = f.state === 'attack' && f.move && f.move.klN === R.n ? f.move : null;
      if (S && R.hit && (R.n + 1 < 5 || R.lastRes === 'hit') && (!mv0 || f.mf >= mv0.startup + mv0.active + mv0.recovery - 1) && klFits(S, R.buf)) {
        const str = S.shell === 'k' ? 1 : 0; R.buf = null; f.klForce = R; f.recBuf = null; const nm = normalMove(f.ch, S.shell, str, 's'); if (nm) { startMove(f, nm, str); R = f.klR; } else f.klForce = null; } }
    if (R && R.alive && klGoing(f)) { f.recBuf = null; if (inp && inp.btn && f.state === 'attack' && f.move && f.move.klRoute) { inp.btn = null; inp.ff = false; inp.bb = false; inp.sup = false; inp.down = false; } f.resting = 0; f.atkCD = 0; f.pexch = null; }
    if (R && R.alive) { const mv = f.state === 'attack' && f.move && f.move.klN === R.n ? f.move : null;
      if (!mv && R.endAt == null) R.endAt = game.frame;
      if ((!mv && game.frame - R.endAt > KL_WIN) || o.state === 'down' || o.state === 'attack' || o.state === 'jump' || o.state === 'getup' || (f.state !== 'attack' && f.state !== 'stand' && f.state !== 'crouch')) { klRelease(f, o); R = null; } }
  }
  const r = base.apply(this, arguments);
  if (KL_ON && f && f.key === 'kourai' && klAlive(f) && f.klR.n >= 2 && o) { const R = f.klR, S = KLS[R.n], mv = f.state === 'attack' && f.move && f.move.klN === R.n ? f.move : null;
    if (mv && S) { // he stands where his blow reaches them: he closes or gives ground during the start-up; with his back to the wall it is they who are moved out
      const e = klEase(f.mf / Math.max(1, S.su - 3)), dist = R.g0 + (S.ds - R.g0) * e, want = o.x - R.dir * dist;
      f.vx = 0; f.vy = 0; f.y = 0; f.facing = R.dir; f.x = clamp(want, WALL_L, WALL_R);
      const short = (f.x - want) * R.dir; if (short > 0 && f.mf <= R.tc) R.x0 = clamp(R.x0 + R.dir * Math.min(short, 18), WALL_L - 200, WALL_R + 200);
      if (R.hit) { mv.active = S.ac; mv.recovery = R.gRec != null ? R.gRec : S.rc; }
      if (!R.hit && f.mf === R.tc) { const res = klStrike(f, o, S); R.hit = true; R.lastRes = res; R.gRec = null;
        if (res === 'block') R.gRec = Math.max(S.rc, KL_GLEFT - (R.n === 4 ? KL_GFIN : KL_GMIN) - S.ac);
        if (res !== 'hit' && res !== 'block') { klRelease(f, o); return r; }
        klFxShot(f, o, R.n, S, res); if (S.kd) { f.klR = null; o.mbAir = false; return r; } } }
    if (mv && (o.state === 'hitstun' || o.state === 'blockstun')) { const gd = o.state === 'blockstun';
      if (gd && f.mf > R.tc) { const left = Math.max(1, mv.startup + mv.active + mv.recovery - f.mf); o.stun = (o.st || 0) + Math.max(1, left + (R.n === 4 ? KL_GFIN : KL_GMIN)); }
      else if (f.mf > R.tc && !klNext(R)) { const left = Math.max(1, mv.startup + mv.active + mv.recovery - f.mf); o.stun = (o.st || 0) + left + KL_PLUS; }
      else o.stun = Math.max(o.stun || 0, (o.st || 0) + KL_HOLD);
      o.vx = 0; o.vy = 0; o.juggle = false; o.kJug = false;
      let q; if (f.mf < R.tc) { const e = klEase(f.mf / Math.max(1, R.tc)); q = { d: R.d0 + (S.opp[0][1] - R.d0) * e, y: R.y0 + (S.opp[0][2] - R.y0) * e }; } else q = klOpp(S, R, f.mf - R.tc);
      R.d = q.d; o.x = clamp(R.x0 + R.dir * q.d, WALL_L, WALL_R); o.y = gd ? 0 : Math.max(0, q.y); o.mbAir = o.y > 6; R.y1 = o.y; R.x1 = o.x; }
    else if (R.x1 != null && o.state === 'hitstun') { o.x = R.x1; o.y = R.y1; o.mbAir = o.y > 6; } }
  return r; }; }
