'use strict';
/* ================= Hohen: the look of the six air arts and of the Elbow Drive (1.7.23, owner: '←←I and the air techniques are weird and plain') =================
   Drawing only: frames, damage and hit boxes stay where they are (hohen-air.js, alchemist.js). Each move has its own wind-up,
   strike and recovery pose, and its object is built from the ring's twelve stones: they leave his waist, form it inside the
   hit box, and fly back. Loaded last. */
let HAL_ON = true;
// pose: [torso, front arm u, l, back arm u, l, front leg u, l, back leg u, l, head]
const HAL_KEYS = ['t', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l', 'hd'];
const HAL_POSE = { // [wind-up, strike, follow-through]
  haFan:    [[-12, -10, 100, -35, 80, 70, -40, 30, -70, 4],   [18, 128, 134, 46, 52, 20, -10, -45, -70, 0],   [8, 95, 105, 10, 40, 30, -30, -20, -60, 0]],
  haStair:  [[10, -130, -150, -110, -135, 95, -35, 70, -55, 0], [-16, -55, -20, -80, -45, 62, 58, -5, -95, 8], [-6, 10, 70, -40, 20, 45, 20, -10, -70, 0]],
  haWheel:  [[-10, 20, 130, -5, 115, 60, -50, 30, -75, 0],    [10, 78, 118, 52, 100, 75, -25, 25, -80, 0],    [2, 50, 100, 20, 100, 45, -35, 0, -65, 0]],
  haAnvil:  [[-14, -140, -170, -120, -155, 80, -30, 55, -60, 0], [26, 60, 42, 42, 28, 40, -55, 5, -95, -8],   [12, 40, 70, 15, 55, 35, -35, -10, -65, 0]],
  haGeyser: [[14, 75, 95, 55, 80, 100, -20, 80, -40, 0],      [-24, 42, 30, 20, 12, 65, 60, 40, 25, 10],      [-8, 40, 80, 10, 50, 45, -10, 0, -50, 0]],
  haGrip:   [[-6, 140, 152, 20, 8, 60, -35, 10, -70, -4],     [14, 94, 96, 80, 84, 35, -20, -35, -75, 0],     [20, 45, 30, 30, 18, 30, -30, -15, -60, -6]],
  alElbow:  [[-10, -55, 100, 60, 100, 20, -5, -30, -25, 0],   [24, 82, 232, -75, -35, 58, -5, -48, -30, -12], [8, 45, 170, -30, 20, 32, -8, -28, -15, -4]],
};
const HAL_REST = { air: [4, 40, 115, 20, 120, 40, -30, -5, -65, 0], ground: [3, 40, 108, -20, 32, 22, 2, -18, -10, 0] };
const halMove = f => { const m = HAL_ON && f && f.key === 'alchemist' && f.state === 'attack' && f.move; return m && (m.haM && HAL_POSE[m.haM.id] || m.id === 'alElbow' && !(f.ch && f.ch.fused)) ? m : null; };
const halId = m => m.haM ? m.haM.id : m.id;
const halEase = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
function halPose(f) {
  const m = halMove(f); if (!m) return null;
  const K = HAL_POSE[halId(m)], rest = m.id === 'alElbow' ? HAL_REST.ground : HAL_REST.air, su = Math.max(6, m.startup), end = m.startup + m.active, t = f.mf;
  let A, B, k;
  if (t <= su * 0.6) { A = rest; B = K[0]; k = halEase(t / (su * 0.6)); }
  else if (t <= end) { A = K[0]; B = K[1]; k = halEase((t - su * 0.6) / (su * 0.4)); }
  else if (t <= end + m.recovery * 0.55) { A = K[1]; B = K[2]; k = halEase((t - end) / (m.recovery * 0.55)); }
  else { A = K[2]; B = rest; k = halEase((t - end - m.recovery * 0.55) / (m.recovery * 0.45)); }
  const p = { c: 0, tw: -4, pt: 0 }; HAL_KEYS.forEach((key, i) => { p[key] = lerp(A[i], B[i], k); });
  return p;
}
// ---- the stones
function halRock(x, y, r, rot, pal, hot) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const pts = []; for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2, q = r * (0.86 + 0.24 * ((i * 5 + 3) % 7) / 6); pts.push([Math.cos(a) * q, Math.sin(a) * q]); }
  const poly = list => { ctx.beginPath(); list.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); };
  poly(pts); ctx.fillStyle = pal.body; ctx.fill();
  poly([pts[3], pts[4], pts[5], pts[6], [-r * 0.1, -r * 0.1]]); ctx.fillStyle = pal.light; ctx.fill(); // lit face
  poly([pts[0], pts[1], pts[2], [r * 0.1, r * 0.15]]); ctx.fillStyle = pal.dark; ctx.fill();            // shaded face
  poly(pts); ctx.strokeStyle = hot ? `rgba(${pal.hot},1)` : pal.line; ctx.lineWidth = hot ? 2.2 : 2; ctx.stroke();
  if (hot) { ctx.strokeStyle = `rgba(${pal.core},0.9)`; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-r * 0.45, -r * 0.1); ctx.lineTo(-r * 0.05, r * 0.12); ctx.lineTo(r * 0.3, -r * 0.2); ctx.stroke(); } // the glowing seam
  ctx.restore();
}
const halRing = (i, t) => { const a = i / 12 * Math.PI * 2 + t * 0.06; return [Math.cos(a) * 60, 80 + Math.sin(a) * 15, 9, a]; }; // [forward, up, radius, rotation] from his feet
// where stone i sits in the finished object; k = frames after start-up (negative in the wind-up). Everything stays inside the hit box.
const HAL_SLOT = {
  haFan(i, k) { const n = i % 6, t = n / 5 - 0.5, go = k <= 0 ? 0 : clamp(0.3 + k / 5, 0, 1), far = i < 6 ? 1 : 0.62;
    const fwd = lerp(34, 158 - Math.abs(t) * 34, go) * far + (1 - far) * 26, up = lerp(78, 42 + t * 148, go * far + (1 - far) * 0.3);
    return [fwd, up, i < 6 ? 11 : 6, k <= 0 ? globalT * 0.25 + i : Math.atan2(-t * 148, 130)]; },
  haStair(i, k) { const P = [[14, 40], [32, 40], [32, 22], [52, 22], [70, 22], [52, 4], [70, 4], [88, 4], [70, -14], [86, -14], [44, 4], [88, -22]], p = P[i]; return [p[0], p[1], i === 11 ? 8 : 11, ((i * 7) % 5 - 2) * 0.09]; },
  haWheel(i, k) { const a = globalT * 0.42 + (i < 8 ? i / 8 : (i - 8) / 4 + 0.06) * Math.PI * 2, r = i < 8 ? 60 : 24, open = k <= 0 ? 0.75 : 1; return [66 + Math.cos(a) * r * open, 70 + Math.sin(a) * r * open, i < 8 ? 14 : 9, a]; },
  haAnvil(i, k) { const P = [[12, 18, 14], [34, 20, 16], [58, 20, 16], [80, 20, 15], [101, 24, 9], [46, 0, 14], [64, 0, 13], [24, -22, 14], [46, -20, 15], [68, -20, 15], [88, -22, 13], [20, 22, 11]], p = P[i], fall = k <= 0 ? 24 : lerp(24, -26, clamp(k / 6, 0, 1));
    return [p[0], p[1] + fall, p[2], ((i * 3) % 5 - 2) * 0.07]; },
  haGeyser(i, k) { const u = k <= 0 ? i / 12 * 0.2 : ((i / 12 + globalT * 0.055) % 1) * clamp(0.3 + k / 4, 0, 1), side = Math.sin(i * 2.4) * 24 * u; return [14 + u * 88 + side * 0.75, 22 - u * 118 + side * 0.5, 7 + 9 * u, i + globalT * 0.2]; },
  haGrip(i, k) { const s = i < 6 ? 1 : -1, n = i % 6, shut = k <= 0 ? 0 : clamp(k / 5, 0, 1), mid = 66, gap = lerp(k <= 0 ? 62 : 70, 24, shut);
    if (n < 2) return [80 + n * 22, mid + s * (gap + 6), 17 - n * 2, s * 0.25];                                       // the palm
    if (n === 5) return [96, mid + s * lerp(gap - 16, 4, shut), 9, s];                                               // the thumb
    return [122 + (n - 2) * 13 - (n === 4 ? 6 * shut : 0), mid + s * (gap - (n - 2) * (5 + 7 * shut)), 11 - (n - 2), -s * 0.5 * (n - 2) * shut]; }, // the curling fingers
};
// a solid piece of stone with a side face (depth): pts = [[forward, up], ...]; P turns them into screen points
function halSolid(pts, P, pal, hot, a) {
  const q = pts.map(p => P(p[0], p[1])), poly = (list, dx, dy) => { ctx.beginPath(); list.forEach((v, i) => i ? ctx.lineTo(v[0] + dx, v[1] + dy) : ctx.moveTo(v[0] + dx, v[1] + dy)); ctx.closePath(); };
  ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
  poly(q, -7, -7); ctx.fillStyle = pal.dark; ctx.fill(); ctx.strokeStyle = pal.line; ctx.lineWidth = 2; ctx.stroke(); // the far face
  for (const v of q) { ctx.beginPath(); ctx.moveTo(v[0], v[1]); ctx.lineTo(v[0] - 7, v[1] - 7); ctx.stroke(); }
  poly(q, 0, 0); ctx.fillStyle = pal.body; ctx.fill(); ctx.strokeStyle = hot ? `rgba(${pal.hot},1)` : pal.line; ctx.lineWidth = hot ? 2.6 : 2.2; ctx.stroke();
  ctx.strokeStyle = pal.light; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(q[0][0], q[0][1] + 4); ctx.lineTo(q[1][0], q[1][1] + 4); ctx.stroke(); // the lit edge (between the first two points)
  if (hot) { const c = q.reduce((o, v) => [o[0] + v[0] / q.length, o[1] + v[1] / q.length], [0, 0]); ctx.strokeStyle = `rgba(${pal.core},0.9)`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(c[0] - 9, c[1] - 2); ctx.lineTo(c[0] - 2, c[1] + 3); ctx.lineTo(c[0] + 3, c[1] - 3); ctx.lineTo(c[0] + 10, c[1] + 2); ctx.stroke(); }
  ctx.restore();
}
// the finished shapes the stones lock into (list of pieces, far ones first), k = frames after start-up
const HAL_SOLID = {
  haStair: () => [0, 1, 2, 3].map(i => { const x = 4 + i * 22, up = 44 - i * 18; return [[x, up], [x + 30, up], [x + 30, up - 15], [x, up - 15]]; }),
  haAnvil: (k) => { const f = k <= 0 ? 24 : lerp(24, -26, clamp(k / 6, 0, 1)), m = list => list.map(([x, y]) => [x, y + f]);
    return [m([[16, -18], [86, -18], [96, -34], [8, -34]]), m([[34, 8], [70, 8], [62, -18], [42, -18]]), m([[4, 34], [82, 34], [114, 24], [82, 10], [26, 8], [4, 18]])]; },
  haGrip: (k) => { const shut = k <= 0 ? 0 : clamp(k / 5, 0, 1), gap = lerp(k <= 0 ? 62 : 70, 24, shut), out = [];
    for (const s of [1, -1]) { const y = v => 66 + s * v, F = 9 * (1 - shut);
      out.push([[64, y(gap + 24)], [104, y(gap + 22)], [112, y(gap + 2)], [68, y(gap - 2)]]);                                                 // the palm
      out.push([[102, y(gap + 22)], [136, y(gap + 14 + F)], [160, y(gap - 12 + F)], [148, y(gap - 18 + F)], [128, y(gap + 2)], [104, y(gap + 6)]]); // the fingers, curling in
      out.push([[72, y(gap + 2)], [90, y(gap)], [112, y(lerp(gap - 26, 3, shut))], [100, y(lerp(gap - 30, 2, shut))]]); }                          // the thumb
    return out; },
};
function halObject(f) {
  const mv = f.move, M = mv.haM, pal = golemPal(f), d = f.facing, k = f.mf - M.su, t = globalT, y0 = GROUND - f.y;
  const P = (fwd, up) => [f.x + d * fwd, y0 - up];
  const slot = HAL_SLOT[M.id], ret = clamp((k - M.ac) / M.rc, 0, 1), live = k > 0 && k <= M.ac;
  ctx.save(); ctx.lineCap = 'round';
  const at = i => { const home = halRing(i, t), s = slot(i, Math.min(k, M.ac)), inn = halEase((f.mf - i * 0.4) / Math.max(4, M.su * 0.65)), out = halEase(ret * 1.15 - i * 0.012), e = inn * (1 - out);
    return [lerp(home[0], s[0], e), lerp(home[1], s[1], e) + Math.sin(Math.PI * out) * (18 + (i % 4) * 9), lerp(home[2], s[2], e), lerp(home[3], s[3], e), e]; };
  const S = []; for (let i = 0; i < 12; i++) S.push(at(i));
  // what holds the stones together, or trails behind them
  const line = (a, b, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...P(a[0], a[1])); ctx.lineTo(...P(b[0], b[1])); ctx.stroke(); };
  if (ret < 0.3) { const a = 1 - ret / 0.3;
    if (M.id === 'haFan' && k > 0) for (let i = 0; i < 6; i++) { line([28, 68], [S[i][0] - 6, S[i][1]], 7, `rgba(${pal.glow},${0.22 * a})`); line([S[i][0] - 30, lerp(68, S[i][1], 0.75)], [S[i][0] - 8, S[i][1]], 2.5, `rgba(${pal.hot},${0.8 * a})`); }
    if (M.id === 'haWheel' && k > -6) { const c = P(66, 70), a0 = t * 0.42 * d; ctx.strokeStyle = `rgba(${pal.glow},${0.75 * a})`; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(c[0], c[1], 60, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = `rgba(255,255,255,${0.85 * a})`; ctx.lineWidth = 3; for (let j = 0; j < 3; j++) { const a1 = a0 + j * 2.1; ctx.beginPath(); ctx.arc(c[0], c[1], 74, a1, a1 + d * 0.9, d < 0); ctx.stroke(); }
      for (let i = 8; i < 12; i++) { line([66, 70], [S[i - 8][0], S[i - 8][1]], 3, `rgba(${pal.hot},${0.7 * a})`); } }
    if (M.id === 'haAnvil' && live) { for (const fwd of [14, 46, 78, 100]) line([fwd, 68], [fwd, 34], 3, `rgba(255,255,255,${0.55 * (1 - clamp((k - 6) / 6, 0, 1))})`);
      if (k >= 5) { const q = clamp((k - 5) / 8, 0, 1); for (let j = -3; j <= 3; j++) { if (!j) continue; line([56 + j * 8, -56], [56 + j * (12 + 8 * q), -56 + Math.abs(j % 2) * 14 * q + 4], 4 - 2.5 * q, `rgba(${pal.hot},${1 - q})`); } } }
    if (M.id === 'haGeyser' && k > 0) { const r = clamp(0.3 + k / 4, 0, 1); for (const [w, col] of [[20 * r, `rgba(${pal.glow},${0.3 * a})`], [7 * r, `rgba(255,255,255,${0.75 * a})`]]) { ctx.fillStyle = col; const e = [14 + 92 * r, 22 - 122 * r];
        ctx.beginPath(); ctx.moveTo(...P(14, 22)); ctx.lineTo(...P(e[0] - w, e[1] - w * 0.8)); ctx.lineTo(...P(e[0] + w, e[1] + w * 0.8)); ctx.closePath(); ctx.fill(); } }
    if (M.id === 'haGrip') { for (const s of [0, 6]) { ctx.setLineDash([5, 8]); line([48, 70], [S[s][0], S[s][1]], 2, `rgba(${pal.hot},${0.6 * a * S[s][4]})`); ctx.setLineDash([]); }
      if (live && k >= 4 && k < 12) { const c = P(122, 66), q = (k - 4) / 8; ctx.strokeStyle = `rgba(255,255,255,${1 - q})`; ctx.lineWidth = 4; for (let j = 0; j < 8; j++) { const an = j * Math.PI / 4 + 0.4; ctx.beginPath(); ctx.moveTo(c[0] + Math.cos(an) * (10 + 26 * q), c[1] + Math.sin(an) * (10 + 26 * q)); ctx.lineTo(c[0] + Math.cos(an) * (24 + 34 * q), c[1] + Math.sin(an) * (24 + 34 * q)); ctx.stroke(); } } }
    if (M.id === 'haStair' && live) for (const [fwd, up] of [[6, 58], [24, 62], [2, 30]]) line([fwd, up], [fwd + 26, up - 20], 3, `rgba(255,255,255,${0.6 * a})`);
  }
  const solid = HAL_SOLID[M.id], lock = solid ? halEase((f.mf - M.su * 0.6) / Math.max(3, M.su * 0.25)) * (1 - clamp(ret * 3.5, 0, 1)) : 0; // (the stones melt into one piece, then break apart again)
  if (lock > 0.01) { for (const pts of solid(Math.min(k, M.ac))) halSolid(pts, P, pal, live, lock);
    if (M.id === 'haGrip') for (const s of [1, -1]) { const y = 66 + s * (lerp(k <= 0 ? 62 : 70, 24, clamp(k / 5, 0, 1)) + 10); halRock(...P(62, y), 10, s, pal, live); ctx.strokeStyle = pal.line; ctx.lineWidth = 2; for (const fw of [124, 140]) { ctx.beginPath(); ctx.moveTo(...P(fw, y + s * (fw === 124 ? 7 : 2))); ctx.lineTo(...P(fw - 7, y - s * (fw === 124 ? 5 : 11))); ctx.stroke(); } } } // (wrist stone and knuckles)
  S.forEach(([fwd, up, r, rot, e]) => { if (lock > 0.6 && e > 0.8) return; const [x, y] = P(fwd, up);
    if (M.id === 'haFan' && e > 0.6 && r > 7) haShard(x, y, d > 0 ? -rot : Math.PI + rot, r * 3.4, r * 0.85, pal);
    else halRock(x, y, r, rot * d, pal, live && e > 0.8); });
  ctx.restore();
}
function halElbow(f) { // a rock guard built round the elbow that leads, its spur reaching the far edge of the blow (forward 92, height 70..135)
  const m = f.move, p = halPose(f); if (!p) return;
  const J = solve({ ...f.pose, ...p }), up = hipFor({ ...f.pose, ...p }), pal = golemPal(f), d = f.facing, t = globalT, y0 = GROUND - f.y, su = m.startup, end = su + m.active;
  const inn = halEase(f.mf / Math.max(4, su * 0.6)), out = halEase((f.mf - end - 4) / Math.max(6, m.recovery - 4)), live = f.mf >= su - 2 && f.mf <= end + 3;
  const elbow = [J.e1[0], up + J.e1[1]], P = (fwd, u) => [f.x + d * fwd, y0 - u], drive = halEase((f.mf - (su - 5)) / 5);
  const tip = lerp(elbow[0] + 14, 90, drive);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (live) { for (const [du, len, w] of [[16, 58, 3], [2, 82, 5], [-16, 50, 3]]) { ctx.strokeStyle = `rgba(255,255,255,${0.75 * (1 - clamp((f.mf - su) / 8, 0, 1))})`; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(...P(-14 - len * 0.6, elbow[1] + du)); ctx.lineTo(...P(-14, elbow[1] + du)); ctx.stroke(); }
    const c = P(tip - 4, elbow[1]), q = clamp((f.mf - su) / 9, 0, 1); ctx.strokeStyle = `rgba(${pal.hot},${1 - q})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(c[0], c[1], 16 + 20 * q, d > 0 ? -1.1 : Math.PI - 1.1, d > 0 ? 1.1 : Math.PI + 1.1); ctx.stroke(); }
  // the stones close over the forearm as one long guard with a spur; the rest skate at his heels
  const reach = Math.max(10, tip - elbow[0]), slots = [[-12, 2, 11], [-2, 8, 12], [2, -8, 11], [reach * 0.32, 8, 11], [reach * 0.34, -8, 10], [reach * 0.58, 1, 12], [reach * 0.8, 4, 8], [reach * 0.8, -5, 8]];
  const lock = halEase((f.mf - su * 0.55) / Math.max(3, su * 0.3)) * (1 - clamp(out * 3, 0, 1)), x = elbow[0], u = elbow[1], end1 = x + reach;
  if (lock > 0.01) { halSolid([[x - 4, u + 16], [end1 - 22, u + 13], [end1 + 4, u], [end1 - 22, u - 13], [x - 6, u - 12], [x - 18, u + 1]], P, pal, live, lock);
    ctx.globalAlpha = lock; for (const k of [0.3, 0.55]) { const fw = x + (reach - 22) * k * 1.4; ctx.strokeStyle = pal.line; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(...P(fw, u + 12)); ctx.lineTo(...P(fw + 6, u - 11)); ctx.stroke(); } // (plates)
    halRock(...P(x - 6, u + 3), 12, 0.6 * d, pal, live); ctx.globalAlpha = 1; } // the knob over the elbow itself
  for (let i = 0; i < 12; i++) { const home = halRing(i, t), s = slots[i];
    if (!s) { halRock(...P(lerp(home[0], -26 - (i - 8) * 13, inn * (1 - out)), lerp(home[1], 24 + (i % 2) * 14, inn * (1 - out))), 8, home[3] * d, pal, false); continue; }
    const k = halEase((f.mf - i * 0.5) / Math.max(4, su * 0.6)) * (1 - halEase(out * 1.2 - i * 0.02));
    if (lock > 0.6 && k > 0.8) continue;
    halRock(...P(lerp(home[0], x + s[0], k), lerp(home[1], u + s[1], k) + Math.sin(Math.PI * out) * (14 + (i % 3) * 10)), lerp(home[2], s[2], k), lerp(home[3], i * 0.7, k) * d, pal, live && k > 0.8); }
  ctx.restore();
}
// ---- wiring
if (HAL_ON) {
  { const base = haDraw; haDraw = function (f) { if (f && f.move && HAL_SLOT[f.move.haM && f.move.haM.id]) return halObject(f); return base.apply(this, arguments); }; }
  let halDrawing = null;
  { const base = drawFighter; drawFighter = function (f) {
    const m = halMove(f), hu = f && f.hipUp; halDrawing = m ? f : null;
    if (m && m.id === 'alElbow' && typeof hipFor === 'function') f.hipUp = hipFor({ ...f.pose, ...halPose(f) });
    try { const r = base.apply(this, arguments); if (m && m.id === 'alElbow') halElbow(f); return r; } finally { if (halDrawing) { f.hipUp = hu; halDrawing = null; } } }; }
  { const base = drawBody; drawBody = function (key, pose) { const p = halDrawing && !RD_TOP && key === 'alchemist' && halPose(halDrawing); if (p) arguments[1] = { ...pose, ...p }; return base.apply(this, arguments); }; }
  { const base = orDrawRing; orDrawRing = function (f, g, front) { if (halMove(f)) return; return base.apply(this, arguments); }; } // (the ring's stones are the object)
}
