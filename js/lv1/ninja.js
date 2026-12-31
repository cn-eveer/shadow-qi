'use strict';
/* KURO, Lv1 attack, a = Black Horse Gate: living black ink with a cold rim and a little red.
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

LK.ink = { S, cat, tube, dot, add, fp, form, tear, drops, pool, impact, dust, INK, DEEP, LIT, MIDL, RIM, RED, DRED, BONE, BONE2, STEEL, EDGE }; // (the same ink for his specials)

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


LV1.ninja = { a };
})();
