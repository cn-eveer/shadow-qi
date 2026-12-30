'use strict';
/* MILES, Lv1: a = Road Ripper (the road itself), b = Lace Snare (one long lace), c = Starting Gun (track, blocks, tape). Legs do all of it. Drawing is pure. */
(() => {
const { mix, clamp, ss, eo, rnd, RAD } = LK, S = .95, TH = 36 * S, SH = 37 * S, FL = 4;
/* ================= the rig: hip and feet are placed in px from the PRESS point (so a planted foot stays planted), arms are angles; every channel is a monotone curve through its keys */
const pchip = (T, V) => { const n = T.length, h = [], s = [], m = new Array(n).fill(0); for (let i = 0; i < n - 1; i++) { h[i] = T[i + 1] - T[i]; s[i] = (V[i + 1] - V[i]) / h[i]; }
  for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / s[i - 1] + b / s[i]); }
  return t => { if (t <= T[0]) return V[0]; if (t >= T[n - 1]) return V[n - 1]; let i = 0; while (t > T[i + 1]) i++; const u = (t - T[i]) / h[i], u2 = u * u, u3 = u2 * u; return V[i] * (2 * u3 - 3 * u2 + 1) + h[i] * m[i] * (u3 - 2 * u2 + u) + V[i + 1] * (3 * u2 - 2 * u3) + h[i] * m[i + 1] * (u3 - u2); }; };
const cv = (...k) => pchip(k.map(q => q[0]), k.map(q => q[1]));
const ik = (dx, dy) => { const d = clamp(Math.hypot(dx, dy), 14, TH + SH - .3), p = Math.atan2(dx, -dy), a = Math.acos(clamp((TH * TH + d * d - SH * SH) / (2 * TH * d), -1, 1)), b = Math.acos(clamp((SH * SH + d * d - TH * TH) / (2 * SH * d), -1, 1)); return [(p + a) / RAD, (p - b) / RAD]; };
/* row: [frame, hip x, hip y, lean, head, [arm1 up, low, arm2 up, low], [front foot x, y], [back foot x, y]] */
const rig = rows => { const T = rows.map(r => r[0]), g = f => pchip(T, rows.map(f)), X = pchip([0, ...T], [0, ...rows.map(r => r[1])]), H = g(r => r[2]), L = g(r => r[3]), D = g(r => r[4]), A = [0, 1, 2, 3].map(i => g(r => r[5][i])), F = [6, 7].map(j => [0, 1].map(i => g(r => r[j][i])));
  const at = (t, hu) => { const x = X(t), h = H(t), a = ik(F[0][0](t) - x, F[0][1](t) - h), b = ik(F[1][0](t) - x, F[1][1](t) - h); return LK.P(L(t), A[0](t), A[1](t), A[2](t), A[3](t), a[0], a[1], b[0], b[1], hu ? { hd: D(t), hu: h / S } : { hd: D(t) }); };
  const a = T[0], z = T[T.length - 1], K = [[a, at(a)], [a + .5, at(a)], [a + .9, at(a, 1)]]; for (let t = a + 1; t < z; t++) K.push([t, at(t, 1)]); K.push([z, at(z)]); return { K, go: X }; };
/* ================= small solid things */
const world = (e, fn) => { ctx.save(); ctx.translate(e.x0, 0); fn(); ctx.restore(); };
const mvOf = e => e.mv && e.mv.lv1 ? e.mv : e.f.lvL.m; // (after the last blow he is free: the picture plays on without his move)
const fxOf = (e, d) => mvOf(e).lvRes ? e.ox - e.x0 : d; // where the victim is, from the press point
const jt = (e, j) => { const m = mvOf(e); return [(e.X + e.d * e.J[j][0] - m.lvX) * m.lvD, e.J[j][1]]; }; // one of his joints, from the press point
const poly = (p, c) => { LK.path(p, true); ctx.fillStyle = c; ctx.fill(); };
const line = LK.line;
const softs = (L, c) => { const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; ctx.beginPath(); for (const p of L) { const n = p.length, s = m(p[n - 1], p[0]); ctx.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(p[i], p[(i + 1) % n]); ctx.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]); } ctx.closePath(); } ctx.fillStyle = c; ctx.fill(); }; // several soft lumps as one flat mass
/* a broken lump: dark body, lit top facet, a darker belly */
const lump = (x, y, r, rot, s, C) => LK.at(x, y, rot, () => { const p = []; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283, q = r * (.72 + rnd(s + i) * .42); p.push([Math.cos(a) * q, Math.sin(a) * q * .8]); } poly(p, C[0]); poly([p[0], p[1], p[2], p[3], [r * .1, r * .12]], C[1]); if (r > 7) line([p[1], p[2], p[3]], 1.2, C[2]); });
const ROCK = ['#24262c', '#565b66', '#a9b0bc'], EARTH = ['#4a3829', '#7d644b', '#b89a78'];
/* n lumps thrown from (x,y) at frame t0: they fly, land, lie, sink */
const debris = (t, t0, x, y, n, v, up, r, s, C = ROCK, fwd = 0) => { const a = t - t0; if (a < 0 || a > 34) return; ctx.save(); if (a > 26) ctx.globalAlpha *= 1 - (a - 26) / 8;
  for (let i = 0; i < n; i++) { const vx = (rnd(s + i) - .5 + fwd) * v, vy = up * (.45 + rnd(s + i + 40) * .75), y0 = y + 4, T = (vy + Math.sqrt(vy * vy + 1.5 * Math.max(0, y0))) / .75, q = Math.min(a, T), R = r * (.45 + rnd(s + i + 80) * .8); lump(x + vx * q + (rnd(s + i + 7) - .5) * 22, Math.max(2, y0 + vy * q - .375 * q * q) + (a > T ? -(i % 3) * 4 : 0), R, q * (rnd(s + i + 9) - .5) * .5, s + i, C); } ctx.restore(); };
/* dust: low lumpy clouds that roll outward */
const dust = (t, t0, x, w, h, s, c = '#b3a894', al = .42) => { const a = (t - t0) / 22; if (a < 0 || a >= 1) return; ctx.save(); ctx.globalAlpha *= al * (1 - a) * Math.min(1, a * 8 + .3); const M = []; for (let i = 0; i < 4; i++) { const u = (i + .5) / 4 * 2 - 1, g = eo(a * 1.6), X = x + u * w * (.35 + .75 * g), R = h * (.35 + .4 * g) * (.7 + rnd(s + i) * .6), Y = R * .55 + h * .35 * g * rnd(s + i + 5); M.push([[X - R * 1.3, Y - R * .5], [X - R, Y + R * .4], [X - R * .2, Y + R * .85], [X + R * .7, Y + R * .5], [X + R * 1.35, Y - R * .4], [X, Y - R * .75]]); } softs(M, c); ctx.restore(); };
/* hot grit: short straight dashes that fan out */
const grit = (t, t0, x, y, dir, fan, n, v, s, cols = ['#fff1cf', '#ffb25a', '#ff7a2c']) => { const a = t - t0; if (a < 0 || a > 10) return; const k = 1 - a / 11; for (let c = 0; c < 3; c++) { ctx.beginPath(); for (let i = c; i < n; i += 3) { const g = (dir + (rnd(s + i) - .5) * fan) * RAD, q = v * (.5 + rnd(s + i + 30) * .8), d0 = q * eo(a / 11) * 7, L = q * 1.7 * k + 2, X = x + Math.cos(g) * d0, Y = y + Math.sin(g) * d0 - a * a * .18; ctx.moveTo(X, Y); ctx.lineTo(X + Math.cos(g) * L, Y + Math.sin(g) * L); } ctx.strokeStyle = cols[c]; ctx.lineWidth = (2.8 - c * .6) * k + .3; ctx.stroke(); } };
/* a hard knock: a spray of uneven splinters of light thrown the way the blow goes, thin and gone in six frames */
const knock = (a, x, y, R, dir, fan = 150, c0 = '#fff6e2', c1 = '#ff9a3c') => { if (a < 0 || a > 5) return; const g = eo((a + 1.6) / 3.4), f = clamp((a - .5) / 5.5, 0, 1); for (const [lk, wk, col] of [[1, 1.5, c1], [.8, .75, c0]]) { ctx.beginPath(); for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, d = (dir + u * fan / 2 + (rnd(i * 3 + R) - .5) * 14) * RAD, L = R * (1.15 - .6 * Math.abs(u)) * (.45 + rnd(i * 5 + R) * .75), r0 = R * mix(.1, .75, f), r1 = r0 + L * g * (1 - f * .5) * lk, w = R * .056 * (1 - f) * (i % 2 ? .7 : 1.2) * wk, c = Math.cos(d), s = Math.sin(d), m = mix(r0, r1, .3); ctx.moveTo(x + c * r0, y + s * r0); ctx.lineTo(x + c * m - s * w, y + s * m + c * w); ctx.lineTo(x + c * r1, y + s * r1); ctx.lineTo(x + c * m + s * w, y + s * m - c * w); ctx.closePath(); } ctx.fillStyle = col; ctx.fill(); } };
/* the path a foot has cut through the air: thin, tapering, in the colour of his soles */
const swoosh = (e, j, w, al = 1, c = '#8fe9ff') => { const p = LK.trail(e, j, 6); if (p.length < 4 || Math.hypot(p[p.length - 1][0] - p[0][0], p[p.length - 1][1] - p[0][1]) < 40) return; LK.alpha(al, () => LK.stroke(p, u => w * u, [[1, c], [.4, '#ffffff']])); };

/* ================= a. ROAD RIPPER ================= */
const A = {}; {
const N = 10, X0 = 36, DX = 28, PV = 3, DV = [6, 11], TK = 25, HIT = [15, 28, 40, 56];
const near = cv([11, 0], [15, 30], [20, 26], [22, 22], [25, 84], [29, 46], [33, 50], [35, 2], [41, 14], [47, 40], [52, 60], [54, 58], [56, 0], [90, 0]);
const rough = i => (rnd(i * 3.7) * 9 + (i % 2 ? 3 : 0));
const pulse = (x, c, w, a) => a * Math.exp(-((x - c) / w) * ((x - c) / w));
const surf = (x, t) => { let y = near(t) * Math.pow(clamp(1 - (x - X0) / 96, 0, 1), 1.7), i = (x - X0) / DX;
  if (t > 11 && t < 22) y += pulse(x, 60 + 35 * (t - 12), 34, 32 * clamp((t - 11) / 2, 0, 1) * clamp((22 - t) / 3, 0, 1));
  if (t > 22 && t < 37) y += pulse(x, 50 + 23.5 * (t - 23), 44, 52 * clamp((t - 22) / 2, 0, 1) * clamp((37 - t) / 4, 0, 1));
  if (t > 34 && t < 50) y += pulse(x, 56 + 23 * (t - 35), 56, 60 * clamp((t - 34) / 2, 0, 1) * clamp((50 - t) / 4, 0, 1));
  const set = clamp((t - 13 - i * .7) / 4, 0, 1); y += set * mix(rough(Math.floor(i)), rough(Math.floor(i) + 1), i - Math.floor(i)) * (t > 56 ? .6 : 1); return y; };
const rear = cv([54, 0], [55, 4], [56, 24], [57.5, 56], [59.5, 74], [62, 63], [65, 68], [68, 66], [100, 66]);
const plates = t => { const R = []; for (let i = 0; i < N; i++) { const a = X0 + i * DX, b = a + DX - 2; R.push([[a, surf(a, t)], [b, surf(b, t)]]); }
  if (t > 54) { let p = [X0 + PV * DX, 10]; for (let i = PV; i < N; i++) { const lag = (i - PV) * .3, th = rear(t - lag) * (.62 + .07 * (i - PV)) * RAD, L = DX - 1, q = [p[0] + Math.cos(th) * L, p[1] + Math.sin(th) * L], k = ss((t - 54) / 2); R[i] = [[mix(R[i][0][0], p[0], k), mix(R[i][0][1], p[1], k)], [mix(R[i][1][0], q[0], k), mix(R[i][1][1], q[1], k)]]; p = q; } }
  return R; };
const plate = (A0, B0, i, cap) => { const dx = B0[0] - A0[0], dy = B0[1] - A0[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L], up = clamp(u[1], 0, 1), DV = [6 - 19 * up * up, 11 - 4 * up], n = [-u[1], u[0]], q = (a, l, d, h) => [a[0] + u[0] * l + DV[0] * d - n[0] * h, a[1] + u[1] * l + DV[1] * d - n[1] * h];
  const jag = k => TK * (.86 + rnd(i * 5 + k) * .34);
  poly([q(A0, 0, -1, 0), q(A0, L, -1, 0), q(A0, L, -1, jag(0)), q(A0, L * .74, -1, jag(1)), q(A0, L * .5, -1, jag(2) + 3), q(A0, L * .24, -1, jag(3)), q(A0, 0, -1, jag(4))], '#5e4a37');
  poly([q(A0, 0, -1, 0), q(A0, L, -1, 0), q(A0, L, -1, 12), q(A0, L * .6, -1, 10 + rnd(i) * 4), q(A0, L * .3, -1, 13), q(A0, 0, -1, 11)], '#23252b');
  ctx.beginPath(); for (let k = 0; k < 4; k++) { const c = q(A0, L * (.14 + k * .24), -1, 16 + rnd(i * 7 + k) * 5); ctx.rect(c[0] - 2, c[1] - 1.5, 4.5, 3); } ctx.fillStyle = i % 2 ? '#8b7256' : '#9a8164'; ctx.fill();
  if (cap) { poly([q(A0, 0, 1, 0), q(A0, 0, -1, 0), q(A0, 0, -1, jag(4)), q(A0, 0, 1, TK * .9)], '#171920'); }
  const lit = clamp(.5 - u[1] * .55, 0, 1); poly([q(A0, 0, 1, 0), q(A0, L, 1, 0), q(A0, L, -1, 0), q(A0, 0, -1, 0)], lit > .62 ? '#6b717d' : lit > .38 ? '#5a606b' : '#474c56');
  poly([q(A0, 0, .24, 0), q(A0, L * (i % 3 ? 1 : .62), .24, 0), q(A0, L * (i % 3 ? .96 : .5), -.18, 0), q(A0, 0, -.18, 0)], i % 3 === 2 ? '#d9a43a' : '#f2c14e');
  if (i % 2) line([q(A0, L * (.25 + rnd(i) * .4), .9, 0), q(A0, L * .5, .1, 0), q(A0, L * (.35 + rnd(i + 3) * .4), -.9, 0)], 1.3, '#23252b'); line([q(A0, 0, -1, 0), q(A0, L, -1, 0)], 1.7, '#b4bbc7'); };
Object.assign(A, { n: 'Road Ripper', j: '路面はがし', hits: HIT, end: 98, reach: 285,
  ...rig([
    [5, -6, 54, 24, -14, [20, 70, -40, 10], [22, FL], [-30, FL]],
    [10, -12, 64, -16, 8, [70, 120, -50, -10], [22, 78], [-26, FL]],
    [12, 2, 52, 14, -8, [-30, 30, 50, 110], [60, 9], [-30, FL]],
    [15, -20, 42, -26, 20, [84, 100, 40, 96], [38, 22], [-62, FL]],
    [19, -22, 46, -12, 10, [60, 110, 10, 60], [36, 16], [-60, FL]],
    [22, -16, 42, 26, -14, [-50, -20, 50, 110], [40, 9], [-50, FL]],
    [25, -4, 66, -24, 18, [-60, -20, 96, 130], [50, 92], [-28, FL]],
    [28, -4, 67, -20, 14, [-50, -10, 88, 124], [48, 84], [-28, FL]],
    [32, 2, 70, -12, 6, [96, 130, -80, -40], [48, 128], [-22, FL]],
    [35, 14, 44, 34, -22, [-70, -50, -40, 0], [58, 10], [-46, FL]],
    [40, 14, 41, 36, -24, [-76, -60, -46, -6], [58, FL], [-46, FL]],
    [44, 4, 40, 34, -22, [-60, -40, -70, -50], [22, FL], [-26, FL]],
    [47, 8, 74, 4, 4, [74, 100, -84, -60], [18, 8], [-14, 8]],
    [51, 34, 156, 16, -10, [84, 104, -112, -92], [50, 112], [28, 106]],
    [54, 48, 122, 8, -4, [92, 112, -100, -80], [66, 58], [34, 54]],
    [56, 50, 48, 24, -14, [64, 40, -72, -50], [76, 12], [30, 12]],
    [58, 50, 43, 26, -16, [58, 30, -76, -60], [78, 10], [30, 10]],
    [61, 46, 60, -14, 9, [62, 34, -70, -36], [92, 9], [28, 10]],
    [84, 45, 61, -12, 8, [56, 40, -64, -28], [92, 8], [28, 8]]]),
  foe(t) { const x = mix(162, 172, clamp((t - 15) / 25, 0, 1)); return { x, y: clamp(surf(x, t), 0, 56) }; },
  bg(e) { const t = e.t; if (t < 12 || t > 97) return; if (t > 23 && t < 27) swoosh(e, 'f1', 6); world(e, () => { const ox = fxOf(e, 166), fade = clamp((97 - t) / 7, 0, 1); ctx.globalAlpha *= fade;
      const open = clamp((t - 11) / 6, 0, 1), xr = mix(X0, X0 + N * DX + 4, open); // the bed the road came out of
      const B = [], C = []; for (let i = 0; i <= 12; i++) { const x = mix(X0 - 8, xr, i / 12); B.push([x, 12 + rnd(i) * 5]); C.unshift([x - 6, -14 - rnd(i + 20) * 4]); } poly(B.concat(C), '#1a1410'); line(C, 2, '#6d5843');
      ctx.save(); ctx.beginPath(); ctx.rect(-300, -13, 1100, 900); ctx.clip();
      const P0 = plates(t); for (let i = N - 1; i >= 0; i--) { let [a, b] = P0[i]; const rel = 73 + (N - 1 - i) * 1.1; if (i >= PV && t > rel) { const q = t - rel, [a1, b1] = plates(rel)[i], my = (a1[1] + b1[1]) / 2, dn = Math.min(my - 2, .42 * q * q), w = clamp(dn / Math.max(1, my - 2), 0, 1), th0 = Math.atan2(b1[1] - a1[1], b1[0] - a1[0]), th = mix(th0, (rnd(i) - .5) * .5, w), mx = (a1[0] + b1[0]) / 2 + w * (14 + rnd(i + 2) * 26), l = DX / 2 - 1; a = [mx - Math.cos(th) * l, my - dn - Math.sin(th) * l]; b = [mx + Math.cos(th) * l, my - dn + Math.sin(th) * l]; }
        if (t > 11 + i * .5) plate(a, b, i, i === 0 || (i >= PV && t > 56)); }
      ctx.restore();
      dust(t, 57, 250, 90, 60, 3, '#a89c88', .5); dust(t, 76, 215, 70, 44, 13, '#a89c88', .5); dust(t, 16, 190, 60, 30, 23); }); },
  fx(e) { const t = e.t; if (t < 11) return; world(e, () => { const ox = fxOf(e, 166), y = e.landed && t < 57 ? e.oyy : 4;
      if (t >= 12 && t < 21) { grit(t, 12, 56, 6, 60, 120, 9, 9, 3); grit(t, 14, 42, 8, 150, 80, 8, 8, 9); }
      debris(t, 12, 58, 6, 4, 5, 7, 8, 11, ROCK, -.2);
      const P = [[15, 6, 7, 6, 8], [28, 8, 9, 7, 9], [40, 8, 11, 7.5, 11]]; P.forEach(([h, n, v, up, r], i) => { debris(t, h, ox, 6, n, v, up, r, 100 + i * 31, i ? ROCK : EARTH, .05); knock(t - h, ox - 6, 8 + i * 4, 44 + i * 6, 82, 170); dust(t, h, ox, 46 + i * 10, 28 + i * 6, i * 9); });
      dust(t, 35, 58, 40, 26, 41); grit(t, 35, 60, 8, 70, 130, 10, 9, 50); debris(t, 35, 60, 6, 4, 6, 8, 7, 201);
      if (t >= 56) { dust(t, 56, 52, 70, 36, 61); grit(t, 56, 40, 8, 120, 90, 9, 11, 70); debris(t, 56, 56, 6, 3, 7, 8, 8, 231); debris(t, 56, ox + 34, 26, 6, 9, 13, 13, 261, ROCK, .35); debris(t, 56, ox - 34, 10, 4, 6, 10, 9, 281, ROCK, -.2); debris(t, 57, ox + 40, 50, 5, 7, 13, 8, 301, EARTH, .1); knock(t - 56, ox - 4, 16, 70, 84, 150); } }); } });
}
/* the victim's own joints, from the press point: [x, y] */
const foeJ = e => { const o = e.o, J = o.lkJ || lkJ(o, o.pose || POSES.idle, o.hipUp), d = o.facing * mvOf(e).lvD, X = e.ox - e.x0, r = {}; for (const k in J) r[k] = [X + d * J[k][0], J[k][1]]; return r; };

/* ================= b. LACE SNARE ================= */
const B = {}; {
const HIT = [16, 24, 32, 40, 58], T = t => { let n = 0; for (let i = 0; i < 4; i++) n += 1.5 * ss((t - HIT[i] + 5) / 5); return n; };
/* the girdle he winds: [centre x, y, half width] at the ankles, knees, waist, chest; v 0..1 */
const girth = J => { const m = (a, b) => (a[0] + b[0]) / 2, w = (a, b, x) => Math.abs(a[0] - b[0]) / 2 + x, up = (q, k) => LK.mix(J.hip[q], J.sh[q], k); return [[m(J.f1, J.f2), Math.min(J.f1[1], J.f2[1]) + 9, Math.min(34, w(J.f1, J.f2, 9))], [m(J.k1, J.k2), m([J.k1[1]], [J.k2[1]]), Math.min(28, w(J.k1, J.k2, 10))], [J.hip[0], J.hip[1] + 5, 17], [up(0, .6), up(1, .6), 20]]; };
const onG = (G, v) => { const q = clamp(v, 0, 1) * 3, i = Math.min(2, Math.floor(q)), k = q - i; return [0, 1, 2].map(j => mix(G[i][j], G[i + 1][j], k)); };
const cord = (p, w = 5, al = 1) => { if (p.length < 2) return; ctx.save(); ctx.globalAlpha *= al; LK.curve(p, w + 2.6, '#6b2408'); LK.curve(p, w, '#ff8426'); LK.curve(p, w * .52, '#ffc27a'); ctx.setLineDash([3, 5]); ctx.lineCap = 'butt'; LK.curve(p, w * .62, '#fff4dc'); ctx.restore(); };
/* the wound part as runs in front of the body and behind it */
const wound = (e, front) => { const t = e.t, G = girth(foeJ(e)), n = t < 58 ? T(t) : 6 * (1 - ss((t - 57) / 9)); if (n < .06) return null; const spin = t > 58 ? (t - 58) * 1.1 : t > 46 ? Math.sin(t * 2.3) * .06 : 0, now = HIT.findIndex(h => t <= h), u = now >= 0 && now < 4 ? clamp((HIT[now] - t) / 5, 0, 1) : 0, N = Math.ceil(n * 16); let run = [], last = null; const runs = [];
  for (let i = 0; i <= N; i++) { const p = i / N * n, th = p * 6.283 + 1.1 + spin, [cx, cy, rx] = onG(G, p / 6), nw = clamp((p - now * 1.5) / 1.5, 0, 1), k = 1 + (u > 0 ? nw * u * 2.4 : 0) + (t > 58 ? .25 + p * .05 : 0), pt = [cx + Math.cos(th) * rx * k, cy + Math.sin(th) * rx * .3 * k]; last = pt; if ((Math.sin(th) < 0.08) === front) run.push(pt); else { if (run.length > 1) runs.push(run); run = []; } }
  if (run.length > 1) runs.push(run); for (const r of runs) cord(r); return last; };
/* the free part, from his front boot to where the winding ends */
const free = (e, tip) => { const t = e.t, [bx, by0] = jt(e, 'f1'), b = [bx + 2, by0 + 3]; if (!tip) return; const taut = ss((t - 45) / 7) * (t < 59 ? 1 : 1 - ss((t - 58) / 3)), hum = taut > .9 ? Math.sin(t * 2.6) * 2.5 : 0, sag = (1 - taut) * Math.min(34, 200 / (1 + Math.abs(tip[0] - b[0]) * .02)), P = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P.push([mix(b[0], tip[0], u), Math.max(3, mix(b[1], tip[1], u) - Math.sin(u * 3.14) * sag + Math.sin(u * 9.4) * hum)]); } cord(P); };
/* the bow on his boot */
const bow = e => { const [x, y0] = jt(e, 'f1'), y = y0 + 5; for (const s of [-1, 1]) cord([[x, y], [x + s * 6, y + 9], [x + s * 13, y + 7], [x + s * 9, y + 1], [x, y]], 2.6); };
/* after the pull: the lace flies up round him like a screw, in front and behind */
const screw = (e, front) => { const a = e.t - 58; if (a < 0 || a > 20) return; const J = foeJ(e), top = Math.max(30, Math.min(J.f1[1], J.f2[1]) + 50), cx = J.hip[0], al = 1 - clamp((a - 9) / 11, 0, 1), lo = Math.max(4, (a - 7) * 12); if (lo > top) return; let run = []; const go = () => { if (run.length > 2) { ctx.save(); ctx.globalAlpha *= al; LK.stroke(run, () => 4.4, [[1, '#6b2408'], [.7, '#ff8426'], [.26, '#fff1d6']]); ctx.restore(); } run = []; };
  for (let i = 0; i <= 64; i++) { const u = i / 64, th = u * 6.283 * 3.2 - a * 1.25, r = mix(52, 25, u) * eo((a + 1) / 4), p = [cx + (u - 1) * 14 + Math.cos(th) * r, mix(lo, top, u) + Math.sin(th) * r * .3]; if ((Math.sin(th) < 0) === front) run.push(p); else go(); } go(); };
Object.assign(B, { n: 'Lace Snare', j: '靴紐がらみ', hits: HIT, end: 102, reach: 275,
  ...rig([
    [5, -4, 50, 24, -14, [30, 60, -40, 10], [20, FL], [-32, FL]],
    [8, -12, 38, 34, -24, [40, 46, 16, 40], [22, FL], [-50, FL]],
    [12, -10, 52, 24, -12, [96, 120, -66, -30], [-66, 40], [-14, FL]],
    [14, 0, 50, -4, 4, [10, 40, 20, 60], [22, 14], [-14, FL]],
    [16, 12, 44, -28, 18, [-74, -46, 76, 104], [80, 22], [-14, FL]],
    [20, 44, 50, 8, -4, [40, 80, -30, 10], [80, FL], [22, 20]],
    [22, 66, 50, 2, 0, [70, 110, -60, -20], [82, FL], [84, 40]],
    [24, 84, 46, -30, 18, [76, 104, -80, -50], [82, FL], [152, 40]],
    [27, 92, 54, 4, -2, [10, 60, 10, 50], [82, FL], [106, 30]],
    [29, 95, 64, 8, -4, [80, 120, -50, -10], [100, 44], [92, FL]],
    [32, 94, 66, -34, 20, [-86, -60, 70, 96], [156, 82], [92, FL]],
    [35, 94, 62, 0, 0, [30, 70, 0, 40], [112, 24], [92, FL]],
    [37, 93, 63, 8, -4, [-60, -20, 84, 124], [96, FL], [92, 52]],
    [40, 92, 67, -46, 30, [70, 96, -96, -70], [94, FL], [148, 105]],
    [43, 82, 58, -8, 4, [40, 80, -50, -10], [96, FL], [98, 40]],
    [46, 48, 44, 26, -16, [84, 110, -50, -10], [98, 7], [4, FL]],
    [50, 0, 38, 32, -20, [90, 116, -64, -30], [56, 7], [-46, FL]],
    [54, -34, 37, 12, -6, [80, 116, -40, 10], [24, 7], [-78, FL]],
    [56, -40, 36, -18, 10, [94, 130, 40, 90], [20, 13], [-82, FL]],
    [58, -52, 56, 40, -26, [-96, -84, 96, 112], [-112, 40], [-66, FL]],
    [61, -54, 58, 48, -32, [-108, -100, 104, 116], [-116, 66], [-64, FL]],
    [68, -54, 59, 44, -28, [-100, -88, 98, 112], [-114, 60], [-64, FL]],
    [76, -52, 58, 6, -2, [-40, 0, 50, 90], [-64, 26], [-62, FL]],
    [84, -50, 60, -10, 6, [40, 80, -44, 0], [-20, FL], [-72, FL]]]),
  foe(t) { return { x: mix(166, 152, ss((t - 44) / 12)), y: 5 * Math.max(0, Math.sin((t - 32) / 6 * 3.14)) * (t > 32 && t < 38 ? 1 : 0) + 9 * (t > 40 && t < 47 ? Math.sin((t - 40) / 7 * 3.14) : 0) }; },
  bg(e) { const t = e.t; world(e, () => { if (t >= 43 && t < 66) { const al = clamp((66 - t) / 9, 0, 1), x = jt(e, 'f1')[0], x2 = jt(e, 'f2')[0], a = Math.min(x, 96), b = Math.min(x2, 40); ctx.save(); ctx.globalAlpha *= al; for (const [s, y] of [[t < 57 ? a : 20, 2], [t < 57 ? b : -82, -6]]) { const e0 = y > 0 ? 100 : 44; LK.stroke([[e0, y], [mix(e0, s, .6), y], [s, y]], u => .4 + 2.1 * u, [[1.5, '#241a1c'], [.8, '#ff7a2c'], [.35, '#ffe2b0']]); } ctx.restore(); }
      if (t >= 11 && t < 68) wound(e, false); screw(e, false); dust(t, 45, 60, 60, 22, 5); dust(t, 52, -50, 60, 26, 15); dust(t, 58, e.ox - e.x0, 60, 34, 25); }); },
  fx(e) { const t = e.t; world(e, () => { const J = foeJ(e), q = i => [J.hip[0] - 14, [14, 40, 74, 100][i]];
      if (t >= 6 && t < 12) bow(e); let tip = null; if (t >= 11 && t < 68) tip = wound(e, true); if (t >= 9 && t < 12) { const b = jt(e, 'f1'), k = (t - 8) / 4; cord([b, [b[0] - 10 * k, b[1] + 22 * k], [b[0] - 34 * k, b[1] + 26 * k], [b[0] - 50 * k, b[1] + 6 * k]]); }
      if (tip) { free(e, tip); if (t < 16) LK.at(tip[0], tip[1], t * 1.1, () => { poly([[-3, -3], [13, -2.6], [13, 2.6], [-3, 3]], '#55606f'); line([[-2, 1.6], [12, 1.4]], 1.8, '#dfe8f2'); }); }
      if (t >= 66 && t < 84) { const a = t - 66, b = jt(e, 'f1'), P = [], L = 190 * (1 - .55 * eo(a / 18)); for (let i = 0; i <= 16; i++) { const u = i / 16; P.push([b[0] + u * L, Math.max(4, b[1] * (1 - u) + Math.sin(u * 8 - a * .9) * 26 * u * (1 - a / 18) + 4)]); } cord(P, 5, clamp((18 - a) / 7, 0, 1)); }
      screw(e, true);
      for (let i = 0; i < 4; i++) { const h = HIT[i], [x, y] = q(i); knock(t - h, x, y, 34 + i * 4, i === 0 ? 40 : 10 + i * 8, 200, '#ffffff', '#38b4ff'); if (i) grit(t, h, x, y, 60, 160, 7, 7, 20 * i, ['#fff4dc', '#ff8426', '#8fe9ff']); if (t >= h && t < h + 12) debris(t, h, x, 6, 3, 4, 5, 3.5, 40 * i, EARTH); }
      grit(t, 56, -82, 5, 150, 70, 9, 9, 91); if (t > 44 && t < 57) grit(t, 44 + Math.floor((t - 44) / 3) * 3, jt(e, 'f1')[0], 4, 35, 50, 5, 7, Math.floor(t / 3)); }); } });
}

/* ================= c. STARTING GUN ================= */
const C = {}; {
const HIT = [16, 30, 42, 60], SX = 34; // where the kicked block stands
const track = t => { const a = eo((t - 2) / 11), z = ss((t - 90) / 11), x0 = -84, x1 = mix(x0, 326, Math.min(a, 1 - z)); if (x1 - x0 < 6) return; const y = (u, d) => d ? 13 : -15; poly([[x0 + 8, 13], [x1 + 8, 13], [x1 - 8, -15], [x0 - 8, -15]], '#a83a2a'); poly([[x0 - 8, -15], [x1 - 8, -15], [x1 - 8, -20], [x0 - 8, -20]], '#5e1c15');
  poly([[x0 - 1, -3], [x1 - 1, -3], [x1 - 8, -15], [x0 - 8, -15]], '#bf4a36'); for (const v of [12, 3.5, -5, -14]) { const s = (v + 1) * .57; line([[x0 + s, v], [x1 + s, v]], v < -10 ? 2.6 : 1.7, '#f3e9df'); }
  ctx.fillStyle = '#7f281d'; for (let i = 0; i < 14; i++) { const x = x0 + rnd(i) * 410; if (x < x1 - 8) ctx.fillRect(x, -13 + rnd(i + 50) * 24, 4, 1.6); } for (const x of [0, 8]) if (x1 > x + 20) line([[x + 7, 12.5], [x - 8, -14.5]], 3, '#f3e9df');
  const r = 4 + 17 * (1 - (x1 - x0) / 410); if (r > 4.6) { LK.at(x1, r - 6, 0, () => { poly([[-3, r], [10, r + 9], [r + 10, 9], [r, 0]], '#8c2f22'); LK.disc(0, 0, r, '#7c2a1f', '#3c120d', 2); const q = []; for (let i = 0; i < 26; i++) { const g = i * .62 - t * .7, k = r * (1 - i / 28); q.push([Math.cos(g) * k, Math.sin(g) * k]); } line(q, 1.7, '#d8705a'); }); } };
/* a steel starting block: rail, bracket, ribbed rubber pad; up 0..1 = the pad has snapped up */
const block = (x, y, rot, dir, up) => LK.at(x, y, rot, () => { poly([[-24, 0], [24, 0], [22, 6], [-22, 6]], '#5b6675'); line([[-22, 6], [22, 6]], 1.8, '#d5dee9'); for (let i = -2; i <= 2; i++) poly([[i * 9 - 2, 0], [i * 9 + 2, 0], [i * 9, -5]], '#333b47'); ctx.fillStyle = '#2b323d'; for (let i = -2; i < 3; i++) ctx.fillRect(i * 9 - 1.6, 2, 3.2, 2);
  const a = mix(8, 62, up) * RAD, c = Math.cos(a), s = Math.sin(a), h = [-14, 7], q = (l, w) => [h[0] + c * l - s * w, h[1] + s * l + c * w]; if (up > .3) { poly([[15, 6], [20, 6], q(25, -3), q(20, -4)], '#7d8a9b'); line([[19, 7], q(25, -3)], 1.3, '#e6eef6'); }
  poly([q(0, -5), q(35, -5), q(35, 0), q(0, 0)], '#3d4754'); poly([q(-1, 0), q(36, 0), q(35, 6), q(0, 6)], '#e8641e'); line([q(0, 6), q(35, 6)], 1.8, '#ffc08a'); for (let i = 1; i < 6; i++) line([q(i * 6, .5), q(i * 6, 5.5)], 1.5, '#9c3a0c'); }, dir, 1);
const snap = t => LK.back((t - 5) / 4), gone = t => clamp((102 - t) / 8, 0, 1);
/* the kicked one: slides, clangs, tumbles over, lies there */
const sled = (t, ox) => { if (t < 12) return [SX, 1, 0]; if (t < 16) return [mix(SX, ox - 30, (t - 12) / 4), 1, 0]; const a = Math.min(t - 16, 23), x = ox - 30 + a * 5.2; return [x, a >= 23 ? 3 : 1 + 8.6 * a - .374 * a * a, a >= 23 ? -6.283 : -a / 23 * 6.283]; };
const AX = 78, BX = 312, TY = 100, posts = t => LK.back((t - 44) / 6) * (1 - ss((t - 88) / 7));
const post = (x, k, tilt) => { if (k <= .02) return; const h = 116 * k; poly([[x - 15, 2], [x + 15, 2], [x + 11, 10], [x - 11, 10]], '#39424f'); line([[x - 11, 10], [x + 11, 10]], 1.8, '#aab6c4'); LK.at(x, 9, -tilt, () => { for (let i = 0; i < 6; i++) { const a = h * i / 6, b = h * (i + 1) / 6; poly([[-4, a], [4, a], [4, b], [-4, b]], i % 2 ? '#f5f1ea' : '#ff7a2c'); poly([[1.4, a], [4, a], [4, b], [1.4, b]], i % 2 ? '#bdb6c0' : '#b8480f'); } poly([[-6, h], [6, h], [4, h + 7], [-4, h + 7]], '#39424f'); }); };
/* the finish tape: a cloth band with an orange hem, folded where it bends */
const tape = (p, w, al = 1) => { ctx.save(); ctx.globalAlpha *= al; const wf = typeof w === 'function' ? w : () => w; LK.stroke(p, wf, [[1.18, '#8b8494'], [1, '#fbf8f2']]); LK.stroke(p.map((q, i) => [q[0], q[1] - wf(i / (p.length - 1)) * .72]), u => wf(u) * .24, [[1, '#ff8426']]); for (let i = 2; i < p.length - 1; i += 3) line([[p[i][0], p[i][1] + wf(.5) * .8], [p[i][0] + 2, p[i][1] - wf(.5) * .4]], 1, '#c9c2cc'); ctx.restore(); };
const streaks = (e, x, dir, k, s) => { for (let i = 0; i < 6; i++) { const y = 20 + i * 19 + rnd(i + s) * 9, L = (50 + rnd(i * 3 + s) * 80) * k, x0 = x - dir * (18 + rnd(i + s + 9) * 22); LK.stroke([[x0 - dir * L, y], [x0 - dir * L * .4, y], [x0, y]], u => 2.6 * u * k, [[1, i % 3 ? '#8fe9ff' : '#ff9a3c'], [.4, '#ffffff']]); } };
Object.assign(C, { n: 'Starting Gun', j: '号砲スタート', hits: HIT, end: 104, reach: 270,
  ...rig([
    [5, -6, 50, 42, -26, [24, 34, 4, 24], [6, FL], [-36, 8]],
    [9, -12, 45, 76, -48, [16, 14, 3, 5], [-14, 7], [-50, 18]],
    [11, -10, 56, 46, -28, [-30, 0, 40, 90], [-46, 40], [-46, 14]],
    [13, 10, 50, -18, 12, [-76, -50, 80, 112], [66, 18], [-36, 8]],
    [16, 20, 48, -26, 16, [-84, -60, 84, 110], [80, 22], [-26, FL]],
    [20, 42, 50, 26, -16, [40, 66, -64, -20], [76, FL], [2, 34]],
    [24, 72, 56, 14, -8, [-64, -10, 44, 70], [58, 26], [96, 10]],
    [27, 88, 56, -8, 2, [-20, 30, 40, 90], [112, 54], [82, FL]],
    [30, 104, 40, -32, 20, [-84, -56, 78, 106], [162, 24], [68, FL]],
    [34, 102, 42, -20, 12, [-60, -24, 66, 100], [158, 10], [72, FL]],
    [38, 102, 50, -4, 2, [26, 60, -40, 0], [122, FL], [80, 24]],
    [42, 130, 72, -24, 15, [-74, -30, -52, 0], [122, FL], [150, 50]],
    [45, 109, 64, -6, 4, [30, 80, -40, 20], [100, 9], [84, 16]],
    [48, 74, 58, -10, 6, [70, 110, -30, 20], [84, 14], [36, FL]],
    [51, 41, 42, 36, -22, [-70, -40, 60, 116], [46, FL], [-8, FL]],
    [54, 58, 56, 32, -20, [98, 136, -66, -16], [4, 30], [84, 26]],
    [57, 92, 54, 10, -10, [-60, -10, 88, 126], [68, 46], [100, FL]],
    [60, 126, 69, -36, 26, [-104, -80, 60, 40], [162, 126], [118, FL]],
    [62, 128, 70, -40, 30, [-112, -96, 70, 50], [150, 135], [118, FL]],
    [65, 134, 60, -18, 13, [-64, -24, -92, -64], [168, 6], [112, FL]],
    [90, 134, 62, -15, 11, [-58, -18, -86, -58], [166, FL], [112, FL]]]),
  foe(t) { return { x: cv([16, 178], [24, 182], [30, 184], [34, 190], [42, 192], [47, 200], [60, 200])(t), y: t > 16 && t < 23 ? 8 * Math.sin((t - 16) / 7 * 3.14) : t > 42 && t < 52 ? 26 * Math.sin((t - 41) / 11 * 3.14) : 0 }; },
  bg(e) { const t = e.t; world(e, () => { const ox = fxOf(e, 184); track(t);if (t > 44 && t < 51) streaks(e, -e.x0, -1, 1 - (t - 45) / 7, 3); if (t > 52 && t < 60) streaks(e, -e.x0, 1, clamp((t - 52) / 3, 0, 1), 7); ctx.save(); ctx.globalAlpha *= gone(t);
      if (t > 3) block(-58, 1 + 0, 0, -1, snap(t)); ctx.restore();
      const k = posts(t); if (k > 0) { const sn = t - 61, kick = sn > 0 ? Math.sin(sn * .9) * .12 * Math.exp(-sn / 9) : 0; post(AX, k, -kick - (t >= 60 && t < 62 ? -.05 : 0)); post(BX, k, kick + (t >= 60 && t < 62 ? .05 : 0));
        const y = 9 + (TY - 9) * k, open = eo((t - 49) / 4); if (t > 49 && sn < 0) { const P = [], pull = t >= 60 ? Math.max(0, e.oyy - 0) * .8 + 16 : 0, x1 = mix(AX, BX, open); for (let i = 0; i <= 20; i++) { const u = i / 20, x = mix(AX + 3, x1 - 3, u), z = Math.max(0, 1 - Math.abs(x - ox) / 95); P.push([x, y + pull * z + (pull ? 0 : Math.sin(u * 8 - t * .6) * 2.5 * Math.sin(u * 3.14) - Math.sin(u * 3.14) * 5)]); } tape(P, 8); }
        else if (sn >= 0 && t < 95) for (const s of [1, -1]) { const P = [], x0 = s > 0 ? AX : BX, L = 98, g0 = mix(26, -78, ss((sn - 3) / 14)); let q = [x0 + s * 3, y]; P.push(q); for (let i = 1; i <= 16; i++) { const u = i / 16, g = (g0 * (.55 + .6 * u) + Math.sin(sn * .75 - u * 5.5) * 66 * u * Math.exp(-sn / 13) * Math.min(1, sn / 4)) * RAD; q = [q[0] + s * Math.cos(g) * L / 16, Math.max(4, q[1] + Math.sin(g) * L / 16)]; P.push(q); } tape(P, u => 8 * (u > .93 ? .55 : 1), k); } }
      dust(t, 51, 26, 60, 24, 33, '#c98f7c'); dust(t, 60, ox - 20, 60, 30, 43, '#c98f7c', .35); }); },
  fx(e) { const t = e.t; world(e, () => { const ox = fxOf(e, 184), y = 0, [sx, sy, sr] = sled(t, ox);
      if (t > 3) { ctx.save(); ctx.globalAlpha *= gone(t); block(sx, sy, sr, 1, snap(t)); ctx.restore(); if (t > 12 && t < 17) { grit(t, Math.floor(t), sx - 22, 3, 165, 40, 8, 12, t); for (let i = 0; i < 3; i++) LK.stroke([[SX - 10, 4 + i * 11], [sx - 30, 4 + i * 11]], u => 2.4 * u, [[1, i ? '#8fe9ff' : '#ff9a3c'], [.4, '#ffffff']]); } }
      knock(t - 13, SX + 14, 16, 30, 180, 150); if (t >= 5 && t < 9) grit(t, 5, SX, 8, 90, 140, 6, 6, 77);
      knock(t - 16, ox - 14, 20, 52, 150, 210, '#ffffff', '#9fc4e6'); grit(t, 16, ox - 12, 16, 100, 170, 14, 12, 5, ['#ffffff', '#ffd9a0', '#ff8a2c']); grit(t, 39, ox + 88, 6, 90, 150, 7, 7, 15, ['#ffffff', '#ffd9a0', '#ff8a2c']);
      knock(t - 30, ox - 16, 26 + y, 48, 20, 170); debris(t, 30, ox - 14, 6, 7, 6, 7, 5, 60, ['#5e1c15', '#a83a2a', '#d8705a']); dust(t, 28, 130, 50, 22, 9, '#c98f7c');
      knock(t - 42, ox - 18, 76 + y, 56, 40, 160, '#ffffff', '#38b4ff'); grit(t, 42, ox - 14, 74 + y, 40, 150, 8, 9, 88, ['#ffffff', '#8fe9ff', '#ff9a3c']);
      if (t >= 60) { knock(t - 60, ox - 16, 96, 66, 76, 150, '#ffffff', '#ff9a3c'); const a = t - 61; if (a >= 0 && a < 34) for (let i = 0; i < 16; i++) { const vx = (rnd(i) - .45) * 9, vy = 5 + rnd(i + 20) * 9, q = Math.min(a, 40), X = ox + vx * 12 * (1 - Math.exp(-q / 12)), Y = 104 + vy * 9 * (1 - Math.exp(-q / 9)) - q * 2.6 - q * q * .03, g = q * (.2 + rnd(i + 5) * .3) + i, c = Math.cos(g); if (Y > 3) LK.alpha(clamp((34 - a) / 8, 0, 1), () => LK.at(X, Y, g * .6, () => poly([[-6, -3 * c], [6, -3 * c], [5, 3 * c], [-5, 3 * c]], i % 4 ? (c > 0 ? '#fbf8f2' : '#bdb6c0') : '#ff8426'))); } } }); } });
}
LV1.miles = { a: A, b: B, c: C };
})();
