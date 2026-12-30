'use strict';
/* KURO, Lv1 candidates: living black ink with a cold rim and a little red.
   a = Black Horse Gate, b = Rooster Spur Strokes, c = Serpent Well. Drawing only. */
(() => {
const { clamp, mix, eo, ei, ss, back, rnd, RAD, keys, arc } = LK;
const INK = '#0c0a15', DEEP = '#05040a', LIT = '#322d52', MIDL = '#1b182c', RIM = '#b4c2ec', RED = '#d8243a', DRED = '#7a1022', BONE = '#d3daec', BONE2 = '#7f8bb0', STEEL = '#c9d6ea', EDGE = '#f4f9ff';
const T2 = Math.PI * 2, lin = (t, a, b) => clamp((t - a) / (b - a), 0, 1);

/* ---- poses from hand and foot targets: feet and hands in px from the hip's x, heights from the floor (his joints bend the right way by themselves) ---- */
const ik = (dx, dy, a, b, s) => { const d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1, a + b - 0.2), g = Math.atan2(dx, -dy), A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), B = Math.acos(clamp((b * b + d * d - a * a) / (2 * b * d), -1, 1)); let u = (g - s * A) / RAD, l = (g + s * B) / RAD; return [u, l]; };
const S = (h, lean, hd, f1, f2, h1, h2, x = {}) => { // h = hip height, f1/f2 = feet [x, y], h1/h2 = hands [x, y]
  const tw = x.tw == null ? 18 : x.tw, pt = x.pt == null ? -14 : x.pt, sh = [Math.sin(lean * RAD) * SEG.T, h + Math.cos(lean * RAD) * SEG.T], sw = Math.sin(tw * RAD) * SEG.SW, hw = Math.sin(pt * RAD) * SEG.HW;
  const A = ik(h1[0] - sh[0] - sw, h1[1] - sh[1], SEG.UA, SEG.LA, 1), B = ik(h2[0] - sh[0] + sw, h2[1] - sh[1], SEG.UA, SEG.LA, 1), L = ik(f1[0] - hw, (f1[1] || 0) + 4 - h, SEG.TH, SEG.SH, -1), M = ik(f2[0] + hw, (f2[1] || 0) + 4 - h, SEG.TH, SEG.SH, -1);
  for (const [q, k] of [[A, x.w1], [B, x.w2]]) { while (q[0] < (k || -120)) { q[0] += 360; q[1] += 360; } } // (a raised arm goes up in front, not round behind)
  const p = LK.P(lean, A[0], A[1], B[0], B[1], L[0], L[1], M[0], M[1], { hd, tw, pt }); if (x.hu) p.hu = h; return p; };

/* ---- shapes ---- */
const cat = (p, n = 5) => { const r = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < n; j++) { const u = j / n, v = u * u, w = v * u; r.push([0, 1].map(q => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * v + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * w))); } } r.push(p[p.length - 1]); return r; };
const tube = (P0, W0, n = 5, o0 = -1, o1 = 1) => { // outline of a limb: centre points + half widths (o0 / o1 = which part of the width)
  const p = cat(P0, n), N = p.length - 1, m = W0.length - 1, A = [], B = []; for (let i = 0; i <= N; i++) { const a = p[Math.max(0, i - 1)], b = p[Math.min(N, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / N * m, k = Math.min(m - 1, Math.floor(u)), w = mix(W0[k], W0[k + 1], ss(u - k)), nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L; A.push([p[i][0] + nx * w * o1, p[i][1] + ny * w * o1]); B.push([p[i][0] + nx * w * o0, p[i][1] + ny * w * o0]); } return A.concat(B.reverse()); };
const dot = (x, y, r, c) => { ctx.beginPath(); ctx.arc(x, y, r, 0, T2); ctx.fillStyle = c; ctx.fill(); };
const area = p => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; };
const add = (Q, pts, soft) => { const p = area(pts) < 0 ? pts.slice().reverse() : pts, n = p.length; if (soft) { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p[n - 1], p[0]); Q.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(p[i], p[(i + 1) % n]); Q.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]); } } else p.forEach((a, i) => i ? Q.lineTo(a[0], a[1]) : Q.moveTo(a[0], a[1])); Q.closePath(); return Q; };
const fp = (pts, col) => { LK.path(pts, true); ctx.fillStyle = col; ctx.fill(); };
// a solid of ink: cold rim on the moon side (up and left), a lit plane under it, the dark body; extra = marks inside the outline
const form = (Q, o = {}) => { const r = o.r == null ? 1.7 : o.r; ctx.save(); ctx.translate(-r * (o.fx || 1), r); ctx.fillStyle = o.rim || RIM; ctx.fill(Q); ctx.restore(); ctx.fillStyle = o.lit || LIT; ctx.fill(Q); ctx.save(); ctx.clip(Q); ctx.save(); ctx.translate((o.sx == null ? 4 : o.sx) * (o.fx || 1), o.sy == null ? -5 : o.sy); ctx.fillStyle = o.base || INK; ctx.fill(Q); ctx.restore(); if (o.extra) o.extra(); ctx.restore(); };
const tear = (Q, x, y, vx, vy, r) => { const L = Math.hypot(vx, vy) || 1, ux = vx / L, uy = vy / L, t = r * (1.4 + Math.min(2.6, L * 0.28)); add(Q, [[x + ux * r, y + uy * r], [x - uy * r * 0.8, y + ux * r * 0.8], [x - ux * t, y - uy * t], [x + uy * r * 0.8, y - ux * r * 0.8]], true); };
// drops of ink thrown from a point: a = frames since; ang = middle direction, sp = spread (degrees)
const drops = (x, y, a, n, seed, v, ang = 90, sp = 70, size = 4, life = 16, col = INK) => { if (a < 0 || a > life) return; const Q = new Path2D(), f = 1 - Math.pow(a / life, 2); let any = 0; for (let i = 0; i < n; i++) { const an = (ang + (rnd(seed + i * 1.7) - 0.5) * 2 * sp) * RAD, s = v * (0.45 + 0.75 * rnd(seed + i * 2.3 + 9)), T = a + 1, vx = Math.cos(an) * s, vy = Math.sin(an) * s - 0.62 * T, px = x + (rnd(seed + i + 40) - 0.5) * 14 + vx * T, py = y + Math.sin(an) * s * T - 0.31 * T * T; if (py < -6) continue; any = 1; tear(Q, px, py, vx, vy, size * (0.45 + 0.8 * rnd(seed + i * 3.1)) * f); } if (any) form(Q, { r: 1, lit: col, base: col, sx: 0, sy: 0 }); };
// a pool of ink lying on the floor (flat, torn edge, a cold line of light on it)
const pool = (x, w, k, t, seed = 0) => { if (k <= 0.12) return; const Q = new Path2D(), p = [], W = w * k; for (let i = 0; i < 22; i++) { const a = i / 22 * T2, r = 1 + (rnd(seed + i) - 0.5) * 0.24 + Math.sin(t * 0.22 + i * 2) * 0.025; p.push([x + Math.cos(a) * W * r, -7 + Math.sin(a) * 9.5 * r * Math.min(1, k * 1.4)]); } add(Q, p, true);
  ctx.save(); ctx.translate(0, 1.5); ctx.fillStyle = '#7f8dc0'; ctx.fill(Q); ctx.restore(); ctx.fillStyle = DEEP; ctx.fill(Q);
  for (const [a, b, y, c] of [[-0.62, -0.1, -3.2, '#5a608c'], [0.16, 0.7, -4.4, '#454a72'], [-0.3, 0.34, -11, '#2c2a48']]) { const s = Math.sin(t * 0.17 + a * 9) * 5; LK.stroke([[x + W * a + s, y], [x + W * (a + b) / 2 + s, y + 0.8], [x + W * b + s, y]], u => 1.3 * Math.sin(Math.PI * u), [[1, c]]); } };
// what a blow throws off where it lands: a sharp star of splinters, cold and a few red, and ink
const impact = (x, y, a, ang, seed, sz = 1) => { if (a < 0 || a > 9) return; const g = eo((a + 1.6) / 5), f = 1 - ss((a - 2) / 7);
  for (const [n, col, L, w, of, sp] of [[9, EDGE, 48, 3.6, 0, 66], [5, RED, 40, 3, 31, 58]]) { ctx.beginPath(); for (let i = 0; i < n; i++) { const q = (ang + (i / (n - 1) - 0.5) * 2 * sp + (rnd(seed + of + i) - 0.5) * 16) * RAD, r1 = sz * L * (0.55 + 0.6 * rnd(seed + of + i * 2)) * g + 4, r0 = r1 * (0.25 + 0.5 * lin(a, 0, 6)), c = Math.cos(q), s = Math.sin(q), h = w * sz * f; const m = mix(r0, r1, 0.4); ctx.moveTo(x + c * r1, y + s * r1); ctx.lineTo(x + c * m - s * h, y + s * m + c * h); ctx.lineTo(x + c * r0, y + s * r0); ctx.lineTo(x + c * m + s * h, y + s * m - c * h); ctx.closePath(); } ctx.fillStyle = col; ctx.fill(); }
  if (a < 4) { const r = sz * (17 - a * 3.4), p = []; for (let i = 0; i < 8; i++) { const q = i * 45 * RAD + 0.35, k = i % 2 ? 0.24 : i % 4 ? 0.7 : 1.15; p.push([x + Math.cos(q) * r * k, y + Math.sin(q) * r * k]); } fp(p, '#ffffff'); }
  drops(x, y, a + 2, 7, seed + 5, 6.5 * sz, ang, 60, 4 * sz, 10); };
const foot = (e, k) => e.mv && e.mv.lv1 ? e.J[k][0] : 0;
const hitAt = (e, ...q) => { if (e.landed || e.mv && e.mv.lvRes) impact(...q); }; // (nothing flies when nothing was hit)
const dust = (x, a, n, seed, dir = 0, k = 1) => { if (a < 0 || a > 15) return; const f = 1 - a / 15, Q = new Path2D(); for (let i = 0; i < n; i++) { const d = dir || (i % 2 ? 1 : -1), px = x + d * (6 + eo(a / 12) * (26 + 44 * rnd(seed + i)) * k), py = -4 + eo(a / 14) * (6 + 15 * rnd(seed + i + 7)) * k, r = (2.4 + 4 * rnd(seed + i + 3)) * k * (0.6 + 0.6 * eo(a / 8)); add(Q, [0, 1, 2, 3, 4, 5].map(j => [px + Math.cos(j / 6 * T2) * r * (0.85 + 0.3 * rnd(i * 7 + j)), py + Math.sin(j / 6 * T2) * r * 0.62]), true); } LK.alpha(0.3 * f, () => { ctx.fillStyle = '#8d86a8'; ctx.fill(Q); }); };

/* ---- his sword (drawn here so that it can be planted, wrenched and pulled) ---- */
const bladeK = e => { const H = e.C.hits, l = H[H.length - 1]; return eo(lin(e.t, 2.5, 7)) * (1 - ss(e.landed ? lin(e.t, l + 2.5, l + 5.6) : lin(e.t, e.C.end - 9, e.C.end - 1))); };
const sword = (e, ang, o = {}) => { if (!e.mv || !e.mv.lv1) return; const h = e.J.h1, bk = bladeK(e); ctx.save(); if (o.cut) { ctx.beginPath(); ctx.rect(h[0] - 200, o.cut === true ? -5 : o.cut, 400, 500); ctx.clip(); } ctx.translate(h[0], h[1]); ctx.rotate(ang * RAD); if (o.flip) ctx.scale(1, -1);
  fp([[-13, -2.6], [7, -2.6], [7, 2.6], [-13, 2.6]], '#1a1524'); for (let i = 0; i < 4; i++) LK.line([[-11 + i * 4.6, -2.3], [-8 + i * 4.6, 2.3]], 1.3, RED); fp([[-15, -3], [-12.4, -3], [-12.4, 3], [-15, 3]], '#8d97b0');
  fp([[7, -6.4], [10, -6.4], [10, 6.4], [7, 6.4]], '#8d97b0'); fp([[7.4, 1], [9.4, 1], [9.4, 6], [7.4, 6]], '#dfe6f4');
  if (bk > 0.03) { const L = 10 + 61 * bk, m = L - 9 * bk; fp([[10, -2.7], [m, -2.4], [L, 2.7], [10, 2.7]], STEEL); fp([[10, -2.7], [m, -2.4], [L - 5 * bk, 0], [10, -0.4]], '#5d6a8c'); LK.line([[11, 2.5], [L - 1, 2.5]], 1, EDGE); if (bk < 0.97) LK.stroke([[10, 0], [mix(10, L, 0.6), 0.4], [L + 3, 1.5]], u => 3.4 * Math.pow(u, 1.5) * (1 - 0.4 * u), [[1, INK]]); }
  ctx.restore(); dot(h[0], h[1], 4.6, '#12101c'); if (o.two) { const g = e.J.h2; dot(g[0], g[1], 4.6, '#0a0912'); } };
// the way the tip has just come: always hangs on the point of the blade
const tipTrail = (e, ang, sweep, a, w = 6) => { if (a < 0 || a > 5 || !e.mv || !e.mv.lv1) return; const h = e.J.h1, c = e.J.sh, T = pol(h, ang, 66), R = Math.hypot(T[0] - c[0], T[1] - c[1]), q = Math.atan2(T[1] - c[1], T[0] - c[0]) / RAD, f = ss((a - 0.5) / 5); LK.stroke(arc(c[0], c[1], R, R, q - sweep * (1 - f), q, 16), u => w * Math.pow(u, 0.8) * (1 - Math.pow(u, 9)) * (1 - f), [[1, INK, 0.9], [0.8, '#8fa2d8'], [0.34, EDGE]]); };

/* ================= a: BLACK HORSE GATE ================= */
// the horse: angles in degrees, 0 = forward, 90 = up; legs: 0 = straight down, + = forward
const HP = (x, y, sp, nk, hd, f1, f1b, f2, f2b, b1, b1b, b1c, b2, b2b, b2c, sx = 1) => ({ x, y, sp, nk, hd, f1, f1b, f2, f2b, b1, b1b, b1c, b2, b2b, b2c, sx });
const HK = [
  [13, HP(-112, -120, 80, 95, 40, 150, 30, 140, 20, 10, -20, 0, 0, -30, 0)],
  [17, HP(-96, 74, 56, 62, -22, 96, 26, 84, 4, 34, -34, 0, 6, -46, -12)],
  [20, HP(-92, 84, 66, 78, 2, 108, 14, 92, -6, 28, -26, 2, 0, -42, -10)],
  [26, HP(-98, 80, 70, 88, 14, 140, 62, 84, -14, 34, -32, 0, 4, -44, -10)],
  [30, HP(-88, 82, 56, 60, -28, 84, 76, 98, 6, 30, -30, 4, -4, -46, -14)],
  [33, HP(-88, 80, 60, 66, -18, 66, 44, 116, 20, 30, -30, 4, -4, -46, -14)],
  [38, HP(-96, 80, 72, 92, 16, 70, -20, 146, 66, 34, -32, 0, 4, -44, -10)],
  [42, HP(-72, 74, 40, 36, -46, 96, 10, 84, 74, 22, -40, 4, -14, -54, -16)],
  [45, HP(-74, 72, 42, 40, -40, 80, -10, 56, 40, 22, -40, 4, -14, -54, -16)],
  [48, HP(-84, 78, 34, 48, -24, 60, -20, 50, -10, 30, -34, 2, 10, -40, -6, 0.6)], [49, HP(-80, 78, 26, 48, -26, 40, -20, 30, -20, 30, -34, 2, 10, -40, -4, 0.4)],
  [50, HP(-76, 78, 12, 40, -26, 30, -30, 20, -30, 30, -40, 4, 16, -40, -4, -0.55)],
  [53, HP(-70, 74, 4, 34, -34, 20, -34, 32, -10, 48, -52, -14, 40, -58, -20, -1)],
  [55, HP(-66, 92, -24, 26, -40, 34, 14, 20, 2, 10, -90, -80, 0, -96, -86, -1)],
  [56, HP(-60, 106, -34, 26, -36, 40, 20, 26, 8, -92, -112, -104, -78, -100, -94, -1)],
  [59, HP(-58, 116, -42, 24, -34, 46, 26, 32, 12, -128, -134, -130, -112, -124, -118, -1)],
  [64, HP(-66, 96, -24, 34, -30, 36, 4, 24, -4, -84, -120, -90, -66, -110, -80, -1)]];
const dir = (p, a, L) => [p[0] + Math.sin(a * RAD) * L, p[1] - Math.cos(a * RAD) * L];
const pol = (p, a, L) => [p[0] + Math.cos(a * RAD) * L, p[1] + Math.sin(a * RAD) * L];
function hoof(p, a, near) { // pastern, coronet and a cold iron-grey hoof
  LK.at(p[0], p[1], a * RAD, () => { fp([[-4.6, 3], [4.6, 3], [5.4, -9], [-5.4, -9]], near ? MIDL : INK); fp([[-5.6, -7], [6.4, -7], [10.5, -20], [-6.5, -20]], near ? BONE : BONE2); fp([[-5.6, -7], [-1.2, -7], [-1.4, -20], [-6.5, -20]], near ? '#8390b6' : '#555f82'); fp([[-7, -18.6], [11, -18.6], [11.4, -21.6], [-7, -21.6]], '#4d5674'); LK.line([[-5.6, -7.4], [6.2, -7.4]], 1.6, near ? '#f4f9ff' : BONE2); }); }
function hLeg(hip, a, L, W, near) { const p = [hip]; a.forEach((q, i) => p.push(dir(p[i], q, L[i]))); return { t: tube(p, W, 4), end: p[p.length - 1], a: a[a.length - 1], p }; }
const HB = 34;
function horse(X, P, t, sink, near) { // sink 0..1: runs back into the floor as ink
  ctx.save(); ctx.beginPath(); ctx.rect(X - 420, -7, 900, 700); ctx.clip(); ctx.translate(Math.max(X, 176) + P.x - HB, P.y - sink * 250); ctx.scale(P.sx * (1 + sink * 0.14), 1 - sink * 0.1);
  const fx = P.sx < 0 ? -1 : 1, hip = [0, 0], w = pol(hip, P.sp, 82), mid = pol(pol(hip, P.sp, 40), P.sp - 90, 4), ch = pol(w, P.sp - 74, 15), n0 = pol(w, P.sp - 20, 9), n1 = pol(n0, mix(P.sp, P.nk, 0.6), 30), poll = pol(n1, P.nk + 6, 34);
  const wob = (i, k) => Math.sin(t * 0.42 - i * 0.9) * k;
  // tail and mane: ropes of ink, flying behind
  const T = new Path2D(), bk = P.sp + 180; for (let i = 0; i < 5; i++) { const s = pol(hip, bk, 20), a = bk - 34 + i * 11, L = 74 + rnd(i) * 36; add(T, tube([s, pol(s, a - 26, L * 0.35), pol(s, a + wob(i, 7), L * 0.72), pol(s, a + 24 + wob(i + 1, 12), L)], [5, 7, 4.4, 0.2], 4)); }
  form(T, { fx, sx: 2, sy: -3 });
  // far legs
  const F = new Path2D(), bl = hLeg(pol(hip, P.sp - 90, 6), [P.b2, P.b2b, P.b2c], [42, 38, 27], [5, 20, 15, 10, 7, 6, 5.2], 0), fl = hLeg(ch, [P.f2, P.f2b], [42, 32], [5, 13, 8.4, 6.4, 5.2], 0); add(F, bl.t); add(F, fl.t); form(F, { fx, rim: '#6f7cab', lit: MIDL, base: DEEP, r: 1.4 }); hoof(bl.end, bl.a, 0); hoof(fl.end, fl.a, 0);
  const M = new Path2D(), crest = cat([pol(w, P.sp + 90, 14), pol(n1, P.nk + 96, 15), pol(poll, P.nk + 100, 8)], 4); for (let i = 0; i < 9; i++) { const s = crest[i], a = mix(P.nk + 100, 172, 0.55) + (4 - i) * 7, L = 46 + rnd(i + 3) * 58 + (i % 3 === 1 ? 26 : 0); add(M, tube([s, pol(s, a - 30, L * 0.34), pol(s, a - 6 + wob(i, 10), L * 0.68), pol(s, a + 12 + wob(i + 1, 17), L)], [5.4, 5.2, 3, 0.2], 4)); }
  form(M, { fx, sx: 2, sy: -3 });
  // body, neck and head in one piece, then the near legs over it
  const B = new Path2D(); add(B, tube([pol(hip, P.sp + 180, 24), hip, mid, pol(w, P.sp - 90, 7), n1, poll], [11, 26, 24, 28, 17.5, 11], 5));
  const hx = (x, y) => { const c = Math.cos(P.hd * RAD), s = Math.sin(P.hd * RAD); return [poll[0] + x * c - y * s, poll[1] + x * s + y * c]; };
  const headP = [[-8, 6], [2, 9.5], [16, 8.5], [32, 5.5], [44, 4], [50, 0], [50, -6], [45, -9.5], [38, -9], [30, -10], [20, -14], [10, -18], [1, -17], [-8, -9]].map(q => hx(q[0], q[1]));
  add(B, headP, true); add(B, [[-7, 5], [-9, 14], [-3, 24], [3, 15], [3, 7]].map(q => hx(q[0], q[1])), false);
  form(B, { fx, sx: 5, sy: -7, extra: () => { // muscle planes and dry-brush marks
    const m = (pts, ws, c) => fp(tube(pts, ws, 4), c); m([pol(hip, P.sp + 120, 15), pol(hip, P.sp + 20, 12), pol(hip, P.sp - 60, 16)], [0.3, 4.4, 0.3], LIT); m([pol(w, P.sp - 176, 16), pol(w, P.sp - 118, 13), pol(w, P.sp - 84, 28)], [0.3, 4, 0.3], LIT); m([pol(n0, P.nk + 40, 6), pol(n1, P.nk - 20, 4), pol(poll, P.nk + 170, 10)], [0.3, 3.2, 0.3], MIDL);
    for (let i = 0; i < 4; i++) { const s = pol(mid, P.sp + 180, 10 - i * 11); m([pol(s, P.sp + 90, 9 - i), pol(s, P.sp - 100, 3), pol(s, P.sp - 74, 16)], [0.2, 1.5, 0.2], '#3b3660'); } } });
  // head details: ear, brow, eye, nostril, mouth, the red rope of a halter
  fp([[-6, 7], [-5, 13], [-2.5, 19], [0.5, 13], [0, 8]].map(q => hx(...q)), LIT); LK.curve([hx(0, -13), hx(6, -15), hx(12, -10), hx(13, -4)], 1.4, LIT); LK.curve([hx(34, -3), hx(42, -5.5), hx(48, -5.5)], 1.3, '#5d5a86'); fp([[43, 0], [47, 1.6], [47.6, -1.4], [44, -2]].map(q => hx(...q)), '#4a1020');
  fp([[8, 3], [13, 5], [18, 2.4], [13, 0.6]].map(q => hx(...q)), RED); fp([[12, 3.6], [14.4, 3.2], [13.6, 1.6], [12, 1.8]].map(q => hx(...q)), '#ffe3dc'); LK.line([hx(6, 5.4), hx(13, 6.8), hx(19, 4)], 1.5, RIM);
  LK.curve([hx(28, 6.4), hx(29, -2), hx(28, -10.4)], 2.6, RED); LK.curve([hx(-1, 8), hx(1, -4), hx(4, -16)], 2.6, RED); LK.line([hx(29, -3), hx(3, -9)], 2.2, '#a81830'); dot(...hx(28.8, -3), 2.6, '#8d97b0'); { const s = hx(28, -9); LK.stroke([s, [s[0] - 16, s[1] - 14 + wob(2, 3)], [s[0] - 34, s[1] - 18 + wob(4, 6)]], u => 2 * (1 - u) + 0.5, [[1, RED]]); }
  const N = new Path2D(), bn = hLeg(pol(hip, P.sp - 80, 4), [P.b1, P.b1b, P.b1c], [44, 40, 28], [4, 23, 17, 11.5, 7.6, 7, 6], 1), fn = hLeg(pol(ch, P.sp + 180, 7), [P.f1, P.f1b], [44, 34], [4, 15, 9.4, 7, 5.8], 1); add(N, bn.t); add(N, fn.t);
  form(N, { fx, sx: 4, sy: -4, extra: () => { for (const q of [bn, fn]) fp(tube([mix2(q.p[0], q.p[1], 0.3), mix2(q.p[0], q.p[1], 0.62), q.p[1]], [0.3, 2.6, 0.3], 4), '#3b3660'); } }); hoof(bn.end, bn.a, 1); hoof(fn.end, fn.a, 1);
  ctx.restore(); }
const mix2 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
const Xof = e => { const H = e.C.hits; return e.x0 + (e.landed && e.t > H[H.length - 1] ? e.C.foe(H[H.length - 1]).x : clamp(e.ox - e.x0, 80, 262)); };
const outA = e => e.landed ? ss(lin(e.t, 62, 71)) : ss(lin(e.t, 62, 76));
const a = { n: 'Black Horse Gate', j: '墨馬の門', hits: [17, 30, 42, 56], end: 100, reach: 260, go: t => -24 * ss(lin(t, 45, 53)) + 34 * ss(lin(t, 54, 60)),
  K: [
    [3, S(62, -4, 4, [26, 0], [-26, 0], [-34, 92], [10, 84], { tw: -8 })],
    [8, S(70, -14, 10, [22, 0], [-20, 0], [-46, 124], [-34, 106], { tw: -16 })],
    [11, S(44, 34, -22, [30, 0], [-40, 0], [36, 49], [33, 55])],
    [14, S(38, 38, -26, [32, 0], [-42, 0], [38, 42], [35, 48])],
    [17, S(56, 6, 2, [30, 0], [-36, 0], [35, 60], [-26, 84], { tw: 6 })],
    [23, S(52, 14, -4, [30, 0], [-38, 0], [34, 56], [-20, 72], { tw: 10 })],
    [27, S(50, -2, 8, [28, 0], [-38, 0], [30, 58], [-34, 92], { tw: -8 })],
    [30, S(46, 26, -14, [32, 0], [-40, 0], [40, 50], [52, 92], { tw: 34 })],
    [35, S(46, 24, -12, [32, 0], [-40, 0], [40, 50], [46, 84], { tw: 30 })],
    [39, S(52, -4, 8, [30, 0], [-38, 0], [30, 60], [4, 118], { tw: -4 })],
    [42, S(40, 34, -22, [34, 0], [-42, 0], [42, 44], [48, 58], { tw: 26 })],
    [50, S(34, 44, -30, [34, 0], [-40, 0], [40, 38], [36, 44], { tw: 24 })],
    [53, S(32, 46, -32, [34, 0], [-40, 0], [40, 35], [36, 41], { tw: 24 })],
    [56, S(68, -10, 6, [32, 0], [-30, 0], [18, 146], [12, 138], { tw: 8 })],
    [59, S(66, -18, 12, [34, 0], [-30, 0], [-22, 150], [-24, 140], { tw: 0 })],
    [68, S(60, -8, 6, [34, 0], [-32, 0], [-42, 104], [22, 92], { tw: -8 })],
    [82, S(52, 8, 0, [34, 0], [-36, 0], [-42, 66], [26, 84], { tw: 6 })]],
  SW: [[0, 170], [4, 150], [8, 128], [10, -30], [11, -84], [17, -80], [27, -98], [30, -76], [39, -98], [42, -72], [50, -58], [53, -54], [55, 20], [56, 84], [59, 150], [68, 205], [82, 200]],
  foe: t => { const h = (T, H) => t >= T && t < T + 12 ? H * Math.sin((t - T) / 12 * Math.PI) : 0; return { x: t < 30 ? 212 : t < 42 ? mix(212, 222, ss((t - 30) / 5)) : mix(222, 232, ss((t - 42) / 6)), y: h(30, 9) + h(42, 13) + h(17, 5) }; },
  bg(e) { const t = e.t, X = Xof(e), s = e.x0 + 34, out = outA(e), px = Math.max(X, 176) - 110, k = back(lin(t, 12, 17));
    // the line of ink that runs out of the blade
    if (t >= 10 && out < 0.97) { const run = eo(lin(t, 10, 15)), fade = 1 - out, p = []; for (let i = 0; i <= 18; i++) { const u = i / 18 * run; p.push([mix(s, X + 30, u), -6 + Math.sin(u * 13 + t * 0.12) * 3.2 * Math.sin(Math.PI * Math.min(1, u * 1.2))]); } LK.stroke(p, u => (2 + 5 * Math.sin(Math.PI * Math.min(1, u * 0.95 + 0.05))) * fade, [[1, '#8d9ccf', 0.9], [1, DEEP], [0.2, DRED]]); if (t < 17) drops(p[18][0], 0, (t - 10) % 5, 5, t - (t - 10) % 5, 4, 60, 40, 3.4, 7); }
    pool(px + (t > 48 ? 8 : 0), 78, k * (1 - 0.9 * ss(lin(out, 0.5, 1))), t, 3);
    if (t >= 13.5 && out < 1) horse(X, keys(HK, t), t, out);
    drops(px + 10, 0, t - 14, 16, 60, 11, 88, 36, 6.5, 17); drops(px, 0, t - 48, 8, 77, 7, 90, 60, 4.5, 14); if (out > 0) drops(px + 10, 6, (e.landed ? t - 64 : t - 65), 20, 90, 9, 90, 62, 6, 16); },
  fx(e) { const t = e.t, X = Xof(e), y = e.oyy, sw = keys(a.SWk, t).a, g = e.x0 + 36;
    drops(Math.max(X, 176) - 110, -5, t - 15, 8, 160, 8, 90, 50, 5, 14); // (in front: it comes up through the floor)
    dust(X - 110, t - 17, 6, 5); dust(foot(e, 'f1'), t - 11, 5, 8, 0, 0.7); dust(X - 60, t - 56, 6, 9, -1);
    hitAt(e, X - 16, 84 + y, t - 17, 10, 11, 0.9); hitAt(e, X - 14, 100 + y, t - 30, -12, 21, 1); hitAt(e, X - 14, 82 + y, t - 42, -30, 32, 1.1); if (t >= 56) hitAt(e, X - 14, 78 + (t < 57 ? y : 40), t - 56, 58, 43, 1.7);
    if (t >= 2) sword(e, sw, { cut: t >= 10.5 && t < 54.5, two: t < 17 || t > 45 && t < 62, flip: t > 57 });
    if (t >= 10 && t < 55) { const p = [[g - 11, -3], [g - 5, 2.6], [g, 1], [g + 6, 3], [g + 12, -3], [g, -7]]; fp(p, DEEP); LK.line(p.slice(0, 5), 1, '#8d9ccf'); }
    tipTrail(e, sw, 120, t - 55, 8); drops(g, 0, t - 55, 9, 130, 9, 70, 40, 4.5, 14); } };
a.SWk = a.SW.map(([t, v]) => [t, { a: v }]);

/* ================= b: ROOSTER SPUR STROKES ================= */
// one toe of a rooster's print, pulled with a loaded brush: a hooked, tapering stroke with a claw at the end
const toe = (Q, C, x, y, a, L, w, bend, k, thin) => { const g = eo(k), p = [[x, y], pol([x, y], a, L * 0.34 * g), pol([x, y], a + bend * 0.45, L * 0.7 * g), pol([x, y], a + bend, L * g)], W = [w * 0.5, w, w * 0.8, w * 0.34].map(v => v * thin); add(Q, tube(p, W, 5)); if (k > 0.55) { const e = p[3], q = Math.atan2(p[3][1] - p[2][1], p[3][0] - p[2][0]) / RAD, c = (k - 0.55) / 0.45 * thin; C.push(tube([pol(e, q + 180, 3), pol(e, q + bend * 0.2, 12 * c), pol(e, q + bend * 0.9, 25 * c)], [w * 0.4 * thin, w * 0.3 * thin, 0.2], 4)); } };
const PRINT = [ // [x from the press point, lean, scale, frame]
  [98, 62, 0.94, 16], [170, 76, 1.04, 26], [246, 90, 1.12, 36]];
// one cut leaves three talon strokes side by side; they stand in the air, wet, until he calls them
const print = (x, lean, sc, a, t, die, seed) => { if (a < -1) return; const Q = new Path2D(), C = [], thin = 1 - die * 0.8, sway = Math.sin(t * 0.2 + seed) * 0.8; ctx.save(); ctx.translate(x, 0); ctx.scale(sc, sc);
  const R = [[-24, 20, 146], [2, 8, 176], [29, 24, 150]], B = R.map(([bx, by], i) => [bx, by]); R.forEach(([bx, by, L], i) => toe(Q, C, bx, by, lean - 9 + sway, L, i === 1 ? 10.5 : 8.6, 17, lin(a, -1.2 + i * 0.2, 0.4 + i * 0.3), thin));
  form(Q, { r: 1.6, sx: 3.4, sy: -2.6, extra: () => R.forEach(([bx, by, L], i) => { const g = eo(lin(a, -1.2 + i * 0.2, 0.4 + i * 0.3)), q = [bx, by]; LK.curve([pol(q, lean - 6, 26), pol(q, lean - 3, L * 0.55 * g), pol(q, lean + 6, L * 0.92 * g)], 1.6, DRED); LK.curve([pol([bx + 4, by], lean - 7, 44), pol([bx + 4, by], lean - 3, L * 0.5 * g), pol([bx + 4, by], lean + 3, L * 0.78 * g)], 0.9, '#5a5586'); }) });
  for (const [f, col] of [[c => c, BONE2], [c => c.slice(0, Math.floor(c.length / 2) + 1), BONE]]) { const P = new Path2D(); for (const c of C) add(P, f(c)); ctx.fillStyle = col; ctx.fill(P); }
  if (a > 3 && die < 0.3) { const D = new Path2D(); R.forEach(([bx, by], i) => { const u = (a * 0.04 + rnd(seed + i)) % 1; tear(D, bx + 3, by + 4 - u * u * by, 0, -2 - 4 * u, 2.6); }); ctx.fillStyle = INK; ctx.fill(D); }
  ctx.restore(); };
const feather = (x, y, r, L, col = INK) => LK.at(x, y, r * RAD, () => { const w = L * 0.17; fp([[-L * 0.5, 0], [-L * 0.26, w * 0.8], [L * 0.2, w], [L * 0.5, 0.4], [L * 0.24, -w * 0.8], [L * 0.02, -w], [-L * 0.02, -w * 0.45], [-L * 0.12, -w * 0.95], [-L * 0.32, -w * 0.6]], col); fp([[-L * 0.3, w * 0.75], [L * 0.2, w], [L * 0.5, 0.4], [L * 0.1, w * 0.45]], LIT); LK.line([[-L * 0.66, -0.5], [L * 0.46, 0.3]], 1.1, RIM); });
// the leg: shank up out of the floor, foot on top. y = height of the ankle, op = toes open 0..1, tilt = lean of the shank
function roosterLeg(x, y, tilt, op, t, front) {
  const an = [x + Math.sin(tilt * RAD) * y, y], bs = [x - 40, -20], kn = [mix(bs[0], an[0], 0.5) - 9, mix(bs[1], an[1], 0.5)], up = 90 - tilt * 1.4;
  const claw = (p, a, b, L, w) => { const c = tube([p, pol(p, a + b * 0.4, L * 0.5), pol(p, a + b, L)], [w, w * 0.75, 0.3], 5); ctx.save(); ctx.translate(-1.2, 1.2); fp(c, EDGE); ctx.restore(); fp(c, BONE2); const h = c.length / 2; fp(c.slice(0, h).concat(tube([p, pol(p, a + b * 0.4, L * 0.5), pol(p, a + b, L)], [0.1, 0.1, 0.1], 5).slice(0, h).reverse()), BONE); };
  const toes = [[up + 30, 26, 92, 13], [up - 14, -14, 104, 14], [up + 104, 40, 48, 11], [up - 58, 30, 96, 13]]; // (three toes forward, a short one behind)
  const one = ([a, b, L, w]) => { const A = a + (up - a) * (1 - op) * 0.75, B = b * (1 - op * 0.45), p1 = pol(an, A, L * 0.36), p2 = pol(p1, A + B * 0.5, L * 0.34), p3 = pol(p2, A + B, L * 0.3), Q = new Path2D(); add(Q, tube([an, p1, p2, p3], [w, w * 0.92, w * 0.72, w * 0.5], 6)); claw(pol(p3, A + B + 180, 4), A + B, B * 0.8 + (b < 0 ? -16 : 16), 30, w * 0.46);
    form(Q, { r: 1.6, sx: 3, sy: -4, extra: () => { ctx.beginPath(); for (let i = 1; i < 8; i++) { const c = i < 3 ? mix2(an, p1, i / 3) : i < 6 ? mix2(p1, p2, (i - 3) / 3) : mix2(p2, p3, (i - 5.6) / 3), q = A + B * i / 8; [pol(c, q + 90, 12), pol(c, q - 14, 3), pol(c, q - 90, 12)].forEach((v, j) => j ? ctx.lineTo(v[0], v[1]) : ctx.moveTo(v[0], v[1])); } ctx.lineWidth = 1.3; ctx.strokeStyle = '#4a4672'; ctx.stroke(); } }); };
  ctx.save(); ctx.beginPath(); ctx.rect(x - 300, -7, 600, 700); ctx.clip();
  if (!front) { one(toes[0]); one(toes[1]);
    const Q = new Path2D(), W = [21, 17, 14, 15, 17]; add(Q, tube([bs, mix2(bs, kn, 0.6), kn, mix2(kn, an, 0.6), pol(an, up, 6)], W, 6));
    form(Q, { r: 1.8, sx: 5, sy: -3, extra: () => { const n = 13; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, c = u < 0.5 ? mix2(bs, kn, u * 2) : mix2(kn, an, u * 2 - 1); fp([[c[0] - 4, c[1] + 8], [c[0] + 15, c[1] + 11], [c[0] + 17, c[1] + 1], [c[0] + 4, c[1] - 6]], i % 2 ? '#2b2748' : '#35305a'); LK.line([[c[0] - 5, c[1] + 6], [c[0] + 5, c[1] - 6], [c[0] + 19, c[1] - 1]], 1.4, DEEP); LK.line([[c[0] - 18, c[1] + 3], [c[0] - 9, c[1] - 3]], 1, '#4a4672'); } } });
    for (let i = 0; i < 5; i++) { const s = (i / 4 - 0.5) * 50; feather(x - 36 + s, 4 + rnd(i) * 8, 90 - s * 1.3 + Math.sin(t * 0.5 + i) * 6, 46, i % 2 ? INK : MIDL); } // (a ruff where it breaks the floor)
    fp(tube([pol(an, up + 100, 12), pol(an, up + 172, 13), pol(an, up - 110, 12)], [2, 3, 2], 4), RED); }
  else { one(toes[2]); one(toes[3]); const s = mix2(kn, an, 0.46); const Q = new Path2D(); add(Q, tube([[s[0] - 2, s[1] - 5], [s[0] + 13, s[1] - 3], [s[0] + 20, s[1]]], [13, 10, 7], 4)); form(Q, { r: 1.4 }); claw([s[0] + 17, s[1] - 1], -2, 74, 58, 8); LK.line([[s[0] + 14, s[1] - 9], [s[0] + 16, s[1] + 7]], 3, RED); }
  ctx.restore(); }
const goB = t => 20 * ss(lin(t, 9, 16)) + 50 * mix(lin(t, 21, 26), ss(lin(t, 21, 26)), 0.5) + 54 * mix(lin(t, 30, 36), ss(lin(t, 30, 36)), 0.5) + 26 * ss(lin(t, 45, 53));
const legY = t => t < 52 ? mix(-60, 88, ei(lin(t, 47.5, 52))) : t < 57 ? mix(88, 176, eo(lin(t, 52, 57))) : 176;
const legH = (e, t) => t >= 52 && t < 59 && e.landed ? Math.min(legY(t), Math.max(88, e.oyy + 44)) : legY(t);
const outB = e => e.landed ? ss(lin(e.t, 60, 69)) : ss(lin(e.t, 60, 72));
const b = { n: 'Rooster Spur Strokes', j: '酉蹴爪', hits: [16, 26, 36, 52], end: 96, reach: 240, go: goB,
  K: [
    [5, S(64, -10, 6, [22, 26], [-6, 0], [-44, 78], [34, 104], { tw: -10 })],
    [10, S(68, -14, 10, [16, 44], [-4, 0], [-48, 74], [40, 112], { tw: -14 })],
    [13, S(56, 12, -4, [44, 12], [-22, 0], [-38, 52], [26, 78], { tw: 0 })],
    [16, S(48, 16, -8, [44, 0], [-42, 0], [48, 128], [-28, 74], { tw: 34 })],
    [18, S(50, 8, -2, [42, 0], [-42, 0], [38, 146], [-32, 70], { tw: 34 })],
    [22, S(46, 26, -14, [8, 0], [30, 14], [-30, 76], [30, 62], { tw: -36 })],
    [26, S(56, 6, 0, [-32, 0], [38, 0], [40, 136], [-34, 92], { tw: 36 })],
    [28, S(58, -2, 4, [-32, 0], [36, 0], [22, 152], [-36, 86], { tw: 30 })],
    [32, S(38, 32, -20, [28, 8], [-28, 0], [-20, 34], [36, 54], { tw: -36 })],
    [36, S(70, -8, 4, [30, 40], [-8, 0], [30, 160], [-32, 98], { tw: 30 })],
    [39, S(68, -12, 8, [28, 36], [-8, 0], [16, 160], [-34, 92], { tw: 24 })],
    [45, S(36, 38, -24, [30, 0], [-40, 0], [-28, 42], [38, 46], { tw: -30 })],
    [49, S(31, 42, -26, [30, 0], [-40, 0], [-36, 30], [32, 36], { tw: -34 })]],
  SW: [[0, 200], [5, 168], [10, 158], [13, 190], [16, 414], [18, 440], [22, 206], [26, 420], [28, 452], [32, 214], [36, 432], [39, 456], [45, 196], [49, 178], [52, 426], [54, 452], [57, 390], [66, 330], [96, 320]],
  foe: t => ({ x: t < 26 ? mix(120, 172, eo((t - 16) / 5)) : t < 36 ? mix(172, 220, eo((t - 26) / 7)) : mix(220, 256, eo((t - 36) / 7)), y: (t < 26 ? 10 * Math.sin(lin(t, 16, 26) * Math.PI) : t < 36 ? 16 * Math.sin(lin(t, 26, 36) * Math.PI) : 24 * Math.sin(lin(t, 36, 48) * Math.PI)) }),
  bg(e) { const t = e.t, z = e.x0, out = outB(e), lx = (e.landed || t < 36 ? z + 246 : Xof(e) - 4), die = ss(lin(t, 42.4, 48.6));
    pool(lx - 6, 66, ss(lin(t, 41, 50)) * (1 - 0.9 * lin(out, 0.6, 1)), t, 20);
    PRINT.forEach(([x, l, s, T], i) => { pool(z + x, 34, lin(t, T + 1, T + 10) * (1 - die), t, i * 9); if (die < 0.9) print(z + x, l, s, t - T, t, die, i * 11); });
    // the three strokes tear into feathers, and the feathers are drawn down under them
    if (t > 42 && t < 53) for (let i = 0; i < 12; i++) { const q = PRINT[i % 3], d = rnd(i) * 3, u = lin(t, 42.5 + d, 49.5 + d), h = 24 + 140 * rnd(i + 7), sx = z + q[0] + (rnd(i + 3) - 0.5) * 70; if (u <= 0 || u >= 1) continue; const v = ei(u), sw = Math.sin(Math.PI * u); feather(mix(sx, lx, v) + sw * (rnd(i + 5) - 0.5) * 70, mix(h, 14, v) + sw * 34, rnd(i) * 360 + t * 16, (36 + 20 * rnd(i + 2)) * (1 - 0.7 * v), i % 4 ? INK : MIDL); }
    if (t > 47.5 && out < 1) roosterLeg(lx - 34, legH(e, t) * (1 - out) - out * 90, 12, ss(lin(t, 50, 55)), t, false);
    if (!e.landed && t > 47.5 && out < 1) roosterLeg(lx - 34, legH(e, t) * (1 - out) - out * 90, 12, ss(lin(t, 50, 55)), t, true);
    drops(lx, 0, t - 49, 16, 300, 10, 90, 40, 6, 14); },
  fx(e) { const t = e.t, z = e.x0, y = e.oyy, out = outB(e), X = e.ox, lx = (e.landed || t < 36 ? z + 246 : Xof(e) - 4);
    const sw = keys(b.SWk, t).a; tipTrail(e, sw, 105, t - 16, 6); tipTrail(e, sw, 115, t - 26, 6); tipTrail(e, sw, 120, t - 36, 7); tipTrail(e, sw, 130, t - 52, 8);
    if (t >= 2) sword(e, keys(b.SWk, t).a, { flip: true, cut: true });
    if (e.landed && t > 47.5 && out < 1) roosterLeg(lx - 34, legH(e, t) * (1 - out) - out * 90, 12, ss(lin(t, 50, 55)), t, true);
    dust(foot(e, 'f1'), t - 15, 6, 12, -1, 0.8); dust(foot(e, 'f2'), t - 26, 6, 13, -1, 0.8); dust(0, t - 51, 9, 14, 0, 1);
    hitAt(e, X - 14, 84 + y, t - 16, 40, 61, 0.9); hitAt(e, X - 14, 88 + y, t - 26, 55, 72, 1); hitAt(e, X - 14, 92 + y, t - 36, 70, 83, 1.15); if (t >= 52) hitAt(e, X - 6, 62 + (t < 53 ? y : 34), t - 52, 84, 94, 1.05);
    if (t > 52) for (let i = 0; i < 6; i++) { const q = t - 52, an = (20 + 140 * rnd(i + 60)) * RAD, v = 7 + 6 * rnd(i + 61), f = 1 - ss(lin(q, 14, 26)); if (f > 0.2) feather(lx + Math.cos(an) * v * 9 * (1 - Math.exp(-q / 9)), 60 + Math.sin(an) * v * 11 * (1 - Math.exp(-q / 9)) - q * q * 0.05, i * 50 + q * 9, 24 * f + 4, i % 3 ? INK : DRED); } } };
{ const J = [[51, 74, 14, -6, [28, 14], [-30, 0], [44, 104], [-30, 78]], [52, 96, -4, 2, [28, 58], [-18, 26], [28, 172], [-34, 116]], [54, 101, -10, 6, [28, 62], [-20, 34], [14, 180], [-38, 116]]]; // (the only time he leaves the floor)
  for (const q of J) b.K.push([q[0], S(q[1], q[2], q[3], q[4], q[5], q[6], q[7], { tw: 28, hu: 1 })]);
  b.K.push([57, S(44, 16, -8, [32, 0], [-34, 0], [40, 92], [-34, 50], { tw: 24 })], [66, S(50, 8, -2, [34, 0], [-36, 0], [44, 60], [-30, 66], { tw: 14 })], [84, S(54, 12, -4, [34, 0], [-36, 0], [38, 74], [0, 78], { tw: 20 })]);
  // his height before the jump: the first keys get theirs too, so nothing dips
  b.K.forEach(q => { if (q[1].hu == null) q[1].hu = hipFor(q[1]); }); }
b.SWk = b.SW.map(([t, v]) => [t, { a: v }]);

/* ================= c: SERPENT WELL ================= */
// a viper's head: nose at +L, jaw open by op degrees
function viper(p, ang, L, op, fl, big, near = 1) { ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(ang * RAD); ctx.scale(L / 50, L / 50 * fl); const fx = fl * (Math.cos(ang * RAD) < -0.2 ? -1 : 1), k = 50 / L;
  ctx.save(); ctx.rotate(-op * 0.62 * RAD); { const Q = new Path2D(); add(Q, [[-6, -2], [6, -13], [20, -12.5], [36, -8], [46, -3.4], [44, 0], [20, -1], [0, 2]], true); if (op > 6) fp([[2, 0], [20, -2], [43, -1], [40, -5], [16, -6]], '#5c1020'); form(Q, { r: 1.5 * k, sx: 3, sy: 4, lit: '#8b93b8', base: '#5c628a', rim: RIM }); for (let i = 0; i < 5; i++) LK.line([[10 + i * 7, -13], [12 + i * 7, -4]], 1.1, '#343253'); } ctx.restore();
  if (op > 6) { fp([[0, 0], [22, 2], [45, 2], [24, -3 - op * 0.1], [6, -5]], DRED); for (const [x, h] of [[40, 11], [35, 8]]) fp([[x - 2.4, 2], [x + 2.4, 2], [x - 2.5, 2 - h * Math.min(1, op / 26)]], EDGE); LK.curve([[18, -4 - op * 0.1], [38, -6 - op * 0.12], [50, -3 - op * 0.1], [57, -7 - op * 0.05]], 1.5, RED); }
  const Q = new Path2D(); add(Q, [[-14, -4], [-12, 8], [-2, 15], [8, 16.5], [18, 13.5], [30, 11.5], [42, 8.5], [50, 3], [49, -1.6], [38, -1], [22, -2.4], [8, -8], [-4, -9]], true);
  form(Q, { r: 1.6 * k, sx: 4, sy: -4, extra: () => { for (const [x, y, w] of [[-4, 9, 6], [6, 11, 6], [0, 2, 5.5], [10, 4, 5], [-7, -1, 5], [31, 8, 4]]) fp([[x - w, y], [x, y + w * 0.6], [x + w, y], [x, y - w * 0.6]], '#3a3560'); LK.curve([[4, -5], [22, 0.4], [38, 1.2], [47, 0.4]], 1.3, '#6b7098'); } });
  fp([[14, 12.6], [22, 13.4], [30, 9.6], [22, 9.4]], big ? '#4d4878' : LIT); fp([[16, 9.6], [22, 10.4], [28, 7.6], [22, 4.6]], RED); fp([[21.4, 9.8], [23, 7.4], [21.8, 5], [20.4, 7.4]], '#14040a'); fp([[17.6, 9.4], [20, 9.7], [19, 8.2]], '#ffd9d0'); LK.line([[13.4, 10.6], [22, 11.6], [30, 8.2]], 1.6, RIM); fp([[42, 6], [45.6, 5], [43.6, 3.6]], DEEP);
  ctx.restore(); }
// the body: a rope of ink with a pale belly and a chain of marks down the back; side = where the belly is
const rope = (pts, w0, w1, side, t, o = {}) => { const Q = new Path2D(), n = pts.length, W = pts.map((_, i) => mix(w0, w1, i / (n - 1))); add(Q, tube(pts, W, 4)); const c = cat(pts, 4), nm = i => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; };
  form(Q, { r: 1.7, sx: 4, sy: -3, rim: o.rim, extra: () => { const b = tube(pts, W, 4, side > 0 ? 0.42 : -1, side > 0 ? 1 : -0.42); fp(b, '#5c628a'); ctx.beginPath(); for (let i = 1; i < c.length - 1; i++) { const N = nm(i), w = mix(w0, w1, i / c.length); ctx.moveTo(c[i][0] + N[0] * w * side * 0.4, c[i][1] + N[1] * w * side * 0.4); ctx.lineTo(c[i][0] + N[0] * w * side * 1.05, c[i][1] + N[1] * w * side * 1.05); } ctx.strokeStyle = '#2a2748'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); for (let i = 2; i < c.length - 1; i += 2) { const N = nm(i), w = mix(w0, w1, i / c.length), m = [c[i][0] - N[0] * w * side * 0.3, c[i][1] - N[1] * w * side * 0.3], T = [N[1], -N[0]], q = w * 0.42, l = w * 0.46; ctx.moveTo(m[0] + T[0] * l, m[1] + T[1] * l); ctx.lineTo(m[0] + N[0] * q, m[1] + N[1] * q); ctx.lineTo(m[0] - T[0] * l, m[1] - T[1] * l); ctx.lineTo(m[0] - N[0] * q, m[1] - N[1] * q); ctx.closePath(); } ctx.fillStyle = '#3a3560'; ctx.fill(); } }); };
const SN = [ // [base, bulge, head point from the foe, neck point from the head, head angle, side of the belly, frame, in front?]
  { b: -74, m: [-104, 62], h: [-54, 66], n: [-30, 6], a: 14, d: 1, T: 17, f: 1 }, { b: 78, m: [112, 74], h: [56, 88], n: [30, 12], a: 172, d: -1, T: 29, f: 1 }, { b: 10, m: [46, 112], h: [-46, 118], n: [-8, 34], a: -38, d: 1, T: 41, f: 0 }];
const snakeAt = (q, X, y, t, B) => { // points of one neck: comes out, bites, holds on, then winds into the braid (B = 0..1)
  const u = t - q.T, k = u < 0 ? Math.pow(lin(u, -4.5, 0), 0.7) : 1, over = u >= 0 ? Math.sin(u * 0.9) * 6 * Math.exp(-u / 5) : 0, br = Math.sin(t * 0.3 + q.b) * 2.4, back2 = (1 - k), H = [X + q.h[0] - q.d * (over + back2 * 34), (q.h[1] + y) * k - 40 * back2 + br * 0.5], N = [H[0] + q.n[0], H[1] + q.n[1] * k - 8 * back2], M = [X + mix(q.b, q.m[0], k) + br, q.m[1] * k - 30 * back2], b0 = [X + q.b, -26];
  return cat([b0, mix2(b0, M, 0.5).map((v, i) => i ? v : v + q.d * -4), M, N, H], 2); };
const braidAt = (j, X, H, t, n, amp) => { const r = []; for (let i = 0; i < n; i++) { const h = mix(-30, H, i / (n - 1)); r.push([X + Math.sin(h / 25 + j * 2.094 + t * 0.32) * amp * (1 - 0.35 * i / n), h]); } return r; };
const outC = e => e.landed ? ss(lin(e.t, 65, 75)) : ss(lin(e.t, 68, 84));
const colH = (e, t) => { const q = t < 51 ? 150 : t < 57 ? mix(150, -112, ss(lin(t, 51, 56.6))) : t < 58 ? -60 : null; if (q != null) return q; const f = mix(-14, 172, eo(lin(t, 58, 65))); return e.landed && t < 65 ? Math.min(f, Math.max(-14, e.oyy + 6)) : f; };
const c = { n: 'Serpent Well', j: '蛇井戸', hits: [17, 29, 41, 58], end: 104, reach: 250,
  K: [
    [4, S(60, 8, -2, [22, 0], [-26, 0], [-24, 70], [30, 86], { tw: -10 })],
    [8, S(70, -16, 10, [30, 34], [-14, 0], [-48, 110], [30, 112], { tw: -26 })],
    [10, S(40, 36, -24, [36, 0], [-38, 6], [40, 40], [26, 60], { tw: 26 })],
    [13, S(30, 40, -28, [36, 0], [-46, 6], [40, 34], [18, 18], { tw: 26 })],
    [17, S(34, 20, -10, [36, 0], [-44, 6], [38, 40], [50, 84], { tw: -4 })],
    [24, S(32, 28, -16, [36, 0], [-46, 6], [40, 36], [42, 28], { tw: 4 })],
    [29, S(37, 8, 0, [36, 0], [-42, 6], [36, 44], [38, 104], { tw: -24 })],
    [36, S(31, 32, -20, [36, 0], [-46, 6], [40, 35], [30, 18], { tw: 10 })],
    [41, S(42, -4, 8, [36, 0], [-40, 6], [32, 50], [-2, 134], { tw: -38 })],
    [48, S(34, 30, -18, [36, 0], [-44, 6], [40, 38], [36, 45], { tw: 20 })],
    [56, S(28, 46, -34, [36, 0], [-48, 6], [38, 29], [34, 36], { tw: 34 })],
    [58, S(60, -4, 4, [34, 0], [-34, 0], [40, 98], [-40, 92], { tw: 10 })],
    [61, S(68, -16, 12, [32, 0], [-28, 0], [30, 140], [-50, 84], { tw: -14 })],
    [70, S(62, -8, 6, [32, 0], [-30, 0], [40, 98], [-36, 66], { tw: -16 })],
    [86, S(48, 14, -4, [34, 0], [-36, 0], [38, 60], [-34, 52], { tw: 10 })]],
  SW: [[0, 185], [4, 176], [8, 140], [10, -40], [11, -88], [17, -82], [24, -92], [29, -80], [36, -94], [41, -74], [48, -88], [56, -92], [57.4, -30], [58, 34], [61, 78], [70, 20], [80, -46], [104, -50]],
  foe: t => { const z = lin(t, 45, 50) * (1 - lin(t, 54, 57)); return { x: 178 + (t < 45 ? 5 * Math.sin(lin(t, 29, 36) * Math.PI) * -1 : 0), y: (t < 29 ? 8 * ss(lin(t, 17, 22)) : t < 41 ? mix(8, 18, ss(lin(t, 29, 34))) : mix(18, 34, ss(lin(t, 41, 46)))) * (1 - ss(lin(t, 49, 55))) + z * 2 }; },
  draw(e, front) { const t = e.t, X = Xof(e), y = e.landed && t < 58 ? e.oyy : 0, B = ss(lin(t, 44.5, 50)), out = outC(e), H = colH(e, t) * (1 - out) - 165 * out;
    if (B < 1) { SN.forEach((q, j) => { if (t < q.T - 4.5 || !!q.f !== front && B <= 0 || B > 0 && front) return; const p = snakeAt(q, X, y, t, 0), z = braidAt(j, X - 44, 150, t, p.length, 17), P2 = p.map((v, i) => mix2(v, z[i], B)), m = P2.length - 1, u = t - q.T, an = mix(q.a, 90 + (q.a > 90 ? 180 * 0 : 0), B) + (u < 0 ? -q.d * 12 : 0); rope(P2, 17, 12.5, q.d > 0 ? -1 : 1, t); viper(pol(P2[m], an, -2), an, 46, u < 0 ? 46 : u < 2 ? 30 : mix(16, 4, B), q.d, false); }); return; }
    if (front || out >= 1) return; const n = Math.max(5, Math.round((H + 30) / 16)); const fus = ss(lin(t, 51, 56));
    if (H > -24) for (let j = 0; j < 3; j++) rope(braidAt(j, X - 44, H, t, n, mix(17, 21, fus)).map(v => [v[0] + 14 * lin(v[1], 0, 170) * (t >= 57), v[1]]), 19, 17, j % 2 ? 1 : -1, t, { rim: j ? RIM : '#7f8bb8' });
    if (t < 56) SN.forEach((q, j) => { const p = braidAt(j, X - 44, H, t, 5, 17)[4]; if (p[1] > -30) viper(p, 90 - q.d * 14, 46 * (1 - 0.3 * fus), 6, q.d, false); });
    else { if (H > -112) { const w = Math.sin(t * 0.5) * 2; ctx.save(); viper([X - 46 + 14 * lin(H, 0, 170), H + 4], 66 + w, 128, 0, 1, true); ctx.restore(); } } },
  bg(e) { const t = e.t, X = Xof(e), s = e.x0 + 40, out = outC(e), k = eo(lin(t, 10, 17)); pool(mix(s, X - 8, k), 142, k * (1 - 0.94 * ss(lin(out, 0.8, 1))), t, 40);
    if (t < 58 && t > 10) for (const q of SN) { const u = (t - q.T + 9) / 9; if (u > 0 && u < 1) { ctx.beginPath(); ctx.ellipse(X + q.b, -7, 8 + u * 22, 2 + u * 4, 0, 0, T2); ctx.strokeStyle = '#6f7cab'; ctx.lineWidth = 1.4 * (1 - u) + 0.4; ctx.stroke(); } }
    ctx.save(); ctx.beginPath(); ctx.rect(X - 400, -8, 800, 800); ctx.clip(); c.draw(e, false); ctx.restore();
    for (const q of SN) drops(X + q.b, 0, t - q.T + 3, 8, 400 + q.b, 8, 90, 34, 5, 13); drops(X, 0, t - 51, 9, 470, 6, 90, 60, 4.4, 12); if (t > 54.5 && t < 58) { const h = 15 * ss(lin(t, 54.5, 57)), Q = new Path2D(); add(Q, [[X - 104, -9], [X - 74, h * 0.5 - 6], [X - 44, h], [X - 16, h * 0.6 - 5], [X + 14, -9], [X - 44, -14]], true); form(Q, { r: 1.4 }); }; },
  fx(e) { const t = e.t, X = Xof(e), y = e.oyy, g = e.x0 + 41;
    ctx.save(); ctx.beginPath(); ctx.rect(X - 400, -8, 800, 800); ctx.clip(); c.draw(e, true); ctx.restore();
    if (t >= 57) { drops(X - 44, 0, t - 57, 16, 500, 9, 90, 48, 5, 13, '#e4eafc'); drops(X - 44, 0, t - 57, 10, 520, 9, 90, 58, 6, 15); }
    hitAt(e, X - 12, 68 + y, t - 17, 170, 111, 0.85); hitAt(e, X + 12, 90 + y, t - 29, 10, 122, 0.9); hitAt(e, X - 8, 98 + y, t - 41, 140, 133, 1); if (t >= 58) hitAt(e, X, 46 + (t < 59 ? y : 30), t - 58, 70, 144, 1.25);
    tipTrail(e, keys(c.SWk, t).a, 90, t - 58, 7);
    if (t >= 2) sword(e, keys(c.SWk, t).a, { cut: t >= 10.5 && t < 57, two: t > 46 && t < 57.5, flip: t < 10 || t > 57 });
    if (t >= 10 && t < 57) { const p = [[g - 11, -3], [g - 5, 2.6], [g, 1], [g + 6, 3], [g + 12, -3], [g, -7]]; fp(p, DEEP); LK.line(p.slice(0, 5), 1, '#8d9ccf'); }
    drops(g, 0, t - 10, 7, 560, 5, 80, 50, 3.6, 10); dust(foot(e, 'f1'), t - 10, 5, 58, 0, 0.7); dust(foot(e, 'f2'), t - 57, 5, 59, -1, 0.8); } };
c.SWk = c.SW.map(([t, v]) => [t, { a: v }]);

LV1.ninja = { a, b, c };
})();
