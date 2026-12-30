'use strict';
/* ================= how an ARMOR BREAK looks (1.8.4, owner: 'make it more to armor break style poses and animations and effects based on the frame data') =================
   DRAWING ONLY (frames, boxes, damage: js/armor-break.js). One language for all of them, one pose of his own for each:
     press .. frame 3      he throws himself into ONE big heavy shape (ABL_P); cracks with dark red edges run over the part that will strike
     frames 4 .. 6         a glint, and the whole body snaps through; from the first frame that can hit on the picture is the blow itself
     only if armor broke   the armor splits into two halves, white cracks fly (ablSplit)
     40 frames after it    wide open, and it shows: hanging in the overreach (ABL_R), or the new moves' own three-step stumble (js/armor-break-new.js)
   Cracked = armor will not save you; smooth glow and arc = armor. Used inside a combo the move is quick and looks as it always did.
   A new armor break needs its row in ABL_P. ABL_ON = false to see the plain moves. */
let ABL_ON = true;
const ABL_IN = 3, ABL_OUT = 3;
const ablP = (t, hd, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l) => ({ t, hd, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, c: 0, tw: 0, pt: 0, za1: 0, za2: 0, zl1: 0, zl2: 0 });
const ABL_P = { // [the load, where the cracks sit]
  'Rush Hour Kick': [ablP(-18, 14, 206, 228, -92, -66, 128, 26, -8, -18), 'f1'],    // tall, briefcase arm up behind the head, the kicking knee cocked high (overhead)
  'Halo Fist': [ablP(-16, 12, -62, 34, 78, 96, 72, 8, -26, -44), 'h1'],              // the angel: the palm drawn far back, chest open, the other hand aiming
  'Savage Maul': [ablP(-12, 8, 208, 236, 196, 222, 96, 10, -30, -58), 'h1'],         // the devil: both claws high behind the head
  'Elbow Drive': [ablP(2, -2, -34, 78, 56, 78, 54, 6, -24, -46), 'e1', 0.55],             // upright, the elbow cocked far behind him
  'Garu: Wall Pounce': [ablP(18, -10, 98, 94, -78, 34, 84, -8, -44, -70), 'garu'],  // braced, one arm pointing the cat at them
  'Straight Line': [ablP(56, -46, 24, 10, -98, -72, 96, -40, -34, -62), 'h1'],      // the sprinter's set
  'Charge Dash': [ablP(26, -18, -82, -104, -98, -122, 84, -16, -18, -70), 'h1'],    // coiled on one leg, both arms thrown back, shoulder first
};
for (const N of Object.values(AB_NEW)) ABL_P[N.name] = [ablP(0, 0, 0, 0, 0, 0, 0, 0, 0, 0), N.at];
const ABL_REST = ablP(48, -26, 44, 18, 14, -6, 78, -12, -34, -64); // hanging over the front knee, arms down
const ABL_R = { 'Elbow Drive': ablP(10, -4, 58, 66, -34, 4, 56, -4, -34, -56) };
const ablEase = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
function ablOf(f) { // { P: its row, w: how much of the load shows, rw: how much of the overreach, left: frames to the first one that can hit, age }
  const mv = ABL_ON && AB_ON && f && f.state === 'attack' && f.y <= 8 ? f.move : null; if (!mv || !mv.abOpen || !ABL_P[mv.abL]) return null;
  let S = f._abl; if (!S || S.m !== mv) S = f._abl = { m: mv, fr: game.frame }; if (S.at === game.frame && S.mf === f.mf) return S.v;
  const S0 = mv.hitFrom != null ? Math.min(mv.hitFrom, mv.startup) : mv.startup, left = (f.pre || 0) + S0 - f.mf, age = game.frame - S.fr, end = mv.startup + (mv.active || 0);
  const w = left <= 0 || f.hitConnected ? 0 : Math.min(ablEase((age + 1) / ABL_IN), left > ABL_OUT ? 1 : 1 - ablEase((ABL_OUT + 1 - left) / ABL_OUT));
  const t = f.mf - end, rw = t > 0 ? Math.min(ablEase(t / 7), ablEase((end + (mv.recovery || 0) - f.mf) / 10)) : 0;
  S.at = game.frame; S.mf = f.mf; return S.v = { P: ABL_P[mv.abL], R: ABL_R[mv.abL] || ABL_REST, w, rw, left, age, len: age + left }; }
function ablMix(p, q, k) { const o = { ...p }; for (const c of TELL_K) { const a = p[c] || 0, b = q[c]; if (b == null) continue; o[c] = c[0] === 'a' ? a + (b - a) * k : a + (((b - a + 540) % 360 + 360) % 360 - 180) * k; } return o; }
function ablPose(f, p) { const A = ablOf(f); if (!A) return null; if (f.move.abNew) return abnPose(f, A.age); if (A.w <= 0.01 && A.rw <= 0.01) return null;
  if (A.rw > 0) return ablMix(p, A.R, A.rw);
  const q = ablMix(p, A.P[0], A.w); if (A.w > 0.97) { const s = game.frame % 2 ? 1 : -1; q.t += s * 0.9; q.a1l += s * 1.6; q.a2l -= s * 1.2; } return q; }
{ const base = rdW; rdW = function (f) { return ablOf(f) ? 0 : base(f); }; } // (instead of the ordinary start-up shape, js/tells.js)
{ const base = halPose; halPose = function (f) { const p = base(f), q = p && f.move && f.move.id === 'alElbow' && ablPose(f, p); return q || p; }; } // (Hohen's elbow stones follow the arm)
let ABL_F = null, ABL_J = null;
{ const base = drawBody; drawBody = function (key, pose, x, y, face, hu, o) {
    const f = ABL_F; if (!f || key !== f.key || !pose || key === 'alchemist') { const r = base.apply(this, arguments); if (f && key === f.key && key === 'alchemist' && !(o && (o.tint || o.ghost || o.alpha < 1))) { const h = halPose(f); if (h) ABL_J = { p: { ...pose, ...h }, hu: hipFor({ ...pose, ...h }) }; } return r; }
    const ghost = o && (o.tint || o.ghost || o.alpha < 1), q = ablPose(f, pose); if (!q) { if (!ghost) ABL_J = { p: pose, hu }; return base.apply(this, arguments); }
    const N = f.move.abNew, A = ablOf(f), h = N ? (q.hu != null ? q.hu : hipFor(q)) : f.y <= 0 && hu ? hu + (hipFor(q) - hu) * Math.max(A.w, A.rw) : hu; if (!ghost) { f.pose = q; f.hipUp = h; ABL_J = { p: q, hu: h }; }
    const rt = RD_TOP, ex = LYRA_EXT; RD_TOP = true; if (N) { LYRA_SPIN = null; LYRA_EXT = q.sx || 0; KP_PEEK = N === 'Shell Gate' && abT(f.move, f.mf) < ABN_TURN; } try { return base.call(this, key, q, x, y, N && ABN[N].flip && abT(f.move, f.mf) < ABN_TURN ? -face : face, h, o); } finally { RD_TOP = rt; if (N) { LYRA_EXT = ex; KP_PEEK = false; } } }; }
// ---- the cracks: thick white strokes on a dark red edge, always the same three, growing one after the other
const ABL_C = [[[-20, 10], [-9, 3], [-4, 11], [5, -1], [13, 5], [24, -9]], [[-2, 9], [3, 17], [-3, 24], [4, 34]], [[5, -2], [2, -13], [10, -19], [7, -31]]];
function ablCrack(x, y, k, s, d) { ctx.save(); ctx.translate(x, y); ctx.scale(d * s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'miter';
  for (const [w, col] of [[7, 'rgba(120,12,22,.95)'], [3.2, '#fff']]) { ctx.lineWidth = w; ctx.strokeStyle = col; ABL_C.forEach((L, i) => { const n = Math.max(0, Math.min(1, k * 3 - i)) * (L.length - 1); if (n <= 0.05) return; ctx.beginPath(); ctx.moveTo(...L[0]); for (let j = 1; j < L.length; j++) { const q = Math.min(1, n - j + 1); if (q <= 0) break; ctx.lineTo(L[j - 1][0] + (L[j][0] - L[j - 1][0]) * q, L[j - 1][1] + (L[j][1] - L[j - 1][1]) * q); } ctx.stroke(); }); }
  ctx.restore(); }
function ablSpot(f, at) { const J0 = ABL_J; if (!J0) return null; const J = solve(J0.p), s = f.ch.scale || 1, fl = f.move && f.move.abNew && ABN[f.move.abNew].flip && abT(f.move, f.mf) < ABN_TURN ? -1 : 1, W = a => [f.x + f.facing * fl * a[0] * s, GROUND - f.y - (J0.hu + a[1]) * s];
  if (at === 'tip') { const h = J.h1, ux = h[0] - J.e1[0], uy = h[1] - J.e1[1] + 9, L = Math.hypot(ux, uy) || 1, q = 113 + LY_STAFF_PLUS + (J0.p.sx || 0); return W([h[0] + ux / L * q, h[1] + uy / L * q]); } // (the crystal of her staff, as js/draw-fighters.js draws it)
  if (at === 'brow') return W([J.head[0] + J.hdir[0] * 11 + J.hdir[1] * 5, J.head[1] + J.hdir[1] * 11 - J.hdir[0] * 5]);
  if (at === 'shell') return W([J.sh[0] / 2 - J.td[1] * 16, J.sh[1] / 2 + J.td[0] * 16]);
  if (at === 'guns') return W([J.h1[0] + 8, J.h1[1]]);
  return W(at === 'garu' ? J.h1 : J[at] || J.h1); }
{ const base = drawFighter; drawFighter = function (f) {
    const A = ablOf(f); if (!A) return base.apply(this, arguments);
    const keep = ABL_F, p = f.pose, hu = f.hipUp; ABL_F = f; ABL_J = null; let r; try { r = base.apply(this, arguments); } finally { ABL_F = keep; f.pose = p; f.hipUp = hu; }
    if (A.left > 0 && !f.hitConnected || f.move.abNew && f.mf < f.move.abS + 10) { const c = ablSpot(f, A.P[1]), n = Math.max(1, A.len - 3); if (c) { ablCrack(c[0], c[1], Math.min(1, Math.max(0, A.age) / n), A.P[2] || (A.P[1] === 'brow' ? 0.5 : 0.85), f.facing);
        const g = A.left <= ABL_OUT && A.left > ABL_OUT - 2 ? 1 : 0; if (g) { ctx.save(); ctx.translate(c[0], c[1]); ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(120,12,22,.9)'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? 4 : 20; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } } }
    return r; }; }
// ---- armor really broke: its two halves fall apart
const ablBits = [];
function ablSplit(a, d) { const y = GROUND - d.y - 82; ablBits.push({ x: d.x - a.facing * 30, y, d: -a.facing, t: 0 }); if (ablBits.length > 3) ablBits.shift(); game.freeze = Math.max(game.freeze, 5); game.shake = Math.max(game.shake, 8); }
{ const base = prShatter; prShatter = function (d) { const r = base.apply(this, arguments), a = d && other(d), m = a && a.move; if (ABL_ON && m && m.abOn) ablSplit(a, d); return r; }; }
function ablDrawBits() { for (let i = ablBits.length - 1; i >= 0; i--) { const B = ablBits[i], k = B.t / 22; if (B.last !== game.frame) { B.last = game.frame; if (!(game.freeze > 0)) B.t++; } if (k >= 1) { ablBits.splice(i, 1); continue; }
    ctx.save(); ctx.globalAlpha = 1 - k * k; for (const s of [-1, 1]) { ctx.save(); ctx.translate(B.x + B.d * (6 + 26 * k), B.y + s * (6 + 30 * k) + 40 * k * k); ctx.rotate(s * B.d * 0.9 * k); ctx.lineCap = 'butt';
      for (const [w, col] of [[13, 'rgba(120,12,22,.9)'], [7, '#fff']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); const m = B.d > 0 ? 0 : Math.PI, a0 = m + s * B.d * 0.12, a1 = m + s * B.d * 1.15; ctx.arc(-B.d * 44, 0, 52, a0, a1, s * B.d < 0); ctx.stroke(); } ctx.restore(); }
    ablCrack(B.x, B.y, 1, 0.9 + 0.7 * k, B.d); ctx.restore(); } }
{ const base = drawFighter; drawFighter = function (f) { const r = base.apply(this, arguments); if (!ABL_ON || !f) return r; if (f === fighters[1] && ablBits.length) ablDrawBits(); return r; }; }
{ const base = resetFighter; resetFighter = function () { ablBits.length = 0; return base.apply(this, arguments); }; }
