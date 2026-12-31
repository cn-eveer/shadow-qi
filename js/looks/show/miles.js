'use strict';
/* MILES IN THE AIR AND IN HIS SUPERS (owner: 'majestic, appropriate to each character'). DRAWING ONLY. An athlete: he does not strike, he runs, clears and lands, and they are in the way.
   A lap of a super (from one blow to the next) is always: through them - one long stride - the braking foot - round with a hand near the floor (in the air: both feet off the wall) - out of the turn like out of the blocks - the blow.
   The turn is one pose and its mirror picture on the very frame the game turns him, so on the stage nothing jumps. Each blow says which foot leads; the other one brakes and pushes.
   Lv2 Crossing Lines: the upper body, deeper on every pass, last a flying knee. Lv3 Hundred Lines: a whole day at the track (blocks, hurdles, relay, long jump, the tape). Air Lv2: the jumps, skimmed over the floor. Air Lv3: hurdles, long jump, high jump, somersault on the line of light.
   Extra numbers of a pose: up = px off the floor, ro = degrees of a forward somersault. */
(() => {
const { clamp, mix, ss, eo } = LK, kit = MO.make('miles', { props: ['up', 'ro'] }), { V, blendW, track, Z } = kit, S = STAGE_ACT('miles', kit, { v2: 1, landF: 15, mixProps: ['up', 'ro'] });
const lin = k => k, X = o => ({ up: 0, ro: 0, ...o });
const k = (H, t, hd, f1, f2, h1, h2, x) => V(H, t, hd, f1, f2, h1, h2, X(x));
/* lead 1 or 2: the same pose with the legs (and the arms, which go opposite) changed over */
const kl = (L, H, t, hd, fL, fR, hR, hL, x) => L === 1 ? k(H, t, hd, fL, fR, hL, hR, x) : k(H, t, hd, fR, fL, hR, hL, x);
const elbow = (q, n, u, l) => ({ ...q, ['a' + n + 'u']: u, ['a' + n + 'l']: l });

/* ================= the parts of a lap ================= */
const split = (L, d, up) => kl(L, 66 - d * 6, 18 + d * 16, -10 - d * 9, [48, 24], [-52, 34], [44, 98 - d * 14], [-34, 84 - d * 12], { up });
const turnA = (P, d) => { const L = 3 - P, H = 40 - d * 11, t = -26 - d * 12; return m => { const s = m ? -1 : 1, fP = [48 * s, 4], fL = [10 * s, 5], hF = [(-22 - d * 14) * s, 34 - d * 14], hB = [(12 + d * 4) * s, H + 26]; return P === 1 ? k(H, t * s, m ? t * 0.62 : 12, fP, fL, hF, hB) : k(H, t * s, m ? t * 0.62 : 12, fL, fP, hB, hF); }; };
const turnSky = (P, up) => m => { const s = m ? -1 : 1, a = [44 * s, 34], b = [36 * s, 16], h = [-24 * s, 62], g = [24 * s, 74]; return P === 1 ? k(44, -20 * s, m ? -12 : 8, a, b, h, g, { up }) : k(44, -20 * s, m ? -12 : 8, b, a, g, h, { up }); };
const drive = (L, d, up) => kl(L, 58 - d * 5, 38 + d * 9, -24 - d * 5, [6, 32], [-48, 10], [34, 66], [-22, 58], { up });
const wind = (L, arm, d, up) => { const q = kl(L, 65 - d * 7, 22 + d * 16, -12 - d * 9, [30, 38], [-34, 12], [36, 86 - d * 12], [-32, 76 - d * 10], { up }); return arm ? { ...q, tw: arm === 1 ? -28 : 28 } : q; };
const LAG0 = {}; for (const n of ['l1u', 'l2u', 'hu', 'pt', 't', 'c', 'tw', 'hd', 'a1u', 'a2u']) LAG0[n] = 0; /* (nobody is ahead of himself: the turn is one frame) */
/* blows B = [{ s, L: leading foot, arm, w }], laps o(i) = { d: depth, up, sky } -> the rows for the kit */
const HT = m => m.kHits.map(h => h.su - 1), G2 = (a, b) => a + Math.ceil((b - a) / 2);
const laps = (B, o, first) => { const n = B.length, R = [], plan = [];
  B.forEach((b, i) => { plan.push([i, 0]); R.push({ s: b.s, e: b.e }); if (i === n - 1) return; const c = B[i + 1], q = o(i), P = 3 - c.L, T = q.sky ? turnSky(P, q.up || 0) : turnA(P, q.d);
    if (c.mid) { for (const m of c.mid) { plan.push([i, m[0]]); R.push({ s: m[1], e: m[2] || ss }); } return; }
    const A = b.g || split(P, q.d, (q.up || 0) + (q.sky ? 0 : 12)), t0 = T(0), t1 = T(1); if (c.roll) t0.ro = 0; if (b.roll) { t0.ro = 360; if (!b.g) A.ro = 360; }
    plan.push([i, 2.4], [i, 'in'], [i, 'flip'], [i, 'out'], [i, 'w']); R.push({ s: A, e: eo }, { s: t0, e: ss }, { s: t1, e: lin }, { s: c.d || drive(c.L, q.d, q.up || 0), e: eo }, { s: c.w || wind(c.L, c.arm, q.d, q.up || 0), e: ss }); });
  return { hits: R, lag: LAG0, at: e => { const H = HT(e.mv); return plan.map(p => { const a = H[p[0]], b = H[p[0] + 1], F = p[0] < n - 1 ? G2(a, b) : 0; return !p[1] ? a : p[1] === 'in' ? F - 0.05 : p[1] === 'flip' ? F : p[1] === 'out' ? F + 1.7 : p[1] === 'w' ? b - 1.8 : a + p[1]; }); }, B, ...first }; };
/* the striking hand or foot goes to them, near or far, while the blow lands */
const reach = B => (q, e) => { if (!e.mv) return q; const H = HT(e.mv); let j = -1; for (let i = 0; i < H.length; i++) if (Math.abs(e.t - H[i]) < 0.6) j = i; const b = B[j]; if (b && b.j && !(e.sr && e.sr.miss) && e.dist > 24) { const p = solve(q)[b.j], y = (p[1] + (q.hu == null ? hipFor(q) : q.hu)) * Z, x = clamp(e.dist - 12, 26, p[0] * Z + 6); kit.place(q, b.j, x, b.y || y, 0.8); } return q; };
/* out of breath: the chest works, the hands on the hips go with it */
const puffed = (q, e, w) => { if (w > 0) { const s = Math.sin(e.fr * 0.34) * w; q.t += 2.4 * s; q.hd -= 1.6 * s; q.a1u -= 2 * s; q.a2u += 2 * s; } return q; };

/* ================= the ends ================= */
const SET = k(60, 97, -66, [10, 4], [-34, 6], [50, 8], [42, 8]), MARKS = k(32, 62, -44, [16, 4], [-34, 6], [46, 12], [36, 10]);
const BR1 = k(58, -16, 10, [48, 4], [-24, 16], [-24, 86], [32, 90]), BR2 = k(62, -8, 4, [2, 22], [26, 4], [30, 94], [-22, 84]), BR3 = k(64, -13, 8, [32, 4], [-18, 8], [-14, 82], [24, 84]);
const HIPS = k(69, -7, 3, [20, 4], [-22, 4], [12, 82], [-4, 84]), HEAVE = k(68, 3, 6, [20, 4], [-22, 4], [14, 80], [-2, 82]), LEG1 = k(69, -3, 4, [34, 20], [-10, 4], [13, 82], [-26, 70]), LEG2 = k(69, -3, 4, [24, 26], [-10, 4], [12, 81], [-30, 72]), BACK = k(69, -4, -16, [20, 4], [-20, 4], [10, 82], [-8, 82], { tw: -50, pt: -16 });
const KNEES = k(60, 44, -20, [20, 4], [-20, 4], [28, 42], [10, 44]), WIDE = k(68, -10, 8, [26, 4], [-26, 4], [34, 128], [-42, 100]), IDLE = k(66, 15, -8, [17, 4], [-25, 4], [32, 93], [-10, 80]);

/* ================= Lv2 CROSSING LINES: eight passes, each deeper, then he flies ================= */
const L2 = [
  { L: 1, arm: 1, j: 'h1', y: 106, s: k(66, 12, -5, [26, 4], [-44, 34], [55, 108], [-34, 88], { tw: 24 }) },
  { L: 2, arm: 1, s: elbow(k(65, 19, -9, [-46, 36], [24, 4], [20, 90], [-34, 88], { tw: 34 }), 1, 98, 238) },
  { L: 1, s: k(60, 27, -15, [38, 4], [-54, 24], [14, 68], [-34, 72], { tw: 46, pt: 20 }) },
  { L: 2, arm: 2, j: 'h2', y: 100, s: k(62, 31, -17, [-52, 38], [30, 4], [-22, 74], [69, 104], { tw: -34 }) },
  { L: 1, arm: 1, j: 'h1', y: 96, s: k(56, 37, -22, [46, 4], [-58, 26], [73, 98], [-14, 68], { tw: 30 }) },
  { L: 2, arm: 2, s: elbow(k(58, 41, -25, [-56, 36], [36, 4], [-12, 66], [54, 92], { tw: -40, pt: -16 }), 2, 128, 262) },
  { L: 1, s: k(54, 48, -34, [48, 4], [-60, 30], [-10, 96], [-14, 84]) },
  { L: 1, w: k(40, 34, -20, [6, 14], [-40, 5], [30, 62], [-34, 60]), s: k(60, -6, 4, [16, 46], [-30, 0], [-34, 84], [32, 108], { up: 30, pt: 20 }) }];
S.sup({ mlLv2: laps(L2, i => ({ d: 0.12 + i * 0.125, up: 0 }), {
  open: [[0.14, k(68, 4, 0, [18, 4], [-22, 4], [22, 58], [-24, 60])], [0.26, k(70, 6, -2, [22, 34], [-8, 4], [-20, 82], [30, 98])], [0.4, k(66, 14, -8, [28, 4], [-22, 6], [28, 80], [-22, 76])], [0.62, k(50, 40, -24, [26, 4], [-42, 6], [-26, 56], [42, 50])], [0.86, k(46, 46, -30, [26, 4], [-48, 6], [-30, 60], [44, 36])], [1, k(43, 47, -32, [26, 4], [-50, 7], [-32, 60], [46, 32])]],
  pre: [[0.5, k(52, 44, -28, [-14, 20], [-50, 8], [34, 74], [-20, 58]), eo]],
  tail: 46, fin: [[0.05, k(54, 10, -4, [40, 6], [-34, 14], [-26, 84], [36, 92]), eo], [0.11, BR1], [0.18, BR2], [0.25, BR3], [0.35, HEAVE], [0.42, HIPS], [0.53, HEAVE], [0.59, LEG1], [0.63, LEG2], [0.67, LEG1], [0.71, LEG2], [0.77, HIPS], [0.84, BACK], [0.94, BACK], [1, IDLE]],
  mod: (q, e, p, i) => { reach(L2)(q, e); return puffed(q, e, i >= L2.length * 5 && !e.live ? 1 : 0); } }) });

/* ================= Lv3 HUNDRED LINES: 0-3 out of the blocks, 4-7 hurdles, 8-11 relay and take-off, 12-14 the jump and the tape ================= */
/* the held breath: one shape on the way up, one on the way down (drawn back like a bow), then the tape */
const SAIL = k(54, -10, 6, [40, 32], [-26, 10], [34, 136], [-14, 140]), COCK = k(54, -18, 12, [36, 26], [-32, 14], [-46, 84], [-30, 118]);
const L3 = [
  { L: 1, j: 'h1', y: 46, s: k(41, 47, -30, [50, 4], [-56, 7], [66, 46], [-14, 60], { tw: 26 }) },
  { L: 2, s: k(55, 34, -20, [-54, 7], [24, 32], [48, 82], [-16, 62], { pt: -20 }) },
  { L: 1, s: k(56, 16, -9, [62, 30], [-34, 5], [-30, 78], [46, 100]) },
  { L: 1, w: k(40, 6, -4, [30, 12], [-26, 4], [-30, 54], [34, 60]), s: k(25, -40, 28, [66, 12], [28, 6], [-44, 18], [10, 76]) },
  { L: 2, s: k(56, 34, -20, [-40, 40], [64, 36], [66, 78], [-12, 66], { up: 12, pt: -26 }) },
  { L: 1, s: k(62, 6, -3, [48, 32], [-18, 1], [-34, 86], [40, 110], { up: 8, pt: 26 }) },
  { L: 2, s: k(60, 24, -14, [-46, 34], [42, 10], [56, 92], [-26, 74], { up: 10 }) },
  { L: 1, s: k(60, 40, -26, [66, 58], [-46, 52], [-8, 68], [72, 92], { up: 34, pt: 26 }) },
  { L: 2, arm: 1, j: 'h1', y: 60, s: k(50, 38, -24, [-58, 9], [48, 4], [68, 64], [-18, 60], { tw: 36 }) },
  { L: 1, arm: 2, j: 'h2', y: 54, s: k(62, 30, -17, [26, 4], [-50, 42], [-22, 76], [62, 66], { tw: -36 }) },
  { L: 2, s: k(56, 40, -24, [-56, 28], [34, 20], [26, 60], [-34, 74], { tw: -52, pt: -24 }) },
  { L: 1, w: k(46, 22, -12, [8, 20], [-34, 4], [-20, 54], [-28, 58]), s: k(68, -8, 6, [22, 44], [-16, 0], [34, 148], [16, 152], { up: 8, pt: 24 }) },
  { L: 1, w: k(54, 10, -6, [26, 30], [-34, 12], [-20, 72], [30, 90]), s: k(60, -20, 14, [-12, 6], [-36, 20], [18, 146], [2, 148], { c: -8 }) },
  { L: 1, mid: [[3, SAIL], [8.6, { ...SAIL, t: -13 }]], s: k(56, -36, 24, [46, 104], [-12, -2], [-46, 58], [14, 74], { pt: 20 }) },
  { L: 1, mid: [[3, COCK], [9.4, { ...COCK, t: -21 }]], s: k(60, 12, -12, [38, 4], [-52, 8], [-38, 98], [-46, 108], { c: -16 }) }];
S.sup({ mlLv3: laps(L3, i => ({ d: i < 4 ? 0.95 - i * 0.12 : i < 8 ? 0.35 : i < 11 ? 0.8 : 0.4, up: i > 2 && i < 7 ? 12 : 0 }), {
  open: [[0.15, k(70, 8, -4, [18, 4], [-22, 4], [12, 81], [-30, 72])], [0.36, k(44, 48, -32, [18, 4], [-30, 5], [44, 34], [30, 32])], [0.52, MARKS], [0.7, MARKS], [0.86, SET], [1, { ...SET, t: 99 }]],
  pre: [[0.5, k(48, 58, -40, [0, 18], [-54, 9], [42, 66], [-14, 50]), eo]],
  tail: 60, fin: [[0.07, k(62, 8, -10, [34, 4], [-34, 12], [-34, 92], [-38, 96]), eo], [0.14, WIDE], [0.21, BR2], [0.28, BR3], [0.4, KNEES], [0.62, KNEES], [0.76, HIPS], [0.86, BACK], [0.94, BACK], [1, IDLE]],
  mod: (q, e, p, i) => { reach(L3)(q, e); return puffed(q, e, i >= 60 && !e.live ? 1.3 : 0); } }) });

/* ================= air Lv2: the jumping pit. He skims the floor; last he comes down with both feet ================= */
const A2 = [
  { L: 1, s: k(50, 30, -18, [66, 34], [-62, 28], [-16, 66], [64, 78], { up: 14, pt: 24 }) },
  { L: 1, s: k(34, 24, -10, [62, 28], [57, 19], [58, 54], [48, 48], { up: 12 }) },
  { L: 2, s: k(56, -10, 6, [-42, 22], [52, 24], [36, 112], [-44, 84], { up: 14 }) },
  { L: 1, w: k(40, 4, -2, [30, 12], [-22, 4], [-32, 60], [34, 62]), s: k(21, -43, 30, [64, 9], [40, 24], [-48, 14], [6, 70]) },
  { L: 2, s: k(62, 14, -8, [-26, 34], [24, 36], [50, 104], [42, 96], { up: 24, pt: -24 }) },
  { L: 1, s: k(56, 24, -14, [40, 38], [-58, 20], [-24, 74], [-30, 66], { up: 20, pt: 24 }) },
  { L: 2, d: k(58, 6, -2, [-24, 14], [6, 26], [34, 118], [22, 122], { up: 44 }), w: k(42, 26, -12, [48, 44], [44, 36], [56, 58], [50, 54], { up: 56 }), s: k(33, 34, -20, [26, 4], [12, 4], [62, 62], [56, 54]) }];
S.sup({ mlLv2Air: laps(A2, i => ({ d: 0.55, up: 4 }), {
  open: [[0.3, k(52, 14, -6, [20, 22], [4, 12], [36, 92], [-24, 88])], [0.62, k(60, -14, 8, [-12, 8], [-38, 22], [20, 146], [4, 148])], [1, k(46, 22, -12, [26, 34], [-26, 28], [-22, 66], [36, 84])]],
  pre: [[0.5, k(52, 26, -14, [30, 26], [-44, 20], [-24, 70], [46, 90], { up: 10 })]],
  tail: 40, fin: [[0.08, k(27, 32, -18, [30, 4], [12, 4], [60, 46], [54, 40])], [0.3, k(32, 22, -10, [34, 4], [2, 4], [56, 66], [-20, 50])], [0.44, k(52, 20, -10, [40, 4], [-22, 10], [30, 76], [-20, 70])], [0.54, k(66, 4, -2, [22, 4], [-10, 18], [24, 78], [-18, 76])], [0.64, LEG1], [0.69, LEG2], [0.74, LEG1], [0.84, BACK], [0.94, BACK], [1, IDLE]],
  mod: (q, e, p, i) => q }) });

/* ================= air Lv3: 0-3 hurdles, 4-7 long jump, 8-11 high jump, 12-14 somersault, relay, both feet ================= */
/* the held breath: knees to the chest from the wall to the kick; then head to heel one line */
const TUCK = k(48, -12, 8, [26, 34], [18, 26], [32, 62], [22, 58], { up: 40 }), LANCE = k(54, -60, 34, [63, 18], [58, 12], [-68, 60], [-44, 46], { up: 60, pt: 10 });
const A3 = [
  { L: 1, s: k(52, 26, -15, [68, 58], [-60, 50], [-16, 70], [64, 86], { pt: 24 }) },
  { L: 2, s: k(56, 30, -18, [-52, 38], [26, 40], [54, 94], [-18, 68], { pt: -24 }) },
  { L: 1, s: k(54, 4, -2, [67, 66], [-20, 2], [-36, 84], [42, 110], { pt: 20 }) },
  { L: 2, s: k(54, 42, -28, [-66, 60], [67, 64], [70, 86], [-8, 60], { pt: -26 }) },
  { L: 1, s: k(62, -22, 15, [-12, 6], [-38, 22], [18, 148], [2, 150], { c: -8 }) },
  { L: 1, s: k(56, -10, 6, [56, 50], [-36, 18], [-42, 82], [34, 110], { pt: 20 }) },
  { L: 2, s: k(58, -16, 10, [-40, 26], [58, 38], [30, 116], [-46, 74], { pt: -20 }) },
  { L: 1, s: k(40, 32, -16, [65, 54], [60, 44], [64, 68], [54, 60]) },
  { L: 1, s: k(56, -28, 18, [48, 102], [22, 4], [-48, 68], [16, 82], { pt: 24 }) },
  { L: 1, s: k(56, 47, -32, [36, 12], [-52, 88], [64, 52], [44, 40], { pt: -20 }) },
  { L: 1, s: k(64, 2, 0, [20, 46], [-14, -2], [34, 142], [-34, 88], { pt: 24 }) },
  { L: 2, s: k(64, -62, 14, [34, 30], [46, 22], [-24, 50], [-60, 48], { c: -18 }) },
  { L: 1, roll: 1, d: k(46, 30, 6, [14, 20], [8, 16], [28, 40], [24, 36], { ro: 110 }), w: k(46, 26, 4, [16, 22], [8, 16], [28, 42], [24, 38], { ro: 265 }), s: k(56, -14, 8, [58, 74], [-4, 6], [-42, 76], [30, 96], { ro: 360, pt: 20 }) },
  { L: 2, arm: 1, s: k(56, 26, -15, [-56, 34], [50, 26], [64, 82], [-26, 72], { tw: 34 }) },
  { L: 1, mid: [[3, TUCK], [9.2, { ...TUCK, up: 56 }]], s: LANCE, }];
const DEEP = k(30, 34, -20, [26, 4], [12, 4], [62, 58], [56, 50]);
S.sup({ mlLv3Air: laps(A3, i => ({ d: 0.2, up: 0, sky: 1 }), {
  open: [[0.22, k(50, 16, -8, [22, 24], [2, 12], [38, 94], [-26, 88])], [0.46, k(58, 0, 0, [46, 36], [-36, 22], [-30, 86], [40, 106])], [0.72, k(58, 2, -2, [-34, 22], [44, 36], [40, 106], [-30, 86])], [1, k(46, 24, -13, [26, 36], [-24, 28], [-26, 68], [36, 86])]],
  pre: [[0.5, k(52, 24, -13, [40, 42], [-44, 32], [-22, 68], [52, 90])]],
  tail: 0, fin: [[0.12, k(46, 0, 0, [40, 22], [32, 16], [34, 84], [24, 82], { up: 12 }), eo], [0.3, DEEP], [1, DEEP]] }) });
/* the landing of air Lv3 goes on after the move (the game lets him go while he still falls): sticks it, one step out, brushes the sand off his thigh */
const OUT3 = [[0, DEEP], [6, k(27, 32, -18, [28, 4], [12, 4], [58, 42], [52, 36])], [15, k(38, 30, -16, [38, 4], [6, 6], [46, 60], [22, 50])], [24, k(62, 10, -4, [34, 4], [-12, 12], [26, 74], [-18, 70])], [32, k(68, 12, 0, [22, 4], [-14, 4], [24, 54], [-22, 68])], [37, k(68, 13, 0, [22, 4], [-14, 4], [16, 40], [-22, 68])], [42, k(68, 12, 0, [22, 4], [-14, 4], [25, 54], [-22, 68])], [47, k(68, 13, 0, [22, 4], [-14, 4], [16, 40], [-22, 68])], [56, HIPS], [66, IDLE]];

/* the last blow of both Lv3s: he is DRAWN a little further back (the game has them chest to chest), so that both are seen whole while time stands still */
const APART = { mlLv3: 92, mlLv3Air: 101 }, back = f => { const m = f && f.key === 'miles' && f.state === 'attack' && f.move, g = m && APART[m.id], H = g && m.kHits; if (!H || !H.length || game.superFlash) return 0; const c = H[H.length - 1].su - 1, o = other(f), d = (o.x - f.x) * f.facing; if (d < -6 || d > g) return 0;
  return -(g - d) * (m.id === 'mlLv3' ? ss((f.mf - c + 8) / 7) : ss((f.mf - c + 2) / 2)) * (1 - ss((f.mf - c - 1) / 5) * (m.id === 'mlLv3' ? 0 : 1)); };
LOOK.miles.back = back; /* (the light goes with him: js/looks/miles.js) */
{ const b = drawFighter; drawFighter = function (f) { const d = back(f); if (!d) return b.apply(this, arguments); const k0 = f.animDX; f.animDX = (k0 || 0) + d * f.facing; try { return b.apply(this, arguments); } finally { f.animDX = k0; } }; }
{ const b = drawShadow; drawShadow = function (x, y, s) { for (const f of fighters) if (f.key === 'miles' && x === f.x) { x += back(f) * f.facing; break; } return b.call(this, x, y, s); }; }

/* ================= the jump ================= */
const FALL = k(60, 9, -4, [18, 5], [-10, 10], [38, 100], [-34, 94]);
S.jump({ up: k(60, 12, -6, [22, 38], [-26, 2], [-26, 86], [38, 112]), top: k(48, 16, -8, [30, 28], [-22, 26], [30, 96], [-30, 82]), fall: FALL, land: k(33, 32, -18, [28, 4], [8, 4], [58, 62], [50, 54]) });

/* ================= air attacks: fourteen lines ================= */
const LK1 = { lk: 'f1', ln: 40 }, air = (o, w, s, f, fin, x) => ({ pre: [[0.62, w, ss]], hits: [{ s, f, ...o }], fin: fin || [[0.75, FALL], [1, FALL]], ...x });
S.air({
/* hurdler: the lead leg, the other hand to its toe */
'Air Snap Kick': air(LK1, k(50, 10, -5, [24, 40], [-24, 26], [-24, 72], [34, 96]), k(52, 22, -13, [69, 59], [-40, 40], [-24, 70], [62, 80], { pt: 24 }), k(52, 26, -15, [69, 59], [-46, 44], [-28, 66], [64, 74], { pt: 24 })),
/* steeplechase: the leg comes down from above, the arms go up */
'Air Drop Heel': air(LK1, k(54, -8, 5, [46, 66], [-20, 20], [-30, 76], [26, 104]), k(52, 26, -14, [53, 9], [-40, 48], [-26, 90], [44, 116], { pt: 20 }), k(52, 32, -18, [53, 9], [-48, 50], [-22, 84], [56, 106], { pt: 20 })),
/* scissors of the high jump, upright, arms low */
'Air Flick': air(LK1, k(52, 4, -2, [-20, 20], [22, 26], [34, 84], [-28, 76]), k(52, -14, 9, [55, 15], [-44, 6], [-40, 62], [24, 66]), k(52, -18, 11, [55, 15], [-50, 14], [-44, 66], [26, 60])),
/* the sail of the long jump: both legs ahead, the arms between them */
'Air Heel': air(LK1, k(54, -16, 10, [18, 28], [8, 14], [14, 138], [-2, 140]), k(52, 12, -4, [68, 64], [62, 48], [54, 80], [44, 72]), k(52, 18, -7, [68, 64], [64, 46], [58, 72], [50, 64])),
/* shot put: from the hip through the shoulder, one leg kicked out behind */
'Dive Strike': air({}, k(48, 4, -2, [22, 22], [-16, 18], [-14, 84], [38, 96], { tw: -44 }), k(52, 40, -26, [24, 22], [-52, 40], [68, 76], [-14, 54], { tw: 40 }), k(52, 45, -30, [22, 22], [-56, 46], [70, 64], [-18, 58], { tw: 46 })),
/* triple jumper stamping into the board, arms high */
'Air Dive': air(LK1, k(46, 10, -6, [26, 30], [22, 24], [30, 70], [-22, 74]), k(52, -14, 9, [44, -1], [34, 6], [22, 138], [-40, 114]), k(52, -18, 12, [44, -1], [36, 4], [18, 138], [-46, 110])),
/* blink past them, then the runner's hitch kick until he stops */
mlAirFlick: { pre: [[0.5, k(46, 26, -14, [14, 26], [-26, 20], [-26, 66], [36, 78])], [0.82, k(54, 38, -24, [40, 34], [-56, 26], [-14, 60], [60, 78])]], hits: [{ s: k(56, 22, -13, [54, 26], [-54, 26], [-28, 76], [48, 96]) }], fin: [[0.36, k(58, -4, 2, [-36, 24], [46, 30], [42, 104], [-34, 86])], [0.7, k(58, -6, 4, [42, 24], [-34, 20], [-34, 88], [38, 108])], [1, FALL]] },
/* the full stride over the barrier */
mlAirSlash: { pre: [[0.55, k(44, 18, -10, [22, 34], [-20, 26], [-20, 62], [34, 78])]], hits: [{ s: k(52, 34, -21, [69, 57], [-66, 46], [-14, 64], [68, 84], { pt: 26 }), f: k(52, 38, -24, [69, 57], [-67, 50], [-10, 60], [70, 78], { pt: 26 }) }], fin: [[0.3, k(54, 14, -8, [50, 26], [-40, 26], [-28, 80], [44, 96])], [0.62, k(58, 0, 0, [-24, 18], [34, 24], [38, 100], [-34, 88])], [1, FALL]] },
/* a slide on the air, side on, one hand trailing */
mlAirSide: { pre: [[0.55, k(46, 0, 0, [16, 30], [2, 12], [-28, 70], [28, 84], { tw: -20 })]], hits: [{ s: k(52, -48, 32, [68, 65], [24, 24], [-66, 44], [2, 60], { pt: 28 }), f: k(52, -52, 34, [68, 65], [20, 22], [-68, 40], [4, 56], { pt: 28 }) }], fin: [[0.32, k(54, -26, 16, [46, 38], [18, 14], [-42, 62], [20, 84])], [0.66, k(54, 6, -2, [26, 18], [-4, 14], [28, 86], [-30, 84])], [1, FALL]] },
/* pole vaulter coming down feet first: one long line from hands to toes */
mlAirLineK: { pre: [[0.55, k(46, 22, -8, [28, 44], [22, 36], [36, 66], [-22, 70])]], hits: [{ s: k(50, -42, 28, [68, 54], [58, 38], [-72, 104], [-6, 74]), f: k(50, -44, 29, [68, 52], [59, 35], [-74, 98], [-4, 70]) }], fin: [[0.7, FALL], [1, FALL]] },
/* off the wall behind him, then bounding: the hop of the triple jump */
mlAirKickoff: { at: e => [e.S + 3], pre: [[0.45, k(46, 24, -14, [20, 26], [-22, 24], [36, 84], [-24, 66])], [0.88, k(44, 16, -8, [18, 26], [-46, 30], [-26, 62], [-30, 70])]], hits: [{ s: k(60, 18, -10, [28, 44], [-54, 18], [44, 104], [38, 98], { pt: 24 }), f: k(60, 14, -8, [32, 44], [-56, 22], [40, 112], [34, 108], { pt: 24 }) }], fin: [[0.36, k(60, 2, -1, [46, 28], [-36, 28], [-34, 86], [-38, 92])], [0.7, k(58, 4, -2, [-20, 18], [32, 24], [36, 102], [-32, 90])], [1, FALL]] },
/* off the wall into a flying side step: one arm thrown up, the other down */
mlAirRebSlash: { at: e => [e.S + 3], pre: [[0.45, k(44, 28, -16, [22, 24], [-20, 28], [40, 74], [-20, 60])], [0.88, k(42, 20, -11, [16, 30], [-46, 26], [40, 60], [-28, 58])]], hits: [{ s: k(54, -26, 17, [67, 64], [-28, 14], [-26, 144], [-6, 60], { pt: 26 }), f: k(54, -29, 19, [67, 64], [-32, 16], [-32, 142], [-10, 58], { pt: 26 }) }], fin: [[0.32, k(54, -10, 6, [44, 34], [-26, 20], [6, 142], [-26, 70])], [0.66, k(56, 6, -3, [16, 16], [8, 22], [36, 98], [-30, 86])], [1, FALL]] },
/* back somersault, tight, and the legs snap out over the head */
mlAirFlip: { roll: 1, at: e => [e.S + 3], pre: [[0.4, k(50, -14, 8, [20, 30], [6, 20], [20, 126], [4, 128])], [0.62, k(44, 30, 8, [16, 26], [10, 20], [30, 44], [26, 40])], [0.9, k(44, 28, 8, [16, 28], [8, 20], [30, 44], [26, 40])]], hits: [{ s: k(52, -58, 36, [66, 84], [36, 24], [-60, 40], [-20, 48], { pt: 24 }), f: k(52, -54, 34, [66, 86], [40, 28], [-58, 38], [-16, 48], { pt: 24 }) }], fin: [[0.35, k(52, -20, 12, [34, 50], [26, 20], [-36, 66], [20, 86])], [0.7, FALL], [1, FALL]] },
/* the high jumper's straddle: chest down, the rear leg high over the bar */
mlAirBackK: { at: e => [e.S + 3], pre: [[0.45, k(50, -4, 2, [18, 24], [-10, 8], [30, 116], [-30, 84])], [0.88, k(44, 24, -14, [22, 30], [-40, 26], [-22, 60], [36, 70])]], hits: [{ s: k(52, 56, -38, [46, 24], [-60, 84], [70, 50], [34, 36], { pt: -24 }), f: k(52, 60, -41, [42, 20], [-58, 90], [70, 44], [30, 34], { pt: -24 }) }], fin: [[0.32, k(54, 36, -22, [30, 14], [-46, 48], [52, 62], [-8, 60])], [0.66, k(56, 12, -6, [20, 10], [-16, 20], [38, 92], [-30, 80])], [1, FALL]] },
});

/* ================= last: height, somersault, the end of air Lv3, and what his afterimages are made of ================= */
/* no joint flies: from one picture to the next hands and feet go CALM px at most (a blow about to land SNAP, the very picture of the hit and of a turn: free) */
const CALM = 25, SNAP = 45, TIPS = ['h1', 'h2', 'f1', 'f2'], ANG = ['a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l', 't', 'c', 'hd'], turn = d => { d = d % 360; return d > 180 ? d - 360 : d < -180 ? d + 360 : d; };
function calm(m, e, q) { const f = e.f, fr = game.frame; let c = m.c; if (c && c.fr === fr) c = m.p; else m.p = c;
  let r = q; const H = e.mv && e.mv.kHits, near = e.mv && (H && H.some(h => h.su > f.mf && h.su - f.mf <= 4) || e.live && f.mf - e.S < 3), now = H && H.some(h => h.su === f.mf + 1);
  const gap = c ? fr - c.fr : 99; if (gap <= 26 && c.d === f.facing && !q.ro && !c.q.ro && !(e.sup && now)) { const A = solve(c.q), step = k => { const o = { ...q }; for (const n of ANG) o[n] = (c.q[n] || 0) + turn((q[n] || 0) - (c.q[n] || 0)) * k; return o; }, far = o => { const B = solve(o); return Math.max(...TIPS.map(n => Math.hypot(B[n][0] - A[n][0], B[n][1] - A[n][1]))); }, lim = (near ? SNAP : e.mv ? CALM : 40) * (gap === 2 ? 2 : 1);
    if (far(q) > lim) { let a = 0, b = 1; for (let i = 0; i < 6; i++) { const x = (a + b) / 2; if (far(step(x)) > lim) b = x; else a = x; } r = step(Math.max(a, 0.22)); } }
  m.c = { fr, d: f.facing, q: r }; return r; }
const MEM = new WeakMap(), SKIM = 'mlLv2Air', RAIL = 'mlLv3Air';
{ const b = LOOK.miles.pose; LOOK.miles.pose = function (e, p) { const f = e.f, fr = game.frame; let m = MEM.get(f); if (!m) MEM.set(f, m = { o: null, id: null });
  let q = b.apply(this, arguments) || p; const id = e.mv && e.sup ? e.id : null;
  if (id === RAIL) { m.o = e.mv.kHits && e.t > e.mv.kHits[e.mv.kHits.length - 1].su ? { fr, t0: null } : null; m.q = q; m.hu = q.hu; }
  else if (m.o) { const o = m.o, up = f.y > 0, free = !e.mv && (f.state === 'jump' || f.state === 'land' || f.state === 'stand') && Math.abs(e.vx) < 0.4 && f.y < 30; if (!free) m.o = null; else { if (o.t0 == null && !up) o.t0 = fr; const d = o.t0 == null ? 0 : fr - o.t0; if (d > OUT3[OUT3.length - 1][0]) m.o = null; else { let r = track(OUT3, d, {}); const n = fr - o.fr; if (n < 5 && m.q) r = blendW(m.q, r, ss(n / 5)); r.hu = hipFor(r) - f.y / Z; if (d > 56) r = blendW(r, { ...q, hu: q.hu == null ? hipFor(q) : q.hu }, ss((d - 56) / 10)); r.up = r.ro = 0; q = r; } } }
  /* the vaulter comes down out of a move that ends on the floor by itself: deep knees, whatever way he is turned */
  if (e.mv) m.v = e.id === 'mlAirLineK' ? { fr } : null; else if (m.v) { const d = fr - m.v.fr; if (d > 12 || f.y > 0 || f.state !== 'stand' && f.state !== 'land') m.v = null; else { const w = ss((d - 3) / 9), o = { ...q }; for (const n of ANG) o[n] = (DEEP[n] || 0) + turn((q[n] || 0) - (DEEP[n] || 0)) * w; o.hu = null; q = o; } }
  q = calm(m, e, q);
  const H = id && e.mv.kHits; if (H && H.length && (id === SKIM || id === RAIL) || q.up || q.ro) { q = { ...q }; if (q.hu == null) q.hu = f.y > 0 ? f.hipUp : hipFor(q); const mf = f.mf, sf = game.superFlash && game.superFlash.f === f;
    if (id === SKIM && !sf) { const g = ss((mf - 0.5) / 4.5); q.hu = mix(q.hu, hipFor(q) - f.y / Z, g); }
    if (id === RAIL && !sf) q.hu -= Math.max(0, f.y - 52) / Z * ss((mf - 0.5) / 4.5);
    if (q.up) q.hu += q.up / Z;
    if (q.ro) { const a = q.ro; q.t += a; for (const n of ['a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l']) q[n] -= a; while (q.t > 180) q.t -= 360; } }
  if (e.sup && q.t > 48) q = { ...q, t: q.t - 360 }; /* (the blocks and the somersault are meant: the rule against crawling does not see them) */
  const T = f.mlkH = f.mlkH || [], l = T[T.length - 1], hu = q.hu != null ? q.hu : f.y > 0 ? f.hipUp : hipFor(q), low = q.hu != null && f.y > 0, h = { fr, x: f.x, y: low ? 0 : f.y, d: f.facing, p: { ...q }, hu: low ? hu + f.y : hu }; if (l && l.fr === fr) T[T.length - 1] = h; else { T.push(h); if (T.length > 16) T.shift(); }
  return q; }; }
/* the older start-up shapes sit on top of these wind-ups under the moves' names: off */
if (typeof TELL_MOVE !== 'undefined') { const T = TELL_MOVE.miles = TELL_MOVE.miles || {}; for (const n of ['Air Flicker', 'Air Cut Kick', 'Air Side Pass', 'Air Line Kick', 'Air Kick-off', 'Air Rebound Kick', 'Air Back-flip Kick', 'Air Back Kick', 'Dive Strike', 'Air Dive']) T[n] = ''; }
})();
