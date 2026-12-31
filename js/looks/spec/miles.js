'use strict';
/* MILES' ground specials: he is so fast there are several of him. Flat two-tone copies (cyan, orange, deep blue), each in its own phase of the blow, like a stroboscope photograph, with swept slipstream blades, torn air and chips.
   DRAWING ONLY. Everything is laid out in the MOVE FRAME: origin where the move began, x forward (the way he faced then), y up. u = frames to the blow (0 = the blow goes live, it lands on u = 1). */
(() => {
const { clamp, eo, ss, rnd, mix, RAD } = LK, lin = SP.lin;
const tone = (top, lit, dark) => ({ top, bottom: dark, hair: lit, shoe: lit, accent: lit, stripe: lit, skin: lit, glove: lit, scarf: top, band: lit });
const CY = { c: '#1fc4f2', l: '#cdf6ff', d: '#0f7fbe', t: tone('#1fc4f2', '#cdf6ff', '#1596d2') };
const OR = { c: '#ff8a22', l: '#ffe0b0', d: '#c4540a', t: tone('#ff8a22', '#ffe0b0', '#e06a0e') };
const BL = { c: '#3b55ea', l: '#aab9ff', d: '#1f2f9a', t: tone('#3b55ea', '#aab9ff', '#2b3fc0') };
const FX = SP.mat({ rim: '#ffffff', lit: '#bff2ff', base: '#1c95d8', hot: '#ffffff', acc: '#ff8a22' });
const SC = () => CHARS.miles.scale;
/* ---- the move frame ---- */
const frame = (e, fn) => { const f = e.f; if (f.mcMv !== e.mv) { f.mcMv = e.mv; f.mcX0 = f.lkX0 != null ? f.lkX0 : e.X; f.mcD = e.d; f.mcT0 = e.t; f.mcC = null; f.mcK = null; }
  const X0 = f.mcX0, D = f.mcD, m = { f, D, mx: (e.X - X0) * D, my: e.y, ox: (e.o.x - X0) * D, oy: e.oy || 0, u: e.t - e.S, age: e.t - f.mcT0, pl: e.mv.mlPlan };
  ctx.save(); ctx.translate((X0 - e.X) * e.d, 0); ctx.scale(D * e.d, 1); try { fn(m); } finally { ctx.restore(); } };
/* where the blow is: it runs a little ahead of him and never past the opponent; fixed once it has landed */
const contact = (e, m, lead = 105, short = 26) => { if (m.f.mcC != null) return m.f.mcC; const c = Math.min(m.mx + lead, m.ox > -20 ? m.ox - short : m.mx + lead); if (e.hit > 0) m.f.mcC = c; return c; };
/* someone crouching: what is drawn in front stays under their face */
const low = e => e.o.cguard || e.o.state === 'crouch' || (e.o.state === 'blockstun' && e.o.crouching) ? 0.62 : 1;
const soft = e => e.hitKind === 'block' ? 0.72 : 1;
/* his impact: a sharp eight-point burst no bigger than a head */
const boom = (x, y, a, rot, sz = 1) => { if (a < 0 || a > 8) return; const R = 17 * sz * (a < 2 ? 1 : 1 - (a - 2) / 8), path = (k, col) => { ctx.beginPath(); for (let i = 0; i < 16; i++) { const q = i * Math.PI / 8 + rot * RAD, r = R * k * (i % 2 ? 0.28 : i % 4 ? 0.66 : 1); ctx.lineTo(x + Math.cos(q) * r, y + Math.sin(q) * r); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }; path(1.15, '#1c95d8'); path(0.95, '#ff8a22'); path(0.68, '#ffffff'); };
/* ---- one copy of him ---- */
const copy = (x, y, P, col, face = 1, sc = 1) => { ctx.save(); ctx.scale(1, -1); const k = LKF_NOW; LKF_NOW = null; try { drawBody('miles', P, x, -y, face, hipFor(P), { scale: SC() * sc, tint: col.t, ghost: true }); } finally { LKF_NOW = k; ctx.restore(); } };
/* a copy coming apart: each bone of him flies back as a swept shard (k 0..1) */
const BONES = [['hip', 'sh', 11], ['sh', 'head', 9], ['sh', 'e1', 6], ['e1', 'h1', 5], ['sh', 'e2', 6], ['e2', 'h2', 5], ['hip', 'k1', 7], ['k1', 'f1', 6], ['hip', 'k2', 7], ['k2', 'f2', 6]];
const shards = (x, y, P, col, k, face = 1, dir = -1) => { if (k <= 0 || k >= 1) return; const J = solve(P), s = SC(), hu = hipFor(P), at = n => [x + J[n][0] * s * face, y + (J[n][1] + hu) * s], A = new Path2D(), B = new Path2D();
  BONES.forEach(([a, b, w], i) => { const p = at(a), q = at(b), dx = dir * eo(k) * (18 + 70 * rnd(i + 3)), dy = (rnd(i + 11) - 0.45) * 34 * k, W = w * (1 - k), ax = q[0] - p[0], ay = q[1] - p[1], n = Math.hypot(ax, ay) || 1, nx = -ay / n * W, ny = ax / n * W, Q = i % 3 ? A : B;
    Q.moveTo(p[0] + dx + nx, p[1] + dy + ny); Q.lineTo(q[0] + dx, q[1] + dy); Q.lineTo(p[0] + dx - nx, p[1] + dy - ny); Q.lineTo(p[0] + dx + dir * 46 * k, p[1] + dy); Q.closePath(); });
  ctx.fillStyle = col.c; ctx.fill(A); ctx.fillStyle = col.l; ctx.fill(B); };
/* a copy that lives: whole until u = end, then in shards for 8 frames */
const ghost = (m, x, y, P, col, end, face = 1, sc = 1) => { const k = (m.u - end) / 8; if (k <= 0) copy(x, y, P, col, face, sc); else shards(x, y, P, col, k, face, -face); };
/* slipstream: a swept blade, point forward at (x1,y1), its back edge torn in two forks. k 0..1 = how far it has run out (the tail catches up with the point) */
const blade = (x0, y0, x1, y1, w, col, k = 0) => { if (k >= 1 || w <= 0.5) return; const tx = mix(x0, x1, ss(k)), ty = mix(y0, y1, ss(k)), dx = x1 - tx, dy = y1 - ty, n = Math.hypot(dx, dy); if (n < 6) return; const nx = -dy / n, ny = dx / n, W = w * (1 - k * 0.6), P = (u, v) => [tx + dx * u + nx * v * W, ty + dy * u + ny * v * W];
  const shape = (pts, c) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); };
  shape([P(1, 0), P(0.76, 0.5), P(0.3, 0.34), P(0, 0.62), P(0.22, 0.1), P(0.06, -0.08), P(0.34, -0.2), P(0.14, -0.5), P(0.74, -0.34)], col.c);
  shape([P(1, 0), P(0.74, 0.27), P(0.3, 0.08), P(0.7, -0.03)], col.l);
  shape([P(1.01, 0), P(0.78, 0.5), P(0.76, 0.37)], '#ffffff'); };
/* chips torn off the floor */
const chips = (x, a, seed, ang = 115, v = 6) => { if (a < 0 || a > 16) return; FX.bits(x, 3, a, 8, seed, v, ang, 45, 6, 16, '#d9c3b0'); FX.bits(x - 14, 3, a, 5, seed + 30, v * 1.2, ang, 35, 4.5, 14, '#ffb45a'); };
/* a step of light in the air under a foot: a slanted plate with tread chevrons, breaking when it is spent */
const step = (x, y, col, k = 0, rot = 0, sz = 1) => { if (k >= 1) return; ctx.save(); ctx.translate(x, y); ctx.rotate(rot * RAD);
  const tile = (ox, oy, s, pts, c) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(ox + p[0] * s, oy + p[1] * s) : ctx.moveTo(ox + p[0] * s, oy + p[1] * s)); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); };
  if (!k) { tile(0, 0, sz, [[-34, -7], [22, -7], [36, 2], [-20, 2]], col.c); tile(0, 0, sz, [[-34, -7], [22, -7], [22, -11], [-30, -11]], col.d); for (let i = 0; i < 3; i++) tile(-20 + i * 16, -1, sz, [[0, 3], [8, 3], [13, -3], [8, -8], [6, -8], [10, -3]], '#ffffff'); tile(0, 0, sz, [[-20, 2], [36, 2], [33, 4], [-22, 4]], col.l); }
  else for (let i = 0; i < 5; i++) tile(-28 + i * 14 + (i - 2) * 20 * eo(k), -3 - k * k * (30 + 26 * rnd(i)), sz * (1 - k), [[-9, -5], [8, -2], [-2, 9]], i % 2 ? col.l : col.c);
  ctx.restore(); };
const Pz = n => POSES[n] || POSES.mlRun;

const KS = {};
/* → → + U Flicker Step: he splits, one copy to each side and one up, and they are drawn back INTO him on the far side */
KS.flick = { bg: e => frame(e, m => { const u = m.u, k = eo((m.age + 1.5) / 4), suck = ss((u - 3) / 9);
    const L = [[-66, 0, Pz('mlTurn'), BL, 1], [62, 0, Pz('mlBrake'), OR, 1], [-4, 62, Pz('mlKickPass'), CY, 1]];
    L.forEach(([x, y, P, col, face], i) => { const X = mix(mix(0, x, k), m.mx, suck), Y = mix(y * k, 40, suck), end = 8 + i * 1.6; if (suck > 0.15) blade(mix(0, x, k), y * k + 62 + i * 8, X, Y + 62, 16, col, lin(u, 7 + i, 14 + i)); const q = (u - end) / 7; if (q <= 0) copy(X, Y, P, col, face); else shards(X, Y, P, col, q, face, m.mx > X ? 1 : -1); });
    if (u >= 1) chips(0, u - 1, 3, 100, 5); }),
  fx: e => frame(e, m => { const a = m.u - 10; if (a >= 0 && a < 8) { const f = 1 - a / 8; for (const [dy, col] of [[108, CY], [44, OR]]) blade(m.mx - 90 * f, dy, m.mx - 24, dy - 6, 9 * f, col); } }) };

/* → → + I Cutting Line: three of him cut through at three heights, a fan opening from one point */
const DART = LK.P(70, 106, 108, -55, -30, -68, -74, -50, -104, { hd: -40 });
const CUT = [[BL, DART, 92, 140, -146], [OR, 'mlChop', 0, 88, -130], [CY, 'mlLow', 0, 30, -12]];
KS.cut = { bg: e => frame(e, m => { const u = m.u, C = contact(e, m), go = eo((u + 1.2) / 2.2), pre = eo((m.age + 1.5) / 4);
    CUT.forEach(([col, pose, y, h, dx], i) => { const x0 = -20 - i * 40 * pre, x = mix(x0, C + dx + 20, go), Y = y * pre; if (u >= 0) blade(-60, 82, mix(0, C + 58, go), mix(82, h, go), 30 - i * 2, col, lin(u, 4 + i, 13 + i)); if (m.age >= i) ghost(m, x, Y, typeof pose !== 'string' ? (u < 0 ? LK.lerpP(Pz('mlBack'), pose, lin(m.age, 0, 6)) : pose) : Pz(u < 0 ? (i ? 'mlSet' : 'mlBack') : pose), col, 6 + i * 1.5); });
    chips(C - 40, u - 1, 7); }),
  fx: e => frame(e, m => { const u = m.u; if (u < 0) return; const C = contact(e, m), go = eo((u + 1.2) / 2.2);
    CUT.forEach(([col, , , h], i) => { const y = [116, 86, 30][i] * low(e); blade(mix(-10, C - 56, go), mix(82, mix(82, y, 0.7), go), mix(10, C + 20, go), mix(82, y, go), 13, col, lin(u, 3 + i, 10 + i)); });
    if (e.hit > 0) boom(C + 14, 84 * low(e), e.hit - 1, 4, soft(e)); }) };

/* → → + J Low Pass: three slide after him like dominoes going over: standing, half down, flat */
KS.low = { bg: e => frame(e, m => { const u = m.u, C = contact(e, m), go = eo((u + 1.2) / 2.2), pre = eo((m.age + 1.5) / 4), B = Pz('mlSet'), F = Pz('mlLow');
    const L = [[BL, Pz('mlBrake'), -212, -128], [OR, LK.lerpP(B, F, 0.5), -138, -84], [CY, F, 2, -40]];
    L.forEach(([col, P, dx, x0], i) => { const x = mix(x0 * pre, C + dx, go), end = 7 + i * 2.5; if (u >= 0 && u < 16) blade(x - 96, 12 + i * 5, x + 10, 9 + i * 3, 11, col, lin(u, 5 + i * 2, 15 + i)); if (m.age >= i) ghost(m, x, 0, P, col, end); });
    for (let i = 0; i < 3; i++) chips(C - 130 + i * 55, u - i * 0.8, 17 + i * 9, 120, 6); }),
  fx: e => frame(e, m => { const u = m.u; if (u < 0) return; const C = contact(e, m), go = eo((u + 1.2) / 2.2);
    blade(mix(-30, C - 190, go), 8, mix(20, C + 34, go), 7, 24, CY, lin(u, 5, 15)); blade(mix(-30, C - 100, go), 22, mix(10, C + 8, go), 20, 10, OR, lin(u, 4, 12));
    if (e.hit > 0) { boom(C + 14, 16, e.hit - 1, 62, soft(e)); chips(C + 20, e.hit - 1, 41, 75, 7); } }) };

/* → → + K Straight Line: an arrowhead of runners with him as the point */
const arrow = (m, tipx, front, h = 1) => { const u = m.u, k = lin(u, 6, 15), L = 190 * eo((u + 1.5) / 3);
  if (!front) { for (const [y1, col, w] of [[178, BL, 30], [142, CY, 22]]) blade(tipx - L, y1, tipx + 14, 72, w, col, k); for (const [y1, col, w] of [[6, BL, 30], [20, OR, 22]]) blade(tipx - L, y1, tipx + 14, 64, w, col, k); }
  else { blade(tipx - 16, 104 * h, tipx + 28, 68 * h, 15, CY, k); blade(tipx - 16, 32 * h, tipx + 28, 68 * h, 15, OR, k); } };
KS.line = { bg: e => frame(e, m => { const u = m.u, pre = eo((m.age + 1.5) / 4), P = Pz('mlLine'), C = contact(e, m, 95), lead = u < 0 ? 0 : Math.min(C - 80, m.mx);
    if (u >= 0) arrow(m, C, false);
    const L = [[BL, -212, 34], [OR, -138, 0], [CY, -112, 82]];
    L.forEach(([col, dx, y], i) => { const x = lead + dx * pre, end = 8 + i * 1.5; if (m.age >= i + 1) ghost(m, x, y * pre, u < -2 ? Pz('mlSet') : P, col, end); });
    if (u >= 0) chips(0, u, 29, 130, 7); }),
  fx: e => frame(e, m => { const u = m.u; if (u < 0) { if (m.age > 4) blade(m.mx - 90, 70, m.mx - 20, 70, 6 * lin(m.age, 4, 10), OR); return; } const C = contact(e, m, 95); arrow(m, C, true, low(e));
    if (e.hit > 0) boom(C + 16, 68 * low(e), e.hit - 1, 0, soft(e)); }) };

/* ← ← + K Charge Dash: one of him behind shoves him off, and he bursts through a sheet of air */
const sheet = (x, k) => { if (k < 0 || k >= 1) return; const o = eo(k), fade = 1 - k * k; ctx.save(); ctx.translate(x, 76);
  for (const h of [1, -1]) { const x0 = o * 20, y0 = h * (5 + o * 30), x1 = -8 - o * 44, y1 = h * (78 + o * 12), bx = 34 + o * 26, by = h * (30 + o * 34), thin = 30 * (1 - o * 0.45);
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(bx, by, x1, y1); ctx.quadraticCurveTo(bx - thin, by - h * 3, x0, y0); ctx.closePath(); ctx.globalAlpha = 0.65 * fade; ctx.fillStyle = '#c4ecff'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(bx, by, x1, y1); ctx.globalAlpha = fade; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6; ctx.stroke(); }
  ctx.restore(); };
KS.charge = { bg: e => frame(e, m => { const u = m.u, pre = eo((m.age + 1.5) / 4), C = contact(e, m, 95, 30);
    if (u >= 0) sheet(C + 18, (u - 0.2) / 6.8);
    const push = eo((u + 1.2) / 2.2), sx = mix(-120, -84, pre) + 22 * push, S = LK.lerpP(Pz('mlCharge'), { ...Pz('mlGrabReach'), t: 62, a1u: 92, a1l: 96, a2u: 84, a2l: 90 }, pre);
    ghost(m, sx, 0, S, OR, 7);
    if (u >= 0) { ghost(m, Math.min(C - 170, m.mx - 150), 24, Pz('mlLine'), CY, 6); blade(-40, 92, Math.min(C, m.mx + 20), 80, 30, OR, lin(u, 4, 13)); blade(-20, 46, Math.min(C - 20, m.mx), 50, 17, CY, lin(u, 3, 12)); chips(-20, u, 37, 130, 7); } }),
  fx: e => frame(e, m => { const u = m.u; if (u < 0) return; const C = contact(e, m, 95, 30); blade(C - 40, 80 * low(e), C + 26, 76 * low(e), 18, OR, lin(u, 2, 9));
    if (e.hit > 0) { boom(C + 16, 78 * low(e), e.hit - 1, 20, soft(e)); FX.bits(C, 76, e.hit - 1, 6, 47, 5, 0, 80, 4, 12, '#d8f7ff'); } }) };

/* ← ← + U Wall Kick Dash: a copy for every step back, a plate of air that he kicks off, footprints of light on the way through */
KS.wall = { bg: e => frame(e, m => { const u = m.u, pl = m.pl; if (!pl) return; const bx = (pl.bx - m.f.mcX0) * m.D, now = m.f.mf;
    [[0.28, BL, 'mlBack'], [0.66, OR, 'mlBack']].forEach(([q, col, p], i) => { if (now >= 3 + i * 1.5) ghost(m, bx * q, 0, Pz(p), col, 1 + i * 3); });
    if (pl.kickF > 0 && now >= pl.kickF - 3) { const a = now - pl.kickF; step(bx - 24, 68, CY, lin(a, 2, 12), 90, 1.9); if (now >= pl.kickF) ghost(m, bx, 0, Pz('mlWallKick'), CY, 4); }
    const w = now - pl.rs; if (w > 0) [[0.34, 62, OR], [0.62, 30, BL], [0.86, 54, CY]].forEach(([q, h, col], i) => { const x = mix(bx, (pl.end - m.f.mcX0) * m.D, q), y = 12 + (i % 2) * 22; if (m.mx - x > 0) { step(x, y - 2, col, lin(w, 9 + i * 3, 19 + i * 3), i % 2 ? -12 : 10, 1.35); if (i < 3) { const P = Pz(i % 2 ? 'mlKickPass' : 'mlRun'), k = (w - 8 - i * 3) / 8; if (k <= 0) copy(x, y, P, col); else shards(x, y, P, col, k); } } }); }),
  fx: e => frame(e, m => { const u = m.u, pl = m.pl; if (!pl) return; const bx = (pl.bx - m.f.mcX0) * m.D, a = m.f.mf - pl.kickF; if (a >= 0) { chips(bx - 20, a, 51, 60, 5); FX.bits(bx - 24, 68, a, 9, 53, 7, 0, 70, 6, 13, '#d8f7ff'); }
    if (m.f.mf > pl.rs) blade(bx, 92, m.mx - 30, 82, 15, CY, lin(u, 5, 13)); }) };

/* ← ← + J Sky Run: stairs that are only there while he treads them, one of him on each */
KS.sky = { bg: e => frame(e, m => { const pl = m.pl; if (!pl) return; const u = m.u, now = m.f.mf, X = i => (pl.X[i] - m.f.mcX0) * m.D, Y = i => pl.Y[i];
    const poses = ['mlRun', 'mlSkyW', 'mlSky'];
    [[pl.rs - 1, BL], [pl.rs + 1, OR], [pl.rs + 2, CY]].forEach(([i, col], n) => { if (now < i + 1) return; const x = X(i) + (n - 1) * -20, y = Math.max(0, Y(i) - 18 + n * 6); step(x + 8, y + 6 + n * 2, col, lin(u, 5 + n * 3, 15 + n * 3), -12, 1.15); ghost(m, x, y + 8 + n * 2, Pz(poses[n]), col, 1 + n * 3); });
    chips(10, now - pl.rs, 57, 75, 6); }),
  fx: e => frame(e, m => { const pl = m.pl; if (!pl || m.f.mf <= pl.rs) return; const k = lin(m.u, 2, 11); blade(14, 16, m.mx + 8, m.my + 8, 16, CY, k); blade(34, 24, m.mx + 30, m.my * 0.7, 9, OR, k); }) };

/* ← ← + I Vertical Liner: a spiral ladder of kicking copies going up round a ribbon of wind, then the heel comes down through them */
const LADDER = [[BL, 'mlKickPass', 24, 30, 1], [OR, 'mlHeelUp', -30, 98, -1], [CY, 'mlSplitK', 20, 170, 1]];
const helix = (m, cx, top, front, k) => { if (top < 24 || k >= 1) return; const n = 30, col = front ? CY : BL; ctx.beginPath(); let on = false, A = [], B = [];
  const flush = () => { if (A.length > 2) { const all = A.concat(B.reverse()); ctx.moveTo(all[0][0], all[0][1]); for (const p of all) ctx.lineTo(p[0], p[1]); ctx.closePath(); } A = []; B = []; };
  for (let i = 0; i <= n; i++) { const v = i / n, y = 6 + v * top, an = v * 3 * Math.PI + m.u * 0.45, z = Math.sin(an); if ((z > 0) !== front) { flush(); continue; } const x = cx + Math.cos(an) * (58 - 14 * v), w = 9 * Math.sin(Math.PI * clamp(v, 0.04, 0.96)) * (1 - k) * (0.4 + 0.6 * Math.abs(z)); A.push([x, y - z * 8 + w]); B.push([x, y - z * 8 - w]); }
  flush(); ctx.fillStyle = col.c; ctx.fill(); };
KS.vert = { bg: e => frame(e, m => { const pl = m.pl; if (!pl) return; const now = m.f.mf, drop = pl.D0, top = now < drop ? (now >= 10 ? Math.min(240, m.my + 40) : 0) : (m.f.mcK || 240), k = lin(now, drop, drop + 8); if (now < drop) m.f.mcK = top;
    helix(m, 0, top, false, k);
    if (now < 10 && !(e.hit > 0)) { const q = eo((now - 1) / 6); if (now >= 2) { copy(-60 * q, 0, Pz('mlBrake'), BL); if (now >= 4) copy(-30 * q, 0, Pz('mlKickPass'), OR); } chips(0, now - 7, 59, 90, 4); }
    if (now >= 10 || (e.hit > 0 && now >= 7)) LADDER.forEach(([col, p, x, y, face], i) => { if (now < 10 + i * 3 && !(e.hit > 0)) return; const d = now - (drop + 1 + (2 - i) * 1.8); if (d <= 0) { step(x + face * 6, Math.max(6, y - 6), col, 0, face * -16, 0.8); copy(x, y, Pz(p), col, face); } else { step(x + face * 6, Math.max(6, y - 6), col, d / 9, face * -16, 0.8); shards(x, y, Pz(p), col, d / 9, face, -face); } });
    chips(0, now - 10, 61, 100, 7); }),
  fx: e => frame(e, m => { const pl = m.pl; if (!pl) return; const now = m.f.mf, drop = pl.D0, s2 = pl.s2; if (now >= 10 && now < drop) { helix(m, 0, m.f.mcK || 0, true, 0); if (now < 16) blade(16, 0, 26, Math.max(70, m.my + 60), 16, CY, lin(now, 13, 16)); if (e.hit > 0 && e.hit < 10) boom(Math.min(m.ox - 24, 62), 84, e.hit - 1, 70, soft(e)); return; }
    if (now < drop) return; const x = m.mx + 30, a = now - s2, k = lin(a, 3, 12), y = Math.max(8, m.my + 16);
    blade(x - 46, 300, x + 6, y, 44, OR, k); blade(x - 66, 268, x - 14, y + 14, 20, CY, k); blade(x - 18, 290, x + 22, y + 10, 14, BL, k);
    if (a >= 0) { chips(x + 6, a, 71, 60, 9); chips(x - 6, a, 73, 125, 9); for (const s of [-1, 1]) blade(x, 6, x + s * 92 * eo((a + 1) / 3), 5, 22, s > 0 ? OR : CY, lin(a, 1, 9)); if (e.hit > 0 && a < 10) boom(Math.min(x + 14, m.ox - 16), 42, a, 40, soft(e)); } }) };

/* ↓ + I Rising Heel: the same leg at five angles, sweeping up */
const leg = (hx, hy, a, L, col, k) => { if (k >= 1) return; const c = Math.cos(a * RAD), s = Math.sin(a * RAD), off = eo(k) * 20, P = (r, v) => [hx + c * (r + off) - s * v * (1 - k), hy + s * (r + off) + c * v * (1 - k)], path = (pts, f) => { ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = f; ctx.fill(); };
  const r0 = L * 0.2 + L * 0.7 * k; path([P(r0, 6), P(L * 0.55, 7), P(L - 10, 5), P(L - 10, -5), P(L * 0.55, -6), P(r0, -3)], col.c);
  path([P(L - 13, -6), P(L + 2, -7), P(L + 8, 4), P(L + 5, 14), P(L - 2, 16), P(L - 5, 7), P(L - 12, 6)], col.l); path([P(r0, 6), P(L * 0.55, 7), P(L - 12, 5), P(L * 0.55, 2)], col.l); };
const heelAt = e => { const f = e.f, J = e.J; if (f.mcK && f.mcK.m === e.mv && e.hit > 0) return f.mcK; const F = J.f1[1] > J.f2[1] ? J.f1 : J.f2, H = J.hip, a = Math.atan2(F[1] - H[1], F[0] - H[0]) / RAD, L = Math.hypot(F[0] - H[0], F[1] - H[1]); const q = { m: e.mv, x: f.x + H[0] * f.facing, y: H[1], a: clamp(a, 25, 110), L: Math.max(62, L) }; if (e.t >= e.S) f.mcK = q; return q; };
const HEEL = [BL, OR, CY, OR, BL];
const sweep = (hx, hy, a0, a1, r0, r1, col, k) => { if (k >= 1) return; const A = mix(a0, a1, ss(k)), n = 12; ctx.beginPath(); for (let i = 0; i <= n; i++) { const a = mix(A, a1 + 8, i / n) * RAD; ctx.lineTo(hx + Math.cos(a) * r1, hy + Math.sin(a) * r1); } for (let i = n; i >= 0; i--) { const v = i / n, a = mix(A, a1 + 8, v) * RAD, r = mix(r1 - 2, r0, Math.sin(Math.PI * v * 0.8)); ctx.lineTo(hx + Math.cos(a) * r, hy + Math.sin(a) * r); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
/* where the heel lands (opponent's chest, ahead of him) and the highest the fan may go: his face stays clear */
const landing = (e, q) => { const x = clamp(e.dist - 18, 70, 122), y = 88 * low(e), a = Math.atan2(y - q.y, x - (q.x - e.X) * e.d) / RAD; return { x, y, a: clamp(a, 4, 34) }; };
const offFace = (e, fn) => { const H = e.J.head; ctx.save(); ctx.beginPath(); ctx.rect(-900, -100, 1800, 900); ctx.moveTo(H[0] + 27, H[1]); ctx.arc(H[0], H[1], 27, 0, 7); ctx.clip('evenodd'); try { fn(); } finally { ctx.restore(); } };
KS.heel = { bg: e => { const u = e.t - e.S, q = heelAt(e), f = e.f; if (f.mcMv !== e.mv) frame(e, () => {}); const age = e.t - f.mcT0, T = landing(e, q); ctx.save(); ctx.translate((q.x - e.X) * e.d, 0);
    const lo = -64, hi = T.a, L = q.L * 1.12;
    if (u >= 0) { sweep(0, q.y, lo + 20, hi, L * 1.22, L * 1.46, '#1c95d8', lin(u, 3, 11)); sweep(0, q.y, lo + 40, hi, L * 1.44, L * 1.58, '#1fc4f2', lin(u, 2, 9)); }
    for (let i = 0; i < 5; i++) { if (age < 1 + i * 1.2 && u < 0) continue; const a = mix(lo, hi, i / 4); leg(0, q.y, a, L * (1.04 + i * 0.07), HEEL[i], lin(u, 2 + i * 1.1, 9 + i * 1.1)); }
    ctx.restore(); },
  fx: e => { const u = e.t - e.S, q = heelAt(e); if (u < 0) return; const T = landing(e, q), L = q.L * 1.12; offFace(e, () => { ctx.save(); ctx.translate((q.x - e.X) * e.d, 0);
      sweep(0, q.y, -40, T.a, L * 1.3, L * 1.48, '#bff2ff', lin(u, 2, 8)); ctx.restore();
      if (e.hit > 0) { boom(T.x, T.y, e.hit - 1, 25, soft(e)); frame(e, m => chips(m.mx - 10, e.hit - 1, 89, 100, 5)); } }); } };

const IDS = { mlFlicker: 'flick', mlCutting: 'cut', mlLowPass: 'low', mlStraight: 'line', mlWallDash: 'wall', mlSkyRun: 'sky', mlCharge: 'charge', mlVert: 'vert' };
SP.add('miles', (label, id) => IDS[id] || (label === 'Rising Heel' ? 'heel' : null), KS, { clear: ['mlAlpha'] });
})();
