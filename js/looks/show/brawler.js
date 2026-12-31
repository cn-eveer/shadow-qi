'use strict';
/* TETSU IN THE AIR AND IN HIS SUPERS: karate at its purest (1.8.8). DRAWING ONLY; frames, hits and his qi stay as they are.
   The same skeleton as on the ground (js/looks/spec/brawler.js: poses marked ma have turning shoulders and hips, tw / pt, and hips that travel, hx), so the few helpers of that file are repeated here for the performance kit (js/looks/spec/show.js).
   V(hip, lean, head, foot1, foot2, hand1, hand2, x) stands on the floor (gr 1: the feet are on the real floor even while the game holds him 30 px up), A(...) hangs in the air. x = { hx, tw, pt, hy, o1, o2, k1, ext: joint whose limb is stretched dead straight, el: [upper, lower] angles of a bent striking arm }
   Lv2  closes in: elbow, then a kihon line of punches, each hip answering the other, ends on the toes.      Lv3  stays rooted and gets wider and lower with every cannon, one long breath, both palms.
   Lv2 air  one flying kick from the sky, then open-hand cuts and a double hammer into the horse.            Lv3 air  down into a low lunge on the floor, every fist sends one star (the blow is the moment the star leaves his hand). */
(() => { const { clamp, mix, ss, RAD } = LK, Z = 1.08, DOWN = 4.32, n180 = a => ((a % 360) + 540) % 360 - 180;
const LIMB = [['a1u', 'a1l', 1], ['a2u', 'a2l', 1], ['l1u', 'l1l', -1], ['l2u', 'l2l', -1]], OTHER = ['t', 'c', 'hd', 'tw', 'pt', 'hy', 'hu', 'hx', 'x1', 'y1', 'x2', 'y2', 'o1', 'o2', 'k1', 'k2', 'za1', 'za2', 'zl1', 'zl2', 'gr'];
const arm0 = a => { while (a < -150) a += 360; while (a >= 210) a -= 360; return a; };
const leg0 = a => { a = n180(a); return a < -130 ? a + 360 : a; };
const bend = (p, L) => { let b = n180((p[L[1]] || 0) - (p[L[0]] || 0)); if (L[2] > 0 && b < -40) b += 360; if (L[2] < 0 && b > 100) b -= 360; return b; };
const place = (q, n, X, Y, k, sg) => { if (k <= 0) return; const J = solve(q), arm = n[0] === 'h', i = n[1], L = LIMB[(arm ? 0 : 2) + (i === '2' ? 1 : 0)], o = J[(arm ? 's' : 'p') + i], zz = Math.cos((q[(arm ? 'za' : 'zl') + i] || 0) * RAD), a = (arm ? SEG.UA : SEG.TH) * zz, b = (arm ? SEG.LA : SEG.SH) * zz, S1 = sg || L[2], dx = X / Z - o[0], dy = Y / Z - q.hu - o[1], d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1, a + b - 0.1), g = Math.atan2(dx, -dy) / RAD, A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)) / RAD, B = Math.acos(clamp((b * b + d * d - a * a) / (2 * b * d), -1, 1)) / RAD, u = g - S1 * A, f = S1 * (A + B), u0 = q[L[0]], b0 = bend(q, L); q[L[0]] = u0 + n180(u - u0) * k; q[L[1]] = q[L[0]] + mix(b0, f, k); };
const legZ = (q, i, X, Y, w) => { const J = solve(q), o = J['p' + i], d = Math.hypot(X / Z - o[0], Y / Z - q.hu - o[1]), f = clamp((X / Z - o[0] + 6) / 26, 0, 1), f0 = f * clamp((80 - q.hu * Z) / 14, 0.2, 1), sq = clamp((-(q.pt || 0) - 50) / 25, 0, 1), r = mix(mix(1.03, 1.1, sq), 1.1, f0), z = Math.acos(clamp(d * r / (SEG.TH + SEG.SH), 0.45, 1)) / RAD; q['zl' + i] = z * w; return sq > 0.5 && f < 0.5 ? 1 : 0; };
const stand1 = (q, n, X, Y) => { const g = legZ(q, n[1], X, Y, 1); place(q, n, X, Y, 1, g); };
const full = p => { const r = { ...p, ma: 1, hu: p.hu == null ? hipFor(p) : p.hu }; if (p.x1 == null || !p.ma) { const J = solve(r); r.x1 = J.f1[0] * Z; r.y1 = Math.max(0, (J.f1[1] + r.hu) * Z - DOWN); r.x2 = J.f2[0] * Z; r.y2 = Math.max(0, (J.f2[1] + r.hu) * Z - DOWN); } return r; };
const pose0 = (gr, H, t, hd, f1, f2, h1, h2, x) => { if (x && x.tw < -57 && x.tw > -130 && h1[0] - h2[0] > 18) { const h = h1, o = x.o1; h1 = h2; h2 = h; x = { ...x, o1: x.o2, o2: o }; } /* chest to us: the arm on our side is the rear one */ const X = x || {}, q = { ma: 1, gr, t, c: 0, hd, tw: 0, pt: 0, hy: 0, hx: 0, a1u: 20, a1l: 90, a2u: 20, a2l: 90, l1u: 30, l1l: -10, l2u: -20, l2l: -50, hu: H / Z, ...X }; delete q.ext; delete q.el; q.hx /= Z; q.x1 = f1[0]; q.y1 = f1[1] || 0; q.x2 = f2[0]; q.y2 = f2[1] || 0; const D = gr ? DOWN : 0;
  const all = () => { place(q, 'h1', h1[0], h1[1], 1); place(q, 'h2', h2[0], h2[1], 1); for (const [n, f, y] of [['f1', f1, q.y1], ['f2', f2, q.y2]]) if (gr && y <= 12) stand1(q, n, f[0], y + D); else { q['zl' + n[1]] = 0; place(q, n, f[0], y + D, 1); } }; all();
  if (X.ext) { const j = X.ext, arm = j[0] === 'h', P = { h1, h2, f1: [f1[0], q.y1 + D], f2: [f2[0], q.y2 + D] }[j], R = (arm ? SEG.UA + SEG.LA : SEG.TH + SEG.SH) * (arm ? 0.965 : 0.985); for (let c = 0; c < 4; c++) { const o = solve(q)[(arm ? 's' : 'p') + j[1]], dy = P[1] / Z - q.hu - o[1]; q.hx += clamp(P[0] / Z - Math.sqrt(Math.max(9, R * R - dy * dy)) - o[0], -26, 26); all(); } }
  if (X.el) { q.a1u = X.el[0]; q.a1l = X.el[1]; } return q; };
const V = (...a) => pose0(1, ...a), A = (...a) => pose0(0, ...a);
const blendW = (a, b, k) => { const r = { ...b }; for (const L of LIMB) { const m = L[2] > 0 ? arm0 : n180, u = m(a[L[0]] || 0); r[L[0]] = mix(u, m(b[L[0]] || 0), k); r[L[1]] = r[L[0]] + mix(bend(a, L), bend(b, L), k); } for (const n of OTHER) r[n] = mix(a[n] || 0, b[n] || 0, k); return r; };
const LEAD = { l1u: 2.2, l2u: 2.6, x1: 2.6, y1: 2.6, x2: 2.6, y2: 2.6, hx: 2.1, hu: 1.8, pt: 2.4, t: 1.3, c: 1.1, tw: 1.2, hd: 0.6, hy: 0.6 };
const at1 = (K, t) => { if (t <= K[0][0]) return [0, 0, 0]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return [i - 1, i, (K[i][2] || ss)((t - K[i - 1][0]) / Math.max(0.01, K[i][0] - K[i - 1][0]))]; return [K.length - 1, K.length - 1, 0]; };
const track = (K, t, m) => { const s1 = m.lead === '2' ? 'a2u' : 'a1u', P = K.map(k => full(k[1])), kl = m.kick ? ['l1u', 'x1', 'y1', 'k1'] : [];
  for (const q of P) for (const L of LIMB) { const b = bend(q, L); q[L[0]] = (L[2] > 0 ? arm0 : leg0)(q[L[0]] || 0); q[L[1]] = b; }
  const v = (n, tt) => { const [i, j, k] = at1(K, tt); return mix(P[i][n] || 0, P[j][n] || 0, k); }, r = { ma: 1 }, g = Math.min(1, t / 4) * (m.n ? 0.55 : 1), ld = n => kl.includes(n) || n === s1 && !m.kick ? 0 : (LEAD[n] == null ? 0.7 : LEAD[n]) * g;
  for (const L of LIMB) { const d = ld(L[0]); r[L[0]] = v(L[0], t + d); r[L[1]] = r[L[0]] + v(L[1], t + d); } for (const n of OTHER) r[n] = v(n, t + ld(n)); return r; };
const feet = (q, e, m, o = {}) => { const fr = o.fr == null ? game.frame : o.fr, F = m.ft || (m.ft = {}), fresh = F.fr !== fr, far = fr - (F.fr == null ? -99 : F.fr) > 4 || F.d !== e.d; F.fr = fr; F.d = e.d; const thr = o.thr == null ? 4 : o.thr, sp = o.v || 0;
  for (const i of ['1', '2']) { let s = F[i]; const y = q['y' + i], des = e.X + e.d * (q['x' + i] + (o.v ? sp : 0)), J = solve(q), ax = J['f' + i][0] * Z, ay = (J['f' + i][1] + q.hu) * Z + e.y; if (!s || far) s = F[i] = { x: des, n: 0, k: 0, from: des };
    if (y > 8) { if (ay < DOWN + 1) place(q, 'f' + i, ax, DOWN + 1 - e.y, 1); s.x = e.X + e.d * ax; s.n = 0; s.up = 1; q['fa' + i] = ay < 15 && !(q['k' + i] > 0.3) ? 0 : null; if (o.legs !== false) continue; }
    if (fresh) { if (s.up) { s.up = 0; s.n = 3; s.k = 0; s.from = s.x; } const ot = F[i === '1' ? '2' : '1'], dv = Math.abs(des - s.x); if (!s.n && dv > thr && !(o.turn && ot && ot.n && dv < thr * 2.2)) { s.n = Math.round(clamp(dv / 11, 3, o.turn ? 6 : 6)); s.k = 0; s.from = s.x; } if (s.n) { s.k++; const k = ss(s.k / s.n); s.now = mix(s.from, des, k); s.h = Math.min(11, Math.abs(des - s.from) * 0.22) * Math.sin(Math.PI * Math.min(1, s.k / s.n)); if (s.k >= s.n) { s.x = des; s.n = 0; s.h = 0; } } }
    const X = (s.n ? s.now : s.x), lx = (X - e.X) * e.d, ly = DOWN + y + (s.n ? s.h || 0 : 0) - e.y;
    { const g = legZ(q, i, lx, ly, 1); place(q, 'f' + i, lx, ly, 1, g); } /* what the leg cannot reach lifts the heel: the toes stay */ const K = solve(q), fx = K['f' + i][0] * Z, fy = (K['f' + i][1] + q.hu) * Z + e.y, tx = lx + 9, ty = DOWN + (s.n ? s.h || 0 : 0); q['fa' + i] = clamp(Math.atan2(ty - fy, Math.max(2.5, tx - fx)) / RAD, -80, 20); }
  return q; };
const base = MO.make('brawler'), MEM = new WeakMap(), my = f => { let m = MEM.get(f); if (!m) MEM.set(f, m = {}); return m; }, kit = { ...base, V, place, blendW, track };
/* (while the name banner stands the frame counter stands too) */
const clock = f => { const s = game.superFlash; return game.frame + (s && s.f === f ? (s.max || 45) - s.t : 0); };
/* on the real floor: the hips go by the legs and every foot stays where it stands until it steps */
const root = (q, e) => { const g = (q.gr || 0) * clamp((46 - e.y) / 12, 0, 1); if (g > 0) q.hu = mix(q.hu, hipFor(q) - e.y / Z, g); if (g > 0.95) feet(q, { X: e.X + (e.f.animDX || 0), y: e.y, d: e.d }, my(e.f), { thr: 5, fr: clock(e.f) }); else { my(e.f).ft = null; q.fa1 = q.fa2 = null; } return q; };
const REST = V(63, 4, 1, [27], [-25, 2], [48, 108], [22, 114], { tw: -14, pt: -12, hy: -4 });
/* breathing out: the fists turn over in front of him, then he stands straight and both sink to the thighs */
const OUT1 = V(48, 0, 2, [42], [-36], [36, 86], [30, 78], { tw: -46, pt: -56, hy: -14 }), OUT2 = V(73, -1, 1, [17], [-14], [22, 58], [-16, 57], { tw: -52, pt: -54, hy: -18 });
/* the first picture of every super must leave from where he stands: S.sup looks at what was drawn last (kept below) */
{ const L = LOOK.brawler, b = L.pose; L.pose = function (e, p) { const q = b.apply(this, arguments) || p, k = base.mem(e.f); my(e.f).inn = game.frame; k.last = full(q); k.fr = game.frame; return q; }; }
const S = STAGE_ACT('brawler', kit, { landF: 12 });

/* ================= Lv2: he walks through them ================= */
const HIKI = V(33, -1, 3, [52], [-46], [-32, 66], [30, 66], { tw: -72, pt: -82, hy: -26 });
const RISEW = V(35, 22, -8, [46], [-34, 4], [-30, 42], [46, 82], { hx: -6, tw: -92, pt: -56, hy: -18 }), RISEF = V(84, -13, 18, [26, 54], [-6, 7], [34, 164], [-14, 62], { hx: 4, tw: 92, pt: 62, k1: 0.8 });
const LV2 = { open: [[0.2, V(62, 1, 2, [26], [-26], [38, 90], [30, 84], { tw: -26, pt: -34, hy: -8, o1: 0.6, o2: 0.6 })], [0.48, V(46, 2, 1, [46], [-40], [58, 100], [54, 92], { tw: -40, pt: -72, hy: -16, o1: 1, o2: 1 })], [0.94, HIKI, k => ss(k)]],
  hits: [
    V(40, 32, -18, [60], [-50, 4], [30, 80], [-18, 66], { hx: 16, tw: 86, pt: 58, el: [80, 262] }),
    V(50, 3, -1, [54], [-48, 5], [80, 109], [-14, 70], { hx: 15, tw: 80, pt: 56, ext: 'h1' }),
    V(46, 7, -3, [55], [-49, 5], [-18, 68], [76, 114], { hx: 17, tw: -84, pt: -60, hy: -14, ext: 'h2' }),
    { w: V(52, -4, 5, [34], [-32], [-34, 100], [48, 100], { tw: -78, pt: -56, hy: -18, o1: 1, o2: 1 }), s: V(58, -9, 10, [32, 3], [-26], [62, 120], [12, 84], { hx: -12, tw: 36, pt: -44, o1: 1, o2: 1 }) },
    { w: V(38, 0, 2, [48], [-42], [-26, 70], [46, 90], { tw: -80, pt: -76, hy: -22 }), s: V(32, 5, -1, [56], [-46], [80, 76], [-20, 58], { hx: 12, tw: 84, pt: -58, ext: 'h1' }) },
    V(42, 9, -4, [61], [-55, 5], [-22, 60], [80, 100], { hx: 21, tw: -88, pt: -62, hy: -16, ext: 'h2' }),
    { w: V(60, -7, 7, [28, 34], [-12], [-28, 80], [46, 106], { hx: -4, tw: -78, pt: -46, hy: -18, o1: 1, o2: 1 }), s: V(38, 2, 0, [64], [-40], [86, 102], [-54, 90], { hx: 18, tw: 88, pt: 40, o1: 1, o2: 1, ext: 'h1' }) }],
  last: { w: RISEW, s: V(77, -1, 8, [30, 40], [-8, 5], [50, 134], [-6, 68], { hx: 6, tw: 78, pt: 56, k1: 0.6 }), f: RISEF },
  fin: [[0.3, V(83, -11, 16, [24, 52], [-6, 6], [34, 161], [-14, 63], { hx: 4, tw: 88, pt: 58, k1: 0.8 })], [0.52, OUT1], [0.78, OUT2], [0.9, OUT2], [1, REST]], tail: 40, mod: root };

/* ================= Lv3: rooted, wider and lower with every cannon ================= */
const SIGHT = V(42, -4, 5, [46], [-44], [-28, 72], [54, 102], { hx: -4, tw: -86, pt: -62, hy: -22 });
const PALMS = V(38, 8, -2, [66], [-54, 4], [82, 106], [80, 80], { hx: 18, tw: 6, pt: 14, o1: 1, o2: 1 });
const LV3 = { open: [[0.16, V(75, 0, 1, [12], [-11], [24, 62], [-12, 60], { tw: -46, pt: -50, hy: -14 })], [0.4, V(66, 3, -1, [28], [-24], [40, 104], [34, 94], { tw: -40, pt: -50, hy: -12 })], [0.68, V(40, -3, 4, [50], [-46], [-50, 66], [56, 66], { tw: -84, pt: -86, hy: -28 })], [1, SIGHT]],
  hits: [
    V(52, 2, -1, [50], [-47, 4], [80, 111], [-12, 72], { hx: 15, tw: 78, pt: 56, ext: 'h1' }),
    V(47, 8, -3, [55], [-42, 4], [40, 90], [-14, 72], { hx: 18, tw: 88, pt: 56, el: [102, 280] }),
    V(44, 6, -3, [56], [-50, 5], [-18, 66], [80, 90], { hx: 18, tw: -84, pt: -60, hy: -14, ext: 'h2' }),
    V(60, -8, 9, [32, 3], [-26], [62, 122], [10, 86], { hx: -11, tw: 38, pt: -44, o1: 1, o2: 1 }),
    { w: V(40, 0, 2, [50], [-44], [-28, 70], [48, 92], { tw: -82, pt: -80, hy: -22 }), s: V(33, 7, -2, [57], [-47], [78, 68], [-22, 58], { hx: 12, tw: 84, pt: -58, ext: 'h1' }) },
    { w: V(72, -2, 3, [20, 58], [-12], [-8, 80], [38, 104], { tw: -30, pt: -6 }), s: V(76, -22, 18, [82, 100], [-10, 3], [-30, 78], [14, 112], { hx: 4, tw: -44, pt: 36, k1: 0.7, ext: 'f1' }) },
    V(43, 5, -3, [63], [-56, 5], [86, 100], [-18, 62], { hx: 21, tw: 84, pt: 60, ext: 'h1' }),
    V(35, 0, 2, [57], [-48], [40, 80], [-26, 62], { hx: 14, tw: 82, pt: -64, el: [94, 274] }),
    V(38, 8, -4, [63], [-56, 5], [-24, 58], [84, 82], { hx: 22, tw: -88, pt: -62, hy: -16, ext: 'h2' }),
    { w: V(48, -4, 5, [40], [-34], [4, 92], [40, 84], { tw: 40, pt: -40, hy: -8 }), s: V(60, -11, 12, [30, 3], [-26], [56, 122], [-54, 86], { hx: -10, tw: -14, pt: -60, hy: -12 }) },
    { w: V(56, -8, 9, [36], [-34], [14, 152], [44, 90], { hx: -4, tw: -76, pt: -66, hy: -20 }), s: V(33, 18, -6, [60], [-50], [72, 60], [-32, 68], { hx: 10, tw: 70, pt: -50 }) },
    { w: V(72, -10, 10, [4, 66], [-4], [24, 96], [4, 104], { tw: -58, pt: -48, hy: -12 }), s: V(74, -40, 35, [82, 96], [-6], [-20, 92], [-58, 82], { hx: 0, tw: -84, pt: -30, hy: -18, ext: 'f1' }) },
    V(33, 0, 2, [62], [-54], [86, 86], [-24, 56], { hx: 14, tw: 86, pt: -70, ext: 'h1' }),
    V(33, 10, -4, [68], [-61, 5], [-26, 54], [88, 78], { hx: 26, tw: -90, pt: -62, hy: -16, ext: 'h2' })],
  last: { w: V(66, -15, 15, [38, 50], [-20], [-58, 124], [-54, 92], { hx: -6, tw: -84, pt: -44, hy: -20, o1: 1, o2: 1 }), s: PALMS, e: k => Math.pow(clamp((k - 0.42) / 0.58, 0, 1), 1.8), f: { ...PALMS, t: 10 } }, tail: 0, mod: root };

/* ================= Lv2 in the air: one kick from the sky, then the cutting hands ================= */
const COMET = A(46, -26, 22, [52, -7], [16, 32], [-46, 86], [26, 98], { tw: -56, pt: 40, k1: 0.4 });
const LV2A = { open: [[0.22, A(66, 2, 1, [22, 26], [-14, 8], [42, 112], [16, 106], { tw: -20 })], [0.6, A(62, -8, 8, [26, 40], [2, 24], [-30, 86], [36, 88], { tw: -60, pt: -30, hy: -14 })], [1, A(58, -20, 18, [18, 48], [2, 26], [-36, 84], [40, 104], { tw: -76, pt: -30, hy: -18 })]],
  hits: [{ s: COMET, f: COMET },
    V(31, 10, -2, [62], [-48, 4], [50, 60], [-36, 72], { hx: 8, tw: -24, pt: 0 }),
    { w: V(54, -6, 7, [40], [-32], [16, 150], [46, 88], { hx: -4, tw: -80, pt: -52, hy: -18, o1: 1, o2: 1 }), s: V(46, 10, -4, [56], [-46, 5], [74, 108], [-14, 70], { hx: 14, tw: 80, pt: 52, o1: 1 }) },
    { w: V(48, 4, 0, [48], [-38, 3], [2, 90], [34, 80], { hx: 4, tw: 88, pt: 40, o1: 1, o2: 1 }), s: V(42, -4, 5, [54], [-42], [72, 104], [-52, 82], { hx: 2, tw: -16, pt: -58, hy: -12, o1: 1, o2: 1 }) },
    { w: V(48, -6, 7, [40, 14], [-30], [-24, 88], [-22, 64], { hx: -8, tw: -50, pt: -40, hy: -12, o1: 1, o2: 1 }), s: V(40, 12, -4, [59], [-48, 4], [76, 104], [72, 76], { hx: 14, tw: 8, pt: 14, o1: 1, o2: 1 }) },
    { w: V(58, -8, 9, [38], [-34], [14, 154], [44, 88], { hx: -4, tw: -76, pt: -50, hy: -18 }), s: V(36, 20, -8, [60], [-48, 4], [40, 80], [-22, 66], { hx: 16, tw: 86, pt: 54, el: [62, 256] }) }],
  last: { w: V(74, -14, 14, [30, 54], [-8, 4], [-42, 130], [-48, 112], { hx: -4, tw: -40, pt: -10, hy: -10 }), s: V(31, 18, -6, [62], [-52], [68, 58], [58, 50], { hx: 8, tw: 12, pt: -20 }) },
  fin: [[0.22, V(29, 19, -6, [62], [-52], [68, 54], [58, 46], { hx: 8, tw: 12, pt: -20 })], [0.46, V(42, 0, 2, [52], [-44], [46, 66], [-34, 64], { tw: -76, pt: -80, hy: -24 })], [0.74, OUT2], [0.88, OUT2], [1, REST]], tail: 40, mod: root };

/* ================= Lv3 in the air: down to the floor, a fist for every star ================= */
const SLAM = V(31, 22, -9, [64], [-55, 4], [70, 56], [66, 42], { hx: 10, tw: 8, pt: 12, o1: 1, o2: 1 });
const LV3A = { open: [[0.2, A(66, 0, 2, [20, 24], [-14, 6], [44, 100], [-20, 96], { tw: -50, pt: -20, hy: -12, o1: 1, o2: 1 })], [0.55, A(60, -4, 5, [26, 40], [-2, 22], [54, 116], [-44, 112], { tw: -80, pt: -40, hy: -22, o1: 1, o2: 1 })], [1, A(58, -10, 10, [28, 46], [-4, 20], [-34, 96], [52, 96], { tw: -86, pt: -40, hy: -22 })]],
  at: e => { const o = e.S - (e.mv.startup || 0), H = e.mv.kHits.map(h => h.su - 1 + o), n = H.length; return H.map((h, i) => i === 0 ? Math.max(1, h - 1) : i === n - 1 ? h - 10 : h - 8); },
  hits: [
    A(56, 20, -8, [26, 34], [-22, 14], [58, 56], [-28, 82], { hx: 4, tw: 78, pt: 40 }),
    A(54, 18, -8, [22, 24], [-34, 14], [-26, 72], [60, 58], { hx: 4, tw: -78, pt: -40, hy: -14 }),
    V(33, 14, -5, [60], [-50, 4], [72, 62], [-18, 58], { hx: 14, tw: 84, pt: 54 }),
    V(36, 12, -5, [60], [-52, 5], [-24, 58], [76, 68], { hx: 16, tw: -86, pt: -60, hy: -14 }),
    { w: V(62, -6, 7, [26, 38], [-12], [18, 156], [42, 84], { tw: -78, pt: -46, hy: -18 }), s: V(33, 16, -6, [58], [-44], [68, 58], [-28, 66], { hx: 10, tw: 74, pt: -40 }) },
    V(34, 4, 0, [58], [-48], [-46, 76], [70, 62], { hx: 6, tw: -72, pt: -78, hy: -20, o1: 1, o2: 1 }),
    V(32, 6, -1, [58], [-48], [74, 62], [-24, 58], { hx: 12, tw: 84, pt: -62, o1: 1 }),
    { w: V(46, -2, 3, [50], [-42], [36, 70], [-26, 84], { tw: 60, pt: -30, hy: -6 }), s: V(33, 14, -5, [60], [-52, 4], [-34, 64], [70, 58], { hx: 12, tw: -70, pt: -56, hy: -14 }) },
    { w: V(64, -8, 9, [28, 44], [-10], [18, 158], [42, 84], { tw: -80, pt: -46, hy: -18, o1: 1, o2: 1 }), s: V(35, 14, -5, [62], [-46, 3], [76, 64], [-50, 80], { hx: 14, tw: 82, pt: 30, o1: 1, o2: 1 }) },
    V(33, 13, -5, [64], [-56, 5], [-26, 56], [80, 64], { hx: 20, tw: -88, pt: -62, hy: -16 }),
    V(30, 15, -5, [65], [-57, 4], [80, 56], [-24, 52], { hx: 20, tw: 88, pt: 58 }),
    { w: V(44, -4, 5, [54], [-48], [46, 86], [-40, 92], { tw: 10, pt: -70, hy: -14 }), s: V(31, 10, -3, [62], [-54], [-34, 64], [76, 58], { hx: 12, tw: -80, pt: -76, hy: -20 }) },
    V(30, 12, -3, [64], [-56], [80, 56], [-26, 52], { hx: 16, tw: 88, pt: -60 }),
    V(29, 15, -5, [68], [-60, 5], [-28, 48], [84, 56], { hx: 24, tw: -90, pt: -62, hy: -16 })],
  last: { w: V(76, -14, 14, [34, 56], [-12, 4], [-44, 146], [26, 158], { hx: -6, tw: -64, pt: -30, hy: -14, o1: 1, o2: 1 }), s: SLAM, e: k => Math.pow(clamp((k - 0.4) / 0.6, 0, 1), 1.8), f: { ...SLAM, t: 24 } }, tail: 0, mod: root };
/* the star arrives 8 frames after the throw and the game stands still there: he keeps the finished blow until then, and only then the next one leaves the hip */
{ const h = LV3A.hits, s = i => h[i].s || h[i]; for (let i = h.length - 1; i > 0; i--) if (!h[i].w) h[i] = { w: s(i - 1), s: s(i), e: k => Math.pow(clamp((k - 0.26) / 0.74, 0, 1), 1.12) }; }
S.sup({ tLv2: LV2, tLv3: LV3, tLv2Air: LV2A, tLv3Air: LV3A });

/* ================= the attacks in the air ================= */
const G0 = A(62, 6, -2, [26, 30], [-10, 18], [44, 108], [4, 88], { tw: 0 });
const AIR = {
/* diving punch: rear leg, back and fist in one line, the front knee under him */
'Air Jab': { pre: [[0.55, A(62, -4, 4, [28, 42], [-8, 20], [-34, 88], [46, 108], { tw: -78, pt: -40, hy: -18 })]], hits: [{ s: A(48, 62, -44, [12, 16], [-82, 26], [61, 36], [-30, 66], { hx: -14, tw: 70, pt: 40, k2: 1 }), lk: 'h1', ln: 40 }], fin: [[0.5, G0]] },
/* both palms out of the hips, one over the other, and out together */
'Air Palm': { pre: [[0.6, A(56, -14, 14, [26, 42], [6, 26], [-32, 66], [-34, 92], { tw: -66, pt: -40, hy: -16, o1: 1, o2: 1 })]], hits: [{ s: A(50, 38, -22, [16, 14], [-54, 26], [86, 62], [88, 88], { hx: 6, tw: 6, pt: 10, o1: 1, o2: 1, k2: 0.6 }), lk: 'h2', ln: 40 }], fin: [[0.5, G0]] },
/* flying side kick: knee at the chest, then the heel, the body laid away from it */
'Air Kick': { kick: 1, pre: [[0.6, A(64, 6, -2, [14, 56], [-10, 26], [30, 96], [8, 106], { tw: -40, pt: -30, hy: -10 })]], hits: [{ s: A(62, -36, 32, [60, 13], [-36, -2], [12, 82], [-56, 88], { hx: -4, tw: -84, pt: -20, hy: -16, ext: 'f1' }), lk: 'f1', ln: 40 }], fin: [[0.5, G0]], mod: q => q },
/* axe kick: the leg to the ear, then straight down with the belly behind it */
'Axe Drop': { kick: 1, pre: [[0.38, A(66, 0, 2, [32, 62], [-14, 10], [34, 104], [-14, 92], { tw: -30 })], [0.72, A(66, -20, 18, [50, 127], [-14, -6], [32, 88], [-48, 88], { tw: -40, pt: 24, k1: 0.3 })]], hits: [{ s: A(66, 12, -4, [54, 27], [-22, -4], [8, 74], [-46, 92], { hx: -4, tw: -40, pt: 20 }), lk: 'f1', ln: 40 }], fin: [[0.5, G0]] },
/* dropping elbow: the arm folds, the whole weight sits on its point */
'Meteor Elbow': { pre: [[0.62, A(66, -16, 15, [28, 46], [-6, 20], [10, 160], [46, 96], { tw: -70, pt: -30, hy: -16 })]], hits: [{ s: A(51, 40, -26, [14, 22], [-72, 28], [40, 90], [-36, 66], { hx: -20, tw: 84, pt: 40, el: [36, 224], k2: 0.6 }) }], fin: [[0.5, G0]] },
/* stamping heel: both knees up, one leg shoots down, both arms thrown back */
'Meteor Kick': { kick: 1, pre: [[0.62, A(66, 12, -4, [18, 58], [10, 44], [44, 88], [36, 80], { tw: -10 })]], hits: [{ s: A(60, -20, 18, [51, 1], [6, 28], [-32, 74], [-46, 84], { hx: 0, tw: -30, pt: 30, ext: 'f1' }), lk: 'f1', ln: 40 }], fin: [[0.5, G0]] },
/* one palm from the hip, the other mirrors it behind him */
'Qi Push Palm': { pre: [[0.55, A(58, -10, 10, [26, 44], [2, 24], [-34, 84], [46, 106], { tw: -82, pt: -44, hy: -18, o1: 1, o2: 1 })]], hits: [{ s: A(58, 14, -6, [28, 24], [-62, 22], [75, 109], [-48, 88], { hx: 6, tw: 84, pt: 30, o1: 1, o2: 1, k2: 0.7 }), lk: 'h1', ln: 40 }], fin: [[0.2, A(58, 10, -4, [28, 26], [-50, 20], [74, 105], [-44, 86], { hx: 6, tw: 80, pt: 26, o1: 1, o2: 1 })], [1, G0]] },
/* two hammers from behind the head, the back closes like a trap */
'Falling Qi Hammer': { pre: [[0.62, A(68, -20, 20, [20, 34], [-30, 24], [10, 164], [-2, 166], { hx: 4, tw: -20 })]], hits: [{ s: A(60, 40, -24, [28, 26], [-60, 34], [48, 48], [58, 50], { hx: -4, tw: 10, k2: 0.6 }), lk: 'h1 h2', ln: 8 }], fin: [[1, G0]] },
/* front kick, change of legs in the air, front kick */
'Rush Kick': { kick: 1, pre: [[0.6, A(66, 2, 1, [18, 62], [-14, 14], [-14, 90], [42, 106], { tw: -30, pt: -10 })]], hits: [{ s: A(62, -22, 19, [78, 68], [-32, 8], [-38, 84], [24, 108], { hx: 0, tw: -50, pt: 44, k1: 0.7, ext: 'f1' }), lk: 'f1', ln: 4 }, { s: A(60, -26, 22, [-28, 4], [74, 70], [30, 108], [-46, 82], { hx: 0, tw: 54, pt: -44, k2: 0.7, ext: 'f2' }), lk: 'f2', ln: 40 }], fin: [[0.3, A(64, -8, 8, [-14, 12], [22, 54], [40, 106], [-20, 88], { tw: 20, pt: -20 })], [1, G0]] },
/* both palms and everything behind them: one line from the rear heel to the hands */
'Wall Smash Palm': { pre: [[0.55, A(54, -18, 17, [24, 46], [8, 30], [-36, 86], [-40, 66], { tw: -70, pt: -40, hy: -18, o1: 1, o2: 1 })]], hits: [{ s: A(54, 38, -24, [-46, -2], [-66, 14], [86, 109], [80, 103], { hx: 8, tw: 14, pt: 20, o1: 1, o2: 1, k1: 0.7, k2: 0.7 }), lk: 'h1 h2', ln: 40 }], fin: [[0.2, A(54, 34, -22, [-36, 0], [-58, 14], [86, 104], [80, 97], { hx: 8, tw: 12, pt: 18, o1: 1, o2: 1 })], [1, G0]] },
/* the somersault is the game's: he is a ball in it, and opens into a round kick with the back arched against it */
'Cyclone Air Kick': { kick: 1, pre: [[0.3, A(56, 26, 4, [24, 42], [8, 34], [34, 66], [28, 60], { tw: -10 })], [0.8, A(56, 26, 4, [24, 42], [8, 34], [34, 66], [28, 60], { tw: -10 })]], hits: [{ s: A(64, -26, 22, [79, 62], [-14, 0], [34, 98], [-58, 84], { hx: 0, tw: -58, pt: 64, k1: 1, hy: -12 }), lk: 'f1', ln: 40 }], fin: [[0.3, V(72, -10, 9, [24, 50], [-12], [30, 100], [-24, 92], { tw: -30, pt: 20 })], [0.62, V(48, 6, 0, [46], [-34, 3], [44, 84], [-8, 76], { tw: -20, pt: -20 })], [1, REST]], mod: (q, e) => { if (e.y <= 4) q.hu = hipFor(q) - Math.max(0, e.y) / Z; return q; } }
};
/* he keeps the blow as long as it can hit, only then the body gathers for the landing */
for (const n in AIR) { const P = AIR[n], h = /Push|Rush|Smash|Cyclone/.test(n) ? 0.62 : 0.36, s = P.hits[P.hits.length - 1].s; P.fin = [[h * 0.5, s], [h, s]].concat(P.fin.map(k => [h + (1 - h) * k[0], k[1], k[2]])); }
S.air(AIR);
const LANDP = V(37, 8, -1, [46], [-42, 3], [40, 72], [-22, 64], { tw: -56, pt: -62, hy: -14 });
S.jump({ up: A(74, 6, -2, [20, 36], [-18, -4], [-14, 82], [46, 112], { tw: -64, pt: -10, hy: -12 }), top: A(64, 8, -2, [28, 40], [-8, 22], [46, 104], [-12, 80], { tw: 10 }), fall: A(68, 4, 0, [26, 12], [-24, 16], [42, 110], [-22, 90], { tw: -30, hy: -6 }), land: LANDP });

/* ================= last word: the finish of the two Lv3s (the game gives them 6 frames), and leaving a performance without a jump ================= */
const END = { tLv3: [[0, PALMS], [15, V(36, 9, -2, [66], [-54, 4], [82, 103], [80, 77], { hx: 18, tw: 6, pt: 14, o1: 1, o2: 1 })], [27, OUT1], [38, OUT2], [44, OUT2]], tLv3Air: [[0, SLAM], [10, V(30, 21, -8, [64], [-55, 4], [70, 53], [66, 40], { hx: 10, tw: 8, pt: 12, o1: 1, o2: 1 })], [22, V(42, 0, 2, [54], [-46], [44, 68], [-36, 66], { tw: -76, pt: -80, hy: -24 })], [36, OUT2], [42, OUT2]] };
const CALM = { stand: 1, land: 1, jump: 1, recover: 1 }, OKB = { stand: 1, land: 1, crouch: 1, guard: 1, recover: 1, attack: 1 };
{ const L = LOOK.brawler, b = L.pose; L.pose = function (e, p) { const f = e.f, m = my(f), k = base.mem(f), fr = game.frame, fresh = m.fr !== fr, near1 = fr - m.fr <= 2; let q = null;
  if (e.mv) { m.end = END[e.id] || null; m.e0 = fr; }
  else if (m.end) { const d = fr - m.e0; if (d > 44 || d < 0 || !CALM[f.state] || e.y > 45 || Math.abs(e.vx) > 0.3) m.end = null; else { q = track(m.end, d, {}); q.hu = hipFor(q) - e.y / Z; root(q, e); } }
  let own = !!q; if (!q) { q = b.apply(this, arguments) || p; own = k.own === fr && m.inn !== fr; }
  if (e.mv) m.aw = e.air; else if (e.y > 4 && !m.aw) m.aw = false; const lnd = f.state === 'land' && !e.mv && m.aw && e.y <= 4; if (lnd) q = { ...LANDP }; else if (!e.mv && f.state !== 'jump') m.aw = false; const left = m.lnd && !lnd; if (fresh) m.lnd = lnd;
  if (fresh) { if (near1 && (m.own && !own || left && !own) && OKB[f.state] && e.y <= 4) { m.n0 = fr; m.off = m.last; m.nn = e.mv ? 4 : lnd ? 8 : 11; } else if (own || !OKB[f.state] || e.y > 4) m.n0 = null; m.fr = fr; m.own = own; }
  if (m.n0 != null && !own) { const u = (fr - m.n0 + 1) / m.nn; if (u >= 1) m.n0 = null; else { q = blendW(m.off, full(q), ss(u)); q.gr = 1; q.hu = hipFor(q) - Math.max(0, e.y) / Z; q.fa1 = q.fa2 = null; } }
  m.last = full(q); k.last = m.last; k.fr = fr; return q; }; }
})();
