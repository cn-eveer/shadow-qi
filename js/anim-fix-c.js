// Movement fixes (1.7.23), DRAWING ONLY: Mirai, Miles, Mei, Kagura. Hit boxes, hurt boxes and frames read f.pose and must not change.
// Nothing here touches the picture from a blow's last start-up frame to the end of its active frames (picture = hit box):
// only wind-ups (before the last start-up frame), Miles's knee recovery and the drawn hit reaction are changed.
let AC_ON = true;
const AC_KEYS = { mirai: 1, miles: 1, staff: 1, kagu: 1 }, AC_STEP = 55;
const AC_J = ['t', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l', 'c', 'hd'];
const acArc = (a, b) => ((a - b) + 540) % 360 - 180;
function acMix(p, q, w) { const r = { ...p }; for (const k in q) if (AC_J.includes(k)) r[k] = (p[k] || 0) + acArc(q[k], p[k] || 0) * w; return r; }
const acMin = (v, lim) => Math.min(v || 0, lim), acMax = (v, lim) => Math.max(v || 0, lim);

// ---- the wind-up pose that replaces a folded / detached one (null = leave it)
function acWindPose(f, mv, p) {
  const air = f.y > 0 || f.state === 'jump' || mv.air;
  if (f.key === 'mirai') {
    // (air U / I / J / K wound up as a curled ball, head under the hips: one upright tuck for all four)
    if (air) return /^(Air Baton|Jet Dive|Air Heel|Rocket Stomp|Jet Heel Dive)$/.test(mv.label || '') && POSES.mrMeteorW ? { ...POSES.mrMeteorW, c: 0, hd: 0 } : null;
    // (ground wind-ups: bowed flat with the face to the floor and the back foot kicked up)
    return (p.t || 0) > 50 ? { t: 48, hd: acMax(p.hd, -10), c: acMax(p.c, -4), l1u: acMin(p.l1u, 80), l2l: acMax(p.l2l, -90) } : null;
  }
  if (f.key === 'kagu') {
    if (air || ((p.t || 0) <= 50 && (p.l1u || 0) <= 90 && (p.l2u || 0) >= -70 && (p.l2l || 0) >= -100)) return null;
    // (lying flat / floating / in the splits while winding up: a low lunge with both feet on the floor)
    const l1u = acMin(p.l1u, 80);
    return { t: acMin(p.t, 46), l1u, l1l: acMin(p.l1l, l1u - 55), l2u: acMax(p.l2u, -55), l2l: acMax(p.l2l, -82), hd: acMax(p.hd, -3) };
  }
  if (f.key === 'staff' && air) {
    // (both hands stay together on the staff: overhead for the drop, at the hip for the thrusts)
    if (mv.label === 'Air Staff Drop') return { t: -10, c: -2, a1u: 140, a1l: 182, a2u: 122, a2l: 172, l1u: 80, l1l: 20, l2u: 30, l2l: -30 };
    if (/^(Air Long Thrust|Air Tap|Air Butt Strike)$/.test(mv.label || '')) return { t: -4, c: 0, a1u: 25, a1l: 95, a2u: 45, a2l: 110, l1u: 72, l1l: -10, l2u: 20, l2l: -35 };
  }
  return null;
}

function acPose(f, p) {
  // ---- hit reaction: the head-snap bent the back past horizontal (head below the hips). Keep the shape, limit the fold.
  if (f.state === 'hitstun') {
    if ((p.t || 0) >= -36 && (p.c || 0) >= -10 && (p.hd || 0) >= -18) return p;
    return { ...p, t: acMax(p.t, -36), c: acMax(p.c, -10), hd: acMax(p.hd, -18) };
  }
  const mv = f.state === 'attack' ? f.move : null;
  if (!mv || mv.super) { f._acLast = p; return p; }
  const fr = game.frame | 0; let S = f._ac;
  if (!S || S.mv !== mv) S = f._ac = { mv, fr, end: null, air: f.y > 0 }; // (air: the move was started off the floor)
  const su = mv.startup || 0, mf = f.mf || 0;
  // ---- wind-up
  if (f.pre > 0 || mf < su - 1) { // (su - 1 = the last start-up frame: left exactly as the game draws it)
    const q = acWindPose(f, mv, p); if (q) S.own = true; // (this wind-up eases itself in: no second smoothing on it)
    if (!S.own) return p;
    // the game's own pose switches to the wind-up in one frame, a few frames after the press: walk the drawn joints there, AC_STEP degrees a frame at most
    if (S.outFr !== fr) { const want = q ? acMix(p, q, 1) : p, from = S.out || f._acLast || p, r = { ...want };
      for (const k of AC_J) if (want[k] != null || from[k] != null) r[k] = (from[k] || 0) + Math.max(-AC_STEP, Math.min(AC_STEP, acArc(want[k] || 0, from[k] || 0)));
      S.out = r; S.outFr = fr; }
    return S.out;
  }
  // ---- Miles, Snap Knee: coming back, the thigh swung round behind him the long way. Bring the leg down in front instead.
  if (f.key === 'miles' && /Snap Knee/.test(mv.label || '')) {
    const last = su + (mv.active || 0);
    if (mf <= last) { S.end = { l1u: p.l1u, l1l: p.l1l }; return p; }
    if (!S.end) return p;
    const k = Math.min(1, (mf - last) / 9), e = k * k * (3 - 2 * k), A = S.end, B = { l1u: 34, l1l: -10 };
    const r = { ...p }; for (const j in B) r[j] = A[j] + acArc(B[j], A[j]) * e; return r;
  }
  return p;
}

// msDisplayPose (move-style.js) is the last drawing layer before the body is painted (it adds the move's lean on top of everything else), and the feet are
// planted from its result (char-signature.js), so the change goes here. Nothing in the game logic reads it: hit and hurt boxes use f.pose.
if (typeof msDisplayPose === 'function') { const base = msDisplayPose; msDisplayPose = function (f) {
    const p = base.apply(this, arguments);
    if (!AC_ON || !p || !f || !AC_KEYS[f.key]) return p;
    const q = acPose(f, p); // (and ease the snaps this layer makes itself: pose-smooth.js runs before it. Same rules: the live frames of a blow stay exact)
    return f.state === 'attack' && f._ac && f._ac.mv === f.move && f._ac.air && !f._ac.own && typeof psPose === 'function' ? psPose(f, q, '_acS') : q; }; } // (moves started in the air only: on the ground it bent arms through the wrong side)
