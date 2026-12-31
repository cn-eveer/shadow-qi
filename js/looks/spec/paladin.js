'use strict';
/* ALDRIC's ground specials (1.8.8, the owner's pick 'polished steel'): one piece of polished steel per move, thrown off his own shield rim, sword point or the spot he strikes on the floor.
   Rampart Charge = a crescent before the shield, Judgement Thrust = an arrowhead at the point, Crouching Slash = two sickles skimming the floor and turning up, Crusader Leap = a short crescent at the point, Floor Breaker = a flat crescent on the floor,
   Rising Blade = a forked blade going up, the two parries = a slim rim on the shield while it can answer (their answers: two small rims / a small arrowhead), Aegis = six plates in front of him that go one by one as it runs out.
   DRAWING ONLY. Nothing is drawn behind him. a = frames since the blow goes live. */
(() => {
const { clamp, mix, eo, ei, ss, back, rnd, RAD, lerpP } = LK, { lin, near, S } = SP;

/* ================= his body ================= */
/* arms: a1 = the sword arm (0 down, 90 forward, 180 up, the blade goes on from the forearm), the shield arm is placed by its hand */
const P = (h, lean, hd, f1, f2, h1, h2, a1u, a1l) => Object.assign(S(h, lean, hd, f1, f2, h1, h2), { a1u, a1l });
const RB = Object.assign(P(50, 8, -4, [30, 0], [-36, 0], [-26, 92], [28, 96], -46, 196)), RS = P(46, 34, -22, [64, 0], [-64, 0], [-20, 92], [80, 98], -52, 204); // Rampart Charge: coiled behind the shield / the whole weight thrown into it
const LB = P(60, -12, 6, [26, 0], [-34, 0], [0, 150], [30, 92], 158, 214), LS = P(52, 30, -20, [60, 0], [-66, 0], [60, 80], [6, 74], 88, 38); // Crusader Leap: the sword behind the head / brought down to the floor
const FB = P(66, -10, 0, [24, 20], [-24, 0], [-22, 92], [24, 156], -50, 190), FS = P(40, 38, -26, [46, 0], [-52, 3], [-18, 92], [70, 49], -60, 196); // Floor Breaker: the shield hauled up / its point in the floor, down on one knee
const TB = P(52, -8, 4, [34, 0], [-34, 0], [-32, 74], [44, 104], -66, 58), TS = P(48, 26, -16, [62, 0], [-66, 0], [90, 110], [10, 86], 84, 90); // Judgement Thrust: drawn back at the hip behind the shield / the whole arm behind the point
const CB = P(38, 26, -18, [38, 0], [-40, 3], [-30, 60], [36, 84], -58, -84), CS = P(37, 34, -22, [52, 0], [-54, 3], [80, 50], [2, 74], 62, 55); // Crouching Slash: low, the sword drawn round behind him / swept through at the ankles
const UB = P(40, 22, -14, [36, 0], [-38, 2], [-20, 50], [36, 88], -30, -46), US = P(56, 16, -14, [42, 0], [-48, 0], [80, 110], [-2, 86], 88, 92), UE = P(64, 2, -4, [32, 0], [-40, 0], [40, 150], [6, 90], 128, 152); // Rising Blade: from the floor / through them / up
const GB = P(54, 14, -8, [36, 0], [-38, 0], [-20, 92], [52, 104], -46, 190), GR = P(50, 10, -6, [36, 0], [-40, 0], [-40, 80], [54, 106], -58, -76); // the parries: the shield out, the sword held up / drawn back low for the answer
const AB = P(68, -4, 2, [20, 0], [-22, 0], [-20, 92], [48, 112], -34, 188); // Aegis: upright, the shield held out
for (const k of ['Rampart Charge', 'Judgement Thrust', 'Crouching Slash', 'Crusader Leap', 'Floor Breaker', 'Aegis']) TELL_MOVE.paladin[k] = ''; // (these wind-ups are their own readable shape)
const LEG = ['l1u', 'l1l', 'l2u', 'l2l'];
/* a long leap waits in the air: he strikes as he comes down, not before */
const when = e => { const a = e.t - e.S; return e.y <= 6 ? a : Math.min(a, e.vy < 0 ? -3 * lin(e.y, 4, 46) - 0.4 : -4); };
const act = (B, H, w0, sw, hold, F, A) => (e, p) => { const a = when(e); let q = lerpP(A || p, B, eo(lin(e.t, 0, w0))); if (a > -sw) q = lerpP(q, H, ei(lin(a, -sw, 0))); if (F && a > 1) q = lerpP(q, F, eo(lin(a, 1, 7))); if (e.y > 6 && a < 0) for (const k of LEG) q[k] = p[k]; const o = lin(a, hold, hold + 12); return o > 0 ? lerpP(q, p, ss(o)) : q; };
const early = fn => (e, p) => fn({ ...e, S: e.S - 2 }, p); // (the answers to a parry land two frames before their row says)
const stand = (B, w) => (e, p) => { const o = lin(e.t, e.end, e.end + 10); return lerpP(p, B, eo(lin(e.t, 0, w)) * (1 - ss(o))); };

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
const rim = e => [e.J.h2[0] + 25, e.J.h2[1] - 8]; // the front of his shield, as drawn
const blade = e => { const q = AL_TH(e.f), th = q != null ? q : Math.atan2(e.J.h1[1] - e.J.e1[1], e.J.h1[0] - e.J.e1[0]) + (e.mv.wrist || 0), L = 116 * (e.f.ch.scale || 1); return { h: e.J.h1, th, tip: [e.J.h1[0] + Math.cos(th) * L, e.J.h1[1] + Math.sin(th) * L] }; };


/* ================= the steel ================= */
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
/* the way the point of his sword has just come: a short round cut that ends at the point itself */
const sweep = (B, a) => { const tx = a < 0 ? 150 : B.tip[0] + 1, ty = a < 0 ? -2 : B.tip[1] + 3; return [tx - 56, ty + 50, u => mix(50, 75, Math.pow(u, 2)), 58, Math.atan2(-50, 56) / RAD]; };
/* an arrowhead: the edge in front, X, Y its point, l long, h half its height, w how deep the metal goes */
const head = (X, Y, l, h, w) => (i, k) => { const v = i / N * 2 - 1, m = Math.abs(v); return [X - l * Math.pow(m, 1.25) - w * k * (1 - Math.pow(m, 1.6)), Y - h * v * (1 - 0.12 * k)]; };
const burst = (e, x, y, r, ang, seed, n, dir, sp, v) => { if (e.hit > 0) { star(x, y, r * (1 - lin(e.hit, 1, 5)), ang, seed, ICE); filings(x, y, e.hit, n, seed + 4, dir, sp, v); } };
const thrust = (z, x0) => e => { const a = e.t - e.S, W = blade(e); if (a < -1) return gleam(W.h, W.tip, lin(e.t, e.S - 9 * z, e.S - 1), 4.5);
  const g = back(lin(a, -2, 1)), y = clamp(W.tip[1], 84, 136), X = mix(x0, near(e, -30, x0, 206), g), T = steel(head(X, y, 62 * z * g, 27 * z * g, 34 * z * g), 0, 1, a < 1 ? 6 : 17); if (a < 3) paint(T, NAVY, 4.5); else fly(T, a - 2, NAVY, 4, { from: [X - 70, y], v: 3.4, push: 2.6, up: 0.8, life: 13, spin: 34 });
  burst(e, X - 22, y, 40 * z, 0, 31, 22, 4, 48, 7.5); };
const guard = e => { const a = e.t - e.S, R = rim(e), f = e.f, m = e.mv; if (m.paPaid && !(f.spPa && f.spPa.m === m)) f.spPa = { m, fr: game.frame }; const k = m.paPaid ? game.frame - f.spPa.fr : -1; if (a < 0) return;
  const g = back(lin(a, 0, 3)) * (k >= 0 ? 1 : 1 - lin(e.t, e.end - 1, e.end + 3)); slim(e, R, g, k); };
const slim = (e, R, g, k) => { const y = R[1] - 2; if (g < 0.06) return; const T = steel(cres(R[0] - 46, y, () => 50, -44 * g, 40 * g, 11 * g, 1), 0, 1, 8 + (e.t >> 1) % 12);
  if (k < 2) paint(T, NAVY, 4); else fly(T, k - 1, NAVY, 3.5, { from: [R[0] - 46, y], v: 3, push: 2, up: 1, life: 12 }); if (k >= 0) { const x = clamp(e.dist - 14, 58, R[0] + 8); star(x, y, 34 * (1 - lin(k, 0, 5)), 0, 41, ICE); filings(x, y, k, 14, 45, 10, 70, 5.5); } };
const caught = e => { const f = e.f; if (!(f.spPa && f.spPa.m === e.mv)) f.spPa = { m: e.mv, fr: game.frame }; const k = game.frame - f.spPa.fr + 1; if (e.t < e.S - 1 && k < 13) slim(e, rim(e), 1, k); }, jab = thrust(0.8, 120); // (the rim breaks on the blow he has just caught)
const KS = {
  ram(e) { const a = e.t - e.S, R = rim(e), x = near(e, 8, 100, 138), y = R[1] - 4; if (a < -1) return gleam([R[0] - 2, y - 26], [R[0] - 2, y + 30], lin(e.t, e.S - 7, e.S - 1), 5);
    const g = back(lin(a, -2, 1)), at = cres(x - 60, y, () => 60, -66 * g, 54 * g, 21 * g, 1), P = steel(at, 0, 1, a < 1 ? 9 : 15); if (a < 3) paint(P, NAVY, 4.5); else fly(P, a - 2, NAVY, 4, { from: [x - 60, y], v: 3, push: 2.4, up: 1, life: 14 });
    if (e.hit > 0) { star(x + 4, y, 44 * (1 - lin(e.hit, 1, 5)), 0, 3, ICE); filings(x, y, e.hit, 26, 5, 6, 62, 7); } },
  fall(e) { const a = when(e), B = blade(e); if (a < -2) return gleam(B.h, B.tip, e.y > 6 ? 0 : lin(e.t, e.S - 9, e.S - 2), 4.5);
    if (a < -1 || (a <= 0 && e.y <= 6 && (e.mv.kLeapN != null ? e.mv.kLeapN > 0 && !(e.hit > 0) : e.dist > 188))) return; const [cx, cy, rf, A0, A1] = sweep(B, a), at = cres(cx, cy, rf, A0, A1, 30, 1, 1.25), P = steel(at, 0, a < 0 ? 0.6 : 1, 14);
    if (a < 3) paint(P, NAVY, 4.5); else fly(P, a - 2, NAVY, 4, { from: [70, 70], v: 4.2, push: 1.6, up: 1.4, life: 13, spin: 40 });
    if (e.hit > 0) { const x = near(e, 14, 70, 140), y = 52; star(x, y, 46 * (1 - lin(e.hit, 1, 5)), -50, 11, ICE); filings(x, y, e.hit, 22, 15, 20, 80, 7); } else if (e.y < 8 && a >= 0) filings(B.tip[0], 4, a, 10, 25, 70, 50, 5); },
  edge(e) { const a = e.t - e.S, R = rim(e), x0 = R[0] - 18; if (a < -1) return gleam([R[0] - 38, R[1] + 24], [R[0] - 19, R[1] - 36], lin(e.t, e.S - 8, e.S - 2), 5);
    const x1 = near(e, -16, 130, 190), g = eo(lin(a, -2, 1)), at = cres(x0 + 2, 11, () => (x1 - x0 - 2) * g, 88, -84, 46 * g, 0.24, 1), P = steel(at, 0, 1, 10); { SP.fp([[x0 - 6, 1], [x0 + 10, 5], [mix(x0, x1, g), 1], [x0 + 10, -4]], NAVY); if (a < 5) paint(P, NAVY, 4.5); else fly(P, a - 4, NAVY, 4, { from: [x0, -10], v: 2.2, push: 1.4, up: 2.2, life: 14, floor: -8 }); }
    if (e.hit > 0) { const x = Math.min(x1 - 6, e.dist - 6); star(x, 20, 42 * (1 - lin(e.hit, 1, 5)), 60, 21, ICE); filings(x, 12, e.hit, 24, 35, 64, 50, 7); } },
  point: thrust(1, 130),
  low(e) { const a = e.t - e.S, W = blade(e); if (a < -2) return gleam(W.h, W.tip, lin(e.t, e.S - 9, e.S - 3), 4.5);
    if (a < 0) return; const g = eo(lin(a, -1, 1)), x1 = near(e, -8, 118, 166), T = [], c = [x1 - 62, 74]; for (const [r, w, d, q] of [[72, 22, 0, 1], [47, 13, 6, 0.86]]) { const at = cres(c[0] - d, c[1], () => r, mix(-150, -158, g), mix(-140, -6 - 22 * (1 - q), g), w * g, 1, 1.35); T.push(...steel(at, 0, 1, a < 1 ? 12 : 20)); }
    if (a < 3) paint(T, NAVY, 4.5); else fly(T, a - 2, NAVY, 4, { from: [x1 - 80, 20], v: 3, push: 2.2, up: 2, life: 13, spin: 34 });
    burst(e, near(e, 10, 80, 150), 26, 42, 20, 51, 22, 34, 60, 7); },
  rise(e) { const a = e.t - e.S, W = blade(e); if (a < -2) return gleam(W.h, W.tip, lin(e.t, e.S - 8, e.S - 3), 4.5);
    if (a < 0) return; const g = eo(lin(a, -1, 1)), x1 = near(e, -6, 128, 182), T = []; for (const [r, w, A, dx] of [[96, 24, 40, 0], [70, 13, 56, -4]]) T.push(...steel(cres(x1 - 96 + dx, 78, u => mix(98, r, u), -40, mix(-38, A, g), w * g, 1, 0.72), 0, 1, a < 1 ? 14 : 21));
    if (a < 3) paint(T, NAVY, 4.5); else fly(T, a - 2, NAVY, 4, { from: [x1 - 80, 60], v: 3.2, push: 1, up: 3, life: 13, spin: 34 });
    burst(e, near(e, 12, 96, 168), 92, 36, 15, 61, 22, 66, 55, 7.5); },
  parry: guard, shove(e) { caught(e); const a = e.t - e.S, R = rim(e), y = R[1] - 2, g = back(lin(a, -3, 1)); if (a < -2) return; const T = []; for (const d of [0, 15]) { const s = 1 - d / 60; T.push(...steel(cres(R[0] - 40 + d * g, y, () => 48 * s, -58 * g * s, 50 * g * s, 13 * g, 1), 0, 1, 12)); } if (a < 3) paint(T, NAVY, 4); else fly(T, a - 2, NAVY, 3.5, { from: [R[0] - 50, y], v: 3, push: 2.4, up: 1, life: 12 }); if (a >= 0) { star(R[0] + 14, y, 40 * (1 - lin(a, 0, 5)), 0, 71, ICE); filings(R[0] + 14, y, a, 18, 75, 6, 60, 6.5); } },
  riposte(e) { caught(e); jab(e); }, aegis(e) { const R = rim(e); gleam([R[0] - 2, R[1] - 30], [R[0] - 2, R[1] + 26], lin(e.t, 2, e.S + 1), 5); } };
const POSE = { ram: act(RB, RS, 6, 3, 15), fall: act(LB, LS, 8, 3, 3), edge: act(FB, FS, 7, 4, 16), point: act(TB, TS, 6, 3, 14), low: act(CB, CS, 6, 4, 14), rise: act(UB, US, 5, 4, 11, UE), parry: stand(GB, 5), parry2: stand(GR, 5), shove: early(act(RB, RS, 4, 3, 10, null, GB)), riposte: early(act(TB, TS, 6, 3, 12, null, GR)), aegis: stand(AB, 5) };
KS.parry2 = KS.parry; KS.shove = early(KS.shove); KS.riposte = early(KS.riposte);
/* cut short before the blow: nothing of it is left behind */
const K2 = {}; for (const n in KS) { const fx = KS[n]; K2[n] = { pose: POSE[n], fx(e) { const f = e.f; if ((f.state !== 'attack' || f.move !== e.mv) && f.spTail && f.spTail.e.t < e.S) return; return fx(e); } }; }
const NAME = { 'Rampart Charge': 'ram', 'Judgement Thrust': 'point', 'Crouching Slash': 'low', 'Crusader Leap': 'fall', 'Floor Breaker': 'edge', 'Rising Blade': 'rise', 'Bulwark Parry': 'parry', 'Riposte Parry': 'parry2', 'Shield Shove': 'shove', 'Riposte': 'riposte', 'Aegis': 'aegis' };
{ const b = excalAura; excalAura = function (f, mv) { return mv && NAME[mv.label] ? 0 : b.apply(this, arguments); }; } // (no light sliding along his blade: the steel does the talking)
{ const b = drawGreatsword; drawGreatsword = function (J, C, o) { const f = LKF_NOW, m = f && f.key === 'paladin' && f.state === 'attack' && f.move; return m && NAME[m.label] && o && o.staffExt ? b.call(this, J, C, { ...o, staffExt: 0 }) : b.apply(this, arguments); }; } // (no blade of light past the tip: the arrowhead reaches there)
SP.add('paladin', l => NAME[l] || null, K2);
/* the Aegis while it is up: six plates in front of him, one goes for every sixth that is used up; all white for a moment when something breaks on it */
{ const b = drawAegis; drawAegis = function (f) { if (f.key !== 'paladin') return b.apply(this, arguments);
  const left = Math.min((f.guard - (f.aegisFloor || 0)) / AEGIS_COST, f.aegisT / 240), n = clamp(Math.ceil(left * 6), 1, 6), h = f.aegisHitT != null ? game.frame - f.aegisHitT : 99, g = back(lin(240 - f.aegisT, 0, 7)); if (g < 0.05 || (left < 0.12 && (game.frame >> 2) % 2)) return;
  ctx.save(); ctx.translate(f.x + (f.animDX || 0), GROUND - f.y); ctx.scale(f.facing, -1); const X = 24 + (h < 6 ? -4 * (1 - h / 6) : 0), at = cres(X, 94, () => 66 * mix(0.8, 1, g), -46 * g, 46 * g, 15 * g, 1), T = steel(at, 0, 1, (240 - f.aegisT) % 90 < 30 ? (240 - f.aegisT) % 90 : -20), D = T.length - n, S0 = T.filter((_, i) => i >= Math.ceil(D / 2) && i < T.length - Math.floor(D / 2));
  paint(S0, NAVY, 4.5); if (h < 5) for (const q of S0) SP.fp(q.out, '#ffffff'); if (h < 13) { star(X + 70, 96, 32 * (1 - h / 5), 0, 81, ICE); filings(X + 68, 96, h, 12, 85, 8, 70, 5.5); } ctx.restore(); }; }
})();
