'use strict';
/* MIRAI's three Lv1 candidates: moulded toy plastic, steel springs, bolts, jet exhaust.
   Everything is planned in WORLD px from the press point (x forward, y up): feet, hip, hands and the toy are tracks, the joint angles are worked out from them (planted feet, hands on the grips). */
(() => {
const { mix, clamp, eo, ei, ss, back, rnd, RAD, path, alpha, stroke } = LK, SC = 0.92, TAU = Math.PI * 2, LIFT = 4;
/* ---- tracks: [[frame, value | [values], ease into it], ...]; s smooth, i speeds up, o slows down, l even, b overshoots */
const EZ = { s: ss, i: ei, o: k => 1 - (1 - k) * (1 - k), l: k => k, b: back };
const tk = K => t => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const k = EZ[K[i][2] || 's']((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])), a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? a.map((v, j) => mix(v, b[j], k)) : mix(a, b, k); } return K[K.length - 1][1]; };
const hop = (t, a, b, h) => t <= a || t >= b ? 0 : 4 * h * ((t - a) / (b - a)) * (1 - (t - a) / (b - a));
/* ---- from points to joint angles */
const ang = (x, y) => Math.atan2(x, -y) / RAD;
const limb = (rx, ry, tx, ty, L1, L2, s) => { let dx = tx - rx, dy = ty - ry; const D = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 3, L1 + L2 - .4), th = ang(dx, dy), al = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)) / RAD, u = th + s * al, q = Math.sin(th * RAD) * D, w = -Math.cos(th * RAD) * D, l0 = ang(q - Math.sin(u * RAD) * L1, w + Math.cos(u * RAD) * L1); let l = l0; while (l - u > 180) l -= 360; while (l - u < -180) l += 360; return [u, l]; };
/* s = { x: hip x (world), y: hip height, t: lean, hd, h1, h2, f1, f2: world points, or a1 / a2: [upper, lower] angles } */
const toPose = (s, hu) => { const w = p => [(p[0] - s.x) / SC, p[1] / SC], hy = s.y / SC, sh = [Math.sin(s.t * RAD) * SEG.T, hy + Math.cos(s.t * RAD) * SEG.T], arm = (h, a) => h ? limb(sh[0], sh[1], ...w(h), SEG.UA, SEG.LA, -1) : a, leg = f => { const q = w(f); return limb(0, hy, q[0], q[1], SEG.TH, SEG.SH, 1); };
  const [a, b] = arm(s.h1, s.a1), [c, d] = arm(s.h2, s.a2), [i, j] = leg(s.f1), [k, l] = leg(s.f2); return LK.P(s.t, a, b, c, d, i, j, k, l, { hd: s.hd || 0, ...(hu ? { hu: hy } : {}) }); };
const bake = (sim, from, to) => { const K = []; for (let t = from; t <= to; t++) K.push([t, toPose(sim(t), t > from && t < to)]); return K; };
/* ---- materials */
const RED = ['#e2403c', '#9c2130', '#ff9a86', '#5c1426'], BLU = ['#2e7ddd', '#1b4797', '#8fcaff', '#122a5e'], YEL = ['#ffc62e', '#c37f12', '#fff0a6', '#6e4309'], WHT = ['#eef1fa', '#a3adca', '#ffffff', '#4a5378'], STL = ['#b7c1d8', '#66708f', '#f6f9ff', '#343b57'], RUB = ['#39405f', '#1f2440', '#7f8ab2', '#141830'], PNK = ['#ff6fb4', '#b83a80', '#ffc4e2', '#6a1c48'];
const fill = (p, c) => { path(p, true); ctx.fillStyle = c; ctx.fill(); };
const shp = (p, c, ol, w = 1.8) => { path(p, true); ctx.strokeStyle = ol; ctx.lineWidth = w; ctx.stroke(); ctx.fillStyle = c; ctx.fill(); };
const ln = LK.line;
const bolt = (x, y, r = 2.6, M = STL) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = M[3]; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r * .74, 0, TAU); ctx.fillStyle = M[0]; ctx.fill(); ln([[x - r * .5, y - r * .3], [x + r * .5, y + r * .3]], .9, M[3]); };
/* a round piece of plastic seen in the round: axis on the screen (angle a), az = how much it points at the viewer. patch(s0, s1, r0, r1, colour, th0, th1): th 90 = top, 0 = facing us, -90 = bottom */
const tube = (x, y, a, az = .2) => { const cb = Math.sqrt(1 - az * az), ux = Math.cos(a), uy = Math.sin(a), sg = ux >= -.08 ? 1 : -1, nx = -uy * sg, ny = ux * sg;
  const at = (s, r, th) => { const u = s * cb - r * Math.cos(th * RAD) * az, n = r * Math.sin(th * RAD); return [x + ux * u + nx * n, y + uy * u + ny * n]; };
  const rim = (s, r, t0, t1, n) => { const q = []; for (let i = 0; i <= n; i++) q.push(at(s, r, mix(t0, t1, i / n))); return q; };
  const patch = (s0, s1, r0, r1, c, t0 = 90, t1 = -90, ol) => { const n = Math.abs(az) < .05 ? 2 : Math.max(3, Math.round(Math.abs(t0 - t1) / 26)), q = rim(s0, r0, t0, t1, n).concat(rim(s1, r1, t1, t0, n)); if (ol) shp(q, c, ol); else fill(q, c); };
  const T = { at, patch, sec: (s0, s1, r0, r1, M, hi = 1) => { patch(s0, s1, r0, r1, M[0], 90, -90, M[3]); patch(s0, s1, r0, r1, M[1], -28, -90); if (hi) patch(s0 + (s1 - s0) * .08, s1 - (s1 - s0) * .08, r0, r1, M[2], 58, 36); }, cap: (s, r, c, ol) => { const q = rim(s, r, 0, 360, 18); if (ol) shp(q, c, ol); else fill(q, c); }, az }; return T; };
/* a coil of steel (or painted) wire from a to b */
const coil = (a, b, R, n, w, M) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L], N = [-u[1], u[0]], pt = q => { const c = Math.cos(q * TAU), s = Math.sin(q * TAU), d = L * q / n + s * R * .2; return [a[0] + u[0] * d + N[0] * c * R, a[1] + u[1] * d + N[1] * c * R]; };
  const half = o => { ctx.beginPath(); for (let i = 0; i < n; i++) for (let j = 0; j <= 7; j++) { const p = pt(i + o + j / 14); j ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); } }; const st = (c, W) => { ctx.strokeStyle = c; ctx.lineWidth = W; ctx.stroke(); };
  half(.5); st(M[3], w + 1.6); st(M[1], w); half(0); st(M[3], w + 2); st(M[0], w); st(M[2], w * .32); };
/* flame of a jet: ragged, solid colours; a = the way it blows */
const jet = (x, y, a, L, w, t) => { if (L < 4) return; const ux = Math.cos(a), uy = Math.sin(a); for (const [k, c, q] of [[1, '#e8501e', 0], [.72, '#ffa126', 2], [.4, '#fff2c0', 5]]) { const p = [], n = 5, r = [], W = w * (.45 + .55 * k); for (let i = 0; i <= n; i++) { const u = i / n, j = .8 + .4 * rnd(i * 7 + q + (t | 0) * 3), h = W * (i ? (1 - u) * j + (i % 2 ? .22 : 0) * (1 - u) : .62), d = L * k * u * (i === n ? .85 + .3 * rnd((t | 0) + q) : 1); p.push([x + ux * d - uy * h, y + uy * d + ux * h]); r.push([x + ux * d + uy * h * (.8 + .4 * rnd(i + (t | 0) * 5)), y + uy * d - ux * h]); } fill(p.concat(r.reverse()), c); } };
/* a puff of steam or dust: a lumpy solid with a shaded belly */
const puff = (x, y, r, sd, k, C = ['#e4e9f7', '#a9b2d0']) => { if (r < 1.5 || k <= .02) return; ctx.save(); ctx.globalAlpha *= k; const q = []; for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, d = r * (.82 + .36 * rnd(sd + i)); q.push([x + Math.cos(a) * d * 1.15, Math.max(0, y + Math.sin(a) * d * .85)]); } LK.blob(q, null); ctx.fillStyle = C[1]; ctx.fill(); LK.blob(q.map(p => [mix(x, p[0], .8) - r * .08, mix(y, p[1], .74) + r * .2]), null); ctx.fillStyle = C[0]; ctx.fill(); ctx.restore(); };
const DUST = ['#a98d86', '#6d5560'];
/* steam jet that hugs the floor */
const jetFloor = (x, d, L, a, sd) => { if (a < 0 || a > 13) return; const k = eo(a / 5), al = clamp((13 - a) / 7, 0, 1); for (let i = 0; i < 5; i++) { const u = (i + .6) / 5; puff(x + d * L * k * u, 5 + u * 5 + a * .5 * u, (6 + 9 * u) * (.6 + a / 16), sd + i * 9, al); } };
/* contact: a small hard star and slivers, three frames, then only pieces fly */
const smack = (x, y, a, R, dir) => { if (a < 0 || a > 6) return; if (a < 4) { const r = R * (1 - a * .17), q = []; for (let i = 0; i < 14; i++) { const th = i / 14 * TAU + dir, l = i % 2 ? r * .36 : r * (.75 + .45 * rnd(i * 3 + R)); q.push([x + Math.cos(th) * l, y + Math.sin(th) * l]); } shp(q, '#fff6cf', '#f0912c', 2.4); }
  const k = eo((a + 1) / 6); for (let i = 0; i < 7; i++) { const th = dir + (i - 3) * .5 + (rnd(i + R) - .5) * .3, r0 = R * (.7 + k * 1.5), l = R * .8 * (1 - a / 7), c = Math.cos(th), s = Math.sin(th); fill([[x + c * r0 - s * 2.4, y + s * r0 + c * 2.4], [x + c * (r0 + l), y + s * (r0 + l)], [x + c * r0 + s * 2.4, y + s * r0 - c * 2.4], [x + c * (r0 - l * .5), y + s * (r0 - l * .5)]], i % 2 ? '#fff2b0' : '#ffb13c'); } };
/* loose parts: nuts, springs, plastic chips, moulded stars; thrown, they fall and bounce once */
const bits = (x, y, a, n, sd, v = 1, dir = 1, life = 34) => { if (a < 0 || a > life) return; for (let i = 0; i < n; i++) { const r = q => rnd(sd * 13.7 + i * 23.1 + q * 3.3), vx = (dir * (1.5 + r(1) * 5) + (r(2) - .5) * 4) * v, vy = (4 + r(3) * 6.5) * v, g = .62, T = (vy + Math.sqrt(vy * vy + 2 * g * y)) / g; let X = x + vx * a, Y = y + vy * a - g * a * a / 2; if (a > T) { const b = a - T, v2 = 3.2; X = x + vx * T + vx * .4 * b; Y = Math.max(0, v2 * b - g * b * b / 2); } const s = clamp((life - a) / 6, 0, 1) * (.78 + r(4) * .4), ro = a * (.25 + r(5) * .4) * (r(6) > .5 ? 1 : -1) * (a > T + 10 ? 0 : 1);
  LK.at(X, Y + 3, ro, () => { const k = Math.floor(r(7) * 4), M = [RED, BLU, YEL, PNK][Math.floor(r(8) * 4)]; if (k === 0) { shp([[-6, 0], [-3, 5.2], [3, 5.2], [6, 0], [3, -5.2], [-3, -5.2]], STL[0], STL[3], 1.4); fill([[-2.4, 0], [0, 2.4], [2.4, 0], [0, -2.4]], STL[3]); } else if (k === 1) coil([-8, 0], [8, 0], 4, 4, 1.8, STL); else if (k === 2) { shp([[-6, -4], [-4, 5], [7, 3], [4, -5]], M[0], M[3], 1.4); fill([[-4, 4], [6, 3], [5, 1], [-4, 1.6]], M[2]); } else { const q = []; for (let j = 0; j < 10; j++) { const th = j / 10 * TAU, l = j % 2 ? 3.6 : 8; q.push([Math.cos(th) * l, Math.sin(th) * l]); } shp(q, YEL[0], YEL[3], 1.4); fill([[0, 1.5], q[2], q[3], q[4]], YEL[2]); } }, s); } };
/* cracked floor: thin plates that jump and settle */
const crack = (x, a, w, sd) => { if (a < 0 || a > 40) return; alpha(clamp((40 - a) / 10, 0, 1), () => { for (let i = 0; i < 6; i++) { const d = (i % 2 ? 1 : -1) * (6 + i * w / 6), up = Math.max(0, hop(a, 0, 8 + i, 9 + 5 * rnd(sd + i))), tl = d > 0 ? 1 : -1, W = 9 + 5 * rnd(sd + i * 3), h = 4 + 5 * clamp(a / 2, 0, 1); fill([[x + d - W, -3 + up], [x + d + W, -3 + up], [x + d + W * .8, up + (tl > 0 ? 1 : h)], [x + d - W * .7, up + (tl > 0 ? h : 1)]], i % 3 ? '#4a2f35' : '#6b4540'); ln([[x + d + W * .8, up + (tl > 0 ? 1 : h)], [x + d - W * .7, up + (tl > 0 ? h : 1)]], 1.6, '#c08a68'); } }); };
/* her glove on top of a handle */
const glove = (x, y, a, M = STL) => LK.at(x, y, a, () => { shp([[-6.5, -5], [-5, 6], [4, 7], [7, 3], [6.5, -5.5], [0, -7]], '#bcd0e6', '#4a5a7c', 1.5); fill([[-4.5, 3], [3.6, 5.6], [5.6, 2.6], [-4.8, .5]], '#eef5ff'); ln([[-1.6, -6], [-1.2, 1]], 1.1, '#6d7fa4'); ln([[2.4, -6], [2.8, 1]], 1.1, '#6d7fa4'); });
/* one eye shut */
const wink = (e, p, k) => { if (k <= 0) return; const h = e.J.head, tilt = -(p.t || 0) * RAD, big = 1.12 * SC; LK.at(h[0], h[1], tilt, () => { ctx.beginPath(); ctx.arc(7.6, .5, 4.1, 0, TAU); ctx.fillStyle = '#f6d2b8'; ctx.fill(); ln([[4.6, .2], [7.6, 2.2], [10.6, .4]], 1.7, '#3a2458'); fill([[3.6, -4], [10.4, -3.6], [8.6, -7.6], [5.6, -7.4]], '#a0404e'); fill([[4.6, -4.2], [9.8, -3.9], [9.2, -5.2], [5.2, -5.2]], '#fff'); }, big); };

/* ================================================================ a: SPRING POGO STAKE ================================================================ */
const A = (() => {
  const BL = 36, hits = [18, 31, 45, 64], end = 106;
  /* the ride: bumper (x, y), tilt (top forward +), coil, how far the hip is above the pedals */
  const bx = tk([[9, 24], [13, 24], [18, 160, 's'], [21, 168], [27, 112], [31, 112], [34, 112], [38, 110], [45, 176, 's'], [48, 178]]);
  const by0 = tk([[9, 0], [13, 0], [18, 60, 'o'], [21, 54], [31, 0, 'i'], [34, 0], [45, 104, 's'], [48, 74, 'i']]);
  const by = t => by0(t) + hop(t, 21, 31, 26) + hop(t, 34, 45, 26);
  const tilt = tk([[9, 0], [11, 3], [13, 14], [18, -60, 's'], [21, -56], [26, -4], [31, -3], [34, 1], [38, -2], [45, -52], [48, -46]]);
  const cl = tk([[9, 60], [11, 58, 'i'], [13, 20, 'o'], [15, 78, 'o'], [16, 60], [18, 34], [20, 16, 'o'], [23, 40, 'o'], [26, 52], [30, 58], [31, 40, 'l'], [33, 13, 'o'], [35, 66, 'o'], [40, 46], [44, 56], [45, 30, 'i'], [47, 14, 'o'], [49, 22], [54, 58], [57, 40], [62, 11, 's'], [63, 11], [64, 128, 'l']]);
  const q = tk([[9, 50], [11, 50], [13, 30, 'o'], [15, 58, 'o'], [18, 42], [20, 32], [23, 40], [30, 50], [33, 26, 'o'], [35, 50, 'o'], [40, 36], [44, 44], [47, 30, 'o'], [49, 48]]);
  const SH = tk([[0, 14], [3, 14], [7, 42], [11, 74, 's']]); // (the shaft telescopes)
  const raw = t => { const th = tilt(t) * RAD, u = [Math.sin(th), Math.cos(th)], n = [Math.cos(th), -Math.sin(th)], B = [bx(t), by(t)], P = [B[0] + u[0] * (BL + cl(t)), B[1] + u[1] * (BL + cl(t))], S = SH(t), H = [P[0] + u[0] * S, P[1] + u[1] * S]; return { H, P, u, n, a: Math.atan2(-u[1], -u[0]), hip: [P[0] + u[0] * q(t) - n[0] * 13, P[1] + u[1] * q(t) - n[1] * 13] }; };
  /* never faster than 13.5 px a frame: the stake comes along with her */
  const GX = (() => { const g = {}; g[11] = raw(11).hip[0]; for (let t = 12; t <= 48; t++) g[t] = g[t - 1] + clamp(raw(t).hip[0] - g[t - 1], -13.5, 13.5); return g; })();
  const ride = t => { const r = raw(t), i = clamp(Math.floor(t), 11, 47), d = (t < 11 ? r.hip[0] : mix(GX[i], GX[i + 1], clamp(t - i, 0, 1))) - r.hip[0]; for (const p of [r.H, r.P, r.hip]) p[0] += d; r.d = d; return r; };
  const r11 = ride(11), r48 = ride(48);
  /* the stake before and after the ride: handle point and the way it points */
  const pre = tk([[0, [-16, 100, 100]], [3, [-34, 84, 140]], [6, [-4, 62, 225]], [8, [22, 112, 270]], [11, [r11.H[0], r11.H[1], r11.a / RAD + 360]]]);
  const post = tk([[48, [r48.H[0], r48.H[1], r48.a / RAD]], [54, [84, 40, 20]], [62, [96, 40, 17]], [63, [96, 38, 17]], [64, [92, 36, 42, 'l']], [67, [84, 38, 58]], [70, [82, 44, 52]], [75, [128, 132, -52]], [79, [152, 154, -90], 'i'], [82, [153, 122, -94], 'o'], [84, [151, 190, -91], 'l'], [90, [132, 380, -80], 'l'], [96, [112, 560, -70], 'l']]);
  const cPost = tk([[64, 128], [66, 156, 'o'], [69, 146], [73, 60], [76, 50], [79, 44], [82, 12, 'o'], [84, 80, 'o'], [87, 54], [90, 62]]);
  const stake = t => { if (t >= 11 && t <= 48) return ride(t); const v = (t < 11 ? pre : post)(t); return { H: [v[0], v[1]], a: v[2] * RAD }; };
  const C = t => t > 64 ? cPost(t) : t < 9 ? tk([[0, 8], [4, 10], [8, 40], [9, 60]])(t) : cl(t);
  const gx = tk([[0, 0], [4, -5], [8, 6], [11, r11.hip[0]]]), gx2 = tk([[48, r48.hip[0]], [54, 100, 's'], [62, 112], [64, 104, 'o'], [70, 88, 'o'], [84, 84], [106, 84]]);
  const go = t => t < 11 ? gx(t) : t <= 48 ? ride(t).hip[0] : gx2(t);
  const hy = tk([[0, 64], [4, 48], [6, 52], [8, 66, 'i'], [11, r11.hip[1], 's']]), hy2 = tk([[48, r48.hip[1]], [54, 34, 'i'], [57, 44], [62, 35], [63, 34], [65, 52, 'o'], [70, 46], [82, 62], [106, 64]]);
  const sim = t => { const X = go(t), k = stake(t), c = Math.cos(k.a), s = Math.sin(k.a), g = d => [k.H[0] + c * d, k.H[1] + s * d];
    if (t < 11) { const up = ss((t - 7) / 4), P = r11.P; return { x: X, y: hy(t), t: tk([[0, 4], [4, -14], [7, 16], [11, 8]])(t), hd: tk([[0, 0], [4, 10], [8, -6]])(t), h1: g(2), h2: t < 5 ? [X + 24, 74] : g(6), f1: [mix(16, P[0] + 5, up), mix(LIFT, P[1] + 6, up) + hop(t, 7, 11, 8)], f2: [mix(-17, P[0] - 5, up), mix(LIFT, P[1] + 6, up)] }; }
    if (t <= 48) { const th = tilt(t); return { x: X, y: k.hip[1], t: clamp(th * .6 + tk([[11, 6], [13, 15, 'o'], [15, 2, 'o'], [18, 14], [20, 26], [23, 2], [30, 4], [33, 20, 'o'], [36, 0, 'o'], [41, 8], [45, 16], [47, 26], [48, 18]])(t), -24, 34), hd: tk([[11, 0], [13, -18], [15, 4], [20, -14], [24, 6], [33, -20], [36, 6], [40, -8], [48, 0]])(t), h1: g(1), h2: g(7), f1: [k.P[0] + 4, k.P[1] + 6], f2: [k.P[0] - 6, k.P[1] + 6] }; }
    const fl = ss((t - 48) / 6), P = r48.P; return { x: X, y: hy2(t) + hop(t, 48, 54, 16), t: tk([[48, -3], [54, 26], [57, 14], [62, 27], [63, 28], [64, 2, 'o'], [67, -16, 'o'], [74, 2], [82, 14], [88, 2], [106, 3]])(t), hd: tk([[48, 0], [55, -16], [63, -20], [65, 0], [70, 14], [80, 0], [106, 0]])(t),
      h1: t < 84 ? g(mix(20, 46, clamp((t - 48) / 6, 0, 1))) : g(mix(46, 1, ss((t - 84) / 4))), h2: t < 80 ? g(8) : (p => [mix(p[0], X - 14, ss((t - 80) / 7)), mix(p[1], 74, ss((t - 80) / 7))])(g(8)),
      f1: tk([[48, [P[0] + 4, P[1] + 6]], [54, [132, LIFT], 's'], [64, [132, LIFT]], [68, [126, LIFT]], [80, [126, LIFT]], [84, [112, 12]], [88, [102, LIFT]]])(t), f2: tk([[48, [P[0] - 6, P[1] + 6]], [54, [66, LIFT], 's'], [66, [60, LIFT]], [106, [66, LIFT]]])(t) }; };
  /* after the release the bumper goes after the victim */
  const tipAt = t => { const k = stake(t), d = SH(t) + C(t) + BL; return [k.H[0] + Math.cos(k.a) * d, k.H[1] + Math.sin(k.a) * d]; }, TIP = [tipAt(18), [148, 12], tipAt(45)];
  const aim = (e, H, a, c) => { const t = e.t; if (t < 64 || t > 71 || !e.landed) return [a, c]; const S = 74, k = clamp((71 - t) / 4, 0, 1), dx = e.ox - 6 - H[0], dy = e.oyy + 58 - H[1], w = Math.atan2(dy, dx), d = clamp(Math.hypot(dx, dy) - S - BL + 4, 60, 160); return [mix(a, clamp(w, .3, 1.25), k), mix(c, d, k)]; };
  const upper = (t, H, a, S) => { const T = tube(H[0], H[1], a, .16); T.sec(-6, S * .55, 6.2, 6.2, BLU); T.sec(S * .5, S - 4, 4.8, 4.8, WHT); if (S > 40) { T.patch(6, 11, 6.4, 6.4, YEL[0]); T.patch(S * .55 - 7, S * .55, 7.4, 7.4, YEL[0], 90, -90, YEL[3]); }
    LK.at(H[0], H[1], a, () => { shp([[-4, -13], [5, -11], [4, 13], [-5, 11]], PNK[0], PNK[3]); fill([[-3, -12], [-.5, -11], [-1.5, 11], [-4, 10]], PNK[2]); for (const y of [-7, 0, 7]) ln([[-3.6, y], [3.8, y + .6]], 1.1, PNK[1]); }); };
  const lower = (t, H, a, c, S) => { const sk = clamp(S / 60, .35, 1), T = tube(H[0], H[1], a, .22), P = d => T.at(d, 0, 0);
    T.sec(S - 2, S + c + 6, 3.2, 3.2, STL, 0); coil(P(S + 5), P(S + c), 14 * sk, 6, 5, STL);
    T.sec(S - 9, S + 6, 10 * sk, 12 * sk, RED); bolt(...T.at(S - 2, 0, 0), 3);
    LK.at(...P(S - 1), a, () => { shp([[-5, -19 * sk], [4, -18 * sk], [4, -9 * sk], [-5, -9 * sk]], RUB[0], RUB[3]); shp([[-5, 19 * sk], [4, 18 * sk], [4, 9 * sk], [-5, 9 * sk]], RUB[0], RUB[3]); ln([[-3, 17 * sk], [-3, 10 * sk]], 1.4, RUB[2]); });
    const b = S + c, fo = clamp((t - 5) / 4, 0, 1); // (the fins fold out)
    LK.at(...P(b), a, () => { for (const s of [-1, 1]) { const h = 14 + 15 * fo; shp([[4, s * 8], [-10 * fo + 2, s * h], [2, s * (h + 1)], [26, s * 13]], s > 0 ? YEL[0] : YEL[1], YEL[3]); if (s > 0) ln([[-8 * fo + 3, h - 1], [2, h - .5], [23, 13]], 1.6, YEL[2]); } });
    T.sec(b - 3, b + 5, 11 * sk, 11 * sk, STL); T.sec(b + 5, b + 24, 10 * sk, 17 * sk, RED); T.patch(b + 12, b + 17, 13.2 * sk, 15 * sk, WHT[0]); T.patch(b + 12, b + 17, 13.2 * sk, 15 * sk, WHT[1], -28, -90); T.sec(b + 24, b + 31, 19 * sk, 18 * sk, RUB); T.patch(b + 31, b + 37, 18 * sk, 10 * sk, RUB[0], 90, -90, RUB[3]); T.patch(b + 25, b + 34, 18 * sk, 14 * sk, RUB[2], 62, 44);
    LK.at(...P(b + 14), a, () => { shp([[-9, -2.5], [-11, 3], [6, 3], [9, 0], [6, -3]], YEL[0], YEL[3], 1.4); }); };
  const parts = e => { const t = e.t, k = stake(t), X = -e.x0, L = p => [p[0] - X, p[1]], H = L(k.H); let [a, c] = aim(e, H, k.a, C(t)), S = SH(t);  if (t > 57 && t < 64) { const j = (t % 2 ? 1 : -1) * 1.3; H[1] += j; } return { t, H, a, c, S, L }; };
  return { n: 'Spring Pogo Stake', j: 'ばね跳び杭', hits, end, reach: 260, vy: 15, K: bake(sim, 3, 70), go,
    foe: t => ({ x: tk([[18, 178], [20, 206, 'o'], [31, 210], [38, 212], [45, 200], [54, 212], [62, 218], [64, 214]])(t), y: tk([[18, 0], [21, 8, 'o'], [25, 0, 'i'], [31, 0], [37, 44, 'o'], [45, 34], [48, 0, 'i'], [50, 7], [53, 0], [61, 0], [64, 14]])(t) }),
    bg(e) { const { t, H, a, c, S } = parts(e); if (t > 97) return; if (t < 5) lower(t, H, a, c, S); upper(t, H, a, S); },
    fx(e) { const { t, H, a, c, S, L } = parts(e); if (t >= 5 && t <= 97) { lower(t, H, a, c, S); if (t > 50) { const g = mix(20, 46, clamp((t - 48) / 6, 0, 1)); upper(t, H, a, S); if (t <= 70) glove(H[0] + Math.cos(a) * g, H[1] + Math.sin(a) * g, a); } }
      const at = (x, y) => L([x, y]);
      // take-off and landings
      for (const [f0, x, W] of [[13, 24, 52], [31, 112, 92], [54, 110, 46]]) { const [X] = at(x, 0); jetFloor(X, 1, W, t - f0, f0); jetFloor(X, -1, W, t - f0, f0 + 40); }
      { const [X] = at(112, 0); crack(X, t - 31, 50, 4); }
      { const [X] = at(212, 0); crack(X, t - 48, 34, 9); for (let i = 0; i < 4; i++) puff(X + (i - 1.5) * (18 + (t - 48) * 3), 6, (t >= 48 && t < 60) ? 8 + (t - 48) * .7 : 0, i * 5, clamp((60 - t) / 8, 0, 1), DUST); }
      for (const [f0, W] of [[79, 34], [82, 62]]) for (const d of [-1, 1]) jetFloor(at(152, 0)[0], d, W, t - f0, f0 + d); if (t > 83 && t < 97) { const g = S + c + BL - 2; jet(H[0] + Math.cos(a) * g, H[1] + Math.sin(a) * g, a, 60, 13, t); }
      if (!e.landed && e.hitN === 0) return;
      
      for (let i = 0; i < 3; i++) { const p = at(TIP[i][0], TIP[i][1]); if (Math.abs(e.ox - p[0]) > 95) continue; smack(p[0] + 3, p[1], t - hits[i], i === 1 ? 20 : 26, i === 1 ? 1.2 : -.5); bits(p[0] + 10, p[1], t - hits[i], 3, 3 + i * 7, .8, 1, 24); }
      if (t >= 64) { const g = 74 + c + BL, x = H[0] + Math.cos(a) * g, y = H[1] + Math.sin(a) * g; const q = at(214, 78); if (Math.abs(e.ox - q[0]) < 110) { smack(x, y, t - 64, 27, a); bits(q[0], q[1], t - 64, 7, 41, 1.05, .6); } jetFloor(H[0] - 6, -1, 74, t - 64, 90); }
      if (t >= 58 && t <= 66) wink(e, e.f.move ? { t: sim(t).t + (sim(t).hd || 0) * 0 } : {}, 1); } };
})();

/* ================================================================ b: TOY ROBOT FIST ================================================================ */
const B = (() => {
  const hits = [18, 30, 42, 60], end = 104;
  const go = tk([[0, 0], [6, -3], [12, -8], [15, -11], [18, 14, 'l'], [20, 18, 'o'], [27, 22], [30, 44, 'l'], [33, 50, 'o'], [38, 48], [42, 78, 'i'], [48, 98, 'o'], [52, 96], [59, 84], [60, 78], [65, 62, 'o'], [104, 62]]);
  const W = tk([[0, [16, 86]], [4, [32, 82]], [6, [31, 68], 'o'], [8, [30, 74]], [9, [28, 60], 'o'], [11, [26, 66]], [12, [22, 50], 'o'], [15, [-14, 58]], [18, [40, 64], 'i'], [20, [44, 63]], [24, [10, 60]], [27, [-16, 46]], [30, [44, 68], 'i'], [32, [46, 71]], [36, [0, 66]], [39, [-32, 60]], [42, [38, 70], 'i'], [45, [40, 78], 'o'], [49, [38, 68]], [52, [32, 46], 'i'], [54, [32, 49]], [58, [26, 36]], [60, [30, 44], 'o'], [64, [28, 44]], [70, [26, 58]], [76, [24, 74]]]);
  const ph = tk([[0, -20], [4, 0], [6, -9, 'o'], [8, 0], [9, -14, 'o'], [11, -6], [12, -22, 'o'], [15, -4], [18, 3], [24, -10], [27, -14], [30, 10, 'i'], [33, 11], [36, -70], [39, -160], [42, 14, 'i'], [45, 25, 'o'], [49, 6], [52, -15, 'i'], [54, -10], [58, 34], [59, 36], [60, 46, 'l'], [63, 58], [70, 50], [76, 12]]);
  const ext = tk([[17, 0], [18, 24, 'l'], [21, 24], [25, 0], [29, 0], [30, 24, 'l'], [33, 24], [36, 0], [41, 0], [42, 14, 'l'], [45, 14], [48, 0], [56, 0], [59, -8, 'o'], [60, 46, 'l'], [62, 140, 'o'], [65, 154], [69, 144], [74, 40, 'i'], [76, 0, 'i']]);
  const hy = tk([[0, 64], [6, 56], [12, 50], [15, 48], [18, 53, 'o'], [24, 59], [27, 43], [30, 63, 'o'], [36, 61], [39, 47], [42, 57, 'o'], [48, 50], [52, 40], [58, 35], [60, 50, 'o'], [65, 54]]);
  const lean = tk([[0, 4], [6, 12], [12, 20], [15, -14], [18, 27, 'i'], [20, 28], [24, 6], [27, 16], [30, 12, 'i'], [32, 8], [36, 2], [39, -24], [42, 25, 'i'], [46, -6, 'o'], [49, 12], [52, 30], [58, 18], [60, -8, 'l'], [64, -18]]);
  const f1 = tk([[0, 17], [12, 14], [15, 12], [18, 42, 'l'], [27, 42], [30, 72, 'l'], [39, 72], [42, 108, 'l'], [48, 130, 'o'], [59, 116], [64, 94]]), f2 = tk([[0, -17], [9, -17], [13, -38], [15, -38], [18, -24, 'l'], [26, -24], [30, 6, 'l'], [35, 10], [39, 18], [42, 42, 'l'], [48, 62, 'o'], [58, 56], [62, 34]]);
  const H2 = tk([[0, [20, 88]], [4, [16, 78]], [12, [14, 52]], [15, [6, 62]], [18, [-24, 72], 'i'], [24, [4, 84]], [27, [20, 60]], [30, [-16, 104], 'i'], [34, [0, 92]], [39, [28, 90]], [42, [-30, 74], 'i'], [47, [-20, 100]], [52, [14, 44]], [59, [8, 34]], [60, [4, 50]], [65, [-30, 84], 'o']]);
  const sim = t => { const X = go(t), w = W(t), h = H2(t); return { x: X, y: hy(t), t: lean(t), hd: tk([[0, 0], [12, -14], [15, 10], [18, -16], [27, 8], [30, -16], [39, 16], [42, -12], [52, -22], [59, -16], [62, 14]])(t), h1: [X + w[0], w[1]], h2: [X + h[0], h[1]],
    f1: [f1(t), LIFT + hop(t, 15, 18, 10) + hop(t, 27, 30, 10) + hop(t, 39, 42, 6) + hop(t, 60, 64, 6)], f2: [f2(t), LIFT + hop(t, 9, 13, 8) + hop(t, 26, 30, 7) + hop(t, 35, 39, 4) + hop(t, 58, 62, 4)] }; };
  /* the three modules */
  const rotor = (y, t, k) => { const w = (7 + 17 * Math.abs(Math.cos(t * 1.9))) * k; ln([[0, y], [0, y + 9 * k]], 3, STL[3]); shp([[-w, y + 8 * k], [w, y + 9 * k], [w, y + 12 * k], [-w, y + 11 * k]], WHT[0], WHT[3], 1.2); };
  const sleeve = () => { const T = tube(0, 0, 0, .2); T.sec(-52, -38, 15, 10, STL); T.cap(-52, 12, RUB[1]); shp([[-36, 14], [-46, 30], [-24, 27], [-14, 20]], YEL[0], YEL[3]); ln([[-43, 28], [-25, 25.4]], 1.6, YEL[2]); T.sec(-38, 24, 17, 24, BLU); T.patch(-12, -4, 20, 21, WHT[0]); T.patch(-12, -4, 20, 21, WHT[1], -28, -90); for (let i = 0; i < 3; i++) { const x = 2 + i * 7; shp([[x, -10], [x + 3.6, -10], [x + 3.6, 5], [x, 5]], BLU[1], BLU[3], 1); } bolt(-28, 3, 3); bolt(-28, -8, 2.4); };
  const block = x => { for (const y of [-1, 1]) { const T = tube(0, y * 25, 0, .12); T.sec(18, 48 + x, 3.4, 3.4, STL); T.sec(-14, 20, 6.4, 6.4, y > 0 ? STL : RUB); } const T = tube(0, 0, 0, .2); T.sec(24, 43, 29, 29, YEL); T.patch(30, 35, 29.5, 29.5, RUB[0]); T.patch(30, 35, 29.5, 29.5, RUB[2], 58, 40); bolt(38, 14, 3); bolt(38, -10, 3); };
  const fist = () => { const T = tube(0, 0, 0, .2); T.sec(0, 9, 20, 23, RUB); shp([[7, -24], [6, 22], [11, 29], [35, 30], [40, 24], [40, -26], [34, -30], [12, -29]], RED[0], RED[3], 2.2); fill([[8, -23], [12, -28], [34, -29], [39, -25], [39, -14], [9, -14]], RED[1]); fill([[12, 27], [34, 28], [37, 24], [13, 22.5]], RED[2]);
    for (let i = 0; i < 4; i++) { const y = 21 - i * 13.4; shp([[32, y + 6], [35, y + 7.6], [50, y + 6.6], [53, y + 3], [53, y - 3.4], [49, y - 5.6], [32, y - 5.6]], i < 3 ? RED[0] : RED[1], RED[3], 1.6); fill([[36, y + 6], [49, y + 5.2], [51, y + 3], [36, y + 3.4]], i < 3 ? RED[2] : RED[0]); shp([[50.4, y + 4], [55, y + 3], [55, y - 2.6], [50.4, y - 3.8]], WHT[0], WHT[3], 1.2); }
    shp([[12, -2], [14, 8], [33, 10], [41, 4], [40, -5], [30, -8], [14, -9]], YEL[0], YEL[3], 1.8); fill([[14, -3], [30, -3], [39, -4], [29.5, -7.4], [15, -8.2]], YEL[1]); fill([[16, 6.4], [32, 8.2], [37, 5], [17, 4]], YEL[2]); bolt(19, 0, 2.6); };
  /* the zigzag spring: a real lattice of flat bars on pivots */
  const lattice = L => { const n = 5, x0 = 42, c = Math.max(3, L / n), h = Math.sqrt(Math.max(30, 38 * 38 - c * c)) / 2; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const a = [x0 + c * i, -s * h], b = [x0 + c * (i + 1), s * h], w = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / w * 3.4, ny = (b[0] - a[0]) / w * 3.4; shp([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], s > 0 ? YEL[0] : YEL[1], YEL[3], 1.4); if (s > 0) ln([[a[0] + nx * .4, a[1] + ny * .4], [b[0] + nx * .4, b[1] + ny * .4]], 1.4, YEL[2]); }
    for (let i = 0; i <= n; i++) for (const s of [-1, 1]) bolt(x0 + c * i, s * h, 2.6); };
  const Z = .84, DOCK = [6, 9, 12], OFF = [82, 79, 76];
  const gaunt = (e, t, w, a, x) => { const J = e.J, pk = [J.sh[0] - 16, J.sh[1] - 10], sp = clamp((t - 65) / 3, 0, 1);
    const mod = (i, fn, cx, top) => { const k0 = clamp((t - (DOCK[i] - 7)) / 7, 0, 1), k1 = t - OFF[i]; if (k0 <= 0) return; const c = Math.cos(a) * Z, s = Math.sin(a) * Z, tx = w[0] + c * cx, ty = w[1] + s * cx;
      if (k0 >= 1) { const u = Math.max(0, k1), X = tx + u * (11 - i * 2.5) - u * u * .6, Y = ty + u * 2 + u * u * .95, r = a * clamp(1 - u / 6, 0, 1) + clamp(u / 8, 0, 1) * .16; if (Y > 520) return; return LK.at(X, Y, r, () => { ctx.scale(Z, Z); if (sp > 0) rotor(top, t + i, sp); ctx.translate(-cx, 0); fn(); }); } // (free: each part flies home on its own rotor)
      const q = ss(k0), n = 1 - q, bz = (p0, p1, p2, p3) => n * n * n * p0 + 3 * n * n * q * p1 + 3 * n * q * q * p2 + q * q * q * p3, x1 = bz(pk[0] - 16, -34, tx + 150, tx), y1 = bz(pk[1] + 10, 300, 96, ty); LK.at(x1, y1, a * q + (1 - q) * (i % 2 ? -.5 : .4), () => { rotor(top, t + i, clamp((1 - q) * 5, 0, 1)); ctx.translate(-cx, 0); fn(); }, Z * (.3 + .7 * Math.min(1, q * 1.6))); };
    if (x > 30) LK.at(w[0], w[1], a, () => lattice(x), Z); mod(0, sleeve, -8, 23); mod(1, () => block(Math.min(x, 26)), 30, 29); mod(2, () => LK.at(43 + x, 0, 0, fist), 66 + x, 30); };
  const aim = (e, w, a, x) => { const t = e.t; if (t < 60 || t > 73 || !e.landed) return [a, x]; const k = clamp((73 - t) / 4, 0, 1), dx = e.ox - 4 - w[0], dy = e.oyy + 56 - w[1], d = clamp((Math.hypot(dx, dy) - 84) / Z, 8, 158); return [mix(a, clamp(Math.atan2(dy, dx), .35, 1.2), k), mix(x, d, k)]; };
  return { n: 'Toy Robot Fist', j: '合体パンチ', hits, end, reach: 260, vy: 15, K: bake(sim, 3, 66), go,
    foe: t => ({ x: tk([[18, 182], [21, 200, 'o'], [30, 208], [33, 224, 'o'], [42, 226], [47, 236, 'o'], [50, 232], [58, 200], [60, 196]])(t), y: tk([[18, 0], [42, 0], [46, 36, 'o'], [50, 0, 'i'], [51.5, 6], [53, 0], [58, 0], [60, 12]])(t) }),
    bg(e) { const t = e.t, X = -e.x0; if (t >= 42 && t < 60) for (let i = 0; i < 4; i++) { const b = t - 42 - i * 1.6; if (b > 0) puff(100 + i * 9 - X, 5 + b * .7, (7 + b * .8) * clamp((14 - b) / 5, 0, 1), 20 + i, clamp((14 - b) / 7, 0, 1), DUST); } },
    fx(e) { const t = e.t, X = -e.x0, w0 = W(t), dg = go(t) - X, w = [w0[0] + dg, w0[1]]; let a = ph(t) * RAD, x = ext(t); if (t > 53 && t < 60) w[1] += (t % 2 ? 1.4 : -1.2); if (t > 66) w[1] += Math.sin(t * .8) * 2; [a, x] = aim(e, w, a, x); const c = Math.cos(a) * Z, s = Math.sin(a) * Z, P = (d, n) => [w[0] + c * d - s * n, w[1] + s * d + c * n];
      const J = tk([[14, 0], [17, 30], [21, 10], [24, 0], [26, 0], [29, 34], [33, 10], [37.4, 0], [39, 92], [40, 70], [41, 18], [42, 92], [44, 92], [48, 0]])(t); if (J > 3) { const n = P(-52, 0); jet(n[0], n[1], a + Math.PI, J, 13, t); }
      gaunt(e, t, w, a, x);
      for (let i = 0; i < 3; i++) { const b = t - DOCK[i]; if (b >= 0 && b < 5) { const p = P(i * 28 - 8, -26); smack(p[0], p[1], b, 11, -1.6); } } // (each part snaps home)
      { const k = t - 52; crack(150 - X, k, 26, 5); for (const d of [-1, 1]) if (k >= 0 && k < 13) puff(150 - X + d * (14 + k * 3), 5, 8 + k * .5, 31 + d, clamp((13 - k) / 7, 0, 1), DUST); if (k >= 1 && k < 24) bits(150 - X, 10, k, 3, 66, .55, 1, 22); }
      for (const f0 of [18, 30]) { const b = t - f0; if (b >= 0 && b < 7) for (const q of [-1, 1]) { const p = P(-16 - b * 4, q * 27); puff(p[0], p[1], 4 + b * 1.4, f0 + q, clamp((7 - b) / 4, 0, 1)); } } // (the pistons breathe out)
      const hp = [[166, 64], [196, 78], [212, 86]]; for (let i = 0; i < 3; i++) { const p = [hp[i][0] - X, hp[i][1]]; if (Math.abs(e.ox - p[0]) > 95) continue; smack(p[0], p[1], t - hits[i], i === 2 ? 30 : 23, i === 2 ? .8 : 0); bits(p[0] + 22, p[1] - 12, t - hits[i], i === 2 ? 4 : 2, 14 + i * 9, .7, .4, 16); }
      if (t >= 60) { const p = P(43 + x + 52, 0); if (e.landed) { smack(p[0], p[1], t - 60, 27, 1.1); bits(188 - X, 70, t - 60, 7, 53, 1.05, .7); } jetFloor(44 - X, -1, 60, t - 60, 77); } } };
})();

/* ================================================================ c: ROCKET MALLET ================================================================ */
const M = (() => {
  const hits = [18, 30, 42, 64], end = 108, HL = 92, REL = 70, V3 = (a, b, k) => { const v = a.map((x, i) => mix(x, b[i], k)), L = Math.hypot(...v) || 1; return v.map(x => x / L); };
  const go = tk([[0, 0], [12, -8], [18, 18, 's'], [30, 44, 'l'], [42, 70, 'l'], [50, 90, 'o'], [55, 90], [61, 82], [64, 98, 'l'], [68, 104, 'o'], [108, 104]]);
  const phi = tk([[11, 205], [13, 200], [18, 35, 'i'], [20, 14, 'l'], [30, -322, 's'], [32, -346, 'l'], [42, -696, 's'], [44, -716, 'l'], [50, -897, 'o'], [54, -900]]), eps = tk([[12, 8], [18, 0], [26, 0], [30, 13], [34, 4], [42, -9], [46, -4], [50, -20]]);
  const beta = tk([[50, 200], [54, 194], [60, 112], [61, 108], [64, 351, 'i'], [66, 412, 'l'], [70, 452, 'o']]), T = tk([[50, .1], [56, .95], [61, .95], [62.6, .55], [64, 1]]);
  const spinG = t => { const p = phi(t) * RAD; return [6 + Math.cos(p) * 24, 62 - Math.sin(p) * 3 + 8 * clamp(1 - Math.abs(t - 30) / 5, 0, 1) - 8 * clamp(1 - Math.abs(t - 42) / 5, 0, 1)]; };
  const G0 = tk([[0, [10, 84]], [4, [-6, 74]], [12, [-16, 66]]]), G1 = tk([[49, [-18, 58]], [54, [-16, 58]], [60, [-12, 98]], [61, [-12, 98]], [62.6, [8, 82], 'i'], [64, [32, 66], 'l'], [66, [32, 94], 'o'], [70, [22, 122]]]);
  const st = t => { // grip, the way the handle points, the way the head flies (z = toward us)
    const p = phi(t) * RAD, q = eps(t) * RAD, sv = [Math.cos(p) * Math.cos(q), Math.sin(q), Math.sin(p) * Math.cos(q)], sa = [Math.sin(p), 0, -Math.cos(p)];
    if (t < 13) { const k = ss((t - 8) / 5); return { G: G0(t).map((v, i) => mix(v, spinG(t)[i], k)), v: V3([-.9, .43, .05], sv, k), a: V3([.5, .84, .2], sa, k) }; }
    if (t < 46) return { G: spinG(t), v: sv, a: sa };
    const b = beta(t) * RAD, c = T(t), d = Math.sqrt(Math.max(0, 1 - c * c)), gv = [Math.cos(b), Math.sin(b) * c, -Math.sin(b) * d], ga = [-Math.sin(b), Math.cos(b) * c, -Math.cos(b) * d], k = ss((t - 48) / 5), kg = ss((t - 45) / 4); return { G: G1(t).map((v, i) => mix(spinG(t)[i], v, kg)), v: V3(sv, gv, k), a: V3(sa, ga, k) }; };
  const pr = v => [v[0], v[1] - .22 * v[2]];
  const hy = tk([[0, 64], [6, 58], [12, 47], [18, 58, 'o'], [24, 54], [30, 66], [36, 56], [42, 44], [48, 50], [54, 55], [60, 62], [61, 60], [62.6, 44, 'i'], [64, 54, 'o'], [67, 65]]);
  const sim = t => { const X = go(t), s = st(t), v = pr(s.v), sp = clamp((t - 13) / 4, 0, 1) * clamp((48 - t) / 4, 0, 1), c = Math.cos(phi(t) * RAD), z = Math.sin(phi(t) * RAD), g = d => [X + s.G[0] + v[0] * d, s.G[1] + v[1] * d];
    const still1 = tk([[0, 17], [8, 17], [12, 20], [46, 104], [50, 120, 'o'], [55, 112], [60, 106], [62, 106], [64, 128, 'l']])(t), still2 = tk([[0, -17], [4, -17], [9, -36], [12, -36], [46, 62], [50, 72, 'o'], [55, 66], [61, 64], [64, 68], [68, 84]])(t);
    return { x: X, y: hy(t), t: mix(tk([[0, 4], [5, -8], [12, 14], [46, -8], [49, -16], [51, 14], [53, -10], [56, 6], [60, -16], [61, -18], [64, 20, 'i'], [67, -8, 'o'], [70, -10]])(t), -13 * c + 3 + 30 * clamp(1 - Math.abs(t - 42) / 5, 0, 1) - 6 * clamp(1 - Math.abs(t - 30) / 5, 0, 1), sp), hd: mix(tk([[0, 0], [12, -8], [46, 6], [49, 24], [51, -22], [53, 18], [56, -8], [61, 12], [64, -14], [69, 14]])(t), 10 * c, sp),
      h1: g(5), h2: g(-7), f1: [mix(still1, X + 6 + (21 + 20 * clamp(1 - Math.abs(t - 42) / 5, 0, 1)) * c, sp), LIFT + sp * Math.max(0, z) * 9 + hop(t, 61, 64, 9)], f2: [mix(still2, X + 6 - (21 + 20 * clamp(1 - Math.abs(t - 42) / 5, 0, 1)) * c, sp), LIFT + sp * Math.max(0, -z) * 9 + hop(t, 4, 9, 7) + hop(t, 64, 68, 5)] }; };
  /* the mallet, part by part: s = where it is; part(i, fn, centre) decides how a part is placed */
  const build = (t, s, F, part) => { const v = pr(s.v), a2 = pr(s.a), G = s.G, L = Math.hypot(v[0], v[1]) || 1, va = Math.atan2(v[1], v[0]), C = [G[0] + v[0] * HL, G[1] + v[1] * HL], aa = Math.atan2(a2[1], a2[0]), az = clamp(s.a[2], -.95, .95);
    const handle = () => { const z = clamp(s.v[2], -.9, .9) * .3, T2 = tube(G[0], G[1], va, z), k = L / Math.sqrt(1 - z * z); T2.sec(-20 * k, -14 * k, 7, 7, PNK); T2.sec(-14 * k, 12 * k, 5, 5, RUB); T2.sec(12 * k, (HL - 24) * k, 5, 5, WHT); for (const d of [26, 40, 54]) T2.patch(d * k, (d + 6) * k, 5.2, 5.2, BLU[0]); T2.sec((HL - 34) * k, (HL - 24) * k, 9, 10, STL); };
    const T3 = tube(C[0], C[1], aa, az), drum = () => { T3.sec(-34, 34, 30, 30, RED); T3.patch(-7, 7, 30.6, 30.6, WHT[0], 90, -90, RED[3]); T3.patch(-7, 7, 30.6, 30.6, WHT[1], -28, -90); if (Math.abs(az) < .8) for (const x of [-22, 21]) bolt(...T3.at(x, 30, 8), 3.4); }, fcap = () => { T3.sec(34, 45, 32, 32, YEL); T3.sec(45, 54, 27, 25, RUB); if (az > .05) { T3.cap(54, 25, RUB[0], RUB[3]); T3.cap(54, 19, PNK[0], PNK[3]); T3.cap(54, 12, WHT[0], PNK[3]); T3.cap(54, 5, STL[1], STL[3]); } }, bcap = () => { T3.sec(-46, -34, 26, 32, YEL); if (az < -.05) { T3.cap(-46, 26, YEL[1], YEL[3]); for (let i = 0; i < 6; i++) { const q = T3.at(-46, 21, i * 60 + 20); bolt(q[0], q[1], 2.4); } } }, noz = () => { T3.sec(-64, -46, 17, 12, STL); if (az < -.05) { T3.cap(-64, 17, STL[1], STL[3]); T3.cap(-64, 12, '#1a1428'); } };
    const fl = () => { if (F > 4) { const n = T3.at(-62, 0, 0); jet(n[0], n[1], aa + Math.PI, F * Math.max(.45, Math.hypot(a2[0], a2[1])), 17, t); } };
    const head = () => { const Q = [() => { fl(); part(4, noz, T3.at(-54, 0, 0)); }, () => part(3, bcap, T3.at(-40, 0, 0)), () => part(1, drum, C), () => part(2, fcap, T3.at(44, 0, 0))]; if (az < 0) Q.reverse(); Q.forEach(q => q()); }, H = () => part(0, handle, [G[0] + v[0] * 34, G[1] + v[1] * 34]);
    if (s.v[2] > 0) { H(); head(); } else { head(); H(); } return { va, v, G }; };
  const PARTS = [[-1, 4, [-30, 60]], [2, 7, [-60, 90]], [4, 9, [20, 110]], [5, 10, [-90, 10]], [7, 12, [-70, -10]]]; // handle, drum, front cap, back cap, nozzle
  const put = (x, y, r, k, c, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(k, k); ctx.translate(-c[0], -c[1]); fn(); ctx.restore(); };
  const flameLen = tk([[8, 0], [9, 16], [10, 0], [12, 22], [13, 8], [14, 60], [44, 60], [47, 24], [49, 10], [50, 0], [51.5, 14], [52.5, 0], [60, 0], [61, 40], [62, 84], [66, 80], [69, 0]]);
  const mallet = (t, J) => { const s = st(t), pk = [J.sh[0] - 16, J.sh[1] - 12];
    const r = build(t, s, flameLen(t), (i, fn, c) => { const [t0, t1, d] = PARTS[i], k = clamp((t - t0) / (t1 - t0), 0, 1); if (k <= 0) return; if (k >= 1) return fn(); const q = ei(k), w = 1 - q; put(mix(pk[0], c[0], q) + d[0] * 4 * q * w, mix(pk[1], c[1], q) + d[1] * 3.2 * q * w, w * (i % 2 ? 2.4 : -2), .25 + .75 * q, c, fn); });
    for (const d of [5, -7]) glove(r.G[0] + r.v[0] * d, r.G[1] + r.v[1] * d, r.va); };
  /* over-wound: the head comes apart, the pieces drop, bounce and roll */
  const FALL = [[-3.8, 2, .10, 8, 0], [-4.4, 6, .07, 30, 90], [-6.6, 7, .24, 30, 40], [1.9, 7.5, -.2, 30, -30], [3.4, 9, -.3, 14, 10]];
  const wreck = (t, X) => { const b = t - REL, s0 = st(REL), s = { ...s0, G: [s0.G[0] + go(REL) - X, s0.G[1]] }, g = .95; if (t > end) return;
    build(REL, s, 0, (i, fn, c) => { const [vx, vy, w, R] = FALL[i], T1 = (vy + Math.sqrt(vy * vy + 2 * g * Math.max(1, c[1] - R))) / g, v2 = 6, T2 = 2 * v2 / g; let x = c[0] + vx * b, y = c[1] + vy * b - g * b * b / 2, r = w * b; if (b > T1) { const u = b - T1; x = c[0] + vx * T1 + vx * .55 * Math.min(u, T2 + 6); y = R + (u < T2 ? v2 * u - g * u * u / 2 : 0); r = w * T1 + w * .5 * Math.min(u, T2); } const k = clamp((102 - i - t) / 7, 0, 1); if (b > T1 && b < T1 + 9) for (const d of [-1, 1]) puff(c[0] + vx * T1 + d * (R * .7 + (b - T1) * 2), 4, 7, i * 5 + d, clamp((T1 + 9 - b) / 6, 0, 1), DUST); if (k > 0) put(x, mix(3, y, k), r, k, c, fn); if (k > 0 && k < 1) puff(x, R * .5, 13 * (1.2 - k), i * 7, k); }); };
  const front = t => { if (t < 13) return false; if (t >= 57 && t < 62) return false; const s = st(t); return s.v[2] > .12 || s.v[0] > .45 || t >= 62; };
  /* the exhaust: a ragged ring of flame along the way the nozzle has come */
  const ring = (t, fr) => { if (t < 14 || (t > 48 && t < 62) || t > 69) return; const X = go(t), N = 18, len = t < 50 ? 7.5 * clamp((t - 13) / 4, 0, 1) * clamp((49 - t) / 4, 0, 1) : clamp(t - 61, 0, 3) * clamp((69 - t) / 4, 0, 1), p = []; if (len < .4) return;
    for (let i = 0; i <= N; i++) { const q = t - len * (1 - i / N), s = st(q), v = pr(s.v), a = pr(s.a); p.push([go(q) - X + s.G[0] + v[0] * HL - a[0] * 60, s.G[1] + v[1] * HL - a[1] * 60, front(q) ? 1 : 0]); }
    for (const [k, c, sd] of [[1, '#d9441c', 1], [.62, '#ff9d22', 4], [.28, '#fff0ba', 7]]) for (let i = 0; i < N; ) { if (p[i][2] !== fr) { i++; continue; } let j = i; while (j < N && p[j][2] === fr) j++; const A = [], B2 = []; for (let m = i; m <= j; m++) { const a = p[Math.max(0, m - 1)], b = p[Math.min(N, m + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, h = 15 * k * (m / N) * (.65 + .7 * rnd(m * 3 + sd + (t | 0))) * (m % 2 ? 1.25 : .7); A.push([p[m][0] + nx * h, p[m][1] + ny * h]); B2.push([p[m][0] - nx * h * .9, p[m][1] - ny * h * .9]); } if (A.length > 1) fill(A.concat(B2.reverse()), c); i = j; } };
  const star = (x, y, r, a) => LK.at(x, y, a, () => { const q = []; for (let j = 0; j < 10; j++) { const th = j / 10 * TAU + .3, l = j % 2 ? r * .46 : r; q.push([Math.cos(th) * l, Math.sin(th) * l]); } shp(q, YEL[0], YEL[3], 1.6); fill([[0, 0], q[1], q[2], q[3]], YEL[2]); });
  const dizzy = (e, fr) => { const t = e.t; if (t < 47 || t > 58) return; const k = clamp((t - 47) / 2, 0, 1) * clamp((58 - t) / 2, 0, 1), h = e.J.head; for (let i = 0; i < 3; i++) { const a = t * .5 + i * 2.1, z = Math.sin(a); if ((z > 0 ? 1 : 0) !== fr) continue; star(h[0] + Math.cos(a) * 25, h[1] + 24 - z * 5, 6.5 * k * (1 + z * .15), a); } };
  return { n: 'Rocket Mallet', j: '噴射ハンマー', hits, end, reach: 260, vy: 15, K: bake(sim, 3, REL), go,
    foe: t => ({ x: tk([[18, 174], [21, 188, 'o'], [30, 200], [33, 214, 'o'], [42, 226], [47, 242, 'o'], [52, 240], [61, 224], [64, 218]])(t), y: tk([[18, 0], [42, 0], [46, 24, 'o'], [50, 0, 'i'], [62, 0], [64, 30]])(t) }),
    bg(e) { const t = e.t, X = -e.x0; ring(t, 0); dizzy(e, 0); if (t <= REL) { if (!front(t)) mallet(t, e.J); } else wreck(t, X);
      for (let i = 0; i < 5; i++) { const b = t - 44 - i * 1.3; if (b > 0 && b < 14) puff(24 + i * 10 - X + 40, 5 + b * .8, 8 + b * .8, 50 + i, clamp((14 - b) / 7, 0, 1), DUST); } },
    fx(e) { const t = e.t, X = -e.x0; ring(t, 1); dizzy(e, 1); if (t <= REL && front(t)) mallet(t, e.J);
      for (const [f0, x, y] of [[4, -50, 104], [7, -88, 118], [10, -96, 120]]) { const b = t - f0; if (b >= 0 && b < 5) smack(x - X, y, b, 11, 2); }
      for (let i = 0; i < 3; i++) if (t >= 14 + i * 12 && t < 27 + i * 12) for (const d of [-1, 1]) jetFloor(18 + i * 26 - X, d, 40, t - 14 - i * 12, i * 7 + d);
      const hp = [[152, 58], [180, 80], [206, 46]]; for (let i = 0; i < 3; i++) { const p = [hp[i][0] - X, hp[i][1]]; if (Math.abs(e.ox - p[0]) > 95) continue; smack(p[0] + 6, p[1] + 8, t - hits[i], i === 2 ? 29 : 24, .1); bits(p[0], p[1], t - hits[i], i === 2 ? 5 : 3, 24 + i * 11, .85, 1, 24); }
      if (t >= 64) { const p = [212 - X, 108]; if (e.landed) { smack(p[0], p[1], t - 64, 34, 1.4); bits(p[0], p[1] - 20, t - 64, 9, 83, 1.15, .4); } crack(206 - X, t - 64, 40, 8); }
      if (t > REL) bits(go(REL) - X + 14, 205, t - REL, 5, 95, .7, .2, 30); } };
})();

LV1.mirai = { a: A, b: B, c: M };
})();
