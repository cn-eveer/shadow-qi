'use strict';
/* TANAKA, Lv1 attack: b = Approval Stamp. Real office furniture, drawn seriously; the comedy is in the acting.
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
  return { n: 'Approval Stamp', j: '決裁印', noCase: true, hits: H, end: END, reach: 235, lunge: [258, 80], vy: 10.5, K: B.K, go: B.X, foe, bg, fx, B };
})();

const API = { b: Bm };
LV1.salary = API;
})();
