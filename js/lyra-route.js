'use strict';
/* ===== Lyra: SPELL ROUTE (1.7.23, owner: "10 inputs: J J U J U as a 5-hit string, + ← ← + K, then → → + K, I, K, K") =====
   Same machinery as Miles's Sprint Barrage (js/miles-barrage.js), but Lyra stays where she is and the opponent is carried in plain hit-stun in front of her.
     1 J (her own Floor Glyph; hit OR guarded arms the route)  2 J  3 U  4 J  5 U   = the 5-hit string, works when GUARDED (step 5 leaves −16 like every string finisher)
     6 ← ← + K  Grasping Hands: NOT a trap here, crystal claws reach in horizontally from in front of and from behind him (1.7.23 owner pick of style B); unblockable, but a JUMP (or any airborne opponent) avoids it
     7 → → + K Violet Fist   8 I Glyph Detonation   9 K Gravity Crush   10 K Zenith Fall (knockdown, no bounce)
   So the string is SIX hits (J J U J U ← ← K); the last four only start if step 6 HIT. If step 6 is avoided the route ends. A parried step 7 ends it too, and every step needs the one before to have hit.
   Each step plays its whole start-up + active + recovery (frame rules); the opponent is held in hit-stun (no juggle, no bounce counted). The engine's own hit check is off while a route step plays; the blow is applied by hand at the contact frame. LYR_ON = false switches it off. */
let LYR_ON = true, LYR_FX = true;
const LYR_BUF = 36, LYR_HOLD = 12, LYR_WIN = 14, LYR_GMIN = -10, LYR_PLUS = 4, // 1.7.23 owner: 'no too much plus on hit, slow if guarded properly': a step nobody has queued a follow-up for leaves +4 on hit (was +10), a guarded step -10 (was -6)
   LYR_GFIN = -16, LYR_GLEFT = 8;
Object.assign(LABEL_JA, { 'Echo Glyph': '共鳴の印', 'Echo Ripple': '共鳴の波紋', 'Echo Glyph 2': '共鳴の印 II', 'Echo Ripple 2': '共鳴の波紋 II', 'Grasping Hands': '掴む手', 'Violet Fist': '紫紺の拳', 'Glyph Detonation': '印の爆破', 'Gravity Crush': '重力圧', 'Zenith Fall': '天頂落とし' });
// b = button, ff/bk = forward/back double tap, su/ac/rc = frames, d = Lyra-to-opponent distance keys [frames after contact, distance, height]
const LYRS = {
  2: { b: 'lk', lab: 'Echo Glyph', su: 10, ac: 18, rc: 15, dmg: 10, h: 'low', shell: 'k', keep: 'floorGlyph', opp: [[0, 118, 0]] },
  3: { b: 'lp', lab: 'Echo Ripple', su: 10, ac: 18, rc: 15, dmg: 10, h: 'mid', shell: 'p', keep: 'psyFist', opp: [[0, 120, 0]] },
  4: { b: 'lk', lab: 'Echo Glyph 2', su: 10, ac: 18, rc: 15, dmg: 10, h: 'low', shell: 'k', keep: 'floorGlyph', opp: [[0, 122, 0]] },
  5: { b: 'lp', lab: 'Echo Ripple 2', su: 12, ac: 20, rc: 15, dmg: 14, h: 'mid', shell: 'p', keep: 'psyFist', opp: [[0, 124, 0]] },
  6: { b: 'hk', bk: 1, lab: 'Grasping Hands', su: 16, ac: 28, rc: 26, dmg: 18, h: 'low', shell: 'p', unbl: 1, avoid: 1, opp: [[0, 112, 0], [12, 96, 56]] },
  7: { b: 'hk', ff: 1, lab: 'Violet Fist', su: 16, ac: 28, rc: 18, dmg: 26, h: 'mid', shell: 'p', opp: [[0, 150, 56], [12, 236, 74]] },
  8: { b: 'hp', lab: 'Glyph Detonation', su: 12, ac: 24, rc: 17, dmg: 20, h: 'mid', shell: 'p', opp: [[0, 196, 70], [10, 168, 96]] },
  9: { b: 'hk', lab: 'Gravity Crush', su: 12, ac: 24, rc: 18, dmg: 14, h: 'mid', shell: 'p', opp: [[0, 150, 96], [10, 112, 62]] },
  10: { b: 'hk', lab: 'Zenith Fall', su: 16, ac: 28, rc: 22, dmg: 40, h: 'mid', shell: 'p', kd: true, opp: [[0, 112, 40]] },
};
const LYR_COL = ['103,232,249', '103,232,249', '165,243,252', '165,243,252', '94,234,212', '94,234,212', '165,243,252', '103,232,249', '224,251,255', '224,251,255']; // 1.7.23 owner picked style B (crystal): cyan / ice white
const LYR_ICE = '224,251,255';
const lyrSpike = (x, y, a, len, col, w, life) => parts.push({ type: 'ray', x, y, x1: x + Math.cos(a) * len, y1: y + Math.sin(a) * len, life: life || 12, max: life || 12, col, w: w || 1 }); // one crystal shard (a fat ray with a white core)
const lyrAlive = f => !!(f && f.lyR && f.lyR.alive);
const lyrEase = t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 2.2);
function lyrOpp(S, R, mfc) { let pd = R.d0, py = R.y0, pt = 0, d = pd, y = py; for (const k of S.opp) { if (mfc >= k[0]) { pd = k[1]; py = k[2]; pt = k[0]; d = pd; y = py; } else { const e = lyrEase((mfc - pt) / Math.max(1, k[0] - pt)); return { d: pd + (k[1] - pd) * e, y: py + (k[2] - py) * e }; } } return { d, y }; }
function lyrRelease(f, o) { const R = f.lyR; f.lyR = null; if (!R || !o) return; o.mbAir = false;
  if (o.y > 4 && (o.state === 'hitstun' || o.state === 'recover')) { o.state = 'knock'; o.vx = 0; o.vy = Math.min(o.vy || 0, 0); o.juggle = false; o.kJug = false; o.bounced = true; } }
/* ---- effects: a spell per step (drawing only) ---- */
function lyrFxStart(f, n) { const col = LYR_COL[n - 1], x = f.x + f.facing * 34, y = GROUND - f.y - 150;
  parts.push({ type: 'ring', x, y, r: 8, vr: 4 + n * 0.4, life: 10, max: 10, col }); for (let i = 0; i < 4; i++) parts.push({ type: 'spark', x, y, vx: rnd(-3, 3), vy: rnd(-4, 1), life: 12, max: 12, col }); sfx('select'); }
function lyrHands(f, o, R, S, mf) { // step 6 (owner: 'hands from forward and backward, not from below'): two crystal claws reach in at chest height, one from Lyra's side and one from behind him, and close on him
  const k = Math.min(1, Math.max(0, (mf - 2) / Math.max(1, S.su - 2))), e = lyrEase(k), col = LYR_COL[5], cx = f.x + R.dir * R.hd, cy = GROUND - 58;
  for (const side of [-1, 1]) { const tipX = cx + side * (112 - 92 * e), face = side > 0 ? Math.PI : 0; // face = the way the claw reaches (toward him)
    parts.push({ type: 'ray', x: tipX + side * 74, y: cy, x1: tipX + side * 8, y1: cy, life: 2, max: 2, col, w: 1.1 }); // forearm
    parts.push({ type: 'ray', x: tipX + side * 10, y: cy - 8, x1: tipX + side * 10, y1: cy + 8, life: 2, max: 2, col: LYR_ICE, w: 1.6 }); // palm
    for (let i = -2; i <= 2; i++) { const a = face + i * (0.34 - 0.2 * k), len = 34 - 8 * k; parts.push({ type: 'ray', x: tipX + side * 6, y: cy + i * 5, x1: tipX + side * 6 + Math.cos(a) * len, y1: cy + i * 5 + Math.sin(a) * len, life: 2, max: 2, col: i % 2 ? col : LYR_ICE, w: 1.2 }); } }
  if (mf % 3 === 0) parts.push({ type: 'ring', x: cx, y: cy, r: 40 - 22 * k, vr: -2, life: 8, max: 8, col }); }
/* ---- sustained spell during the ACTIVE frames (1.7.23, owner: 'not fancy, active frames short'): the blow lands on the contact frame, the spell keeps playing until the active frames end ---- */
function lyrFxSustain(f, o, n, S, mf) { const age = mf - (S.su + 1); if (age <= 0 || age > S.ac) return; const col = LYR_COL[n - 1], hx = o.x - f.facing * 4, hy = GROUND - Math.max(o.y, 0) - (S.h === 'low' ? 22 : 74), k = age / S.ac, fin = n === 10;
  if (age % 2 === 0) parts.push({ type: 'ring', x: hx, y: hy, r: 46 * (1 - k) + 8, vr: -2.4, life: 7, max: 7, col: age % 4 ? LYR_ICE : col });
  if (age % 3 === 0) { const a = rnd(0, 6.283), d = 34 + 22 * (1 - k); lyrSpike(hx + Math.cos(a) * d, hy + Math.sin(a) * d, a + Math.PI, 26 + 16 * (1 - k), age % 2 ? col : LYR_ICE, 1, 8); }
  if (age % 4 === 0) parts.push({ type: 'spark', x: hx, y: hy, vx: rnd(-5, 5), vy: rnd(-6, 1), life: 12, max: 12, col });
  if (n === 2 || n === 4) { if (age % 3 === 0) parts.push({ type: 'ering', x: o.x + rnd(-30, 30), y: GROUND - 4, r: 6, vr: 3, life: 10, max: 10, col }); }
  if (n === 3 || n === 5) { const tx = f.x + f.facing * 34, ty = GROUND - f.y - 150; if (age % 2 === 0) parts.push({ type: 'ray', x: tx, y: ty, x1: hx + rnd(-14, 14), y1: hy + rnd(-18, 18), life: 4, max: 4, col: LYR_ICE, w: 0.8 }); }
  if (n === 6) for (const side of [-1, 1]) if (age % 2 === 0) lyrSpike(hx + side * (40 - 22 * k), hy + rnd(-12, 12), side > 0 ? Math.PI : 0, 30, col, 1.1, 5);
  if (n === 7) { const x = hx - f.facing * 30 + f.facing * age * 7; parts.push({ type: 'ray', x, y: hy - 10, x1: x + f.facing * 46, y1: hy - 10, life: 4, max: 4, col, w: 1.2 }); parts.push({ type: 'ray', x, y: hy + 12, x1: x + f.facing * 46, y1: hy + 12, life: 4, max: 4, col: LYR_ICE, w: 0.8 }); }
  if (n === 8 && age % 3 === 0) for (let i = 0; i < 6; i++) { const a = i * 1.047 + age * 0.2; lyrSpike(hx, hy, a, 38 + 24 * k, i % 2 ? LYR_ICE : col, 1, 6); }
  if (n === 9 && age % 4 === 0) for (const side of [-1, 1]) lyrSpike(hx + side * (86 - 60 * k), hy, side > 0 ? Math.PI : 0, 54, col, 2, 6);
  if (fin) { if (age % 3 === 0) { parts.push({ type: 'ray', x: hx, y: hy - 190, x1: hx, y1: hy, life: 5, max: 5, col: LYR_ICE, w: 2.2 }); parts.push({ type: 'ering', x: o.x, y: GROUND - 4, r: 10, vr: 7, life: 12, max: 12, col }); } if (age % 6 === 0) game.shake = Math.max(game.shake, 5); } }
/* an orbiting crystal halo around Lyra for as long as the route lives (drawing only) */
function lyrHalo(f, R) { if (game.frame % 2) return; const t = game.frame * 0.12, cx = f.x, cy = GROUND - f.y - 78, col = LYR_COL[Math.min(9, R.n - 1)];
  for (let i = 0; i < 3; i++) { const a = t + i * 2.094, x = cx + Math.cos(a) * 46, y = cy + Math.sin(a) * 20 - 6; lyrSpike(x, y, a + 1.57, 14, i % 2 ? LYR_ICE : col, 0.9, 5); } }
function lyrFxHit(f, o, n, S, res) { const col = LYR_COL[n - 1], hx = o.x - f.facing * 4, hy = GROUND - Math.max(o.y, 0) - (S.h === 'low' ? 22 : 74);
  if (res === 'block') { sparks(hx, hy, 'block'); parts.push({ type: 'ring', x: hx, y: hy, r: 8, vr: 5, life: 10, max: 10, col: '170,210,255' }); game.shake = Math.max(game.shake, 1.5); return; }
  const fin = n === 10, big = n === 6 || n === 7 || n === 8, k = fin ? 3 : big ? 1.6 : 1;
  if (n === 2 || n === 4) { parts.push({ type: 'ering', x: o.x, y: GROUND - 4, r: 8, vr: 6, life: 14, max: 14, col });
    const m = n === 2 ? 5 : 8; for (let i = 0; i < m; i++) { const a = -Math.PI / 2 + (i - (m - 1) / 2) * (n === 2 ? 0.16 : 0.3); lyrSpike(o.x + (i - (m - 1) / 2) * (n === 2 ? 11 : 9), GROUND - 2, a, 30 + (n === 2 ? 22 : 16) * (1 - Math.abs(i - (m - 1) / 2) / m), i % 2 ? LYR_ICE : col, 1.3, 14); } } // crystal spikes burst from the floor
  else if (n === 3 || n === 5) { const m = n === 3 ? 3 : 5, tx = f.x + f.facing * 34, ty = GROUND - f.y - 150; // 3 / 5 crystal shards fly from the staff tip
    for (let i = 0; i < m; i++) parts.push({ type: 'ray', x: tx, y: ty, x1: hx, y1: hy + (i - (m - 1) / 2) * 7, life: 6, max: 6, col: i % 2 ? LYR_ICE : col, w: 0.9 });
    parts.push({ type: 'star', x: hx, y: hy, r: 16 * k, vr: 1, life: 8, max: 8, col: LYR_ICE, rot: 0.3 * n }); }
  else if (n === 6) { for (const side of [-1, 1]) for (let i = -2; i <= 2; i++) lyrSpike(hx + side * 40, hy + i * 6, side > 0 ? Math.PI + i * 0.12 : i * 0.12, 36, i % 2 ? LYR_ICE : col, 1.1, 10); // the claws snap shut
    parts.push({ type: 'star', x: hx, y: hy, r: 24 * k, vr: 1, life: 9, max: 9, col, rot: 0.3 * n }); }
  else parts.push({ type: 'star', x: hx, y: hy, r: 24 * k, vr: 1, life: 9, max: 9, col, rot: 0.3 * n });
  parts.push({ type: 'ring', x: hx, y: hy, r: 6, vr: 5 + 2 * k, life: 12, max: 12, col });
  for (let i = 0; i < 6 + n; i++) { const a = rnd(0, 6.283); parts.push({ type: 'spark', x: hx, y: hy, vx: Math.cos(a) * rnd(2, 7 + k), vy: Math.sin(a) * rnd(2, 7 + k), life: 12, max: 12, col }); }
  if (n === 7) { for (let i = 0; i < 7; i++) parts.push({ type: 'ray', x: hx - f.facing * 20, y: hy + (i - 3) * 9, x1: hx + f.facing * (70 + i * 6), y1: hy + (i - 3) * 9, life: 6, max: 6, col, w: 1.2 }); }
  if (n === 8) { for (let i = 0; i < 16; i++) { const a = i * 0.3927; lyrSpike(hx, hy, a, 44 + (i % 3) * 22, i % 2 ? LYR_ICE : col, 1.2, 12); } parts.push({ type: 'ering', x: o.x, y: GROUND - 4, r: 10, vr: 8, life: 16, max: 16, col }); }
  if (n === 9) { for (const side of [-1, 1]) { lyrSpike(hx + side * 92, hy, side > 0 ? Math.PI : 0, 70, col, 2.4, 9); lyrSpike(hx + side * 70, hy, side > 0 ? Math.PI : 0, 56, LYR_ICE, 1.2, 9); } // two crystal prisms slam in from the sides
    parts.push({ type: 'ring', x: hx, y: hy, r: 80, vr: -7, life: 12, max: 12, col }); parts.push({ type: 'ring', x: hx, y: hy, r: 50, vr: -4, life: 12, max: 12, col: '255,255,255' }); }
  game.shake = Math.max(game.shake, fin ? 12 : n === 6 ? 6 : 2 + (n >> 2));
  if (n === 6) { game.freeze = Math.max(game.freeze, 4); sfx('hitH'); }
  if (fin) { game.freeze = Math.max(game.freeze, 8); sfx('hitH'); lyrSpike(o.x, GROUND - 420, Math.PI / 2, 420, col, 3.2, 8); lyrSpike(o.x, GROUND - 360, Math.PI / 2, 360, LYR_ICE, 1.6, 8); 
    for (let i = 0; i < 14; i++) lyrSpike(o.x + rnd(-14, 14), GROUND - 6, -Math.PI / 2 + rnd(-1.15, 1.15), rnd(40, 110), i % 2 ? LYR_ICE : col, 1.2, 16); parts.push({ type: 'lbeam', x: o.x, w: 34, life: 12, max: 12 }); for (let r = 0; r < 3; r++) parts.push({ type: 'ering', x: o.x, y: GROUND - 4, r: 8 + r * 6, vr: 7 + r * 2, life: 16 + r * 3, max: 16 + r * 3, col: r === 1 ? '255,255,255' : col }); dustAt(o.x, true);
    for (let i = 0; i < 18; i++) parts.push({ type: 'spark', x: o.x + rnd(-30, 30), y: GROUND - rnd(0, 40), vx: rnd(-6, 6), vy: -rnd(2, 9), life: 18, max: 18, col: i % 2 ? '255,230,255' : '190,150,255' }); }
  else sfx(big ? 'hitH' : 'hitL'); }
function lyrStrike(f, o, S) { // the blow of a step, applied by hand
  const mv = f.move, side = Math.sign(o.x - f.x) || f.facing, hu = hurtbox(o, false, false);
  const hit = { dmg: S.dmg, stun: S.su + (mv.active || 8) + (mv.recovery || 4) + 24, bstun: 10, gbstun: 45, push: 0, kd: !!S.kd, type: mv.type, low: S.h === 'low', overhead: false, height: S.h, hitstop: mv.hitstop, chip: mv.chip, bpush: 0, guardPop: false,
    str: 1, proj: false, gdrain: 8, rushTag: false, tech: false, label: S.lab, slash: false, iai: false, heavy: false, kdVx: S.kd ? 2 : undefined, kdVy: S.kd ? 0 : undefined, noGrace: true, launch: false, launchVy: 0, bounce: false, unblockable: !!S.unbl, lyRoute: true };
  const touch = { x0: hu.x0, x1: hu.x1, y0: hu.y0, y1: hu.y1 };
  const y0 = o.y; o.y = 0; const res = applyHit(f, o, hit, side, touch, hu); o.y = y0;
  if (res === 'hit' && o.state !== 'hitstun' && o.state !== 'down' && o.state !== 'getup' && !S.kd) { o.state = 'hitstun'; o.st = 0; o.stun = S.su + 24; o.vx = 0; o.vy = 0; }
  o.juggle = false; o.kJug = false; o.bounced = false;
  if (S.kd && res) { o.vy = -13; o.vx = 0; o.mbAir = false; }
  if (res) { f.hitCount++; f.lastHitMf = f.mf; f.hitConnected = true; f.lastResult = res; }
  return res; }
function lyrBegin(f, o, n, mv) { const S = LYRS[n], R = f.lyR; if (!S || !R) return;
  mv.lyN = n; mv.label = S.lab; mv.startup = S.su; mv.active = S.ac; mv.recovery = S.rc; mv.dmg = S.dmg; mv.multi = 1; mv.hitbox = null; mv.hitFrom = null; mv.chain = null; mv.cx = null; mv.st = 0; mv.pre = 0; f.pre = 0;
  mv.manualY = true; mv.selfMove = true; mv.hfClass = null; mv.hfG = null; mv.noPush = true; mv.lyRoute = true; mv.kd = false; mv.launch = false; mv.bounce = false; mv.height = S.h; mv.f171t = null; mv.blockAdv = null; mv.advHit = null;
  for (const k of ['psyFist', 'giantFist', 'groundBurst', 'floorGlyph', 'lyNear', 'lyWide']) if (k !== S.keep) mv[k] = null; // (only the step's own circle is drawn; no other spell)
  R.n = n; R.d0 = Math.abs(o.x - f.x); R.hd = clamp(R.d0, 90, 140); R.y0 = o.y; R.hit = false; R.endAt = null; R.tc = S.su + 1;
  if (f.fd) { f.fd.su = S.su + 1; f.fd.act = mv.active; f.fd.rec = mv.recovery; f.fd.label = S.lab; }
  if (LYR_FX) lyrFxStart(f, n); }
{ const base = startMove; startMove = function (f, mv, str, keep) {
  if (LYR_ON && f && f.key === 'psychic' && lyrAlive(f) && mv && !f.lyForce) { const o = other(f); f.lyR = null; lyrRelease(f, o); }
  if (LYR_ON && f && f.lyForce) { const R = f.lyForce; f.lyForce = null; const r = base.call(this, f, mv, str, keep); if (f.move) lyrBegin(f, R.o, R.n + 1, f.move); return r; }
  const r = base.apply(this, arguments);
  if (LYR_ON && f && f.key === 'psychic' && f.move && f.move.label === 'Floor Glyph' && f.move.normal) f.move.chain = null; // (the J is the route's opener: her old J strings are replaced by it)
  return r; }; }
const lyrNext = R => { const N = LYRS[R.n + 1]; return !!(R.buf && N && game.frame - R.buf.t <= LYR_BUF && R.buf.btn === N.b && !!R.buf.ff === !!N.ff && !!R.buf.bb === !!N.bk); }; // (1.8.3: only the RIGHT next button holds them until it comes; any other press used to do it too, an endless combo)
{ const base = restAfter; restAfter = function (f) { if (LYR_ON && lyrAlive(f)) return; return base.apply(this, arguments); }; }
{ const base = checkHits; checkHits = function (a, o) { if (LYR_ON && a && a.key === 'psychic' && a.lyR && a.lyR.alive && a.move && a.move.lyRoute) return; return base.apply(this, arguments); }; } // (a route step is hit by hand, never by the engine's own spell boxes)
{ const base = update; update = function (f, o, inp) {
  if (LYR_ON && f && f.key === 'psychic' && o) {
    let R = f.lyR;
    if (!R && f.state === 'attack' && f.move && f.move.label === 'Floor Glyph' && f.move.normal && f.hitConnected && (f.lastResult === 'hit' || f.lastResult === 'block') && (o.state === 'hitstun' || o.state === 'blockstun') && f.y <= 0 && !f.move.lyRoute) {
      R = f.lyR = { alive: true, o, n: 1, dir: Math.sign(o.x - f.x) || f.facing, y0: o.y, hit: true, lastRes: f.lastResult, endAt: null, tc: 0, d0: Math.abs(o.x - f.x), hd: 110 }; f.move.lyN = 1;
      if (LYR_FX) parts.push({ type: 'ring', x: o.x, y: GROUND - 70, r: 10, vr: 7, life: 14, max: 14, col: LYR_COL[0] }, { type: 'star', x: o.x, y: GROUND - 70, r: 20, vr: 1, life: 9, max: 9, col: LYR_COL[0], rot: 0.2 }); }
    if (!R && f.state === 'attack' && f.move && f.move.label === 'Floor Glyph' && inp && inp.btn) f.lyPre = { btn: inp.btn, ff: !!inp.ff, bb: !!inp.bb, t: game.frame };
    if (R && R.alive && !R.buf && f.lyPre && game.frame - f.lyPre.t <= 40) { R.buf = f.lyPre; f.lyPre = null; }
    if (R && R.alive && inp && inp.btn) R.buf = { btn: inp.btn, ff: !!inp.ff, bb: !!inp.bb, t: game.frame };
    if (R && R.alive) { const S = LYRS[R.n + 1], mv0 = f.state === 'attack' && f.move && f.move.lyN === R.n ? f.move : null, B = R.buf;
      if (S && B && game.frame - B.t <= LYR_BUF && R.hit && (R.n + 1 < 7 || R.lastRes === 'hit') && (!mv0 || f.mf >= mv0.startup + mv0.active + mv0.recovery - 1) && B.btn === S.b && !!B.ff === !!S.ff && !!B.bb === !!S.bk) {
        R.buf = null; f.lyForce = R; f.recBuf = null; const nm = normalMove(f.ch, S.shell, 0, 's'); if (nm) { startMove(f, nm, 0); R = f.lyR; } else f.lyForce = null; } }
    if (R && R.alive) { f.recBuf = null; if (inp && inp.btn && f.state === 'attack' && f.move && f.move.lyRoute) { inp.btn = null; inp.ff = false; inp.bb = false; inp.sup = false; } }
    if (R && R.alive) { f.resting = 0; f.atkCD = 0; f.pexch = null;
      const mv = f.state === 'attack' && f.move && f.move.lyN === R.n ? f.move : null;
      if (!mv && R.endAt == null) R.endAt = game.frame;
      if ((!mv && game.frame - R.endAt > LYR_WIN) || o.state === 'down' || o.state === 'attack' || o.state === 'jump' || o.state === 'getup' || (f.state !== 'attack' && f.state !== 'stand' && f.state !== 'crouch')) { f.lyR = null; lyrRelease(f, o); R = null; } }
  }
  const r = base.apply(this, arguments);
  if (LYR_ON && f && f.key === 'psychic' && f.lyR && f.lyR.alive && o) { const R = f.lyR, S = LYRS[R.n], mv = f.state === 'attack' && f.move && f.move.lyN === R.n ? f.move : null;
    if (R.n >= 2 && mv && S) { f.vx = 0; f.vy = 0; f.y = 0; f.facing = R.dir;
      if (R.hit) { mv.active = S.ac; mv.recovery = R.gRec != null ? R.gRec : S.rc; }
      if (LYR_FX && R.n === 6 && !R.hit && f.mf <= S.su) lyrHands(f, o, R, S, f.mf);
      if (LYR_FX && R.hit) lyrFxSustain(f, o, R.n, S, f.mf);
      if (LYR_FX) lyrHalo(f, R);
      if (!R.hit && f.mf === R.tc) { let res;
        if (S.avoid && (o.y > 12 || o.state === 'jump')) res = null; // Grasping Hands: a jump avoids it (the route ends here, the last four steps never start)
        else res = lyrStrike(f, o, S);
        R.hit = true; R.lastRes = res; R.gRec = null;
        if (res === 'block') R.gRec = Math.max(S.rc, LYR_GLEFT - (R.n === 5 ? LYR_GFIN : LYR_GMIN) - S.ac);
        if (res !== 'hit' && res !== 'block') { f.lyR = null; lyrRelease(f, o); return r; }
        if (LYR_FX) lyrFxHit(f, o, R.n, S, res); if (S.kd) { f.lyR.alive = false; f.lyR = null; o.mbAir = false; return r; } } }
    if (R.n >= 2 && mv && (o.state === 'hitstun' || o.state === 'blockstun')) { const gd = o.state === 'blockstun';
      if (gd && f.mf > R.tc) { const left = Math.max(1, mv.startup + mv.active + mv.recovery - f.mf); o.stun = (o.st || 0) + Math.max(1, left + (R.n === 5 ? LYR_GFIN : LYR_GMIN)); }
      else if (f.mf > R.tc && !lyrNext(R)) { const left = Math.max(1, mv.startup + mv.active + mv.recovery - f.mf); o.stun = (o.st || 0) + left + LYR_PLUS; } // (no follow-up queued: the hit plus is +4, they are not held until the next press)
      else o.stun = Math.max(o.stun || 0, (o.st || 0) + LYR_HOLD);
      o.vx = 0; o.vy = 0; o.juggle = false; o.kJug = false;
      let q; if (f.mf < R.tc) { const e = lyrEase(f.mf / Math.max(1, R.tc)), k0 = S.opp[0]; q = { d: R.d0 + (k0[1] - R.d0) * e, y: R.y0 + (k0[2] - R.y0) * e }; } else q = lyrOpp(S, R, f.mf - R.tc);
      o.x = clamp(f.x + R.dir * q.d, WALL_L, WALL_R); o.y = gd ? 0 : Math.max(0, q.y); o.mbAir = o.y > 6; R.y1 = o.y; R.x1 = o.x; }
    else if (R.n >= 2 && R.x1 != null && (o.state === 'hitstun')) { o.x = R.x1; o.y = R.y1; o.mbAir = o.y > 6; } }
  return r; }; }
