'use strict';
/* MILES, Lv1, second set: d = Triple Jump (them as the track), e = Triple Relay (three solid runners), f = Twister Lap (laps that close to a funnel). Legs do all of it. Drawing is pure. */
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

/* ================= d. TRIPLE JUMP ================= */
const D = {}; {
const HIT = [16, 28, 40, 58];
const R = rig([
  [5, -10, 53, 40, -24, [66, 100, -70, -30], [22, FL], [-44, 5]],
  [8, 16, 56, 46, -28, [-84, -50, 88, 122], [76, 24], [-44, 16]],
  [10.5, 49, 50, 36, -20, [-10, 40, 30, 80], [88, 4], [8, 42]],
  [13, 76, 50, 0, 0, [74, 112, -84, -50], [72, 24], [110, 6]],
  [16, 90, 35, -38, 24, [-78, -50, 74, 100], [150, 16], [60, FL]],
  [19, 100, 36, -30, 18, [-60, -20, 66, 94], [154, 10], [70, FL]],
  [22, 112, 46, -8, 4, [20, 70, -40, 10], [140, 5], [96, 20]],
  [25, 116, 70, -6, 2, [80, 120, -80, -40], [138, 8], [158, 58]],
  [28, 118, 104, -26, 14, [-100, -70, 70, 100], [124, 70], [160, 58]],
  [31, 116, 122, -8, 4, [-50, -10, 70, 110], [140, 92], [159, 66]],
  [34, 112, 140, 2, 0, [60, 100, -80, -40], [156, 112], [104, 84]],
  [37, 108, 152, -10, 5, [30, 70, -30, 10], [120, 122], [112, 118]],
  [40, 100, 146, -36, 22, [-104, -80, 84, 108], [66, 118], [166, 120]],
  [43, 104, 141, -20, 12, [-60, -20, 60, 90], [100, 112], [168, 118]],
  [47, 118, 138, 14, -8, [-76, -46, -56, -16], [160, 110], [172, 118]],
  [50, 102, 148, -26, 10, [120, 150, 100, 140], [156, 106], [164, 118]],
  [53, 84, 134, -62, 14, [160, 176, 140, 170], [116, 78], [142, 124]],
  [55.5, 88, 114, -98, 18, [150, 160, 170, 190], [136, 72], [128, 160]],
  [58, 98, 96, -140, 24, [120, 130, 200, 214], [143, 144], [66, 154]],
  [60, 86, 90, -206, 20, [100, 90, 220, 240], [84, 156], [24, 104]],
  [61.5, 70, 66, -268, 0, [60, 40, 240, 250], [24, 100], [6, 40]],
  [63, 58, 33, -300, -36, [14, 2, 262, 274], [86, 5], [10, FL]],
  [68, 56, 33, -302, -36, [14, 2, 262, 274], [86, FL], [10, FL]],
  [90, 54, 60, -345, -8, [30, 60, 310, 340], [76, FL], [20, FL]]]);
/* the sole of his shoe, printed in the air: L = its length; toe along +x */
const print = (x, y, rot, a, i, k = 1) => { if (a < 0 || a > 21) return; const c = a < 1.5 ? '#ffffff' : TRI[i], z = k * (a < 1 ? 1.25 : a < 2 ? 1.07 : 1), br = clamp((a - 12) / 9, 0, 1);
  /* half width of the sole along its length: heel, waist, ball, toe */
  const half = u => u < -34 ? 12 * Math.sqrt(clamp(1 - Math.pow((-34 - u) / 14, 2), 0, 1)) : u < -6 ? mix(12, 9, ss((u + 34) / 28)) : u < 24 ? mix(9, 17, ss((u + 6) / 30)) : 17 * Math.sqrt(clamp(1 - Math.pow((u - 24) / 28, 2), 0, 1)), mid = u => 2.5 * Math.sin((u + 10) / 20);
  LK.at(x, y, rot * RAD, () => { const pass = (dx, dy, col) => { ctx.fillStyle = col; ctx.beginPath();
      /* herringbone blocks: each row two slanted bricks, a groove down the middle; the waist carries only a bar */
      const bricks = (u0, n, st, dir) => { for (let q = 0; q < n; q++) { const u = u0 + q * st, gone = br > (q * 7 % n) / n * .8 + .15 ? 1 : 0; if (gone) continue; for (const s of [-1, 1]) { const h0 = half(u) - 3.6, h1 = half(u + dir * 4) - 3.6, m = mid(u); if (h0 < 4) continue; ctx.moveTo(u + dx, m + s * 1.3 + dy); ctx.lineTo(u + 5 + dx, m + s * 1.3 + dy); ctx.lineTo(u + 5 + dir * 4 + dx, m + s * h1 + dy); ctx.lineTo(u + dir * 4 + dx, m + s * h0 + dy); ctx.closePath(); } } };
      bricks(2, 6, 7.6, -1); bricks(-44, 3, 7.6, 1); if (br < .5) { ctx.rect(-16 + dx, mid(-10) - 5 + dy, 13, 3.4); ctx.rect(-16 + dx, mid(-10) + 1.6 + dy, 13, 3.4); } ctx.fill(); };
    const rim = col => { for (const s of [-1, 1]) { const p = []; for (let j = 0; j <= 30; j++) { const u = -48 + 100 * j / 30; if (j / 30 < br * .5 || j / 30 > 1 - br * .5) continue; p.push([u, mid(u) + s * half(u)]); } if (p.length > 1) LK.stroke(p, () => 1.7, [[1, col]]); } };
    ctx.save(); ctx.translate(2.5, -2.5); pass(0, 0, TRID[i]); rim(TRID[i]); ctx.restore(); pass(0, 0, c); rim(c); }, z); };
/* the ribbon that follows his foot: three bands side by side */
const ribbon = t => { const q = Math.min(t, 64), n = 56, len = 20 * clamp((q - 5) / 8, 0, 1) * clamp((78 - t) / 12, 0, 1); if (len < 1) return; const a0 = q - len, P = []; for (let i = 0; i <= n; i++) { const u = a0 + len * i / n; let sx = 0, sy = 0; for (const o of [-1.2, -.6, 0, .6, 1.2]) { const v = Math.min(u + o, q); sx += R.F[0][0](v) / 5; sy += R.F[0][1](v) / 5; } P.push([sx, sy + 2]); }
  const N = P.map((p, i) => { const a = P[Math.max(0, i - 2)], b = P[Math.min(n, i + 2)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return L < .5 ? [0, 1] : [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
  const w = u => 3.6 * Math.pow(u, .7) * (u > .93 ? (1 - u) / .07 * .6 + .4 : 1); for (let c = 0; c < 3; c++) { const off = (c - 1) * 2, B = P.map((p, i) => { const h = w(i / n) * off; return [p[0] + N[i][0] * h, p[1] + N[i][1] * h]; }); LK.stroke(B, u => w(u) * 1.04, [[1, TRID[c]], [.82, TRI[c]]]); } };
const PR = [[16, 196, 26, 4, 0], [28, 214, 100, 22, 1], [40, 222, 134, -8, 2]];
Object.assign(D, { n: 'Triple Jump', j: '三段跳び', hits: HIT, end: 100, reach: Math.round(300 - R.go(16)), vy: 15, ...core(R),
  foe(t) { return { x: cv([16, 172], [20, 188], [26, 188], [28, 185], [34, 184], [40, 186], [47, 186], [54, 158], [58, 157])(t), y: t > 28 && t < 34 ? 7 * Math.sin((t - 28) / 6 * 3.14) : 0 }; },
  bg(e) { const t = e.t; world(e, () => { const ox = fxOf(e, 168);
      dust(t, 7, -36, 40, 18, 3); dust(t, 12, 56, 34, 14, 9); dust(t, 16, 130, 60, 26, 12); dust(t, 63, 50, 80, 26, 31);
      for (const [h, x, y, r, i] of PR) print(x + (ox - 170) * (t < h + 2 ? 1 : 0), y, r, t - h, i, 1.12);
      if (t >= 58) for (let i = 0; i < 3; i++) print([214, 186, 226][i], 128 + i * 74, 76 - i * 4, t - 58 - i * 3, i, .95);
      ribbon(t); }); },
  fx(e) { const t = e.t; world(e, () => { const ox = fxOf(e, 168);
      grit(t, 7, -36, 4, 150, 50, 8, 9, 3); grit(t, 12, 60, 4, 150, 50, 8, 9, 13); if (t > 13 && t < 19) grit(t, 14 + ((t - 14) & 6) / 2, 120, 4, 165, 30, 6, 9, t);
      knock(t - 16, ox - 14, 20, 46, 20, 170, '#ffffff', '#ff6a5a'); debris(t, 16, ox - 14, 5, 5, 6, 6, 5, 30, EARTH, .1);
      knock(t - 28, ox - 16, 92, 54, 30, 170, '#ffffff', '#c3d2ea'); grit(t, 28, ox - 14, 92, 20, 150, 9, 9, 40, ['#ffffff', '#dfe9f8', '#ffb25a']);
      knock(t - 40, ox - 14, 116, 60, 0, 170, '#ffffff', '#5fa4ff'); grit(t, 40, ox - 12, 116, 0, 140, 9, 10, 50, ['#ffffff', '#8fc4ff', '#2b7dff']);
      grit(t, 49, 148, 98, 180, 110, 9, 8, 60, ['#ffffff', '#ffd9a0', '#ff8a2c']);
      knock(t - 58, 150, 146, 62, 70, 140, '#ffffff', '#ff9a3c'); grit(t, 58, 146, 142, 82, 100, 14, 14, 70, ['#ffffff', '#ff6a5a', '#5fa4ff']);
      grit(t, 63, 84, 4, 40, 90, 8, 8, 80); debris(t, 63, 60, 4, 4, 5, 5, 4, 90, EARTH); }); } });
}
/* ================= e. TRIPLE RELAY ================= */
const E = {}; {
const HIT = [16, 27, 38, 58];
/* a runner: a solid figure in one colour, three tones of it and a lit edge */
const TONE = [
  { top: '#e8332c', bottom: '#b51d22', stripe: '#ff7a66', glove: '#ff5a4a', shoe: '#ff5a4a', accent: '#ff9a86', skin: '#ff6a58', hair: '#c4242a' },
  { top: '#eef2fa', bottom: '#b9c4da', stripe: '#ffffff', glove: '#ffffff', shoe: '#ffffff', accent: '#ffffff', skin: '#ffffff', hair: '#c6d0e4' },
  { top: '#2b7dff', bottom: '#1a4fc0', stripe: '#7db8ff', glove: '#5a9eff', shoe: '#5a9eff', accent: '#9fd0ff', skin: '#6aaaff', hair: '#1f5fdc' }];
const EDGE = ['#ffc0b0', '#ffffff', '#bfe0ff'].map(c => flatT(c)), HARD = ['#5e0c12', '#3c4766', '#0b2768'].map(c => flatT(c));
const body = (i, p, x, face, sx = 1) => { if (Math.abs(sx) < .19) sx = .19 * Math.sign(sx || 1); ctx.save(); ctx.scale(1, -1); const o = { scale: S, alpha: 1, ghost: true, sx }, h = p.hu; drawBody('miles', p, x + 1.6, 1.4, face, h, { ...o, tint: HARD[i] }); drawBody('miles', p, x - 1.7, -1.8, face, h, { ...o, tint: EDGE[i] }); drawBody('miles', p, x, 0, face, h, { ...o, tint: TONE[i] }); ctx.restore(); };
/* the runners' own scores; x = 0 is the victim, + is the way the runner faces */
const red1 = rig([
  [7, -176, 48, 60, -34, [90, 120, -70, -30], [-150, 10], [-206, 14]],
  [10, -136, 54, 52, -30, [-70, -30, 90, 130], [-160, 26], [-108, 8]],
  [13, -90, 74, 26, -14, [70, 110, -80, -40], [-66, 44], [-116, 10]],
  [16, -44, 92, -16, 10, [-104, -70, 70, 104], [-36, 62], [-104, 58]],
  [19, 12, 90, 4, -2, [-60, -20, 50, 90], [30, 60], [-42, 64]],
  [22, 64, 54, -16, 8, [60, 90, -70, -40], [104, 8], [38, 26]],
  [25, 84, 40, -30, 16, [80, 110, -80, -60], [138, 5], [54, 4]]]);
const red2 = rig([
  [25, -84, 40, 26, -14, [40, 80, -40, 10], [-62, 4], [-128, 4]],
  [29, -88, 46, 30, -18, [30, 80, 10, 60], [-64, 4], [-126, 4]],
  [34, -76, 60, 8, -4, [70, 120, -50, -10], [-60, 42], [-76, 4]],
  [38, -62, 66, -46, 30, [-104, -84, 70, 90], [-10, 110], [-76, 4]],
  [41, -64, 65, -44, 28, [-100, -80, 66, 88], [-12, 108], [-76, 4]],
  [46, -80, 56, 6, -4, [30, 80, -40, 20], [-62, 20], [-96, 4]],
  [51, -94, 38, 40, -24, [-60, -40, -70, -50], [-70, 4], [-122, 4]],
  [54, -88, 78, 14, -8, [90, 130, -60, -30], [-74, 40], [-104, 12]],
  [58, -90, 146, 4, 0, [84, 112, -96, -70], [-26, 158], [-146, 112]],
  [63, -78, 178, -6, 4, [80, 108, -100, -76], [-14, 186], [-138, 150]],
  [70, -70, 190, -10, 6, [80, 108, -100, -76], [-8, 196], [-130, 164]]]);
const white = rig([
  [18, -176, 46, 60, -34, [90, 120, -70, -30], [-150, 10], [-206, 14]],
  [21, -134, 48, 50, -28, [-70, -30, 90, 130], [-160, 20], [-104, 6]],
  [24, -92, 36, -10, 4, [40, 80, -60, -20], [-50, 22], [-114, 8]],
  [27, -58, 23, -56, 36, [84, 110, -60, -40], [4, 12], [-44, 8]],
  [31, 26, 22, -58, 38, [80, 104, -62, -44], [90, 9], [42, 8]],
  [35, 112, 28, -40, 24, [70, 100, -70, -40], [172, 6], [116, 6]],
  [39, 156, 44, 4, -2, [50, 90, -50, -10], [180, 4], [126, 4]]]);
const white2 = rig([
  [39, -156, 44, 4, -2, [50, 90, -50, -10], [-132, 4], [-186, 4]],
  [44, -158, 46, 30, -18, [30, 86, -20, 30], [-132, 4], [-192, 4]],
  [50, -152, 38, 42, -26, [-60, -40, -70, -50], [-126, 4], [-180, 4]],
  [53.5, -112, 92, 24, -14, [90, 130, -60, -30], [-92, 56], [-140, 30]],
  [58, -16, 196, 16, -10, [130, 150, -120, -146], [46, 214], [-80, 188]],
  [63, 6, 232, 6, -4, [126, 146, -124, -150], [68, 246], [-58, 228]],
  [70, 14, 244, 2, 0, [126, 146, -124, -150], [76, 256], [-50, 242]]]);
const blue = rig([
  [28, -176, 48, 60, -34, [90, 120, -70, -30], [-150, 10], [-206, 14]],
  [31, -134, 50, 50, -28, [-70, -30, 90, 130], [-160, 22], [-106, 6]],
  [34.5, -82, 56, 0, 0, [70, 120, -50, -10], [-60, 40], [-88, 4]],
  [38, -66, 66, -46, 30, [-104, -84, 70, 90], [-16, 112], [-88, 4]],
  [41, -68, 65, -44, 28, [-100, -80, 66, 88], [-18, 110], [-88, 4]],
  [46, -84, 54, 12, -8, [30, 80, -40, 20], [-60, 14], [-104, 4]],
  [49, -92, 38, 40, -24, [-60, -40, -70, -50], [-68, 4], [-120, 4]],
  [53, -92, 86, 10, -6, [90, 130, -60, -30], [-78, 48], [-106, 20]],
  [58, -88, 152, -44, 30, [-100, -80, 74, 94], [-28, 180], [-96, 112]],
  [63, -76, 186, -40, 28, [-104, -84, 70, 90], [-14, 212], [-88, 146]],
  [70, -70, 198, -38, 26, [-104, -84, 70, 90], [-8, 224], [-82, 158]]]);
const R = rig([
  [5, -12, 50, 66, -42, [34, 24, 0, 10], [10, FL], [-54, 7]],
  [7, -14, 46, 74, -48, [16, 12, 4, 6], [6, FL], [-56, 7]],
  [10, -4, 52, 44, -26, [-60, -30, 80, 118], [20, FL], [-54, 9]],
  [16, -10, 48, 62, -38, [24, 20, -10, 10], [10, FL], [-54, 7]],
  [18, -12, 46, 70, -46, [18, 14, 0, 8], [8, FL], [-56, 7]],
  [21, -3, 52, 42, -24, [82, 118, -60, -30], [20, FL], [-54, 9]],
  [26, -10, 48, 62, -38, [24, 20, -10, 10], [10, FL], [-54, 7]],
  [28, -12, 46, 70, -46, [18, 14, 0, 8], [8, FL], [-56, 7]],
  [31, -3, 52, 42, -24, [-60, -30, 82, 118], [20, FL], [-54, 9]],
  [38, -14, 48, 66, -42, [24, 16, -20, 0], [8, FL], [-56, 7]],
  [44, -22, 42, 78, -52, [10, 8, -50, -30], [0, FL], [-62, 8]],
  [46.5, -2, 52, 58, -34, [-74, -30, 92, 132], [8, 10], [-10, 28]],
  [49, 32, 50, 54, -32, [-30, 10, 50, 90], [-20, 30], [58, 8]],
  [51.5, 66, 46, 64, -36, [84, 116, 60, 100], [40, 34], [60, 5]],
  [54, 98, 52, 108, -14, [44, 50, 34, 40], [92, 30], [64, 16]],
  [56, 120, 66, 146, 12, [14, 8, -2, -4], [118, 40], [108, 34]],
  [58, 134, 84, 158, 16, [0, -10, -24, -12], [162, 146], [152, 151]],
  [60, 134, 86, 154, 16, [0, -10, -24, -12], [148, 153], [132, 154]],
  [61.5, 124, 74, 112, 0, [30, 30, 10, 20], [78, 122], [66, 104]],
  [63, 104, 48, 52, -26, [60, 90, -60, -20], [118, 5], [58, 10]],
  [68, 100, 52, 34, -20, [70, 110, -50, -10], [120, FL], [62, FL]]]);
/* one runner at frame t: [figure, face, width] */
const BYE = 66, live = (t, i) => { if (t >= BYE + 4) return null; if (i === 0) return t < 7 ? null : t < 25 ? [red1, 1, 1] : [red2, -1, t < 27 ? (t - 24) / 3 : 1]; if (i === 1) return t < 18 ? null : t < 39 ? [white, 1, 1] : [white2, -1, t < 41 ? (t - 38) / 3 : 1]; return t < 28 ? null : [blue, 1, 1]; };
const HX = [16, 27, 38], BORN = [7, 18, 28];
const runner = (e, i) => { const t = e.t, L = live(t, i); if (!L) { if (t >= BYE + 4 && t < BYE + 14) { const [r, d] = [[red2, -1], [white2, -1], [blue, 1]][i]; home(i, [170 + d * r.X(70), r.H(70) - 6], t - BYE + 1); } return; } const [r, d, w] = L, ox = t > 58 ? 170 : fxOf(e, 172), me = R.X(Math.min(t, 68)); let x = ox + d * r.X(t);
  if (t < HX[i]) x += (me - (ox - 176)) * (1 - ss((t - BORN[i]) / 7)); /* out of him */
  const v = t > 48 ? 0 : clamp((Math.abs(r.X(t) - r.X(t - 1)) - 5) / 8, 0, 1); if (v > .1 && t > BORN[i] + 1) for (let k = 0; k < 4; k++) { const y = [18, 44, 72, 96][k] + rnd(k + i * 7) * 8, Lq = (54 + rnd(k * 3 + i) * 60) * v, b = x - d * (10 + rnd(k + i) * 10); streak(b - d * Lq, y, b, y, 3.6 * v, TRI[i], TRIL[i]); }
  const out = clamp((t - BYE) / 4, 0, 1); /* he thins into his own line of colour, and the line runs home */
  if (t > 52) rise(i, r, t, d, ox); if (t > BYE - 1) home(i, [ox + d * r.X(t), r.H(t) - 6], t - BYE + 1); body(i, r.pose(t), x, d, w * (1 - out)); };
const tri = (i, P, w) => LK.stroke(P, w, [[1, TRID[i]], [.78, TRI[i]], [.24, TRIL[i]]]);
/* the line a leaping runner draws up from the floor: a hard ribbon with a dark side */
const rise = (i, r, t, d, ox) => { const n = 18, a1 = Math.min(t + .2, 63), a0 = Math.max(50.5, a1 - 6.5) + Math.max(0, t - 60) * 1.2, P = []; if (a1 - a0 < .6) return; for (let k = 0; k <= n; k++) { const u = mix(a0, a1, k / n); P.push([ox + d * (r.X(u) - 6), Math.max(6, r.H(u) - 12 - (1 - k / n) * 14)]); } tri(i, P, u => 13 * Math.pow(u, .8) * Math.min(1, (1 - u) * 5 + .5)); };
const home = (i, A, a) => { const M = [100, 66 + i * 5], C = [[178, 20, -10][i], [96, 250, 120][i]], at = u => { const v = 1 - u; return [v * v * A[0] + 2 * v * u * C[0] + u * u * M[0], v * v * A[1] + 2 * v * u * C[1] + u * u * M[1]]; }, h = ss(a / 9), b = ss((a - 5) / 9); if (h - b < .02) return; const P = []; for (let k = 0; k <= 18; k++) P.push(at(mix(b, h, k / 18))); tri(i, P, u => 8 * Math.pow(u, .75) * Math.min(1, (1 - u) * 8 + .35)); };
/* the last leg: his own track of three colours, and the three that close round him */
const band = (t) => { if (t < 47 || t > 66) return; const x1 = R.X(Math.min(t, 57)) - 6, x0 = Math.max(-40, x1 - 150) + Math.max(0, t - 57) * 22; if (x1 - x0 < 10) return; for (let i = 0; i < 3; i++) { const y = 62 - i * 15, P = []; for (let k = 0; k <= 10; k++) { const u = k / 10; P.push([mix(x0, x1, u), y + Math.sin(u * 5 - t) * 2.5]); } LK.stroke(P, u => 7 * Math.pow(u, .6) * Math.min(1, (1 - u) * 6 + .12), [[1, TRID[i]], [.78, TRI[i]], [.2, TRIL[i]]]); } };
Object.assign(E, { n: 'Triple Relay', j: '残像リレー', hits: HIT, end: 100, reach: Math.round(300 - R.go(16)), vy: 15, ...core(R),
  foe(t) { return { x: cv([16, 176], [22, 180], [38, 176], [50, 172], [58, 170])(t), y: t > 27 && t < 37 ? 30 * Math.sin((t - 27) / 10 * 3.14) : 0 }; },
  bg(e) { const t = e.t; world(e, () => { const ox = fxOf(e, 172); for (const h of [7, 18, 28, 45]) dust(t, h, -44, 42, 20, h); dust(t, 22, ox + 110, 50, 24, 5); dust(t, 27, ox - 20, 60, 24, 8); dust(t, 34, ox + 130, 50, 24, 15); dust(t, 58, 140, 70, 28, 25);
      band(t); runner(e, 1); if (t >= 50) runner(e, 2); if (t > 40 || (t > 18.5 && t < 34)) runner(e, 0); }); },
  fx(e) { const t = e.t; world(e, () => { const ox = fxOf(e, 172), fy = e.landed ? e.oyy : 0; for (const h of [7, 18, 28, 45]) grit(t, h, -50, 5, 155, 50, 8, 10, h);
      if (!(t > 40 || (t > 18.5 && t < 34))) runner(e, 0); if (t < 50) runner(e, 2);
      knock(t - 16, ox - 14, 92, 52, 10, 180, '#ffffff', '#ff5a4a'); grit(t, 16, ox - 10, 92, 10, 140, 10, 10, 41, ['#ffffff', '#ff9a86', '#e8332c']);
      grit(t, 23, ox + 100, 4, 60, 90, 8, 8, 44);
      knock(t - 27, ox - 16, 18, 50, 40, 170, '#ffffff', '#b9c8e8'); grit(t, 27, ox - 14, 14, 60, 130, 9, 9, 51, ['#ffffff', '#dfe9f8', '#ffd9a0']); debris(t, 27, ox - 10, 5, 5, 6, 7, 5, 55, EARTH, .1);
      knock(t - 38, ox - 20, 112, 50, 180, 150, '#ffffff', '#5fa4ff'); knock(t - 38, ox + 14, 112, 50, 0, 150, '#ffffff', '#ff5a4a'); grit(t, 38, ox, 114, 90, 120, 10, 10, 61, ['#ffffff', '#ff6a5a', '#5fa4ff']);
      knock(t - 58, 158, 152, 64, 84, 150, '#ffffff', '#ff9a3c'); grit(t, 58, 158, 150, 86, 90, 14, 14, 71, ['#ffffff', '#ff6a5a', '#5fa4ff']); grit(t, 57, 146, 4, 90, 170, 9, 8, 75); debris(t, 57, 146, 4, 6, 7, 6, 5, 78, EARTH); void fy; }); } });
}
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
Object.assign(F, { n: 'Twister Lap', j: '竜巻ラップ', hits: HIT, end: 104, reach: Math.round(300 - R.go(17)), vy: 15.5, ...core(R),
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
LV1.miles = { d: D, e: E, f: F };
})();
