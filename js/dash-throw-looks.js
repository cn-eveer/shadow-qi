'use strict';
/* ================= every fighter's own Guard Dash and own way into a throw (1.8.4, owner: 'build unique tackle dashes and throws', 'the throws are kind of weird, the start frame') =================
   DRAWING ONLY: frames, reach, boxes and damage are the engine's. Before, all 13 used one crouched charge and one wide straddle, and just before the catch both hands
   swung over the head. Now one motion from the first frame to the contact: idle -> the fighter's own shape (3 frames) -> it runs in -> the hands reach the chest
   (last 5 frames) -> the hold of js/throws.js takes over from there.
   How to read them: DASH = the body closed, orange glow. THROW = open empty hands, no glow.
   LK_G / LK_T: s = standing legs, run = [thigh middle, thigh swing, knee bend, extra bend in the swing, px per step], a = the shape, z = the shape at the blow.
   Uru's Guard Dash is his mammoth's (unchanged). LK_ON = false to see the old ones. */
let LK_ON = true;
const LK_LUNGE = [62, -8, -34, -50];
const LK_G = {
  ninja: { s: [88, -14, 34, -72], run: [60, 26, 72, 20, 26], a: { t: 10, hd: -4, a1u: 72, a1l: 150, a2u: -78, a2l: -20 }, z: { t: 26, hd: -16, a1u: 92, a1l: 128, a2u: 66, a2l: 122 } }, // a crab: low, elbows out, two pincers
  brawler: { s: [40, 6, -30, -38], run: [18, 34, 8, 44, 62], a: { t: -14, hd: 14, a1u: -44, a1l: -30, a2u: -72, a2l: -58 }, z: { t: -26, hd: 24, a1u: -70, a1l: -56, a2u: -96, a2l: -84 } }, // belly first
  staff: { s: [58, -20, -20, -60], run: [30, 38, 10, 62, 52], a: { t: 4, hd: 0, a1u: 94, a1l: 168, a2u: -94, a2l: -12 }, z: { t: 16, hd: -8, a1u: 88, a1l: 160, a2u: -88, a2l: -8 } }, // the staff over her shoulders
  psychic: { s: [74, -66, 52, -88], run: null, a: { t: 40, hd: -30, a1u: 34, a1l: 108, a2u: 24, a2l: 98 }, z: { t: 28, hd: -20, a1u: 44, a1l: 116, a2u: 34, a2l: 106 } }, // a gliding bell of robe
  paladin: { s: LK_LUNGE, run: [22, 30, 8, 40, 60], a: { t: 34, hd: -24, a1u: 14, a1l: 62, a2u: -46, a2l: -34 }, z: { t: 46, hd: -34, a1u: 26, a1l: 78, a2u: -62, a2l: -50 } }, // shoulder plate first, shield on his back
  kappa: { s: [44, -8, -14, -40], run: [16, 24, 14, 26, 24], rock: 9, a: { t: -8, hd: 8, a1u: 48, a1l: 92, dish: 1 }, z: { t: -20, hd: 18, a1u: 66, a1l: 104, dish: 1 } }, // a waddle, belly out, one hand on the dish
  gunman: { s: [50, 8, -22, -50], run: [24, 26, 8, 34, 54], a: { t: -20, hd: 18, c: 10, a1u: -36, a1l: 42, a2u: -78, a2l: -62 }, z: { t: -34, hd: 28, c: 14, a1u: -30, a1l: 50, a2u: -98, a2l: -84 } }, // a hip check, coat flying
  salary: { s: [36, -6, -18, -34], run: [16, 24, 12, 30, 30], a: { t: 16, hd: -8, a1u: 64, a1l: 186, a2u: 16, a2l: 104 }, z: { t: 30, hd: -18, a1u: 78, a1l: 194, a2u: 24, a2l: 108 } }, // elbow first through the rush hour
  alchemist: { s: [26, 0, -24, -34], run: [6, 32, 4, 34, 58], a: { t: 2, hd: 0, a1u: 12, a1l: 74, a2u: -34, a2l: 4 }, z: { t: 4, hd: 0, a1u: 66, a1l: 92, a2u: -30, a2l: 8 } }, // he simply walks; the stones do it
  kagu: { s: LK_LUNGE, run: [24, 42, 10, 56, 66], a: { t: 28, hd: -18, a1u: 54, a1l: 104, a2u: 26, a2l: 72 }, z: { t: 24, hd: -14, a1u: 84, a1l: 94, a2u: 58, a2l: 78 } }, // the closed sheath held across
  mirai: { s: [60, -10, -20, -60], run: [36, 44, 12, 84, 50], a: { t: 16, hd: -8, a1u: 46, a1l: 128, a2u: 64, a2l: 104 }, z: { t: 32, hd: -22, a1u: 60, a1l: 126, a2u: 74, a2l: 104 } }, // stomping, big gloves crossed
  miles: { s: [40, 34, -30, -36], run: [4, 32, 2, 18, 58], pump: 1, a: { t: -4, hd: 6, a1u: 20, a1l: 108, a2u: -20, a2l: 68 }, z: { t: -16, hd: 16, a1u: 124, a1l: 148, a2u: -128, a2l: -112 } },
  kanade: { s: [66, -30, -44, -62], run: [22, 36, 14, 50, 54], a: { t: 44, hd: -30, a1u: 74, a1l: 88, a2u: 62, a2l: 96 }, z: { t: 50, hd: -34, a1u: 88, a1l: 92, a2u: 78, a2l: 92 } }, // shoulder down behind his rolling amp
  kourai: { s: [82, -14, -34, -74], run: [26, 38, 10, 52, 58], a: { t: 44, hd: -30, a1u: 6, a1l: 96, a2u: 16, a2l: 104 }, z: { t: 52, hd: -34, a1u: 10, a1l: 98, a2u: 20, a2l: 106 } } }; // shoulder first, arms folded, the coat swept back like wings
const LK_T = {
  ninja: { s: [92, -34, 44, -92], run: [58, 30, 80, 24, 34], claw: 1, a: { t: 50, hd: -36, a1u: 24, a1l: 58, a2u: 4, a2l: 34 }, z: { t: 40, hd: -26, a1u: 72, a1l: 98, a2u: 58, a2l: 92 } }, // a monkey, long hooked hands
  brawler: { s: [40, 6, -30, -40], run: [18, 30, 8, 36, 60], a: { t: 4, hd: 0, a1u: 112, a1l: 116, a2u: 26, a2l: 60 }, z: { t: 14, hd: -6, a1u: 88, a1l: 94, a2u: 56, a2l: 82 } }, // a bear hug
  staff: { s: [56, -26, 8, -48], run: [26, 34, 12, 50, 52], a: { t: 10, hd: -4, a1u: 84, a1l: 138, a2u: -34, a2l: 14 }, z: { t: 18, hd: -10, a1u: 80, a1l: 98, a2u: 58, a2l: 88 } }, // staff behind the back, one hooking hand
  psychic: { s: [12, 2, -12, -18], run: [4, 14, 4, 12, 40], a: { t: -4, hd: 4, a1u: 82, a1l: 106, a2u: 58, a2l: 114 }, z: { t: 8, hd: -2, a1u: 78, a1l: 90, a2u: 60, a2l: 88 } }, // a puppeteer
  paladin: { s: [28, -4, -20, -30], run: [14, 26, 6, 30, 58], a: { t: 0, hd: 2, a1u: 66, a1l: 86, a2u: 40, a2l: 84 }, z: { t: 12, hd: -6, a1u: 84, a1l: 92, a2u: 60, a2l: 82 } }, // two open gauntlets
  kappa: { s: [72, -18, 14, -70], run: [36, 26, 40, 24, 28], a: { t: 16, hd: -8, a1u: 60, a1l: 84, a2u: -74, a2l: -48 }, z: { t: 20, hd: -10, a1u: 80, a1l: 96, a2u: 56, a2l: 88 } }, // 'have a cucumber'
  gunman: { s: [30, 2, -26, -34], run: [14, 26, 6, 32, 56], a: { t: -8, hd: 6, a1u: 32, a1l: 78, a2u: 186, a2l: 196 }, z: { t: 12, hd: -4, a1u: 80, a1l: 92, a2u: 78, a2l: 94 } }, // a spun gun, a turning lasso
  salary: { s: [8, 0, -6, -12], run: [6, 20, 8, 26, 34], a: { t: 28, hd: -16, a1u: 66, a1l: 84, a2u: 58, a2l: 88 }, z: { t: 18, hd: -8, a1u: 82, a1l: 94, a2u: 62, a2l: 88 } }, // a business card, with a bow
  alchemist: { s: [20, 2, -22, -30], run: null, a: { t: 0, hd: 0, a1u: -36, a1l: -4, a2u: -42, a2l: -10 }, z: { t: 4, hd: 0, a1u: 70, a1l: 100, a2u: -40, a2l: -8 } }, // hands behind his back, then a pinch
  kagu: { s: [40, -30, -6, -46], run: [18, 34, 26, 34, 50], a: { t: 6, hd: 0, a1u: 26, a1l: 46, a2u: -16, a2l: 44 }, z: { t: 18, hd: -10, a1u: 76, a1l: 96, a2u: 56, a2l: 88 } }, // sword away, a sideways stalk
  mirai: { s: [58, -14, -20, -58], run: [30, 36, 12, 56, 54], a: { t: 10, hd: -2, a1u: 76, a1l: 98, a2u: 20, a2l: 64 }, z: { t: 20, hd: -12, a1u: 82, a1l: 92, a2u: 60, a2l: 84 } }, // two magnet claws
  tamer: { a: { a1u: 58, a1l: 142, a2u: -20, a2l: 26 }, z: { a1u: 84, a1l: 96, a2u: -20, a2l: 26 } }, // 'come here' (the trunk does the rest; his legs and seat are the engine's)
  miles: { s: [70, 4, -36, -60], run: [22, 48, 10, 70, 72], a: { t: 28, hd: -18, a1u: 82, a1l: 90, a2u: -62, a2l: 26 }, z: { t: 24, hd: -14, a1u: 82, a1l: 94, a2u: 58, a2l: 88 } },
  kanade: { s: [34, 2, -24, -30], run: [16, 26, 8, 34, 54], a: { t: 8, hd: -2, a1u: 60, a1l: 96, a2u: 150, a2l: 172 }, z: { t: 20, hd: -10, a1u: 86, a1l: 96, a2u: 60, a2l: 90 } }, // reaching for the baton
  kourai: { s: [30, -2, -32, -20], run: [14, 24, 6, 28, 56], a: { t: -2, hd: 0, a1u: 72, a1l: 84, a2u: -46, a2l: 18 }, z: { t: 4, hd: 0, a1u: 86, a1l: 92, a2u: -46, a2l: 18 } } }; // he walks up with one open hand: the jaws come out of the circle in front of it
const LK_LEG = ['l1u', 'l1l', 'l2u', 'l2l'], lkHip = q => hipFor({ ...q, a1u: 90, a1l: 90, a2u: 90, a2l: 90 });
const lkKind = (f, mv) => mv.super || mv.airCatch || f.ch.fused ? null : mv.kTackle || mv.id === 'alDesperate' ? (LK_G[f.key] ? 'dash' : null) : mv.kGrab || mv.id === 'urBackThrust' || mv.label === 'Orbit Clutch' ? (LK_T[f.key] ? 'throw' : null) : null;
function lkOf(f) { // this frame's picture, or null
  const mv = LK_ON && f && f.state === 'attack' && f.y <= 0 ? f.move : null; if (!mv) { if (f) f.lk = null; return null; }
  let L = f.lk; if (!L || L.mv !== mv) { const k = lkKind(f, mv); if (!k) return null; L = f.lk = { mv, k, D: (k === 'dash' ? LK_G : LK_T)[f.key], fr: game.frame, last: -1, x0: f.x, px: f.x, w: 0, way: 0, from: f.lkIdle || f.pose }; if (k === 'throw') mv.noSmear = true; }
  if (L.last !== game.frame) { const v = Math.abs(f.x - L.px); L.way += v; L.px = f.x; L.w += (Math.min(1, v / 5) - L.w) * (v > 1 ? 0.6 : 0.3); L.last = game.frame; }
  L.held = L.k === 'throw' && !!(typeof thOf === 'function' && thOf(f)); return L; }
function lkPose(f, L, p) {
  const D = L.D, mv = L.mv, su = mv.startup, end = su + (mv.active || 0), tot = end + (mv.recovery || 0), e = game.frame - L.fr + 1, left = su - f.mf + (f.pre || 0);
  const reach = L.k === 'throw' ? thEase((6 - left) / 5) : thEase((4 - left) / 3), sway = Math.sin(e * 0.22), q = { ...p, c: 0, tw: 0, pt: 0, za1: 0, za2: 0, zl1: 0, zl2: 0, hy: 0 };
  Object.assign(q, thMix(D.a, D.z, reach)); if (D.a.c || D.z.c) q.c = q.c || 0;
  if (D.s) { const S = D.s; let l = { l1u: S[0], l1l: S[1], l2u: S[2], l2l: S[3] }, k = L.w * (1 - 0.75 * reach);
    if (D.run && k > 0.02) { const [c, A, b, B, px] = D.run, ph = L.way / px * Math.PI, leg = a => { const u = c + A * Math.sin(a); return [u, u - b - B * Math.max(0, Math.cos(a))]; }, g1 = leg(ph), g2 = leg(ph + Math.PI); l = thMix(l, { l1u: g1[0], l1l: g1[1], l2u: g2[0], l2l: g2[1] }, k);
      if (D.rock) q.t += D.rock * Math.sin(ph) * k; if (D.pump) { const s = Math.sin(ph) * 44 * k * (1 - reach); q.a1u -= s; q.a1l -= s; q.a2u += s; q.a2l += s; }
      if (D.claw) { const s = Math.sin(ph) * 18 * k * (1 - reach); q.a1u += s; q.a1l += s; q.a2u -= s; q.a2l -= s; } }
    Object.assign(q, l); if (left > 0) { q.t += sway * 1.6; q.l1u += sway * 1.5; q.l1l -= sway * 1.5; } }
  else { q.t = p.t; q.c = p.c || 0; q.hd = p.hd || 0; for (const c of LK_LEG) q[c] = p[c]; }
  if (f.key === 'tamer' && left > 5) { const b = Math.sin(e * 0.5) * 22; q.a1l += b; }
  if (D.a.dish) { q.a2u = 0; q.a2l = 0; const J = solve(q), g = thReach(J.s2 || J.sh, [J.head[0] - 6, J.head[1] + 25]); q.a2u = g[0]; q.a2l = g[1]; }
  L.reach = reach; L.e = e; L.show = f.mf <= end; // (what he holds is only shown until the blow is over)
  let r = thMix(L.from, q, thEase((e + 0.3) / 4.2)); if (f.mf > end && !L.held) r = thMix(q, f.lkIdle || p, thEase((f.mf - end) / Math.max(4, (tot - end) * 0.75)));
  for (const c in p) if (r[c] == null) r[c] = p[c]; if (D.s) { r.hy = 0; } return r; }
let LK_F = null; // (tells.js leaves these two moves alone while they are drawn here)
{ const base = drawBody; drawBody = function (key, pose, x, y, face, hu, o) {
    const f = LK_F; if (!f || key !== f.key || !pose) return base.apply(this, arguments);
    const L = f.lk, ghost = o && (o.ghost || o.tint || o.alpha < 1);
    if (!L) { if (!ghost && (f.state === 'stand' || f.state === 'walk') && f.y <= 0) f.lkIdle = { ...pose }; return base.apply(this, arguments); }
    const q = lkPose(f, L, pose), h = L.hu = L.D.s ? lkHip(q) : hu, o2 = { ...o, lk: L, lkGhost: ghost }; if (L.k === 'throw') { o2.gunOut = false; o2.noMinis = o && o.noMinis; o2.caseOff = true; o2.staffSpin = null; o2.staffExt = 0; } else if (f.key === 'salary') o2.noMinis = true; else if (f.key === 'gunman') o2.gunOut = false;
    if (!ghost) { f.pose = q; f.hipUp = h; } const rt = RD_TOP; RD_TOP = true; try { return base.call(this, key, q, x, y, face, h, o2); } finally { RD_TOP = rt; } }; } // (RD_TOP: Hohen's own gesture layers stay out of it)
{ const base = drawFighter; drawFighter = function (f) {
    if (!LK_ON || !f || !f.pose || !(LK_G[f.key] || LK_T[f.key])) return base.apply(this, arguments);
    lkOf(f); const keep = LK_F, p = f.pose, hu = f.hipUp; LK_F = f; try { return base.apply(this, arguments); } finally { LK_F = keep; f.pose = p; f.hipUp = hu; } }; }
{ const base = resetFighter; resetFighter = function (f) { const r = base.apply(this, arguments); if (f) f.lk = f.lkIdle = null; return r; }; }

/* ---- what they carry (drawn inside the body's own coordinates: x forward, y up) ---- */
const lkLit = fn => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; fn(); ctx.restore(); };
const lkUp = (J, d, k) => [J.sh[0] + J.td[0] * d + J.td[1] * k, J.sh[1] + J.td[1] * d - J.td[0] * k]; // (from the shoulders: d along the spine, k forward)
{ const base = drawStaff; drawStaff = function (J, C, o) { const L = o && o.lk; if (!L) return base.apply(this, arguments);
    const a = L.k === 'dash' ? [J.sh[0] - 86, J.sh[1] - 5 - Math.sin(L.way / 20) * 4] : lkUp(J, -78, -20), b = L.k === 'dash' ? [J.sh[0] + 80, J.sh[1] + 4 + Math.sin(L.way / 20) * 4] : lkUp(J, 62, -30), dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy), u = [dx / n, dy / n];
    seg(a, b, 5.2, C.staffB); seg(a, b, 3.6, C.staff); seg(a, [a[0] + u[0] * 9, a[1] + u[1] * 9], 6, C.cap); seg([b[0] - u[0] * 9, b[1] - u[1] * 9], b, 6, C.cap); }; }
{ const base = drawMageStaff; drawMageStaff = function (J, C, o) { const L = o && o.lk; if (!L) return base.apply(this, arguments);
    const at = L.k === 'dash' ? [[J.sh[0] - 6, J.sh[1] + 4], [-0.97, 0.22]] : [lkUp(J, -60, -18), [-0.22, 0.975]]; // (dash: trailing behind her · throw: floating behind her back)
    const h = at[0], u = at[1], k = LY_STAFF_PLUS; LY_STAFF_ZERO = true; const q = { h1: [h[0] + u[0] * 24, h[1] + u[1] * 24], e1: [h[0], h[1] - 0] }; q.e1 = [q.h1[0] - u[0] * 20, q.h1[1] - u[1] * 20 + 9]; try { return base.call(this, { ...J, ...q }, C, { ...o, lk: null }); } finally { LY_STAFF_ZERO = false; } }; }
var LY_STAFF_ZERO = false;
{ const base = drawKiteShield; drawKiteShield = function (J, C, o) { if (!(o && o.lk)) return base.apply(this, arguments); }; } // (on his back: drawn under the body, below)
{ const kite = drawKiteShield, sword = drawGreatsword; drawGreatsword = function (J, C, o) { const L = o && o.lk; if (!L) return sword.apply(this, arguments); if (L.k === 'throw') return;
    const h = J.h2, u = [-0.94, -0.34]; return sword.call(this, { ...J, h1: h, e1: [h[0] - u[0] * 20, h[1] - u[1] * 20] }, C, { ...o, lk: null, wrist: 0, staffSpin: Math.atan2(u[1], u[0]) }); }; } // (dragged behind him; in a throw it hangs on his back)
{ const base = kgBlade; kgBlade = function (f, o) { return o && o.lk ? null : base.apply(this, arguments); }; }
const LK_BACK = { // under the body
  paladin(J, C, o, L) { const p = lkUp(J, -22, -21); if (L.k === 'throw') { const a = lkUp(J, 22, -20), b = lkUp(J, -92, -12); seg(a, lkUp(J, 6, -19), 5, C.grip); seg(lkUp(J, 5, -30), lkUp(J, 5, -8), 5, C.trim); seg(lkUp(J, 3, -19), b, 9, C.blade); }
    ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.atan2(J.td[1], J.td[0]) - Math.PI / 2); ctx.scale(0.62, 1); const s = (w, t, b) => { ctx.beginPath(); ctx.moveTo(-w, t); ctx.lineTo(w, t); ctx.quadraticCurveTo(w, -b * 0.35, 0, -b); ctx.quadraticCurveTo(-w, -b * 0.35, -w, t); ctx.closePath(); ctx.fill(); }; ctx.fillStyle = C.trim; s(20, 32, 42); ctx.fillStyle = C.shieldB; s(16, 28, 37); ctx.restore(); },
  kagu(J, C, o, L) { if (L.k !== 'dash' || o.lkGhost) return; lkLit(() => { for (let i = 0; i < 7; i++) { const k = i / 7, x = J.sh[0] - 10 - i * 13, y = J.sh[1] - 12 + Math.sin(globalT * 0.5 + i * 1.1) * (3 + i * 1.6); dot([x, y], (15 - i * 1.7), `rgba(255,${120 + i * 14},50,${0.42 * (1 - k)})`); dot([x + 3, y], (8 - i), `rgba(255,235,160,${0.5 * (1 - k)})`); } }); },
  salary(J, C, o, L) { if (L.k !== 'dash' || o.lkGhost || o.possess) return; for (const [n, i] of [['angel', 0], ['devil', 1]]) { const x = J.sh[0] - 34 - i * 24, y = J.sh[1] + 8 - i * 18 + Math.sin(globalT * 0.6 + i * 2) * 5; seg([J.sh[0] - 8, J.sh[1] - 4 - i * 12], [x + 7, y], 1.8, '#e9e2d6'); ctx.save(); ctx.translate(x, y); ctx.rotate(0.9); ctx.scale(1, -1); drawMini(n, 0, 0, 1.15, 1); ctx.restore(); } }, // (the two little ones hang on to his jacket)
  gunman(J, C, o, L) { if (L.k !== 'dash') return; const s = Math.sin(globalT * 0.5) * 6, h = J.hip; ctx.fillStyle = C.coatB || C.coat; ctx.beginPath(); ctx.moveTo(J.sh[0] - 8, J.sh[1] - 6); ctx.quadraticCurveTo(h[0] - 30, h[1] + 14, h[0] - 66, h[1] + 20 + s); ctx.lineTo(h[0] - 58, h[1] - 6 + s); ctx.lineTo(h[0] - 68, h[1] - 26 - s); ctx.quadraticCurveTo(h[0] - 26, h[1] - 18, h[0] + 6, h[1] - 6); ctx.closePath(); ctx.fill(); } };
const lkMagnet = (h, e, s, open) => { const dx = h[0] - e[0], dy = h[1] - e[1], n = Math.hypot(dx, dy) || 1; ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(Math.atan2(dy, dx)); ctx.scale(s, s); ctx.lineCap = 'butt';
  for (const [w, c] of [[11, '#7c1626'], [8, '#ff4a5e']]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.arc(16, 0, 14 + open * 3, Math.PI * 0.5, Math.PI * 1.5); ctx.stroke(); for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(15, k * (14 + open * 3)); ctx.lineTo(25, k * (14 + open * 3)); ctx.stroke(); } }
  for (const k of [-1, 1]) { ctx.strokeStyle = '#f4f7ff'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(25, k * (14 + open * 3)); ctx.lineTo(33, k * (14 + open * 3)); ctx.stroke(); } ctx.restore(); };
const LK_FRONT = { // over the body
  psychic(J, C, o, L) { if (L.k === 'dash') { const h = J.hip, fl = h[1] - (L.hu || 40), t = globalT, w = 40 + Math.sin(t * 0.4) * 3; ctx.fillStyle = C.robe; ctx.beginPath(); ctx.moveTo(J.sh[0] - 13, J.sh[1] - 8); ctx.quadraticCurveTo(h[0] - 30, h[1] + 10, h[0] - w - 10, fl + 5); for (let i = 0; i < 5; i++) { const x0 = h[0] - w - 10 + (i + 0.5) * (2 * w + 14) / 5, x1 = h[0] - w - 10 + (i + 1) * (2 * w + 14) / 5; ctx.quadraticCurveTo(x0, fl - 3 + Math.sin(t * 0.5 + i) * 3, x1, fl + 5); } ctx.quadraticCurveTo(h[0] + 32, h[1] + 12, J.sh[0] + 13, J.sh[1] - 8); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = C.trim; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(h[0] - w - 6, fl + 9); ctx.quadraticCurveTo(h[0], fl + 3, h[0] + w, fl + 9); ctx.stroke(); seg([J.sh[0] - 2, J.sh[1] - 10], [h[0] + 6, fl + 10], 1.6, C.robeB); return; } // (the robe closes round her like a bell and slides over the floor)
    if (o.lkGhost) return; lkLit(() => { for (const [h, n] of [[J.h1, 4], [J.h2, 3]]) for (let i = 0; i < n; i++) { const x = h[0] + (i - (n - 1) / 2) * 5, l = 34 + 10 * Math.sin(globalT * 0.2 + i), s = Math.sin(globalT * 0.16 + i * 1.3) * 5; ctx.strokeStyle = 'rgba(240,190,255,.8)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x, h[1] - 2); ctx.quadraticCurveTo(x + s, h[1] - l * 0.5, x + s * 0.4, h[1] - l); ctx.stroke(); dot([x + s * 0.4, h[1] - l], 2.2, 'rgba(255,230,255,.95)'); } }); },
  kagu(J, C, o, L) { if (L.k !== 'dash') return; const m = mid(J.h1, J.h2, 0.5), u = [0.34, 0.94], a = [m[0] - u[0] * 40, m[1] - u[1] * 40], b = [m[0] + u[0] * 38, m[1] + u[1] * 38], g = mid(a, b, 0.72); seg(a, b, 6, C.saya || '#2b1d2e'); seg(mid(a, b, 0.02), mid(a, b, 0.08), 6.6, '#c9a227'); seg([g[0] - u[1] * 6, g[1] + u[0] * 6], [g[0] + u[1] * 6, g[1] - u[0] * 6], 3.2, '#c9a227'); seg(g, b, 4.8, '#1c1a24'); dot(b, 2.8, '#c9a227'); dot(J.h1, 5.2, C.skin); dot(J.h2, 4.8, C.skin); },
  kappa(J, C, o, L) { if (L.k !== 'throw' || L.held || !L.show) return; const h = J.h1, k = L.reach; if (k > 0.75) return; const b = [h[0] + 26, h[1] + 9]; seg([h[0] - 4, h[1] - 1], b, 9, '#2f7d32'); seg([h[0] - 2, h[1] + 1], [b[0] - 2, b[1] + 1.5], 3, '#7fc34c'); for (let i = 0; i < 4; i++) dot([h[0] + 2 + i * 6, h[1] - 1 + i * 2.2], 1.1, '#d7f0b0'); dot(b, 3, '#ffe066'); },
  gunman(J, C, o, L) { if (L.k !== 'throw' || L.held || !L.show) return; const h = J.h2, k = L.reach, t = L.e * 0.75, c = [h[0] + lerp(-2, 26, k), h[1] + lerp(20, 4, k)]; ctx.strokeStyle = '#6e4a22'; ctx.lineWidth = 3.4; ctx.beginPath(); ctx.ellipse(c[0], c[1], lerp(34, 20, k), lerp(8, 17, k), Math.sin(t) * 0.18, 0, Math.PI * 2); ctx.moveTo(h[0], h[1]); ctx.lineTo(c[0] + Math.cos(t) * 20 * (1 - k), c[1] - lerp(7, 0, k)); ctx.stroke(); ctx.strokeStyle = '#e7c58a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(c[0], c[1], lerp(34, 20, k), lerp(8, 17, k), Math.sin(t) * 0.18, 0, Math.PI * 2); ctx.stroke();
    if (L.e < 10) { const a = L.e * 1.1, g = J.h1; drawRevolver([g[0] + Math.cos(a) * 4, g[1] + Math.sin(a) * 4], [g[0] - Math.cos(a) * 14, g[1] - Math.sin(a) * 14], C); } }, // (the gun spins once round her finger, then it is away)
  salary(J, C, o, L) { if (L.k !== 'throw' || L.held || !L.show || L.reach > 0.8 || o.possess) return; const m = mid(J.h1, J.h2, 0.5); ctx.save(); ctx.translate(m[0] + 9, m[1] + 3); ctx.rotate(-0.12); ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#8a8f9c'; ctx.lineWidth = 1.2; ctx.fillRect(-10, -7, 22, 14); ctx.strokeRect(-10, -7, 22, 14); ctx.fillStyle = '#3a4a6a'; ctx.fillRect(-6, 1.5, 13, 2); ctx.fillRect(-6, -3, 9, 1.6); ctx.restore(); },
  mirai(J, C, o, L) { if (L.k !== 'throw' || L.held || !L.show) return; const s = thEase(L.e / 5), op = L.reach < 0.8 ? 1 : 0; lkMagnet(J.h2, J.e2, 0.8 * s, op); lkMagnet(J.h1, J.e1, 0.95 * s, op); if (o.lkGhost) return; lkLit(() => { ctx.strokeStyle = `rgba(120,225,255,${0.55 + 0.3 * Math.sin(globalT * 0.7)})`; ctx.lineWidth = 1.6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(J.h1[0] + 40 + ((globalT * 2 + i * 9) % 27), J.h1[1] + 2, 9 + i * 4, -0.9, 0.9); ctx.stroke(); } }); },
  ninja(J, C, o, L) { const n = L.k === 'throw' ? 3 : 2; if (L.held) return; for (const [h, e] of [[J.h1, J.e1], [J.h2, J.e2]]) { const a = Math.atan2(h[1] - e[1], h[0] - e[0]); for (let i = 0; i < n; i++) { const b = a + (i - (n - 1) / 2) * (n === 2 ? 1.3 : 0.5), p = [h[0] + Math.cos(b) * 9, h[1] + Math.sin(b) * 9], c = b + (n === 2 ? (i ? -1.1 : 1.1) : -1); seg(h, p, 3, C.skin || '#e8c39e'); seg(p, [p[0] + Math.cos(c) * 6, p[1] + Math.sin(c) * 6], 2.4, C.skin || '#e8c39e'); } } } }; // (two pincers / three hooked fingers)
for (const k of Object.keys(DRAWERS)) { const base = DRAWERS[k]; DRAWERS[k] = function (J, C, o) { const L = o && o.lk; if (!L) return base.apply(this, arguments); if (LK_BACK[k]) LK_BACK[k](J, C, o, L); const r = base.apply(this, arguments); if (LK_FRONT[k] && !(o.lkGhost && k !== 'psychic')) LK_FRONT[k](J, C, o, L); return r; }; }
// Hohen's ring stands up in front of him like a wheel while he walks into them
{ const base = orSlot; orSlot = function (g, i, wind) { const q = base.apply(this, arguments), f = LK_F && LK_F.golem === g ? LK_F : typeof fighters !== 'undefined' && fighters.find(x => x && x.golem === g), L = f && f.lk; if (!LK_ON || !L || L.k !== 'dash' || !L.mv || f.move !== L.mv) return q;
  const mv = L.mv, left = mv.startup + mv.active + mv.recovery - f.mf, k = Math.min(thEase((game.frame - L.fr + 1) / 4), thEase(left / 10)), an = i / OR_N * Math.PI * 2 + L.way * 0.03 * f.facing;
  return [lerp(q[0], f.x + f.facing * (50 + Math.cos(an) * 15), k), lerp(q[1], GROUND - 76 - Math.sin(an) * 62, k), q[2] * (1 + 0.15 * k), q[3], lerp(q[4], Math.cos(an) >= 0 ? 1 : 0.4, k)]; }; }
