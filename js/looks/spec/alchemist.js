'use strict';
/* HOHEN, TRANSMUTATION: the golem is redrawn as a built creature (joints, head, plates); while an order runs its carved seams fill with molten gold and one part of it changes:
   gate shield (Ward), battering prow (Tackle), great gauntlet and gold footprints (Walk), gem eye in the chest (Counter), boulders and a geode (Collapse),
   gem spur (Elbow), gold-feathered crane (Crane), gold mirror (Orbit Counter), gold drill (Spiral Uppercut). DRAWING ONLY: place, size, frames and boxes are the game's. */
(() => {
const { clamp, eo, ss, rnd, mix, lerpP } = LK;
const NEAR = SP.mat({ rim: '#fff0cf', lit: '#b7956a', base: '#7a5c3f', hot: '#fff4c8', acc: '#ffb83c' }), FAR = SP.mat({ rim: '#c4a67c', lit: '#806448', base: '#543f2e', hot: '#fff4c8', acc: '#ffb83c' }),
  GOLD = SP.mat({ rim: '#fffbe4', lit: '#ffd862', base: '#bd7c1c', hot: '#ffffff', acc: '#ffb020' });
const LINE = '#2a1b12';
// (the second Hohen of a mirror match keeps his blue-grey stone)
const SKIN = [[NEAR, FAR].map(M => ({ rim: M.rim, lit: M.lit, base: M.base })), [{ rim: '#dbe6f2', lit: '#8595ad', base: '#56647c' }, { rim: '#97a6bc', lit: '#5d6a80', base: '#3c465a' }]];
const skin = f => { const S = SKIN[f.alt ? 1 : 0]; Object.assign(NEAR, S[0]); Object.assign(FAR, S[1]); };
let PASS = 'front', FX = 1, OFF = null; // which layer is being drawn; FX = facing (the moon stays on the screen's left); OFF = the golem's picture while it is being made
const lin = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const own = f => f && f.key === 'alchemist';

/* ---- shapes ---- */
const path = (pts, close = true) => { const Q = new Path2D(); pts.forEach((p, i) => i ? Q.lineTo(p[0], p[1]) : Q.moveTo(p[0], p[1])); if (close) Q.closePath(); return Q; };
const fill = (pts, col) => { (OFF || ctx).fillStyle = col; (OFF || ctx).fill(path(pts)); };
function block(pts, M = NEAR, o = {}) { // a shaded facet: dark edge, lit rim, shadow body, lit face pulled up and forward (fills only: it is drawn dozens of times a frame)
  const n = pts.length; let cx = 0, cy = 0; for (let i = 0; i < n; i++) { cx += pts[i][0] / n; cy += pts[i][1] / n; }
  const e = (o.w || 3.4) * 0.55, poly = (col, k, dx, dy, grow) => { (OFF || ctx).fillStyle = col; (OFF || ctx).beginPath(); for (let i = 0; i < n; i++) { const x = pts[i][0] - cx, y = pts[i][1] - cy, q = grow ? k + e / (Math.abs(x) + Math.abs(y) * 0.7 + 1) : k; (OFF || ctx).lineTo(cx + x * q + dx, cy + y * q + dy); } (OFF || ctx).fill(); };
  poly(LINE, 1, 0, 0, 1); poly(M.rim, 1, 0, 0); poly(M.base, 0.93, FX * 1.3, 1.3); poly(M.lit, 0.72, -FX * 0.6, -1.8); }
function seam(pts, h, w = 1) { w *= 0.85; (OFF || ctx).beginPath(); (OFF || ctx).moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) (OFF || ctx).lineTo(pts[i][0], pts[i][1]);
  if (h <= 0.02) { (OFF || ctx).strokeStyle = '#38261a'; (OFF || ctx).lineWidth = 2.4 * w; (OFF || ctx).stroke(); return; }
  const a = (OFF || ctx).globalAlpha; (OFF || ctx).globalAlpha = a * Math.min(1, h); (OFF || ctx).strokeStyle = '#ffc534'; (OFF || ctx).lineWidth = 2.8 * w; (OFF || ctx).stroke(); (OFF || ctx).strokeStyle = '#fff6c4'; (OFF || ctx).lineWidth = w; (OFF || ctx).stroke(); (OFF || ctx).globalAlpha = a; }
function gem(x, y, r, tall = 1.3) { const T = [x, y - r * tall], R = [x + r, y], B = [x, y + r * tall], L = [x - r, y], C = [x - r * 0.18, y - r * 0.2];
  (OFF || ctx).strokeStyle = LINE; (OFF || ctx).lineWidth = 2.6; (OFF || ctx).stroke(path([T, R, B, L])); fill([T, R, C], '#ff6f8c'); fill([R, B, C], '#a31d4a'); fill([B, L, C], '#d83462'); fill([L, T, C], '#ffd4dc'); fill([[x - r * 0.5, y - r * 0.35], [x - r * 0.2, y - r * 0.75], [x - r * 0.12, y - r * 0.3]], '#ffffff'); }
const rockPts = (x, y, r, seed, n = 7) => { const p = []; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + rnd(seed) * 2, q = r * (0.82 + 0.34 * rnd(seed + i * 3.3)); p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } return p; };
const boulder = (x, y, r, seed, h, M = NEAR) => { block(rockPts(x, y, r, seed), M, { w: 3 }); seam([[x - r * 0.55, y - r * 0.2], [x - r * 0.05, y + r * 0.12], [x + r * 0.2, y - r * 0.15], [x + r * 0.6, y + r * 0.3]], h, clamp(r / 16, 0.6, 1.1)); };

/* ---- the alchemy circle: only at a birth. drawn on the floor, k = frames since */
function circle(x, k, R = 74, len = 24) { if (k < 0 || k > len) return; const g = eo(k / 7), a = 1 - ss(lin(k, len - 9, len)); if (a <= 0.02) return;
  ctx.save(); ctx.translate(x, GROUND - 3); ctx.scale(g, g * 0.2); ctx.globalAlpha *= a * 0.62; const Q = new Path2D(); Q.arc(0, 0, R, 0, 6.283); Q.arc(0, 0, R * 0.86, 0, 6.283, true); ctx.fillStyle = '#ffca3a'; ctx.fill(Q);
  const T = new Path2D(), t = k * 0.07; for (const off of [0, Math.PI / 3]) { for (let i = 0; i < 3; i++) { const q = t + off + i * 2.094; T[i ? 'lineTo' : 'moveTo'](Math.cos(q) * R * 0.84, Math.sin(q) * R * 0.84); } T.closePath(); } ctx.strokeStyle = '#ffdf7a'; ctx.lineWidth = 6; ctx.stroke(T);
  for (let i = 0; i < 12; i++) { const q = -t + i * 0.524, c = Math.cos(q), s = Math.sin(q), r = R * 1.1, w = i % 2 ? 5 : 9; fill([[c * (r + w), s * (r + w)], [c * r - s * w * 0.6, s * r + c * w * 0.6], [c * (r - w), s * (r - w)], [c * r + s * w * 0.6, s * r - c * w * 0.6]], '#fff1b8'); }
  ctx.restore(); }

/* ---- the golem, in its own units: feet on y = 0, up is -y, +x = where it faces ---- */
const L1 = 34, L2 = 36;
function arm(S, H, M, h, o = {}) { // shoulder to hand; o.g = great gauntlet (0..1), o.open = open hand, o.gold = gold fist
  let dx = H[0] - S[0], dy = H[1] - S[1]; const D = Math.hypot(dx, dy) || 1, d = clamp(D, 18, L1 + L2 - 1), ux = dx / D, uy = dy / D, A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)), base = Math.atan2(uy, ux);
  let E = [S[0] + Math.cos(base + A) * L1, S[1] + Math.sin(base + A) * L1]; const E2 = [S[0] + Math.cos(base - A) * L1, S[1] + Math.sin(base - A) * L1]; if (E2[1] + -E2[0] * 0.35 > E[1] + -E[0] * 0.35) E = E2;
  const W = D > L1 + L2 ? [E[0] + (H[0] - E[0]) * 0.97, E[1] + (H[1] - E[1]) * 0.97] : [S[0] + ux * d, S[1] + uy * d];
  const limb = (a, b, w0, w1, m) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, P = (u, w) => [mix(a[0], b[0], u) + nx * w, mix(a[1], b[1], u) + ny * w];
    block([P(0, w0), P(0.7, (w0 + w1) * 0.58), P(1, w1 * 0.85), P(1, -w1 * 0.85), P(0.55, -(w0 + w1) * 0.54), P(0, -w0)], m); return P; };
  const U = limb(S, E, 10, 9, M); 
  const F = limb(E, W, 9, 14, M); seam([F(0.15, 2), F(0.45, -5), F(0.62, 4), F(0.82, -2)], h); block([F(0.68, 15), F(0.9, 15.5), F(0.9, -15.5), F(0.68, -15)], M, { w: 2.6 });
  block(rockPts(E[0], E[1], 10, 5, 8), M, { w: 2.6 }); fill(rockPts(E[0], E[1], 3.6, 2, 6), h > 0.3 ? '#ffd45a' : '#3a281a');
  const g = o.g || 0, s = 1 + g * 0.85, G = g > 0.05 || o.gold ? GOLD : M;
  (OFF || ctx).save(); (OFF || ctx).translate(W[0], W[1]); (OFF || ctx).rotate(Math.atan2(W[1] - E[1], W[0] - E[0])); (OFF || ctx).scale(s, s);
  if (g > 0.05) { block([[-16, -14], [-4, -20], [1, -13], [1, 13], [-4, 20], [-16, 14], [-11, 0]], GOLD); seam([[-9, -13], [-5, 0], [-9, 13]], h, 0.7); }
  if (o.open) { for (let i = 0; i < 3; i++) { const y = -10 + i * 9; block([[10, y - 4], [24, y - 6 + i * 2], [30, y - 1 + i * 2], [23, y + 3 + i], [10, y + 4]], G, { w: 2.6 }); }
    block([[-2, -13], [14, -13], [15, 13], [-2, 13]], G); block([[2, 10], [16, 16], [22, 22], [12, 25], [0, 17]], G, { w: 2.6 }); }
  else { block([[-3, -13], [13, -15], [20, -12], [21, 12], [14, 15], [-3, 12]], G); for (let i = 0; i < 4; i++) { const y = -14 + i * 7.2; block([[15, y], [24, y + 0.5], [26, y + 4], [23, y + 7], [15, y + 7]], G, { w: 2 }); } block([[0, 8], [14, 7], [20, 13], [12, 18], [1, 16]], G, { w: 2.4 }); }
  seam([[0, -8], [7, -2], [4, 6]], g > 0.05 ? 1 : h, 0.7); if (g > 0.4) { gem(4, -2, 5.5); for (const y of [-11, 0, 11]) fill([[24, y - 3], [33, y], [24, y + 3]], '#fff2b0'); }
  (OFF || ctx).restore(); return W; }
function leg(hx, foot, lift, M, h) { const hip = [hx, -52], F = [foot, -lift], K = [(hip[0] + F[0]) / 2 + 9 + lift * 0.25, (hip[1] + F[1] - 12) / 2];
  block([[hip[0] - 12, hip[1] - 6], [hip[0] + 11, hip[1] - 6], [K[0] + 10, K[1] + 2], [K[0] - 9, K[1] + 4]], M); seam([[hip[0] - 2, hip[1]], [hip[0] + 3, hip[1] + 9], [K[0] - 1, K[1] - 3]], h, 0.7);
  block([[K[0] - 10, K[1] - 1], [K[0] + 9, K[1] - 2], [F[0] + 15, F[1] - 10], [F[0] - 13, F[1] - 9]], M); seam([[K[0] + 2, K[1] + 5], [K[0] - 3, K[1] + 13], [F[0] + 3, F[1] - 12]], h, 0.8);
  block([[F[0] - 15, F[1]], [F[0] - 13, F[1] - 10], [F[0] + 4, F[1] - 14], [F[0] + 16, F[1] - 9], [F[0] + 23, F[1] - 4], [F[0] + 23, F[1]]], M); seam([[F[0] + 10, F[1] - 8], [F[0] + 13, F[1] - 2]], h, 0.6);
  block(rockPts(K[0] + 1, K[1], 8.5, 9, 7), M, { w: 2.6 }); }
function head(h, t) {
  block([[-9, -109], [-13, -126], [-6, -137], [13, -139], [25, -132], [28, -121], [24, -108], [6, -105]], NEAR); block([[-12, -128], [-19, -137], [-8, -135]], NEAR, { w: 2.4 });
  fill([[3, -126], [28, -125], [26, -116], [6, -116]], '#1a0f0a');
  const e = 0.8 + 0.2 * Math.sin(t * 0.2); (OFF || ctx).globalAlpha *= 0.4; fill([[5, -125], [29, -124], [28, -116], [7, -116]], '#ff9a1c'); (OFF || ctx).globalAlpha /= 0.4; fill([[9, -123], [16, -121.5], [15, -118.5], [10, -119]], '#ffe27a'); fill([[20, -122], [26, -123], [25, -119], [21, -118.5]], '#ffe27a'); if (e > 0.85) { fill([[11, -121.5], [14, -121], [13, -119.5]], '#ffffff'); fill([[22, -121], [24, -121.5], [23, -119.5]], '#ffffff'); }
  block([[-2, -131], [12, -130], [18, -126], [31, -130], [30, -123.5], [18, -121.5], [11, -123.5], [0, -124]], NEAR, { w: 2.4 });
  block([[5, -115], [27, -116], [28, -109], [22, -103], [9, -104]], NEAR, { w: 2.6 }); (OFF || ctx).strokeStyle = LINE; (OFF || ctx).lineWidth = 1.6; (OFF || ctx).stroke(path([[12, -114], [12, -108]], false)); (OFF || ctx).stroke(path([[18, -114.5], [18, -108]], false)); (OFF || ctx).stroke(path([[24, -114], [24, -109]], false));
  if (h > 0.2) gem(12, -134, 3.2); }
function torso(h, o, t) { const open = o.eye || 0;
  block([[-20, -48], [20, -48], [16, -68], [-17, -68]], FAR); seam([[-12, -58], [0, -53], [12, -58]], h, 0.8);
  block([[-19, -62], [20, -62], [34, -76], [42, -100], [32, -114], [-26, -117], [-42, -102], [-31, -75]], NEAR);
  seam([[-31, -96], [-20, -90], [-22, -76], [-14, -66]], h); seam([[32, -102], [23, -94], [29, -82], [18, -66]], h);
  if (open > 0.02) { fill([[-15, -103], [25, -103], [21, -70], [-11, -70]], '#170c08'); const r = 17 * eo(open); (OFF || ctx).globalAlpha *= 0.35; fill(rockPts(5, -87, r * 1.5, 1, 10), '#ffb020'); (OFF || ctx).globalAlpha /= 0.35;
    fill([[5 - r, -87], [5, -87 - r * 0.75], [5 + r, -87], [5, -87 + r * 0.75]], '#ffe79a'); gem(5, -87, r * 0.55, 1.25); fill([[5 - 1.4, -87 - r * 0.55], [5 + 1.4, -87 - r * 0.55], [5 + 1.4, -87 + r * 0.55], [5 - 1.4, -87 + r * 0.55]], '#2a0a14'); }
  for (const s of [-1, 1]) { (OFF || ctx).save(); (OFF || ctx).translate(5 + s * 17 * open, 0); block(s < 0 ? [[-28, -106], [-2, -104], [-1, -74], [-10, -68], [-24, -80]] : [[2, -104], [27, -102], [23, -80], [10, -68], [1, -74]], NEAR, { w: 2.6 }); seam(s < 0 ? [[-21, -99], [-8, -95], [-10, -83], [-2, -80]] : [[22, -96], [9, -92], [13, -82], [2, -78]], h, 0.9); (OFF || ctx).restore(); }
  if (open <= 0.02) { block([[5, -100], [15, -88], [5, -76], [-5, -88]], h > 0.3 ? GOLD : FAR, { w: 2.4 }); gem(5, -88, 5.5); }
  block([[-27, -110], [33, -107], [30, -117], [-23, -120]], NEAR, { w: 2.6 }); seam([[-18, -114], [-2, -113]], h, 0.6); seam([[14, -112], [27, -111]], h, 0.6); }
function shoulder(x, y, r, M, h, seed) { block(rockPts(x, y, r, seed, 8), M); block([[x - r * 0.95, y - r * 0.3], [x - r * 0.3, y - r * 1.12], [x + r * 0.6, y - r * 0.95], [x + r, y - r * 0.25], [x, y - r * 0.5]], M, { w: 2.6 }); seam([[x - r * 0.6, y], [x - r * 0.1, y + r * 0.45], [x + r * 0.15, y], [x + r * 0.65, y + r * 0.3]], h, 0.85); }
/* the battering prow: the near shoulder becomes a gold ram */
function prow(k, h, t) { if (k <= 0.03) return; (OFF || ctx).save(); (OFF || ctx).translate(16, -88); (OFF || ctx).scale(0.35 + 0.65 * eo(k), 0.35 + 0.65 * eo(k));
  block([[-10, -30], [22, -26], [50, -12], [72, 2], [54, 10], [30, 24], [-6, 28], [8, 0]], GOLD, { w: 4 });
  block([[50, -13], [78, 3], [52, 12], [58, 0]], GOLD, { w: 3 }); fill([[58, -5], [76, 2], [60, 2]], '#fffbe0');
  for (const [x, a, b] of [[8, -27, 25], [26, -23, 22], [42, -14, 14]]) block([[x - 3, a], [x + 5, a + 2], [x + 13, 1], [x + 5, b - 2], [x - 3, b], [x + 5, 0]], NEAR, { w: 2 });
  block([[-4, -30], [-22, -46], [6, -42], [24, -26]], GOLD, { w: 3 }); block([[-8, 28], [-20, 40], [8, 36], [22, 25]], GOLD, { w: 3 });
  seam([[-2, -12], [16, -8], [32, -2], [58, 1]], h); gem(20, -13, 7); (OFF || ctx).restore(); }
/* the castle gate: both arms fused into it */
function gate(k, h, t) { if (k <= 0.03) return; const rise = eo(k); (OFF || ctx).save(); (OFF || ctx).translate(30, 0); (OFF || ctx).beginPath(); (OFF || ctx).rect(-50, -200, 130, 200); (OFF || ctx).clip(); (OFF || ctx).translate(0, (1 - rise) * 140); (OFF || ctx).translate(14, 0); (OFF || ctx).scale(1.24, 1.12); (OFF || ctx).translate(-14, 0);
  block([[-6, 0], [-6, -92], [2, -113], [14, -121], [27, -113], [34, -92], [34, 0]], NEAR, { w: 4 });
  block([[0, -4], [0, -90], [6, -106], [14, -112], [22, -106], [28, -90], [28, -4]], FAR, { w: 3 });
  for (const x of [5, 14, 23]) { block([[x - 2.6, -8], [x - 2.6, -98], [x, -104], [x + 2.6, -98], [x + 2.6, -8], [x, 0]], GOLD, { w: 2 }); }
  for (const y of [-78, -34]) { block([[-9, y - 6], [37, y - 6], [37, y + 6], [-9, y + 6]], GOLD, { w: 2.6 }); for (const x of [-3, 8, 20, 31]) fill([[x, y - 3.4], [x + 3.4, y], [x, y + 3.4], [x - 3.4, y]], '#fff6c4'); }
  for (const [x, y] of [[-10, -96], [8, -119], [30, -108]]) block([[x - 6, y], [x - 4, y - 11], [x + 6, y - 12], [x + 8, y]], NEAR, { w: 2.4 });
  seam([[-4, -88], [-2, -70], [-5, -58], [-2, -44]], h); seam([[32, -70], [30, -52], [33, -44]], h); seam([[-4, -26], [-1, -14], [-4, -6]], h);
  gem(14, -56, 11, 1.4); (OFF || ctx).restore(); }

/* one golem. P: lean, sq, near/far hand, feet, prow, gate, eye, gaunt, front ('near' | 'far' | 'both' | null) */
function golem(P, h, t, front) {
  const inFront = P.front === 'both' ? ['near', 'far'] : P.front ? [P.front] : [];
  const tilt = (fn) => { (OFF || ctx).save(); (OFF || ctx).translate(0, -55); (OFF || ctx).rotate(P.lean || 0); (OFF || ctx).scale(1, P.sq || 1); (OFF || ctx).translate(0, 55 + (P.drop || 0)); fn(); (OFF || ctx).restore(); };
  const nearArm = () => { arm([29, -98], P.near, NEAR, h, { g: P.gaunt || 0, open: P.open, gold: P.gold }); if (!(P.prow > 0.3)) shoulder(30, -100, 17.5, NEAR, h, 11); };
  const farArm = M => { arm([-27, -103], P.far, M, h, { open: P.open, gold: P.goldFar }); shoulder(-30, -108, 18, M, h, 4); };
  if (!front) {
    (OFF || ctx).globalAlpha *= 0.3; fill(rockPts(0, 0, 1, 1, 12).map(p => [p[0] * 46, p[1] * 7]), '#000000'); (OFF || ctx).globalAlpha /= 0.3;
    if (!inFront.includes('far')) tilt(() => farArm(FAR));
    leg(-13, P.farFoot[0], P.farFoot[1], FAR, h); leg(12, P.nearFoot[0], P.nearFoot[1], NEAR, h);
    tilt(() => { torso(h, P, t); if (!inFront.includes('near')) nearArm(); (OFF || ctx).save(); (OFF || ctx).translate(3, -5); head(h, t); (OFF || ctx).restore(); });
  } else tilt(() => { if (P.gate > 0) gate(P.gate, h, t); if (inFront.includes('far')) farArm(NEAR); if (inFront.includes('near')) nearArm(); if (P.prow > 0) prow(P.prow, h, t); });
}
const BASE = { lean: 0, sq: 1, drop: 0, near: [48, -54], far: [-44, -52], nearFoot: [18, 0], farFoot: [-22, 0], front: null };
const pose = o => ({ ...BASE, ...o });

/* the golem is many facets: it is painted into a picture of its own (one per layer) and only repainted when the pose changes, at most every other frame */
const SPR = new WeakMap(), BX = 130, BY = 228, BW = 280, BH = 244;
function sprite(f, front, P, h) { if (front && !P.front && !(P.gate > 0) && !(P.prow > 0)) return; let S = SPR.get(f); if (!S) SPR.set(f, S = {}); const L = front ? S.front || (S.front = {}) : S.back || (S.back = {});
  const t = ctx.getTransform(), q = Math.ceil(clamp(Math.hypot(t.a, t.b), 0.5, 2) * 4) / 4;
  let key = FX + (f.alt ? 'b,' : ',') + q + ',' + Math.round(h * 6) + ',' + Math.floor(game.frame / 8) + ',' + (P.front || '') + (P.gold ? 'g' : '') + (P.goldFar ? 'G' : '') + (P.open ? 'o' : '');
  for (const v of [P.lean * 30, P.sq * 30, P.drop / 2, P.near[0] / 3, P.near[1] / 3, P.far[0] / 3, P.far[1] / 3, P.nearFoot[0] / 3, P.nearFoot[1] / 3, P.farFoot[0] / 3, P.farFoot[1] / 3, (P.prow || 0) * 6, (P.gate || 0) * 6, (P.eye || 0) * 6, (P.gaunt || 0) * 6]) key += ',' + Math.round(v);
  if (L.key !== key && (!L.cv || Math.abs(game.frame - L.at) > (game.lite || game.liteM ? 2 : 1))) { if (!L.cv) L.cv = document.createElement('canvas'); const w = Math.ceil(BW * q), hh = Math.ceil(BH * q); if (L.cv.width !== w || L.cv.height !== hh) { L.cv.width = w; L.cv.height = hh; }
    const c = L.cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, hh); c.setTransform(q, 0, 0, q, BX * q, BY * q); c.lineCap = 'round'; c.lineJoin = 'round'; OFF = c; try { golem(P, h, game.frame, front); } finally { OFF = null; } L.key = key; L.at = game.frame; L.q = q; }
  ctx.drawImage(L.cv, -BX, -BY, L.cv.width / L.q, L.cv.height / L.q); }

/* gold arcs left by a fist or a foot: points in golem units */
const sweep = (pts, w, a) => { if (a <= 0.02) return; const al = ctx.globalAlpha; ctx.globalAlpha = al * a; for (const [c, k] of [['#ffa018', 1], ['#ffd862', 0.6], ['#fffbe0', 0.26]]) LK.stroke(pts, u => w * k * Math.pow(u, 1.2) * (1 - Math.pow(u, 8)), [[1, c]]); ctx.globalAlpha = al; };

/* ---- what the golem that is out on its own is doing ---- */
function walkPose(w, f) {
  const o = other(f), ph = w.ph, pt = w.pt, t = game.frame, held = ph === 'out' && (w.hit || w.done) && pt < 14, act = held ? (w.last === 'go' || !w.last ? (w.kind === 'tackle' ? 'tackle' : 'slam') : w.last) : ph, p = held ? pt : 0;
  if (act === 'tackle' || act === 'charge' || (w.kind === 'tackle' && act === 'go')) {
    const wind = ph === 'go' && w.t <= HW.tackle.wait, k = ph === 'charge' || held ? 1 : clamp(w.t / 9, 0, 1), c = w.t * 0.55;
    if (wind) { const u = ss(w.t / 10); return pose({ prow: k, lean: -0.22 * u, sq: 1 - 0.1 * u, near: [6, -62], far: [-60, -76], front: 'near' }); }
    return pose({ prow: held ? 1 - ss(lin(pt, 9, 14)) * 0.7 : k, lean: 0.34, near: [2, -48], far: [-68, -66], nearFoot: held ? [40, 0] : [24 + 20 * Math.sin(c), Math.max(0, Math.cos(c)) * 16], farFoot: held ? [-38, 0] : [-30 - 16 * Math.sin(c), Math.max(0, -Math.cos(c)) * 16], front: 'near', rush: !held && ph !== 'go' ? 1 : !held ? 1 : 0 }); }
  if (act === 'grab') { if (held) return pose({ lean: 0.34, sq: 0.9, near: [66, -16], far: [30, -22], gaunt: 1, front: 'near' }); const up = Math.min(70, pt * 5); return pose({ lean: -0.06 - up * 0.001, near: [50, -44 - up * 0.95], far: [30, -56 - up * 0.9], gaunt: 1, open: true, front: 'near' }); }
  if (act === 'slam') return pose({ lean: 0.34, sq: 0.9, near: [66, -16], far: [20, -30], gaunt: 1, front: 'near' });
  if (act === 'swing') { const u = held ? 1 : eo(lin(pt, 6, 9)), cock = ss(lin(pt, 0, 6)); return pose({ eye: 1, lean: mix(-0.14 * cock, 0.2, u), near: [mix(56, 8, u), mix(-58, -62, u)], far: [mix(-58 - 8 * cock, 94, u), mix(-124, -82, u)], front: pt >= 6 || held ? 'far' : null, goldFar: true, nearFoot: [30, 0], farFoot: [-28, 0], arc: held ? 1 - pt / 10 : lin(pt, 6, 8) }); }
  if (act === 'upper') { const u = held ? 1 : eo(lin(pt, HW_UP_AT - 2, HW_UP_AT + 1)), c = ss(lin(pt, 0, HW_UP_AT - 2)); return pose({ lean: mix(0.2 * c, -0.16, u), sq: mix(1 - 0.18 * c, 1.04, u), near: [mix(mix(48, -6, c), 46, u), mix(mix(-54, -36, c), -166, u)], far: [-48, -70], gold: true, gaunt: 0.55 * c, front: pt >= 3 ? 'near' : null, rise: held ? 1 - pt / 12 : u * (1 - lin(pt, HW_UP_AT + 4, HW_UP_AT + 12)) }); }
  if (act === 'lunge') { const u = ss(lin(pt, 0, 6)); return pose({ lean: 0.28 * u, near: [76, -78], far: [52, -58], gaunt: 1, open: true, front: 'near', nearFoot: [30, 0], farFoot: [-34, 10] }); }
  if (act === 'stomp') { const down = held || pt >= HW_STOMP_AT, c = ss(lin(pt, 0, HW_STOMP_AT - 3)); return down ? pose({ lean: 0.14, sq: 0.86, near: [58, -40], far: [-54, -40], nearFoot: [34, 0], farFoot: [-30, 0], gold: true, goldFar: true }) : pose({ lean: -0.14 * c, near: [mix(48, 30, c), mix(-54, -164, c)], far: [mix(-44, -40, c), mix(-52, -162, c)], nearFoot: [18 + 14 * c, 46 * c], gold: true, goldFar: true }); }
  if (act === 'throw') { const k = pt <= HW_TH + 3 ? 0 : eo(lin(pt, HW_TH + 3, HW_TH + HW_TF)); return pose({ lean: mix(-0.12, 0.26, k), near: [mix(22, 68, k), mix(-160, -36, k)], far: [mix(-8, 36, k), mix(-156, -44, k)], open: k < 0.4, gaunt: 0.8, front: 'near' }); }
  if (w.kind === 'counter') { const u = ss(lin(w.t, 3, 12)), c = w.t > HW.counter.wait && ph === 'go' ? (w.t - HW.counter.wait) * 0.16 : 0; return pose({ eye: ss(lin(w.t, 5, 14)), lean: -0.08 * u, near: [mix(48, 56, u), mix(-54, -58, u)], far: [mix(-44, -60, u), mix(-52, -124, u)], nearFoot: [20 + 8 * Math.sin(c), Math.max(0, Math.cos(c)) * 6], farFoot: [-24 - 8 * Math.sin(c), Math.max(0, -Math.cos(c)) * 6], goldFar: true }); }
  const wait = HW.walk.wait, go = ph === 'go' && w.t > wait, c = go ? (w.t - wait) * 0.24 : 0, g = ss(lin(w.t, 6, 18)), near = Math.abs(o.x - w.x) < 130 && go ? 1 : 0;
  return pose({ lean: go ? 0.12 : 0.02, drop: go ? Math.abs(Math.cos(c)) * 3 : 0, near: near ? [70, -76] : [52 + 6 * Math.sin(c), -58 - 4 * Math.cos(c)], far: [-44 - 14 * Math.sin(c), -52], gaunt: g, open: !!near, nearFoot: [18 + (go ? 18 * Math.sin(c) : 0), go ? Math.max(0, Math.cos(c)) * 16 : 0], farFoot: [-20 - (go ? 18 * Math.sin(c) : 0), go ? Math.max(0, -Math.cos(c)) * 16 : 0], front: g > 0.2 ? 'near' : null });
}
function footprints(w) { const dist = Math.abs(w.x - w.from), d = Math.sign(w.x - w.from) || w.d; for (let i = 0, s = 10; s < dist - 8; s += 34, i++) { const x = w.from + d * s, age = (dist - s) / HW.walk.speed, a = clamp(1.3 - age / 50, 0, 1) * clamp(age / 3, 0, 1); if (a <= 0.02) continue;
  ctx.save(); ctx.translate(x, GROUND - 2 + (i % 2) * 4); ctx.scale(d, 1); ctx.globalAlpha *= a; fill([[-14, 0], [-10, -4], [4, -5], [6, 1], [-8, 3]], '#ffc534'); for (let j = 0; j < 3; j++) fill([[9 + j, -5 + j * 3.4], [18 + j, -4 + j * 3.4], [16 + j, -2 + j * 3.4], [9 + j, -2.4 + j * 3.4]], '#ffe27a'); fill([[-8, -2], [1, -3], [2, 0], [-6, 1]], '#fff8d0');
  for (let j = 0; j < 2; j++) { const q = (age * 0.05 + j * 0.5 + i * 0.3) % 1; fill([[-4 + j * 12, -8 - q * 20], [-2 + j * 12, -11 - q * 20], [0 + j * 12, -8 - q * 20], [-2 + j * 12, -5 - q * 20]], '#ffe79a'); } ctx.restore(); } }
function cracks(x, a, R) { if (a < 0 || a > 16) return; const g = eo((a + 1) / 4); ctx.save(); ctx.translate(x, GROUND - 3); ctx.globalAlpha *= 1 - ss(lin(a, 8, 16));
  for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { const L = R * g * (1 - j * 0.24), y = (j - 1) * 5; seam([[s * 6, 0], [s * L * 0.3, y - 3], [s * L * 0.55, y + 2], [s * L * 0.78, y - 2], [s * L, y]], 1, 1.1); }
  for (let i = -4; i <= 4; i++) { if (!i) continue; const px = i * R / 4.3 * g, hh = (14 + 20 * rnd(i + 8)) * Math.sin(Math.PI * clamp((a - Math.abs(i)) / 9, 0, 1)); if (hh > 2) block([[px - 7, 2], [px - 2, -hh], [px + 3, -hh * 0.7], [px + 8, 2]], NEAR, { w: 2.4 }); }
  ctx.restore(); }

/* ---- the collapse: it rears, comes apart into gold-veined boulders and a geode bursts up on the spot ---- */
const PARTS = [[-30, -108, 17], [27, -106, 18], [5, -90, 21], [-12, -70, 16], [14, -66, 15], [10, -122, 13], [-52, -60, 14], [56, -60, 16], [-18, -26, 13], [18, -26, 14]];
function crystal(x, baseW, hh, lean, M) { block([[x - baseW, 0], [x - baseW * 0.7 + lean * hh * 0.7, -hh * 0.78], [x + lean * hh, -hh], [x + baseW * 0.75 + lean * hh * 0.7, -hh * 0.72], [x + baseW, 0]], M, { w: 2.8 }); fill([[x - baseW * 0.7, 0], [x - baseW * 0.5 + lean * hh * 0.7, -hh * 0.76], [x + lean * hh, -hh], [x - baseW * 0.1, 0]], M === GOLD ? '#ffeeb0' : '#ffb4c4'); }
const ROSE = SP.mat({ rim: '#ffe4ea', lit: '#ff6f8c', base: '#9c1c48', hot: '#ffffff', acc: '#ff6f8c' });
function collapse(f, g, a, size) { const A = GOLEM_ACT.collapse, k = a.t - A.su, spot = g.x + g.facing * OR_SHAPE.collapse.spot[0], x0 = g.x + g.facing * (OR_SHAPE.collapse.spot[0] - MT_BACK), top = OR_SHAPE.collapse.spot[1] + OR_SHAPE.collapse.r;
  const front = PASS === 'front', sink = ss(lin(k, A.ac + 5, A.ac + 14)); if (k < -2 || sink >= 1) return;
  ctx.save(); ctx.translate(spot, GROUND); ctx.scale(g.facing, 1); ctx.beginPath(); ctx.rect(-260, -320, 520, 323); ctx.clip();
  const up = eo(lin(k, -2, 2)) * (1 - sink), hh = top * up;
  if (!front) { // the geode: broken rock shell and the tall crystals, behind the fighters
    for (const [dx, w, h, ln, M] of [[-34, 13, 0.7, -0.28, GOLD], [36, 13, 0.66, 0.3, GOLD], [-13, 14, 0.86, -0.1, ROSE], [15, 13, 0.8, 0.14, ROSE], [1, 18, 1.04, 0, GOLD]]) if (hh * h > 6) crystal(dx, w, hh * h, ln, M);
    for (const s of [-1, 1]) { const o = 24 + 34 * eo(lin(k, -1, 4)); block([[s * (o - 18), 3], [s * (o - 8), -40 * (1 - sink)], [s * (o + 12), -52 * (1 - sink)], [s * (o + 30), -22 * (1 - sink)], [s * (o + 24), 3]], NEAR); seam([[s * (o - 6), -30 * (1 - sink)], [s * (o + 6), -22 * (1 - sink)], [s * (o + 2), -8], [s * (o + 16), -2]], 1); }
  } else { for (const [dx, w, h, ln, M] of [[-52, 8, 0.3, -0.45, ROSE], [54, 9, 0.34, 0.45, GOLD], [-22, 7, 0.22, -0.2, GOLD], [26, 7, 0.2, 0.25, ROSE]]) if (hh * h > 5) crystal(dx, w, hh * h, ln, M); }
  ctx.restore();
  if (front) { NEAR.hit(spot, GROUND - 16, k, -90, 41, 1.4); }
  if (!front && k >= -1) { const u = Math.max(0, k + 1); PARTS.forEach(([px, py, r], i) => { const sx = x0 + g.facing * px * size * 1.4, sy = GROUND + py * size * 1.4, vx = g.facing * ((spot - x0) * g.facing / 12 + px * 0.09 + (rnd(i + 3) - 0.5) * 7), vy = -(3 + 7 * rnd(i + 5)), T = Math.min(u, 26);
      let y = sy + vy * T + 0.5 * T * T; y = Math.min(GROUND - r * 0.8, y); const s = r * (1 - sink); if (s > 3) boulder(sx + vx * Math.min(T, 16), y, s, i * 7 + 2, 1 - lin(k, 10, 20)); }); } }

/* ---- every golem that stands goes through here (the old figure is not drawn) ---- */
{ const base = mtBody; mtBody = function (f, g, kind, t, x, y, size, alpha, sink) {
  if (!own(f)) return base.apply(this, arguments);
  skin(f);
  const front = PASS === 'front', d = g.facing || 1, w = f.gw && Math.abs(f.gw.x - x) < 2 ? f.gw : null, a = !w && f.golem && f.golem.act, hg = !w && f.hgW && !(a && MT_KINDS[a.kind]) ? f.hgW : null;
  ctx.save(); ctx.globalAlpha = clamp(alpha, 0, 1); FX = d;
  if (a && a.kind === 'collapse' && a.t > GOLEM_ACT.collapse.su - 3) { collapse(f, f.golem, a, size); if (a.t >= GOLEM_ACT.collapse.su - 1) { ctx.restore(); return; } }
  let P, h = 1, k = size / 0.75;
  if (w) { if (w.kind === 'walk' && !front && !w.air) footprints(w); P = walkPose(w, f); h = ss(lin(w.t, 2, 12)) * (w.ph === 'out' && !(w.hit || w.done) ? 1 - lin(w.pt, 0, 10) : 1); }
  else if (hg) { const u = ss(lin(hg.age, 2, 12)); P = pose({ gate: lin(hg.age, 4, 13), lean: 0.05 * u, sq: 1 - 0.06 * u, near: [mix(48, 40, u), mix(-54, -66, u)], far: [mix(-44, 30, u), mix(-52, -92, u)], nearFoot: [28, 0], farFoot: [-30, 0], gold: true }); h = u; }
  else if (a && a.kind === 'collapse') { const u = ss(lin(a.t, 0, GOLEM_ACT.collapse.su - 6)), s = ei3(lin(a.t, GOLEM_ACT.collapse.su - 6, GOLEM_ACT.collapse.su - 1)); P = pose({ lean: mix(-0.2 * u, 0.32, s), sq: mix(1 + 0.05 * u, 0.9, s), near: [mix(mix(48, 8, u), 66, s), mix(mix(-54, -164, u), -24, s)], far: [mix(mix(-44, -30, u), 40, s), mix(mix(-52, -162, u), -34, s)], gold: true, goldFar: true, gaunt: 0.4 * u, front: s > 0.3 ? 'near' : null }); h = u; }
  else if (a) { const down = a.t > GOLEM_ACT[a.kind].su - 2; P = down ? pose({ lean: 0.3, near: [70, -40], far: [46, -52], gaunt: 0.8, front: 'near' }) : pose({ lean: -0.12, near: [16, -164], far: [-22, -160], gaunt: 0.5, nearFoot: [26, 22], farFoot: [-20, 8] }); }
  else P = pose({});
  ctx.translate(x, GROUND - y); ctx.scale(d * k, k);
  if (front && P.rush) { const c = game.frame; for (let i = 0; i < 4; i++) { const yy = -30 - i * 27, L = 36 + 30 * rnd(i + Math.floor(c / 3)); sweep([[-58 - L - i % 2 * 14, yy + 4], [-50 - L * 0.4, yy], [-44, yy]], 5, 0.8); } }
  sprite(f, front, P, h);
  if (front && P.arc > 0) sweep([[-30, -92], [16, -102], [62, -90], [98, -72]], 14, Math.min(1, P.arc));
  if (front && P.rise > 0) sweep([[10, -16], [54, -44], [72, -100], [52, -160]], 17, Math.min(1, P.rise));
  ctx.restore();
  if (front && w) { ctx.save(); FX = 1; const a0 = w.ph === 'out' && (w.hit || w.done) ? w.pt : -1, L = w.last === 'go' || !w.last ? (w.kind === 'tackle' ? 'tackle' : 'grab') : w.last;
    if (a0 >= 0 && a0 < 16) { if (L === 'grab' || L === 'throw') { if (!w.air) { NEAR.hit(x + d * 66, GROUND - 12, a0, -90, 7, 1.3); cracks(x + d * 66, a0, 90); } } else if (L === 'stomp' && !w.air) cracks(x, a0, 110);
      else GOLD.hit(x + d * clamp((other(f).x - x) * d - 14, 40, L === 'upper' ? 52 : 80), GROUND - (w.y || 0) - (L === 'upper' ? 160 : 84), a0, d > 0 ? (L === 'upper' ? -70 : 0) : (L === 'upper' ? -110 : 180), 13, 1.35); }
    if (w.ph === 'stomp' && !w.air && w.pt >= HW_STOMP_AT) cracks(x, w.pt - HW_STOMP_AT, 110); ctx.restore(); } }; }
const ei3 = k => k * k * k;

/* ---- Stone Ward / Collapse of the golem itself (replaces hohen-mortar's drawing: no thin ring at the spot) ---- */
{ const base = mtDraw; mtDraw = function (f, g) {
  if (!own(f)) return base.apply(this, arguments);
  const a = g.act, k = a.kind, A = GOLEM_ACT[k], S = mtState(f, g), pal = golemPal(f), solid = clamp((S.m - 0.55) / 0.45, 0, 1);
  if (solid > 0) mtBody(f, g, k === 'collapse' ? 'pound' : k, a.t, S.x, S.y, S.size, solid, 0);
  if (solid < 1) { const e = S.m * S.m * (3 - 2 * S.m); ctx.save(); ctx.globalAlpha *= 1 - solid;
    for (let i = 0; i < OR_N; i++) { const [rx, ry, rs, rot] = orSlot(g, i, 0), [px, py] = MT_PTS[i]; orStone(lerp(rx, S.x + g.facing * px * S.size, e), lerp(ry, GROUND - S.y - py * S.size, e) - Math.sin(e * Math.PI) * 24, lerp(rs, 19 * S.size, e), lerp(rot, i * 0.4, e), pal, e > 0.15 && e < 0.95); }
    ctx.restore(); } }; }

/* ---- layers: the body behind both fighters, only what strikes in front ---- */
const births = f => { const out = [], d = f.facing, w = f.gw, m = f.state === 'attack' && f.move, a = f.golem.act;
  if (w && w.t < 24) out.push([w.from, w.t, 74]);
  if (f.hgW && f.hgW.age < 24) out.push([f.x + f.hgW.d * HG_AHEAD, f.hgW.age, 74]);
  if (a && a.kind === 'collapse') out.push([f.golem.x + f.golem.facing * OR_SHAPE.collapse.spot[0], a.t, 82, GOLEM_ACT.collapse.su + 12]);
  if (m && (m.id === 'alElbow' || m.id === 'alBedrock' || m.id === 'haCrane' || m.gKind === 'upper' || m.gKind === 'upperS')) out.push([f.x + (m.id === 'alBedrock' ? d * 50 : 0), f.mf, 58, 18]);
  return out; };
{ const base = drawGolemBack; drawGolemBack = function (f) {
  if (!own(f) || !f.golem) return base.apply(this, arguments);
  skin(f);
  if (!f.golem.hidden && !orKod(f) && !f.ch.fused) { ctx.save(); FX = 1; for (const [x, k, R, len] of births(f)) circle(x, k, R, len); ctx.restore(); }
  PASS = 'back';
  try { base.apply(this, arguments);
    if (!orKod(f) && !f.golem.hidden) { ctx.save(); ctx.globalAlpha = 0; try { if (f.hgW) hgDraw(f); if (f.gw) gwDraw(f); } finally { ctx.restore(); } } }
  finally { PASS = 'front'; } }; }
{ const base = drawGolemFront; drawGolemFront = function (f) {
  if (!own(f) || !f.golem) return base.apply(this, arguments);
  skin(f); PASS = 'front'; const m = f.state === 'attack' && f.move, st = OR_STYLE; if (m && m.id === 'alBedrock') OR_STYLE = '';
  try { base.apply(this, arguments); } finally { OR_STYLE = st; }
  const g = f.golem; if (g.hidden || orKod(f) || f.ch.fused) return;
  if (mtState(f, g)) { ctx.save(); ctx.globalAlpha = 0; try { mtDraw(f, g); } finally { ctx.restore(); } }
  if (m && m.id === 'alBedrock') mirror(f, m);
  if (m && m.orBurst) burst(f, m); }; }
{ const base = orDrawRing; orDrawRing = function (f, g, front) { if (own(f) && f.state === 'attack' && f.move && (f.move.id === 'alBedrock' || f.move.orBurst)) return; return base.apply(this, arguments); }; }

/* ---- Orbit Counter: six-sided gold mirrors with a gem in each; the answer throws them out ---- */
const hex = (x, y, s) => [0, 1, 2, 3, 4, 5].map(i => [x + Math.cos(i * 1.047 + 0.524) * s * 0.9, y + Math.sin(i * 1.047 + 0.524) * s]);
function mirror(f, m) { const end = m.startup + m.active + m.recovery, live = f.mf > m.startup - 1 && f.mf <= m.startup + m.active, out = ss(lin(f.mf, m.startup + m.active + 4, end - 4)), d = f.facing;
  ctx.save(); ctx.translate(f.x, GROUND - f.y); ctx.scale(d, 1); FX = d; ctx.lineJoin = 'round';
  [[66, -38], [66, -72], [66, -106], [87, -55], [87, -89]].forEach(([x, y], i) => { const g = eo(lin(f.mf, i * 0.7, 4 + i * 0.7)), s = 20 * g * (1 - out * 0.5), yy = y + out * out * (60 + i * 14), xx = x + (1 - g) * -30; if (s < 3) return;
    ctx.save(); ctx.globalAlpha *= 1 - out; block(hex(xx, yy, s), GOLD, { w: 3.4 }); fill(hex(xx, yy, s * 0.72), live ? '#fff3bd' : '#e9b23c'); fill([[xx - s * 0.6, yy - s * 0.3], [xx, yy - s * 0.66], [xx + s * 0.2, yy - s * 0.55], [xx - s * 0.6, yy + s * 0.2]], '#ffffff'); gem(xx + s * 0.08, yy + s * 0.08, s * 0.24);
    if (live) { const q = ((f.mf * 0.12 - i * 0.14) % 1 + 1) % 1; fill([[xx - s * 0.7 + q * s * 1.3, yy - s * 0.6], [xx - s * 0.55 + q * s * 1.3, yy - s * 0.6], [xx - s * 0.85 + q * s * 1.3, yy + s * 0.6], [xx - s + q * s * 1.3, yy + s * 0.6]], '#ffffff'); } ctx.restore(); });
  ctx.restore(); }
function burst(f, m) { const k = f.mf - m.startup + 1; if (k < 0 || k > 14) return; const g = eo(k / 5), d = f.facing; ctx.save(); FX = d; ctx.translate(f.x + d * 52, GROUND - 80); ctx.globalAlpha *= 1 - ss(lin(k, 7, 14));
  for (let i = 0; i < 10; i++) { const a = i * 0.628 + 0.2, x = Math.cos(a) * 122 * g, y = Math.sin(a) * 74 * g; ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(y, x)); block([[-30, 0], [-6, -10], [26, 0], [-6, 10]], GOLD, { w: 2.8 }); fill([[-20, 0], [-5, -5], [16, 0]], '#fffbe0'); ctx.restore(); }
  ctx.restore(); GOLD.hit(f.x + d * 112, GROUND - 80, k - 1, d > 0 ? 0 : 180, 23, 1.2); }

/* ---- Spiral Uppercut: a golden drill with a gem core, from his fist up through the blow ---- */
{ const base = haLimb; haLimb = function (f, g, a) {
  if (!own(f) || !(a.kind === 'upper' || a.kind === 'upperS')) return base.apply(this, arguments);
  const A = GOLEM_ACT[a.kind], k = haRamp(f); if (k <= 0.05) return; const d = g.facing, B = g.orbB && g.orbAct === a.id ? g.orbB : null;
  const live = a.t > A.su && a.t <= A.su + A.ac, after = a.t - A.su - A.ac;
  const bs = B || orBoxes(g, { ...a, t: A.su + 1 }, A), tip = bs[bs.length - 1], R0 = (tip.x1 - tip.x0) / 2 * 0.9;
  const bx = f.x + d * 30, by = GROUND - f.y - 34, ex = tip.cx + d * 8, ey = GROUND - tip.cy - 12; // (rooted low and ahead of him, so his face stays clear)
  let tx = ex, ty = ey, r = R0, grow = 1;
  if (a.t <= A.su) { grow = eo(a.t / A.su); tx = mix(bx + d * 16, bx + d * 34, grow); ty = by - 34 * grow; r = 8 + 9 * grow; }
  else { grow = live ? eo(lin(a.t, A.su, A.su + 2)) : 1 - ss(lin(after, 0, 8)); if (grow <= 0.02) return;
    if (live) { tx = mix(bx + d * 34, ex, grow); ty = mix(by - 34, ey, grow); } else { tx = mix(bx + d * 16, ex, grow); ty = mix(by - 16, ey, grow); r *= 0.4 + 0.6 * grow; } }
  const L = Math.hypot(tx - bx, ty - by) || 1, ang = Math.atan2(ty - by, tx - bx), R = r * 1.05, spin = game.frame * 0.3;
  ctx.save(); FX = d; ctx.translate(bx, by); ctx.rotate(ang);
  if (live) for (let i = 0; i < 3; i++) { const u = ((spin * 0.35 + i / 3) % 1), x = L * u, w = R * (1.35 - u * 0.9); LK.stroke([[x - 14, -w], [x + 4, -w * 0.3], [x + 8, w * 0.4], [x - 2, w]], q => 4.5 * Math.sin(Math.PI * q), [[1, '#ffca3a']]); }
  block([[-6, -R * 0.9], [L * 0.14, -R], [L, -1.5], [L + 16, 0], [L, 1.5], [L * 0.14, R], [-6, R * 0.9]], GOLD, { w: 4 });
  const Q = path([[L * 0.14, -R], [L + 16, 0], [L * 0.14, R]]); ctx.save(); ctx.clip(Q); const step = Math.max(16, L / 6);
  for (let i = -1; i < L / step + 1; i++) { const x = i * step + (spin * 12 % step); fill([[x, -R * 1.3], [x + step * 0.42, -R * 1.3], [x + step * 0.42 + R * 0.7, R * 1.3], [x + R * 0.7, R * 1.3]], '#8a5512'); fill([[x + step * 0.42, -R * 1.3], [x + step * 0.54, -R * 1.3], [x + step * 0.54 + R * 0.7, R * 1.3], [x + step * 0.42 + R * 0.7, R * 1.3]], '#fff6c4'); } ctx.restore();
  block([[-12, -R * 1.15], [6, -R * 1.25], [14, 0], [6, R * 1.25], [-12, R * 1.15]], NEAR); seam([[-8, -R * 0.7], [2, -R * 0.2], [-4, R * 0.3], [4, R * 0.8]], 1); gem(1, 0, R * 0.45, 1.2);
  ctx.restore(); if (live) { if (f.lkHit && game.frame - f.lkHit < 10) GOLD.hit(mix(bx, tx, 0.45), mix(by, ty, 0.45), game.frame - f.lkHit, -50, 31, 1.3); } }; }

/* ---- Elbow Drive: a gem spur grows on the end of the stone guard ---- */
{ const base = halElbow; halElbow = function (f) { base.apply(this, arguments); if (!own(f)) return; const m = f.move, p = halPose(f); if (!p) return;
  const J = solve({ ...f.pose, ...p }), up = hipFor({ ...f.pose, ...p }), d = f.facing, su = m.startup, end = su + m.active, out = halEase((f.mf - end - 4) / Math.max(6, m.recovery - 4)), g = eo(lin(f.mf, su * 0.35, su * 0.8)) * (1 - out);
  if (g <= 0.05) return; const ex = J.e1[0], u = up + J.e1[1], tip = lerp(ex + 14, 90, halEase((f.mf - (su - 5)) / 5));
  ctx.save(); FX = d; ctx.translate(f.x, GROUND - f.y); ctx.scale(d, 1); ctx.translate(tip - 12, -u); ctx.scale(g, g);
  block([[-14, -12], [2, -18], [10, -6], [10, 6], [2, 16], [-14, 10]], GOLD, { w: 3.4 });
  for (const [a, b, c] of [[[0, -14], [12, -30], [12, -10]], [[2, 12], [14, 26], [12, 8]], [[6, -9], [32, 0], [6, 9]]]) { block([a, b, c], ROSE, { w: 2.6 }); fill([a, b, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]], '#ffc2d0'); }
  seam([[-28, -6], [-16, 2], [-8, -4], [4, 0]], 1); ctx.restore();
  if (f.lkHit && game.frame - f.lkHit < 10) GOLD.hit(f.x + d * (tip + 2), GROUND - f.y - u, game.frame - f.lkHit, d > 0 ? 0 : 180, 37, 1.2); }; }

/* ---- Stone Crane: a neck of gold-veined stone with feather plates, a gem eye and a long beak ---- */
{ const base = haDraw; haDraw = function (f) {
  const mv = f.move, M = mv && mv.haM; if (!own(f) || !M || M.id !== 'haCrane') return base.apply(this, arguments);
  const k = f.mf - M.su, d = f.facing; if (k > M.ac + 14) return; const o = other(f);
  if (f.hmMv !== mv) { f.hmMv = mv; f.hmAng = 0.6; }
  if (!mv.haDone || !mv.haDone[0]) f.hmAng = clamp(Math.atan2(o.y + 75 - f.y - 78, Math.max(20, d * (o.x - f.x))), 0.3, 1.3);
  const sw = ei3(lin(f.mf, M.su - 7, M.su)), coil = eo(lin(f.mf, 0, M.su - 7)), gone = lin(k, M.ac, M.ac + 14), ang = mix(2.25, f.hmAng, sw), L = 114 * (0.35 + 0.65 * coil), ox = -8, oy = -74;
  const P0 = [ox, oy], P2 = [ox + Math.cos(ang) * L, oy - Math.sin(ang) * L], bow = mix(46, 26, sw), P1 = [(P0[0] + P2[0]) / 2 - Math.sin(ang) * bow, (P0[1] + P2[1]) / 2 - Math.cos(ang) * bow];
  const at = u => { const v = 1 - u; return [v * v * P0[0] + 2 * v * u * P1[0] + u * u * P2[0], v * v * P0[1] + 2 * v * u * P1[1] + u * u * P2[1]]; };
  ctx.save(); ctx.translate(f.x, GROUND - f.y); ctx.scale(d, 1); FX = d; ctx.lineJoin = 'round'; ctx.globalAlpha *= 1 - ss(lin(gone, 0.5, 1));
  const N = 8; for (let i = 0; i < N; i++) { const u = (i + 0.5) / N, p = at(u), q = at(Math.min(1, u + 0.08)), r = at(Math.max(0, u - 0.08)), an = Math.atan2(q[1] - r[1], q[0] - r[0]), s = 1 - i / N * 0.42, drop = gone * gone * (30 + 70 * rnd(i + 2));
    ctx.save(); ctx.translate(p[0], p[1] + drop); ctx.rotate(an + gone * (rnd(i) - 0.5) * 3);
    const fl = (30 + i * 3) * coil; if (i > 1) { block([[2, -11 * s], [-fl * 0.5, -23 * s - 4], [-fl, -27 * s - 6 + Math.sin(game.frame * 0.3 + i) * 3], [-fl * 0.5, -12 * s]], GOLD, { w: 2.4 }); seam([[-2, -13 * s], [-fl * 0.8, -24 * s - 4]], 0.4, 0.6); }
    block([[-11, -13 * s], [6, -15 * s], [12, -6 * s], [11, 10 * s], [-10, 13 * s], [-14, 0]], NEAR); seam([[-7, -5 * s], [0, 2], [7, -2 * s]], 1, 0.9); ctx.restore(); }
  const n = at(0.93), hx = P2[0], hy = P2[1] + gone * gone * 60, aim = mix(Math.atan2(P2[1] - n[1], P2[0] - n[0]), 0.34, sw);
  ctx.translate(hx, hy); ctx.rotate(aim); ctx.scale(1.2, 1.2); const open = k > 0 && k < 4 ? 0.25 : 0.06 + 0.1 * (1 - sw);
  for (const [a, len] of [[-2.65, 42], [-2.95, 36], [2.95, 26]]) { ctx.save(); ctx.rotate(a); block([[6, -4], [len * 0.7, -6], [len, 0], [len * 0.6, 4]], GOLD, { w: 2.4 }); ctx.restore(); }
  ctx.save(); ctx.rotate(open); block([[6, 3], [44, 4], [20, 12], [4, 11]], GOLD, { w: 3 }); ctx.restore();
  ctx.save(); ctx.rotate(-open * 0.6); block([[8, -13], [28, -8], [49, 2], [24, 3], [8, 4]], GOLD, { w: 3.2 }); fill([[18, -6], [45, 1], [20, -2]], '#fffbe0'); ctx.restore();
  block([[-15, -6], [-6, -16], [10, -15], [17, -5], [10, 10], [-8, 11]], NEAR); seam([[-11, -3], [-4, 4], [5, 3], [11, 7]], 1, 0.8); fill([[-4, -9], [6, -10], [8, -3], [-1, -2]], '#1a0f0a'); gem(2.5, -6.5, 4, 1.1);
  ctx.restore();
  if (mv.haDone && mv.haDone[0] && f.lkHit && game.frame - f.lkHit < 10) { const tx = hx + Math.cos(aim) * 58, ty = hy + Math.sin(aim) * 58; GOLD.hit(f.x + d * tx, GROUND - f.y + ty, game.frame - f.lkHit, d > 0 ? -30 : -150, 43, 1.2); } }; }
})();
