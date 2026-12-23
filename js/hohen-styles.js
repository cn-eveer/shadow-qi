'use strict';
/* Hohen, the stones' attack styles (1.7.23, owner: 'some actions are weird, use the stones').
   1. His body: he stands and CONDUCTS. One gesture per kind of order, legs quiet, face clear; no lunges or punches at air.
      Set on f.pose too, so the hurt box follows the picture.
   2. The stones: three shapes of the same blow (same boxes, same frames) — 'A' comet, 'B' giant limbs, 'C' the ring itself. */
let OR_STYLE = 'B';
const OR_GEST = { // [wind arm upper, lower, strike arm upper, lower]
  point: [35, 135, 92, 94], sweep: [-55, -25, 72, 84], raise: [15, 45, 138, 158], low: [70, 130, 42, 52], toss: [-75, -45, 105, 118], guard: [50, 140, 66, 150] };
const orGestOf = m => m.gKind === 'sky' || m.gKind === 'upper' || m.gKind === 'collapse' || m.id === 'alGem' ? 'raise'
  : m.id === 'alBedrock' ? 'guard' : m.id === 'alUpStone' ? 'toss' : m.id === 'alTrap' ? 'low'
  : m.gKind === 'ring' || m.gKind === 'ham' ? 'sweep' : m.gKind === 'skim' || m.gKind === 'lowk' ? 'low' : 'point';
function orGesture(f) { // the pose for this frame of an order, or null when he fights with his own body
  const m = f.state === 'attack' && f.move;
  if (!OR_ON || !OR_STYLE || f.key !== 'alchemist' || f.ch.fused || !m || f.y > 0 || m.super || m.grab || m.id === 'alElbow' || m.label === 'Body Strike' || !(m.gKind || m.id === 'alUpStone' || m.id === 'alTrap' || m.id === 'alBedrock')) return null;
  const G = OR_GEST[orGestOf(m)], su = Math.max(2, m.startup), end = m.startup + m.active, t = f.mf, ease = k => k * k * (3 - 2 * k);
  let u = 45, l = 105, s = 0; // at rest: the forearm held out, as he stands
  if (t <= su * 0.6) { const k = ease(clamp(t / (su * 0.6), 0, 1)); u = lerp(45, G[0], k); l = lerp(105, G[1], k); }
  else if (t <= end) { const k = ease(clamp((t - su * 0.6) / (su * 0.4), 0, 1)); u = lerp(G[0], G[2], k); l = lerp(G[1], G[3], k); s = k; }
  else { const k = ease(clamp((t - end) / Math.max(4, m.recovery || 8), 0, 1)); u = lerp(G[2], 45, k); l = lerp(G[3], 105, k); s = 1 - k; }
  const low = m.crouch || (f.inp && f.inp.down);
  return { t: 2 + 3 * s, c: 0, hd: 0, tw: -4 - 4 * s, pt: 0, a1u: u, a1l: l, a2u: -18, a2l: 30,
    l1u: low ? 68 : 10 + 10 * s, l1l: low ? -8 : -4, l2u: low ? 6 : -12 - 8 * s, l2l: low ? -92 : -5 - 6 * s }; }
{ const base = updatePose; updatePose = function (f) { const r = base.apply(this, arguments), p = f && orGesture(f); if (p) { f.pose = { ...f.pose, ...p }; if (typeof hipFor === 'function') f.hipUp = hipFor(f.pose); } return r; }; }
let orDrawing = null;
{ const base = drawFighter; drawFighter = function (f) { orDrawing = f; const hu = f && f.hipUp, p = f && orGesture(f); if (p && typeof hipFor === 'function') f.hipUp = hipFor(p);
  try { return base.apply(this, arguments); } finally { orDrawing = null; if (p) f.hipUp = hu; } }; }
{ const base = drawBody; drawBody = function (key, pose) { const p = orDrawing && key === 'alchemist' && orGesture(orDrawing); if (p) arguments[1] = { ...pose, ...p }; return base.apply(this, arguments); }; }

/* ---- the three stone shapes. b = the hit boxes of this frame (the picture must fill them), tip last. ---- */
const orGlowLine = (pts, w, col) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore(); };
const OR_LOOK = {
  // A, comet: a heavy head stone, a tail of smaller and smaller ones weaving behind it on a band of light
  A(B, pal, d, back, kind) { const n = B.length, P = B.map(b => [b.cx, GROUND - b.cy]), tip = B[n - 1], R = (tip.x1 - tip.x0) / 2;
    if (back) { orGlowLine(P, R * 1.7, `rgba(${pal.core},.28)`); orGlowLine(P, R * 0.7, `rgba(${pal.core},.65)`); orGlowLine(P, R * 0.2, 'rgba(255,255,255,.8)');
      for (let i = 0; i < n - 1; i++) for (let j = 0; j < 2; j++) { const u = (i + j / 2) / (n - 1), a = P[i], b = P[i + 1] || a, x = lerp(a[0], b[0], j / 2), y = lerp(a[1], b[1], j / 2), w = Math.sin(u * 9 - globalT * 0.5) * R * 0.45;
        orStone(x, y + w, R * (0.3 + 0.55 * u), i * 2 + j + globalT * 0.2 * d, pal, false); } return; }
    orStone(P[n - 1][0], P[n - 1][1], R * 1.08, globalT * 0.35 * d, pal, true); for (const s of [-1, 1]) orStone(P[n - 1][0] - d * R * 0.9, P[n - 1][1] + s * R * 0.7, R * 0.38, s + globalT * 0.3, pal, false); },
  // B, giant limbs: the stones lock into ONE huge arm — a fist, a blade, a hammer, a boot or a shield wall — that does the move
  B(B, pal, d, back, kind) { const n = B.length, P = B.map(b => [b.cx, GROUND - b.cy]), tip = B[n - 1], R = (tip.x1 - tip.x0) / 2, [tx, ty] = P[n - 1];
    const q = P[Math.max(0, n - 2)], ang = Math.atan2(ty - q[1], tx - q[0]), from = P[Math.min(1, n - 2)];
    const poly = (pts, hot) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x * R, y * R) : ctx.moveTo(x * R, y * R)); ctx.closePath(); ctx.fillStyle = pal.body; ctx.fill(); ctx.strokeStyle = hot ? `rgba(${pal.hot},1)` : pal.line; ctx.lineWidth = 3; ctx.stroke(); };
    const crack = (...pts) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x * R, y * R) : ctx.moveTo(x * R, y * R)); ctx.strokeStyle = pal.line; ctx.lineWidth = 2; ctx.stroke(); };
    ctx.save(); ctx.lineJoin = 'round';
    if (back) { const dx = tx - from[0], dy = ty - from[1], L = Math.hypot(dx, dy); ctx.translate(from[0], from[1]); ctx.rotate(Math.atan2(dy, dx)); const k = L / R;
      poly([[0, -0.4], [k * 0.3, -0.62], [k * 0.62, -0.5], [k - 0.5, -0.72], [k - 0.5, 0.72], [k * 0.62, 0.55], [k * 0.3, 0.64], [0, 0.4]]); // one solid arm
      crack([k * 0.3, -0.62], [k * 0.36, 0], [k * 0.3, 0.64]); crack([k * 0.62, -0.5], [k * 0.58, 0.05], [k * 0.62, 0.55]); ctx.restore(); return; }
    ctx.translate(tx, ty); ctx.rotate(ang); if (Math.cos(ang) < 0) ctx.scale(1, -1);
    if (kind === 'lp2') { poly([[-1, -0.75], [0.1, -0.55], [1.45, 0], [0.1, 0.55], [-1, 0.75], [-0.6, 0]], true); crack([-0.6, 0], [1.2, 0]); } // a blade
    else if (kind === 'ham') { poly([[-0.7, -1.25], [0.75, -1.25], [1, -0.9], [1, 0.9], [0.75, 1.25], [-0.7, 1.25], [-0.95, 0]], true); crack([-0.7, -0.45], [0.95, -0.35]); crack([-0.7, 0.45], [0.95, 0.35]); } // a hammer head
    else if (kind === 'skim' || kind === 'lowk') { poly([[-1.1, -1], [-0.3, -1], [-0.1, -0.15], [1.05, 0], [1.25, 0.5], [1.05, 0.85], [-1.1, 0.85]], true); crack([-1.1, 0.45], [1.2, 0.45]); } // a boot
    else if (kind === 'shield' || kind === 'tackle') { poly([[-0.45, -1.3], [0.55, -1.1], [0.85, 0], [0.55, 1.1], [-0.45, 1.3]], true); crack([0.05, -1.15], [0.2, 0], [0.05, 1.15]); crack([-0.45, 0], [0.85, 0]); } // a shield
    else { poly([[-1.05, -0.8], [0.25, -1.05], [0.6, -0.9], [0.6, 0.85], [-0.2, 1], [-1.05, 0.7]], true); // a fist: the palm,
      for (let i = 0; i < 4; i++) { const y = -0.95 + i * 0.47; poly([[0.5, y], [1.12, y + 0.04], [1.2, y + 0.24], [1.12, y + 0.44], [0.5, y + 0.47]], true); } // four fingers
      poly([[-0.55, 0.55], [0.55, 0.45], [0.8, 0.8], [0.45, 1.1], [-0.45, 0.98]], true); crack([-1.05, -0.1], [-0.2, 0]); } // the thumb over them
    ctx.restore(); },
  // C, the ring itself: it is thrown out like a lasso and reels back; a ball of stones at its far end
  C(B, pal, d, back, kind) { const n = B.length, P = B.map(b => [b.cx, GROUND - b.cy]), tip = B[n - 1], R = (tip.x1 - tip.x0) / 2, a = P[0], z = P[n - 1];
    const len = Math.hypot(z[0] - a[0], z[1] - a[1]) || 1, ux = (z[0] - a[0]) / len, uy = (z[1] - a[1]) / len, N = 14;
    const bow = kind === 'ham' ? -45 : 0, pt = i => { const an = i / N * Math.PI * 2 + globalT * 0.22 * d, u = (1 - Math.cos(an)) / 2, side = Math.sin(an) * R * 0.85, lift = Math.sin(Math.PI * u) * bow;
      return [a[0] + ux * len * u - uy * side, a[1] + uy * len * u + ux * side + lift, Math.sin(an) * d]; };
    if (back) { const loop = []; for (let i = 0; i <= 28; i++) loop.push(pt(i / 2)); orGlowLine(loop, 11, `rgba(${pal.core},.5)`); orGlowLine(loop, 3, 'rgba(255,255,255,.7)');
      for (let i = 0; i < N; i++) { const [x, y, depth] = pt(i); orStone(x, y, R * (0.42 + 0.1 * depth), i + globalT * 0.3, pal, false); } return; }
    for (let k = 0; k < 4; k++) { const an = k / 4 * Math.PI * 2 + globalT * 0.4 * d; orStone(z[0] + Math.cos(an) * R * 0.55, z[1] + Math.sin(an) * R * 0.55, R * 0.6, an, pal, true); }
    orStone(z[0], z[1], R * 0.55, -globalT * 0.4, pal, true); },
};
{ const base = orDrawBlow; orDrawBlow = function (f, g, back) {
  const a = g.act, L = OR_LOOK[OR_STYLE];
  if (!L || !orLive(g) || a.kind === 'collapse' || !g.orbB.length) return base.apply(this, arguments);
  L(g.orbB, golemPal(f), g.facing, back, a.kind); }; }
// while a blow is out the stones left in the ring fade back, so the blow reads by itself
{ const base = orDrawRing; orDrawRing = function (f, g, front) { if (!OR_STYLE || !orLive(g)) return base.apply(this, arguments); ctx.save(); ctx.globalAlpha *= 0.3; try { return base.apply(this, arguments); } finally { ctx.restore(); } }; }
