'use strict';
/* Tanaka possessed by the devil: his Lv1 attacks on the floor (LV1.salary.devil) and in the air (LV1.salary.devilAir, air: true); contract: js/lv1/kit.js, used by js/tanaka-forms.js.
   TDV = the hand all six supers of this form are drawn with (js/looks/salary-devil.js uses it too): black iron with an ember edge, chain, charred paper, red wax; every blow leaves three claw cuts. Drawing only.
   Movement: hooked and still, then ONE whip of the spine. */
const TDV = (() => {
const { mix, clamp, eo, ei, ss, rnd, RAD } = LK, TAU = Math.PI * 2, cl = k => clamp(k, 0, 1), ramp = (t, a, b) => cl((t - a) / (b - a)), sin = a => Math.sin(a * RAD), cos = a => Math.cos(a * RAD);
const C = { iron: '#1c1218', side: '#0f090d', lit: '#4b2c33', edge: '#c23a22', hot: '#ff7a2a', pale: '#ffd9a0', red: '#c4161c', dark: '#6d0a12', wax: '#c8141b', waxD: '#7a0a12', waxL: '#ff7058', page: '#d9c4a6', pageD: '#a08268', char: '#2a1210' };
const fade = LK.alpha, F = (p, c) => { LK.path(p, true); ctx.fillStyle = c; ctx.fill(); }, L = LK.line, S = LK.stroke;
const smooth = (p, close) => { const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; ctx.beginPath(); const s = m(p[n - 1], p[0]); ctx.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(p[i], p[(i + 1) % n]); ctx.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]); } if (close) ctx.closePath(); };
const soft = (p, c, ol, w) => { smooth(p, true); if (ol) { ctx.strokeStyle = ol; ctx.lineWidth = w || 2.4; ctx.stroke(); } ctx.fillStyle = c; ctx.fill(); };
const put = (x, y, a, fn, k = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a * RAD); if (k !== 1) ctx.scale(k, k); fn(); ctx.restore(); };
/* a plate of iron: a hot rim round it (so that it reads on a dark stage), the dark body, one lit facet */
const plate = (p, lit, w = 2.6) => { LK.path(p, true); ctx.lineJoin = 'round'; ctx.strokeStyle = C.edge; ctx.lineWidth = w; ctx.stroke(); ctx.fillStyle = C.iron; ctx.fill(); if (lit) F(lit, C.lit); };
/* the mark of the claw: three cuts, a = pictures since the blow (-1 = none) */
const cuts = (a, x, y, R, ang = -35, o = {}) => { const N = o.life || 9; if (a < 0 || a > N) return; const g = eo((a + 1.4) / 3.2), f = ramp(a, 2.5, N), n = o.n || 3; put(x, y, ang, () => { for (let i = 0; i < n; i++) { const d = i - (n - 1) / 2, l = R * (1 - Math.abs(d) * .22), y0 = d * R * .36, P = [], M = R > 60 ? 18 : 8; for (let j = 0; j <= M; j++) { const u = j / M, q = mix(-1 + 1.7 * f, -1 + 2 * g, u); P.push([q * l, y0 + (1 - q * q) * R * .16 - d * q * R * .05]); } const w = R * .1 * (1 - f); S(P, u => w * Math.sin(Math.min(1, u * 1.05) * Math.PI) * 1.2, [[1.8, C.dark], [1.15, C.hot], [.5, '#fff0d2']]); } }); };
/* burning bits: stretched along their way, they rise */
const bits = (a, x, y, n, seed, o = {}) => { const N = o.life || 18; if (a < 0 || a > N) return; const K = o.cols || [C.hot, C.pale, C.red]; for (let c = 0; c < K.length; c++) { ctx.fillStyle = K[c]; ctx.beginPath(); for (let i = c; i < n; i += K.length) { const an = ((o.dir == null ? 60 : o.dir) + (rnd(seed + i) - .5) * (o.spr || 160)) * RAD, v = (o.v || 8) * (.4 + rnd(seed + i + 17) * .9), g = o.g == null ? .3 : o.g, vx = Math.cos(an) * v, vy = Math.sin(an) * v - g * a, X = x + Math.cos(an) * v * a, Y = y + Math.sin(an) * v * a - g * a * a / 2; if (Y < 1) continue; const z = (o.s || 2.6) * (.6 + rnd(seed + i + 5) * .8) * (1 - .8 * a / N), s = Math.hypot(vx, vy) || 1, ux = vx / s, uy = vy / s, l = z * (o.long || 2.6); ctx.moveTo(X - ux * l, Y - uy * l); ctx.lineTo(X - uy * z * .6, Y + ux * z * .6); ctx.lineTo(X + ux * l, Y + uy * l); ctx.lineTo(X + uy * z * .6, Y - ux * z * .6); ctx.closePath(); } ctx.fill(); } };
/* a tongue of fire: solid, three tones, hooked like a claw */
const flame = (x, y, h, w, t, seed, lean = 0) => { if (h < 2) return; const s = Math.sin(t * .32 + seed * 2.1), q = k => { const H = h * k, B = w * k, tx = lean * H + s * w * .5 * k; return [[x - B, y], [x - B * .75 + tx * .15, y + H * .35], [x + tx * .4 - B * .15, y + H * .62], [x + tx + w * .35 * k, y + H], [x + tx * .55 + B * .5, y + H * .55], [x + B * .95 + tx * .1, y + H * .22], [x + B, y]]; }; for (const [k, c] of [[1, '#8f0f16'], [.72, '#e8401c'], [.4, '#ffb552']]) { smooth(q(k), true); ctx.fillStyle = c; ctx.fill(); } };
/* iron chain along a line of points; s = length of a link; heat: the links glow */
const chain = (P, s = 11, heat = 0, off = 0) => { const Q = []; let d = off % (s * 1.44) - s; let acc = 0, nx = d < 0 ? d + s * 1.44 : d, i0 = 0; for (let i = 1; i < P.length; i++) { const dx = P[i][0] - P[i - 1][0], dy = P[i][1] - P[i - 1][1], l = Math.hypot(dx, dy); if (l < .01) continue; while (nx <= acc + l) { const u = (nx - acc) / l; Q.push([P[i - 1][0] + dx * u, P[i - 1][1] + dy * u, Math.atan2(dy, dx), i0++]); nx += s * .72; } acc += l; }
  const face = () => { ctx.beginPath(); for (const [x, y, a, i] of Q) if (i % 2 === 0) { ctx.moveTo(x + Math.cos(a) * s * .52, y + Math.sin(a) * s * .52); ctx.ellipse(x, y, s * .52, s * .3, a, 0, TAU); } }, side = () => { ctx.beginPath(); for (const [x, y, a, i] of Q) if (i % 2) { const c = Math.cos(a) * s * .5, d = Math.sin(a) * s * .5; ctx.moveTo(x - c, y - d); ctx.lineTo(x + c, y + d); } };
  const w = s * .2; for (const [k, c] of [[2.5, C.edge], [1.55, heat > .5 ? '#7a1c12' : C.iron], [.5, heat > .5 ? C.pale : '#8d5a52']]) { ctx.strokeStyle = c; ctx.lineWidth = w * k; face(); ctx.stroke(); side(); ctx.lineWidth = w * k * 1.25; ctx.stroke(); } };
/* a page of the contract: plain ruled lines, one corner burnt away, the burnt line still glows. tw = how far it is turned */
const page = (x, y, a, w, tw, o = {}) => { const c = Math.cos(tw), h = w * 1.3 * (.14 + .86 * Math.abs(c)), X = w / 2, Y = h / 2; put(x, y, a, () => { const E = [[X, -Y * .1], [X * .72, -Y * .34], [X * .52, -Y * .3], [X * .3, -Y * .72], [X * .02, -Y * .7], [-X * .22, -Y]]; L([[X, Y * .1]].concat(E), 5, C.char); F([[-X, -Y], [-X, Y], [X, Y]].concat(E), c > 0 ? C.page : C.pageD); L(E, 1.8, C.hot);
  if (h > 9 && c > 0) for (let i = 0; i < 3; i++) L([[-X * .7, Y * (.6 - i * .36)], [X * (.62 - i * .22), Y * (.6 - i * .36)]], 1.2, '#7d5648'); }); };
/* the body: hip x and feet in the world, hands from the hip; the bones follow */
const ik = (dx, dy, a, b, s) => { const d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1, a + b - .15), g = Math.atan2(dx, -dy), p = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), q = Math.acos(clamp((b * b + d * d - a * a) / (2 * b * d), -1, 1)); return [(g - s * p) / RAD, (g + s * q) / RAD]; };
const D = o => { const s = SEG, T = o.t + o.c, sx = sin(o.t) * s.LT + sin(T) * (s.T - s.LT), sy = o.h + cos(o.t) * s.LT + cos(T) * (s.T - s.LT), sw = sin(o.tw) * s.SW, hw = sin(o.pt) * s.HW, A = ik(o.h1[0] - sx - sw, o.h1[1] - sy, s.UA, s.LA, 1), B = ik(o.h2[0] - sx + sw, o.h2[1] - sy, s.UA, s.LA, 1), l = ik(o.f1[0] - hw, o.f1[1] + 4 - o.h, s.TH, s.SH, -1), m = ik(o.f2[0] + hw, o.f2[1] + 4 - o.h, s.TH, s.SH, -1);
  return { t: o.t, c: o.c, hd: o.hd, a1u: A[0], a1l: A[1], a2u: B[0], a2l: B[1], l1u: l[0], l1l: l[1], l2u: m[0], l2l: m[1], hu: o.h, tw: o.tw, pt: o.pt, fa: o.fa, w1: o.w1, w2: o.w2, tx: o.tx, ty: o.ty, wg: o.wg }; };
const EASE = { s: ss, o: eo, i: k => Math.pow(cl(k), 2.2), l: k => k };
/* rows: [frame, what changes, ease]. g = angle of the thing in his hands, h2 follows it `grip` px from h1 (gw = how much of h2 is on it) */
const bake = (rows, o = {}) => { let R = { x: 0, h: 70, t: -10, c: 52, hd: 18, f1: [20, 0], f2: [-22, 0], h1: [30, 66], h2: [6, 64], tw: 6, pt: -6, fa: 4, w1: 20, w2: 0, tx: -58, ty: 44, wg: .2, g: 0, gw: 0 }; const A = rows.map(r => [r[0], R = { ...R, ...r[1] }, r[2] || 's']), n0 = A[0][0], E = A[A.length - 1][0], Q = [];
  for (let t = n0; t <= E; t++) { let i = A.findIndex(r => t < r[0]); if (i < 0) i = A.length; const a = A[Math.max(0, i - 1)], b = A[Math.min(A.length - 1, i)], k = a === b ? 0 : EASE[b[2]]((t - a[0]) / (b[0] - a[0])), q = {}; for (const n in a[1]) { const u = a[1][n], v = b[1][n]; q[n] = Array.isArray(u) ? u.map((z, j) => mix(z, v[j], k)) : mix(u, v, k); }
    if (!o.air) for (const n of ['f1', 'f2']) { const d = Math.abs(b[1][n][0] - a[1][n][0]); if (d > 12) q[n][1] += Math.sin(Math.PI * k) * Math.min(12, d * .2); }
    const wf = [q.f1, q.f2]; q.f1 = [q.f1[0] - q.x, q.f1[1]]; q.f2 = [q.f2[0] - q.x, q.f2[1]]; if (!o.air) for (const f of [q.f1, q.f2]) if (f[1] < 8) q.h = Math.min(q.h, f[1] + 4 + Math.sqrt(Math.max(100, 5270 - f[0] * f[0]))); if (q.gw > 0) q.h2 = [mix(q.h2[0], q.h1[0] + cos(q.g) * o.grip, q.gw), mix(q.h2[1], q.h1[1] + sin(q.g) * o.grip, q.gw)]; Q.push({ x: q.x, g: q.g, p: D(q), wf }); }
  const fr = t => Q[clamp(Math.round(t) - n0, 0, Q.length - 1)]; return { K: Q.map((q, i) => [n0 + i, q.p]), X: t => t <= n0 ? Q[0].x * ss(t / n0) : fr(t).x, G: t => { const u = clamp(t - n0, 0, Q.length - 1), i = Math.floor(u); return mix(Q[i].g, Q[Math.min(Q.length - 1, i + 1)].g, u - i); }, /* a joint in the world of the press point (y over the height of his feet) */ J: (t, n) => { const q = fr(t); if (!q.J) q.J = solve(q.p); return [q.x + q.J[n][0], q.p.hu + q.J[n][1]]; } }; };
return { C, smooth, cl, ramp, sin, cos, fade, F, L, S, soft, put, plate, cuts, bits, flame, chain, page, bake, D }; })();
(() => {
const { mix, clamp, eo, ss, rnd } = LK, { C, cl, ramp, sin, cos, fade, F, L, S, soft, put, plate, cuts, bits, flame, chain, bake } = TDV;
const since = (e, h) => e.landed || (e.mv && e.mv.lvRes) ? e.t - h : -1, wear = e => { /* wings, tail, wrists and the tilt of the face as the keys say (js/looks/move/salary.js draws them) */ const X = window.TA_BODY && window.TA_BODY(e.f); if (!X || !e.mv || !e.mv.lv1) return; const p = lv1Pose(e.f), z = (v, d) => v == null ? d : v; X.v = { fa: z(p.fa, 4), w1: z(p.w1, 0), w2: z(p.w2, 0), tx: z(p.tx, -48), ty: z(p.ty, 30) + (e.y > 0 ? e.y : 0), wg: z(p.wg, .5) }; X.fr = game.frame; X.mode = 'devil'; }, W_ = fn => e => { wear(e); ctx.save(); ctx.translate(e.x0, 0); try { fn(e, e.t); } finally { ctx.restore(); } };
/* ---------- red wax ---------- */
const drops = (a, x, y, n, seed, o) => bits(a, x, y, n, seed, { cols: [C.wax, C.waxD, C.wax, C.waxL], s: 4.2, long: 1.5, g: .5, life: 20, v: 9, ...o });
const splat = (a, x, y, R, ang, seed) => { if (a < 0 || a > 7) return; const g = eo((a + 1.5) / 4), f = ramp(a, 3, 7); put(x, y, ang, () => { for (const [c, k] of [[C.waxD, 1], [C.wax, .82]]) { const P = []; for (let i = 0; i < 18; i++) { const an = i / 18 * 6.2832, l = R * k * (i % 2 ? .5 : .9 + rnd(seed + i) * .55) * g * (1 - f * .55); P.push([Math.cos(an) * l * .62, Math.sin(an) * l]); } soft(P, c); } }); };
const blot = (x, y, r, al, seed) => fade(al, () => { const P = []; for (let i = 0; i < 9; i++) { const an = i / 9 * 6.2832; P.push([x + Math.cos(an) * r * (.9 + rnd(seed + i) * .35), y + Math.sin(an) * r * (.9 + rnd(seed + i + 9) * .3)]); } soft(P, C.wax, C.waxD, 2.4); ctx.beginPath(); ctx.arc(x, y, r * .58, 0, 7); ctx.strokeStyle = C.waxD; ctx.lineWidth = 1.8; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, r * .82, 1.7, 2.9); ctx.strokeStyle = C.waxL; ctx.lineWidth = 1.6; ctx.stroke(); });
const pool = (x, w, al) => fade(al, () => { LK.ell(x, 1, w, w * .13, C.waxD); LK.ell(x - w * .04, 2.4, w * .9, w * .095, C.wax); L([[x - w * .6, 4.6], [x - w * .1, 6]], 1.6, C.waxL); });
const strand = (a, b, w, sag) => { const P = []; for (let i = 0; i <= 10; i++) { const u = i / 10; P.push([mix(a[0], b[0], u), mix(a[1], b[1], u) - sag * Math.sin(u * Math.PI)]); } S(P, u => w * (.35 + .65 * Math.pow(Math.abs(2 * u - 1), 1.6)), [[1.35, C.waxD], [1, C.wax]]); S(P.map(p => [p[0] - w * .2, p[1] + w * .3]), u => w * .16, [[1, C.waxL]]); };

/* ================= on the floor: FINE PRINT. A black seal on four claws ================= */
{ const H = [18, 32, 46, 66], END = 108;
  const B = bake([
    [3, { x: 0, h: 72, t: -12, c: 54, hd: 14, h1: [30, 66], h2: [4, 64], g: -70, fa: -10, ty: 60 }],
    [8, { h: 70, h1: [34, 70], g: -80, fa: -16, ty: 74 }],
    [13, { x: -8, h: 54, t: -26, c: 50, hd: 22, f1: [28, 0], f2: [-34, 0], h1: [-46, 66], h2: [30, 84], g: -172, tw: -34, w1: -20, ty: 112, tx: -34, wg: .9, fa: 2 }],
    [15, { x: 0, h: 54, t: -14, c: 46, f1: [46, 0], h1: [-30, 44], g: -140, tw: -16 }, 'l'],
    [18, { x: 48, h: 54, t: 20, c: 26, hd: 4, f1: [100, 0], f2: [-6, 3], h1: [82, 90], h2: [-34, 86], g: 6, tw: 32, w1: 0, ty: 60, tx: -84, wg: 1, fa: 10 }, 'i'],
    [22, { x: 54, h: 52, t: 24, h1: [84, 88], g: 10, ty: 48 }, 'o'],
    [27, { x: 54, h: 66, t: -20, c: 34, hd: 14, f2: [20, 0], h1: [-4, 142], h2: [36, 90], g: 118, tw: -26, w1: -30, ty: 104, tx: -40, wg: .8, fa: -4 }],
    [32, { x: 68, h: 54, t: 18, c: 30, hd: 0, f1: [116, 0], f2: [20, 2], h1: [78, 104], h2: [-30, 80], g: -22, tw: 30, w1: 10, ty: 60, tx: -80, wg: 1, fa: 12 }, 'i'],
    [35, { h: 51, t: 22, h1: [80, 96], g: -30, ty: 46 }, 'o'],
    [41, { x: 66, h: 72, t: -18, c: 24, hd: 14, f1: [100, 0], f2: [44, 0], h1: [6, 146], h2: [-8, 144], g: 104, gw: 0, tw: 0, w1: -30, w2: -30, ty: 96, tx: -36, wg: 1.2, fa: -8 }],
    [46, { x: 76, h: 48, t: 26, c: 34, hd: -4, f1: [122, 0], f2: [26, 3], h1: [80, 80], h2: [66, 82], g: -34, tw: 0, w1: 10, w2: 10, ty: 50, tx: -78, wg: .6, fa: 18 }, 'i'],
    [50, { h: 45, t: 30, h1: [80, 70], h2: [66, 72], g: -38, ty: 40 }, 'o'],
    [58, { x: 56, h: 40, t: -4, c: 52, hd: 6, f1: [104, 0], f2: [18, 2], h1: [36, 58], h2: [24, 56], g: -4, ty: 100, tx: -40, wg: .2, fa: 14 }],
    [63, { x: 50, h: 34, t: 4, c: 58, h1: [30, 46], h2: [18, 42], g: 4, ty: 112, tx: -30, fa: 18 }],
    [66, { x: 66, h: 70, t: -16, c: 0, hd: 6, f1: [102, 0], f2: [36, 2], h1: [34, 152], h2: [24, 144], g: 52, w1: 10, w2: 10, ty: 20, tx: -72, wg: 1.2, fa: -6 }, 'i'],
    [70, { x: 64, h: 73, t: -22, c: -4, hd: 8, h1: [22, 162], h2: [-40, 96], g: 78, ty: 12, wg: 1.2, fa: -14, w2: -40 }, 'o'],
    [78, { x: 62, h: 73, t: -20, c: 8, h1: [20, 160], h2: [-36, 86], g: 86, ty: 40, wg: .8, fa: -20 }],
    [88, { x: 62, h: 73, t: -14, c: 44, hd: 12, f1: [82, 0], f2: [40, 0], h1: [46, 116], h2: [-4, 70], g: 60, ty: 76, tx: -48, wg: .2, w1: 50, fa: -8 }],
    [97, { h1: [47, 120], w1: 90, fa: -14, ty: 86 }],
    [103, { h: 73, t: -10, c: 52, hd: 18, h1: [30, 68], h2: [4, 66], w1: 0, fa: 4, ty: 44, tx: -58 }] ]);
  const foe = t => { const K = [[18, 200, 0], [23, 214, 3], [32, 218, 6], [38, 222, 0], [46, 216, 0], [52, 208, 0], [60, 196, 0], [64, 190, 0], [66, 194, 22]]; let i = 1; while (i < K.length - 1 && t > K[i][0]) i++; const a = K[i - 1], b = K[i], k = ss(ramp(t, a[0], b[0])); return { x: mix(a[1], b[1], k), y: mix(a[2], b[2], k) }; };
  /* origin = his grip, +x = the way it stamps. A twisted handle, a black block, four hooked claws that hold the disc of wax */
  const seal = (x, y, a, k, bite) => put(x, y, a, () => { ctx.scale(k, k);
    plate([[-16, -4], [-19, 0], [-16, 4], [16, 6], [16, -6]], [[-15, 1.4], [16, 2.4], [16, 5], [-15, 3.4]]); for (let i = 0; i < 4; i++) L([[-10 + i * 7, -4.6], [-6 + i * 7, 4.8]], 1.5, C.edge);
    plate([[14, -13], [24, -29], [38, -31], [38, 31], [24, 29], [14, 13]], [[17, 10], [25, 24], [36, 26], [36, 12], [24, 9]], 3); L([[31, -27], [31, 27]], 1.6, C.edge);
    soft([[38, -26], [46, -25], [50, -10], [51, 6], [48, 24], [38, 27]], C.wax, C.waxD, 3); L([[45, 8], [44, 20]], 2.2, C.waxL);
    for (const s of [-1, 1]) { const q = [[24, 26 * s], [34, 39 * s], [52, 40 * s], [66, (30 - bite * 5) * s], [57, 31 * s], [46, 32 * s], [36, 26 * s]]; plate(q, null, 2.6); L([[34, 35 * s], [50, 36 * s]], 1.6, s > 0 ? '#9a6a5a' : C.lit); const r = [[30, 10 * s], [44, 17 * s], [62, 13 * s], [48, 10 * s]]; plate(r, null, 2); } });
  const at = t => { const h = B.J(t, 'h1'); return [h[0], h[1], B.G(t)]; }, face = t => { const [x, y, a] = at(t); return [x + cos(a) * 52, y + sin(a) * 52]; };
  const sweep = (t, a, b) => { if (t <= a || t > b + 5) return; const f = ramp(t, b, b + 5), P = []; for (let q = Math.max(a, b - 3.2); q <= Math.min(t, b) + .01; q += .5) { const h0 = B.J(Math.floor(q), 'h1'), h1 = B.J(Math.ceil(q), 'h1'), u = q - Math.floor(q), g = B.G(q); P.push([mix(h0[0], h1[0], u) + cos(g) * 44, mix(h0[1], h1[1], u) + sin(g) * 44]); } if (P.length > 2) fade(1 - f, () => { S(P, u => 30 * Math.pow(u, 1.4) * (1 - f * .6), [[1, C.waxD], [.74, C.wax], [.2, '#ff9a6a']]); }); };
  const body = e => [e.ox - e.x0 - 12, e.oyy];
  const bg = W_((e, t) => { const out = 1 - ramp(t, 80, 92); for (const [h, x, w] of [[18, 196, 26], [32, 220, 34], [46, 206, 62]]) if (t >= h) pool(x, w * eo((t - h) / 6), 1 - ramp(t, 96, 107));
    cuts(since(e, 66), 168, 116, 88, 74, { life: 12 }); sweep(t, 13, 18); sweep(t, 28, 32); sweep(t, 42, 46); if (t >= 63) sweep(t, 63, 66);
    if (t > 3 && out > 0) { const [x, y, a] = at(t); seal(x, y, a, eo((t - 3) / 6) * mix(.6, 1, out), t > 44 ? 1 : 0); } });
  const fx = W_((e, t) => { const b = body(e), hit = e.landed, f = face(t);
    if (t < 12) bits(t - 3, f[0], f[1], 9, 3, { dir: 90, spr: 200, v: 4, g: 0, life: 12 });
    /* what stays on them: three seals */
    if (hit) [[18, 98, 2], [32, 116, 7], [46, 84, 12]].forEach(([h, y, s], i) => { if (t >= h) blot(b[0] + [0, 6, 3][i], b[1] + y, 10.5 * eo((t - h + 2) / 4), 1 - ramp(t, 70, 80), s); });
    for (const [h, a, n] of [[18, 10, 14], [32, -22, 14], [46, -38, 22]]) { const s = since(e, h), q = face(h), x = Math.min(q[0] + 4, b[0] + 6); splat(s, x, q[1], h === 46 ? 46 : 36, a, h); drops(s, x, q[1], n, h * 3, { dir: a + 60, spr: 190, v: h === 46 ? 11 : 9 }); cuts(s, x + 4, q[1], h === 46 ? 44 : 34, a + 80); }
    if (t >= 46) bits(t - 46, 210, 6, 10, 77, { dir: 90, spr: 150, v: 7 });
    /* the wax holds: three ropes of it between the seal and their chest; it tears after they have left the floor */
    if (hit && t > 47 && t < 76) { const k = 1 - ramp(t, 70, 76), al = k; for (let i = 0; i < 3; i++) { const p = [f[0] - 2, f[1] + (i - 1) * 13], q = [b[0] + (i - 1) * 3, b[1] + 84 + i * 15], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (t < 70) strand(p, q, clamp(6.5 - d * .03, 2.4, 6), clamp(d * .14, 3, 16)); else fade(al, () => { strand(p, [mix(p[0], q[0], .34 * k), mix(p[1], q[1], .34 * k) - (t - 69) * 4], 3.4 * k + .6, 0); strand([mix(p[0], q[0], 1 - .3 * k), mix(p[1], q[1], 1 - .3 * k)], q, 3.4 * k + .6, 0); }); } }
    { const s = since(e, 66); drops(s, 176, 110, 26, 91, { dir: 92, spr: 110, v: 14, life: 24 }); bits(s, 176, 90, 14, 41, { dir: 90, spr: 100, v: 13 }); }
    if (t > 78 && t < 98) bits(t - 80, f[0], f[1], 16, 9, { dir: 90, spr: 120, v: 4, g: -.05, life: 16 }); });
  LV1.salary.devil = { n: 'Fine Print', j: '小さな文字の契約', noCase: true, hits: H, end: END, reach: 235, lunge: [258, 80], vy: 12, K: B.K, go: B.X, foe, bg, fx, B }; }

/* ================= in the air: SIGN HERE. A barbed pen as long as he is ================= */
{ const H = [18, 32, 46, 66], END = 104, HOV = 34, up = e => e.mv && e.mv.lv1 ? e.y : e.t > 66 ? HOV : e.y;
  const B = bake([
    [3, { h: 54, t: 6, c: 52, hd: 12, f1: [20, 26], f2: [4, 18], h1: [34, 52], h2: [14, 46], g: -60, gw: 0, tw: 0, wg: 1, tx: -42, ty: 20, fa: -8 }],
    [9, { h: 56, t: -18, c: 26, hd: 16, f1: [22, 20], f2: [-6, 8], h1: [4, 142], g: -58, gw: 1, w1: -10, w2: -10, wg: 1.3, tx: -26, ty: 44, fa: -4 }],
    [14, { t: -24, h1: [-2, 146], g: -52, ty: 58, fa: -2 }],
    [18, { h: 50, t: 24, c: 26, hd: -4, f1: [16, 38], f2: [-24, 34], h1: [74, 92], g: -34, wg: .5, tx: -70, ty: 90, fa: 16 }, 'i'],
    [23, { h: 48, t: 26, h1: [76, 86], g: -32, ty: 76 }, 'o'],
    [28, { h: 52, t: 12, c: 34, h1: [56, 94], g: -40, tw: 24, wg: 1, f1: [26, 34], f2: [-10, 24], ty: 40, fa: 6 }],
    [32, { h: 48, t: 24, c: 30, h1: [78, 80], g: -28, tw: -26, w1: 50, wg: .6, f1: [10, 40], f2: [-28, 34], tx: -78, ty: 70, fa: 16 }, 'i'],
    [41, { h: 52, t: 10, c: 36, h1: [56, 92], g: -42, tw: -30, w1: -30, wg: 1.1, f1: [28, 36], f2: [-6, 26], tx: -50, ty: 30, fa: 4 }],
    [46, { h: 46, t: 28, c: 30, h1: [76, 70], g: -24, tw: 30, w1: 60, wg: .5, f1: [14, 42], f2: [-32, 36], tx: -80, ty: 60, fa: 18 }, 'i'],
    [52, { h: 45, t: 30, h1: [74, 62], g: -26, tw: 20, ty: 50 }],
    [62, { h: 42, t: 30, c: 44, hd: 0, h1: [50, 42], g: -14, tw: 0, wg: 1.3, f1: [24, 42], f2: [6, 38], tx: -36, ty: 100, fa: 20 }],
    [66, { h: 58, t: -12, c: 4, hd: 6, h1: [50, 134], g: 48, tw: 14, wg: .1, f1: [16, 6], f2: [-22, -6], tx: -72, ty: 0, fa: -4, w1: 10 }, 'i'],
    [70, { h: 60, t: -20, c: -2, h1: [30, 146], g: 82, wg: .8, f1: [18, 2], f2: [-20, -10], ty: 10, fa: -12 }, 'o'],
    [80, { h: 58, t: -12, c: 24, h1: [40, 124], g: 70, gw: .3, h2: [-20, 70], f1: [16, 10], f2: [-10, 2], wg: 1, fa: -14 }],
    [90, { h: 54, t: 2, c: 52, hd: 10, h1: [34, 60], h2: [6, 52], g: 20, gw: 0, f1: [18, 14], f2: [0, 4], tx: -44, ty: 40, wg: 1.1, fa: 0 }] ], { air: 1, grip: -24 });
  const foe = t => { const K = [[18, 128, 0], [24, 134, 0], [32, 130, 5], [40, 134, 0], [46, 128, 6], [54, 130, 0], [63, 122, 0], [66, 124, 26]]; let i = 1; while (i < K.length - 1 && t > K[i][0]) i++; const a = K[i - 1], b = K[i], k = ss(ramp(t, a[0], b[0])); return { x: mix(a[1], b[1], k), y: mix(a[2], b[2], k) }; };
  const NIB = 72, BK = 20; /* from the front hand to the point */
  const roll = t => ramp(t, 27, 32) * 3.1 + ramp(t, 41, 46) * 3.1 + ramp(t, 62, 66) * 1.4;
  /* origin = the front hand, +x = the point */
  const pen = (x, y, a, r, k, wet) => put(x, y, a, () => { ctx.scale(k, 1); ctx.translate(-BK, 0); const c = Math.cos(r), s = c >= 0 ? 1 : -1;
    plate([[-62, -3], [-66, 0], [-62, 3], [-44, 7], [-4, 9], [24, 10], [24, -10], [-4, -9], [-44, -7]], [[-60, 1.5], [-44, 5], [22, 8], [22, 3], [-44, 1.6]], 2.8); for (const q of [-46, -10, 12]) { const z = 5 + (q + 46) * .06; F([[q, -z - 2], [q + 5, -z - 2.4], [q + 5, z + 2.4], [q, z + 2]], C.wax); L([[q + 2, 1], [q + 2, z]], 1.4, C.waxL); }
    plate([[22, -12], [31, -13], [31, 13], [22, 12]], [[23, 3], [30, 3], [30, 11], [23, 10]], 2.4);
    const w = 6 + 12 * Math.abs(c); plate([[31, -9], [44, -w], [58, -w * .72], [92, 0], [58, w * .72], [44, w], [31, 9]], [[33, 2], [44, w * .8], [57, w * .5], [80, 1.6]], 3); L([[46, 0], [89, 0]], 2, C.hot); ctx.beginPath(); ctx.ellipse(45, 0, 3.4, 3.4 * Math.abs(c) + .6, 0, 0, 7); ctx.fillStyle = C.hot; ctx.fill();
    for (const q of [1, -1]) for (const [u, z] of [[46, 15], [60, 12]]) { const b = (u === 46 ? w : w * .68) * q, h = b + z * q * (.35 + .65 * Math.abs(c)); plate([[u + 6, b * .9], [u - 9, h], [u - 3, b]], null, 2); } if (wet) L([[78, 2 * s], [92, 0]], 3, C.pale); });
  const at = t => { const h = B.J(t, 'h1'); return [h[0], h[1], B.G(t)]; }, tip = (t, y) => { const [x, z, a] = at(t); return [x + cos(a) * NIB, y + z + sin(a) * NIB]; };
  /* the signature: one molten stroke, torn upward in a loop, that cools */
  const sign = (t, y) => { if (t < 63 || t > 92) return; const k = eo((t - 62.5) / 5), f = ramp(t, 74, 92), A = [[62, 60], [88, 34], [128, 40], [140, 66], [98, 74], [84, 92], [128, 98], [150, 122], [112, 128], [104, 146], [146, 158], [168, 214]], P = []; for (let i = 0; i < A.length - 1; i++) for (let j = 0; j < 5; j++) { const u = j / 5, p0 = A[Math.max(0, i - 1)], p1 = A[i], p2 = A[i + 1], p3 = A[Math.min(A.length - 1, i + 2)], c = q => .5 * (2 * p1[q] + (p2[q] - p0[q]) * u + (2 * p0[q] - 5 * p1[q] + 4 * p2[q] - p3[q]) * u * u + (3 * p1[q] - p0[q] - 3 * p2[q] + p3[q]) * u * u * u); P.push([c(0), c(1)]); } const n = Math.max(3, Math.round(P.length * k)), i0 = Math.round(P.length * f * .8), Q = P.slice(i0, n); if (Q.length < 3) return;
    S(Q, u => (2.5 + 6.5 * Math.sin(Math.min(1, u * 1.1) * 2.6) * (.6 + .4 * Math.sin(u * 9))) * (1 - f * .7), t < 71 ? [[1.7, C.dark], [1.15, C.hot], [.5, '#fff0d2']] : [[1.5, C.dark], [1.1, C.red], [.45, C.hot]]); };
  const bg = W_((e, t) => { sign(t, up(e)); const y = up(e), o = 1 - ramp(t, 80, 90); if (t > 3 && o > 0) { const [x, z, a] = at(t); if (t >= 15 && t < 22) { const [x1, y1] = tip(Math.min(t, 18), y); fade(1 - ramp(t, 18, 22), () => S([[x1 - 74, y1 + 86], [x1 - 34, y1 + 46], [x1, y1]], u => 15 * Math.pow(u, 1.2), [[1, C.dark], [.6, C.hot], [.24, C.pale]])); } fade(o, () => pen(x, y + z, a, roll(t), eo((t - 3) / 6), t > 17)); } });
  const fx = W_((e, t) => { const y = up(e), hit = e.landed; if (t < 15) { const p = tip(Math.max(3, t), y); bits(t - 3, p[0], p[1], 9, 5, { dir: 80, spr: 220, v: 4, g: 0, life: 12 }); }
    for (const [h, a, R] of [[18, -45, 36], [32, 30, 38], [46, -80, 42]]) { const s = since(e, h), p = tip(h, HOV); cuts(s, p[0], p[1], R, a); bits(s, p[0], p[1], h === 18 ? 14 : 18, h, { dir: 60, spr: 220, v: 9 }); if (h > 18 && s >= 0 && s < 9) { const g = eo((s + 1) / 5), f = ramp(s, 3, 9), R2 = 20 + 26 * g; for (let i = 0; i < 3; i++) S(LK.arc(p[0], p[1], R2 * .55, R2, i * 120 + s * 22, i * 120 + s * 22 + 86, 10), u => 5 * u * (1 - f), [[1.5, C.dark], [1, C.hot], [.4, C.pale]]); } }
    if (hit && t > 18 && t < 64) { const p = tip(t, y), k = (t * .11) % 1; for (let i = 0; i < 2; i++) { const u = (k + i / 2) % 1; soft([[p[0] - 3 + i * 6, p[1] - 6 - u * u * 46], [p[0] - 5.5 + i * 6, p[1] - 13 - u * u * 46], [p[0] - 3 + i * 6, p[1] - 17 - u * u * 46], [p[0] + i * 6, p[1] - 13 - u * u * 46]], C.hot, C.dark, 2); } }
    { const s = since(e, 66); bits(s, 122, 96, 26, 61, { dir: 90, spr: 110, v: 14, life: 22 }); } if (t > 78) { const p = tip(Math.min(t, 88), y); bits(t - 79, p[0], p[1], 12, 15, { dir: 90, spr: 140, v: 4, g: -.05, life: 14 }); } });
  LV1.salary.devilAir = { n: 'Sign Here', j: '署名の牙', air: true, hover: HOV, near: 120, noCase: true, hits: H, end: END, reach: 235, vy: 12, K: B.K, foe, bg, fx, B }; }
})();
