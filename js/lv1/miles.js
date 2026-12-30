'use strict';
/* MILES, Lv1 attack: f = Twister Lap (laps that close to a funnel). Legs do all of it. Drawing is pure. */
(() => {
const { mix, clamp, ss, eo, rnd, RAD } = LK, S = .95, TH = 36 * S, SH = 37 * S, FL = 4;
/* ================= the rig: hip and feet are placed in px from the PRESS point (so a planted foot stays planted), arms are angles; every channel is a monotone curve through its keys */
const pchip = (T, V) => { const n = T.length, h = [], s = [], m = new Array(n).fill(0); for (let i = 0; i < n - 1; i++) { h[i] = T[i + 1] - T[i]; s[i] = (V[i + 1] - V[i]) / h[i]; }
  for (let i = 1; i < n - 1; i++) if (s[i - 1] * s[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / s[i - 1] + b / s[i]); }
  return t => { if (t <= T[0]) return V[0]; if (t >= T[n - 1]) return V[n - 1]; let i = 0; while (t > T[i + 1]) i++; const u = (t - T[i]) / h[i], u2 = u * u, u3 = u2 * u; return V[i] * (2 * u3 - 3 * u2 + 1) + h[i] * m[i] * (u3 - 2 * u2 + u) + V[i + 1] * (3 * u2 - 2 * u3) + h[i] * m[i + 1] * (u3 - u2); }; };
const cv = (...k) => pchip(k.map(q => q[0]), k.map(q => q[1]));
const ik = (dx, dy) => { const d = clamp(Math.hypot(dx, dy), 14, TH + SH - .3), p = Math.atan2(dx, -dy), a = Math.acos(clamp((TH * TH + d * d - SH * SH) / (2 * TH * d), -1, 1)), b = Math.acos(clamp((SH * SH + d * d - TH * TH) / (2 * SH * d), -1, 1)); return [(p + a) / RAD, (p - b) / RAD]; };
const n180 = a => ((a + 180) % 360 + 360) % 360 - 180;
/* row: [frame, hip x, hip y, lean, head, [arm1 up, low, arm2 up, low], [foot 1 x, y], [foot 2 x, y]]; the lean may run on past 180 (a flip): it is folded back per frame, so he eases out of it the short way */
const rig = rows => { const T = rows.map(r => r[0]), g = f => pchip(T, rows.map(f)), X = pchip([0, ...T], [0, ...rows.map(r => r[1])]), XR = g(r => r[1]), H = g(r => r[2]), L = g(r => r[3]), D = g(r => r[4]), A = [0, 1, 2, 3].map(i => g(r => r[5][i])), F = [6, 7].map(j => [0, 1].map(i => g(r => r[j][i])));
  const at = (t, hu, x = X(t)) => { const h = H(t), a = ik(F[0][0](t) - x, F[0][1](t) - h), b = ik(F[1][0](t) - x, F[1][1](t) - h), q = [L(t), A[0](t), A[1](t), A[2](t), A[3](t), a[0], a[1], b[0], b[1]].map(n180); return LK.P(...q, hu ? { hd: D(t), hu: h / S } : { hd: D(t) }); };
  const a = T[0], z = T[T.length - 1], K = [[a, at(a)], [a + .5, at(a)], [a + .9, at(a, 1)]]; for (let t = a + 1; t <= z; t++) K.push([t, at(t, 1)]);
  return { K, go: X, F, X: XR, H, pose: t => at(t, 1, XR(t)), rows }; };
const core = r => ({ K: r.K, go: r.go });
/* ================= small solid things */
const RED = '#e8332c', WHI = '#f6f8fc', BLU = '#2b7dff', TRI = [RED, WHI, BLU], TRID = ['#8c1417', '#8f9ab4', '#133c96'], TRIL = ['#ff9a86', '#ffffff', '#9fd0ff'];
const world = (e, fn) => { ctx.save(); ctx.translate(e.x0, 0); fn(); ctx.restore(); };
const mvOf = e => e.mv && e.mv.lv1 ? e.mv : e.f.lvL.m; // (after the last blow he is free: the picture plays on without his move)
const fxOf = (e, d) => mvOf(e).lvRes ? e.ox - e.x0 : d; // where the victim is, from the press point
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
/* the victim's own joints, from the press point: [x, y] */
const foeJ = e => { const o = e.o, J = o.lkJ || lkJ(o, o.pose || POSES.idle, o.hipUp), d = o.facing * mvOf(e).lvD, X = e.ox - e.x0, r = {}; for (const k in J) r[k] = [X + d * J[k][0], J[k][1]]; return r; };

/* a tapered streak of speed */
const streak = (x0, y0, x1, y1, w, c, c2 = '#ffffff') => LK.stroke([[x0, y0], [mix(x0, x1, .5), mix(y0, y1, .5)], [x1, y1]], u => w * u, [[1, c], [.4, c2]]);

/* ================= f. TWISTER LAP ================= */
const F = {}; {
const HIT = [17, 29, 41, 62], FX0 = 168;
const R = rig([
  [5, -10, 50, 40, -22, [60, 100, -70, -30], [20, FL], [-44, 5]],
  [8, 12, 52, 46, -28, [-80, -46, 88, 124], [66, 20], [-44, 14]],
  [11, 50, 46, 38, -20, [60, 100, -40, 10], [70, FL], [34, 34]],
  [14, 78, 36, 40, -22, [30, 6, -90, -110], [30, 10], [100, 4]],
  [17, 104, 29, -46, 32, [76, 104, -14, -8], [160, 6], [98, 3]],
  [20, 110, 30, -40, 28, [70, 96, -20, -10], [168, 2], [104, 3]],
  [23, 124, 50, 34, -20, [60, 104, -60, -20], [168, 0], [96, 30]],
  [26, 162, 52, 40, -22, [-70, -40, 90, 126], [172, 0], [190, 26]],
  [29, 196, 68, 84, -50, [128, 112, 84, 70], [206, 0], [151, 117]],
  [31, 212, 54, 52, -28, [110, 120, -40, 0], [226, 0], [186, 58]],
  [34, 200, 36, -12, 10, [84, 100, -70, -90], [255, 11], [178, 13]],
  [37.5, 150, 36, -16, 12, [92, 110, -76, -100], [205, 12], [128, 14]],
  [39.5, 118, 54, 14, -8, [30, 80, 30, 80], [132, 40], [104, 9]],
  [41, 104, 64, -40, 26, [-100, -76, 74, 98], [160, 92], [98, 4]],
  [43.5, 104, 58, -6, 2, [-50, -10, 50, 90], [142, 28], [98, 4]],
  [46, 124, 48, 46, -28, [-80, -40, 90, 126], [150, 0], [96, 22]],
  [49, 166, 49, 50, -30, [90, 128, -80, -40], [152, 0], [206, 10]],
  [52, 206, 40, 6, 0, [90, 110, -60, -90], [256, 2], [190, 2]],
  [54, 194, 34, -14, 10, [94, 108, -80, -104], [250, 11], [172, 13]],
  [57, 152, 36, -8, 6, [94, 108, -80, -104], [206, 12], [130, 14]],
  [59.5, 118, 52, 84, -20, [40, 30, 10, 0], [122, 22], [70, 34]],
  [62, 116, 98, 172, 14, [6, -2, 96, 82], [159, 150], [54, 126]],
  [64, 112, 98, 178, 10, [6, -2, 250, 268], [62, 140], [160, 126]],
  [65.5, 106, 78, 126, -6, [30, 14, 240, 250], [50, 102], [70, 74]],
  [67, 96, 36, 58, -34, [22, 8, 256, 272], [128, FL], [52, FL]],
  [72, 94, 38, 54, -32, [24, 8, 256, 272], [126, FL], [52, FL]]]);
const behind = t => (t > 32.5 && t < 39.5) || (t > 52.5 && t < 59);
/* where he is on his way round, as an angle: 180 = in front of them, 0 = at their back; the near side is below, the far side above */
const lap = cv([17, 180], [23, 200], [30, 340], [33, 372], [40, 520], [45, 545], [52, 705], [59, 885], [62, 990], [67, 1190], [100, 1700]);
/* the wind: bands wound round one axis. up = how high it stands, tight = how closely it is drawn in */
const top = cv([17, 0], [24, 16], [41, 62], [50, 104], [59, 138], [62, 262], [72, 300], [92, 330]), foot = cv([17, 0], [66, 0], [92, 250]), N = 12;
const rad = (y, t) => { const h = Math.max(60, top(t)), v = clamp(y / h, 0, 1), s = ss((t - 59) / 3), wide = 76 - 8 * v, fun = 22 + 80 * Math.pow(v, 1.15) + 5 * Math.sin(v * 10 + t * .5); return mix(wide, fun, s) + 14 * ss((t - 72) / 18); };
const axis = (y, t) => (t > 58 ? ss((t - 58) / 6) : 0) * (Math.sin(y * .017 + t * .22) * 9);
const bandAt = (i, t) => { const born = i < 5 ? 18 + i * 7 : 56 + (i - 5) * .55; if (t < born) return null; const h = top(t), lo = foot(t), v = (i + .4) / N, s = ss((t - 58.5) / 3.5), yE = 8 + i * 17, y0 = mix(i < 5 ? yE : 60, mix(8, h - 14, v), s); if (y0 < lo - 10) return null; return { y: y0, v, s, grow: clamp((t - born) / (i < 5 ? 6 : 3), 0, 1), rise: mix(20 + rnd(i) * 10, 26 + 34 * v, s) }; };
/* one band, split into its far and its near half: a torn strip of wind, thin at the tail, with a split end */
const strip = (t, cx, near, b, i, c, a1, span, w0, dy, dr) => { const n = 26; let run = [];
  const go = () => { if (run.length > 2) { const u0 = run[0][2], u1 = run[run.length - 1][2], w = q => { const u = mix(u0, u1, q); return w0 * Math.pow(u, .8) * Math.min(1, (1 - u) * 7 + .06) * (.84 + .16 * Math.sin(u * 19 + i * 2)); }, P = run.map(p => [p[0], p[1]]); LK.stroke(P, w, near ? [[1, TRID[c]], [.72, TRI[c]], [.18, TRIL[c]]] : [[1, TRID[c]]]); } run = []; };
  for (let k = 0; k <= n; k++) { const u = k / n, a = (a1 - span * (1 - u)) * RAD, y = b.y + dy * (1 - u * .4) + (u - .5) * b.rise, r = rad(y, t) + dr, p = [cx + axis(y, t) + Math.cos(a) * r, Math.max(2, y + Math.sin(a) * r * .26), u]; if ((Math.sin(a) < .04) === near) run.push(p); else go(); } go(); };
const bands = (t, cx, near, i0 = 0, i1 = N) => { const fade = clamp((96 - t) / 12, 0, 1); if (fade <= 0) return; ctx.save(); ctx.globalAlpha *= fade; for (let i = i0; i < i1; i++) { const b = bandAt(i, t); if (!b) continue; const c = i % 3, a1 = lap(t) - (1 - b.s) * i * 16 + i * 71 * b.s, w = mix(5.5, 4.5 + 8.5 * b.v, b.s) * (1 - .6 * clamp((t - 74 - i) / 16, 0, 1));
    strip(t, cx, near, b, i, c, a1, mix(200, 265, b.s) * b.grow, w, 0, 0); strip(t, cx, near, b, i + 5, c, a1 - 38, 120 * b.grow, w * .42, mix(8, 9 + 6 * b.v, b.s), 5); } ctx.restore(); };
/* torn-off things that ride the wind: leaves and paper chips */
const LEAF = ['#c8742a', '#e0a13c', '#8c4a22', '#6f7f3a'];
const leaves = (t, cx, near) => { for (let i = 0; i < 13; i++) { const born = 22 + i * 3; if (t < born || t > 94) continue; const a = (lap(t) * (.8 + rnd(i) * .3) + i * 83) * RAD, s = Math.sin(a); if ((s < 0) !== near) continue; const y = 8 + (top(t) + 14) * ((rnd(i + 3) + t * .006) % 1), r = rad(y, t) + 12 + rnd(i + 9) * 12, k = Math.min(1, (t - born) / 5) * clamp((94 - t) / 8, 0, 1), g = t * (.2 + rnd(i) * .2) + i, q = Math.cos(g * 1.7); LK.at(cx + axis(y, t) + Math.cos(a) * r, y + s * r * .24, g, () => { poly([[-7, 0], [-1, 4 * q], [7, .6], [-1, -4 * q]], LEAF[i % 4]); line([[-6, 0], [6, .5]], .9, '#4a2413'); }, k); } };
const again = e => { const o = e.o; ctx.save(); ctx.scale(e.d, -1); ctx.translate(-e.XX, -GROUND); drawFighter(o); ctx.restore(); }; /* he is behind them: they are drawn once more, over him */
Object.assign(F, { n: 'Twister Lap', j: '竜巻ラップ', hits: HIT, end: 104, reach: Math.round(300 - R.go(17)), from: 300, vy: 15.5, ...core(R),
  foe(t) { return { x: cv([17, 176], [22, 180], [34, 172], [45, 176], [62, 168])(t), y: t > 17 && t < 26 ? 16 * Math.sin((t - 17) / 9 * 3.14) : t > 56 ? 16 * ss((t - 56) / 5) : 0 }; },
  bg(e) { const t = e.t; world(e, () => { const cx = mix(fxOf(e, 172), 170, ss((t - 62) / 2)); if (t > 62) { /* he flies out of it: it stays where it is */ }
      dust(t, 7, -40, 40, 18, 3); for (const h of [24, 34, 47, 54]) dust(t, h, cx + (h % 2 ? -30 : 40), 80, 28, h); dust(t, 62, cx, 120, 44, 62, '#b3a894', .5);
      if (t > 59) { const s = ss((t - 59) / 3) * clamp((84 - t) / 12, 0, 1), h = top(t) - 26, L = [], Q = []; for (let k = 0; k <= 14; k++) { const y = mix(Math.max(0, foot(t)), h, k / 14), r = rad(y, t) * .74; L.push([cx + axis(y, t) - r, y]); Q.unshift([cx + axis(y, t) + r, y]); } const m = LK.arc(cx + axis(h, t), h, rad(h, t) * .74, 15, 180, 0, 12); LK.alpha(.7 * s, () => poly(L.concat(m, Q), '#1d1236')); }
      bands(t, cx, false); leaves(t, cx, false); bands(t, cx, true, t < 59 ? 2 : 0); if (t >= 62) leaves(t, cx, true); }); },
  fx(e) { const t = e.t, m = mvOf(e); e.XX = m.lvX - m.lvD * e.x0; if (behind(t) && m.lvRes) again(e); world(e, () => { const cx = fxOf(e, 172), y = e.landed && t < 62 ? e.oyy : 0;
      void y; if (t < 59) bands(t, cx, true, 0, 2); if (t < 62) leaves(t, cx, true);
      grit(t, 7, -42, 4, 150, 50, 8, 10, 3); grit(t, 14, 60, 4, 170, 50, 8, 9, 9); if (t > 33 && t < 39) grit(t, 34 + ((t - 34) >> 1) * 2, R.F[0][0](t) + 6, 9, 20, 50, 6, 8, t); if (t > 53 && t < 59) grit(t, 53 + ((t - 53) >> 1) * 2, R.F[0][0](t) + 6, 9, 20, 50, 6, 8, t);
      knock(t - 17, cx - 14, 14, 48, 30, 170, '#ffffff', '#ff6a5a'); debris(t, 17, cx - 12, 5, 5, 7, 7, 5, 30, EARTH, .1);
      knock(t - 29, cx - 14, 104, 54, 180, 170, '#ffffff', '#c3d2ea'); grit(t, 29, cx - 14, 104, 175, 130, 10, 11, 41, ['#ffffff', '#dfe9f8', '#ffb25a']);
      knock(t - 41, cx - 14, 92, 56, 10, 170, '#ffffff', '#5fa4ff'); grit(t, 41, cx - 12, 92, 10, 130, 10, 11, 51, ['#ffffff', '#8fc4ff', '#ffd9a0']);
      knock(t - 62, 156, 146, 62, 76, 150, '#ffffff', '#ff9a3c'); grit(t, 62, 152, 146, 84, 110, 14, 14, 61, ['#ffffff', '#ff6a5a', '#5fa4ff']); grit(t, 61, 118, 4, 90, 175, 10, 9, 65); debris(t, 61, 120, 4, 6, 9, 7, 5, 68, EARTH); grit(t, 67, 128, 4, 30, 60, 8, 9, 71); dust(t, 67, 80, 50, 22, 72); }); } });
}
LV1.miles = { f: F };
})();
