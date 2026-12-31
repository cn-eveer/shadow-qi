'use strict';
/* JESSE: AIR ATTACKS AND SUPERS. DRAWING ONLY. A gunslinger's show: the shooting hand is still when the bullet leaves, everything else performs (hips, knees, coat, the free hand), and the kick runs wrist - elbow - shoulder - hip.
   Bullet Hail in phrases, one body line each: three fanned from a low stance, one turn on the heel (the middle shot without looking, behind her back), five while she walks up to them, she stops dead, and one with both that throws her back and lifts her hat. High Noon: the duel, dead still, then she walks through it. Silver Dollar: the free thumb flips the coin. Sundown Lasso: a cowhand at work.
   An arm is two angles [upper, forearm] (0 = hanging, 90 = forward), { h: [x, y] } a point over her feet, { hat: 1 } two fingers to the front of the brim, { hat: -1 } a hand on the crown from behind. The gun points along the forearm. */
(() => {
const { clamp, mix, ss, eo, RAD } = LK, kit = MO.make('gunman'), V = kit.V, Z = kit.Z, S = STAGE_ACT('gunman', kit, { landF: 15 });
const arm = (p, n, a) => { if (a.h) { kit.place(p, 'h' + n, a.h[0], a.h[1], 1); return; }
  if (a.hat) { const h = solve(p).head, x = (h[0] + (a.hat > 0 ? 22 : -15)) * Z, y = (h[1] + p.hu + (a.hat > 0 ? 9 : 17)) * Z; kit.place(p, 'h' + n, x, y, 1); return; }
  p['a' + n + 'u'] = a[0]; p['a' + n + 'l'] = a[1]; };
const G = (H, t, hd, f1, f2, a1, a2, x) => { const p = V(H, t, hd, f1, f2, [20, H + 10], [-10, H + 10], x); arm(p, 1, a1); arm(p, 2, a2); return p; };
const BELT = [-42, 34], HOL = [-26, 22], HOL2 = [-36, 12], BACK = [-50, -18], P0 = { pt: 14, tw: 6 };
const other1 = f => fighters[0] === f ? fighters[1] : fighters[0];

/* ---------- the shots: aim, kick, and what the coat does ---------- */
const OWN = new WeakMap(), own = f => { let m = OWN.get(f); if (!m) OWN.set(f, m = { fr: -9 }); return m; };
const guns = h => (h && h.gun) || 1; /* 1 front hand, 2 back hand, 3 both */
const each = (g, fn) => { if (g & 1) fn(1); if (g & 2) fn(2); };
const turnArm = (q, n, want, k) => { const u = 'a' + n + 'u', l = 'a' + n + 'l', b = Math.abs(q[l] - q[u]), d = clamp(want - q[l], -46, 46) * k; q[l] += d; if (b < 30) q[u] += d; else q[u] += d * 0.25; };
/* where a shot of a super goes (the same places its light goes) */
const mark = (e, kind, i, n) => { const got = e.sr ? e.sr.got && !e.sr.miss : true, tx = (e.sr && !got ? e.sr.x : e.dist) - own(e.f).off, last = i === n - 1;
  if (kind === 'coin') return [tx, 198, 60]; if (kind === 'noon' && !i) return [tx, 6, 60]; if (kind === 'hail' && i < 3) return [tx, 118, 26]; return [Math.max(tx, 60), got ? e.oy + (last ? 92 : 88) : 90, 26]; };
const aimAt = (q, n, T, e, k) => { const J = solve(q), o = J['s' + n], b = Math.abs(q['a' + n + 'l'] - q['a' + n + 'u']) > 30, p = b ? J['e' + n] : o, y = (p[1] + q.hu) * Z + e.y, x = p[0] * Z, a = clamp(Math.atan2(T[1] - y, Math.max(24, T[0] - x)) / RAD, -T[2], T[2]); turnArm(q, n, 90 + a, k); };
/* pictures since the bullet left: the hit pause counts too, so she is never a photograph */
const since = (e, i) => { const m = own(e.f); if (m.mv !== e.mv || m.i !== i) { m.mv = e.mv; m.i = i; m.f0 = game.frame; } return game.frame - m.f0; };
const kickUp = (q, e, h, a, held, gap, amp, sg = 1) => { const g = guns(h), r = a < 1 ? 0 : a < 2.5 ? a / 2.5 : clamp(1 - (a - 2.5) / Math.max(3, Math.min(9, gap) - 1.5), 0, 1);
  each(g, n => { q['a' + n + 'l'] += 24 * amp * r * sg; q['a' + n + 'u'] += 8 * amp * r * sg; }); q.t -= 4.5 * amp * r; q.hd += 3 * amp * r; if (g < 3) q['a' + (3 - g) + 'l'] -= 7 * amp * r;
  if (held > 0) { const s = Math.sin(Math.min(1, held / 9) * Math.PI) * amp, J = solve(q), P = [1, 2].map(n => [J['h' + n][0] * Z, (J['h' + n][1] + q.hu) * Z]); q.t -= 4 * s; q.hd += 2.5 * s; if (e.y <= 4) { q.l1u += 3 * s; q.l1l -= 5 * s; const y0 = q.hu; q.hu = hipFor(q); } each(g, n => kit.place(q, 'h' + n, P[n - 1][0], P[n - 1][1], 1)); } };
/* once she is low, her boots are on the boards, whatever height the game keeps her at */
const floorAt = (q, e) => { if (e.y <= 4) { q.hu = hipFor(q) - Math.max(0, e.y) / Z; return; } const w = ss((78 - e.y) / 46); if (w > 0) q.hu = mix(q.hu, hipFor(q) - e.y / Z, w); };
/* THE GAME PUSHES HER FORWARD all through a super, whatever her feet do. So she is DRAWN where her feet say she is (up to 60 px further back, never further forward) and has caught up again when the move ends. The light goes with her (js/looks/gunman.js reads f.joff). */
const along = (K, t) => { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return mix(K[i - 1][1], K[i][1], (t - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
const PATH = { hail: [[11, 0], [26, 18], [28, 20], [52, 72], [55, 75]], noon: [[16, 0], [20, 10], [41, 60], [55, 68], [66, 76], [80, 90]], coin: null, lasso: null }, BACKTO = { hail: [19, 31], noon: [20, 34], coin: [10, 25], lasso: [18, 32] };
const offOf = (e, m, kind, H) => { const t = e.t, h0 = H[0], L = H[H.length - 1]; if (m.x0m !== e.mv || t < h0) { m.x0m = e.mv; m.x0 = e.X; m.offL = 0; } if (t < h0) return m.off = 0; const dx = (e.X - m.x0) * e.d;
  if (t <= L) return m.offL = m.off = clamp(PATH[kind] ? along(PATH[kind], t - h0) - dx : -dx, kind === 'hail' ? -60 : kind === 'noon' ? -46 : -34, 0);
  const a = t - L, B = BACKTO[kind], sk = kind === 'hail' ? 16 : kind === 'noon' ? 5 : 0; return m.off = (m.offL - sk * eo(a / 10)) * (1 - ss((a - B[0]) / (B[1] - B[0]))); };
/* the last shot lifts her hat: [px up, px back, tilt]. It is caught (Bullet Hail) or comes down on her head by itself */
const hatFly = (kind, k) => { if (k < 0) return null; const c = kind === 'hail', T = c ? 14 : 13, u = k / T; if (c && k >= T) { const w = 1 - ss((k - T) / 5); return w > 0 ? [9 * w, 5 * w, 14 * w] : null; } if (u >= 1) return null; const y = 4 * u * (1 - u); return c ? [26 * y + 9 * u, 7 * y + 5 * u, 24 * y + 14 * u] : [13 * y, 3 * y, 12 * y]; };
const foot2 = (q, a, b) => { kit.place(q, 'f1', a[0], a[1] + 4, 1); kit.place(q, 'f2', b[0], b[1] + 4, 1); q.hu = hipFor(q); };
const hailBody = (q, e, m, H) => { const t = e.t, L = H[11];
  if (t > H[5] + 2 && t < L - 5) { const s = clamp((along(PATH.hail, t - H[0]) - 20) / 52, 0, 1), w = ss((t - H[5] - 2) / 3), A = clamp(s * 2, 0, 1), B = clamp(s * 2 - 1, 0, 1), l = u => 13 * Math.sin(Math.PI * u) * w; /* (two long steps: the foot on the floor stays where it is) */
    q.hu = Math.min(q.hu, 66 / Z); foot2(q, B > 0 ? [mix(-8, 46, ss(B)), l(B)] : [20 - 28 * A, 0], B > 0 ? [26 - 28 * B, 0] : [mix(-30, 26, ss(A)), l(A)]); } };
const supMod = kind => (q, e, p, i) => { const H = (e.mv.kHits || []).map(h => h.su - 1 + e.S - (e.mv.startup || 0)), n = H.length, t = e.t, m = own(e.f); offOf(e, m, kind, H); m.back = kind === 'hail' && t > H[3] + 2 && t < H[5] - 2; if (kind === 'hail') hailBody(q, e, m, H); if (kind === 'coin' || kind === 'lasso') floorAt(q, e); 
  let b = -1, d = 99; for (let j = 0; j < n; j++) { const k = Math.abs(t - H[j]); if (k < d) { d = k; b = j; } }
  const E = j => j === n - 1 ? SUP[kind].last : SUP[kind].hits[j]; if (b >= 0 && !(kind === 'lasso' && !b)) { const T = mark(e, kind, b, n), k = ss(1 - (d - 0.5) / (b === n - 1 && t > H[b] ? 5 : 3.5)); if (T && k > 0) each(guns(E(b)), x => m.back ? (() => { const J = solve(q), o = J['s' + x], a = Math.atan2(T[1] - (o[1] + q.hu) * Z, T[0] + o[0] * Z) / RAD; turnArm(q, x, -90 - a, k); })() : aimAt(q, x, T, e, k)); }
  if (i >= 0 && !(kind === 'lasso' && !i)) { const s = since(e, i), gap = i < n - 1 ? H[i + 1] - H[i] : 14, a = t - H[i]; kickUp(q, e, E(i), a, a < 0.5 ? s : 0, gap, i === n - 1 ? 1.35 : 0.8, m.back ? -1 : 1); if (kind === 'coin' || kind === 'lasso') floorAt(q, e); else q.hu = hipFor(q); }
  if (kind === 'lasso' && e.mv.sr && e.mv.sr.miss && !e.mv.sr.got) { const u = LK.ss((t - H[0] - 3) / 7) * (1 - LK.ss((t - H[n - 1] - 6) / 10)); q.a1u += (122 - q.a1u) * u; q.a1l += (112 - q.a1l) * u; floorAt(q, e); } /* (somebody crouches under the loop: she fires over them, not into them) */
  if (kind === 'hail' && t > H[0] - 9 && t < H[2] + 3) { const J = solve(q), g = J.h1, a = i < 0 ? 0 : t - H[i], u = i < 0 ? clamp((H[0] - t) / 6, 0, 1) : i < 2 ? Math.sin(Math.PI * clamp(a / 5, 0, 1)) : 0.8 * eo(a / 3); kit.place(q, 'h2', (g[0] - 5 - 15 * u) * Z, (g[1] + q.hu + 9 + 19 * u) * Z, i < 0 ? ss((t - H[0] + 9) / 5) : 1 - ss((t - H[2]) / 3)); } /* (the flat of the other hand on the hammer) */
  { const L = H[n - 1], a = t - L, S9 = i === n - 1 ? since(e, i) : 0, k = a < 0 ? -1 : a + 0.3 * Math.min(14, Math.max(0, S9 - a)); m.hat = i === n - 1 && kind !== 'coin' ? hatFly(kind, k) : null; m.hatF = game.frame;
    if (kind === 'hail' && a > 5) { const w = ss((a - 5) / 6) * (1 - ss((a - 21) / 6)), h = solve(q).head, l = m.hat || [0, 0, 0]; if (w > 0) kit.place(q, 'h2', (h[0] - 8 - l[1]) * Z, (h[1] + q.hu + 19 + l[0]) * Z, w); } }
  if (kind === 'noon' && i < 0) { const s = Math.sin(e.fr * 0.55) * Math.max(0, Math.sin(e.fr * 0.11)); if (t < e.S * 0.5) q.a1l += 7 * s; } /* (only the fingers move) */
  if (kind === 'lasso' && i < 0 && t < H[0] - 5) { const a = e.fr * 0.55; q.a2u += 7 * Math.cos(a); q.a2l += 13 * Math.sin(a); q.tw += 6 * Math.sin(a); } /* (the turning wrist) */
  return q; };

/* ---------- Lv2 BULLET HAIL ---------- */
const LOWF = (t, x) => G(59, t, -t * 0.6, [46], [-42], [14, 98], [30, 110], x);
const STEP = (g, x) => ({ s: G(66, g === 1 ? 1 : -1, 2, [30], [-26], g === 1 ? [82, 91] : [40, 142], g === 1 ? [30, 140] : [82, 91], { tw: g === 1 ? 20 : -22, pt: 8, ...x }), gun: g });
const HAIL = { open: [[0.2, G(68, -3, 12, [26], [-18], [4, 30], [-62, -34], P0)], [0.36, G(66, -7, 16, [28], [-20], HOL, [-70, -30], { pt: 16, tw: 10 })], [0.55, G(66, -7, 16, [28], [-20], HOL, HOL2, { pt: 16, tw: 10 })], [0.68, G(69, -10, 4, [24], [-22], [30, 118], [2, 108], { tw: -8 }), eo], [0.84, G(68, -8, 5, [26], [-24], [38, 138], [8, 122], { tw: 8 })], [1, G(60, -10, 8, [32], [-32], [-24, 74], [-52, 40], { tw: -26 })]],
  pre: [[0.6, LOWF(-9, { tw: -6 }), eo]],
  hits: [{ s: LOWF(-9, { tw: 4 }) }, { s: LOWF(-11, { tw: 6 }) }, { s: LOWF(-13, { tw: 8 }) },
    { s: G(60, 7, -4, [36], [-34], [86, 91], [-50, -20], { tw: -34, pt: -10 }) },
    { s: G(61, 11, -4, [30], [-34], [-66, -86], { hat: 1 }, { tw: 30, pt: 10 }) },
    { s: G(62, -4, 4, [26], [-30], [88, 91], [-78, -60], { tw: 30, pt: 14 }) },
    STEP(2), STEP(1), STEP(2), STEP(1), STEP(2)],
  last: { w: G(57, -4, 6, [46], [-24], [-34, 78], [-48, 66], { tw: -8 }), s: G(58, 12, -7, [48], [-34], [87, 91], [80, 93], { tw: 2 }), f: G(62, -22, 16, [46], [-26], [74, 146], [56, 150], { tw: 6 }), gun: 3 },
  fin: [[0.05, G(64, -17, 12, [42], [-24], [60, 138], [70, 160], { tw: 8 })], [0.12, G(67, -7, 2, [36], [-20], [36, 126], { hat: -1 }, { tw: 8 })], [0.17, G(67, -5, 6, [34], [-20], [34, 118], { hat: -1 }, { tw: 8 })], [0.24, G(68, 0, 4, [8], [-6, 12], [34, 116], [-10, 50], { pt: 12 })], [0.32, G(67, -2, 5, [-8], [30], [34, 118], [-34, 12], { pt: 12 })], [0.42, G(69, -4, 8, [16, 10], [16], [30, 112], HOL2, { pt: 14, tw: 8 })], [0.52, G(69, -4, 9, [24], [-14], HOL, BELT, { pt: 14, tw: 6 })], [0.66, G(69, -4, 4, [24], [-14], { hat: 1 }, BELT, { pt: 14, tw: 6 })], [0.8, G(68, -3, 13, [24], [-14], { hat: 1 }, BELT, { pt: 14, tw: 6 })], [1, G(68, -3, 13, [24], [-14], { hat: 1 }, BELT, { pt: 14, tw: 6 })]], tail: 42 };

/* ---------- Lv3 HIGH NOON ---------- */
const DUEL = G(66, -3, 13, [32], [-28], [24, 32], [-44, -28], { pt: 16, tw: 4 });
const NOON = { open: [[0.16, G(69, -2, 6, [22], [-16], [8, 24], [-66, -30], P0)], [0.34, DUEL], [0.86, DUEL], [1, { ...DUEL, hd: 15, a1u: 18, a1l: 34 }]],
  pre: [[0.42, { ...DUEL, hd: 15, a1u: 18, a1l: 34 }], [0.62, G(65, -1, 14, [32], [-28], [-28, 24], [-46, -30], { pt: 16, tw: 10 })]],
  hits: [{ s: G(62, 6, 4, [34], [-30], [56, 58], [-48, -26], { tw: 14 }), f: G(68, -4, 6, [30, 4], [-26], [70, 100], BACK, { tw: 16 }) },
    { s: G(73, -4, 4, [16], [-14], [88, 91], BACK, { tw: 24 }) }, { s: G(72, -10, 8, [22], [-12], [80, 96], [-56, -26], { tw: 30, pt: 14 }) }, { s: G(67, -1, 2, [34], [-28], [90, 91], [-44, -10], { tw: 18 }) }, { s: G(63, 6, -2, [40], [-34], [90, 91], [-66, -40], { tw: 26 }), f: G(68, 0, 4, [10, 16], [-16], [40, 90], [-20, 20], { tw: 0 }) },
    { s: G(69, -4, 5, [-24], [26], [20, 92], [-46, 8], { tw: -8 }) }, { s: G(66, -9, 8, [-26], [28], [26, 92], [-30, 20], { tw: 4 }) }, { s: G(63, -3, 4, [-28], [32], [22, 92], [4, 90], { tw: -6 }), gun: 1 }, { s: G(58, 5, -1, [-32], [38], [46, 94], [22, 92], { tw: 4 }), gun: 3, f: G(67, -2, 4, [12, 18], [18], [40, 120], [40, 110], { tw: -10 }) },
    { s: G(66, -14, 9, [38], [-24], [30, 146], [88, 91], { tw: -24 }), gun: 2 }, { s: G(63, -20, 13, [44], [-26], [86, 92], [10, 128], { tw: 22 }) }, { s: G(60, -14, 9, [46], [-30], [24, 150], [88, 91], { tw: -28 }), gun: 2 }, { s: G(52, -8, 6, [42], [-40], [18, 92], [-6, 92], { tw: 4 }), gun: 3 },
    { s: G(44, 4, 0, [40], [-42], [72, 98], [-60, -30], { tw: 16 }) }, { s: G(32, 3, 1, [34], [-44], [84, 92], [30, 40], { tw: 10 }) }, { s: G(31, -8, 8, [34], [-44], [80, 92], [-60, -24], { tw: 24 }) }],
  last: { w: G(70, -9, 12, [16], [-22], [44, 158], [-46, -6], { tw: 34, pt: 26 }), s: G(71, -9, 13, [30], [-26], [90, 90], [-84, -74], { tw: 62, pt: 44 }), gun: 1 },
  fin: [[0.15, G(71, -11, 13, [30], [-26], [92, 100], [-80, -70], { tw: 58, pt: 42 }), eo], [0.29, G(70, -7, 8, [26], [-22], [44, 150], [-56, -30], { tw: 24, pt: 20 })], [0.42, G(70, -5, 5, [22], [-18], [34, 118], BACK, { pt: 14, tw: 12 })], [0.53, G(69, -4, 10, [20], [-16], HOL, BELT, P0)], [0.62, G(69, -4, 10, [20], [-16], HOL, BELT, P0)], [0.76, G(69, -4, 4, [20], [-16], { hat: 1 }, BELT, P0)], [0.86, G(68, -3, 13, [20], [-16], { hat: 1 }, BELT, P0)], [1, G(68, -3, 13, [20], [-16], { hat: 1 }, BELT, P0)]], tail: 45 };

/* ---------- air Lv2 SILVER DOLLAR ---------- */
const COIN = { open: [[0.24, G(54, -8, 6, [26, 22], [-12, 6], HOL, { hat: 1 })], [0.48, G(56, -5, 10, [24, 26], [-10, 8], HOL, [-10, 60], { tw: 16 })], [0.7, G(56, -6, 12, [24, 26], [-10, 8], HOL, [30, 100], { tw: -16 })], [1, G(54, 0, 14, [24, 24], [-12, 6], HOL, [28, 84], { tw: -24 })]],
  pre: [[0.24, G(60, -12, -8, [24, 16], [-14, 2], [-28, 22], [84, 132], { tw: -26 }), eo], [0.5, G(58, -10, -10, [26, 12], [-20, 2], [-10, 70], [70, 120], { tw: -14 })], [0.82, G(44, -8, -8, [32], [-36], [60, 128], [36, 84], { tw: 6 })]],
  hits: [{ s: G(33, -10, -8, [34], [-40], [126, 128], [-30, 20], { tw: 12 }) }, { s: G(32, -18, -4, [36], [-42], [124, 128], { h: [-44, 14] }, { tw: 18 }) }, { s: G(36, -6, -10, [36], [-40], [96, 136], [-66, -40], { tw: 26 }), f: G(54, -8, -6, [30], [-30], [80, 140], [-40, 0]) },
    { s: G(72, -6, -10, [16], [-14], [14, 126], BELT, { tw: 14, pt: 14 }) }, { s: G(69, -14, -4, [28], [-14], [22, 126], BACK, { tw: -8, pt: 14 }) }, { s: G(73, 3, -18, [12], [-22], [128, 128], [-70, -60], { tw: 40, pt: 20 }), f: G(58, -12, -6, [36, 6], [-28], [70, 140], [-30, 20]) },
    { s: G(54, -24, 2, [54], [-26], [122, 127], [-54, -20], { tw: 14 }) }, { s: G(49, -32, 8, [60], [-28], [40, 128], [-40, 30], { tw: -6 }) }, { s: G(45, -37, 12, [64], [-30], [126, 128], [-90, -70], { tw: 32 }) }],
  last: { w: G(66, 4, -4, [18], [-16], [-24, 40], [-10, 80], { tw: -20 }), s: G(69, -17, -6, [36], [-30], [127, 127], [-66, -46], { tw: 36, pt: 20 }), gun: 1 },
  fin: [[0.1, G(69, -16, -5, [35], [-29], [124, 134], [-62, -40], { tw: 34, pt: 20 }), eo], [0.19, G(68, -12, 2, [32], [-26], [80, 150], [-50, -20], { tw: 26, pt: 14 })], [0.32, G(68, -3, 16, [26], [-20], [30, 120], BELT, { pt: 14, tw: 12 })], [0.46, G(68, -3, 16, [24], [-18], [30, 112], BELT, { pt: 14, tw: 10 })], [0.58, G(69, -4, 12, [22], [-16], HOL, BELT, P0)], [0.72, G(68, -4, 10, [24], [-16], { hat: 1 }, BELT, { pt: 16, tw: 4 })], [0.78, G(68, -4, 10, [24], [-16], { hat: 1 }, BELT, { pt: 16, tw: 4 })], [0.86, G(67, -9, 3, [30], [-16], [70, 118], BELT, { pt: 16, tw: 10 }), eo], [1, G(67, -9, 3, [30], [-16], [68, 116], BELT, { pt: 16, tw: 10 })]], tail: 40 };

/* ---------- air Lv3 SUNDOWN LASSO: the back hand is the rope hand ---------- */
const TUG = (H, t, f1, f2, a1, a2, x) => ({ w: G(H + 5, t + 11, 2, [f1[0] - 4], f2, [a1[0] - 26, a1[1] + 22], [a2[0] + 34, a2[1] + 22], x), s: G(H, t, 6, f1, f2, a1, a2, x), gun: 1 });
const LASSO = { open: [[0.25, G(54, -4, 10, [24, 24], [-14, 6], HOL, HOL2, { tw: 10 })], [0.5, G(56, -8, 6, [26, 26], [-12, 8], [-10, 40], [-70, -20], { tw: 20 })], [0.75, G(58, -8, 4, [26, 22], [-16, 4], [6, 44], [176, 190], { tw: 10 })], [1, G(58, -6, 4, [26, 20], [-18, 4], [8, 46], [182, 172], { tw: -4 })]],
  pre: [[0.4, G(58, -5, 4, [28, 10], [-24, 2], [10, 50], [180, 180], { tw: 4 })], [0.62, G(54, -12, 7, [32], [-34], [20, 70], [192, 206], { tw: 20 })], [0.92, G(50, 11, -2, [42], [-36], [30, 84], [100, 96], { tw: -22 })]],
  hits: [{ s: G(50, 9, 0, [46], [-36], [84, 92], [50, 82], { tw: -10 }) },
    TUG(56, -13, [42], [-30], [86, 92], [-22, 64], { tw: 12 }), TUG(52, -17, [46], [-30], [84, 93], [-38, 46], { tw: 18 }), TUG(55, -11, [44], [-32], [40, 94], [-20, 74], { tw: 4 }), TUG(47, -21, [52], [-28], [88, 92], [-54, 26], { tw: 26 }),
    { ...TUG(36, -5, [36], [-40], [78, 94], [-10, 60], { tw: 8 }), w: G(48, 6, 0, [40], [-36], [40, 120], [20, 80]) }, TUG(33, -12, [38], [-42], [82, 93], [-34, 40], { tw: 16 }), TUG(33, -4, [36], [-42], [26, 94], [-16, 70], { tw: -4 }), TUG(32, -18, [42], [-42], [86, 92], [-56, 20], { tw: 24 }),
    { ...TUG(66, -9, [30], [-26], [88, 92], [-24, 140], { tw: 20 }), w: G(56, 8, 0, [34], [-34], [30, 110], [30, 100]) }, TUG(63, -14, [36], [-26], [24, 93], [-30, 132], { tw: 10 }), TUG(60, -17, [42], [-26], [86, 92], [-34, 128], { tw: 26 }), TUG(64, -8, [-26], [32], [84, 93], [-20, 72], { tw: 4 }), TUG(54, -20, [50], [-30], [88, 92], [-60, 0], { tw: 30 })],
  last: { w: G(48, 14, -4, [40], [-38], [-10, 84], [56, 84], { tw: -24 }), s: G(56, -23, 9, [54], [-34], [92, 93], [-62, -24], { tw: 30 }), gun: 1 },
  fin: [[0.12, G(57, -24, 11, [53], [-34], [92, 102], [-62, -26], { tw: 30 }), eo], [0.23, G(62, -17, 10, [44], [-30], [80, 146], [-54, -14], { tw: 24 })], [0.32, G(68, -8, 6, [30], [-24], [36, 142], [-46, 0], { tw: 14 })], [0.44, G(69, -6, 5, [24], [-20], [32, 116], BELT, { pt: 14, tw: 10 })], [0.56, G(69, -4, 9, [20], [-16], HOL, BELT, P0)], [0.72, G(67, -9, -4, [30], [-18], [-46, 32], [-50, 28], { pt: 16 })], [1, G(67, -9, -4, [30], [-18], [-46, 32], [-50, 28], { pt: 16 })]], tail: 42 };
const SUP = { hail: HAIL, noon: NOON, coin: COIN, lasso: LASSO }, IDS = { jeBarrage: 'hail', jeNoon: 'noon', jeLv2Air: 'coin', jeLv3Air: 'lasso' };
for (const k in SUP) SUP[k].mod = supMod(k);
S.sup({ jeBarrage: HAIL, jeNoon: NOON, jeLv2Air: COIN, jeLv3Air: LASSO });

/* ---------- air attacks ---------- */
const lead = f => { const L = f.jfl || [], F = L[L.length - 1]; return F && game.frame - F.fr < 24 ? F : null; };
const airMod = (amp, off = 0) => (q, e, p, i, P) => { const f = e.f; if (i < 0) return q; const h = P.hits[Math.min(i, P.hits.length - 1)], H = P.at(e), a = e.t - H[i], F = lead(f), s = since(e, i);
  if (F && !off && a < 5) { const A = Math.atan2(F.vy, Math.abs(F.vx)) / RAD, k = ss((5 - a) / 3); each(guns(h), n => { const w = F.two && guns(h) === 3 ? (n === 1 ? 0 : -9) : 0; turnArm(q, n, 90 + clamp(A, -80, 60) + w, k); }); }
  kickUp(q, e, h, a, a < 0.5 ? s : 0, 12, amp); if (e.y <= 4) q.hu = hipFor(q); return q; };
const at0 = e => [e.S], READY = G(71, 3, -3, [16, 0], [-22, 6], [24, 96], [-34, 10], { tw: 8 });
const AIR = {
  /* U: laid back in the air like in a chair, one shot past her own boots */
  'Air Hip Shot': { at: at0, pre: [[0.45, G(52, 6, 4, [20, 32], [-2, 22], [-20, 70], [-44, 0], { tw: -14 })]], hits: [{ s: G(68, -29, 14, [54, 46], [40, 24], [84, 58], [-84, -62], { tw: 14 }) }], fin: [[0.35, G(56, -20, 10, [44, 22], [22, 8], [60, 120], [-50, -10], { tw: 10 })], [0.85, READY]], mod: airMod(1.2) },
  /* I: knees up to her belt, both guns between them */
  'Air Twin Shot': { at: at0, pre: [[0.45, G(54, -8, 8, [22, 24], [-6, 12], [-30, 84], [-46, 74], { tw: 0 })]], hits: [{ s: G(60, -10, 4, [58, 24], [6, -8], [34, 60], [22, 50], { tw: 6 }), gun: 3 }], fin: [[0.35, G(60, -6, 5, [42, 14], [-4, -10], [60, 124], [40, 116])], [0.85, READY]], mod: airMod(1.2) },
  /* J: hangs over sideways, the gun hip low, one leg stretched out behind her */
  'Air Shot': { at: at0, pre: [[0.45, G(54, 12, -2, [22, 28], [-8, 20], [-40, 50], [-20, 60], { tw: -20 })]], hits: [{ s: G(60, 32, -26, [22, 22], [-66, 30], [-24, 56], [-96, -70], { tw: 22 }) }], fin: [[0.4, G(58, 18, -14, [18, 16], [-36, 20], [10, 96], [-70, -30], { tw: 12 })], [0.85, READY]], mod: airMod(1) },
  /* K: one gun, a turn of the shoulders, the other gun */
  'Air Double Shot': { at: e => [e.S, e.S + 7], pre: [[0.45, G(54, -6, 6, [24, 30], [-4, 16], [-34, 76], [20, 110], { tw: -26 })]], hits: [{ s: G(57, -22, 10, [46, 26], [4, 26], [58, 60], [-30, 96], { tw: 28 }), gun: 1 }, { w: G(58, -4, 0, [34, 22], [-14, 8], [30, 120], [-20, 90]), s: G(67, 3, -4, [36, 24], [-32, 0], [6, 128], [68, 58], { tw: -30 }), gun: 2 }], fin: [[0.4, G(56, 6, -4, [14, 14], [-22, 8], [20, 110], [50, 104], { tw: -14 })], [0.85, READY]], mod: airMod(1) },
  /* down + U: bent over the drop, both barrels straight down, boots drawn up behind her */
  'Rain of Lead': { at: at0, pre: [[0.5, G(56, -10, 8, [22, 28], [-4, 16], [70, 150], [40, 140], { tw: 6 })]], hits: [{ s: G(62, 32, -26, [20, 20], [-58, 38], [22, 12], [2, 8], { tw: 10 }), gun: 3 }], fin: [[0.2, G(60, 24, -18, [20, 14], [-46, 26], [40, 60], [10, 50], { tw: 4 })], [0.55, G(58, 2, 0, [20, 14], [-22, 12], [30, 110], [-40, 0], { tw: 8 })], [0.92, READY]], mod: (q, e, p, i, P) => { if (i >= 0) { const a = e.t - e.S; if (a < 8) { const z = Math.sin(a * 2.4) * 5; q.a1l += z; q.a2l -= z; q.t -= Math.abs(z) * 0.4; } if (e.y <= 4) q.hu = hipFor(q); } return q; } },
  /* down + K: drops on them behind her gun, the free arm and the coat stream up */
  'Dive Shot': { at: at0, pre: [[0.5, G(54, -14, 10, [28, 34], [2, 22], [-30, 70], [-10, 60], { tw: -20 })]], hits: [{ s: G(66, 22, -16, [24, 0], [-62, 34], [40, 38], [-128, -112], { tw: 26 }) }], fin: [[0.5, G(58, 16, -12, [20, 6], [-34, 22], [44, 60], [-96, -76], { tw: 18 })], [0.95, READY]], mod: airMod(1, 1) },
  /* back back + K: over in a tight ball, opens laid back and puts it off the boards */
  'Ricochet Dive': { at: at0, pre: [[0.2, G(48, 26, 6, [20, 26], [-2, 20], [40, 120], [34, 126])], [0.8, G(48, 28, 8, [20, 28], [0, 22], [40, 124], [34, 130])]], hits: [{ s: G(58, -27, 14, [50, 38], [16, 10], [42, 40], [-104, -88], { tw: 26 }) }], fin: [[0.2, G(58, -20, 10, [44, 28], [6, 8], [66, 110], [-80, -50], { tw: 18 })], [0.5, G(58, -4, 4, [26, 14], [-16, 6], [34, 118], [-66, -30], { tw: 8 })], [0.92, READY]], mod: airMod(1.3, 1) } };
AIR['Air Fan'] = AIR['Air Twin Shot'];
for (const n of Object.keys(AIR)) { const P = AIR[n], m = P.mod; if (!P.own) { P.own = 1; P.mod = (q, e, p, i) => m(q, e, p, i, P); } }
S.air(AIR);
S.jump({ up: G(66, 3, 0, [26, 30], [-18, -6], [-40, 10], { hat: 1 }, { tw: 10 }), top: G(60, -11, 8, [42, 24], [-10, 0], [-30, 24], { hat: 1 }, { tw: 8 }), fall: G(71, 2, 0, [20, 0], [-20, 8], [-54, -14], { hat: 1 }, { tw: 6 }), land: G(42, 12, -2, [28], [-30], [-50, -6], { hat: 1 }, { tw: 8 }) });

/* ---------- guns in the leather, on the finger, and the coat ---------- */
/* a = frames since the last shot; u = share of the banner */
const spun = (a, x, y, n) => a > x && a < y ? Math.PI * 2 * n * ss((a - x) / (y - x)) : null;
const HANDS = { hail: (T, a, u) => ({ one: a > 30, leather: u != null && u < 0.6 || a > 42, spin: u != null ? spun(u, 0.62, 0.9, 2) : spun(a, 16, 38, 2) }),
  noon: (T, a, u, S) => ({ one: a < -60 || a > -23, leather: T < S * 0.68 || a > 40, spin: a > -8 && a < -3 ? spun(a, -8, -3, 1) : spun(a, 17, 35, 2) }),
  coin: (T, a, u, S) => ({ one: true, leather: T < S * 0.45 || a > 38, spin: spun(a, 16, 34, 2) }), lasso: (T, a, u, S) => ({ one: true, leather: T < S * 0.5 || a > 41, spin: spun(a, 18, 38, 2) }) };
/* a turn on the heel between two shots */
const TURN = { hail: (t, H) => Math.PI * (ss((t - H[3] - 1) / 3) + ss((t - H[4] - 1) / 3)), coin: (t, H) => Math.PI * (ss((t - H[8] - 4) / 4) + ss((t - H[8] - 8) / 4)) };
const coat = (f, tr, lf, k) => { const v = f.jv || (f.jv = { tr: 0, lf: 0, vt: 0, vl: 0, fr: -1 }); if (v.fr === game.frame) return; v.fr = game.frame; if (k) { v.vt += 6 * k; v.vl += 5 * k; } v.vt = (v.vt + (tr - v.tr) * 0.16) * 0.76; v.vl = (v.vl + (lf - v.lf) * 0.18) * 0.74; v.tr += v.vt; v.lf += v.vl; };
/* no snap when one thing ends and the next begins (stand, take-off, attack, landing): the arms and legs travel for a few pictures */
const KEYS = ['t', 'c', 'hd', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l', 'tw', 'pt'], OKS = { stand: 1, jump: 1, land: 1, attack: 1 };
const soft = (e, q, m) => { if (!q) return q; const f = e.f, tag = f.state + (e.mv ? e.id || e.label : ''), fr = game.frame; let r = q;
  if (m.sq && fr - m.sf <= 1 && fr >= m.sf && OKS[f.state] && OKS[m.ss]) { if (m.tag !== tag && fr !== m.sf && (e.air || e.sup || m.air || f.state === 'land' || m.ss === 'land')) { m.from = m.sq; m.fs = fr; m.fn = e.mv && !e.sup ? 5 : 8; }
    const k = m.from ? (fr - m.fs + 1) / (m.fn + 1) : 1; if (k < 1) { const w = ss(k); r = { ...q }; for (const n of KEYS) if (q[n] != null && m.from[n] != null) r[n] = mix(m.from[n], q[n], w); if (e.y <= 0) r.hu = hipFor(r); else if (q.hu != null) r.hu = Math.max(q.hu, hipFor(r) - e.y / Z); } else m.from = null; } else m.from = null;
  m.tag = tag; m.ss = f.state; m.sf = fr; m.sq = r; m.air = e.air; return r; };
{ const b = LOOK.gunman.pose; LOOK.gunman.pose = function (e, p) { const q = b.apply(this, arguments), f = e.f, m = own(f), K = kit.mem(f), kind = e.mv && e.sup ? IDS[e.id] : null, mine = K.own === game.frame;
  if (kind && mine) { const H = (e.mv.kHits || []).map(h => h.su - 1 + e.S - (e.mv.startup || 0)), L = H[H.length - 1], sf = game.superFlash && game.superFlash.f === f ? game.superFlash : null, u = sf ? clamp(1 - (sf.t - 1) / Math.max(1, (sf.max || 45) - 1), 0, 1) : null, h = HANDS[kind](e.t, e.t - L, u, e.S);
    m.kind = kind; m.end = game.frame; m.a = e.t - L; m.jm = { fr: game.frame, one: h.one, spin: h.leather ? null : h.spin }; m.leather = h.leather ? game.frame : -1; f.jq = {}; f.jm = m.jm;
    const T = TURN[kind]; m.turn = T && !u && u !== 0 ? T(e.t, H) % (Math.PI * 2) : 0; m.tf = game.frame; f.joff = m.off; f.jback = m.turn && Math.cos(m.turn) < 0 ? 1 : 0;
    const shot = H.includes(e.t) && m.shot !== e.t; if (shot) m.shot = e.t; if (e.t < 2) m.shot = -1; const still = kind === 'noon' && e.t < e.S || e.t > L + 14; const blown = e.t >= L && e.t < L + 12; coat(f, blown ? 78 : m.turn ? 64 : still ? 4 + Math.sin(e.fr * 0.07) * 4 : e.y > 60 ? 18 : 26 + Math.sin(e.fr * 0.2) * 7, blown ? 46 : m.turn ? 52 : still ? 2 : e.y > 60 ? 40 : 18 + Math.sin(e.fr * 0.27) * 6, shot ? 1 : m.turn ? 0.8 : 0); }
  else if (!e.mv && mine && m.kind && e.state === 'stand') { const a = m.a + game.frame - m.end, h = HANDS[m.kind](999, a, null, 0); f.jq = {}; f.jm = { fr: game.frame, one: h.one, spin: h.leather ? null : h.spin }; m.leather = h.leather ? game.frame : -1; m.gunOut = !h.leather ? game.frame : -1; coat(f, 5, 1, 0); }
  else { if (e.mv || e.state !== 'stand') m.kind = null; if (mine && e.air) { f.jq = {}; const two = e.mv && /Twin|Double|Rain|Fan/.test(e.label), n = e.mv && /Double/.test(e.label) ? 0 : 1; f.jm = { fr: game.frame, one: !two && !!n, spin: null }; const v = e.vy || 0; coat(f, e.mv ? 18 : e.vx > 0 ? 24 : 8, v > 2 ? 16 : v > -5 ? 32 : 50, 0); } }
  return soft(e, q, m); }; }
{ const b = drawGunman; drawGunman = function (J, C, o) { const f = LKF_NOW, m = f && f.key === 'gunman' && OWN.get(f); if (m && m.leather === game.frame) return b.call(this, J, C, { ...o, gunOut: false }); if (m && m.gunOut === game.frame) return b.call(this, J, C, { ...o, gunOut: true }); return b.apply(this, arguments); }; }
/* the old rocking, swaying and spinning of the two ground supers is not drawn; her own turn is */
const sup = f => f && f.key === 'gunman' && f.state === 'attack' && f.move && f.move.super && IDS[f.move.id];
{ const b = drawFighter; drawFighter = function (f) { if (!sup(f)) { const w = f && f.key === 'gunman' && OWN.get(f), o = w && w.off ? w.off * Math.pow(0.6, game.frame - w.tf) : 0; if (Math.abs(o) < 1 || o !== o) { if (f && f.key === 'gunman') f.joff = 0; return b.apply(this, arguments); } f.joff = 0; ctx.save(); ctx.translate(o * f.facing, 0); try { return b.apply(this, arguments); } finally { ctx.restore(); } } const m = f.move, r = m.kRot, h = m.kSpinH, w = own(f), a = w.tf >= game.frame - 1 && w.turn || 0, dx = f.animDX; m.kRot = m.kSpinH = null; f.animDX = 0; ctx.save(); if (w.tf >= game.frame - 1) ctx.translate(w.off * f.facing, 0);
  if (a) { let c = Math.cos(a); if (Math.abs(c) < 0.5) c = c < 0 ? -0.5 : 0.5; ctx.translate(f.x, 0); ctx.scale(c, 1); ctx.translate(-f.x, 0); } try { return b.apply(this, arguments); } finally { ctx.restore(); m.kRot = r; m.kSpinH = h; f.animDX = dx; } }; }
for (const n of ['bg', 'fx']) { const b = LOOK.gunman[n]; LOOK.gunman[n] = function (e) { const d = sup(e.f) && (e.f.animDX || 0) - (e.f.joff || 0) * e.d; if (!d) return b.apply(this, arguments); ctx.save(); ctx.translate(-d * e.d, 0); try { return b.apply(this, arguments); } finally { ctx.restore(); } }; }
/* her shadow is under her boots */
{ const b = drawShadow; drawShadow = function (x, y, s) { for (const f of fighters) if (f.key === 'gunman' && f.joff && x === f.x) x += f.joff * f.facing; return b.call(this, x, y, s); }; }
/* the hat off her head: the same hat, drawn a little higher, her hair under it */
const NOHAT = 'rgba(0,0,0,0)', offHead = f => { const m = f && f.key === 'gunman' && f.state === 'attack' && OWN.get(f); return m && m.hat && game.frame - m.hatF <= 1 ? m.hat : null; };
{ const b = drawGunman; drawGunman = function (J, C, o) { const h = offHead(LKF_NOW); if (!h) return b.apply(this, arguments); b.call(this, J, { ...C, hat: NOHAT, hatB: NOHAT, band: NOHAT }, o); if (LKF_NOW.jdk === game.frame && !(o && o.tint)) C = { ...C, hair: '#1a0906', hat: '#1a0906', hatB: '#1a0906', band: '#1a0906' }; const g = ctx; g.save(); g.translate(J.head[0], J.head[1]); g.rotate(-Math.atan2(J.td[0], J.td[1])); g.fillStyle = C.hair; g.beginPath(); g.arc(-0.8, 1.4, 11.8, Math.PI * 0.2, Math.PI * 1.22); g.closePath(); g.fill(); { const z = Math.sin(game.frame * 0.35) * 2; g.beginPath(); g.moveTo(-8, 8); g.quadraticCurveTo(-20, 8 + z, -27, 1 + z * 1.5); g.quadraticCurveTo(-19, 1 + z, -9, -3); g.closePath(); g.fill(); }
  g.translate(-h[1], h[0]); g.rotate(h[2] * RAD); g.fillStyle = C.hatB; g.beginPath(); g.ellipse(1, 8, 21, 4, -0.05, 0, Math.PI * 2); g.fill(); g.fillStyle = C.hat; g.beginPath(); g.moveTo(-10, 8); g.quadraticCurveTo(-11, 22, -2, 21); g.quadraticCurveTo(1, 18, 4, 21); g.quadraticCurveTo(12, 22, 11, 8); g.closePath(); g.fill(); g.fillStyle = C.band; g.fillRect(-10, 8, 21, 3); g.restore(); }; }
{ const b = COSTUME.gunman; COSTUME.gunman = function (J, C, o) { const h = offHead(LKF_NOW); return b.call(this, h ? { ...J, head: [J.head[0] - h[1], J.head[1] + h[0]] } : J, C, o); }; }
})();
