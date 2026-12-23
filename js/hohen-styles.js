'use strict';
/* Hohen, the stones' attack styles (1.7.23, owner: 'some actions are weird, use the stones').
   1. His body: he stands and CONDUCTS. One gesture per kind of order, legs quiet, face clear; no lunges or punches at air.
      Set on f.pose too, so the hurt box follows the picture.
   2. The stones: three shapes of the same blow (same boxes, same frames) — 'A' comet (owner's pick), 'B' giant limbs, 'C' the ring itself. */
let OR_STYLE = 'A';
// every command has its own start-up (owner: 'different start frame for everything'); the rest keep their rows
for (const [k, su] of [['lowj', 13], ['skim', 14], ['skimS', 14], ['hp', 15], ['shield', 19], ['lp2', 12], ['ham', 21]]) GOLEM_ACT[k].su = su;
// his stance per command: [wind, strike]; each = [front arm, back arm, legs] (angles: 0 down, 90 forward, 180 up)
const OR_LEGS = { narrow: [6, 0, -6, -8], wide: [30, 4, -28, -34], horse: [45, -6, -35, -55], kneel: [68, -8, 6, -92], crane: [88, -35, -4, -6], rear: [32, 28, -10, -40], fore: [22, -20, -30, -34],
  sit: [96, -74, 70, -96], bowl: [52, -14, -48, -58], tall: [3, 1, -3, -4], star: [42, 40, -42, -40] };
const OR_STANCE = {
  lp: [[60, 130, -38, 62, 'tall'], [91, 92, -40, 64, 'tall']], // finger gun, hand on hip
  lp2: [[120, 150, -120, -150, 'tall'], [55, 40, -55, -40, 'tall']], // scissors: both arms snap down
  sky: [[30, 120, 20, 115, 'kneel'], [148, 158, -148, -158, 'kneel']], // releases a bird: V of the arms
  lowj: [[-20, 110, 40, 130, 'wide'], [88, 90, -30, 110, 'star']], // piston punch from the hip
  skim: [[40, 140, 30, 135, 'sit'], [62, 112, 48, 118, 'sit']], // snake charmer, sitting on the floor
  hp: [[-40, 20, -20, 30, 'narrow'], [86, 100, -30, 10, 'fore']], // reaches out and grips
  upper: [[150, 175, -30, 20, 'horse'], [165, 180, -60, -40, 'tall']], // stirs the air overhead
  ring: [[90, 140, -90, -140, 'tall'], [92, 92, -92, -92, 'star']], // T shape, the saw turns round him
  lowk: [[-95, -80, 60, 80, 'bowl'], [40, 45, -100, -90, 'bowl']], // bowling
  shield: [[20, 30, 10, 20, 'horse'], [110, 160, 95, 150, 'star']], // hauls the wall up from the floor
  tackle: [[20, 80, -10, 70, 'wide'], [50, 100, 25, 88, 'star']], // holds a cannon at the hip
  collapse: [[96, 100, -96, -100, 'tall'], [72, 98, 66, 92, 'crane']], // arms wide, then claps on one leg
  ham: [[180, 200, -20, 30, 'crane'], [40, 45, -60, -30, 'wide']], // swings the pendulum
  rise: [[30, 80, 20, 70, 'horse'], [95, 150, 80, 145, 'tall']], // palms up, lifting
  alUpStone: [[-150, -170, 60, 90, 'rear'], [70, 80, -50, -20, 'fore']], // overarm catapult throw
  alTrap: [[140, 165, 130, 160, 'kneel'], [30, 20, 18, 12, 'kneel']], // both palms to the ground
  alBedrock: [[-25, -70, -30, -75, 'tall'], [-25, -70, -30, -75, 'tall']], // hands behind his back, waiting
  alOrbitBurst: [[40, 130, 30, 120, 'horse'], [140, 142, -140, -142, 'star']],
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
  const kk = orKey(m), stir = (kk === 'upper' || kk === 'ham') && t <= su ? Math.sin(t / su * Math.PI * 4) * 35 : 0; // (two turns of the hand in the wind-up)
  return { t: 3, c: 0, hd: 0, tw: -4, pt: 0, a1u: j(0) + stir, a1l: j(1) + stir, a2u: j(2), a2l: j(3), l1u: l(0), l1l: l(1), l2u: l(2), l2l: l(3) }; }
{ const base = updatePose; updatePose = function (f) { const r = base.apply(this, arguments), p = f && orGesture(f); if (p) { f.pose = { ...f.pose, ...p }; if (typeof hipFor === 'function') f.hipUp = hipFor(f.pose); } return r; }; }
let orDrawing = null;
{ const base = drawFighter; drawFighter = function (f) { orDrawing = f; const hu = f && f.hipUp, p = f && orGesture(f); if (p && typeof hipFor === 'function') f.hipUp = hipFor(p);
  try { return base.apply(this, arguments); } finally { orDrawing = null; if (p) f.hipUp = hu; } }; }
{ const base = drawBody; drawBody = function (key, pose) { const p = orDrawing && key === 'alchemist' && orGesture(orDrawing); if (p) arguments[1] = { ...pose, ...p }; return base.apply(this, arguments); }; }

/* ---- the three stone shapes. b = the hit boxes of this frame (the picture must fill them), tip last. ---- */
const orGlowLine = (pts, w, col) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore(); };
const OR_LOOK = {
  // A (the owner's pick): every command turns the stones into a DIFFERENT thing; each one fills the same hit boxes
  A(B, pal, d, back, kind) { const n = B.length, P = B.map(b => [b.cx, GROUND - b.cy]), tip = B[n - 1], R = (tip.x1 - tip.x0) / 2, t = globalT, [sx, sy] = P[0], [ex, ey] = P[n - 1], k = kind.replace(/S$/, '');
    const len = Math.hypot(ex - sx, ey - sy) || 1, ang = Math.atan2(ey - sy, ex - sx);
    const along = fn => { ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang); if (Math.cos(ang) < 0) ctx.scale(1, -1); fn(len); ctx.restore(); }; // x along the blow, y down
    const poly = (pts, fill = pal.body, line = pal.line, w = 3) => { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = w; ctx.stroke(); };
    const hot = `rgba(${pal.hot},1)`, core = a => `rgba(${pal.core},${a})`;
    const disc = (x, y, r, fill = pal.body, line = pal.line) => { ctx.beginPath(); ctx.arc(x, y, Math.max(1, r), 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = line; ctx.lineWidth = 3; ctx.stroke(); };
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (k === 'lp') { // RAILGUN: two rails and one white-hot bullet
      along(L => { if (back) { for (const s of [-1, 1]) poly([[0, s * R * 0.55], [L * 0.7, s * R * 0.45], [L * 0.7, s * R * 0.75], [0, s * R * 0.9]]); orGlowLine([[0, 0], [L, 0]], R * 0.9, core(0.5)); orGlowLine([[0, 0], [L, 0]], 4, '#fff');
          for (let i = 1; i < 4; i++) { ctx.strokeStyle = core(0.8); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(L * i / 4, 0, 4, R * (0.5 + i * 0.18), 0, 0, Math.PI * 2); ctx.stroke(); } }
        else poly([[L - R, -R * 0.6], [L + R * 0.3, -R * 0.6], [L + R, 0], [L + R * 0.3, R * 0.6], [L - R, R * 0.6]], '#fff6dc', hot); }); }
    else if (k === 'lp2') { // SCISSORS: two long blades crossing
      along(L => { if (back) return; const o = 0.5 * Math.abs(Math.sin(t * 0.6)) * 0.3 + 0.04; for (const s of [-1, 1]) { ctx.save(); ctx.translate(L * 0.42, 0); ctx.rotate(s * o);
            poly([[-6, -s * 2], [L * 0.62, -s * R * 0.55], [L * 0.62 + R * 0.4, 0], [0, s * R * 0.45]], '#cfd6e6', hot, 2); ctx.strokeStyle = pal.line; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-L * 0.3, s * R * 0.8, R * 0.5, 0, Math.PI * 2); ctx.moveTo(-L * 0.3 + R * 0.45, s * R * 0.6); ctx.lineTo(0, 0); ctx.stroke(); ctx.restore(); }
        disc(L * 0.42, 0, 5, hot); }); }
    else if (k === 'sky') { // STONE BIRD: it soars up from his hands, wings beating
      const u = Math.atan2(ey - sy, ex - sx), flap = Math.sin(t * 0.7) * 0.55;
      if (back) { orGlowLine(P, R * 0.5, core(0.45)); for (let i = 1; i < n - 1; i++) { ctx.save(); ctx.translate(P[i][0], P[i][1]); ctx.rotate(u); poly([[10, 0], [-12, -7], [-6, 0], [-12, 7]], core(0.8), hot, 1.5); ctx.restore(); } }
      else { ctx.translate(ex, ey); ctx.rotate(u); for (const s of [-1, 1]) { ctx.save(); ctx.rotate(s * flap); poly([[4, s * 4], [-R * 0.3, s * R * 1.8], [-R * 0.8, s * R * 1.35], [-R * 1.0, s * R * 1.55], [-R * 1.2, s * R * 0.9], [-R * 0.7, s * 4]], pal.body, hot, 2.5); ctx.restore(); }
        poly([[R * 1.35, 0], [R * 0.6, -R * 0.35], [-R * 0.9, -R * 0.28], [-R * 1.6, 0], [-R * 0.9, R * 0.28], [R * 0.6, R * 0.35]], pal.body, hot); poly([[R * 1.0, -4], [R * 1.6, 1], [R * 1.0, 5]], '#ffd35a', pal.line, 2); disc(R * 0.65, -R * 0.12, 3, '#fff'); } }
    else if (k === 'lowj') { // PISTON: square blocks telescoping out, a flat ram plate at the end
      along(L => { if (back) { const m = 4; for (let i = 0; i < m; i++) { const x0 = L * i / m, x1 = L * (i + 1) / m, h = R * (0.35 + 0.13 * i); poly([[x0, -h], [x1, -h], [x1, h], [x0, h]]); ctx.fillStyle = pal.light; ctx.fillRect(x0 + 4, -h + 4, x1 - x0 - 8, 4); } }
        else { poly([[L - 8, -R * 1.25], [L + R * 0.6, -R * 1.25], [L + R * 0.6, R * 1.25], [L - 8, R * 1.25]], pal.body, hot); for (const y of [-R * 0.8, R * 0.8]) for (const x of [2, R * 0.4]) disc(L + x, y, 3.5, hot); } }); }
    else if (k === 'skim') { // SERPENT: a stone snake slithering on the floor
      const q = []; for (let i = 0; i <= 16; i++) { const u = i / 16; q.push([lerp(sx, ex, u), lerp(sy, ey, u) + Math.sin(u * 11 - t * 0.6) * R * 0.55 * (1 - u * 0.5)]); }
      if (back) { for (let i = 0; i < 16; i++) disc(q[i][0], q[i][1], R * (0.25 + 0.55 * i / 16), i % 2 ? pal.body : pal.light); }
      else { ctx.translate(ex, ey); ctx.scale(d, 1); poly([[-R, -R * 0.8], [R * 0.4, -R * 1.0], [R * 1.5, -R * 0.45], [R * 0.2, -R * 0.1], [-R * 0.8, 0]], pal.body, hot); poly([[-R * 0.8, R * 0.1], [R * 0.2, R * 0.1], [R * 1.35, R * 0.75], [-R * 0.3, R * 0.85]], pal.body, hot);
        disc(R * 0.15, -R * 0.55, 4, '#ff5a3c'); for (const x of [R * 0.6, R * 1.0]) { poly([[x, -R * 0.35], [x + 4, R * 0.05], [x + 8, -R * 0.35]], '#fff', pal.line, 1); } ctx.strokeStyle = '#ff5a3c'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(R * 0.2, 0); ctx.lineTo(R * 1.7, Math.sin(t) * 3); ctx.lineTo(R * 2.0, -5); ctx.moveTo(R * 1.7, Math.sin(t) * 3); ctx.lineTo(R * 2.0, 5); ctx.stroke(); } }
    else if (k === 'hp') { // GIANT CLAW HAND, side view: fingers above, thumb below, closing on them
      along(L => { const c = Math.abs(Math.sin(t * 0.25)) * 0.22;
        if (back) { poly([[0, -R * 0.3], [L - R * 1.2, -R * 0.55], [L - R * 1.2, R * 0.55], [0, R * 0.3]]); return; }
        ctx.translate(L - R * 0.8, 0); const finger = (s, lift) => { ctx.save(); ctx.rotate(s * (lift - c)); ctx.lineCap = 'round'; const pts = [[0, s * R * 0.35], [R * 0.75, s * R * 0.95], [R * 1.6, s * R * 0.9], [R * 2.0, s * R * 0.25]];
            for (const [w, col] of [[17, hot], [12, pal.body]]) { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); } for (const [x, y] of pts.slice(1, 3)) disc(x, y, 4, pal.light); ctx.restore(); };
        finger(-1, 0.34); finger(-1, 0.04); finger(1, 0.2); disc(0, 0, R * 0.7, pal.body, hot); disc(0, 0, R * 0.28, core(0.9), hot); }); }
    else if (k === 'upper' || k === 'rise') { // TORNADO (↓ + I) / STAIRCASE (juggle)
      if (k === 'rise') { if (back) B.forEach((b, i) => { const [x, y] = P[i]; poly([[x - R, y - 5], [x + R, y - 5], [x + R * 0.8, y + 9], [x - R * 0.8, y + 9]], pal.body, hot, 2.5); ctx.fillStyle = pal.light; ctx.fillRect(x - R * 0.8, y - 3, R * 1.6, 3); }); else poly([[ex, ey - R], [ex + R * 0.6, ey - 4], [ex - R * 0.6, ey - 4]], hot, pal.line); }
      else along(L => { const m = 9; for (let i = 0; i <= m; i++) { const u = i / m, x = L * u, w = R * (0.2 + 1.15 * u), sw = Math.sin(t * 0.8 - i * 0.9) * 6; ctx.strokeStyle = i % 2 ? core(0.95) : 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.5 + u * 3; ctx.beginPath(); ctx.ellipse(x, sw, w * 0.32, w, 0, back ? Math.PI * 0.5 : -Math.PI * 0.5, back ? Math.PI * 1.5 : Math.PI * 0.5); ctx.stroke();
          if (!back && i % 3 === 1) orStone(x + Math.cos(t + i) * 8, sw + Math.sin(t * 0.8 + i * 2) * w * 0.8, 8, t * 0.6 + i, pal, false); } }); }
    else if (k === 'ring') { // BUZZ SAW: one flat toothed disc round his waist
      const cx = (sx + ex) / 2, rx = Math.abs(ex - sx) / 2 + R * 0.4, ry = R * 0.85; ctx.translate(cx, sy); ctx.beginPath(); const m = 28;
      for (let i = 0; i <= m; i++) { const a = (back ? Math.PI : 0) + i / m * Math.PI, tooth = ((Math.floor((a + t * 0.5 * d) / (Math.PI / 14)) % 2) + 2) % 2 ? 1.16 : 1, x = Math.cos(a) * rx * tooth, y = Math.sin(a) * ry * tooth; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      for (let i = m; i >= 0; i--) { const a = (back ? Math.PI : 0) + i / m * Math.PI; ctx.lineTo(Math.cos(a) * rx * 0.62, Math.sin(a) * ry * 0.5); } ctx.closePath(); ctx.fillStyle = '#b9c0d4'; ctx.fill(); ctx.strokeStyle = hot; ctx.lineWidth = 2.5; ctx.stroke();
      for (let i = 0; i < 5; i++) { const a = (back ? Math.PI : 0) + ((t * 0.5 * d + i * 0.63) % Math.PI + Math.PI) % Math.PI; ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(Math.cos(a) * rx * 0.66, Math.sin(a) * ry * 0.55); ctx.lineTo(Math.cos(a) * rx * 0.96, Math.sin(a) * ry * 0.95); ctx.stroke(); } }
    else if (k === 'lowk') { // MILLSTONE: one huge rolling wheel
      if (back) { orGlowLine([[sx, ey + R * 0.7], [ex - d * R, ey + R * 0.7]], 6, core(0.6)); for (let i = 0; i < 7; i++) disc(ex - d * (R + 10 + i * 14), ey + R * 0.6 - ((t * 2 + i * 9) % 20), 6 - i * 0.5, 'rgba(190,170,140,.7)', 'rgba(190,170,140,.2)'); }
      else { ctx.translate(ex, ey - 6); ctx.rotate(t * 0.45 * d); disc(0, 0, R * 1.3, pal.body, hot); disc(0, 0, R * 0.92, 'rgba(0,0,0,.12)'); for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); ctx.strokeStyle = pal.line; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(R * 0.3, 0); ctx.lineTo(R * 1.2, 0); ctx.stroke(); } disc(0, 0, R * 0.3, '#2a2030', hot); } }
    else if (k === 'shield') { // CASTLE WALL: brick rows with battlements, pushed forward
      if (!back) { const h = R * 1.35, w = R * 1.15; ctx.translate(ex, ey); ctx.scale(d, 1); for (let r = 0; r < 5; r++) { const y = -h + r * h * 0.4, off = r % 2 ? w * 0.5 : 0; for (let x = -w - off; x < w; x += w) { const x0 = Math.max(-w, x), x1 = Math.min(w, x + w); if (x1 - x0 > 3) poly([[x0, y], [x1, y], [x1, y + h * 0.4], [x0, y + h * 0.4]], r % 2 ? pal.body : pal.light, pal.line, 2); } }
          for (const x of [-w, -w * 0.2, w * 0.6]) poly([[x, -h - 13], [x + w * 0.4, -h - 13], [x + w * 0.4, -h], [x, -h]], pal.body, hot, 2); ctx.strokeStyle = hot; ctx.lineWidth = 3; ctx.strokeRect(-w, -h, w * 2, h * 2); }
      else for (let i = 0; i < 5; i++) orGlowLine([[sx, sy - R + i * R * 0.5], [ex - d * R * 1.3, sy - R + i * R * 0.5]], 2, core(0.55)); }
    else if (k === 'tackle') { // CANNON BEAM: a barrel at his hip and a thick beam
      along(L => { if (back) { const w = R * (0.75 + 0.15 * Math.sin(t * 1.3)); ctx.fillStyle = core(0.45); ctx.fillRect(58, -w * 1.2, L - 58, w * 2.4); ctx.fillStyle = core(0.9); ctx.fillRect(58, -w * 0.7, L - 58, w * 1.4); ctx.fillStyle = '#fff'; ctx.fillRect(58, -w * 0.25, L - 58, w * 0.5);
            for (let i = 0; i < 5; i++) { const x = 60 + ((t * 18 + i * 70) % Math.max(1, L - 60)); ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(x, 0, 6, R * 1.25, 0, 0, Math.PI * 2); ctx.stroke(); } }
        else { poly([[0, -R * 0.9], [34, -R * 0.8], [62, -R * 1.25], [70, -R * 1.25], [70, R * 1.25], [62, R * 1.25], [34, R * 0.8], [0, R * 0.9]], '#4b4458', hot); ctx.fillStyle = pal.light; ctx.fillRect(8, -R * 0.55, 40, 4); disc(14, R * 0.9, 9, pal.body); disc(L, 0, R * 1.2, '#fff', hot); disc(L, 0, R * 0.6, core(1), core(0.2)); } }); }
    else if (k === 'ham') { // ANVIL ON A CHAIN: swung over from behind
      if (back) { for (let i = 0; i < 10; i++) { const u = i / 10, x = lerp(sx - d * 20, ex, u), y = lerp(sy - 10, ey, u) - Math.sin(Math.PI * u) * 34; ctx.strokeStyle = '#aab0c2'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.ellipse(x, y, i % 2 ? 9 : 5, i % 2 ? 5 : 9, 0, 0, Math.PI * 2); ctx.stroke(); } }
      else { ctx.translate(ex, ey); ctx.scale(d, 1); poly([[-R * 1.5, -R * 0.8], [R * 0.9, -R * 0.8], [R * 1.6, -R * 0.55], [R * 0.8, -R * 0.2], [R * 0.45, R * 0.1], [R * 0.55, R * 0.6], [R * 1.0, R * 1.0], [-R * 1.0, R * 1.0], [-R * 0.55, R * 0.6], [-R * 0.45, R * 0.1], [-R * 1.5, -R * 0.35]], '#4b4458', hot); ctx.fillStyle = '#8d86a0'; ctx.fillRect(-R * 1.3, -R * 0.72, R * 2.3, 5); } }
    else orStone(ex, ey, R, t * 0.3, pal, true);
    ctx.restore(); },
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
function orJaws(b, pal, k) { const x = b.cx, y = GROUND - b.cy, r = OR_SHAPE.collapse.r, gap = r * 0.9 * (1 - k); // STONE BEAST JAWS: top and bottom snap shut on the spot
  for (const s of [-1, 1]) { ctx.save(); ctx.translate(x, y + s * gap); ctx.scale(1, s); ctx.lineJoin = 'round'; ctx.fillStyle = pal.body; ctx.strokeStyle = `rgba(${pal.hot},1)`; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-r, 8); ctx.quadraticCurveTo(-r * 0.9, r * 1.05, 0, r); ctx.quadraticCurveTo(r * 0.9, r * 1.05, r, 8);
    for (let i = 0; i < 7; i++) { const x0 = r - i * r * 2 / 7; ctx.lineTo(x0 - r / 7, -r * 0.2); ctx.lineTo(x0 - r * 2 / 7, 8); } ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff5a3c'; ctx.beginPath(); ctx.arc(-r * 0.4, r * 0.55, 8, 0, Math.PI * 2); ctx.arc(r * 0.4, r * 0.55, 8, 0, Math.PI * 2); if (s < 0) ctx.fill(); ctx.restore(); } }
{ const base = orDrawBlow; orDrawBlow = function (f, g, back) {
  const a = g.act, L = OR_LOOK[OR_STYLE];
  if (!L || !orLive(g) || !g.orbB.length) return base.apply(this, arguments);
  if (a.kind === 'collapse') { if (OR_STYLE !== 'A') return base.apply(this, arguments); if (!back) orJaws(g.orbB[0], golemPal(f), clamp((a.t - GOLEM_ACT.collapse.su) / 4, 0, 1)); return; }
  L(g.orbB, golemPal(f), g.facing, back, a.kind); }; }
// while a blow is out the stones left in the ring fade back, so the blow reads by itself
{ const base = orDrawRing; orDrawRing = function (f, g, front) { if (!OR_STYLE || !orLive(g)) return base.apply(this, arguments); ctx.save(); ctx.globalAlpha *= 0.3; try { return base.apply(this, arguments); } finally { ctx.restore(); } }; }
// where the stones gather while he winds up: a different shape for every command. [forward of Hohen, height] for stone i of 8
const OR_FORM = {
  lp: i => [40 + Math.floor(i / 2) * 16, i % 2 ? 100 : 122], // two rails
  lp2: i => { const u = (i % 4) / 3 - 0.5, s = i < 4 ? 1 : -1; return [20 + u * 90, 190 + u * 90 * s]; }, // an X overhead
  sky: i => i < 2 ? [34 + i * 12, 122] : [34 + (i % 2 ? 1 : -1) * (12 + Math.floor((i - 2) / 2) * 17), 134 + Math.floor((i - 2) / 2) * 13], // a bird with spread wings
  lowj: i => [22 + (i % 4) * 14, i < 4 ? 94 : 68], // a square block
  skim: (i, t) => [46 + Math.cos(i * 0.9 + t * 0.2) * 30, 6 + i * 11], // a coil rising like a charmed snake
  hp: i => i < 4 ? [30 + i * 4, 196 - i * 2 + (i === 0 ? -20 : 0)] : [50 + (i - 4) * 14, 180], // a hand held high
  upper: (i, t) => [44 + Math.cos(i * 1.6 + t * 0.6) * (8 + i * 6), 8 + i * 13], // a funnel
  ring: (i, t) => [Math.cos(i * 0.785 + t * 0.55) * 96, 90 + Math.sin(i * 0.785 + t * 0.55) * 14], // a flat disc spinning up
  lowk: (i, t) => [-70 + Math.cos(i * 0.785 + t * 0.4) * 30, 34 + Math.sin(i * 0.785 + t * 0.4) * 30], // a wheel
  shield: i => [54 + (i % 2) * 24, 14 + Math.floor(i / 2) * 22], // bricks laid row by row
  tackle: i => [-26 + Math.floor(i / 2) * 22, i % 2 ? 62 : 90], // a barrel at the hip
  ham: (i, t) => i < 5 ? [-20 - i * 13, 100 + i * 17] : [-90 + (i - 5) * 20, 200], // a chain and weight raised behind
  rise: i => [20 + i * 15, 8 + i * 9], // steps
};
{ const base = orSlot; orSlot = function (g, i, wind) { const q = base.apply(this, arguments), a = g.act, A = a && GOLEM_ACT[a.kind];
  if (OR_STYLE !== 'A' || !A || !A.reach || A.leap || a.t > A.su || i >= 8) return q;
  const k = clamp(a.t / Math.max(4, A.su * 0.55), 0, 1), e = k * k * (3 - 2 * k), kind = a.kind.replace(/S$/, '');
  let x, h; if (kind === 'collapse') { const S = OR_SHAPE.collapse, an = i * 0.785 + globalT * 0.25, r = 130 - 40 * k; x = g.x + g.facing * S.spot[0] + Math.cos(an) * r; h = S.spot[1] + Math.sin(an) * r * 0.8; }
  else { const F = OR_FORM[kind]; if (!F) return q; const p = F(i, globalT); x = orHx(g) + g.facing * p[0]; h = (g.hy != null ? g.hy : orH(g)) + p[1]; }
  return [lerp(q[0], x, e), lerp(q[1], GROUND - h, e), lerp(q[2], 9, e), q[3], lerp(q[4], (x - orHx(g)) * g.facing < -10 ? -0.2 : 1, e)]; }; }
// Stone Lob = CATAPULT, Trap = BEAR TRAP, Elbow = DRILL with thrusters, Counter = HEXAGON MIRROR
{ const base = drawGolemFront; drawGolemFront = function (f) { const r = base.apply(this, arguments), m = f.state === 'attack' && f.move, g = f.golem;
  if (OR_STYLE !== 'A' || !OR_ON || !g || g.broken || !m || f.ch.fused) return r;
  const pal = golemPal(f), d = f.facing, y0 = GROUND - f.y, hot = `rgba(${pal.hot},1)`, k = clamp(f.mf / Math.max(1, m.startup), 0, 1), end = m.startup + m.active + m.recovery, fade = clamp((end - f.mf) / 8, 0, 1);
  ctx.save(); ctx.translate(f.x, y0); ctx.scale(d, 1); ctx.globalAlpha *= fade; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (m.id === 'alUpStone') { const sw = k < 0.65 ? -0.2 - k : lerp(-0.85, 1.25, (k - 0.65) / 0.35); ctx.translate(-42, -8); ctx.fillStyle = pal.body; ctx.strokeStyle = hot; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-26, 8); ctx.lineTo(0, -34); ctx.lineTo(26, 8); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.translate(0, -34); ctx.rotate(sw); ctx.fillRect(-5, -78, 10, 98); ctx.strokeRect(-5, -78, 10, 98); ctx.beginPath(); ctx.arc(0, -82, 15, 0, Math.PI); ctx.fill(); ctx.stroke(); orStone(0, 24, 15, 0, pal, false); if (k < 0.9) orStone(0, -88, 11, f.mf, pal, true); }
  else if (m.id === 'alTrap') { const open = 1 - clamp((f.mf - m.startup) / 5, 0, 1), x = 70 + 70 * k; for (const s of [-1, 1]) { ctx.save(); ctx.translate(x, -6); ctx.rotate(s * (0.15 + open * 0.95)); ctx.fillStyle = '#8d86a0'; ctx.strokeStyle = hot; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, 0); for (let i = 0; i < 5; i++) { ctx.lineTo(s * (6 + i * 11), -16); ctx.lineTo(s * (12 + i * 11), -4); } ctx.lineTo(s * 62, 4); ctx.lineTo(0, 6); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); } }
  else if (m.id === 'alElbow') { const h = -92; ctx.fillStyle = '#b9c0d4'; ctx.strokeStyle = hot; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(24, h - 18); ctx.lineTo(72, h + 2); ctx.lineTo(24, h + 22); ctx.closePath(); ctx.fill(); ctx.stroke(); for (let i = 0; i < 4; i++) { const x = 34 + ((i * 13 + f.mf * 5) % 34), w = 20 * (1 - (x - 24) / 48); ctx.beginPath(); ctx.moveTo(x, h - w); ctx.lineTo(x + 8, h + w); ctx.stroke(); }
    for (const dy of [6, 30]) { ctx.fillStyle = `rgba(${pal.core},.8)`; ctx.beginPath(); ctx.moveTo(-18, h + dy - 9); ctx.lineTo(-58 - (f.mf % 3) * 12, h + dy); ctx.lineTo(-18, h + dy + 9); ctx.closePath(); ctx.fill(); orStone(-12, h + dy, 11, 0, pal, false); } }
  else if (m.id === 'alBedrock') { const s = 20; for (const [cx, cy] of [[78, -52], [78, -87], [78, -122], [96, -70], [96, -105]]) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; const px = cx + Math.cos(a) * s * k, py = cy + Math.sin(a) * s * k; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fillStyle = `rgba(${pal.core},.28)`; ctx.fill(); ctx.strokeStyle = hot; ctx.lineWidth = 2.5; ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 3; const x = 66 + (f.mf * 6) % 44; ctx.beginPath(); ctx.moveTo(x, -130); ctx.lineTo(x - 14, -50); ctx.stroke(); }
  ctx.restore(); return r; }; }
// no gold gathering ring over his face on Stone Lob (never cover faces)
if (typeof drawWindFX === 'function') { const base = drawWindFX; drawWindFX = function (f) { if (f && f.key === 'alchemist' && f.move && (f.move.id === 'alUpStone' || f.move.id === 'alElbow')) return; return base.apply(this, arguments); }; }
if (typeof gatherFX === 'function') { const base = gatherFX; gatherFX = function (f) { if (OR_ON && f && f.key === 'alchemist' && f.move && (f.move.id === 'alUpStone' || f.move.id === 'alElbow')) return; return base.apply(this, arguments); }; }
