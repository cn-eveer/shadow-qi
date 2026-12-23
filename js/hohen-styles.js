'use strict';
/* Hohen, the stones' attack styles (1.7.23, owner: 'some actions are weird, use the stones').
   1. His body: he stands and CONDUCTS. One gesture per kind of order, legs quiet, face clear; no lunges or punches at air.
      Set on f.pose too, so the hurt box follows the picture.
   2. The stones: three shapes of the same blow (same boxes, same frames) — 'A' comet (owner's pick), 'B' giant limbs, 'C' the ring itself. */
let OR_STYLE = 'A';
// every command has its own start-up (owner: 'different start frame for everything'); the rest keep their rows
for (const [k, su] of [['lowj', 13], ['skim', 14], ['skimS', 14], ['hp', 15], ['shield', 19], ['lp2', 12], ['ham', 21]]) GOLEM_ACT[k].su = su;
// his stance per command: [wind, strike]; each = [front arm, back arm, legs] (angles: 0 down, 90 forward, 180 up)
const OR_LEGS = { narrow: [6, 0, -6, -8], wide: [30, 4, -28, -34], horse: [45, -6, -35, -55], kneel: [68, -8, 6, -92], crane: [75, -20, -4, -6], rear: [32, 28, -10, -40], fore: [22, -20, -30, -34] };
const OR_STANCE = {
  lp: [[20, 110, -25, 20, 'narrow'], [95, 95, -35, 70, 'narrow']], // flick
  lp2: [[50, 150, 20, 90, 'narrow'], [-30, 60, 100, 100, 'fore']], // backhand: the other arm
  sky: [[20, 40, 10, 30, 'kneel'], [155, 168, -50, -40, 'kneel']], // one hand to the sky
  lowj: [[-30, 70, -45, 40, 'rear'], [72, 86, 60, 82, 'fore']], // two palms push
  skim: [[-75, -55, 20, 60, 'kneel'], [42, 50, -65, -50, 'kneel']], // skipping a stone
  ring: [[-55, -20, -80, -50, 'wide'], [95, 90, -95, -90, 'wide']], // arms sweep open
  hp: [[130, 145, 25, 40, 'narrow'], [82, 100, 68, 86, 'wide']], // claws close
  upper: [[8, 20, -30, 15, 'horse'], [125, 178, -25, 55, 'narrow']], // rising
  lowk: [[150, 172, 140, 165, 'wide'], [42, 40, 30, 32, 'kneel']], // both hands drive down
  shield: [[-60, -20, 10, 60, 'narrow'], [92, 12, -10, 55, 'horse']], // forearm wall
  tackle: [[90, 92, -100, 30, 'rear'], [-40, 55, 92, 92, 'fore']], // archer draw, then spear
  collapse: [[150, 162, -150, -162, 'crane'], [58, 52, 48, 40, 'horse']], // knee up, then stamp and clap down
  ham: [[175, 205, 165, 195, 'narrow'], [55, 50, 45, 40, 'fore']], // overhead chop
  rise: [[30, 20, -30, -20, 'horse'], [140, 152, -140, -152, 'narrow']], // V lift
  alUpStone: [[-80, -60, 30, 80, 'fore'], [128, 142, -40, 0, 'narrow']], // underhand lob
  alTrap: [[120, 155, -20, 30, 'crane'], [36, 18, -55, -35, 'kneel']], // plant it
  alBedrock: [[-18, -55, -24, -60, 'narrow'], [48, 18, -48, -18, 'wide']], // hands behind, then open
  alOrbitBurst: [[40, 130, 30, 120, 'horse'], [118, 122, -118, -122, 'wide']],
};
const orKey = m => m.id === 'alUpStone' || m.id === 'alTrap' || m.id === 'alBedrock' || m.id === 'alOrbitBurst' ? m.id : m.gKind ? m.gKind.replace(/S$/, '') : null;
function orGesture(f) { // the pose for this frame of an order, or null when he fights with his own body
  const m = f.state === 'attack' && f.move;
  if (!OR_ON || !OR_STYLE || f.key !== 'alchemist' || f.ch.fused || !m || f.y > 0 || m.super || m.label === 'Body Strike') return null;
  const S = OR_STANCE[orKey(m)]; if (!S) return null;
  const su = Math.max(2, m.startup), end = m.startup + m.active, t = f.mf, ease = k => k * k * (3 - 2 * k);
  const rest = [45, 105, -18, 30, 'narrow'], W = S[0], X = S[1];
  let A = rest, B = W, k;
  if (t <= su * 0.65) k = ease(clamp(t / (su * 0.65), 0, 1));
  else if (t <= end) { A = W; B = X; k = ease(clamp((t - su * 0.65) / (su * 0.35), 0, 1)); }
  else { A = X; B = rest; k = ease(clamp((t - end) / Math.max(4, m.recovery || 8), 0, 1)); }
  const j = i => lerp(A[i], B[i], k), LA = OR_LEGS[A[4]], LB = OR_LEGS[B[4]], leg = i => lerp(LA[i], LB[i], k);
  const low = m.crouch || (f.inp && f.inp.down), K = OR_LEGS.kneel, l = i => low ? K[i] : leg(i); // (a ↓ command stays down)
  return { t: 3, c: 0, hd: 0, tw: -4, pt: 0, a1u: j(0), a1l: j(1), a2u: j(2), a2l: j(3), l1u: l(0), l1l: l(1), l2u: l(2), l2l: l(3) }; }
{ const base = updatePose; updatePose = function (f) { const r = base.apply(this, arguments), p = f && orGesture(f); if (p) { f.pose = { ...f.pose, ...p }; if (typeof hipFor === 'function') f.hipUp = hipFor(f.pose); } return r; }; }
let orDrawing = null;
{ const base = drawFighter; drawFighter = function (f) { orDrawing = f; const hu = f && f.hipUp, p = f && orGesture(f); if (p && typeof hipFor === 'function') f.hipUp = hipFor(p);
  try { return base.apply(this, arguments); } finally { orDrawing = null; if (p) f.hipUp = hu; } }; }
{ const base = drawBody; drawBody = function (key, pose) { const p = orDrawing && key === 'alchemist' && orGesture(orDrawing); if (p) arguments[1] = { ...pose, ...p }; return base.apply(this, arguments); }; }

/* ---- the three stone shapes. b = the hit boxes of this frame (the picture must fill them), tip last. ---- */
const orGlowLine = (pts, w, col) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore(); };
const OR_LOOK = {
  // A, comet: a head stone with a tail. Each command has its own path round the same boxes
  A(B, pal, d, back, kind) { const n = B.length, P = B.map(b => [b.cx, GROUND - b.cy]), tip = B[n - 1], R = (tip.x1 - tip.x0) / 2, t = globalT, z = P[n - 1], k = kind.replace(/S$/, '');
    const at = u => { const v = clamp(u, 0, 1) * (n - 1), i = Math.min(n - 2, Math.floor(v)), a = P[Math.max(0, i)], b = P[i + 1] || a; return [lerp(a[0], b[0], v - i), lerp(a[1], b[1], v - i)]; };
    const band = (pts, w) => { orGlowLine(pts, w * 1.7, `rgba(${pal.core},.28)`); orGlowLine(pts, w * 0.7, `rgba(${pal.core},.65)`); orGlowLine(pts, w * 0.2, 'rgba(255,255,255,.8)'); };
    const tail = (off, size, count, w = R) => { const pts = []; for (let i = 0; i <= count; i++) { const u = i / count, [x, y] = at(u), [ox, oy] = off(u, i); pts.push([x + ox, y + oy]); } band(pts, w);
      for (let i = 0; i < count; i++) orStone(pts[i][0], pts[i][1], R * size * (0.45 + 0.55 * i / count), i + t * 0.25 * d, pal, false); };
    const head = (x, y, r, spin = 0.35) => orStone(x, y, r, t * spin * d, pal, true), N = Math.max(5, n * 2);
    if (k === 'ring') { const cx = (P[0][0] + z[0]) / 2, rx = Math.abs(z[0] - P[0][0]) / 2, E = a => [cx + Math.cos(a) * rx, P[0][1] + Math.sin(a) * R * 0.85]; // a flat circle swung right round him
      const arc = front => { const q = []; for (let i = 0; i <= 14; i++) q.push(E((front ? 0 : Math.PI) + i / 14 * Math.PI)); return q; };
      if (back) { band(arc(false), R * 0.6); return; } band(arc(true), R * 0.6); for (let h = 0; h < 3; h++) for (let j = 4; j >= 0; j--) { const [x, y] = E(t * 0.45 * d + h * 2.09 - j * 0.22 * d); orStone(x, y, R * (j ? 0.62 - j * 0.09 : 0.9), t * 0.3 + j, pal, !j); } return; }
    if (k === 'shield') { if (back) { for (const s of [-1, 0, 1]) tail(u => [0, s * R * 0.75 * u], 0.34, 5, R * 0.5); return; } for (const s of [-1, 0, 1]) head(z[0] - (s ? d * R * 0.35 : 0), z[1] + s * R * 0.75, R * 0.66, 0.2 + s * 0.1); return; } // three abreast: a wall
    if (k === 'tackle') { if (back) { for (const s of [0, Math.PI]) tail(u => [0, Math.sin(u * 13 - t * 0.7 + s) * R * 0.9], 0.5, 12, R * 0.6); return; } head(z[0], z[1], R * 1.2, 0.9); for (const s of [1, 2]) orStone(z[0] + d * s * R * 0.75, z[1], R * (0.7 - s * 0.2), t * 0.9, pal, true); return; } // a drilling spear: two twisted tails
    if (k === 'hp') { if (back) { for (const s of [-1, 1]) tail(u => [0, s * Math.sin(Math.PI * u) * R * 2.1], 0.45, 7, R * 0.55); return; } for (const s of [-1, 1]) head(z[0], z[1] + s * R * 0.55, R * 0.72, s * 0.3); return; } // two comets closing like claws
    if (k === 'upper' || k === 'rise') { if (back) { tail((u) => [Math.cos(u * 10 - t * 0.6) * R * 0.9 * (1 - u * 0.5), Math.sin(u * 10 - t * 0.6) * R * 0.3], 0.55, N + 4, R * 0.6); return; } head(z[0], z[1], R * 1.1, 0.8); return; } // corkscrew
    if (k === 'skim') { if (back) { tail(u => [0, -Math.abs(Math.sin(u * Math.PI * 3)) * R * 1.5], 0.6, 12, R * 0.45); return; } head(z[0], z[1], R, 1.1); return; } // skips along the floor
    if (k === 'lowk') { if (back) { tail(u => [0, R * 0.35], 0.4, 5, R * 0.8); for (let i = 0; i < 6; i++) orStone(z[0] - d * (R + i * 13), z[1] + R * 0.6 - ((t * 3 + i * 7) % 18), 5, t * 0.4 + i, pal, false); return; } head(z[0], z[1], R * 1.25, 0.7); for (let i = 0; i < 4; i++) { const a = t * 0.7 * d + i * Math.PI / 2; orStone(z[0] + Math.cos(a) * R * 0.95, z[1] + Math.sin(a) * R * 0.75, R * 0.4, a, pal, true); } return; } // a rolling boulder
    if (k === 'sky') { if (back) { for (const s of [-1, 1]) tail(u => [s * (1 - u) * R * 1.3, 0], 0.42, 8, R * 0.5); return; } head(z[0], z[1], R * 1.1, 0.5); return; } // two streams meet at a point
    if (k === 'ham') { if (back) { for (const s of [-1, 0, 1]) tail(u => [s * R * 0.6 * (1 - u), -Math.sin(Math.PI * u) * s * 10], 0.45, 7, R * 0.45); return; } head(z[0], z[1], R * 1.25, 0.15); head(z[0] - d * R * 0.5, z[1] - R * 0.8, R * 0.6, 0.2); head(z[0] + d * R * 0.4, z[1] - R * 0.9, R * 0.5, -0.2); return; } // three falling moons
    if (k === 'lp2') { if (back) { tail(u => [0, -Math.sin(Math.PI * u) * R * 1.5], 0.5, 8); return; } head(z[0], z[1], R, -0.5); return; } // hooks over
    if (k === 'lowj') { if (back) { tail(() => [0, 0], 0.78, n, R * 0.5); return; } head(z[0], z[1], R * 1.05, 0); head(z[0] + d * R * 0.8, z[1], R * 0.6, 0); return; } // a straight queue, like a spear butt
    if (back) { tail((u) => [0, Math.sin(u * 9 - t * 0.5) * R * 0.4], 0.5, N); return; } // the small fast flick
    head(z[0], z[1], R * 1.05); for (const s of [-1, 1]) orStone(z[0] - d * R * 0.9, z[1] + s * R * 0.7, R * 0.38, s + t * 0.3, pal, false); },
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
// where the stones gather while he winds up: a different shape for every command. [forward of Hohen, height] for stone i of 8
const OR_FORM = {
  lp: i => [42 - i * 3, 108 + (i % 2) * 7], lp2: i => [-48 - (i % 3) * 9, 138 - i * 5], lowj: i => [-22 - i * 15, 82],
  sky: i => [30 + (i % 3) * 15, 10 + Math.floor(i / 3) * 12], skim: i => [-24 - i * 17, 9],
  ring: (i, t) => [Math.cos(i * 0.785 + t * 0.3) * 108, 92 + Math.sin(i * 0.785 + t * 0.3) * 46],
  hp: (i, t) => [58 + (i % 4) * 9, i < 4 ? 158 - (i % 4) * 5 : 34 + (i % 4) * 5],
  upper: (i, t) => [52 + Math.cos(i * 1.3 + t * 0.35) * 30, 22 + i * 7 + Math.sin(i * 1.3 + t * 0.35) * 9],
  lowk: (i, t) => [-64 + Math.cos(i * 0.785 + t * 0.5) * 22, 34 + Math.sin(i * 0.785 + t * 0.5) * 22],
  shield: i => [46 + (i % 2) * 12, 24 + i * 17], tackle: (i, t) => [-52 - i * 12, 150 + Math.sin(i * 1.6 + t * 0.6) * (5 + i * 2)],
  ham: (i, t) => [34 + Math.cos(i * 0.785 + t * 0.12) * 34, 218 + Math.sin(i * 0.785 + t * 0.12) * 20],
  rise: i => [i % 2 ? 46 : -46, 16 + Math.floor(i / 2) * 26],
};
{ const base = orSlot; orSlot = function (g, i, wind) { const q = base.apply(this, arguments), a = g.act, A = a && GOLEM_ACT[a.kind];
  if (OR_STYLE !== 'A' || !A || !A.reach || A.leap || a.t > A.su || i >= 8) return q;
  const k = clamp(a.t / Math.max(4, A.su * 0.55), 0, 1), e = k * k * (3 - 2 * k), kind = a.kind.replace(/S$/, '');
  let x, h; if (kind === 'collapse') { const S = OR_SHAPE.collapse, an = i * 0.785 + globalT * 0.25, r = 130 - 40 * k; x = g.x + g.facing * S.spot[0] + Math.cos(an) * r; h = S.spot[1] + Math.sin(an) * r * 0.8; }
  else { const F = OR_FORM[kind]; if (!F) return q; const p = F(i, globalT); x = orHx(g) + g.facing * p[0]; h = (g.hy != null ? g.hy : orH(g)) + p[1]; }
  return [lerp(q[0], x, e), lerp(q[1], GROUND - h, e), lerp(q[2], 9, e), q[3], lerp(q[4], (x - orHx(g)) * g.facing < -10 ? -0.2 : 1, e)]; }; }
