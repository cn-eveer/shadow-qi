'use strict';
/* ALDRIC, three concepts for his ground specials (window.CAND_PICK = 'A' | 'B' | 'C'): A cold steel, B heraldry, C carved stone. DRAWING ONLY.
   Every mark is born at his shield rim, his sword edge or the floor where they strike, and goes forward from there. Nothing is drawn behind him. */
(() => {
const { clamp, mix, eo, ei, ss, back, rnd, RAD, lerpP } = LK, { lin, near, S } = SP;
const KS = {}, PICK = window.CAND_PICK || 'A';

/* ================= his body: the same three strikes for all three concepts ================= */
const RB = S(50, 8, -4, [30, 0], [-36, 0], [-26, 92], [28, 96]), RS = S(46, 34, -22, [64, 0], [-64, 0], [-20, 92], [80, 98]); // Rampart Charge: coiled behind the shield / the whole weight thrown into it
Object.assign(RB, { a1u: -46, a1l: 196 }); Object.assign(RS, { a1u: -52, a1l: 204 });
const LB = S(60, -12, 6, [26, 0], [-34, 0], [0, 150], [30, 92]), LS = S(52, 30, -20, [60, 0], [-66, 0], [60, 80], [6, 74]); // Crusader Leap: the sword behind the head / brought down to the floor
Object.assign(LB, { a1u: 158, a1l: 214 }); Object.assign(LS, { a1u: 88, a1l: 38 });
const FB = S(66, -10, 0, [24, 20], [-24, 0], [-22, 92], [24, 156]), FS = S(40, 38, -26, [46, 0], [-52, 3], [-18, 92], [70, 49]); // Floor Breaker: the shield hauled up / its point in the floor, down on one knee
Object.assign(FB, { a1u: -50, a1l: 190 }); Object.assign(FS, { a1u: -60, a1l: 196 });
for (const k of ['Rampart Charge', 'Crusader Leap', 'Floor Breaker']) TELL_MOVE.paladin[k] = ''; // (these wind-ups are their own readable shape)
const LEG = ['l1u', 'l1l', 'l2u', 'l2l'];
/* a long leap waits in the air: he strikes as he comes down, not before */
const when = e => { const a = e.t - e.S; return e.y <= 6 ? a : Math.min(a, e.vy < 0 ? -3 * lin(e.y, 4, 46) - 0.4 : -4); };
const act = (B, H, w0, sw, hold) => (e, p) => { const a = when(e); let q = lerpP(p, B, eo(lin(e.t, 1, w0))); if (a > -sw) q = lerpP(q, H, ei(lin(a, -sw, 0))); if (e.y > 6 && a < 0) for (const k of LEG) q[k] = p[k]; const o = lin(a, hold, hold + 12); return o > 0 ? lerpP(q, p, ss(o)) : q; };
const POSE = { ram: act(RB, RS, 7, 3, 15), fall: act(LB, LS, 9, 3, 3), edge: act(FB, FS, 8, 4, 16) };

/* ================= pieces: flat plates [colour, points] round a centre; whole until they break, then every one flies by itself ================= */
const mid = p => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };
const pc = (out, L, o) => ({ out, L, c: mid(out), ...(o || {}) });
const paint = (P, line, w) => { ctx.lineJoin = 'miter'; ctx.miterLimit = 3; ctx.strokeStyle = line; ctx.lineWidth = w; for (const q of P) for (const o of q.multi ? q.L.map(l => l[1]) : [q.out]) { LK.path(o, true); ctx.stroke(); } for (const q of P) for (const [c, p] of q.L) { LK.path(p, true); ctx.fillStyle = c; ctx.fill(); } };
const fly = (P, k, line, w, o) => { const life = o.life || 14; P.forEach((q, i) => { const r1 = rnd(i * 1.7 + 3), r2 = rnd(i * 2.9 + 8), r3 = rnd(i * 4.3 + 1), dx = q.c[0] - o.from[0], dy = q.c[1] - o.from[1], D = Math.hypot(dx, dy) || 1, L = life * (0.7 + 0.3 * r3); if (k >= L) return;
  let x = q.c[0] + (dx / D * o.v * (0.5 + r1) + o.push * (0.6 + 0.8 * r2)) * k, y = q.c[1] + (dy / D * o.v * (0.4 + 0.8 * r2) + (o.up || 0) * (0.5 + r1)) * k - (o.g == null ? 0.3 : o.g) * k * k, rot = (r2 - 0.5) * (o.spin || 26) * k, z = 1 - Math.pow(k / L, 3); const fl = o.floor == null ? 3 : o.floor; if (y < fl) { y = fl; rot *= 0.4; }
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot * RAD); ctx.scale(z * (o.flip ? Math.max(0.12, Math.abs(Math.cos(k * (0.24 + 0.2 * r1)))) : 1), z); ctx.translate(-q.c[0], -q.c[1]); paint([q], line, w); ctx.restore(); }); };
const halve = (p, c, ang) => { const n = [Math.cos(ang), Math.sin(ang)], d = q => (q[0] - c[0]) * n[0] + (q[1] - c[1]) * n[1], R = [[], []]; p.forEach((a, i) => { const b = p[(i + 1) % p.length], A = d(a), B = d(b); R[A >= 0 ? 0 : 1].push(a); if ((A >= 0) !== (B >= 0)) { const u = A / (A - B), m = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; R[0].push(m); R[1].push(m); } }); return R; };
const put = (pts, x, y, r, sx, sy) => { const c = Math.cos(r * RAD), s = Math.sin(r * RAD); return pts.map(q => { const X = q[0] * sx, Y = q[1] * (sy == null ? sx : sy); return [x + X * c - Y * s, y + X * s + Y * c]; }); };
/* a hard star where it struck: uneven points, long ones forward */
const star = (x, y, r, ang, seed, cols) => { if (r < 2) return; for (const [c, k] of cols) { const p = [], n = 9; for (let i = 0; i < n * 2; i++) { const q = (ang + i * 180 / n) * RAD, f = 0.62 + 0.38 * Math.cos(q - ang * RAD), L = i % 2 ? 0.26 : (0.5 + 0.55 * rnd(seed + i)) * (0.55 + 0.6 * f); p.push([x + Math.cos(q) * r * L * k, y + Math.sin(q) * r * L * k]); } SP.fp(p, c); } };
const flat = fn => SP.above(fn);
const rim = e => [e.J.h2[0] + 25, e.J.h2[1] - 8]; // the front of his shield, as drawn
const blade = e => { const w = e.mv.wrist || 0, th = Math.atan2(e.J.h1[1] - e.J.e1[1], e.J.h1[0] - e.J.e1[0]) + w, L = 116 * (e.f.ch.scale || 1); return { h: e.J.h1, th, tip: [e.J.h1[0] + Math.cos(th) * L, e.J.h1[1] + Math.sin(th) * L] }; };

/* ================= A: COLD STEEL ================= */
const N = 30, NAVY = '#14171f';
/* a crescent as points: rf(u) = radius, sq = how flat it lies */
const cres = (cx, cy, rf, a0, a1, W, sq, pw) => { const O = [], w = []; for (let i = 0; i <= N; i++) { const u = i / N, a = mix(a0, a1, u) * RAD, r = rf(u); O.push([Math.cos(a), Math.sin(a) * sq, r]); w.push(W * Math.pow(Math.sin(Math.PI * Math.pow(u, pw || 1)), 0.8)); } const at = (i, k) => [cx + O[i][0] * (O[i][2] - w[i] * k), cy + O[i][1] * (O[i][2] - w[i] * k)]; return at; };
const band = (at, i0, i1, k0, k1) => { const p = []; for (let i = i0; i <= i1; i++) p.push(at(i, k0)); for (let i = i1; i >= i0; i--) p.push(at(i, k1)); return p; };
/* polished like a blade: dark hollow inside, a hard horizon, a bright bevel, a white cutting edge; two black reflections run across it */
const steel = (at, k0, k1, run) => { const cuts = [0, 5, 9, 14, 18, 23, 30], P = [], a = Math.round(k0 * N), b = Math.round(k1 * N); for (let s = 0; s < cuts.length - 1; s++) { const i0 = Math.max(a, cuts[s]), i1 = Math.min(b, cuts[s + 1]); if (i1 <= i0) continue; const L = [['#3a414d', band(at, i0, i1, 0, 1)], ['#7f8895', band(at, i0, i1, 0, 0.72)], ['#cdd3da', band(at, i0, i1, 0, 0.5)]];
  for (const m of [run, run + 9]) { const j0 = Math.max(i0, m), j1 = Math.min(i1, m + (m === run ? 3 : 1)); if (j1 > j0) L.push(['#959eaa', band(at, j0, j1, 0.14, 0.5)], ['#1d222b', band(at, j0, j1, 0.5, 0.72)]); } L.push(['#ffffff', band(at, i0, i1, 0, 0.17)]); P.push(pc(band(at, i0, i1, 0, 1), L)); } return P; };
const filings = (x, y, a, n, seed, ang, sp, v) => { if (a < 0 || a > 13) return; const f = 1 - Math.pow(a / 13, 2), D = [], W = []; for (let i = 0; i < n; i++) { const q = (ang + (rnd(seed + i) - 0.5) * 2 * sp) * RAD, s = v * (0.35 + 0.9 * rnd(seed + i * 2.3)), T = eo(a / 12) * 12 + 2.4, hot = i % 3 === 0, px = x + Math.cos(q) * s * T, py = y + Math.sin(q) * s * T - 0.13 * T * T, r = (hot ? 5 + 5 * rnd(seed + i * 3.7) : 3.5 + 5.5 * rnd(seed + i * 3.7)) * f; if (py < 1) continue; const h = hot ? Math.atan2(Math.sin(q) * s - 0.26 * T, Math.cos(q) * s) : q + (rnd(i + seed) - 0.5) * 0.5 * a; (hot ? W : D).push(put(hot ? [[2.2, 0], [0, 0.26], [-1.2, 0], [0, -0.26]] : [[1.8, 0.5], [0.2, 0.42], [-1.5, -0.3], [0, -0.12]], px, py, h / RAD, r)); }
  for (const [A, c, l] of [[D, '#c4cad2', NAVY], [W, '#fff3d8', '#f07a1e']]) { ctx.beginPath(); for (const t of A) { t.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); } ctx.strokeStyle = l; ctx.lineWidth = 2.2; ctx.stroke(); ctx.fillStyle = c; ctx.fill(); } };
const ICE = [['#14171f', 1.3], ['#ff9a3c', 1.08], ['#ffffff', 0.86]];
/* the light runs up his own rim or edge before the blow */
const gleam = (p, q, u, w) => { if (u <= 0 || u >= 1) return; const m = k => [mix(p[0], q[0], k), mix(p[1], q[1], k)], a = m(clamp(u - 0.24, 0, 1)), b = m(u), c = m(clamp(u + 0.1, 0, 1)), L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, n = [-(q[1] - p[1]) / L * w, (q[0] - p[0]) / L * w]; SP.fp([a, [b[0] + n[0], b[1] + n[1]], c, [b[0] - n[0], b[1] - n[1]]], '#ffffff'); };
/* the way the point of his sword has just come: a round cut that ends at the point itself */
const sweep = (B, a) => { const tx = a < 0 ? 150 : B.tip[0] + 1, ty = a < 0 ? -2 : B.tip[1] + 3, cx = tx - 84, cy = ty + 72, r1 = Math.hypot(84, 72); return [cx, cy, u => mix(66, r1, Math.pow(u, 2)), 62, Math.atan2(-72, 84) / RAD]; };
const A = {
  ram(e) { const a = e.t - e.S, R = rim(e), x = near(e, 8, 100, 138), y = R[1] - 4; if (a < -1) return gleam([R[0] - 2, y - 26], [R[0] - 2, y + 30], lin(e.t, e.S - 7, e.S - 1), 5);
    const g = back(lin(a, -2, 1)), at = cres(x - 60, y, () => 60, -66 * g, 54 * g, 21 * g, 1), P = steel(at, 0, 1, a < 1 ? 9 : 15); if (a < 3) paint(P, NAVY, 4.5); else fly(P, a - 2, NAVY, 4, { from: [x - 60, y], v: 3, push: 2.4, up: 1, life: 14 });
    if (e.hit > 0) { star(x + 4, y, 44 * (1 - lin(e.hit, 1, 5)), 0, 3, ICE); filings(x, y, e.hit, 26, 5, 6, 62, 7); } },
  fall(e) { const a = when(e), B = blade(e); if (a < -2) return gleam(B.h, B.tip, e.y > 6 ? 0 : lin(e.t, e.S - 9, e.S - 2), 4.5);
    if (a < -1) return; const [cx, cy, rf, A0, A1] = sweep(B, a), at = cres(cx, cy, rf, A0, A1, 30, 1, 1.25), P = steel(at, 0, a < 0 ? 0.6 : 1, 14);
    if (a < 3) paint(P, NAVY, 4.5); else fly(P, a - 2, NAVY, 4, { from: [70, 70], v: 4.2, push: 1.6, up: 1.4, life: 13, spin: 40 });
    if (e.hit > 0) { const x = near(e, 14, 70, 140), y = 52; star(x, y, 46 * (1 - lin(e.hit, 1, 5)), -50, 11, ICE); filings(x, y, e.hit, 22, 15, 20, 80, 7); } else if (e.y < 8 && a >= 0) filings(B.tip[0], 4, a, 10, 25, 70, 50, 5); },
  edge(e) { const a = e.t - e.S, R = rim(e), x0 = R[0] - 18; if (a < -1) return gleam([R[0] - 38, R[1] + 24], [R[0] - 19, R[1] - 36], lin(e.t, e.S - 8, e.S - 2), 5);
    const x1 = near(e, -16, 130, 190), g = eo(lin(a, -2, 1)), at = cres(x0 + 2, 11, () => (x1 - x0 - 2) * g, 88, -84, 46 * g, 0.24, 1), P = steel(at, 0, 1, 10); (fn => fn())(() => { SP.fp([[x0 - 6, 1], [x0 + 10, 5], [mix(x0, x1, g), 1], [x0 + 10, -4]], NAVY); if (a < 5) paint(P, NAVY, 4.5); else fly(P, a - 4, NAVY, 4, { from: [x0, -10], v: 2.2, push: 1.4, up: 2.2, life: 14, floor: -8 }); });
    if (e.hit > 0) { const x = Math.min(x1 - 6, e.dist - 6); star(x, 20, 42 * (1 - lin(e.hit, 1, 5)), 60, 21, ICE); filings(x, 12, e.hit, 24, 35, 64, 50, 7); } } };

/* ================= B: HERALDRY ================= */
const INKB = '#0b1440', OR = '#ffc62e', ORD = '#c98408', AZ = '#2a5be0', AZD = '#183a9e', AR = '#fff8e2';
const loz = (x, y, w, h, r, c, d, b) => { const o = [[0, h], [w, 0], [0, -h], [-w, 0]], q = (k, s) => put(o.map(v => [v[0] * k, v[1] * k]), x, y, r, s || 1), i = q(0.62), O = q(1); return pc(O, [[b, O], [c, i], [d, [i[0], i[1], i[2]]]]); };
/* a lily point: three straight-cut leaves on a bar */
const LMID = [[0, 32], [8, 13], [4, -2], [-4, -2], [-8, 13]], LSIDE = [[6, -2], [9, 9], [18, 15], [25, 4], [20, -5], [17, 4], [12, -2]], LBAR = [[-13, -2], [13, -2], [13, -8], [-13, -8]], LFOOT = [[7, -8], [0, -24], [-7, -8]], flipX = p => p.map(q => [-q[0], q[1]]).reverse();
const lily = (x, y, r, s, c, d) => { const q = p => put(p, x, y, r, s); return pc(q(LMID), [[c, q(LSIDE)], [d, q(flipX(LSIDE))], [c, q(LFOOT)], [c, q(LMID)], [d, q([[0, 32], [-8, 13], [-4, -2], [0, -2]])], [AR, q(LBAR)]], { multi: 1, whole: 1 }); };
const chev = (x, y, h, dx, th, c, d) => { const O = [[x - dx, y + h], [x, y], [x - dx, y - h], [x - dx - th, y - h], [x - th * 1.25, y], [x - dx - th, y + h]]; return pc(O, [[c, O], [d, [O[1], O[2], O[3], O[4]]]]); };
/* a chevron falls into two arms when it breaks */
const arms = P => { const r = []; for (const q of P) { if (q.whole) { r.push(q); continue; } if (q.out.length !== 6) { r.push(q); continue; } const O = q.out, c = q.L[0][0], d = q.L[1][0], U = [O[0], O[1], O[4], O[5]], D = [O[1], O[2], O[3], O[4]]; r.push(pc(U, [[c, U]]), pc(D, [[d, D]])); } return r; };
const GOLD = [[INKB, 1.32], [OR, 1.12], ['#ffffff', 0.74]];
const confetti = (x, y, a, n, seed, ang, sp, v) => { if (a < 0 || a > 15) return; for (let i = 0; i < n; i++) { const q = (ang + (rnd(seed + i) - 0.5) * 2 * sp) * RAD, s = v * (0.4 + 0.8 * rnd(seed + i * 2.1)), T = eo(a / 14) * 12 + 1, px = x + Math.cos(q) * s * T, py = Math.max(3, y + Math.sin(q) * s * T - 0.05 * a * a * 1.4), z = 1 - Math.pow(a / 15, 3), w = (4 + 3.5 * rnd(seed + i * 5)) * z, tw = Math.max(0.15, Math.abs(Math.cos(a * 0.35 + i))); const O = put([[0, 1.45], [tw, 0], [0, -1.45], [-tw, 0]], px, py, i * 23, w); LK.path(O, true); ctx.strokeStyle = INKB; ctx.lineWidth = 2.4; ctx.stroke(); ctx.fillStyle = [OR, AZ, AR][i % 3]; ctx.fill(); } };
const B = {
  ram(e) { const a = e.t - e.S, R = rim(e), y = R[1] - 3; if (a < -2) return; const g = back(lin(a, -3, 1)), x = mix(R[0] - 6, near(e, 9, 104, 140), g), P = [];
    P.push(chev(x - 27 * g, y, 30 * g, 18 * g, 10, AZ, AZD), chev(x - 13 * g, y, 40 * g, 25 * g, 12, OR, ORD), chev(x, y, 45 * g, 30 * g, 10, AR, '#cfd8f2')); if (g > 0.5) { for (const s of [1, -1]) P.push(lily(x - 43 * g, y + s * 61 * g, s > 0 ? -24 : -156, 0.7 * g, OR, ORD)); P.push(loz(x - 46, y, 12 * g, 15 * g, 0, AZ, AZD, OR)); }
    if (a < 4) paint(P, INKB, 5); else fly(arms(P), a - 3, INKB, 4, { from: [x - 60, y], v: 3.6, push: 1.6, up: 1, life: 15, flip: 1, g: 0.22 });
    if (e.hit > 0) { star(x + 4, y, 44 * (1 - lin(e.hit, 1, 5)), 0, 6, GOLD); confetti(x, y, e.hit, 16, 7, 10, 70, 6.5); } },
  fall(e) { const a = when(e), W = blade(e); if (a < -1) return; const [cx, cy, rf, A0, A1] = sweep(W, a), P = [], n = 5, K = a < 0 ? 0.55 : 1, gr = back(lin(a, -2, 1)), C = (u, d) => { const q = mix(A0, A1, u) * RAD, R = rf(u) + d; return [cx + Math.cos(q) * R, cy + Math.sin(q) * R]; }, bd = (u0, u1, d0, d1) => { const o = [], z = 5; for (let i = 0; i <= z; i++) o.push(C(mix(u0, u1, i / z), d1)); for (let i = z; i >= 0; i--) o.push(C(mix(u0, u1, i / z), d0)); return o; };
    /* a bend: a blue band edged with gold and white, a gold lozenge on every piece, a lily for its point */
    for (let i = 0; i < n; i++) { const u0 = i / n * 0.93, u1 = (i + 1) / n * 0.93, m = (u0 + u1) / 2; if (u1 > K) break; const w = mix(22, 36, m) * gr, O = bd(u0, u1, -w, 0), c = C(m, -w / 2), tg = (mix(A0, A1, m)) , l = mix(5.5, 9, m) * gr; if (i === 0) { O.splice(5 + 6, 1); }
      P.push(pc(O, [[AZ, O], [AZD, bd(u0, u1, -w, -w / 2)], [AR, bd(u0, u1, -4.5, 0)], [OR, bd(u0, u1, -9, -4.5)], [ORD, bd(u0, u1, -w, -w + 5)], [INKB, put([[0, l * 1.15 + 3], [l + 2.4, 0], [0, -l * 1.15 - 3], [-l - 2.4, 0]], c[0], c[1], tg, 1)], [OR, put([[0, l * 1.15], [l, 0], [0, -l * 1.15], [-l, 0]], c[0], c[1], tg, 1)], [ORD, put([[0, l * 1.15], [0, -l * 1.15], [-l, 0]], c[0], c[1], tg, 1)]])); }
    if (a >= 0) { const c = C(0.95, -16); P.push(lily(c[0], c[1], -138, 0.95 * gr, OR, ORD)); }
    if (a < 3) paint(P, INKB, 5); else fly(P, a - 2, INKB, 4, { from: [cx, cy], v: 4.4, push: 1, up: 1.2, life: 14, flip: 1, g: 0.25 });
    if (e.hit > 0) { const x = near(e, 14, 70, 140); star(x, 50, 46 * (1 - lin(e.hit, 1, 5)), -45, 16, GOLD); confetti(x, 50, e.hit, 16, 17, 30, 80, 6.5); } },
  edge(e) { const a = e.t - e.S, R = rim(e), x0 = R[0] - 12; if (a < -1) return; const x1 = near(e, -14, 134, 188), n = 5, P = [], w = (x1 - x0) / n;
    for (let i = 0; i < n; i++) { const g = back(lin(a, -1.4 + i * 0.3, 0 + i * 0.25)), u = i / (n - 1), h = mix(26, 46, u) * g, x = x0 + w * i, gold = i % 2 === 0; if (g < 0.1) continue; if (gold) { const z = mix(0.62, 0.9, u) * g; P.push(lily(x + w * 0.5, 23 * z, -8, z, OR, ORD)); continue; } const O = [[x - 1, -2], [x + w * 0.42, h * 0.56], [x + w * 0.78, h], [x + w * 0.92, h * 0.5], [x + w + 1, -2]]; P.push(pc(O, [[gold ? OR : AZ, O], [gold ? ORD : AZD, [[x + w * 0.5, -2], O[2], O[3], O[4]]], [gold ? AR : OR, [O[0], O[1], O[2], [x + w * 0.52, h * 0.5], [x + w * 0.18, -2]]]])); }
    const bar = [[x0 - 14, -5], [x0 - 6, 6], [mix(x0, x1 + 8, lin(a, -2, 1)), 6], [mix(x0, x1 + 14, lin(a, -2, 1)), -5]]; flat(() => { if (a < 6) paint([...P, pc(bar, [[AZD, bar], [OR, [[x0 - 9, 2], bar[1], bar[2], [bar[2][0] + 3, 2]]]])], INKB, 5); else fly(P, a - 5, INKB, 4, { from: [x0, -20], v: 2, push: 0.8, up: 3.4, life: 14, flip: 1 }); });
    if (e.hit > 0) { const x = Math.min(x1 - 4, e.dist - 4); star(x, 30, 40 * (1 - lin(e.hit, 1, 5)), 70, 26, GOLD); confetti(x, 24, e.hit, 16, 27, 74, 50, 7); } } };

/* ================= C: CARVED STONE ================= */
const EDG = '#241b22', TOP = '#f0e6cf', FRO = '#bfb196', FRL = '#d5c8ad', SID = '#76695f', DRK = '#4b4042';
/* a dressed block standing on the floor at x: w wide, h high, leaning by r degrees; k = kind of top; out of the ground by g (0..1) */
const block = (x, w, h, r, g, cut2, s, y0) => { const y = -(1 - g) * (h + 6 + (y0 || 0)) - 4 + (y0 || 0), d = w * 0.34, q = p => put(p, x, y, r, 1), F = [[-w / 2, 0], [w / 2, 0], [w / 2, h - cut2], [-w / 2, h]], T = [[-w / 2, h], [w / 2, h - cut2], [w / 2 + d, h - cut2 + d * 0.5], [-w / 2 + d, h + d * 0.5]], Z = [[w / 2, 0], [w / 2 + d, 2], [w / 2 + d, h - cut2 + d * 0.5], [w / 2, h - cut2]], m = 4.5, hy = h * 0.52;
  const out = q([F[0], F[1], Z[1], Z[2], T[3], F[3]]), L = [[FRO, q(F)], [FRL, q([[-w / 2 + m, m], [w / 2 - m, m], [w / 2 - m, h - cut2 - m], [-w / 2 + m, h - m - 1]])], [FRO, q([[-w / 2 + m + 2.4, m + 2.4], [w / 2 - m, m], [w / 2 - m, h - cut2 - m], [w / 2 - m - 2.4, h - cut2 - m - 2], [w / 2 - m - 2.4, m + 2.4]])], [SID, q(Z)], [TOP, q(T)], [EDG, q([[-w * 0.1, h - cut2 * 0.4], [-w * 0.02, h * 0.74], [-w * 0.2, h * 0.5], [w * 0.02, h * 0.3], [-w * 0.12, h * 0.52], [w * 0.06, h * 0.75]])]];
  return { p: pc(out, L), F: q(F), T: q(T), s }; };
const rubble = Bk => { const r = []; Bk.forEach((b, j) => { const c = mid(b.F); for (const h of halve(b.F, c, 1.45 + 0.3 * rnd(j))) if (h.length > 2) for (const v of halve(h, mid(h), 0.2 + 0.5 * rnd(j + 4))) if (v.length > 2) { const m = mid(v), li = halve(v, [m[0] - 1, m[1] + 4], 1.9)[0], da = halve(v, [m[0] + 5, m[1]], -0.2)[0]; r.push(pc(v, [[FRO, v], ...(da.length > 2 ? [[SID, da]] : []), ...(li.length > 2 ? [[TOP, li]] : [])])); } }); return r; };
const grit = (x, y, a, n, seed, ang, sp, v) => { if (a < 0 || a > 16) return; for (let i = 0; i < n; i++) { const q = (ang + (rnd(seed + i) - 0.5) * 2 * sp) * RAD, s = v * (0.4 + 0.8 * rnd(seed + i * 2.1)), T = a + 3, px = x + Math.cos(q) * s * T, py = Math.max(3, y + Math.sin(q) * s * T - 0.32 * T * T), r = (3 + 4.6 * rnd(seed + i * 5)) * (1 - Math.pow(a / 16, 4)), O = put([[-1, -0.6], [0.7, -0.8], [1, 0.3], [0, 1], [-0.9, 0.5]], px, py, i * 47 + a * 14 * (rnd(i) - 0.5), r); LK.path(O, true); ctx.strokeStyle = EDG; ctx.lineWidth = 2.6; ctx.stroke(); ctx.fillStyle = FRO; ctx.fill(); SP.fp([O[2], O[3], O[4]], TOP); } };
/* stone dust: broad, low, flat-cut clouds that roll forward */
const dust = (x, a, n, seed, w) => { if (a < 0 || a > 18) return; const f = 1 - a / 18; const Q = [new Path2D(), new Path2D()]; for (let i = 0; i < n; i++) { const px = x + (i / n) * w + eo(a / 16) * (14 + 34 * rnd(seed + i)), r = (7 + 9 * rnd(seed + i * 3)) * (0.5 + 0.8 * eo(a / 9)) * (0.35 + 0.65 * f), py = r * 0.3 + eo(a / 16) * 10 * rnd(seed + i * 7), O = []; for (let j = 0; j < 9; j++) { const q = j / 9 * 6.283, z = r * (0.84 + 0.32 * rnd(i * 9 + j)); O.push([px + Math.cos(q) * z * 1.35, py + Math.sin(q) * z * 0.8]); } SP.poly(Q[0], O); SP.poly(Q[1], O.map(p => [px - 2 + (p[0] - px) * 0.72, py + r * 0.24 + (p[1] - py) * 0.6])); }
  LK.alpha(Math.min(1, f * 1.6), () => { ctx.fillStyle = '#9c8c86'; ctx.fill(Q[0]); ctx.fillStyle = '#d8cab6'; ctx.fill(Q[1]); }); };
/* the floor torn open under the stones */
const gash = (x0, x1, g) => { if (g <= 0) return; const p = [], n = 8; for (let i = 0; i <= n; i++) p.push([mix(x0, x1, i / n), (i % 2 ? 6 : 2.5) * g * (i === 0 || i === n ? 0 : 1)]); for (let i = n; i >= 0; i--) p.push([mix(x0, x1, i / n), -(i % 2 ? 3 : 6) * g * (i === 0 || i === n ? 0 : 1)]); SP.fp(p, '#1a1218'); };
const stones = (e, Bk, br, o) => { const a = e.t - e.S; flat(() => { if (a < br) paint(Bk.map(b => b.p), EDG, 5); else fly(rubble(Bk), a - br + 1, EDG, 4, { life: 17, g: 0.42, spin: 22, ...o }); }); };
const PALE = [['#6b5a4c', 1.2], ['#fff6df', 0.95]];
const C = {
  ram(e) { const a = e.t - e.S, R = rim(e), x = near(e, 30, 92, 118); if (a < -4) return; const g = k => back(lin(a, -4 + k, 0 + k * 0.6)), Bk = [block(x - 24, 28, 40, -6, g(0), 5, 1), block(x + 4, 36, 47, -10, g(1), 0, 2), block(x + 13 + 7 * lin(a, 0, 1), 38, 44, -10 - 7 * lin(a, 0, 1), g(1), -9, 5, 47)].filter((b, i) => a > -4 + i); gash(x - 48, x + 30, lin(a, -4, 0) * (1 - lin(a, 14, 22)));
    dust(x - 46, a + 2, 7, 3, 92); stones(e, Bk, 3, { from: [R[0] - 30, 60], v: 3, push: 3, up: 3 }); if (e.hit > 0) { star(x + 16, R[1] - 6, 38 * (1 - lin(e.hit, 1, 5)), 0, 6, PALE); grit(x + 14, 90, e.hit, 13, 7, 30, 60, 5.4); } },
  fall(e) { const a = when(e), W = blade(e), x = clamp(W.tip[0] - 14, 80, 144); if (a < -1 || e.y > 8) return; const g = k => back(lin(a, -1 + k, 0.7 + k * 0.4)), Bk = [block(x - 32, 32, 36, 24, g(0), 6, 1), block(x + 14, 34, 58, -24, g(0.2), -8, 2)]; gash(x - 58, x + 44, lin(a, -1, 1) * (1 - lin(a, 10, 18)));
    dust(x - 58, a + 1, 8, 13, 108); stones(e, Bk, 3, { from: [x - 8, -10], v: 3.6, push: 0.8, up: 3 }); if (e.hit > 0) { star(x - 6, 44, 38 * (1 - lin(e.hit, 1, 5)), 80, 9, PALE); grit(x - 4, 30, e.hit, 15, 17, 82, 60, 6.4); } },
  edge(e) { const a = e.t - e.S, R = rim(e), x0 = R[0] - 4, x1 = near(e, -12, 134, 186), n = 4; if (a < -1) return; const Bk = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), g = back(lin(a, -1.2 + i * 0.35, 0.1 + i * 0.28)); if (g > 0.06) Bk.push(block(mix(x0 + 8, x1 - 16, u), 24 + 4 * u, mix(22, 50, u), -10 - 12 * u, g, i % 2 ? -7 : 6, i)); } gash(x0 - 14, x1 + 8, lin(a, -2, 1) * (1 - lin(a, 16, 24)));
    dust(x0 - 8, a + 1, 8, 23, x1 - x0); stones(e, Bk, 6, { from: [x0, -20], v: 2.2, push: 1, up: 3 }); if (e.hit > 0) { const x = Math.min(x1 - 4, e.dist - 4); star(x, 46, 34 * (1 - lin(e.hit, 1, 5)), 80, 19, PALE); grit(x - 10, 30, e.hit, 13, 27, 80, 50, 6); } } };

const K = { A, B, C }[PICK]; for (const n of ['ram', 'fall', 'edge']) KS[n] = { pose: POSE[n], fx: K[n] };
{ const b = excalAura; excalAura = function (f, mv) { return mv && NAME[mv.label] ? 0 : b.apply(this, arguments); }; } // (no light sliding along his blade: the material does the talking)
const NAME = { 'Rampart Charge': 'ram', 'Crusader Leap': 'fall', 'Floor Breaker': 'edge' };
SP.add('paladin', l => NAME[l] || null, KS);
})();
