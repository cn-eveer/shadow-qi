'use strict';
/* JESSE's specials: BLACK POWDER (1.8.8, the owner's pick). Hard cut muzzle fire and thick curled gun smoke, born at her own muzzle, at the stick or where the shot strikes the floor, and only going forward; nothing behind her.
   Every special is its own shape of it: Fan the Hammer = three stars, Quick Draw = one long tongue, Roll Shot = a low star that rolls along the floor, Jump Shot = two tongues that meet in a V, Dynamite = a wide crown on the floor,
   Breech Lance = both barrels at once, Backflip Shot = a chain of puffs along the line, Showdown = smoke creeping round her boots, then a forked blast, Sky Shot = powder that bursts up out of the floor.
   DRAWING ONLY: frames, shots, hit area and damage are the game's. The front of every picture is the REAL bullet (or where it ended), so nothing arrives before the hit.
   u = frames since the shot left the barrel (a hit pause holds it). */
(() => {
const { clamp, mix, eo, ss, rnd, RAD } = LK, { lin, near, above, at, tube, fp, S } = SP;
const pol = (p, a, L) => [p[0] + Math.cos(a * RAD) * L, p[1] + Math.sin(a * RAD) * L];
const edge = (Q, w, col) => { ctx.lineJoin = 'miter'; ctx.miterLimit = 3; ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(Q); };
const poly = (Q, pts) => { pts.forEach((p, i) => i ? Q.lineTo(p[0], p[1]) : Q.moveTo(p[0], p[1])); Q.closePath(); return Q; };
const which = (l, id) => /Fan the Hammer/.test(l) ? 'fan' : /^Quick Draw/.test(l) ? 'quick' : /^Roll Shot/.test(l) ? 'roll' : /^Jump Shot/.test(l) ? 'jump' : /^Dynamite/.test(l) ? 'dyna' : /^Breech Lance/.test(l) ? 'lance' : /^Backflip Shot/.test(l) ? 'flip' : /^Showdown$/.test(l) ? 'show' : id === 'gnDraw' || l === 'Draw!' ? 'draw' : /^Sky Shot/.test(l) ? 'sky' : null;
if (typeof TELL_MOVE !== 'undefined') TELL_MOVE.gunman = { ...TELL_MOVE.gunman, 'Fan the Hammer': '', 'Quick Draw': '', 'Roll Shot': '', 'Jump Shot': '', 'Dynamite': '', 'Backflip Shot': '', 'Sky Shot': '' }; /* (her own wind-ups below say it) */

/* ================= the shot: when it left, where it is ================= */
const FIRE = { fan: 2, quick: 0, roll: 4, jump: 3, dyna: 0, lance: 0, flip: 0, show: 0, draw: 0, sky: 0 }, NOSHOT = { lance: 1, dyna: 1, show: 1, draw: 1 };
const age = (e, fr) => game.frame - fr;
const shot = e => { const T = e.f.jtr || []; for (let i = T.length - 1; i >= 0; i--) { const a = age(e, T[i].fr); if (a >= 0 && a <= e.t - e.S + 1) return T[i]; } return null; };
const clock = (e, n) => { const s = NOSHOT[n] ? null : shot(e); return s ? age(e, s.fr) : Math.min(e.t - e.S - FIRE[n], NOSHOT[n] ? 999 : -0.01); };
const own = (e, x) => (x - e.X) * e.d;
/* the front of the picture: the bullet itself; once it has landed, the spot on the opponent's front where it struck (kept, however they slide) */
const front = (e, n, d = 16, L = 170) => { const f = e.f, s = NOSHOT[n] ? null : shot(e); if (f.cdMv !== e.mv) { f.cdMv = e.mv; f.cdH = null; }
  if (e.hit > 0) { if (!f.cdH) f.cdH = { x: e.X + (s ? Math.min(own(e, s.p.x), Math.max(14, e.dist - d)) : near(e, d, 20, L)) * e.d, y: s ? s.p.y : null }; return [own(e, f.cdH.x), f.cdH.y]; }
  return s ? [n === 'jump' || n === 'flip' ? own(e, s.p.x) + 6 : Math.min(own(e, s.p.x) + 6, Math.max(14, e.dist - 6)), Math.max(2, s.p.y)] : [near(e, d, 20, L), null]; };
/* the muzzles, turned with her while she somersaults */
const turned = e => { const f = e.f, J = e.J; if (!(f.flipT > 0)) return J; const r = -(1 - f.flipT / (f.flipMax || 20)) * Math.PI * 2, c = Math.cos(r), s = Math.sin(r), [hx, hy] = J.hip, R = p => { const x = p[0] - hx, y = p[1] - hy; return [hx + x * c - y * s, hy + x * s + y * c]; }; return { h1: R(J.h1), e1: R(J.e1), h2: R(J.h2), e2: R(J.e2) }; };
const barrel = (h, l, n = 22) => { const a = Math.atan2(h[1] - l[1], h[0] - l[0]) / RAD, m = pol(h, a, n); return [m[0], m[1] + 2, a]; };
const guns = e => { const J = turned(e), a = barrel(J.h1, J.e1), b = barrel(J.h2, J.e2); return a[0] >= b[0] ? [a, b] : [b, a]; };

/* ================= her body: a coil, a committed shot, the recoil through the whole frame ================= */
const FT = (a, b) => [[a, 0], [b, 0]], P3 = {
  fan: [[-13, S(56, 12, -8, ...FT(34, -38), [16, 70], [26, 82])], [-9, S(47, 20, -12, ...FT(44, -50), [18, 66], [30, 84])], [-3, S(44, 24, -14, ...FT(50, -54), [22, 70], [34, 92])], [-0.6, S(52, 8, -6, ...FT(54, -50), [60, 92], [40, 106])],
    [0, S(52, 2, -2, ...FT(54, -52), [60, 93], [30, 106])], [1.5, S(50, -8, 4, ...FT(55, -56), [50, 104], [44, 116])], [3, S(50, 4, -4, ...FT(55, -56), [60, 91], [30, 104])], [4.5, S(49, -9, 5, ...FT(55, -58), [50, 105], [44, 117])], [6, S(49, 5, -4, ...FT(55, -58), [61, 90], [28, 102])],
    [9, S(50, -17, 10, ...FT(55, -60), [38, 122], [18, 96])], [16, S(54, -14, 8, ...FT(48, -52), [40, 116], [16, 84])]],
  quick: [[-13, S(63, -8, 6, ...FT(20, -26), [12, 74], [-6, 80])], [-8, S(56, 6, 0, ...FT(34, -40), [2, 70], [30, 86])], [-2, S(50, 14, -8, ...FT(44, -50), [-2, 72], [36, 94])], [0, S(60, 2, -2, ...FT(50, -44), [62, 114], [-22, 86])],
    [2, S(58, -9, 6, ...FT(48, -48), [50, 128], [-32, 92])], [6, S(58, -13, 9, ...FT(46, -50), [36, 142], [-30, 88])], [12, S(62, -7, 5, ...FT(38, -42), [48, 118], [-12, 78])], [20, S(66, -3, 3, ...FT(28, -32), [34, 96], [2, 74])]],
  roll: [[-1.6, S(38, 26, -16, ...FT(46, -46), [40, 56], [24, 54])], [0, S(41, 4, -2, ...FT(46, -60), [37, 72], [24, 60])], [2.5, S(42, -14, 8, ...FT(48, -62), [30, 88], [16, 56])], [7, S(42, -10, 6, ...FT(48, -62), [36, 80], [18, 54])], [14, S(48, 2, 0, ...FT(48, -50), [42, 78], [20, 62])]],
  jump: [[-17, S(40, 24, -12, ...FT(30, -34), [10, 60], [0, 58])], [-13, S(60, 14, -4, [26, 22], [-22, 2], [22, 84], [10, 78])], [-6, S(60, 26, -10, [28, 34], [4, 24], [26, 72], [18, 66])], [-1.5, S(60, 10, -6, [30, 22], [-20, 14], [34, 104], [24, 108])],
    [0, S(60, 26, -12, [34, 18], [-38, 12], [52, 58], [42, 52])], [2, S(60, 6, 0, [40, 24], [-30, 8], [60, 88], [52, 82])], [6, S(60, 4, 2, [36, 18], [-26, 8], [54, 78], [44, 72])], [14, S(60, 8, 0, [24, 4], [-18, 2], [44, 78], [34, 72])], [17.5, S(42, 22, -10, ...FT(38, -40), [38, 62], [-14, 66])], [22, S(50, 12, -6, ...FT(34, -36), [36, 72], [-4, 66])]],
  dyna: [[-13, S(62, 4, -8, ...FT(24, -28), [30, 92], [22, 84])], [-9, S(58, 10, -14, ...FT(28, -32), [32, 94], [26, 88])], [-5, S(56, -22, 14, [38, 14], [-34, 0], [-12, 146], [44, 98])], [-2.5, S(54, -26, 16, [44, 22], [-36, 0], [-24, 140], [50, 100])], [0, S(50, 18, -6, ...FT(54, -46), [44, 140], [-14, 80])],
    [2.5, S(44, 38, -20, ...FT(58, -54), [58, 62], [-30, 82])], [8, S(46, 32, -16, ...FT(56, -52), [48, 58], [-26, 78])], [15, S(56, 4, -2, ...FT(36, -36), [26, 74], [-2, 72])], [21, S(42, -4, -12, ...FT(40, -44), [26, 132], [-6, 66])], [34, S(41, -6, -14, ...FT(40, -46), [27, 131], [-8, 66])], [40, S(48, -8, 4, ...FT(34, -42), [30, 116], [-2, 70])]],
  lance: [[-13, S(58, 0, 0, ...FT(26, -34), [18, 76], [2, 72])], [-9, S(50, -12, 8, ...FT(30, -50), [10, 74], [-6, 68])], [-3, S(40, 6, -2, ...FT(36, -62), [2, 66], [-12, 62])], [0, S(41, 32, -18, ...FT(70, -68), [68, 84], [50, 78])], [2, S(42, 26, -14, ...FT(68, -70), [60, 92], [44, 86])],
    [8, S(50, -22, 14, [54, 6], [-54, 0], [40, 124], [20, 112])], [16, S(54, -18, 12, ...FT(44, -50), [40, 116], [16, 96])]],
  flip: [[-14, S(38, -10, 6, ...FT(34, -30), [26, 60], [16, 56])], [-10, S(60, -8, 4, [30, 26], [16, 14], [30, 88], [20, 84])], [-4, S(60, 22, -8, [26, 38], [10, 32], [24, 72], [16, 70])], [-1, S(60, 14, 8, [34, 20], [14, 26], [10, 62], [2, 80])], [0, S(60, 16, 10, [36, 14], [12, 24], [4, 52], [-6, 78])],
    [3, S(60, 14, -8, [32, 20], [-24, 6], [44, 62], [-24, 96])], [6, S(60, -2, 2, [36, 26], [-18, 6], [54, 88], [-30, 92])], [10, S(60, 2, 0, [30, 12], [-20, 2], [44, 82], [-26, 86])], [12.5, S(38, 20, -8, ...FT(44, -44), [40, 60], [-36, 82])], [18, S(46, 8, -2, ...FT(38, -40), [36, 72], [-18, 72])]],
  show: [[0, S(66, -2, 2, ...FT(20, -26), [12, 76], [-4, 76])], [3, S(58, -9, 7, ...FT(32, -38), [13, 67], [-16, 74])], [13, S(56.5, -7, 6, ...FT(32, -38), [15, 68], [-17, 73])], [23, S(58, -9, 7, ...FT(32, -38), [13, 67], [-16, 74])], [30, S(66, 2, 0, ...FT(20, -26), [12, 74], [2, 74])]],
  draw: [[-14, S(57, -8, 7, ...FT(32, -38), [13, 67], [-14, 74])], [-3, S(47, 14, -8, ...FT(44, -48), [2, 66], [-8, 66])], [-1, S(47, 16, -8, ...FT(48, -50), [10, 66], [-2, 66])], [0, S(48, 14, -8, ...FT(58, -56), [66, 90], [54, 82])], [2, S(48, -4, 4, ...FT(56, -60), [54, 106], [44, 96])], [7, S(52, -18, 12, ...FT(52, -56), [38, 126], [26, 116])], [15, S(58, -8, 6, ...FT(40, -44), [36, 108], [14, 88])]],
  sky: [[-16, S(48, 16, -8, ...FT(34, -36), [34, 76], [16, 66])], [-10, S(38, 2, 2, ...FT(40, -46), [30, 70], [4, 60])], [-3, S(35, -4, 5, ...FT(44, -50), [22, 68], [-2, 58])], [0, S(34, 26, -12, ...FT(50, -52), [66, 56], [26, 52])], [2, S(36, 12, -4, ...FT(50, -54), [60, 78], [22, 54])], [6, S(39, -6, 8, ...FT(48, -54), [44, 102], [16, 56])], [16, S(42, 4, 2, ...FT(42, -46), [42, 84], [16, 60])]] };
const hold = { fan: [-13, 15], quick: [-13, 20], roll: [-3.2, 14], jump: [-17, 24], dyna: [-13, 40], lance: [-13, 15], flip: [-14, 19], show: [0, 27], draw: [-14, 15], sky: [-16, 17] };
const pose = n => (e, p) => { const u = clock(e, n), [a, b] = hold[n], k = ss(lin(u, a, a + 3)) * (1 - ss(lin(u, b, b + 9))); return k <= 0 ? p : k >= 1 ? LK.keys(P3[n], u) : LK.lerpP(p, LK.keys(P3[n], u), k); };

/* ================= powder ================= */
const M = SP.mat({ rim: '#fff3df', lit: '#ddcfc4', base: '#a3949b', hot: '#fff6d6', acc: '#ff7a1f' }), FL = ['#5e1712', '#ee4f16', '#ffb52e', '#ffeb9c', '#fffdf2'], EDG = '#3a2733', DK = '#6d5c69';
/* one silhouette in four heats, dark edge: mk(k) = the outline shrunk to k */
const fire = mk => { edge(mk(1), 5, FL[0]); [1, 0.72, 0.44, 0.24].forEach((k, i) => { ctx.fillStyle = FL[i + 1]; ctx.fill(mk(k)); }); };
/* a star with chosen points: T = [[angle, length]], valleys at r0 */
const starQ = (x, y, a, T, k, r0) => { const p = [], n = T.length; for (let i = 0; i < n; i++) { const A = T[i], B = T[(i + 1) % n], b = B[0] + (i === n - 1 ? 360 : 0); p.push(pol([x, y], a + A[0], A[1] * k)); p.push(pol([x, y], a + (A[0] + b) / 2, r0 * k * (0.8 + 0.4 * Math.min(1, (A[1] + B[1]) / 120)))); } return poly(new Path2D(), p); };
const star = (x, y, a, T, k, r0) => { if (k > 0.04) fire(q => starQ(x, y, a, T, k * q, r0 * (0.86 + 0.14 * q))); };
const gleam = (x, y, r, a, c, c2) => { if (r < 1) return; const q = (R, w) => { const p = []; for (let i = 0; i < 8; i++) p.push(pol([x, y], a + i * 45, i % 2 ? R * w : i % 4 ? R * 0.62 : R)); return p; }; if (c2) fp(q(r * 1.25, 0.2), c2); fp(q(r, 0.17), c); };
/* a roll of powder smoke: scalloped outline with sharp notches, curls cut into it. k = 1 whole .. 0 gone */
const roll = (x, y, r, turn, k, warm, seed) => { if (k <= 0.12 || r < 3) return; r *= 0.45 + 0.55 * k; k = 0.6 + 0.4 * k; const n = 5, Q = new Path2D(), C = [], rr = i => r * (0.86 + 0.3 * rnd(seed + i)) * (0.35 + 0.65 * k);
  for (let i = 0; i < n; i++) C.push(pol([x, y], turn + i * 72, rr(i) * (0.38 + 0.62 * k)));
  Q.moveTo(C[0][0], C[0][1]); for (let i = 0; i < n; i++) { const q = turn + (i + 0.62) * 72, c1 = pol([x, y], q - 30, rr(i + 20) * 1.5), c2 = pol([x, y], q + 20, rr(i + 20) * 1.66), z = C[(i + 1) % n]; Q.bezierCurveTo(c1[0], c1[1], c2[0], c2[1], z[0], z[1]); } Q.closePath();
  edge(Q, 4.4, EDG); M.solid(Q, { r: 1.2, lit: warm > 0 ? '#ffd9a0' : M.lit, base: warm > 0.5 ? '#d08a66' : warm > 0 ? '#b8928c' : M.base, sx: r * 0.2, sy: -r * 0.26, extra: () => { for (let j = 0; j < (r > 11 ? 3 : 1); j++) { const o = pol([x, y], turn + 40 + j * 122, r * 0.42 * k), c = []; for (let i = 0; i <= 7; i++) c.push(pol(o, turn + 150 + j * 122 - i * 42, r * (0.46 - i * 0.05) * k)); LK.stroke(c, v => r * 0.085 * Math.sin(Math.PI * clamp(v * 0.9 + 0.08, 0, 1)), [[1, DK]]); } } }); };
/* smoke that rolls along the shot from m to F: L = [[how far 0..1, off the line, size, start]]. High puffs are gone in a few frames (faces, chests stay free), low ones linger and sink */
let CAP = 999; /* the opponent's front: smoke past it clears at once */
const HIGH = 58, jet = (m, F, u, L, life = 12, cone = 1) => { const dx = F[0] - m[0], dy = F[1] - m[1], D = Math.max(8, Math.hypot(dx, dy)), D0 = D, c = dx / D, s = dy / D, P = (a, b) => [m[0] + c * a - s * b, m[1] + s * a + c * b];
  if (cone && u < 3) { const h = 1 - ss(lin(u, 1, 5)), T = new Path2D(), D = Math.min(D0, 62), t0 = D * 0.9 * ss(lin(u, 1, 6)), w = cone * Math.min(1, D / 60); for (const z of [1, -1]) SP.poly(T, tube([P(t0, 0), P(mix(t0, D, 0.4), z * 9 * w), P(mix(t0, D, 0.8), z * 19 * w), P(D * 0.86, z * 31 * w), P(D * 0.62, z * 35 * w)], [3 * h, 10 * h, 13 * h, 8 * h, 0.3], 4)); edge(T, 4.4, EDG); M.solid(T, { r: 1.2, lit: u < 3 ? '#ffc98a' : M.lit, base: u < 3 ? '#c4785a' : M.base, sx: 3, sy: -6 }); }
  L.forEach(([d, o, r, st = 0], i) => { const v = u - st; if (v < 0) return; const g = eo((v + 3) / 7), w = o * (0.45 + 0.75 * g), q = P(D * d * (0.5 + 0.5 * g), w), hi = q[1] > HIGH, y = Math.max(r * 0.7, q[1] - (hi ? 0 : v * 0.8)), over = q[0] > CAP; if (hi && (D0 < 36 || over)) return; const lf = over ? Math.min(life, 7) : life; roll(q[0] + v * (hi ? 0.6 : 1.5), y, r * (hi ? 0.82 : 0.66 + 0.4 * g), -v * 11 * (o < 0 ? -1 : 1) + i * 50, 1 - ss(lin(v, hi ? 0.6 : over ? 1 : 2.5 + i % 3, hi ? 4.4 : lf - (i % 3) * (over ? 1 : 2))), 1 - v / 3, 11 + i * 7); }); };
const T_FAN = [[0, 82], [27, 46], [55, 58], [98, 24], [180, 12], [-98, 24], [-52, 60], [-25, 42]], T_BIG = [[0, 108], [17, 60], [36, 74], [66, 44], [105, 34], [180, 14], [-105, 34], [-62, 46], [-34, 84], [-15, 58]], T_LOW = [[0, 78], [24, 38], [46, 54], [92, 26], [180, 12], [-92, 26], [-42, 50], [-20, 40]],
  T_SIDE = [[0, 34], [48, 30], [84, 38], [122, 20], [180, 9], [-122, 20], [-84, 38], [-48, 30]], T_WIDE = [[0, 64], [30, 50], [60, 40], [104, 24], [180, 11], [-104, 24], [-60, 40], [-30, 50]], T_FORK = [[0, 78], [10, 50], [21, 104], [36, 48], [66, 40], [110, 28], [180, 13], [-110, 28], [-66, 40], [-36, 48], [-21, 104], [-10, 50]];
const Z = [1, 0.86, 0.6, 0.36, 0.16];
/* the flash at the muzzle; its long points never run past the opponent (X = as far as they may go, along the shot) */
const shotStar = (m, a, T0, u, k, X) => { if (u < 0 || u > 4) return; const T = T0.map(([q, L]) => [q, Math.abs(q) < 40 ? Math.min(L, Math.max(30, (X - 6) / Math.cos(q * RAD) / k)) : L]); star(m[0] + u * 3 * Math.cos(a * RAD), m[1] + u * 3 * Math.sin(a * RAD), a + u * 5, T, k * Z[Math.floor(u)], 15); };
/* a tongue of flame from p to q with barbs along it. It burns away from the gun: f = how much of its root is gone */
const tongue = (p, q, w, f) => { if (f >= 0.97) return; const a = Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, L = Math.hypot(q[0] - p[0], q[1] - p[1]); at(p, a, 1, () => { const x0 = L * f, l = L - x0, h = w * (1 - 0.55 * f), B = [[0.1, 0.62], [0.2, 1.75], [0.23, 0.8], [0.46, 1.5], [0.5, 0.66], [0.7, 1.05], [0.735, 0.42]]; fire(k => { const j = 1 - k, X = v => x0 + l * (j * 0.06 + v * (1 - j * 0.16)), A = [[X(0), 0]]; B.forEach(([x, y]) => A.push([X(x), y * h * k])); A.push([X(1), 0]); for (let i = B.length - 1; i >= 0; i--) A.push([X(B[i][0] + 0.05), -B[i][1] * h * k]); return poly(new Path2D(), A); }); }); };
const prime = (x, y, v) => { if (v > 0 && v < 1) gleam(x, y, 15 * Math.sin(Math.PI * v), 20 + v * 50, '#fff6d6', '#ff7a1f'); };
const burst = (e, x, y, sz, seed, ang = 125) => { if (e.hit > 0) { const v = e.hit - 1, g = e.hitKind !== 'hit'; M.hit(x, y, v, ang, seed, sz * (g ? 0.7 : 1)); M.bits(x, y, v - 1, 9, seed + 3, 7.5, 110, 70, 4.4, 14, '#ff8a2a'); } };
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);

/* ================= the moves ================= */
const KS = {};
KS.fan = { pose: pose('fan'), fx(e) { const u = clock(e, 'fan'), [m] = guns(e); prime(m[0] - 20, m[1] + 6, lin(u, -5, 0)); if (u < 0) return; const X = front(e, 'fan')[0], D = Math.max(30, e.dist - 16 - m[0]);
  above(() => { jet([68, 90], [Math.max(X, 84), 86], u, [[0.6, -30, 17], [0.74, 13, 13], [0.36, -20, 12], [0.88, -40, 19, 2], [0.66, -44, 15, 5]]);
    [[0, 0, 1], [3, 7, 0.86], [6, -5, 1.05]].forEach(([s, q, k]) => shotStar(m, q, T_FAN, u - s, k, D)); burst(e, X, 92, 0.72, 5); }); } };
/* one shot, one tongue as long as the way to them */
KS.quick = { pose: pose('quick'), fx(e) { const u = clock(e, 'quick'), [m] = guns(e); prime(m[0] - 12, m[1] + 6, lin(u, -7, -1)); if (u < 0) return; const s = shot(e), o = [own(e, s.x0) - 14, m[1] > 100 && m[1] < 122 ? m[1] : 116], F = front(e, 'quick', 14), a = u < 2 ? m : o, X = Math.max(F[0], a[0] + 24);
  above(() => { jet([a[0], 112], [X, 104], u, [[0.25, -16, 11], [0.55, -24, 13, 1], [0.85, -34, 15, 2], [0.4, -48, 11, 4]], 11, 0); tongue([a[0] - 2, a[1]], [X + 4, mix(a[1], 118, 0.6)], 9.5, u < 1 ? 0 : ss(lin(u, 0.5, 5.5))); shotStar(m, 0, T_SIDE, u, 0.82, 99); burst(e, X, 116, 0.8, 21); }); } };
KS.roll = { pose: pose('roll'), fx(e) { const u = clock(e, 'roll'), [m] = guns(e); prime(m[0] - 18, m[1] + 5, lin(u, -4, 0)); if (u < 0) return; const X = Math.max(front(e, 'roll', 8)[0], m[0] + 18), D = Math.max(30, e.dist - 8 - m[0]);
  above(() => { jet([m[0] - 2, 72], [Math.max(X, m[0] + 40), 58], u, [[0.3, -26, 15], [0.8, -34, 17, 1], [0.62, 12, 11], [0.55, -44, 14, 2]], 14); shotStar(m, -4, T_LOW, u, 1, D); shotStar(m, 10, T_LOW, u - 3, 0.6, D); burst(e, X, 76, 0.7, 21); }); } };
/* both guns, one spot: a V that closes on them */
KS.jump = { pose: pose('jump'), fx(e) { const u = clock(e, 'jump'), G = guns(e); for (const i of [0, 1]) prime(G[i][0] - 10, G[i][1] + 6, lin(u, -6 + i, -1 + i)); if (u < 0) return; const s = shot(e), F = front(e, 'jump', 4), o = [own(e, s.x0), s.y0], a = Math.atan2(F[1] - o[1], F[0] - o[0]) / RAD, n = [-Math.sin(a * RAD), Math.cos(a * RAD)], f = ss(lin(u, 1.5, 7)), D = len(o, F);
  above(() => { if (D > 20) for (const z of [1, -1]) { const r = u < 2 ? G[z > 0 ? 0 : 1] : [o[0] + n[0] * z * 15, o[1] + n[1] * z * 15]; tongue(r, F, 7.5, f); } for (const i of [0, 1]) shotStar(G[i], a + (i ? -9 : 9), T_SIDE, u - i * 0.9, 0.78, 99);
    if (e.hit > 0) { const v = e.hit - 1; [[-24, 6, 11], [26, 10, 12], [-4, 22, 9]].forEach(([x, y, r], i) => roll(F[0] + x * eo((v + 2) / 6), F[1] + y * eo((v + 2) / 6) + v, r, v * 12 + i * 80, 1 - ss(lin(v, 1, 6)), 1 - v / 3, 31 + i)); } burst(e, F[0], F[1], 0.8, 41, 100); }); } };
/* both barrels at once: the biggest star, and smoke that falls to the floor */
KS.lance = { pose: pose('lance'), fx(e) { const u = clock(e, 'lance'), G = guns(e), m = G[0], X = Math.max(m[0] + 12, front(e, 'lance', 14, 158)[0]), D = X - m[0]; prime(G[0][0] - 14, G[0][1] + 6, lin(u, -6, -1)); prime(G[1][0] - 14, G[1][1] + 6, lin(u, -4, 0)); if (u < 0) return;
  above(() => { jet([88, 82], [X + 2, 70], u, [[0.5, -34, 18], [0.95, -44, 20], [0.7, 14, 12], [0.2, -26, 12], [0.8, -56, 17, 3], [0.4, -50, 13, 4]], 13); if (u < 5) { shotStar([m[0] - 14, m[1] - 9], -7, T_BIG, u, 0.72, D + 14); shotStar(m, 3, T_BIG, u, 1, D); } burst(e, X, 88, 0.95, 41); }); } };
/* the chain: a puff for every step of the bullet, hanging where it flew */
KS.flip = { pose: pose('flip'), fx(e) { const u = clock(e, 'flip'), [m] = guns(e); prime(m[0], m[1] + 4, lin(u, -5, 0)); if (u < 0) return; const s = shot(e), F = front(e, 'flip', 8), o = [own(e, s.x0), s.y0], D = len(o, F), a = Math.atan2(F[1] - o[1], F[0] - o[0]) / RAD, n = Math.min(7, Math.floor(D / 32));
  above(() => { for (let i = 0; i < n; i++) { const v = u - i * 0.55, q = pol(o, a, 26 + i * 32), z = i % 2 ? 1 : -1; if (v < 0) continue; const w = pol(q, a + 90, z * (3 + v * 0.8)); roll(w[0], w[1], 13.5 - i * 0.9, z * v * 13 + i * 60, 1 - ss(lin(v, 3, 12)), 1 - v / 2.5, 51 + i * 5); }
    if (D > 24) tongue(pol(o, a, 4), F, 6, ss(lin(u, 0.5, 6))); shotStar(m, a, T_WIDE, u, 0.95, 90); burst(e, F[0], F[1], 0.85, 61, 110); }); } };
/* she waits: the match is lit, smoke creeps forward round her boots */
KS.show = { pose: pose('show'), fx(e) { const t = e.t, on = t > e.S && t <= e.end, k = ss(lin(t, 0, 5)) * (1 - ss(lin(t, e.end, e.end + 7))), h = e.J.h1; if (k <= 0) return;
  above(() => { for (let i = 0; i < 4; i++) { const c = (t + i * 7) % 28, v = c / 28; roll(8 + v * 62, 7 + 3 * Math.sin(v * 9 + i), (6 + 6 * Math.sin(Math.PI * v)) * k, -c * 9 + i * 70, Math.sin(Math.PI * clamp(v, 0.02, 0.98)) * k, 0, 71 + i * 9); } });
  if (on) { const c = t - e.S; if (c < 5) gleam(h[0] + 8, h[1] + 4, 24 - c * 4, c * 12, '#fffdf2', '#ff7a1f'); else gleam(h[0] + 8, h[1] + 4, 7 + 2 * Math.sin(t * 0.9), t * 9, '#fff6d6', '#ff7a1f'); } } };
/* the answer: both guns, a forked blast */
KS.draw = { pose: pose('draw'), fx(e) { const u = clock(e, 'draw'), [m] = guns(e); if (u < 0) return; const X = Math.max(m[0] + 14, front(e, 'draw', 14, 220)[0]), D = X - m[0];
  above(() => { jet([80, 80], [X, 66], u, [[0.4, -30, 16], [0.9, -40, 19, 1], [0.7, 14, 12], [0.6, -50, 15, 3]], 13); shotStar(m, 0, T_FORK, u, 1.02, D); burst(e, X, 90, 0.95, 81); }); } };
/* the shot goes into the boards at their feet and the powder bursts up out of the floor */
const geyser = (x, v, k, seed) => { if (v < 0 || v > 15) return; const h = [0.72, 1, 1, 0.84, 0.6, 0.34][Math.floor(v)] || 0; if (h) fire(q => { const p = [[-30 * q, -4]]; [[-26, 26], [-12, 56], [12, 98], [30, 66], [52, 44]].forEach(([b, H], i, A) => { p.push([b * (0.55 + 0.45 * q) * (0.8 + 0.2 * h), H * h * k * q * (0.92 + 0.16 * rnd(seed + i + Math.floor(v)))]); if (i < 4) p.push([(b + A[i + 1][0]) / 2 * q * 0.8, 15 * h * q + 4]); }); p.push([30 * q, -4]); return poly(new Path2D(), p.map(([a, b]) => [x + a, b])); });
  [[-1, 13, 0], [1, 16, 0], [1, 11, 3]].forEach(([z, r, st], i) => { const w = v - st; if (w >= 0) roll(x + z * (14 + (i < 2 ? 38 : 20) * eo((w + 1) / 8)), r * 0.72 + (i < 2 ? 0 : 6), r * k, -z * w * 14 + i * 40, 1 - ss(lin(w, 5, 14)), 1 - w / 4, seed + i * 5); }); };
KS.sky = { pose: pose('sky'), fx(e) { const u = clock(e, 'sky'), [m] = guns(e); prime(m[0] - 8, m[1] + 8, lin(u, -7, -1)); if (u < 0) return; const s = shot(e), F = front(e, 'sky', 14), o = [own(e, s.x0), s.y0], a = clamp(Math.atan2(F[1] - o[1], F[0] - o[0]) / RAD, -60, 80), up = F[1] > 84, gone = !projs.includes(s.p);
  above(() => { if (up && len(m, F) > 24) { jet(m, F, u, [[0.4, -14, 12], [0.75, 12, 11, 1]], 9, 0); tongue(m, F, 7, ss(lin(u, 0.5, 6))); } else jet(m, [m[0] + 44, 14], u, [[0.5, -6, 13], [0.95, 6, 14, 1]], 12, 0.6);
    shotStar(m, up ? a : -24, T_LOW, u, 0.82, Math.max(30, e.dist - 14 - m[0])); if (!up) { if (e.hit > 0) geyser(F[0] - 2, e.hit - 1, 1, 91); else if (gone) { if (f_end(e, s) >= 0) geyser(F[0], f_end(e, s), 0.55, 91); } } burst(e, F[0], up ? F[1] : 56, 0.7, 91, 80); }); } };
const f_end = (e, s) => { const f = e.f; if (f.cdE !== s.p) { f.cdE = s.p; f.cdEf = game.frame; } return game.frame - f.cdEf; }; /* frames since the bullet was spent */

/* DYNAMITE: three sticks of their real size, a fuse that spits */
const stick = (a, s) => { fp([[-20, -10.4], [20, -10.4], [22.4, 0], [20, 10.4], [-20, 10.4], [-22.4, 0]], '#4a1210'); for (const [y, c, l] of [[5.6, '#c23a20', '#ff9466'], [-5.6, '#96241a', '#c84a2c'], [0, '#e24a28', '#ffa678']]) { fp([[-18, y - 3.7], [18, y - 3.7], [18, y + 3.7], [-18, y + 3.7]], c); fp([[-17, y + 1], [17, y + 1], [17, y + 2.6], [-17, y + 2.6]], l); fp([[15, y - 3.7], [18, y - 3.7], [18, y + 3.7], [15, y + 3.7]], '#f0d8b2'); }
  fp([[-7, -10.4], [-1, -10.4], [-1, 10.4], [-7, 10.4]], '#5a3a22'); fp([[-6, -8.6], [-2, -8.6], [-2, 8.6], [-6, 8.6]], '#d2a25e'); LK.curve([[18, 0], [25, 3], [26, 10], [32, 13]], 4, '#4a2a18'); LK.curve([[18, 0], [25, 3], [26, 10], [32, 13]], 2, '#e6d3a4'); star(32, 13, a * 37, [[0, 15], [60, 9], [120, 14], [180, 8], [240, 15], [300, 10]], s, 4); };
KS.dyna = { pose: pose('dyna'), fx(e) { const u = clock(e, 'dyna'); if (u >= 0) return; const h = e.J.h1, g = ss(lin(u, -13, -10)); if (g > 0) at([h[0] + 3, h[1] + 9], mix(20, 66, ss(lin(u, -9, -5))) - 50 * ss(lin(u, -2.5, 0)), g, () => stick(e.t, u > -9 ? 1 : 0.02)); if (u > -10 && u < -6) gleam(h[0] + 34, h[1] + 22, 16 - 3 * Math.abs(u + 8), u * 20, '#fffdf2', '#ff7a1f'); } };
/* the blast: a wide jagged crown standing on the floor, smoke rolling out along the boards */
const T_BOOM = [[90, 92], [66, 58], [48, 86], [28, 54], [10, 92], [-30, 30], [-90, 26], [-150, 30], [170, 92], [152, 54], [132, 86], [114, 58]];
const boom = (e, B) => { const h = B ? game.frame - B.fr : -1; if (h < 0 || h > 22) return; const x = own(e, B.x), y = clamp(B.y - 8, 12, 300), low = y < 40, R = B.r / 74 * (low ? 1 : 0.84), LF = low ? [7, 20] : [2, 8], z = [0.8, 1, 1, 0.86, 0.66, 0.42, 0.2][Math.floor(h)] || 0;
  above(() => { [[-1, 60, 19, 0], [1, 60, 20, 0], [-1, 34, 15, 1], [1, 36, 14, 1], [-1, 82, 13, 3], [1, 84, 14, 3]].forEach(([s, d, r, st], i) => { const v = h - st; if (v >= 0) roll(x + s * d * R * (0.4 + 0.6 * eo((v + 2) / 8)) + s * v * 0.7, (low ? r * 0.75 : y - 14 - v * 3) + (i === 2 || i === 3 ? 12 : 0), r * R, -s * v * 12 + i * 47, 1 - ss(lin(v, LF[0], LF[1])), 1 - v / 5, 101 + i * 7); });
    if (z) star(x, y, h * 2, T_BOOM, z * R, 27); M.hit(x, y + 14, h, 90, 111, 1.3 * R); M.bits(x, y + 10, h, 12, 113, 9, 90, 80, 5, 18, '#ff8a2a'); M.bits(x, y + 10, h, 7, 127, 8, 90, 70, 5, 20, '#c23a20'); }); };

for (const k of Object.keys(KS)) { const b = KS[k].fx; KS[k].fx = e => { CAP = e.dist - 24; b(e); }; }
SP.add('gunman', which, KS);

/* her own recoil instead of the old twirl after Quick Draw and the rocking of the fan (switched off only while she is drawn) */
{ const b = drawFighter; drawFighter = function (f) { const m = f.move, n = f.key === 'gunman' && f.state === 'attack' && m && !m.super ? which(m.label || '', m.id || '') : null; if (n !== 'quick' && n !== 'fan') return b.apply(this, arguments);
  const h = m.kSpinH, r = m.kRot; m.kSpinH = m.kRot = null; try { return b.apply(this, arguments); } finally { m.kSpinH = h; m.kRot = r; } }; }

/* ================= the bullet that is seen, and the stick in flight ================= */
const born = new WeakMap(), base = pjDraw;
pjDraw = function (p) { const f = p.owner; if (!f || f.key !== 'gunman') return base.apply(this, arguments);
  if (p.type === 'bullet') { if (!which(p.h && p.h.label || '', '')) return base.apply(this, arguments); const L = Math.min(40, Math.hypot(p.x - (p.jeX0 == null ? p.x : p.jeX0), p.y - (p.jeY0 == null ? p.y : p.jeY0)) - 8); if (L < 14) return; /* (still inside the flash) */
    ctx.save(); ctx.translate(p.x, GROUND - p.y); ctx.rotate(Math.atan2(-p.vy, p.vx)); fire(k => poly(new Path2D(), [[9 - 3 * (1 - k), 0], [2, 7 * k], [-L * 0.3, 5 * k], [-L * 0.42 * k, 8.4 * k], [-L * 0.5 * k, 3 * k], [-L * k, 0], [-L * 0.5 * k, -3 * k], [-L * 0.42 * k, -8.4 * k], [-L * 0.3, -5 * k], [2, -7 * k]])); ctx.restore(); return; }
  if (p.type !== 'dyna') return base.apply(this, arguments);
  let T = born.get(p); if (!T) born.set(p, T = { fr: game.frame }); const t = game.frame - T.fr, d = Math.sign(p.vx) || f.facing || 1, g = p.g || 0.45, vx = Math.abs(p.vx) || 0.01, a = 16 - t * 15;
  ctx.save(); ctx.translate(p.x, GROUND - p.y); ctx.scale(d, -1); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; for (let i = 3; i >= 1; i--) { const u = -i * 3.4; if (t + u < 0) continue; const q = pol([vx * u, p.vy * u - g * u * u / 2], a - u * 15 + 22, 30); roll(q[0], q[1] + i * 2, 9 - i * 1.4, i * 70 + t * 6, 1 - i / 5, 0, 61 + (t - i * 3 >> 2)); }
  at([0, 0], a, 1, () => stick(t, 1)); ctx.restore(); };

/* the old look steps aside: no second blast at the stick, no second smoke for these shots once the move is over */
{ const b = LOOK.gunman.fx; LOOK.gunman.fx = function (e) { const f = e.f, L = f.jfl, T = f.jtr, B = f.jboom, mine = q => which(q.label || '', ''), old = L && L.some(mine); f.jboom = null;
  if (old && !which(e.label || '', e.id || '')) { const fr = L.filter(mine).map(q => q.fr); f.jfl = L.filter(q => !mine(q)); f.jtr = (T || []).filter(q => !fr.includes(q.fr)); }
  try { b.call(this, e); } finally { f.jfl = L; f.jtr = T; f.jboom = B; } boom(e, B); }; }
})();
