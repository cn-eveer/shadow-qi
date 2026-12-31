'use strict';
/* JESSE: three concepts for her ground specials, for the owner to choose from (window.CAND_PICK).  A = powder, B = brass and lead, C = desert dust.
   Her own revolvers and boots do everything: each mark starts at the muzzle or under the boot and goes forward. DRAWING ONLY.
   u = frames since the shot left the barrel (0 = contact up close; a hit pause holds it there). */
(() => {
const { clamp, mix, eo, ss, rnd, RAD } = LK, { lin, near, above, at, tube, fp, S } = SP, PICK = window.CAND_PICK || 'A';
const pol = (p, a, L) => [p[0] + Math.cos(a * RAD) * L, p[1] + Math.sin(a * RAD) * L];
const edge = (Q, w, col) => { ctx.lineJoin = 'miter'; ctx.miterLimit = 3; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(Q); };
const poly = (Q, pts) => { pts.forEach((p, i) => i ? Q.lineTo(p[0], p[1]) : Q.moveTo(p[0], p[1])); Q.closePath(); return Q; };
const fire = e => { const L = e.f.jfl || []; for (let i = L.length - 1; i >= 0; i--) { const a = e.fr - L[i].fr; if (a >= 0 && a <= e.t - e.S + 1) return e.t - a; } return null; };
const FIRE = { fan: 2, roll: 4, lance: 0 };
const clock = (e, n) => { const F = n === 'lance' ? null : fire(e); return e.t - (F == null ? e.S + FIRE[n] : F); };
const barrel = (h, l, n = 22) => { const a = Math.atan2(h[1] - l[1], h[0] - l[0]) / RAD, m = pol(h, a, n); return [m[0], m[1] + 2, a]; };
const guns = e => { const J = e.J, a = barrel(J.h1, J.e1), b = barrel(J.h2, J.e2); return a[0] >= b[0] ? [a, b] : [b, a]; };
const target = (e, from, d, L) => { const f = e.f; if (f.cdMv !== e.mv) { f.cdMv = e.mv; f.cdX = null; } const x = Math.max(from + 12, near(e, d, 20, L)); if (e.hit > 0) { if (f.cdX == null) f.cdX = e.X + x * e.d; return Math.max(from + 12, (f.cdX - e.X) * e.d); } return x; }; // where the shot ends: on the front of the opponent, or at its own reach

/* ================= her body: coil, a committed shot, recoil through the whole frame ================= */
const track = (K, u) => { const q = LK.keys(K, u); return q; };
const P3 = {
  fan: [[-9, S(47, 20, -12, [44, 0], [-50, 0], [18, 66], [30, 84])], [-3, S(44, 24, -14, [50, 0], [-54, 0], [22, 70], [34, 92])], [-0.6, S(52, 8, -6, [54, 0], [-50, 0], [60, 92], [40, 106])],
    [0, S(52, 2, -2, [54, 0], [-52, 0], [60, 93], [30, 106])], [1.5, S(50, -8, 4, [55, 0], [-56, 0], [50, 104], [44, 116])], [3, S(50, 4, -4, [55, 0], [-56, 0], [60, 91], [30, 104])], [4.5, S(49, -9, 5, [55, 0], [-58, 0], [50, 105], [44, 117])], [6, S(49, 5, -4, [55, 0], [-58, 0], [61, 90], [28, 102])],
    [9, S(50, -17, 10, [55, 0], [-60, 0], [38, 122], [18, 96])], [16, S(54, -14, 8, [48, 0], [-52, 0], [40, 116], [16, 84])]],
  roll: [[-1.6, S(38, 26, -16, [46, 0], [-46, 0], [40, 56], [24, 54])], [0, S(41, 4, -2, [46, 0], [-60, 0], [37, 72], [24, 60])], [2.5, S(42, -14, 8, [48, 0], [-62, 0], [30, 88], [16, 56])], [7, S(42, -10, 6, [48, 0], [-62, 0], [36, 80], [18, 54])], [14, S(48, 2, 0, [48, 0], [-50, 0], [42, 78], [20, 62])]],
  lance: [[-9, S(50, -12, 8, [30, 0], [-50, 0], [10, 74], [-6, 68])], [-3, S(40, 6, -2, [36, 0], [-62, 0], [2, 66], [-12, 62])], [0, S(41, 32, -18, [70, 0], [-68, 0], [68, 84], [50, 78])], [2, S(42, 26, -14, [68, 0], [-70, 0], [60, 92], [44, 86])],
    [8, S(50, -22, 14, [54, 6], [-54, 0], [40, 124], [20, 112])], [16, S(54, -18, 12, [44, 0], [-50, 0], [40, 116], [16, 96])]] };
const pose = (n, from, to) => (e, p) => { const u = clock(e, n), k = ss(lin(u, from, from + 3)) * (1 - ss(lin(u, to, to + 9))); return k <= 0 ? p : k >= 1 ? track(P3[n], u) : LK.lerpP(p, track(P3[n], u), k); };
const PO = { fan: pose('fan', -13, 15), roll: pose('roll', -3.2, 14), lance: pose('lance', -13, 15) };

/* a star with chosen points, one silhouette: T = [[angle, length]], valleys at r0 */
const starQ = (x, y, a, T, k, r0) => { const Q = new Path2D(), p = [], n = T.length; for (let i = 0; i < n; i++) { const A = T[i], B = T[(i + 1) % n], b = B[0] + (i === n - 1 ? 360 : 0); p.push(pol([x, y], a + A[0], A[1] * k)); p.push(pol([x, y], a + (A[0] + b) / 2, r0 * k * (0.8 + 0.4 * Math.min(1, (A[1] + B[1]) / 120)))); } return poly(Q, p); };
const star = (x, y, a, T, k, r0, C) => { if (k <= 0.04) return; edge(starQ(x, y, a, T, k, r0), 5, C[0]); C.slice(1).forEach((c, i) => { ctx.fillStyle = c; ctx.fill(starQ(x, y, a, T, k * [1, 0.72, 0.44, 0.24][i], r0 * [1, 0.9, 0.86, 0.9][i])); }); };
/* a small four-point gleam with straight cut sides */
const gleam = (x, y, r, a, c, c2) => { if (r < 1) return; const q = (R, w) => { const p = []; for (let i = 0; i < 8; i++) p.push(pol([x, y], a + i * 45, i % 2 ? R * w : i % 4 ? R * 0.62 : R)); return p; }; if (c2) fp(q(r * 1.25, 0.2), c2); fp(q(r, 0.17), c); };

const KS = {};
/* ================= A. POWDER ================= */
if (PICK === 'A') {
  const M = SP.mat({ rim: '#fff3df', lit: '#ddcfc4', base: '#a3949b', hot: '#fff6d6', acc: '#ff7a1f' }), FL = ['#5e1712', '#ee4f16', '#ffb52e', '#ffeb9c', '#fffdf2'], EDG = '#3a2733', DK = '#6d5c69';
  /* a roll of powder smoke: scalloped outline with sharp notches, curls cut into it. k = 1 whole .. 0 gone (the notches eat it up) */
  const roll = (x, y, r, turn, k, warm, seed) => { if (k <= 0.12 || r < 3) return; r *= 0.45 + 0.55 * k; k = 0.6 + 0.4 * k; const n = 5, Q = new Path2D(), C = [], bite = 1 - k, rr = i => r * (0.86 + 0.3 * rnd(seed + i)) * (0.35 + 0.65 * k);
    for (let i = 0; i < n; i++) C.push(pol([x, y], turn + i * 360 / n, rr(i) * (1 - 0.62 * bite)));
    Q.moveTo(C[0][0], C[0][1]); for (let i = 0; i < n; i++) { const q = turn + (i + 0.62) * 360 / n, c1 = pol([x, y], q - 30, rr(i + 20) * 1.5), c2 = pol([x, y], q + 20, rr(i + 20) * 1.66), z = C[(i + 1) % n]; Q.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], z[0], z[1]); } Q.closePath();
    edge(Q, 4.4, EDG); M.solid(Q, { r: 1.2, lit: warm > 0 ? '#ffd9a0' : M.lit, base: warm > 0.5 ? '#d08a66' : warm > 0 ? '#b8928c' : M.base, sx: r * 0.2, sy: -r * 0.26, extra: () => { for (let j = 0; j < 3; j++) { const o = pol([x, y], turn + 40 + j * 122, r * 0.42 * k), c = []; for (let i = 0; i <= 8; i++) c.push(pol(o, turn + 150 + j * 122 - i * 38, r * (0.46 - i * 0.045) * k)); LK.stroke(c, v => r * 0.085 * Math.sin(Math.PI * clamp(v * 0.9 + 0.08, 0, 1)), [[1, DK]]); } } }); };
  /* a jet of smoke that rolls forward along the shot: list of [from muzzle 0..1, off the line, size, start] */
  const jet = (m, X, a, u, L, life = 13) => { const c = Math.cos(a * RAD), s = Math.sin(a * RAD), D = X - m[0];
    if (u < 4.5) { const h = 1 - ss(lin(u, 2, 7)), T = new Path2D(), t0 = D * 0.9 * ss(lin(u, 1, 8)); for (const z of [1, -1]) SP.poly(T, tube([[m[0] + t0, m[1]], [m[0] + mix(t0, D, 0.4), m[1] + z * 9], [m[0] + mix(t0, D, 0.8), m[1] + z * 20], [m[0] + D * 0.86, m[1] + z * 34], [m[0] + D * 0.6, m[1] + z * 38]], [3 * h, 11 * h, 15 * h, 9 * h, 0.3], 5)); edge(T, 4.4, EDG); M.solid(T, { r: 1.2, lit: u < 3 ? '#ffc98a' : M.lit, base: u < 3 ? '#c4785a' : M.base, sx: 3, sy: -6 }); } L.forEach(([d, o, r, st], i) => { const v = u - (st || 0); if (v < 0) return; const g = eo((v + 3) / 7), z = D * d * (0.45 + 0.55 * g) + v * 1.5, w = o * (0.45 + 0.75 * g); roll(m[0] + c * z - s * w, Math.max(r * 0.7, m[1] + s * z + c * w), r * (0.66 + 0.4 * g), -v * 11 * (o < 0 ? -1 : 1) + i * 50, 1 - ss(lin(v, o > -8 ? 1 : 2.5 + i % 3, o > -8 ? 7 : life - (i % 3) * 2)), 1 - v / 3, 11 + i * 7); }); };
  const T_FAN = [[0, 82], [27, 46], [55, 58], [98, 24], [180, 12], [-98, 24], [-52, 60], [-25, 42]], T_BIG = [[0, 108], [17, 60], [36, 74], [66, 44], [105, 34], [180, 14], [-105, 34], [-62, 46], [-34, 84], [-15, 58]], T_LOW = [[0, 78], [24, 38], [46, 54], [92, 26], [180, 12], [-92, 26], [-42, 50], [-20, 40]];
  const shotStar = (m, a, T0, u, k, X) => { if (u < 0 || u > 4) return; const T = T0.map(([q, L]) => [q, Math.abs(q) < 40 ? Math.min(L, Math.max(40, (X - m[0] + 6) / Math.cos(q * RAD) / k)) : L]); const z = [1, 0.86, 0.6, 0.36, 0.16][Math.floor(u)]; star(m[0] + u * 3, m[1], a + u * 5, T, k * z, 15, FL); };
  const prime = (x, y, v) => { if (v > 0 && v < 1) gleam(x, y, 15 * Math.sin(Math.PI * v), 20 + v * 50, '#fff6d6', '#ff7a1f'); };
  const burst = (e, x, y, sz, seed) => { if (e.hit > 0) { const v = e.hit - 1, g = e.hitKind !== 'hit'; M.hit(x, y, v, 125, seed, sz * (g ? 0.7 : 1)); M.bits(x, y, v - 1, 9, seed + 3, 7.5, 110, 70, 4.4, 14, '#ff8a2a'); } };
  KS.fan = { pose: PO.fan, fx(e) { const u = clock(e, 'fan'), [m] = guns(e), X = target(e, m[0], 16, 236), a = 0; prime(m[0] - 20, m[1] + 6, lin(u, -5, 0)); if (u < 0) return;
    above(() => { jet([68, 92], X, 0, u, [[0.62, -24, 18], [0.74, 15, 16], [0.36, -14, 12], [0.9, -22, 20, 3], [0.5, 12, 13, 3], [0.7, -32, 15, 6]]);
      [[0, 0, 1], [3, 7, 0.86], [6, -5, 1.05]].forEach(([s, q, k]) => shotStar(m, q, T_FAN, u - s, k, X)); burst(e, X, 94, 0.72, 5); }); } };
  KS.roll = { pose: PO.roll, fx(e) { const u = clock(e, 'roll'), [m] = guns(e), X = target(e, m[0], 6, 320); prime(m[0] - 18, m[1] + 5, lin(u, -4, 0)); if (u < 0) return;
    above(() => { jet([m[0] - 2, 80], Math.max(X, m[0] + 46), 0, u, [[0.3, -24, 16], [0.42, 16, 13], [0.8, -28, 18, 1], [0.7, -14, 15, 2]]); shotStar(m, 4, T_LOW, u, 1, X); shotStar(m, 16, T_LOW, u - 3, 0.6, X); burst(e, X, 80, 0.7, 21); }); } };
  KS.lance = { pose: PO.lance, fx(e) { const u = clock(e, 'lance'), G = guns(e), m = G[0], X = target(e, m[0], 14, 158); prime(G[0][0] - 14, G[0][1] + 6, lin(u, -6, -1)); prime(G[1][0] - 14, G[1][1] + 6, lin(u, -4, 0)); if (u < 0) return;
    above(() => { jet([88, 86], X + 8, 0, u, [[0.45, -28, 18], [0.5, 20, 13], [0.92, -32, 22], [0.88, 10, 14], [0.2, -18, 12], [1, -34, 20, 3], [0.6, -38, 14, 4]], 13); if (u < 5) { shotStar([m[0] - 14, m[1] - 9], -7, T_BIG, u, 0.72, X); shotStar(m, 3, T_BIG, u, 1, X); } burst(e, X, 88, 0.95, 41); }); } };
}
/* ================= B. BRASS AND LEAD ================= */
if (PICK === 'B') {
  const M = SP.mat({ rim: '#ffffff', lit: '#ffe27a', base: '#e09a1c', hot: '#ffffff', acc: '#ffc21f' }), DKB = '#14263f', C1 = '#f0a010', C2 = '#ffdc4a', C3 = '#fffbe0', CH = '#cfe6ff', CH2 = '#4f86c0';
  /* a bar of lead: cut hexagon, thick at the front. It leaves from the back: k = how much of its tail is gone */
  const bar = (p, q, w, k) => { if (k >= 1) return; const a = Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, L = Math.hypot(q[0] - p[0], q[1] - p[1]); at(p, a, 1, () => { const x0 = L * k, th = w * (1 - k * 0.55), sh = (z, i, t) => { const c = Math.min(15, L * 0.22), b = Math.min(9, L * 0.15); return [[x0 + i, 0], [Math.min(L - c - t, x0 + i + b), z * 0.72], [L - c - t, z], [L - t, 0], [L - c - t, -z], [Math.min(L - c - t, x0 + i + b), -z * 0.72]]; }; fp(sh(th + 2.4, -4, -4), DKB); fp(sh(th, 0, 0), C1); fp(sh(th * 0.66, 5, 3).map(([x, y]) => [x, y + th * 0.16]), C2); fp(sh(th * 0.3, 12, 7).map(([x, y]) => [x, y + th * 0.2]), C3); }); };
  /* the lead breaks on the target and flies off in kinks. K = [[angle, length, angle 2, length 2, delay]] */
  const kinks = (p, K, u, w) => K.forEach(([a, L, b, L2, dl]) => { const v = u - (dl || 0); if (v < 0 || v > 8) return; const g = eo((v + 2) / 4), f = ss(lin(v, 1, 8)), A = pol(p, a, L * g), B = pol(A, b, L2 * g); if (f < 0.6) bar(p, A, w * (1 - f * 0.6), f * 1.5); bar(A, B, w * 0.8 * (1 - f * 0.6), f); if (v < 4) gleam(A[0], A[1], 9 - v * 2, 45, '#ffffff', CH2); });
  /* one spent case, turned metal: rim, groove, body with a hard highlight and a shadow side, the dark mouth when it faces us */
  const casing = (x, y, r, s) => at([x, y], r, s, () => { const T = Math.abs(Math.sin(r * RAD * 0.5)); fp([[-11, -5.6], [12, -5], [12, 5], [-11, 5.6]], DKB); for (const [y0, y1, c] of [[-4.4, -2.4, '#7a4310'], [-2.4, -0.2, '#c57f1c'], [-0.2, 1.4, '#f2b93a'], [1.4, 2.8, '#fff6c8'], [2.8, 4.4, '#e3a52c']]) fp([[-7, y0], [11, y0 * 0.94], [11, y1 * 0.94], [-7, y1]], c); fp([[-10, -5], [-7.4, -5], [-7.4, 5], [-10, 5]], '#f7cf62'); fp([[-7.4, -4.4], [-6, -4], [-6, 4], [-7.4, 4.4]], '#6e3b0c'); ctx.beginPath(); ctx.ellipse(11, 0, 1.2 + 1.8 * T, 4.2, 0, 0, 7); ctx.fillStyle = '#ffe9a0'; ctx.fill(); ctx.beginPath(); ctx.ellipse(11.3, 0, 0.6 + 1.3 * T, 3, 0, 0, 7); ctx.fillStyle = '#3a1f0a'; ctx.fill(); });
  /* flies up and forward out of the gun, bounces on the boards */
  const eject = (p, u, vx, vy, r0, vr, s = 1) => { if (u < 0 || u > 30) return; let x = p[0], y = p[1], r = r0, w = vr; for (let i = 0; i < u + 1; i++) { x += vx; y += vy; vy -= 0.95; r += w; if (y < 4) { y = 4; vy = Math.abs(vy) * 0.42; vx *= 0.6; w *= 0.5; } } const f = 1 - ss(lin(u, 22, 30)); if (f <= 0) return; casing(x, y, r, s * f); if (Math.floor(u) % 5 === 2) gleam(x + 3, y + 4, 9, 20, '#ffffff', CH2); };
  /* muzzle: a crown of cut chrome blades, no fire */
  const crown = (m, a, u, k) => { if (u < 0 || u > 4) return; star(m[0], m[1], a, [[0, 40], [34, 30], [72, 36], [112, 16], [180, 9], [-112, 16], [-72, 36], [-34, 30]], k * [1, 0.85, 0.6, 0.35, 0.15][Math.floor(u)], 9, [DKB, CH2, CH, '#ffffff']); };
  const shine = (g, v) => { if (v <= 0 || v >= 1) return; const p = pol([g[0], g[1]], g[2] + 180, 26 * (1 - v)); gleam(p[0], p[1] + 3, 6 + 12 * Math.sin(Math.PI * v), v * 40, '#ffffff', CH2); };
  const spark = (e, x, y, sz, seed) => { if (!(e.hit > 0)) return; const v = e.hit - 1; if (v < 5) star(x, y, 12, [[0, 34], [48, 46], [92, 30], [140, 38], [184, 22], [228, 36], [270, 30], [314, 44]], sz * [0.74, 0.7, 0.55, 0.35, 0.2][Math.floor(v)], 10, [DKB, C1, C2, '#ffffff']); M.bits(x, y, v, 10, seed, 9 * sz, 60, 95, 2.4, 11, C3); };
  KS.fan = { pose: PO.fan, fx(e) { const u = clock(e, 'fan'), [m] = guns(e), X = target(e, m[0], 14, 236), hit = e.hit > 0; shine(m, lin(u, -6, 0)); if (u < 0) return;
    above(() => { [[6, 82, 6.4, 0], [3, 104, 6.4, 2], [0, 93, 8, 1]].forEach(([s, y, w]) => { const v = u - s; if (v >= 0 && v < 7) bar([m[0] + 4, mix(m[1], y, 0.25)], [X, y], w, ss(lin(v, 0.3, 5))); });
      if (hit) { kinks([X, 93], [[138, 38, 96, 38], [-118, 40, -40, 42]], u, 5.6); kinks([X, 104], [[128, 34, 84, 34]], u - 3, 5); kinks([X, 82], [[-72, 40, -10, 40]], u - 6, 5); spark(e, X, 94, 1, 3); if (u >= 3 && u < 6) gleam(X, 104, 26 - (u - 3) * 7, 30, '#ffffff', C1); if (u >= 6 && u < 9) gleam(X, 82, 26 - (u - 6) * 7, 60, '#ffffff', C1); }
      [0, 3, 6].forEach((s, i) => crown(m, i * 4, u - s, 0.86)); for (let i = 0; i < 6; i++) eject([m[0] - 22, m[1] + 9], u - i * 1.5 + 1.5, 0.9 + 1.05 * (i * 3 % 5), 6.2 + 1.7 * (i % 4), 70 + i * 40, (i % 2 ? 19 : 25), 0.92); }); } };
  KS.roll = { pose: PO.roll, fx(e) { const u = clock(e, 'roll'), G = guns(e), m = G[0], X = Math.max(m[0] + 30, target(e, m[0], 0, 320)), hit = e.hit > 0; shine(m, lin(u, -4, 0)); if (u < 0) return;
    above(() => { bar([m[0] + 2, m[1]], [X, 82], 9, ss(lin(u, 0.4, 5))); if (hit) { kinks([X, 82], [[56, 46, 8, 38], [-56, 46, -8, 38]], u, 5.6); spark(e, X, 82, 1.1, 23); } crown(m, 8, u, 0.9);
      for (let i = 0; i < 6; i++) eject([G[1][0] - 10, G[1][1] + 6], u - i * 0.6 + 1, 0.4 + 1.1 * (i * 3 % 5), 3 + 1.3 * (i % 4), i * 60, i % 2 ? 23 : 17, 0.92); }); } };
  KS.lance = { pose: PO.lance, fx(e) { const u = clock(e, 'lance'), G = guns(e), m = G[0], X = target(e, m[0], 12, 158), hit = e.hit > 0; shine(G[0], lin(u, -8, -2)); shine(G[1], lin(u, -5, 0)); if (u < 0) return;
    above(() => { const f = ss(lin(u, 0.5, 5.5)); bar([G[1][0] + 10, G[1][1] - 6], [X, 78], 10, f); bar([m[0], m[1] + 2], [X + 4, 98], 12, f); if (hit) { kinks([X + 4, 92], [[56, 58, 8, 40], [-54, 60, -6, 42], [140, 48, 100, 40, 1], [-122, 52, -52, 42, 1]], u, 6.4); spark(e, X + 2, 90, 1.25, 43); } crown(m, 0, u, 1.05); crown([G[1][0] + 6, G[1][1] - 6], -8, u, 0.7);
      for (let i = 0; i < 8; i++) eject([m[0] - 20, m[1] + 8], u - 2 - i * 0.5, 0.8 + 1.0 * (i * 3 % 7), 5 + 1.9 * (i % 5), i * 50, i % 2 ? 21 : -18, 1); }); } };
}
/* ================= C. DESERT DUST ================= */
if (PICK === 'C') {
  const M = SP.mat({ rim: '#f6dca6', lit: '#d9a35c', base: '#b67b40', hot: '#fff6d0', acc: '#e0a040' }), EDC = '#4f2d18', GR = '#8d5a2c', ROW = ['#4a2410', '#e8922a', '#ffe08a', '#fffdf0'];
  /* a sheet of sand thrown from p: a fan between the angles a0..a1, with torn points along its front; g = how far it is out, k = how much of its root has blown away */
  const sheet = (p, a0, a1, R, n, g, k, seed, bend = 0) => { if (g <= 0.02) return; const pt = (v, r) => { const z = pol(p, mix(a0, a1, v) + bend * (r / R) * (r / R), r); return [z[0], Math.max(-6, z[1])]; }, W = v => 1 - 0.34 * v * v, G0 = R * g, m = n * 6;
    const front = v => { const i = Math.min(n - 1, Math.floor(v * n)), w = v * n - i, h = 0.07 + 0.12 * rnd(seed + i * 3.7); return G0 * W(v) * (0.84 + h * Math.pow(w, 1.7) + 0.02 * Math.sin(v * 40 + seed)); };
    const inn = v => G0 * W(v) * (0.03 + 0.86 * k + 0.05 * Math.sin(v * 17 + seed) * k), body = (o, i) => { const q = new Path2D(), P = []; for (let j = 0; j <= m; j++) { const v = j / m, z = front(v), y = inn(v); P.push(pt(v, Math.max(y, mix(y, z, o)))); } for (let j = m; j >= 0; j--) { const v = j / m; P.push(pt(v, mix(inn(v), front(v), Math.min(o, i)))); } return poly(q, P); };
    if (k < 0.93) { const all = body(1, 0); edge(all, 4 * (1 - k * 0.6), EDC); ctx.fillStyle = '#b87f45'; ctx.fill(all); ctx.fillStyle = '#8f5c30'; ctx.fill(body(0.36, 0)); ctx.fillStyle = '#dcaa66'; ctx.fill(body(1, 0.68)); ctx.fillStyle = '#f8e2b0'; ctx.fill(body(1, 0.91));
      for (let i = 0; i < n; i++) { const v = (i + 0.35 + 0.4 * rnd(seed + i + 4)) / n, z = front(v), y = inn(v); LK.stroke([pt(v, mix(y, z, 0.22)), pt(v + 0.01, mix(y, z, 0.5)), pt(v + 0.03, mix(y, z, 0.8))], q => R * 0.02 * Math.sin(Math.PI * clamp(q, 0.02, 0.98)), [[1, i % 2 ? '#dcaa66' : '#8f5c30']]); } }
    for (const [c, o, z0] of [['#f8e2b0', 0, 1], ['#c98f4e', 40, 1.25]]) { const D = new Path2D(); for (let i = 0; i < n * 5; i++) { const v = rnd(seed + o + i * 1.9), d = rnd(seed + o + i * 2.7), z = pt(v, front(v) * (1 + d * (0.12 + 0.3 * k))), q = z0 * (2.3 - 1.4 * d) * (1 - k * k); if (z[1] < -4) continue; poly(D, [[z[0] - q, z[1] - q * 0.4], [z[0] - q * 0.2, z[1] + q], [z[0] + q, z[1] + q * 0.3], [z[0] + q * 0.3, z[1] - q]]); } ctx.fillStyle = c; ctx.fill(D); } };
  const throwS = (p, a0, a1, R, n, u, seed, bend, life = 14) => { if (u < 0 || u > life) return; sheet(p, a0, a1, R, n, 0.88 + 0.34 * eo(u / 7), Math.pow(lin(u, 1, life), 0.8), seed, bend); };
  /* the rowel of her spur: eight cut points, spins a little */
  const spur = (x, y, r, a, u) => { if (u < 0 || u > 4) return; star(x, y, a + u * 14, [[0, r], [45, r * 0.7], [90, r], [135, r * 0.6], [180, r * 0.4], [225, r * 0.6], [270, r], [315, r * 0.7]], [1, 0.9, 0.66, 0.4, 0.2][Math.floor(u)], r * 0.3, ROW); };
  /* loose grains: small cut squares that fall back to the boards */
  const grit = (x, y, u, n, seed, v, a, sp) => { if (u < 0 || u > 20) return; [['#f8e2b0', 0], ['#d09a58', 70], ['#8f5c30', 140]].forEach(([c, o]) => { const D = new Path2D(); for (let i = 0; i < n; i++) { const q = (a + (rnd(seed + o + i * 1.7) - 0.5) * 2 * sp) * RAD, w = v * (0.35 + 0.9 * rnd(seed + o + i * 2.3)), T = u + 3.2, px = x + Math.cos(q) * w * T * (1 - T * 0.012), py = y + Math.sin(q) * w * T - 0.34 * T * T, z = (1.3 + 2 * rnd(seed + o + i * 3.1)) * (1 - ss(lin(u, 9, 20))); if (py < -5) continue; poly(D, [[px - z, py - z * 0.3], [px, py + z], [px + z * 1.3, py + z * 0.2], [px + z * 0.2, py - z]]); } ctx.fillStyle = c; ctx.fill(D); }); };
  const boot = e => { const J = e.J; return J.f1[0] > J.f2[0] ? J.f1 : J.f2; };
  const slug = (m, X, y, u, w) => { if (u > 4) return; const f = ss(lin(u, 0.5, 5)), Q = new Path2D(), a = mix(m[0], X, f); poly(Q, [[a, m[1]], [mix(a, X, 0.6), mix(m[1], y, 0.6) + w * (1 - f)], [X, y], [mix(a, X, 0.6), mix(m[1], y, 0.6) - w * (1 - f)]]); edge(Q, 4, EDC); ctx.fillStyle = '#fff3c4'; ctx.fill(Q); };
  KS.fan = { pose: PO.fan, fx(e) { const u = clock(e, 'fan'), [m] = guns(e), X = target(e, m[0], 14, 236), b = boot(e), bx = b[0] + 10; if (u < 0) { throwS([bx, -4], 8, 60, 26, 2, u + 7, 3, 20, 7); return; }
    above(() => { throwS([bx - 6, -6], 0, 40, 98, 4, u, 7, 22, 13); throwS([mix(bx, X, 0.42), -6], 0, 44, 74, 3, u - 3, 17, 26, 12); [[0, 93], [3, 101], [6, 84]].forEach(([s, y], i) => { if (u < s) return; slug(m, X, y, u - s, 5); spur(m[0], m[1], 25, i * 20, u - s); });
      if (e.hit > 0) { const v = e.hit - 1; spur(X, 93, 27, 10, v); grit(X, 92, v, 22, 5, 7, 110, 85); } grit(bx + 50, 26, u, 22, 9, 5.5, 50, 40); }); } };
  KS.roll = { pose: PO.roll, fx(e) { const u = clock(e, 'roll'), [m] = guns(e), X = Math.max(m[0] + 26, target(e, m[0], 0, 320)), b = boot(e), bx = b[0] + 8; const r = e.t; if (u < 0) { if (r > 3 && u < -2) for (let i = 0; i < 2; i++) throwS([30 + i * 16, -6], 6, 52, 26 + 8 * i, 3, (r + i * 3) % 6, 31 + i, 0, 8); else if (u >= -2) throwS([bx, -6], 4, 50, 44, 3, 1, 37, 0, 9); return; }
    above(() => { throwS([bx - 8, -6], 0, 42, 108, 4, u, 41, 26, 14); slug(m, X, 82, u, 6); spur(m[0], m[1], 30, 0, u); if (e.hit > 0) { const v = e.hit - 1; spur(X, 82, 26, 20, v); grit(X, 82, v, 22, 15, 7, 80, 90); } grit(bx + 50, 26, u, 24, 19, 5.5, 50, 40); }); } };
  KS.lance = { pose: PO.lance, fx(e) { const u = clock(e, 'lance'), G = guns(e), m = G[0], X = target(e, m[0], 12, 158), b = boot(e), bx = b[0] + 10; if (u < 0) { if (u > -5) throwS([bx, -6], 6, 56, 32, 3, u + 5, 61, 20, 8); return; }
    above(() => { throwS([bx - 8, -6], 0, 42, 124, 5, u, 67, 28, 15); throwS([m[0] - 2, m[1]], -26, 10, Math.max(56, X - m[0] + 10), 3, u, 71, 0, 4); throwS([m[0] - 2, m[1]], -62, -30, 74, 3, u, 73, 0, 5); slug(m, X, 92, u, 8); spur(m[0], m[1], 34, 0, u); if (e.hit > 0) { const v = e.hit - 1; spur(X, 90, 36, 12, v); grit(X, 90, v, 34, 25, 8.5, 100, 100); } grit(bx + 60, 28, u, 30, 29, 6, 50, 40); }); } };
}
const which = l => /Fan the Hammer/.test(l) ? 'fan' : /^Roll Shot/.test(l) ? 'roll' : /^Breech Lance/.test(l) ? 'lance' : null;
SP.add('gunman', which, KS);
/* once the move is over the old look must not add its own smoke for these shots */
{ const b = LOOK.gunman.fx; LOOK.gunman.fx = function (e) { const f = e.f, L = f.jfl, T = f.jtr; if (which(e.label || '')) f.candF = e.fr; if (f.candF != null && e.fr - f.candF < 45 && !which(e.label || '')) { f.jfl = (L || []).filter(q => q.fr > f.candF); f.jtr = (T || []).filter(q => q.fr > f.candF); try { return b.call(this, e); } finally { f.jfl = L; f.jtr = T; } } return b.call(this, e); }; }
})();
