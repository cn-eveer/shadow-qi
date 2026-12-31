'use strict';
/* ================= throws (1.8.4, owner: 'the throw animation to be smooth', 'every throw should be avoidable when guarded low or crouched') =================
   (1) CROUCHING BEATS A THROW: whoever crouches, guards low or is in a crouching move is not caught by any throw (U + I of all 13, Don: Trunk Seize, Hohen's
       Orbit Clutch, Golem Walk and Lunge Grab, Mirai's Air Catch has its own rule in js/hits.js). A blow that belongs to a hold already on them (Golem Slam, Golem Heave) still lands.
       Not a throw: Lyra's Grasping Hands (a spell of her route: jump it).
   (1b) JUMPING BEATS A THROW: nobody in the air is caught (Mirai's Air Catch is the exception).
   (2) U + I IS A REAL THROW: once it catches, the victim is HELD: pulled in, lifted, turned and let go (TH_WAY, one way per fighter in TH_OF), his hands stay on them
       (two-bone reach to the chest and the hips), the crash comes when they land. Damage and the knockdown advantage are what they were (TH_CUT).
       Victim keys: [frame, px in front of the thrower, height of the hips, degrees (90 = flat on the back, -270 = the same after a turn over the head)]. */
let TH_ON = true, TH_DUCK = true;
const thDucks = d => d.wakeThr > 0 || d.y <= 12 && (d.state === 'crouch' || !!(d.inp && d.inp.down && ['stand', 'walk', 'guard', 'blockstun', 'recover', 'land'].includes(d.state)) || !!(d.state === 'attack' && d.move && d.move.crouch && !d.move.super));
const TH_HELD = new Set(['Golem Slam', 'Golem Heave']); // (the end of a hold)
const thIsThrow = (a, h) => { const m = a && a.state === 'attack' && a.move; return !!(h.grab || (m && !h.proj && (m.grab || m.kGrab || m.id === 'urBackThrust'))) && !TH_HELD.has(h.label) && !(m && (m.airCatch || m.super)) && !h.superHit; };

const TH_LEG = { reach: { t: 32, hd: -10, l1u: 62, l1l: 10, l2u: -34, l2l: -30 }, clinch: { t: 6, hd: 0, l1u: 48, l1l: -14, l2u: -14, l2l: -58 }, squat: { t: 20, hd: -10, l1u: 72, l1l: -30, l2u: 0, l2l: -78 },
  load: { t: 36, hd: -12, l1u: 66, l1l: -28, l2u: 2, l2l: -66 }, heave: { t: 50, hd: -20, l1u: 46, l1l: -8, l2u: -18, l2l: -38 }, bow: { t: 62, hd: -30, l1u: 68, l1l: -14, l2u: -30, l2l: -66 },
  press: { t: -6, hd: 4, l1u: 20, l1l: 2, l2u: -20, l2l: -8 }, wind: { t: -20, hd: 14, l1u: 36, l1l: 6, l2u: -20, l2l: -24 }, hurl: { t: 40, hd: -18, l1u: 58, l1l: 2, l2u: -36, l2l: -44 }, back: { t: -34, hd: 24, l1u: 44, l1l: 14, l2u: -12, l2l: -40 },
  call: { t: -4, hd: 0, l1u: 16, l1l: 0, l2u: -16, l2l: -10 }, cast: { t: 22, hd: -8, l1u: 34, l1l: -4, l2u: -26, l2l: -34 } };
const TH_WAY = {
  hip:   { rel: 22, vx: 4, vy: -3, grip: 1, v: [[5, 46, 68, 8], [10, 32, 94, -70], [15, 34, 126, -165], [19, 72, 88, -235], [22, 92, 34, -270]], a: [[0, 'reach'], [5, 'clinch'], [10, 'load'], [15, 'heave'], [21, 'bow'], [27, 'bow']] },
  high:  { rel: 23, vx: 9, vy: 2, grip: 1, v: [[6, 44, 64, 10], [13, 12, 166, 84], [18, -4, 170, 92], [23, 62, 146, 92]], a: [[0, 'reach'], [6, 'squat'], [13, 'press'], [18, 'wind'], [23, 'hurl'], [28, 'hurl']] },
  slam:  { rel: 21, vx: 2, vy: -3, grip: 1, v: [[5, 48, 68, 4], [11, 46, 124, 10], [15, 44, 130, 22], [21, 84, 22, 90]], a: [[0, 'reach'], [5, 'squat'], [11, 'press'], [15, 'wind'], [21, 'bow'], [28, 'bow']] },
  sling: { rel: 25, vx: 10, vy: 2, grip: 1, v: [[5, 48, 70, 10], [10, 14, 146, -50], [15, -52, 104, -105], [20, 10, 152, -20], [25, 72, 112, 88]], a: [[0, 'reach'], [5, 'clinch'], [10, 'press'], [15, 'back'], [20, 'press'], [25, 'hurl'], [30, 'hurl']] },
  jet:   { rel: 24, vx: 6, vy: -5, grip: 1, fx: 'jet', v: [[5, 46, 70, 10], [10, 40, 120, -60], [14, 26, 164, -180], [19, 50, 172, -300], [24, 76, 104, -270]], a: [[0, 'reach'], [5, 'squat'], [10, 'press'], [14, 'wind'], [19, 'press'], [24, 'hurl'], [29, 'hurl']] },
  crowd: { rel: 28, vx: 9, vy: 2, grip: 1, v: [[5, 46, 66, 10], [10, 4, 160, 84], [15, -50, 172, 94], [19, -74, 164, 88], [23, -30, 176, 92], [28, 66, 140, 92]], a: [[0, 'reach'], [5, 'squat'], [10, 'press'], [15, 'call'], [23, 'wind'], [28, 'hurl'], [33, 'hurl']] },
  jaws:  { rel: 26, vx: 2, vy: -6, grip: 0, v: [[5, 118, 70, 6], [14, 130, 150, 62], [19, 130, 152, 64], [22, 172, 138, 74], [24, 206, 92, 84], [26, 226, 30, 90]], a: [[0, 'reach'], [5, 'call'], [19, 'call'], [26, 'cast'], [32, 'cast']] }, // (the dragon's jaws carry them over: js/kourai-draw.js)
  float: { rel: 23, vx: 2, vy: -6, grip: 0, fx: 'psy', v: [[6, 92, 86, 14], [14, 98, 150, 46], [19, 98, 158, 74], [23, 112, 34, 90]], a: [[0, 'reach'], [5, 'call'], [18, 'call'], [23, 'cast'], [29, 'cast']] } };
const TH_OF = { ninja: 'hip', kagu: 'hip', staff: 'sling', miles: 'sling', kanade: 'crowd', kourai: 'jaws', gunman: 'slam', salary: 'slam', brawler: 'high', paladin: 'high', kappa: 'high', mirai: 'jet', psychic: 'float' };
const TH_CUT = { ninja: 13, kagu: 13, paladin: 32, kappa: 32, brawler: 24, staff: 29, miles: 29, kanade: 24, kourai: 24, mirai: 20, psychic: 13, gunman: 9, salary: 9 }; // (frames taken off their time on the floor: the hold is part of the old knockdown time)
const thEase = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
const thOf = a => { const T = a && a.th; return T && a.state === 'attack' && a.move === T.mv ? T : null; };
function thKey(K, t) { let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const A = K[i], B = K[Math.min(i + 1, K.length - 1)]; return [A, B, B === A ? 0 : thEase((t - A[0]) / (B[0] - A[0]))]; }
function thPos(a, T) { const W = TH_WAY[T.way], s = a.ch.scale || 1, dir = T.dir, t = Math.min(a.mf - T.t0, W.rel), K = [[0, T.dx / s, T.h / s, 0], ...W.v], [A, B, k] = thKey(K, t), m = n => A[n] + (B[n] - A[n]) * k; // (smooth between the keys)
  return { x: Math.max(WALL_L, Math.min(WALL_R, a.x + dir * m(1) * s)), h: m(2) * s, r: m(3) }; }
const thHu = (r, s) => (18 + 50 * Math.abs(Math.cos(r * Math.PI / 180))) * s; // (how high the hips are over the lowest point: standing 68, flat 18)
function thPut(a, d, T) { const P = thPos(a, T), hu = thHu(P.r, d.ch.scale || 1); d.x = P.x; d.y = Math.max(1, P.h - hu); d.vx = d.vy = 0; d.thR = P.r; d.thH = P.h; }

{ const base = applyHit; applyHit = function (a, d, h) {
    if (TH_DUCK && h && a && d && a !== d && thIsThrow(a, h) && thDucks(d)) return null; // (1)
    if (TH_DUCK && h && a && d && a !== d && d.y > 0 && (thIsThrow(a, h) || h.label === 'Sky Grip') && !(d.state === 'knock' || d.juggle || d.kJug)) return null; // (1b: a throw misses whoever is off the floor; only Mirai's Air Catch takes a jumper. Hohen's Sky Grip still catches someone already juggled)
    const mv = a && a.state === 'attack' && a.move, own = TH_ON && mv && mv.kGrab && !h.proj && TH_OF[a.key] && !(a.th && a.th.mv === mv), x0 = d && d.x, r = base.apply(this, arguments);
    if (own && r === 'hit' && d.state === 'knock') { const dir = Math.sign(x0 - a.x) || a.facing; a.th = { mv, t0: a.mf, dir, dx: Math.abs(x0 - a.x), h: 68 * (d.ch.scale || 1), way: TH_OF[a.key], d, p0: a.pose, done: false };
      d.thBy = a; d.thS = 1; d.thR = 0; d.thT = 0; d.flash = 0; d.vx = d.vy = 0; d.y = 1; if (game.freeze > 6) game.freeze = 6; mv.active = Math.max(1, a.mf - mv.startup); mv.recovery = Math.max(mv.recovery, TH_WAY[a.th.way].rel + 9); }
    return r; }; }
{ const base = update; update = function (f, o) {
    const T = f && f.thBy && f.state === 'knock' ? thOf(f.thBy) : null;
    if (f && f.thS === 1 && T && !T.done) { const a = f.thBy; thPut(a, f, T); const r = base.apply(this, arguments); if (f.state !== 'knock') { T.done = true; f.thS = 0; return r; }
      thPut(a, f, T); const W = TH_WAY[T.way]; f.thT = a.mf - T.t0; thFX(a, f, W, f.thT);
      if (a.mf - T.t0 >= W.rel) { T.done = true; f.thS = 2; f.vx = T.dir * W.vx; f.vy = W.vy; f.juggle = false; sfx('whoosh'); } return r; }
    if (f && f.thS === 1) { f.thS = 2; f.vy = Math.min(f.vy || 0, 0); } // (the thrower was hit: they drop)
    const r = base.apply(this, arguments);
    if (f && f.thS === 2 && f.state !== 'knock') { if (f.state === 'down') { f.st += TH_CUT[f.thBy && f.thBy.key] || 0; f.thS = 3; f.thL = game.frame; const gy = GROUND; dustAt(f.x - 26, true); dustAt(f.x + 26, true);
        parts.push({ type: 'ering', x: f.x, y: gy, r: 12, vr: 10, life: 16, max: 16, col: '255,225,170' }, { type: 'ering', x: f.x, y: gy, r: 4, vr: 5, life: 18, max: 18, col: '255,255,240' });
        for (let i = 0; i < 7; i++) parts.push({ type: 'spark', x: f.x + (i - 3) * 14, y: gy - 4, vx: (i - 3) * 1.6, vy: -4 - (i % 3) * 1.6, life: 14, max: 14, col: '255,215,150' });
        game.shake = Math.max(game.shake, 9); sfx('heavy'); } else f.thS = 0; }
    if (f && f.thS === 3 && f.state !== 'down') f.thS = 0;
    return r; }; }
function thFX(a, d, W, t) {
  if (W.fx === 'psy') { for (let i = 0; i < 2; i++) { const g = t * 0.5 + i * Math.PI; parts.push({ type: 'spark', x: d.x + Math.cos(g) * 42, y: GROUND - d.thH + Math.sin(g) * 22, vx: 0, vy: -0.6, life: 10, max: 10, col: i ? '215,160,255' : '255,190,250' }); } }
  else if (W.fx === 'jet' && t > 4) parts.push({ type: 'spark', x: a.x - a.facing * 14, y: GROUND - 8, vx: -a.facing * 3, vy: -1, life: 9, max: 9, col: t % 2 ? '255,170,80' : '120,230,255' }); }
{ const base = resetFighter; resetFighter = function (f) { const r = base.apply(this, arguments); if (f) { f.th = null; f.thBy = null; f.thS = 0; } return r; }; }

// (3) A THROW BREAKS THE GUARD METER, NOT THE HEALTH (owner: 'lesser damage, reduce the guard meter more'): 120 damage (js/damage-tune.js) and TH_GUARD off the victim's
//     guard meter, once per throw. It never empties the meter by itself (TH_GUARD_MIN is left) and never gives any back; the meter waits its usual time before it refills.
const TH_GUARD = 40, TH_GUARD_MIN = 10;
{ const base = applyHit; applyHit = function (a, d, h) {
    const mv = a && a.state === 'attack' && a.move, thr = h && !h.proj && !h.superHit && !(mv && mv.super) && h.label !== 'Golem Heave' && (h.label === 'Golem Slam' || thIsThrow(a, h) || !!(mv && mv.airCatch)), g0 = d && d.guard, r = base.apply(this, arguments);
    if (thr && r === 'hit' && d && !(d.guardOutT > 0) && (h.label === 'Golem Slam' || a.thCut !== mv)) { a.thCut = mv; d.guard = Math.max(Math.min(g0, TH_GUARD_MIN), g0 - TH_GUARD); d.guardIdle = 0; }
    return r; }; }

// ---- the picture (drawing only)
const TH_K = ['t', 'c', 'hd', 'tw', 'pt', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l', 'za1', 'za2', 'zl1', 'zl2'];
function thMix(p, q, k) { const o = { ...p }; for (const c of TH_K) { const a = p[c] || 0, b = q[c] || 0; if (a || b) o[c] = a + ((((b - a) % 360) + 540) % 360 - 180) * k; } return o; }
function thReach(S, G, up) { // the two arm angles that put the hand on G (local units), the elbow bent forward / down
  let x = G[0] - S[0], y = G[1] - S[1], D = Math.hypot(x, y); const U = SEG.UA, L = SEG.LA, m = U + L - 1; if (D > m) { x *= m / D; y *= m / D; D = m; } if (D < 9) D = 9;
  const base = Math.atan2(x, -y) * 180 / Math.PI, c = Math.acos(Math.max(-1, Math.min(1, (U * U + D * D - L * L) / (2 * U * D)))) * 180 / Math.PI, u = base - c, e = [S[0] + Math.sin(u * RAD) * U, S[1] - Math.cos(u * RAD) * U];
  return [u, Math.atan2(S[0] + x - e[0], -(S[1] + y - e[1])) * 180 / Math.PI]; }
const thLimp = (r, n) => { const w = Math.sin(n * 0.55) * 9, q = { t: -4, hd: -12, a1u: 34 + w, a1l: 52 + w, a2u: -26 - w, a2l: -4, l1u: 22 + w, l1l: -8, l2u: -12 - w, l2l: -34 }; q.t -= r; for (const c of ['a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l']) q[c] += r; return q; };
function thDrawV(f, p, hu) { const s = f.ch.scale || 1;
  if (f.thS === 1 && f.thH != null) { const n = f.thT || 0, k = thEase((n + 1) / 5); return [thMix(p, thLimp(f.thR, n), k), (hu || 0) + ((f.thH - f.y) / s - (hu || 0)) * k]; }
  if (f.thS === 2) return [thLimp(90, 20 + (f.airT || 0)), 18];
  if (f.thS === 3) { const k = thEase((game.frame - f.thL + 1) / 7); return [thMix(thLimp(90, 20), p, k), 18 + ((hu || 0) - 18) * k]; }
  return null; }
function thDrawA(f, T, p, hu) { const W = TH_WAY[T.way], n = f.mf - T.t0, left = f.move.startup + (f.move.active || 0) + f.move.recovery - f.mf, d = T.d, s = f.ch.scale || 1;
  const [A, B, k] = thKey(W.a, n); let q = { ...p, c: 0, tw: 0, pt: 0, za1: 0, za2: 0, zl1: 0, zl2: 0, ...thMix(TH_LEG[A[1]], TH_LEG[B[1]], k) };
  if (!W.grip) { const u = thEase(n / 6) - 1.25 * thEase((n - 18) / 5); Object.assign(q, { a1u: 60 + 78 * u, a1l: 74 + 84 * u, a2u: 20 + 30 * u, a2l: 50 + 40 * u }); }
  else { const rel = Math.max(0, n - W.rel), face = f.facing || 1, hA = hipFor({ ...q, a1u: 90, a1l: 90, a2u: 90, a2l: 90 }), J = solve(q);
    if (!rel || !T.arm) { const H = d.thH || 68, r = (d.thR || 0) * RAD, lc = [(d.x - f.x) * face / s, H / s - hA], td = [face * -(d.facing || 1) >= 0 ? 1 : -1, 1], up = [Math.sin(r) * td[0], Math.cos(r)]; // (their spine: from the hips toward the head, in his coordinates)
      const g1 = thReach(J.s1, [lc[0] + up[0] * 34, lc[1] + up[1] * 34]), g2 = thReach(J.s2, [lc[0] + up[0] * 4, lc[1] + up[1] * 4]); T.arm = { a1u: g1[0], a1l: g1[1], a2u: g2[0], a2l: g2[1] }; }
    Object.assign(q, rel ? thMix({ ...q, ...T.arm }, { ...q, a1u: 84, a1l: 92, a2u: 60, a2l: 74 }, thEase(rel / 5)) : T.arm); }
  q = thMix(p, q, Math.min(thEase((n + 2.6) / 4), thEase(left / 10))); return [q, hipFor({ ...q, a1u: 90, a1l: 90, a2u: 90, a2l: 90 })]; }
let TH_F = null;
{ const base = drawBody; drawBody = function (key, pose, x, y, face, hu, o) {
    const f = TH_F; if (!f || key !== f.key || !pose || (o && (o.ghost || o.tint))) return base.apply(this, arguments);
    const T = thOf(f), R = f.thS ? thDrawV(f, pose, hu) : T ? thDrawA(f, T, pose, hu) : null; if (!R) return base.apply(this, arguments);
    f.pose = R[0]; f.hipUp = R[1]; return base.call(this, key, R[0], x, y, face, R[1], o); }; }
{ const base = drawFighter; drawFighter = function (f) { if (!TH_ON || !f || !(f.thS || thOf(f))) return base.apply(this, arguments);
    const keep = TH_F, p = f.pose, hu = f.hipUp; TH_F = f; try { return base.apply(this, arguments); } finally { TH_F = keep; f.pose = p; f.hipUp = hu; } }; }
