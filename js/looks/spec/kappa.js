'use strict';
/* KAPPA's ground specials: BREAKING RIVER (owner's pick A). DRAWING ONLY: frames, path and hit area are the game's.
   Heavy river water, dark blue-green with a hard dark edge and thick curling foam lips. It is born where he touches something (claw, belly, shell, stamping foot) and only goes forward; every move has its own shape of it:
   rake crests (Claw Frenzy), a burst dam (Shell Gate), a bow wave (Belly Slide), a waterfall from both claws (Pounce), one squat breaker (Shell Bump), water thrown up by a wheel (Shell Spin Dash), a flat sweep (Shell Spin), a swell that stands up (Geyser), a rising breaker (Surfacing Rake).
   a = frames since the blow goes live (1 = the hit frame). */
(() => {
const { clamp, mix, eo, ei, ss, rnd, RAD } = LK, { lin, near, above, still, S, cat } = SP;
const pol = (p, a, L) => [p[0] + Math.cos(a * RAD) * L, p[1] + Math.sin(a * RAD) * L];
const P2 = pts => { const Q = new Path2D(); pts.forEach((p, i) => i ? Q.lineTo(p[0], p[1]) : Q.moveTo(p[0], p[1])); Q.closePath(); return Q; };
const SOFT = pts => { const Q = new Path2D(), n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pts[n - 1], pts[0]); Q.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); Q.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } Q.closePath(); return Q; };
const fill = (pts, col) => { ctx.fillStyle = col; ctx.fill(P2(pts)); };
const edge = (Qs, col, w) => { ctx.strokeStyle = col; ctx.lineWidth = w * 2; ctx.lineJoin = 'round'; for (const Q of Qs) ctx.stroke(Q); };
const rnd2 = n => rnd(n) * 2 - 1;
/* the strip between two offsets of a centre line (lo / hi = numbers or u => number, times the half width) */
const strip = (P, W, lo, hi, u0 = 0, u1 = 1) => { const n = P.length - 1, A = [], B = [], fl = typeof lo === 'function' ? lo : () => lo, fh = typeof hi === 'function' ? hi : () => hi; for (let i = 0; i <= n; i++) { const u = i / n; if (u < u0 - 1e-6 || u > u1 + 1e-6) continue; const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, w = W(u); A.push([P[i][0] + nx * w * fh(u), P[i][1] + ny * w * fh(u)]); B.push([P[i][0] + nx * w * fl(u), P[i][1] + ny * w * fl(u)]); } return A.concat(B.reverse()); };
/* a tongue that starts along angle a and hooks over by c degrees */
const hook = (x, y, a, L, c, w, n = 10) => { const P = [[x, y]]; for (let i = 1; i <= n; i++) { const q = (a + c * Math.pow(i / n, 1.7)) * RAD, s = L / n * (1.25 - 0.5 * i / n), l = P[i - 1]; P.push([l[0] + Math.cos(q) * s, l[1] + Math.sin(q) * s]); } return strip(P, u => w * (1 - Math.pow(u, 1.6)) + 0.35, -1, 1); };
/* white-hot, hard-edged, only while the blow lands */
const flash = (e, x, y, a, ang, sz) => { if (!(e.hit > 0) || a < 1 || a > 3) return; const k = sz * (a < 2 ? 1 : a < 3 ? 0.62 : 0.3), p = []; const R = [[0, 1.25], [52, 0.62], [98, 0.8], [150, 0.5], [205, 0.42], [262, 0.72], [312, 0.66]]; R.forEach(([d, r], i) => { const n = R[(i + 1) % R.length][0] + (i === R.length - 1 ? 360 : 0); p.push(pol([x, y], ang + d, 46 * r * k), pol([x, y], ang + (d + n) / 2, 9.5 * k)); }); return p; };
const star = (e, x, y, a, ang, sz, col) => { const p = flash(e, x, y, a, ang, sz); if (!p) return; const q = p.map(v => [x + (v[0] - x) * 1.22, y + (v[1] - y) * 1.22]); fill(q, col); fill(p, '#ffffff'); };
/* pieces with weight: fly, fall, stay on the floor for a moment, shrink away */
const fly = (a, n, seed, o, draw) => { if (a < 0 || a > (o.life || 15)) return; const L = o.life || 15; for (let i = 0; i < n; i++) { const r1 = rnd(seed + i * 1.7), r2 = rnd(seed + i * 2.9 + 5), r3 = rnd(seed + i * 4.3 + 11), an = (o.ang + ((i + 0.5 + (r1 - 0.5) * 0.7) / n - 0.5) * 2 * o.sp) * RAD, v = o.v * (0.55 + 0.7 * r2), g = o.g || 0.55, r0 = o.lead == null ? 13 + 12 * r3 : 0, sx = o.x + (o.w || 0) * (r3 - 0.5) + Math.cos(an) * r0, sy = o.y + (o.h || 0) * (r1 - 0.5) + Math.sin(an) * r0, vy = Math.sin(an) * v, vx = Math.cos(an) * v; let T = a + (o.lead == null ? 6 : o.lead), y = sy + vy * T - g * T * T / 2; const r = o.r * (0.6 + 0.75 * r3), fl = r * 0.55; let x = sx + vx * T, down = 0; if (y < fl) { const T0 = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * g * (sy - fl)))) / g; x = sx + vx * (T0 + (1 - Math.exp(-(T - T0) * 0.5)) * 1.2); y = fl; down = 1; T = T0; } const f = 1 - ss(lin(a, L * 0.62, L)); draw(x, y, r * (0.25 + 0.75 * f), (r1 * 360 + T * (r2 - 0.4) * 46), i, Math.atan2(down ? 0 : vy - g * T, vx) / RAD, down); } };

/* ================= poses (his weight goes into the blow; same acting for all three) ================= */
const REST = S(62, 8, 0, [22, 0], [-26, 0], [34, 78], [10, 74], { tw: 8 });
const COCK = S(50, -10, 6, [30, 0], [-36, 0], [-8, 156], [48, 92], { tw: -30, pt: 10 }), RUN = q => { const s = Math.sin(q), c = Math.cos(q); return S(52, 24, -14, [32 * s + 4, Math.max(0, 15 * c)], [-32 * s - 6, Math.max(0, -15 * c)], [2, 148], [52, 84], { tw: -18 }); };
const CUT = S(43, 30, -20, [52, 0], [-50, 0], [80, 46], [-30, 86], { tw: 34, pt: -26 }), CUTb = S(44, 32, -22, [52, 0], [-50, 0], [62, 32], [-34, 74], { tw: 36, pt: -26 }), CUT2 = S(51, 12, -4, [52, 0], [-46, 0], [-4, 52], [74, 104], { tw: -34, pt: 12 }), CUT3 = S(52, 10, -2, [52, 0], [-46, 0], [-8, 56], [70, 116], { tw: -34, pt: 12 });
const pClaw = e => { const a = e.t - e.S; if (a < 0 && !(e.hit > 0)) return e.vx > 5 ? LK.lerpP(COCK, RUN(e.fr * 0.62), 0.75) : LK.keys([[0, REST], [6, COCK]], e.t - 2); return LK.keys([[0, LK.lerpP(COCK, CUT, 0.45)], [1, CUT], [2, CUT], [4, CUTb], [6, CUT2], [10, CUT3], [16, CUT3], [30, REST]], e.hit > 0 ? Math.max(a, 1) : a); };
const LIE = (hu, r) => S(hu, 82, -54, [-66, hu - 6], [-72, hu + 6], [r, Math.max(6, hu - 10)], [r - 8, Math.max(5, hu - 14)], { hu: 1, tw: 6 }), G = p => ({ ...p, hu: hipFor(p) });
const DIVE = G(S(40, 46, -26, [24, 0], [-44, 0], [30, 30], [-34, 60], { tw: 14 })), L1 = LIE(30, 82), L2 = LIE(17, 82), L3 = LIE(26, 74), OFF = G(S(48, 42, -20, [26, 0], [-34, 0], [44, 58], [10, 60])), RS = G(REST);
const pSlide = e => { const a = e.t - e.S; if (a >= 1 || e.hit > 0) return LK.keys([[0, L1], [2, L2], [18, L2], [21, L3], [26, OFF], [35, RS]], a); return LK.keys([[-2, RS], [3, DIVE], [6, DIVE], [9, L1], [14, L1]], e.t); };
const SHIKO = S(58, -16, 10, [46, 62], [-14, 0], [48, 118], [-44, 112], { tw: -10, pt: 16 }), STOMP = S(34, 20, -12, [44, 0], [-42, 0], [56, 36], [20, 30], { tw: 12 }), HEAVE = S(44, -6, 8, [44, 0], [-42, 0], [62, 122], [34, 128], { tw: 4 });
const pGey = e => { const a = e.t - e.S; return LK.keys([[-18, REST], [-11, SHIKO], [-8, SHIKO], [-6, STOMP], [0, STOMP], [1, HEAVE], [13, HEAVE], [28, REST]], a); };

/* his own nails, over everything: the eye goes to the claw */
const gone = e => e.f.state !== 'attack' || e.f.move !== e.mv; // (the picture a cut-off move leaves behind: his hands are elsewhere by then)
/* against somebody crouching the tall shapes are drawn lower, under their face (remembered from just before contact) */
const lower = (e, fn) => { const f = e.f, o = other(f); if (f.kwLm !== e.mv) { f.kwLm = e.mv; f.kwLo = false; } if (!(e.hit > 0) && !gone(e)) f.kwLo = !!o && (o.state === 'crouch' || !!(o.inp && o.inp.down && (o.state === 'guard' || o.state === 'blockstun'))) && !(o.y > 0); if (!f.kwLo) return fn(); ctx.save(); ctx.scale(1, 0.68); try { fn(); } finally { ctx.restore(); } };
const nails = (e, j, k = 1) => { if (gone(e)) return; const h = e.J['h' + j], d = handDir(e, j), L = [[-36, 15], [-4, 19], [28, 15]].map(([q, l]) => { const b = pol(h, d + q, 4), t = pol(b, d + q * 0.7 - 10, l * k), n = d + q + 90; return [pol(b, n, 3.1), pol(pol(b, d + q, l * 0.5), n - 20, 2.6), t, pol(b, n + 180, 3.1)]; }); edge(L.map(P2), '#1c2a1c', 1.4); L.forEach(q => { fill(q, '#fff8de'); fill([q[2], q[3], [(q[0][0] + q[3][0]) / 2, (q[0][1] + q[3][1]) / 2]], '#c9b98a'); }); };
/* where things happen: the rake's arcs, the prow, the line from the stamping foot to the spot */
const tipC = e => near(e, -4, 78, 112), tipS = e => near(e, 4, 96, 126), gAt = e => e.f.kpGx != null ? (e.f.kpGx - e.X) * e.d : null, FOOT = 50;
const arcAt = (cx, cy, rx, ry, a0, a1, n = 22) => LK.arc(cx, cy, rx, ry, a0, a1, n);
/* three furrows of one rake: [radius, half width, from, to]; up = the second, rising claw */
const rake = (xt, up) => { const cx = xt - 66, cy = up ? 74 : 76; return (up ? [[64, 12, -58, 38], [40, 5, -50, 26]] : [[66, 15, 58, -30], [38, 5.5, 46, -34]]).map(([r, w, a0, a1]) => ({ P: arcAt(cx, cy, r, r * 0.86, a0, a1), w, r, cx, cy, a0, a1 })); };
const cutP = (P, k0, k1) => { const n = P.length - 1, r = []; for (let i = 0; i <= 18; i++) { const u = mix(k0, k1, i / 18) * n, j = Math.min(n - 1, Math.floor(u)), f = u - j; r.push([mix(P[j][0], P[j + 1][0], f), mix(P[j][1], P[j + 1][1], f)]); } return r; };
const handDir = (e, k) => { const h = e.J['h' + k], q = e.J['e' + k]; return Math.atan2(h[1] - q[1], h[0] - q[0]) / RAD; };
const KS = {};

/* ================= A: heavy river water ================= */
const DARK = '#04242f', DEEP = '#0a4c63', BASE = '#0f7189', MID = '#1fa3ae', LIT = '#74e2d5', FOAM = '#f4fffb', SHADE = '#a9dfdd';
const blade = u => Math.pow(Math.sin(Math.PI * Math.pow(clamp(u, 0, 1), 0.72) * 0.94 + 0.02), 0.8);
const lip = (x, y, a, l, c, t) => ({ Q: SOFT(hook(x, y, a, l, c, t, 14)), C: hook(x, y, a - c * 0.02, l * 0.66, c * 0.82, t * 0.42) });
const lips = L => { edge(L.map(q => q.Q), DARK, 2); L.forEach(q => { ctx.fillStyle = FOAM; ctx.fill(q.Q); fill(q.C, SHADE); }); };
/* one body of water: P tail -> head, side = the edge that foams (+1 left of the way it runs), H = where lips curl over [u, length, width, bend] */
const wave = (P, w, side, H, o = {}) => { const W = u => w * (o.prof || blade)(u), n = P.length - 1, body = P2(strip(P, W, -1, 1)), L = H.map(([u, l, t, bend = 0]) => { const i = clamp(Math.round(u * n), 1, n - 1), a = P[i - 1], b = P[i + 1], q = Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD, h = W(u) * 0.66 * side; return lip(P[i][0] - Math.sin(q * RAD) * h, P[i][1] + Math.cos(q * RAD) * h, q + side * (58 + bend), l * 1.12, -side * 178, t); });
  edge([body], DARK, 2); lips(L); ctx.fillStyle = BASE; ctx.fill(body);
  fill(strip(P, W, -side, -side * 0.5), DEEP); fill(strip(P, W, side * 0.02, side * 0.34, 0.1, 0.94), MID); fill(strip(P, W, side * -0.32, side * -0.18, 0.16, 0.86), MID);
  fill(strip(P, W, u => side * (0.54 + 0.15 * Math.sin(u * 27 + (o.seed || 0))), side, 0.03, 1), FOAM); fill(strip(P, W, side * 0.38, side * 0.46, 0.2, 0.9), LIT); };
/* drops of the same water: a round head, a tail, a lit side */
const drop = (x, y, r, dir, down) => { if (r < 0.9) return; if (down) { fill([[x - r * 1.5, 0], [x - r * 0.5, r * 0.7], [x + r * 0.7, r * 0.6], [x + r * 1.7, 0]], LIT); return; } const c = Math.cos(dir * RAD), s = Math.sin(dir * RAD), q = (u, v) => [x + (c * u - s * v) * r, y + (s * u + c * v) * r], g = v => SOFT([q(1.15, 0), q(1.1, 0.9 * v), q(0, 1.15 * v), q(-1.5, 0.35 * v), q(-2.6, 0), q(-1.5, -0.35 * v), q(0, -1.15 * v), q(1.1, -0.9 * v)]), Q = g(1); edge([Q], DARK, 1.3); ctx.fillStyle = MID; ctx.fill(Q); ctx.save(); ctx.translate(c * r * 0.15 - s * r * 0.24, s * r * 0.15 + c * r * 0.24); ctx.fillStyle = FOAM; ctx.fill(g(0.5)); ctx.restore(); };
const spray = (x, y, a, n, seed, ang, sp, v, r, o = {}) => fly(a, n, seed, { x, y, ang, sp, v, r, life: 14, ...o }, (X, Y, R, rot, i, dir, down) => drop(X, Y, R, dir, down));
/* water gathers in the claw: three lips on the hand */
const wet = (e, j, k, back = 0) => { if (k <= 0.05 || gone(e)) return; const h = e.J['h' + j], d = handDir(e, j) + back; lips([[-44, 19], [40, 19], [-2, 26]].map(([q, l]) => { const b = pol(h, d + q, 4); return lip(b[0], b[1], d + q, l * k + 3, -190, 5.4 * k + 1); })); };
const slash = (R, up, k, f) => { const s = up ? -1 : 1, th = Math.pow(1 - f, 0.7); for (let i = 1; i >= 0; i--) { const q = R[i], k0 = f * 0.72 + (i ? 0.06 : 0), k1 = Math.max(k0 + 0.06, k - i * 0.03); wave(cutP(q.P, k0, k1), q.w * th * (0.5 + 0.5 * k), s, i ? [] : [[0.3, 19 * th, 5.4 * th], [0.52, 26 * th, 7 * th], [0.76, 34 * th, 8.6 * th]], { seed: i * 2 }); } };
KS.claws = { pose: pClaw, fx(e) { const a = e.t - e.S; if (a < 0) { const k = ss(lin(e.t, 4, 10)); wet(e, 1, k, -20); nails(e, 1, 0.8); return; } if (a > 19) return; const xt = tipC(e);
  still(e, e.S + 1, xt, () => lower(e, () => { if (a < 6) slash(rake(a < 1 ? xt - 30 : xt, 0), 0, a < 1 ? 0.5 : 1, a < 3 ? 0 : (a - 2) / 4); if (a >= 5 && a < 13) slash(rake(xt, 1), 1, a < 6 ? 0.5 : 1, a < 8 ? 0 : (a - 7) / 6); star(e, xt + 2, 62, a, -30, 0.8, LIT); spray(xt - 6, 46, a - 1, 7, 3, -4, 58, 6, 4.6); spray(xt - 2, 74, a - 6, 7, 21, -4, 40, 6.2, 4.2, { life: 12 }); })); if (a < 5) nails(e, 1); else if (a < 14) nails(e, 2); } };
/* he throws himself down: the river breaks in front of his claws */
KS.slide = { pose: pSlide, fx(e) { const a = e.t - e.S; if (e.t < 3 || a > 20) return; if (a < 0) { const k = ss(lin(e.t, 3, 9)); if (e.t > 6) { const x = e.J.h1[0]; above(() => wave(cat([[x - 40, 1], [x - 14, 3], [x + 4, 10], [x + 13, 22]], 6), 9 * k, 1, [[0.62, 14 * k, 4.4 * k], [0.88, 20 * k, 5.6 * k, -20]])); } else wet(e, 1, k * 0.8); nails(e, 1, 0.8); return; }
  const xt = tipS(e), k = a < 1 ? 0.62 : 1, f = clamp((a - 6) / 10, 0, 1), g = k * (1 - 0.6 * f), x0 = Math.max(30, xt - 84); above(() => {
  const pr = u => Math.pow(clamp(u, 0, 1), 0.5) * (u > 0.62 ? 1 - 0.62 * (u - 0.62) / 0.38 : 1), th = 1 - 0.55 * f;
  if (a >= 1) wave(cat([[x0 + 22, 1], [xt - 50, 5], [xt - 37, 22 * g], [xt - 28, 46 * g], [xt - 14, 57 * g]], 7), 11 * th, 1, [[0.66, 19 * th, 5.4 * th], [0.93, 27 * th, 7 * th, -44]], { prof: pr, seed: 4 });
  wave(cat([[x0, 0], [xt - 46, 4], [xt - 25, 14 * g], [xt - 13, 32 * g], [xt - 1, 40 * g]], 7), 15 * k * th, 1, [[0.52, 15 * k * th, 4.8 * k * th], [0.72, 23 * k * th, 6.4 * k * th], [0.95, 31 * k * th, 8 * k * th, -46]], { prof: pr }); });
  star(e, xt + 4, 22, a, 14, 0.7, LIT); still(e, e.S + 1, xt, () => { spray(xt - 4, 26, a - 1, 8, 7, 44, 54, 5.6, 4.8, { life: 15 }); }); } };
/* the stamp sends one swell along the floor; it stands up under them and opens */
const trunk = (x, h, w, th, sw) => { const W = v => w * th * (2.05 - 2.6 * v + 1.75 * v * v), N = 12, E = (m, v0 = 0, v1 = 1) => { const r = []; for (let i = 0; i <= N; i++) { const v = mix(v0, v1, i / N); r.push([x + W(v) * (typeof m === 'function' ? m(v) : m) + Math.sin(v * 3.4 + sw) * 4 * v, v * h]); } return r; }, band = (m0, m1, col, v0, v1) => fill(E(m0, v0, v1).concat(E(m1, v0, v1).reverse()), col), body = P2(E(-1).concat(E(1).reverse()));
  edge([body], DARK, 2); const top = [x + Math.sin(3.4 + sw) * 4, h], r = W(1);
  lips([[-0.4, 112, 54, 1, 11.5], [0.4, 68, 54, -1, 11.5], [-0.75, 150, 34, 1, 8.4], [0.75, 30, 34, -1, 8.4]].map(([m, q, l, c, t]) => lip(top[0] + r * m, h - 6, q, l * th, c * 190, t * th))); ctx.fillStyle = BASE; ctx.fill(body); band(0.42, 1, DEEP, 0, 1); band(-0.3, -0.02, MID, 0, 1); band(0.14, 0.28, MID, 0, 0.94); band(-1, v => -0.6 + 0.13 * Math.sin(v * 22), FOAM, 0, 1); band(v => 0.86 - 0.05 * Math.sin(v * 26), 1, SHADE, 0, 1); band(-0.5, -0.4, LIT, 0.06, 0.94);
  lips([[-0.1, 100, 30, 1, 8.4], [0.36, 76, 22, -1, 6.6]].map(([m, q, l, c, t]) => lip(top[0] + r * m, h - 7, q, l * th, c * 200, t * th))); };
KS.geyser = { pose: pGey, fx(e) { const a = e.t - e.S, x = gAt(e); if (x == null || a > 18) return; if (a < -5) return; if (a < 1) { const k = eo(lin(a, -6, 0)), X = mix(FOOT + 16, x - 4, k), g = 0.6 + 0.4 * k; above(() => wave(cat([[Math.max(FOOT - 4, X - 62), 0], [X - 32, 3], [X - 12, 12 * g], [X + 2, 28 * g]], 7), 12 * g, 1, [[0.5, 13 * g, 4.2 * g], [0.68, 18 * g, 5.2 * g], [0.92, 25 * g, 6.6 * g, -30]], { prof: u => Math.pow(u, 0.6) * (u > 0.7 ? 1 - 0.6 * (u - 0.7) / 0.3 : 1) })); spray(FOOT, 4, a + 5, 7, 31, 70, 60, 4.4, 3.2, { life: 9, lead: 1 }); return; }
  still(e, e.S + 1, x, () => { const f = clamp((a - 2) / 8, 0, 1), h = (a < 2 ? 84 : 88) * (1 - 0.72 * Math.pow(f, 1.4)), th = 1 - 0.8 * f; if (f < 1) above(() => {
    lips([[-20, 128, 34, 1, 9], [20, 52, 34, -1, 9], [-34, 150, 22, 1, 6.6], [34, 30, 22, -1, 6.6]].map(([dx, q, l, c, t]) => lip(x + dx, 0, q, l * th, c * 185, t * th))); trunk(x, h, 15, th, a * 0.3); });
    star(e, x, 38, a, 90, 0.8, LIT); for (const m of [0, 1]) spray(x + (m ? -12 : 12), 72, a - 1, 5, 11 + m * 9, m ? 148 : 32, 34, 5.6, 4.6, { life: 15 }); }); } };

/* a bank of water that is thick in the middle and still heavy at its curling end */
const bank = u => Math.pow(clamp(u, 0, 1), 0.55) * (u > 0.66 ? 1 - 0.6 * (u - 0.66) / 0.34 : 1);
/* water that piles up in front of something on the floor: from x0 to x1, h high */
const roll = (x0, x1, h, w, k = 1, seed = 0) => { if (k <= 0.05 || w < 1) return; wave(cat([[x0, 0], [mix(x0, x1, 0.55), 3], [mix(x0, x1, 0.84), h * 0.4 * k], [x1, h * k]], 7), w * k, 1, [[0.5, w * 1.05 * k, w * 0.34 * k], [0.7, w * 1.5 * k, w * 0.43 * k], [0.93, w * 2.05 * k, w * 0.54 * k, -36]], { prof: bank, seed }); };
const over = (e, from, len) => clamp((e.t - e.S - from) / len, 0, 1);

/* SHELL GATE: he slams his back in (the poses are the game's); what stood between shell and belly bursts out like a broken dam, one sheet up, one along the floor */
KS.gate = { fx(e) { const a = e.hit > 0 ? Math.max(1, e.t - e.S) : e.t - e.S; if (a < 0 || a > 18) return; const x = near(e, 10, 46, 94), f = over(e, 5, 12), th = Math.pow(1 - f, 0.8), k = a < 1 ? 0.55 : 1; still(e, e.S + (e.hit > 0 ? 0 : 1), x, () => above(() => {
    wave(cat([[x - 20, 34], [x - 9, 56], [x + 1, 80 * mix(0.8, 1, k)], [x + 20, 98 * mix(0.75, 1, k) - f * 24]], 7), 16 * k * th, -1, [[0.36, 15 * k * th, 5 * k * th], [0.62, 23 * k * th, 6.6 * k * th], [0.93, 33 * k * th, 8.6 * k * th, -34]], { prof: bank });
    wave(cat([[x - 20, 52], [x - 10, 26], [x + 8, 10], [x + 30 * k + f * 14, 12]], 7), 13 * k * th, 1, [[0.42, 15 * k * th, 5 * k * th], [0.68, 21 * k * th, 6 * k * th], [0.94, 28 * k * th, 7.4 * k * th, -30]], { prof: bank, seed: 5 });
    star(e, x + 4, 60, a, 0, 1, LIT); spray(x + 2, 66, a - 1, 8, 41, 20, 62, 6.4, 5, { life: 15 }); })); } };

/* POUNCE: he squats, springs with both claws up and drags a waterfall down with them; it breaks on the floor in front of him */
const SQ = S(38, 30, -14, [28, 0], [-34, 0], [-18, 44], [-34, 52], { tw: -14 }), SPRING = S(68, 6, -4, [14, 0], [-26, 0], [32, 160], [10, 164], { tw: 6 }), FLY = S(60, 30, -14, [20, 30], [-34, 16], [30, 160], [8, 162], { hu: 1, tw: 10 }), SLAM = S(42, 34, -18, [46, 0], [-46, 0], [72, 62], [56, 46], { tw: 16 }), SLAM2 = S(39, 36, -20, [46, 0], [-46, 0], [68, 40], [54, 28], { tw: 16 });
const flight = e => { const f = e.f; if (f.kwMv !== e.mv) { f.kwMv = e.mv; f.kwY = f.kwU = 0; f.kwF = -1; } if (f.kwF !== e.fr) { f.kwF = e.fr; if (e.y > 0) { const q = Math.sqrt(Math.max(0, 1 - e.y / 121)); f.kwU = e.y >= f.kwY ? (1 - q) / 2 : (1 + q) / 2; } else if (f.kwU) f.kwU = 1; f.kwY = e.y; } return f.kwU; }; // (0 take-off .. 1 landed; drawing fields only)
KS.pounce = { pose(e) { const a = e.t - e.S, u = flight(e); if (e.hit > 0 || a >= 1 || u >= 1) return LK.keys([[0, SLAM], [2, SLAM], [6, SLAM2], [13, SLAM2], [28, REST]], e.hit > 0 ? Math.max(a, 1) : a); if (e.y > 0) return LK.lerpP(FLY, { ...SLAM, hu: 60 }, ss(lin(u, 0.6, 1)) * 0.75); return LK.keys([[0, REST], [6, SQ], [12, SQ], [16, SPRING]], e.t); },
  fx(e) { const a = e.t - e.S, u = flight(e), land = e.hit > 0 || a >= 1 || u >= 1; if (!land) { lower(e, () => {}); const k = ss(lin(e.t, 5, 14)); if (e.t > 4) for (const j of [2, 1]) { wet(e, j, k * (j > 1 ? 0.8 : 1.15), -16); nails(e, j, 0.8); } return; } if (a > 21) return;
    const x = near(e, 2, 60, 104), f = over(e, 4, 11), th = Math.pow(1 - f, 0.75), s = eo(lin(a, 0, 4)), g = eo(lin(a, 1, 7)), z = over(e, 9, 11); still(e, e.S + 1, x, () => lower(e, () => above(() => {
      if (f < 1) for (const [dx, w, q, sd, b] of [[-24, 8, 0.5, 3, 16], [0, 17, 1, 0, 40]]) wave(cutP(cat([[x + dx - b, 90 * q], [x + dx - b * 0.55, 108 * q], [x + dx - 1, 92 * q], [x + dx + 10, 52 * q], [x + dx + 6, 3]], 7), f * 0.8, 1), w * th, 1, dx ? [] : [[0.3, 19 * th, 5.6 * th], [0.5, 25 * th, 7 * th], [0.7, 28 * th, 7.6 * th]], { seed: sd });
      if (z < 1) { const t2 = 1 - z; roll(x - 34, x + 16 + 24 * g, 26 + 12 * g, 14 * t2, s, 2); }
      star(e, x + 6, 62, a, -70, 0.95, LIT); spray(x + 6, 12, a - 1, 9, 51, 66, 66, 6.2, 5, { life: 16, w: 30 }); }))); if (a < 14) { nails(e, 2, 0.9); nails(e, 1); } } };
/* the leap's old tilt would lift his front foot off the floor (picture only, put back at once) */
{ const b = drawFighter; drawFighter = function (f) { const m = f.key === 'kappa' && f.state === 'attack' && f.move && f.move.label === 'Pounce' && !f.move.air ? f.move : null; if (!m || !m.kRot) return b.apply(this, arguments); const k = m.kRot; m.kRot = null; try { return b.apply(this, arguments); } finally { m.kRot = k; } }; }

/* SHELL PARRY: a wrestler's stance, forearms closed; a small lip where the front foot stamps. SHELL BUMP: shoulder and shell go in and push one squat breaker ahead */
const HOLD = S(46, 16, -8, [38, 0], [-38, 0], [46, 84], [38, 62], { tw: 12 }), LOAD = S(42, 6, -2, [30, 0], [-42, 0], [16, 66], [4, 54], { tw: -26 }), BUMP = S(44, 48, -36, [54, 0], [-50, 0], [40, 62], [20, 44], { tw: 34, pt: -20 });
const stamp = (e, t0, x) => { const q = e.t - t0; if (q < 0 || q > 12) return; const k = eo(lin(q, -1, 3)) * (1 - lin(q, 5, 12)); above(() => roll(x - 12, x + 16 + q, 15, 8, k, 1)); spray(x + 6, 3, q, 5, 71, 60, 46, 3.6, 3, { life: 10, lead: 1 }); };
KS.parry = { pose: e => LK.keys([[0, REST], [5, HOLD], [22, HOLD], [31, REST]], e.t), fx(e) { stamp(e, 4, 44); } };
KS.bump = { pose(e) { const a = e.t - e.S; return LK.keys([[-6, HOLD], [-2, LOAD], [0, LOAD], [1, BUMP], [9, BUMP], [21, REST]], e.hit > 0 ? Math.max(a, 1) : a); },
  fx(e) { const a = e.t - e.S; if (a < 0 || a > 18) return; const x = near(e, 6, 52, 124), f = over(e, 4, 12), th = Math.pow(1 - f, 0.75), k = a < 1 ? 0.6 : 1; still(e, e.S + 1, x, () => lower(e, () => above(() => {
      wave(cat([[x - 50, 0], [x - 30, 10], [x - 16, 44 * k], [x - 6, 82 * k - f * 26], [x + 14, 98 * k - f * 40]], 7), 21 * k * th, -1, [[0.42, 19 * k * th, 6 * k * th], [0.62, 27 * k * th, 8 * k * th], [0.8, 32 * k * th, 9 * k * th], [0.96, 36 * k * th, 9.4 * k * th, -40]], { prof: bank });
      star(e, x + 4, 70, a, 12, 0.95, LIT); spray(x + 2, 60, a - 1, 9, 61, 26, 56, 6.4, 5, { life: 15 }); }))); } };

/* SHELL SPIN DASH: he is inside the shell, rolling like a wheel; the wheel throws the river up in front of it */
const SH = { edge: '#12351d', rim: '#9aa148', rim2: '#69722f', dome: '#256236', plate: '#38853f', hi: '#62b45a', wet: '#d8fbe0' }, hexa = (c, r, a) => [0, 1, 2, 3, 4, 5].map(i => pol(c, i * 60 + a, r));
const disc = (x, y, r, a) => { ctx.save(); ctx.translate(x, y); SP.dot(0, 0, r + 1.8, SH.edge); SP.dot(0, 0, r, SH.rim); for (let i = 0; i < 12; i++) LK.line([pol([0, 0], a + i * 30, r * 0.82), pol([0, 0], a + i * 30, r)], 2, SH.rim2); SP.dot(0, 0, r * 0.82, SH.dome); const A = [hexa([0, 0], r * 0.34, a)], B = [hexa([-1, 1.4], r * 0.2, a)]; for (let i = 0; i < 6; i++) { const q = pol([0, 0], a + i * 60 + 30, r * 0.58); A.push(hexa(q, r * 0.21, a)); B.push(hexa([q[0] - 1, q[1] + 1], r * 0.11, a)); } A.forEach(p => fill(p, SH.plate)); B.forEach(p => fill(p, SH.hi)); LK.stroke(LK.arc(0, 0, r * 0.9, r * 0.9, 95, 170, 10), u => Math.sin(u * 3.14) * r * 0.07, [[1, SH.wet]]); ctx.restore(); };
KS.wheel = { fx(e) { if (e.mv.kFeint) return; const a = e.t - e.S, r = 34, y = r + 4; if (e.f.kpHide) disc(0, y, r, -e.t * 27); if (e.t < 4 || a > 18) return;
    if (a < 0) { const k = eo(lin(e.t, 4, 10)) * (0.86 + 0.14 * Math.sin(e.fr * 0.9)); above(() => roll(6, 46, 30, 11, k, 3)); spray(40, 8, e.fr % 8, 4, 80 + Math.floor(e.fr / 8) * 3, 40, 26, 4, 3, { life: 8, lead: 1 }); return; }
    const x = near(e, 0, 56, 120), f = over(e, 5, 12), th = Math.pow(1 - f, 0.75), k = a < 1 ? 0.6 : 1; still(e, e.S + 1, x, () => above(() => {
      wave(cutP(cat([[8, 1], [mix(8, x, 0.42), 4], [x - 34, 3], [x - 12, 13], [x - 1, 38], [x + 3, 60 * k]], 8), f * 0.6, 1), 15 * k * th, -1, [[0.5, 15 * k * th, 5 * k * th, -40], [0.68, 24 * k * th, 7 * k * th], [0.82, 30 * k * th, 8.2 * k * th], [0.96, 34 * k * th, 8.8 * k * th, -34]], { prof: u => (0.3 + 0.7 * ss(lin(u, 0.1, 0.62))) * (u > 0.8 ? 1 - 0.55 * (u - 0.8) / 0.2 : 1) * Math.min(1, u * 14) });
      star(e, x + 2, 26, a, 20, 0.85, LIT); spray(x, 20, a - 1, 9, 81, 48, 52, 6.2, 5, { life: 15 }); })); } };

/* SHELL GUARD: his back is turned to them, he sits down hard and the shell takes it: a lip of water at its foot, on their side. SHELL SPIN: he whirls round and a flat sheet sweeps the front */
const CURL = S(38, 34, -16, [28, 0], [-28, 0], [34, 40], [24, 34]), WHIP = S(44, 14, -4, [40, 0], [-38, 0], [70, 70], [-34, 84], { tw: 26 }), WHIP2 = S(46, 10, -2, [40, 0], [-36, 0], [40, 52], [48, 82], { tw: -18 });
const spinA = e => { const f = e.f; if (f.kwSm !== e.mv) { f.kwSm = e.mv; f.kwS = null; } if (e.hit > 0 && f.kwS == null) f.kwS = Math.min(e.t - 1, e.S); return e.t - (f.kwS == null ? e.S : f.kwS); }; // (this one lands before its clock says so)
KS.guard = { pose: e => LK.keys([[0, REST], [4, CURL], [36, CURL], [48, REST]], e.t), fx(e) { const s = e.dist < 0 ? -1 : 1; ctx.save(); ctx.scale(s, 1); try { stamp(e, 3, 34); } finally { ctx.restore(); } } };
KS.spin = { pose(e) { const a = spinA(e); return LK.keys([[-8, CURL], [-1, CURL], [1, WHIP], [6, WHIP2], [14, WHIP2], [26, REST]], e.hit > 0 ? Math.max(a, 1) : a); },
  fx(e) { const a = spinA(e); if (a < 0 || a > 18) return; const x = near(e, 0, 60, 104), f = clamp((a - 5) / 11, 0, 1), th = Math.pow(1 - f, 0.75), k = a < 1 ? 0.55 : 1; still(e, e.t - a + 1, x, () => above(() => {
      wave(cutP(LK.arc(4, 44, x - 4, 25, -84, 34, 26), f * 0.75, k), 14 * k * th, -1, [[0.4, 16 * k * th, 5.2 * k * th], [0.62, 23 * k * th, 6.6 * k * th], [0.82, 27 * k * th, 7.6 * k * th]], { seed: 6 });
      star(e, x + 2, 48, a, 6, 0.9, LIT); spray(x, 44, a - 1, 8, 91, 10, 60, 6.2, 4.8, { life: 14 }); })); } };

/* SURFACING RAKE: his claw goes down to the floor and comes up with the river on it: a tall breaker that curls over at the top */
const LOWP = S(48, 22, -10, [30, 0], [-34, 0], [40, 24], [-14, 40], { tw: 16 }), COIL = S(40, 28, -12, [34, 0], [-38, 0], [40, 14], [-32, 48], { tw: 22 }), RISEP = S(48, 14, -4, [56, 0], [-46, 0], [78, 112], [-34, 66], { tw: 30 }), RISE2 = S(50, 10, 0, [56, 0], [-46, 0], [70, 132], [-32, 68], { tw: 28 });
KS.surface = { pose(e) { const a = e.t - e.S; return LK.keys([[-15, REST], [-9, LOWP], [-1, COIL], [0, COIL], [1, RISEP], [5, RISE2], [12, RISE2], [27, REST]], e.hit > 0 ? Math.max(a, 1) : a); },
  fx(e) { const a = e.t - e.S; if (a > 20) return; if (a < 0) { const k = ss(lin(a, -9, -2)), h = e.J.h1; above(() => roll(h[0] - 12, h[0] + 24, 18, 9, k, 4)); nails(e, 1, 0.8); return; }
    const x = near(e, 4, 58, 108), f = over(e, 5, 12), th = Math.pow(1 - f, 0.75), k = a < 1 ? 0.55 : 1; still(e, e.S + 1, x, () => lower(e, () => above(() => {
      wave(cat([[x - 54, 0], [x - 30, 3], [x - 14, 20 * k], [x - 7, 46 * k]], 7), 9 * k * th, -1, [[0.9, 20 * k * th, 5.6 * k * th, -30]], { prof: bank, seed: 7 });
      wave(cat([[x - 46, 0], [x - 18, 6], [x + 1, 34 * k], [x + 6, 70 * k], [x - 1, 104 * k - f * 20]], 7), 18 * k * th, -1, [[0.4, 18 * k * th, 5.6 * k * th], [0.58, 25 * k * th, 7.2 * k * th], [0.76, 31 * k * th, 8.6 * k * th], [0.95, 37 * k * th, 9.4 * k * th, -24]], { prof: bank });
      star(e, x + 4, 56, a, 74, 0.95, LIT); spray(x, 76, a - 1, 9, 101, 64, 44, 6.6, 5, { life: 16 }); }))); if (a < 12) nails(e, 1); } };

const W = { 'Claw Frenzy': 'claws', 'Shell Gate': 'gate', 'Belly Slide': 'slide', 'Pounce': 'pounce', 'Shell Parry': 'parry', 'Shell Bump': 'bump', 'Shell Spin Dash': 'wheel', 'Shell Guard': 'guard', 'Shell Spin': 'spin', 'Geyser': 'geyser', 'Surfacing Rake': 'surface' };
/* these start-ups have their own poses (the general start-up shapes, js/tells.js, would put him on all fours) */
if (typeof rdName === 'function') { const b = rdName, OWN = { 'Claw Frenzy': 1, 'Belly Slide': 1, 'Pounce': 1, 'Geyser': 1, 'Surfacing Rake': 1 }; rdName = function (f, mv) { return f.key === 'kappa' && mv && OWN[mv.label] && !mv.air ? null : b.apply(this, arguments); }; }
SP.add('kappa', l => W[l] || null, KS);
})();
