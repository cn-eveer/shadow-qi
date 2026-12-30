'use strict';
/* TANAKA, Lv1 candidates: a swivel chair, a giant approval stamp, a jammed copier. Real office furniture, drawn seriously; the comedy is in the acting.
   Everything is laid out in WORLD px from the press point (x forward, y up) and every pose is baked per frame from hip, feet and hands (two-bone reach), so feet stay planted and hands stay on the props. */
(() => {
const { mix, clamp, eo, ei, ss, rnd, RAD } = LK, DEG = 180 / Math.PI, sin = a => Math.sin(a * RAD), cos = a => Math.cos(a * RAD);
const cl = k => clamp(k, 0, 1), ramp = (t, a, b) => cl((t - a) / (b - a));
const EASE = { s: ss, o: eo, i: ei, l: k => k, b: k => LK.back(k), q: k => 1 - Math.pow(1 - k, 1.7) };
/* keyed values: [[t, value | [values], ease], ...] */
const at = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const k = EASE[K[i][2] || 's']((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])), a = K[i - 1][1], b = K[i][1]; return Array.isArray(a) ? a.map((v, j) => mix(v, b[j], k)) : mix(a, b, k); } return K[K.length - 1][1]; };

/* ---------- the body ---------- */
const near = (a, ref) => a + 360 * Math.round((ref - a) / 360);
const reach = (dx, dy, L1, L2, s, ref) => { const D = clamp(Math.hypot(dx, dy), Math.abs(L1 - L2) + 2, L1 + L2 - .25), A = Math.atan2(dx, -dy) * DEG, p = Math.acos(clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1)) * DEG, q = Math.acos(clamp((L2 * L2 + D * D - L1 * L1) / (2 * L2 * D), -1, 1)) * DEG, u = near(A + s * p, ref); return [u, u - s * (p + q)]; }; // s = 1: a knee, -1: an elbow
/* rows: [t, { x, y: hip, t: lean, hd, f1, f2: feet, a1, a2: arm angles }, ease]; hands(t, shoulder) -> { h1: [x, y, weight], h2: ... } */
function bake(n0, rows, hands) { const R = rows.map((r, i) => { rows[i][1] = { ...(i ? rows[i - 1][1] : {}), ...r[1] }; return rows[i]; }), E = R[R.length - 1][0], F = [];
  for (let t = n0; t <= E; t++) { let i = R.findIndex(r => t < r[0]); if (i < 0) i = R.length; const A = R[Math.max(0, i - 1)], B = R[Math.min(R.length - 1, i)], k = A === B ? 0 : EASE[B[2] || 's']((t - A[0]) / (B[0] - A[0])), a = A[1], b = B[1], m = q => Array.isArray(a[q]) ? a[q].map((v, j) => mix(v, b[q][j], k)) : mix(a[q] || 0, b[q] || 0, k);
    const x = m('x'), T = m('t'), foot = q => { const f = m(q), d = Math.abs(b[q][0] - a[q][0]); if (d > 12 && a[q][1] < 7 && b[q][1] < 7) f[1] += Math.sin(Math.PI * k) * Math.min(13, d * .22); f[0] = clamp(f[0], x - 71, x + 71); return f; }, f1 = foot('f1'), f2 = foot('f2'); let y = m('y');
    for (const f of [f1, f2]) if (f[1] < 9 && y < 86) y = Math.min(y, f[1] + Math.sqrt(Math.max(0, 5270 - (f[0] - x) ** 2)));
    const l1 = reach(f1[0] - x, f1[1] - y, 36, 37, 1, 40), l2 = reach(f2[0] - x, f2[1] - y, 36, 37, 1, 10), sh = [x + 48 * sin(T), y + 48 * cos(T)], a1 = m('a1'), a2 = m('a2'), G = hands ? hands(t, sh) || {} : {};
    for (const [q, h] of [[a1, G.h1], [a2, G.h2]]) if (h && h[2] > 0) { const w = Math.min(1, h[2]), r = reach(h[0] - sh[0], h[1] - sh[1], 25, 24, -1, q[0]); q[1] = mix(q[1], near(r[1], q[1]), w); q[0] = mix(q[0], r[0], w); }
    F.push({ t, x, y, sh, p: LK.P(T, a1[0], a1[1], a2[0], a2[1], l1[0], l1[1], l2[0], l2[1], { hd: a.hd == null ? clamp(-T * .75, -30, 24) : m('hd') }) }); }
  const K = F.map((f, i) => [f.t, i === 0 || i === F.length - 1 ? f.p : { ...f.p, hu: f.y }]), x0 = F[0].x;
  const fr = t => F[clamp(Math.round(t) - n0, 0, F.length - 1)], X = t => t <= n0 ? x0 * ss(t / n0) : t >= E ? F[F.length - 1].x : fr(t).x;
  const arm = (f, u, l) => { const e = [f.sh[0] + 25 * sin(u), f.sh[1] - 25 * cos(u)]; return [e, [e[0] + 24 * sin(l), e[1] - 24 * cos(l)]]; };
  const J = t => { const f = fr(t), [e1, h1] = arm(f, f.p.a1u, f.p.a1l), [e2, h2] = arm(f, f.p.a2u, f.p.a2l), a = f.p.t + f.p.hd; return { x: f.x, y: f.y, sh: f.sh, e1, h1, e2, h2, t: f.p.t, head: [f.sh[0] + 18 * sin(a), f.sh[1] + 18 * cos(a)] }; };
  return { K, X, J, E }; }

/* ---------- materials: no outlines of ink, a darker side, a lit edge ---------- */
const EDGE = '#141722';
const F = (p, c, w) => { LK.path(p, true); if (w) { ctx.strokeStyle = EDGE; ctx.lineWidth = w; ctx.stroke(); } ctx.fillStyle = c; ctx.fill(); };
const curveS = (p, c, w) => { const n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(p[n - 1], p[0]); ctx.beginPath(); ctx.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(p[i], p[(i + 1) % n]); ctx.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]); } ctx.closePath(); if (w) { ctx.strokeStyle = EDGE; ctx.lineWidth = w; ctx.stroke(); } ctx.fillStyle = c; ctx.fill(); };
const rr = (x0, y0, x1, y1, r, c, w) => { ctx.beginPath(); ctx.roundRect(x0, y0, x1 - x0, y1 - y0, r); if (w) { ctx.strokeStyle = EDGE; ctx.lineWidth = w; ctx.stroke(); } ctx.fillStyle = c; ctx.fill(); };
const L = LK.line, dot = (x, y, r, c) => { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, 7); ctx.fillStyle = c; ctx.fill(); };
const put = (x, y, a, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a * RAD); fn(); ctx.restore(); };
const fade = LK.alpha;
const shade = (x, w, k = 1) => fade(.34 * k, () => { ctx.beginPath(); ctx.ellipse(x, 1, Math.max(1, w), 5, 0, 0, 7); ctx.fillStyle = '#0a0710'; ctx.fill(); });
/* a sheet of paper (tw = how far it is turned); fig: the flattened man is printed on it */
const sheet = (x, y, a, w, tw, fig) => put(x, y, a, () => { const c = Math.cos(tw), h = w * 1.36 * (.16 + .84 * Math.abs(c)); F([[-w / 2, -h / 2], [w / 2, -h / 2 + 1], [w / 2 - 1, h / 2], [-w / 2 + 1, h / 2 - 1]], c > 0 ? '#f3efe4' : '#cfccd0');
  if (h > 8 && c > 0) { if (fig) { ctx.save(); ctx.scale(w / 30, h / 41); F([[-5, -2], [-5, 7], [-13, 12], [-11, 14.5], [-3, 11], [3, 11], [11, 14.5], [13, 12], [5, 7], [5, -2], [9, -15], [5, -16], [0, -4], [-5, -16], [-9, -15]], '#5b6070'); dot(0, 14.6, 3.6, '#5b6070'); ctx.restore(); } else { L([[-w * .32, h * .24], [w * .3, h * .24]], 1.1, '#8a8fa2'); L([[-w * .32, 0], [w * .24, 0]], 1.1, '#8a8fa2'); L([[-w * .32, -h * .24], [w * .02, -h * .24]], 1.1, '#8a8fa2'); } } });
/* sheets thrown out of a point: a = age, dir / spr in degrees */
const papers = (a, x, y, n, seed, o = {}) => { const life = o.life || 34; if (a < 0 || a > life) return; for (let i = 0; i < n; i++) { const an = (o.dir ?? 60) + (rnd(seed + i) - .5) * (o.spr || 110), v = (o.v || 11) * (.55 + rnd(seed + i + 31) * .7), d = (1 - Math.pow(.9, a)) / .1, px = x + cos(an) * v * d + Math.sin(a * .21 + i * 2) * Math.min(9, a * .5), py = Math.max(5, y + sin(an) * v * d - .055 * a * a * (1 + rnd(seed + i + 7) * .5)), fl = py <= 5; fade(cl((life - a) / 7), () => sheet(px, py, fl ? 4 * (i % 3) : a * (i % 2 ? 5 : -6) + i * 50, (o.w || 13) * (.85 + rnd(i + seed) * .3), fl ? 1.35 : a * .24 + i, o.fig)); } };
const dust = (a, x, n, seed, o = {}) => { const life = o.life || 16; if (a < 0 || a > life) return; const k = eo(a / life); for (let i = 0; i < n; i++) { const d = o.dir ? o.dir : i % 2 ? 1 : -1, r = (o.r || 9) * (.5 + rnd(seed + i) * .6) * (.6 + k * .9), X = x + d * (8 + (o.v || 46) * k * (.35 + rnd(seed + i + 9) * .8)), Y = r * .6 + k * 12 * rnd(seed + i + 3); fade((1 - a / life) * .5, () => curveS([[X - r, Y - r * .5], [X - r * .7, Y + r * .5], [X, Y + r * .8], [X + r * .8, Y + r * .4], [X + r, Y - r * .5]], i % 3 ? '#a08a8c' : '#c4b0ac')); } };
/* small solid bits: chips, sparks (stretched along their way), drops */
const bits = (a, x, y, n, seed, cols, o = {}) => { const life = o.life || 15; if (a < 0 || a > life) return; for (let i = 0; i < n; i++) { const an = ((o.dir ?? 40) + (rnd(seed + i) - .5) * (o.spr || 120)) * RAD, v = (o.v || 9) * (.45 + rnd(seed + i + 17) * .8), vx = Math.cos(an) * v, vy = Math.sin(an) * v, g = o.g || .42, X = x + vx * a, Y = y + vy * a - g * a * a * .5; if (Y < 1) continue; const w = vy - g * a, s = Math.hypot(vx, w) || 1, z = (o.s || 3) * (.6 + rnd(seed + i + 5) * .8) * (1 - .6 * a / life), q = o.long || 1.2; ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.atan2(w, vx) + (o.spin ? a * .4 + i : 0)); LK.path([[-z * q * 1.6, 0], [0, z * .62], [z * q, z * .3], [z * q, -z * .3], [0, -z * .62]], true); ctx.fillStyle = cols[i % cols.length]; ctx.fill(); ctx.restore(); } };
/* the contact itself: hard splinters of light, five frames */
const crack = (a, x, y, R, dir, seed, c = '#fff6e2', c2 = '#ffc777') => { if (a < 0 || a > 6) return; const g = eo((a + 1.6) / 4), f = cl((a - 1.5) / 5); for (let i = 0; i < 9; i++) { const an = dir + (i - 4) * 40 + (rnd(seed + i) - .5) * 24, l = R * (.65 + rnd(seed + i + 4) * .6) * (Math.abs(i - 4) < 2 ? 1.3 : .8), w = R * .11 * (1 - f); put(x, y, an, () => { F([[l * mix(.1, .8, f), 0], [l * mix(.35, .9, f), w], [l * g * 1.25, 0], [l * mix(.35, .9, f), -w]], i % 2 ? c2 : c); }); } };
const smear = (P, w, c, al) => fade(al, () => LK.stroke(P, u => w * Math.pow(u, 1.3), c));
const sweat = (J, t, n = 2) => { for (let i = 0; i < n; i++) { const a = (t + i * 7) % 15, x = J.head[0] - 13 - a * 1.7 - i * 3, y = J.head[1] + 8 + i * 7 + a * 1.3 - a * a * .15; fade(cl((14 - a) / 4), () => put(x, y, 60 - a * 9, () => curveS([[0, 5], [-2.4, 0], [0, -3], [2.4, 0]], '#cfeaff'))); } };
const colOf = e => (e.f.alt && e.f.ch.altColors) || e.f.ch.colors;
/* the tie comes out of the jacket and streams away behind the shoulder, below the chin */
const tie = (e, J, ang, len, t) => { const x = J.sh[0] + 6 * cos(-J.t) - 3 * sin(J.t), y = J.sh[1] - 6 - 6 * sin(J.t), P = []; for (let i = 0; i <= 6; i++) { const u = i / 6, w = Math.sin(t * .75 - u * 4) * 5 * u; P.push([x + cos(ang) * len * u - sin(ang) * w, y + sin(ang) * len * u + cos(ang) * w]); } const c = colOf(e).tie; LK.stroke(P, u => u > .9 ? 4.6 * (1 - u) * 10 * .9 + .4 : 2 + 2.8 * u, [[1, c]]); LK.stroke(P.map(p => [p[0], p[1] + 1.4]), u => 1 * u * (1 - u) * 4, [[1, '#f08a78']]); };
/* the good briefcase, along his forearm (w = length) */
const CASE = [40, 29];
const brief = (e, J) => put(J.h1[0], J.h1[1], Math.atan2(J.h1[1] - J.e1[1], J.h1[0] - J.e1[0]) * DEG, () => { const [W, H] = CASE, up = J.h1[0] >= J.e1[0] ? 1 : -1; ctx.scale(1, up); const x = 4;
  L([[1, -6], [0, -5], [0, 5], [1, 6]], 3.2, '#24160c'); rr(x, -H / 2, x + W, H / 2, 3.5, '#6d4524', 2.6); F([[x + 1, -H / 2 + 1], [x + W - 1, -H / 2 + 1], [x + W - 1, -H / 2 + 8], [x + 1, -H / 2 + 5]], '#472a14'); F([[x + 2, H / 2 - 5], [x + W - 2, H / 2 - 5], [x + W - 2, H / 2 - 1.4], [x + 2, H / 2 - 1.4]], '#a06c3c');
  L([[x + 13, -H / 2 + 2], [x + 13, H / 2 - 2]], 1.2, '#3a2210'); for (const s of [-1, 1]) { rr(x + 9, s * 7 - 2.6, x + 17, s * 7 + 2.6, 1, '#d9b566'); L([[x + 10, s * 7 + 1.5], [x + 16, s * 7 + 1.5]], 1, '#fff0c0'); }
  for (const s of [-1, 1]) F([[x + W, s * H / 2], [x + W - 8, s * H / 2], [x + W, s * (H / 2 - 8)]], '#d9b566'); L([[x + 21, H / 2 - 7], [x + W - 6, H / 2 - 7]], 1, '#c08a54'); });
const caseTip = (J, l = 44) => { const a = Math.atan2(J.h1[1] - J.e1[1], J.h1[0] - J.e1[0]); return [J.h1[0] + Math.cos(a) * l, J.h1[1] + Math.sin(a) * l]; };
/* on the floor line, in world px */
const W_ = fn => e => { ctx.save(); ctx.translate(e.x0, 0); try { fn(e, e.t); } finally { ctx.restore(); } };
const mine = e => !!(e.mv && e.mv.lv1), res = e => e.landed || (mine(e) && e.mv.lvRes), foeX = e => e.ox - e.x0, since = (e, h) => res(e) ? e.t - h : -1;

/* the joints as they are drawn this frame (in front of the body only: there they are fresh) */
const now = (e, J) => { if (!mine(e)) return J; const r = { ...J }; for (const k of ['sh', 'e1', 'h1', 'e2', 'h2', 'head']) r[k] = [e.J[k][0] - e.x0, e.J[k][1]]; return r; };

/* ================= a: THE CHAIR ================= */
const A = (() => {
  const H = [18, 28, 38, 54], END = 104;
  const CX = [[0, -165], [4, -120], [9, -14, 'o'], [13, -20], [18, 34, 'i'], [24, 82, 'l'], [30, 98, 'o'], [32, 98], [42, 172, 'o'], [86, 172], [104, 250, 'i']];
  const SEAT = [[0, 42], [8, 42], [9, 37, 'o'], [12, 42], [43, 42], [46, 27, 'o'], [49, 36], [52, 30], [53, 26], [54, 40, 'i'], [58, 94, 'l'], [60, 104, 'o'], [62, 97], [65, 101], [72, 100], [86, 42, 'q'], [88, 38, 'o'], [92, 42]];
  const YAW = [[0, -140], [9, 0, 'o'], [24, 0], [28, 330, 'i'], [38, 540, 'q'], [45, 552], [50, 534], [54, 540], [76, 1080, 'q'], [104, 1190]];
  const cx = t => at(CX, t), seat = t => at(SEAT, t), yaw = t => at(YAW, t);
  const S = q => q + 8; // (an ankle on the seat)
  const B = bake(4, [
    [4, { x: -3, y: 66, t: -7, f1: [18, 4], f2: [-20, 4], a1: [18, 60], a2: [-62, -30] }],
    [7, { x: -9, y: 70, t: 9, f1: [18, 4], f2: [-34, 28], a1: [30, 60], a2: [-50, -20] }],
    [9, { x: -11, y: 78, t: 4, f1: [16, 4], f2: [-50, S(39)], a1: [0, 34], a2: [-46, -22] }, 'o'],
    [13, { x: -25, y: 75, t: -16, f1: [26, 4], f2: [-58, S(41)], a1: [-78, -14], a2: [-34, -20], hd: 18 }],
    [16, { x: 6, y: 78, t: 20, f1: [-18, 4], f2: [-32, S(41)], a1: [-30, 40], a2: [-50, -40], hd: -14 }, 'l'],
    [18, { x: 30, y: 84, t: 40, f1: [-38, 26], f2: [-7, S(41)], a1: [88, 91], a2: [-58, -54], hd: -32 }, 'l'],
    [23, { x: 76, y: 82, t: 34, f1: [6, 34], f2: [38, S(41)], a1: [100, 106], a2: [-66, -50], hd: -30 }, 'l'],
    [26, { x: 90, y: 60, t: -6, f1: [120, 34], f2: [112, 28], a1: [0, 34], a2: [-40, -20], hd: 2 }],
    [28, { x: 94, y: 55, t: -36, f1: [164, 80], f2: [160, 62], a1: [-20, 20], a2: [-48, -28], hd: 28 }, 'o'],
    [30, { x: 97, y: 54, t: -32, f1: [167, 78], f2: [158, 56], a1: [-24, 10], a2: [-48, -28], hd: 26 }, 'l'],
    [34, { x: 98, y: 66, t: -10, f1: [130, 10], f2: [84, 5], a1: [-110, -76], a2: [40, 90], hd: 8 }],
    [36, { x: 101, y: 74, t: -14, f1: [138, 6], f2: [76, 5], a1: [-176, -140], a2: [70, 110], hd: 12 }],
    [38, { x: 112, y: 62, t: 30, f1: [146, 4], f2: [62, 6], a1: [-286, -292], a2: [-60, -30], hd: -22 }, 'o'],
    [41, { x: 113, y: 58, t: 40, f1: [146, 4], f2: [62, 6], a1: [-312, -316], a2: [-70, -30], hd: -30 }, 'q'],
    [45, { x: 106, y: 72, t: 2, f1: [140, 4], f2: [80, 4], a1: [-350, -330], a2: [40, 118], hd: 2 }],
    [49, { x: 105, y: 46, t: 50, f1: [138, 4], f2: [74, 4], a1: [-424, -400], a2: [20, 40], hd: -40 }],
    [52, { x: 103, y: 42, t: 54, f1: [138, 4], f2: [72, 4], a1: [-434, -410], a2: [20, 40], hd: -44 }],
    [54, { x: 101, y: 73, t: -4, f1: [136, 4], f2: [80, 4], a1: [-392, -368], a2: [104, 158], hd: 8 }, 'o'],
    [56, { x: 97, y: 71, t: -17, f1: [132, 5], f2: [76, 4], a1: [-398, -372], a2: [128, 172], hd: 20 }],
    [59, { x: 98, y: 72, t: 0, f1: [116, 4], f2: [78, 4], a1: [-352, -342], a2: [20, 40], hd: 0 }],
    [68, { x: 98, y: 72, t: 6, f1: [116, 4], f2: [78, 4], a1: [-354, -346], a2: [30, 132], hd: 2 }],
    [78, { x: 98, y: 71, t: 9, f1: [116, 4], f2: [78, 4], a1: [-354, -346], a2: [38, 138], hd: 10 }],
    [84, { x: 98, y: 50, t: 52, f1: [116, 4], f2: [78, 4], a1: [-380, -376], a2: [-8, 6], hd: -6 }],
    [90, { x: 98, y: 50, t: 50, f1: [116, 4], f2: [78, 4], a1: [-380, -376], a2: [-8, 6], hd: -6 }],
    [98, { x: 98, y: 72, t: 4, f1: [116, 4], f2: [78, 4], a1: [-338, -322], a2: [8, 20], hd: 0 }],
  ], t => { const w = ramp(t, 46, 49) * (t < 54 ? 1 : 0), b = ramp(t, 6, 8) * (1 - ramp(t, 14, 17)); return w > 0 ? { h2: [cx(t) - 25, seat(t) - 5, w] } : b > 0 ? { h2: [cx(t) - 27, seat(t) + 46, b] } : null; });
  B.K.forEach(k => { const p = k[1]; while (p.a1u < -180) { p.a1u += 360; p.a1l += 360; } }); // (the front arm goes round once)
  const foe = t => ({ x: at([[18, 172], [23, 212, 'l'], [28, 190], [32, 214, 'o'], [37, 184], [44, 176, 'o'], [54, 174]], t), y: t < 44 ? at([[18, 4], [24, 12], [26, 8], [31, 34, 'o'], [36, 40], [38, 36, 'l'], [40, 52, 'o'], [44, 43, 'i']], t) : seat(t) + 1 });
  /* a real five-star chair: yaw turns the legs, the levers and the backrest */
  const chair = (x, s, yw, t, al) => fade(al, () => { const sq = s < 30; shade(x, 40); const legs = []; for (let i = 0; i < 5; i++) { const a = yw + 18 + i * 72; legs.push([cos(a) * 36, sin(a), a]); } legs.sort((a, b) => b[1] - a[1]);
    for (const [lx, z] of legs) { const ex = x + lx, ey = 11 - z * -2.6; L([[x, 20], [x + lx * .55, 17 - z * -1.5], [ex, ey]], 7, EDGE); L([[x, 20], [x + lx * .55, 17 + z * 1.5], [ex, ey]], 4.6, z > .2 ? '#3a4152' : '#5d6679'); L([[x, 21.4], [ex, ey + 1.4]], 1.1, '#aab4ca'); dot(ex, 5 + z * 1.6, 5, '#10131b'); dot(ex, 5 + z * 1.6, 1.9, '#8b93a6'); }
    const top = s - 10, mid = Math.min(top, 38), up = Math.max(0, top - 38); // the gas lift: three tubes
    if (up > 0) { const m2 = 38 + up * .5; rr(x - 3.2, 30, x + 3.2, top, 1, '#dfe6f2', 1.6); F([[x - 3, 30], [x - .8, 30], [x - .8, top], [x - 3, top]], '#8792aa'); rr(x - 5, 30, x + 5, m2, 1.5, '#9aa5bb', 1.6); F([[x - 5, 30], [x - 2, 30], [x - 2, m2], [x - 5, m2]], '#5e687e'); L([[x + 2.6, 32], [x + 2.6, m2 - 2]], 1.1, '#eef3ff'); rr(x - 6, m2 - 3, x + 6, m2 + 2, 1.5, '#3a4152'); }
    rr(x - 7, 13, x + 7, mid, 2, '#39404f', 1.8); L([[x + 3.4, 16], [x + 3.4, mid - 3]], 1.4, '#8d98af'); rr(x - 8.5, mid - 6, x + 8.5, mid - 1, 2, '#4a5264');
    /* backrest on its curved bar */
    const c = -cos(yw), bw = 5 + 17 * Math.abs(sin(yw)), bx = x + c * 27, lean = c * 5; LK.curve([[x + c * 8, s - 8], [x + c * 27, s - 6], [bx + lean * .3, s + 16], [bx + lean * .6, s + 30]], 7, EDGE); LK.curve([[x + c * 8, s - 8], [x + c * 27, s - 6], [bx + lean * .3, s + 16], [bx + lean * .6, s + 30]], 4.4, '#4a5264');
    const Q = (u, v) => [bx + u * bw + lean * (v / 50), s + 14 + v]; curveS([Q(-1, 0), Q(-1.12, 26), Q(-.95, 53), Q(0, 58), Q(.95, 53), Q(1.12, 26), Q(1, 0), Q(0, -3)], '#2f7f86', 2.6); curveS([Q(-1, 1), Q(-1.1, 26), Q(-.9, 50), Q(-.45, 53), Q(-.55, 26), Q(-.4, 0)], '#1d565e'); LK.curve([Q(-.7, 53), Q(0, 56), Q(.8, 51), Q(1, 30)], 1.8, '#8fd6d2'); if (bw > 12) { L([Q(-.8, 18), Q(.8, 18)], 1.2, '#1d565e'); L([Q(-.8, 36), Q(.8, 36)], 1.2, '#1d565e'); }
    /* seat: pan, cushion squashed by his weight, piping, the lever */
    const d = sq ? 2 : 0; rr(x - 22, s - 13, x + 22, s - 7, 3, '#2b303d', 1.6); L([[x + 10, s - 10], [x + 27 * Math.max(.4, cos(yw)), s - 9]], 3, '#8d98af'); dot(x + 27 * Math.max(.4, cos(yw)), s - 9, 2.8, '#d8483a');
    curveS([[x - 32, s - 8], [x - 33, s - 1], [x - 26, s + 2 - d], [x, s - 1 - d], [x + 27, s + 3 - d], [x + 35, s - 1], [x + 33, s - 9], [x, s - 9]], '#2f7f86', 2.6); curveS([[x - 31, s - 7.5], [x - 30, s - 4], [x, s - 5], [x + 32, s - 4], [x + 32, s - 8], [x, s - 8.6]], '#1d565e'); LK.curve([[x - 27, s + .6 - d], [x, s - 1.6 - d], [x + 27, s + 1.6 - d], [x + 32, s - 1]], 1.6, '#8fd6d2'); });
  const alphaC = t => cl(t / 5) * (1 - ramp(t, 95, 103));
  const swirl = (t, a, c) => { const k = t - a; if (k < 0 || k > 9) return; const f = cl((k - 4) / 5); for (const [y, r, w] of [[70, 66, 4.6], [54, 54, 3], [88, 48, 2.4]]) { const P = []; for (let i = 0; i <= 12; i++) { const an = -150 + k * 34 + i * 13; P.push([100 + cos(an) * r, y + sin(an) * r * .22]); } smear(P, w, c, (1 - f) * .85); } };
  const bg = W_((e, t) => { const J = B.J(t), al = alphaC(t), fxp = foeX(e); let a;
    if (t > 13 && t < 30) { const k = ramp(t, 14, 18) * (1 - ramp(t, 24, 30)); for (let i = 0; i < 4; i++) { const y = [30, 58, 92, 112][i], x = J.x - 34 - i * 7; smear([[x - 60 - 50 * rnd(i) - 30 * k, y], [x - 40, y], [x, y]], 1.9, [[1, i % 2 ? '#fff1dc' : '#ffb7a0']], k * .7); } }
    papers(t - 16, 16, 88, 5, 3, { dir: 160, spr: 90, v: 6 }); papers(t - 21, 60, 96, 4, 13, { dir: 150, spr: 90, v: 6 });
    a = since(e, 18); papers(a, 160, 104, 7, 40, { dir: 80, spr: 170, v: 9 }); a = since(e, 38); papers(a, fxp - 10, 116, 6, 60, { dir: 90, spr: 180, v: 8 }); a = since(e, 54); papers(a, cx(54), 100, 11, 80, { dir: 90, spr: 150, v: 13, life: 44, w: 14 });
    swirl(t, 25, [[1, '#8fd6d2'], [.4, '#f2fffd']]); if (al > 0) chair(cx(t), seat(t), yaw(t), t, al); });
  const fx = W_((e, t) => { const J = now(e, B.J(t)), X = cx(t), own = mine(e); let a;
    /* casters: sparks and dust where rubber meets the boards */
    dust(t - 3, X, 4, 5, { dir: -1, v: 30 }); dust(t - 15, -18, 6, 8, { dir: -1, v: 60, r: 10 }); for (const [q, x] of [[18, 20], [21, 48], [24, 72], [30, 84], [36, 130], [40, 160]]) bits(t - q, x - 6, 5, 6, q, ['#ffd98a', '#ff9a4a', '#fff4d0'], { dir: 150, spr: 60, v: 7, long: 2.4, s: 2.4, life: 10 }); dust(t - 27, 104, 5, 21, { v: 40 }); dust(t - 38, 146, 5, 31, { v: 40 }); dust(t - 44, 172, 6, 33, { v: 50 }); dust(t - 86, 172, 4, 70, { v: 30 });
    if (own) { if (t >= 14 && t < 34 || t >= 52 && t < 62) tie(e, J, t < 34 ? 172 : 238, t < 34 ? 36 * ramp(t, 14, 18) : 32 * ramp(t, 52, 55) * (1 - ramp(t, 58, 62)), t);
      if (t >= 16 && t < 23) { const p = caseTip(J, 46), l = 96 * ramp(t, 15, 18); smear([[p[0] - l, p[1] - 9], [p[0] - l * .4, p[1] - 3], [p[0], p[1]]], 14, [[1, '#c98a4a'], [.45, '#fff0cf']], .7 * (1 - ramp(t, 19, 23))); }
      if (t > 34 && t < 43) { const Q = [], z = Math.min(t, 39); for (let q = Math.max(34, z - 3.5); q <= z; q += .25) { const i = Math.floor(q), k = q - i, A1 = B.J(i), B1 = B.J(i + 1), an = V => Math.atan2(V.h1[1] - V.sh[1], V.h1[0] - V.sh[0]), a0 = an(A1); let a1 = an(B1); if (a1 - a0 > 3.2) a1 -= 6.283; if (a0 - a1 > 3.2) a1 += 6.283; const g = mix(a0, a1, k), r = 78; Q.push([mix(A1.sh[0], B1.sh[0], k) + Math.cos(g) * r, mix(A1.sh[1], B1.sh[1], k) + Math.sin(g) * r]); } if (Q.length > 2) smear(Q, 16, [[1, '#c98a4a'], [.5, '#ffe3ad'], [.2, '#fffaf0']], .85 * (1 - ramp(t, 39, 43))); }
      brief(e, J); if (t > 45 && t < 54) sweat(J, t); if (t > 78 && t < 90) sweat(J, t, 1); }
    /* the blows */
    a = since(e, 18); if (a >= 0) { const x = own ? caseTip(J, 46)[0] : 170; crack(a, x, J.h1[1], 38, 0, 2); bits(a, x, J.h1[1], 8, 4, ['#d9b566', '#fff4d0', '#c98a4a'], { dir: 20, spr: 150, v: 9, long: 1.8 }); }
    a = since(e, 28); crack(a, 172, 78, 36, 10, 7); bits(a, 172, 76, 9, 9, ['#e8dccc', '#b79a86', '#ffffff'], { dir: 40, v: 8 });
    a = since(e, 38); crack(a, 184, 112, 42, -40, 12); bits(a, 184, 112, 10, 19, ['#ffd98a', '#c98a4a', '#fff4d0'], { dir: 40, spr: 200, v: 9, long: 1.8 });
    /* the gas lift lets go: a skirt of cold vapour low on the boards */
    if (t > 46 && t < 54) dust((t * 2) % 9, X, 4, 41, { v: 34, r: 5, life: 9 }); a = t - 54; dust(a, X, 10, 57, { v: 150, r: 9, life: 13 });
    dust(a, X, 14, 50, { v: 96, r: 13, life: 22 }); a = since(e, 54); crack(a, X, seat(54) + 8, 50, 90, 17); bits(a, X, 44, 14, 29, ['#ffd98a', '#fff4d0', '#8fd6d2', '#dfe6f2'], { dir: 90, spr: 150, v: 12, long: 2, life: 18 }); });
  return { n: 'Briefcase Chair Charge', j: '椅子特攻', hits: H, end: END, reach: 200, vy: 10.5, K: B.K, go: B.X, foe, bg, fx, B };
})();

/* ================= b: THE STAMP ================= */
const INK = '#c4232b', INKD = '#8a1420', INKL = '#f0625a';
const Bm = (() => {
  const H = [18, 32, 46, 66], END = 108, LEDGE = 90;
  /* G = the middle of his grip (42 px from the knob), and the way from the knob to the rubber */
  const GK = [[0, [-190, 60, 194]], [5, [-44, 62, 194], 'o'], [9, [-6, 88, 198]], [13, [-14, 84, 202]], [16, [-20, 138, 108], 'i'], [18, [44, 104, 4], 'l'], [22, [84, 101, -4], 'q'], [25, [92, 84, -21], 'i'], [28, [74, 82, -20]], [32, [101, 112, 24], 'i'], [34, [94, 134, 62], 'l'], [37, [24, 142, 104], 'o'], [42, [30, 134, 118]], [44, [60, 156, 74], 'i'], [46, [130, 130, -90], 'l']];
  const TIP = [[46, 0], [52, 2], [57, 13], [59, 11], [61, 15], [63, 9], [64, 8], [66, 30, 'i'], [69, 39, 'o'], [76, 0, 'i'], [78, 3, 'o'], [81, 0, 'i']];
  const tip = t => at(TIP, t), rot = (x, y, a) => [LEDGE + (x - LEDGE) * cos(a) - y * sin(a), (x - LEDGE) * sin(a) + y * cos(a)];
  const G = t => { if (t < 46) return at(GK, t); const a = tip(t), q = rot(130, 130, a); return [q[0], q[1], -90 + a]; };
  const on = (g, u) => [g[0] + cos(g[2]) * (u - 42), g[1] + sin(g[2]) * (u - 42)];
  const B = bake(4, [
    [4, { x: -8, y: 62, t: -18, f1: [18, 4], f2: [-34, 4], a1: [-60, -30], a2: [-60, -30], hd: 14 }],
    [9, { x: 6, y: 62, t: 30, f1: [42, 4], f2: [-24, 4], a1: [-30, 60], a2: [-50, 10], hd: -18 }],
    [13, { x: -4, y: 52, t: 30, f1: [42, 4], f2: [-28, 4], a1: [-30, 60], a2: [-50, 10], hd: -20 }],
    [16, { x: -2, y: 74, t: 2, f1: [44, 14], f2: [-44, 4], a1: [150, 170], a2: [150, 170], hd: 0 }, 'i'],
    [18, { x: 6, y: 62, t: 20, f1: [50, 4], f2: [-46, 5], a1: [80, 95], a2: [60, 100], hd: -18 }, 'l'],
    [22, { x: 44, y: 58, t: 30, f1: [88, 6], f2: [-14, 6], a1: [80, 95], a2: [60, 100], hd: -24 }],
    [25, { x: 54, y: 62, t: 36, f1: [88, 4], f2: [16, 4], a1: [60, 80], a2: [30, 60], hd: -28 }],
    [28, { x: 42, y: 50, t: 18, f1: [88, 4], f2: [10, 4], a1: [50, 80], a2: [20, 60], hd: -14 }],
    [32, { x: 66, y: 72, t: -6, f1: [92, 4], f2: [26, 8], a1: [100, 120], a2: [80, 110], hd: 2 }, 'i'],
    [35, { x: 62, y: 74, t: -14, f1: [90, 6], f2: [40, 4], a1: [140, 170], a2: [130, 170], hd: 12 }],
    [39, { x: 54, y: 66, t: -20, f1: [84, 16], f2: [16, 4], a1: [150, 190], a2: [150, 190], hd: 18 }],
    [42, { x: 57, y: 56, t: -10, f1: [72, 4], f2: [18, 4], a1: [150, 190], a2: [150, 190], hd: 10 }],
    [44, { x: 71, y: 92, t: 2, f1: [84, 24], f2: [36, 26], a1: [130, 160], a2: [130, 160], hd: 0 }, 'o'],
    [46, { x: 82, y: 84, t: 22, f1: [100, 20], f2: [40, 34], a1: [80, 100], a2: [80, 100], hd: -20 }, 'i'],
    [49, { x: 78, y: 66, t: 10, f1: [84, 4], f2: [44, 4], a1: [80, 110], a2: [80, 110], hd: -8 }],
    [54, { x: 74, y: 72, t: -8, f1: [92, 22], f2: [40, 4], a1: [90, 110], a2: [90, 110], hd: 6 }],
    [58, { x: 62, y: 66, t: -24, f1: [92, 24], f2: [34, 4], a1: [90, 110], a2: [90, 110], hd: 20 }],
    [61, { x: 60, y: 63, t: -28, f1: [92, 24], f2: [34, 4], a1: [90, 110], a2: [90, 110], hd: 24 }],
    [64, { x: 64, y: 61, t: -8, f1: [92, 24], f2: [38, 4], a1: [90, 110], a2: [90, 110], hd: 4 }],
    [66, { x: 50, y: 54, t: -34, f1: [90, 26], f2: [18, 4], a1: [90, 110], a2: [90, 110], hd: 26 }, 'i'],
    [68, { x: 38, y: 52, t: -34, f1: [66, 14], f2: [2, 4], a1: [90, 120], a2: [80, 120], hd: 26 }],
    [71, { x: 34, y: 70, t: -4, f1: [56, 4], f2: [8, 4], a1: [60, 100], a2: [10, 30], hd: 2 }],
    [78, { x: 34, y: 60, t: 26, f1: [56, 4], f2: [8, 4], a1: [20, 30], a2: [-6, 6], hd: -14 }],
    [86, { x: 34, y: 58, t: 30, f1: [56, 4], f2: [8, 4], a1: [20, 30], a2: [-10, 4], hd: -14 }],
    [94, { x: 34, y: 71, t: 4, f1: [56, 4], f2: [12, 4], a1: [40, 142], a2: [8, 16], hd: 4 }],
    [101, { x: 34, y: 72, t: 3, f1: [54, 4], f2: [14, 4], a1: [30, 70], a2: [8, 16], hd: 0 }],
  ], t => { const g = G(t), w = ramp(t, 3, 5) * (1 - ramp(t, 67, 69)); return w > 0 ? { h1: [...on(g, 60), w], h2: [...on(g, 26), w] } : null; });
  const foe = t => { if (t >= 56) { const q = rot(166, 53, tip(t)); return { x: q[0], y: q[1] }; } const q = at([[18, [196, 2]], [22, [246, 8], 'o'], [28, [246, 0]], [32, [246, 12], 'i'], [37, [230, 58], 'o'], [42, [214, 36]], [46, [206, 0], 'i'], [51, [188, 62], 'o'], [56, [166, 53], 'i']], t); return { x: q[0], y: q[1] }; };
  /* turned beech, a brass collar, a block bound in brass, thick red rubber */
  const stamp = (g, al, wet) => fade(al, () => put(g[0], g[1], g[2], () => { ctx.translate(-42, 0); const lit = -sin(g[2]) * -.5 + cos(g[2]) * .85 >= 0 ? 1 : -1; ctx.scale(1, lit); // (+y is the lit side)
    const shaft = (w, k) => [[20, -9 * k - w], [34, -6 * k - w], [64, -5 * k - w], [92, -7 * k - w], [112, -12 * k - w], [112, 12 * k + w], [92, 7 * k + w], [64, 5 * k + w], [34, 6 * k + w], [20, 9 * k + w]];
    F(shaft(0, 1), '#b9783f', 2.8); F([[20, -9], [34, -6], [64, -5], [92, -7], [112, -12], [112, -4], [92, -2.5], [64, -1.8], [34, -2], [20, -3]], '#7b4a24'); LK.curve([[24, 6], [38, 4], [66, 3], [92, 4.6], [109, 8]], 1.6, '#eebc82');
    curveS([[-3, -9], [-4, 9], [8, 16], [22, 11], [24, 0], [22, -11], [8, -16]], '#b9783f', 2.8); curveS([[-2, -9], [2, -3], [14, -5], [23, -3], [21, -11], [8, -15]], '#7b4a24'); LK.curve([[0, 7], [8, 12.4], [18, 9.6]], 2.2, '#ffdcab');
    rr(110, -15, 120, 15, 2, '#d3a03e', 2.4); rr(110, -15, 120, -6, 2, '#8d6420'); L([[112, 11], [118, 11]], 2, '#fff0c0');
    rr(119, -41, 160, 41, 5, '#a96a35', 3); rr(120, -40, 159, -12, 4, '#74441f'); F([[123, 34], [157, 34], [157, 38.5], [123, 38.5]], '#e0a566'); for (const y of [-22, 4, 20]) LK.curve([[122, y], [138, y + 2.5], [158, y - 1]], 1, '#5f3717');
    for (const s of [-1, 1]) { rr(118, s * 34 - 7, 130, s * 34 + 7, 1.5, s > 0 ? '#d9ab4c' : '#8d6420'); dot(124, s * 34, 1.8, '#5b3d10'); }
    rr(159, -43, 165, 43, 1.5, '#2a2c36', 2.4); rr(164, -42, 172, 42, 2, INK, 2.4); rr(164, -42, 172, -14, 2, INKD); L([[170, 6], [170, 38]], 1.6, INKL); for (const y of [-30, -12, 8, 26]) L([[166, y], [172, y]], 1.4, INKD);
    if (wet) for (let i = 0; i < 4; i++) { const y = -34 + i * 22; curveS([[171, y - 3], [177 + 4 * rnd(i), y], [171, y + 3]], INK); } }));
  const ink = (a, x, y, n, seed, o) => { bits(a, x, y, n, seed, [INK, INK, INKL, INKD], { s: 4.4, long: 1.9, g: .5, life: 20, ...o }); };
  /* what it leaves on the boards: a double frame and four ruled bars, seen flat from the side */
  const print = (t, a) => { const k = eo(a / 4), al = 1 - ramp(t, 98, 107), P = (u, v) => [130 + u * (74 + v * 10) * k, 5 - v * 22]; fade(al * .92, () => { F([P(-1, 0), P(1, 0), P(1, 1), P(-1, 1)], INK); F([P(-.93, .16), P(.93, .16), P(.93, .84), P(-.93, .84)], '#3d2024'); F([P(-.88, .24), P(.88, .24), P(.88, .76), P(-.88, .76)], INK); for (const [u, w] of [[-.62, .3], [-.12, .5], [.5, .52]]) F([P(u - .1, .36), P(u + w * .55, .36), P(u + w * .55, .62), P(u - .1, .62)], '#3d2024'); });
    for (let i = 0; i < 9; i++) { const d = i % 2 ? 1 : -1, x = 130 + d * (84 + 60 * rnd(i + 3)) * k, r = 3 + 5 * rnd(i + 8); fade(al, () => { ctx.beginPath(); ctx.ellipse(x, -4 - 12 * rnd(i), r * 1.7 * k, r * .5 * k, 0, 0, 7); ctx.fillStyle = i % 3 ? INK : INKD; ctx.fill(); }); } };
  const trail = (t, a, b, u) => { if (t <= a || t > b + 4) return; const P = [], z = Math.min(t, b); for (let q = Math.max(a, z - 3.2); q <= z + .01; q += .25) P.push(on(G(q), u)); if (P.length > 2) smear(P, 30, [[1, INKD], [.7, INK], [.24, '#ffb9a6']], .8 * (1 - ramp(t, b, b + 4))); };
  const bg = W_((e, t) => { const al = cl(t / 5) * (1 - ramp(t, 96, 104)), g = G(t), f = on(g, 140); shade(f[0], 46, cl(1.2 - f[1] / 220) * al);
    if (t >= 46) print(t, t - 46); trail(t, 14, 18, 160); trail(t, 28, 34, 160); trail(t, 42, 46, 160); if (al > 0) stamp(g, al, t < 46);
    papers(since(e, 46), 206, 20, 6, 70, { dir: 70, spr: 120, v: 8 }); });
  const fx = W_((e, t) => { const J = now(e, B.J(t)), own = mine(e); let a;
    dust(t - 2, -110, 5, 5, { dir: -1, v: 40 }); dust(t - 12, 40, 4, 8, { v: 26 }); dust(t - 18, 50, 5, 11, { v: 30 }); dust(t - 24, 204, 6, 14, { v: 50 }); dust(t - 42, 24, 4, 18, { v: 26 });
    a = since(e, 18); crack(a, 176 + 40 * ramp(a, 0, 4), 106, 46, 0, 2, '#fff1ea', '#ff9a84'); ink(a, 180, 106, 16, 4, { dir: 60, spr: 260, v: 10 });
    a = since(e, 32); crack(a, 226, 140, 44, 70, 7, '#fff1ea', '#ff9a84'); ink(a, 226, 140, 14, 24, { dir: 80, spr: 200, v: 10 });
    a = t - 46; dust(a, 130, 14, 50, { v: 130, r: 14, life: 20 }); ink(a, 88, 6, 9, 41, { dir: 140, spr: 70, v: 12 }); ink(a, 172, 6, 9, 61, { dir: 40, spr: 70, v: 12 }); a = since(e, 46); crack(a, 196, 20, 46, 60, 12, '#fff1ea', '#ff9a84');
    if (t >= 46 && t < 52) { const k = ramp(t, 46, 52); for (const d of [-1, 1]) smear([[130 + d * (60 + 40 * k), 3], [130 + d * (100 + 50 * k), 6], [130 + d * (120 + 60 * k), 14 + 6 * k]], 4 * (1 - k), [[1, '#e8c9b8']], 1); }
    if (own && t > 50 && t < 66) sweat(J, t, 3); if (own && t > 74 && t < 94) sweat(J, t, 2);
    a = since(e, 66); { const q = rot(168, 52, tip(66)); crack(a, q[0], q[1], 52, 90, 17); bits(a, q[0], q[1], 14, 29, ['#ffd98a', '#fff4d0', '#c98a4a', INK], { dir: 90, spr: 130, v: 12, long: 2, life: 18 }); } dust(t - 66, 92, 6, 33, { v: 40 }); dust(t - 76, 150, 10, 90, { v: 70, r: 11 }); });
  return { n: 'Approval Stamp', j: '決裁印', noCase: true, hits: H, end: END, reach: 235, vy: 10.5, K: B.K, go: B.X, foe, bg, fx, B };
})();

/* ================= c: THE COPIER ================= */
const C_ = (() => {
  const H = [18, 32, 44, 60], END = 106;
  const CX = [[0, -270], [4, -150, 'i'], [10, 36, 'o'], [13, 30], [18, 84, 'l'], [24, 134, 'o'], [59, 134], [61, 142, 'o'], [65, 139], [86, 139], [103, 330, 'i']];
  const LID = [[0, 0], [22, 0], [27, 76, 'o'], [29, 82], [32, 18, 'i'], [34, 24, 'o'], [38, 46, 'o'], [42, 40], [44, 9, 'i'], [46, 13, 'o'], [49, 9], [59, 9], [62, 104, 'o'], [66, 98], [78, 100], [84, 0, 'i'], [86, 7, 'o'], [88, 0, 'i']];
  const cx = t => at(CX, t), lid = t => at(LID, t), hinge = t => [cx(t) - 62, 79], onLid = (t, d) => { const h = hinge(t), a = lid(t); return [h[0] + cos(a) * d - sin(a) * 9, h[1] + sin(a) * d + cos(a) * 9]; };
  const B = bake(4, [
    [4, { x: -14, y: 62, t: -24, f1: [18, 4], f2: [-44, 4], a1: [-50, -20], a2: [-70, -50], hd: 18 }],
    [8, { x: -51, y: 66, t: 2, f1: [-14, 4], f2: [-88, 4], a1: [40, 60], a2: [-20, 40], hd: -4 }],
    [13, { x: -82, y: 56, t: 4, f1: [-46, 4], f2: [-116, 4], a1: [30, 80], a2: [20, 80], hd: 4 }],
    [18, { x: -32, y: 58, t: 42, f1: [2, 4], f2: [-98, 5], a1: [70, 90], a2: [60, 90], hd: -32 }, 'l'],
    [22, { x: 8, y: 60, t: 40, f1: [46, 4], f2: [-56, 5], a1: [80, 90], a2: [70, 90], hd: -32 }],
    [27, { x: 24, y: 72, t: 2, f1: [48, 4], f2: [6, 4], a1: [110, 130], a2: [100, 130], hd: 2 }],
    [29, { x: 20, y: 74, t: -14, f1: [44, 10], f2: [0, 4], a1: [130, 150], a2: [120, 150], hd: 12 }],
    [32, { x: 40, y: 64, t: 40, f1: [58, 4], f2: [-14, 6], a1: [60, 80], a2: [50, 80], hd: -28 }, 'i'],
    [35, { x: 38, y: 58, t: 36, f1: [58, 4], f2: [6, 4], a1: [60, 80], a2: [50, 80], hd: -26 }],
    [38, { x: 50, y: 84, t: 14, f1: [52, 20], f2: [18, 22], a1: [40, 60], a2: [30, 60], hd: -8 }],
    [41, { x: 72, y: 136, t: 8, f1: [104, 118], f2: [66, 104], a1: [120, 150], a2: [-110, -140], hd: -4 }, 'q'],
    [44, { x: 90, y: 101, t: -16, f1: [142, 116], f2: [134, 100], a1: [96, 130], a2: [-60, -20], hd: 12 }, 'i'],
    [47, { x: 89, y: 104, t: -4, f1: [138, 108], f2: [118, 72], a1: [40, 70], a2: [-40, -10], hd: 4 }],
    [51, { x: 53, y: 94, t: 14, f1: [66, 30], f2: [44, 28], a1: [30, 60], a2: [-50, -30], hd: -8 }],
    [54, { x: 25, y: 66, t: 8, f1: [40, 4], f2: [-6, 4], a1: [20, 60], a2: [-20, 20], hd: -4 }],
    [57, { x: 16, y: 71, t: -14, f1: [38, 58], f2: [2, 4], a1: [-20, 40], a2: [40, 100], hd: 10 }],
    [60, { x: 20, y: 71, t: -26, f1: [82, 50], f2: [2, 4], a1: [-50, -20], a2: [50, 90], hd: 18 }, 'i'],
    [62, { x: 20, y: 71, t: -20, f1: [80, 48], f2: [2, 4], a1: [-40, -10], a2: [40, 80], hd: 14 }],
    [65, { x: 20, y: 70, t: 2, f1: [42, 4], f2: [0, 4], a1: [30, 60], a2: [-10, 10], hd: 0 }],
    [72, { x: 34, y: 66, t: 26, f1: [54, 4], f2: [2, 4], a1: [70, 100], a2: [-8, 4], hd: -12 }],
    [86, { x: 34, y: 64, t: 30, f1: [54, 4], f2: [2, 4], a1: [70, 100], a2: [-8, 4], hd: -16 }],
    [92, { x: 42, y: 56, t: 48, f1: [72, 4], f2: [4, 4], a1: [80, 110], a2: [-50, -30], hd: -30 }],
    [100, { x: 38, y: 72, t: 3, f1: [54, 4], f2: [18, 4], a1: [30, 70], a2: [6, 16], hd: 0 }],
  ], t => { const X = cx(t), push = ramp(t, 9, 12) * (1 - ramp(t, 23, 25)), slam = ramp(t, 25, 27) * (1 - ramp(t, 35, 37)), sit = ramp(t, 43, 44) * (1 - ramp(t, 48, 50)), lean = ramp(t, 68, 72) * (1 - ramp(t, 88, 90)), pull = ramp(t, 2, 4) * (1 - ramp(t, 6, 8));
    if (push > 0) return { h1: [X - 66, 78, push], h2: [X - 66, 60, push] }; if (slam > 0) return { h1: [...onLid(t, 46), slam], h2: [...onLid(t, 32), slam] }; if (sit > 0) return { h2: [70, 92, sit] }; if (lean > 0) return { h1: [X - 58, 92, lean] }; if (pull > 0) return { h2: [Math.max(X + 40, -58), 78, pull] }; return null; });
  const foe = t => { const q = at([[18, [204, 3]], [22, [248, 12], 'o'], [27, [196, 72], 'o'], [30, [146, 42], 'i'], [32, [146, 36]], [35, [148, 46], 'o'], [38, [147, 40]], [44, [147, 34], 'i'], [47, [148, 42], 'o'], [52, [147, 38]], [60, [147, 38]]], t); return { x: q[0], y: q[1] }; };
  const BEI = '#d9ceb6', BED = '#a4967b', BEL = '#f6eeda', GAP = '#6f644f';
  const jolt = t => { let y = 0; for (const h of [32, 44, 60]) { const a = t - h; if (a >= 0 && a < 7) y += [-2, 3, 5, 3, 0, 1, 0][a] * (h === 60 ? 1.2 : 1); } return y; };
  const drawer = t => t < 60 ? 0 : 34 * eo((t - 59) / 3) * (1 - ramp(t, 82, 88));
  const tray = t => at([[14, 0], [18, 36, 'i'], [21, 30, 'o'], [30, 26], [104, 26]], t);
  const machine = (t, al) => fade(al, () => { const x = cx(t), y = jolt(t), x0 = x - 65, x1 = x + 65, d = drawer(t), tr = tray(t); shade(x, 72);
    for (const q of [-52, -34, 36, 54]) { rr(x + q - 4, 7, x + q + 4, 14, 1, '#4a4c56'); dot(x + q, 5.4, 5.4, '#14161d'); dot(x + q, 5.4, 2, '#8b93a6'); }
    ctx.save(); ctx.translate(0, y);
    /* the by-pass tray on the far side: what hits them in the gut */
    if (tr > 1) { F([[x1 - 4, 60], [x1 + tr, 66], [x1 + tr, 70], [x1 - 4, 66]], '#8f8268', 2.2); F([[x1 - 4, 64], [x1 + tr, 68.4], [x1 + tr, 70], [x1 - 4, 66]], BEL); rr(x1 + tr - 4, 62, x1 + tr + 3, 73, 1.5, '#5a5f6e', 1.8); }
    rr(x0, 12, x1, 78, 5, BEI, 3); F([[x0 + 1, 14], [x0 + 14, 14], [x0 + 14, 76], [x0 + 1, 76]], BED); F([[x0 + 14, 13], [x1 - 3, 13], [x1 - 3, 17], [x0 + 14, 17]], BED); L([[x0 + 3, 76.6], [x1 - 4, 76.6]], 2, BEL);
    L([[x0 + 15, 55], [x1 - 2, 55]], 1.8, GAP); L([[x0 + 15, 53.4], [x1 - 2, 53.4]], 1, BEL);
    /* two paper drawers; the lower one shoots out when he kicks it */
    for (const [a, b, o] of [[36, 52, 0], [18, 34, d]]) { if (o > 1) F([[x0 + 22 + o, a], [x1 - 6, a], [x1 - 6, b], [x0 + 22 + o, b]], '#2c2720'); rr(x0 + 20 + o, a, x1 - 6 + o, b, 2, o ? '#e2d8c2' : BEI, 1.8); rr(x0 + 20 + o, a, x1 - 6 + o, a + 4, 1, BED); L([[x0 + 23 + o, b - 1.6], [x1 - 9 + o, b - 1.6]], 1.4, BEL); rr(x - 12 + o, a + 6, x + 22 + o, a + 11, 2, '#4a4438'); L([[x - 10 + o, a + 6.6], [x + 20 + o, a + 6.6]], 1, '#8f846c'); if (o > 6) for (let i = 0; i < 3; i++) L([[x1 - 6, b + 1 + i * 1.6], [x1 - 8 + o, b + 1 + i * 1.6]], 1.4, i % 2 ? '#cfccd0' : '#f3efe4'); }
    /* vents, control panel with its green display and one red lamp */
    for (let i = 0; i < 5; i++) L([[x0 + 3.5, 26 + i * 5], [x0 + 11, 26 + i * 5]], 1.6, '#6d624d');
    F([[x - 6, 57], [x1 - 4, 57], [x1 - 4, 74], [x - 2, 74]], '#363b49', 1.4); rr(x + 2, 61, x + 24, 71, 1.5, '#12301f'); rr(x + 4, 63, x + 22, 69, 1, t >= 32 ? '#9df5a4' : '#5fbf78'); L([[x + 6, 66], [x + (t % 12 < 6 ? 15 : 19), 66]], 1.4, '#12301f'); for (let i = 0; i < 6; i++) dot(x + 31 + (i % 3) * 6, 62.5 + (i > 2 ? 6 : 0), 2, i === 5 ? '#6fd08a' : '#c9ccd6'); dot(x1 - 10, 66, 3, t >= 44 && t % 8 < 5 ? '#ff4a3a' : '#7a2a26');
    if (t >= 60) { const k = ramp(t, 60, 62); F([[x0 + 1, 40], [x0 + 9 * k, 48], [x0 + 5 * k, 53], [x0 + 1, 58]], '#7a6d55'); L([[x0 + 9 * k, 48], [x0 + 15 * k, 58]], 1.2, GAP); L([[x0 + 9 * k, 48], [x0 + 14 * k, 38]], 1.2, GAP); }
    ctx.restore(); });
  const lidDraw = (t, al) => fade(al, () => { const x = cx(t), h = hinge(t), a = lid(t), y = jolt(t);
    F([[x - 58, 77 + y], [x + 60, 77 + y], [x + 54, 84 + y], [x - 52, 84 + y]], '#2a3a3c', 2); L([[x - 50, 83 + y], [x + 50, 83 + y]], 1.4, '#8fd6d2');
    put(h[0], h[1] + y + 1, a, () => { rr(-3, 0, 124, 11, 4, BEI, 2.8); rr(-2, 0, 123, 4, 2, a > 25 ? '#eceef0' : BED); L([[2, 9.6], [119, 9.6]], 1.8, BEL); rr(108, 2, 126, 8, 2, '#4a4438'); L([[30, 7], [84, 7]], 1, BED); }); dot(h[0], h[1] + y + 2, 5, '#4a4c56'); dot(h[0], h[1] + y + 2, 2, '#aab4ca'); });
  /* the scan: a bright green bar runs along the glass and throws a thin fan of light up behind them */
  const scan = (t, a) => { const k = t - a; if (k < 0 || k > 11) return; const x = cx(t) + mix(-46, 56, k / 11), f = 1 - ramp(k, 8, 11); for (const [w, l, q, c] of [[11, 66, .4, '#7dffa0'], [7, 92, .5, '#a8ffbe'], [3, 116, .9, '#e2ffe8']]) fade(q * f, () => F([[x - w, 84], [x + w, 84], [x + l * .12, 84 + l]], c)); fade(f, () => rr(x - 9, 80, x + 9, 85, 2, '#eaffee')); };
  /* the jam comes out in one piece: a concertina of paper, thirty sheets folded */
  const jam = t => { const a = t - 59; if (a < 0 || a > 30) return; const h = 128 * LK.back(cl(a / 6)) * (1 - ei((a - 14) / 16)), X = cx(t) + 14, n = 9, sway = q => Math.sin(q * 2.6 + t * .24) * 9 * q * cl(a / 8); if (h < 4) return; for (let i = 0; i < n; i++) { const y0 = 80 + h * i / n, y1 = 80 + h * (i + 1) / n, w = 27 + 3 * Math.sin(i), s0 = sway(i / n), s1 = sway((i + 1) / n), d = i % 2 ? 1 : -1; F([[X - w + s0 - d * 3, y0], [X + w + s0 - d * 3, y0], [X + w + s1 + d * 3, y1], [X - w + s1 + d * 3, y1]], i % 2 ? '#f6f2e8' : '#c9c6cf', 1.6); if (h > 60 && i % 2) L([[X - w * .6 + (s0 + s1) / 2, (y0 + y1) / 2], [X + w * .4 + (s0 + s1) / 2, (y0 + y1) / 2]], 1.4, '#8a8fa2'); } };
  const bg = W_((e, t) => { const al = cl(t / 5) * (1 - ramp(t, 96, 104)), X = cx(t); let a;
    if (t > 13 && t < 25) { const k = ramp(t, 14, 18) * (1 - ramp(t, 21, 25)); for (let i = 0; i < 4; i++) smear([[X - 170 - 40 * rnd(i), 24 + i * 20], [X - 110, 24 + i * 20], [X - 66, 24 + i * 20]], 2.2, [[1, '#f6eeda']], k * .6); }
    scan(t, 32); scan(t, 45); jam(t); lidDraw(t, al);
    papers(t - 33, X + 74, 74, 6, 40, { dir: 55, spr: 70, v: 12, life: 40, w: 24, fig: true }); papers(t - 45, X + 74, 74, 8, 60, { dir: 60, spr: 110, v: 14, life: 40, w: 25, fig: true }); papers(t - 61, X + 10, 150, 9, 80, { dir: 90, spr: 200, v: 13, life: 42, w: 24, fig: true }); a = 0; });
  const fx = W_((e, t) => { const J = now(e, B.J(t)), own = mine(e), al = cl(t / 5) * (1 - ramp(t, 96, 104)), X = cx(t); let a; if (al > 0) machine(t, al);
    dust(t - 3, -150, 6, 5, { dir: -1, v: 60 }); dust(t - 10, 80, 5, 7, { v: 40 }); dust(t - 15, -10, 6, 9, { dir: -1, v: 60 }); dust(t - 20, 190, 5, 12, { dir: 1, v: 40 }); for (const q of [15, 17, 19]) bits(t - q, cx(q) - 52, 5, 6, q, ['#ffd98a', '#ff9a4a', '#fff4d0'], { dir: 150, spr: 60, v: 7, long: 2.4, s: 2.4, life: 10 }); dust(t - 54, 20, 5, 22, { v: 30 }); dust(t - 86, X, 6, 24, { v: 80 });
    a = since(e, 18); crack(a, cx(t) + 98, 70, 44, 0, 2); bits(a, 186, 72, 9, 4, ['#f6eeda', '#fff4d0', '#a4967b'], { dir: 30, spr: 160, v: 9, long: 1.7 });
    a = since(e, 32); crack(a, 168, 92, 46, 30, 7, '#efffe8', '#9df5a4'); bits(a, 168, 92, 10, 14, ['#9df5a4', '#f6eeda', '#a4967b'], { dir: 60, spr: 180, v: 9, long: 1.7 });
    a = since(e, 44); crack(a, 164, 94, 50, 20, 12, '#efffe8', '#9df5a4'); bits(a, 160, 90, 14, 24, ['#d9ceb6', '#4a4c56', '#9df5a4', '#f6eeda'], { dir: 80, spr: 200, v: 10, long: 1.3, spin: 1 }); dust(t - 44, X, 8, 26, { v: 90, r: 9 });
    a = t - 60; crack(a, X - 64, 48, 34, 180, 19); a = since(e, 60); crack(a, 152, 98, 54, 90, 17); bits(t - 60, X, 84, 14, 34, ['#d9ceb6', '#4a4c56', '#f6eeda', '#ffd98a'], { dir: 90, spr: 150, v: 11, long: 1.3, spin: 1, life: 20 }); dust(t - 60, X, 10, 36, { v: 100, r: 11, life: 18 });
    if (own && t > 47 && t < 58) sweat(J, t, 2); if (own && t > 68 && t < 90) sweat(J, t, 2); });
  return { n: 'Copier Jam', j: 'コピー地獄', noCase: true, hits: H, end: END, reach: 266, vy: 10.5, K: B.K, go: B.X, foe, bg, fx, B };
})();

const API = { a: A, b: Bm, c: C_ };
LV1.salary = API;
})();
