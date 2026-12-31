'use strict';
/* HOHEN IN THE AIR AND IN HIS SUPERS (1.8.8). DRAWING ONLY: stones, golem, frames and hit boxes stay as they are. Format: js/looks/spec/show.js.
   An old scholar who never learned to fight. The STONES strike and carry him; he points, conducts, is dragged along, gets out of the way of his own work, and collects himself afterwards.
   In the air the ring holds him under the arms: legs dangle late, one clear gesture per order, a clumsy landing. V = px over his feet (on the floor: over the floor). */
(() => {
if (typeof STAGE_ACT === 'undefined' || !LOOK.alchemist) return;
const { clamp, mix, ss, eo } = LK, KEY = 'alchemist', kit = MO.make(KEY, { lead: { a1u: 1.2, a2u: 0.5, t: 0.3, c: 0, tw: 0.6, hu: 0, pt: 0, l1u: -0.8, l2u: -1.6, hd: -1 } }), { V, place } = kit;
const S = STAGE_ACT(KEY, kit, { v2: 1, landF: 16 });
/* the older pose layer of the six air arts lies on top of everything: off for these (the Elbow Drive keeps it) */
if (typeof halPose === 'function') { const b = halPose; halPose = function (f) { return f && f.move && f.move.haM ? null : b.apply(this, arguments); }; }

/* ---- last word: he may lean (the older 'stand straight' clamp is off), hanging legs swing after him, on the floor a foot that goes somewhere is lifted ---- */
const FM = new WeakMap(), feet = (q, e) => { const f = e.f, fr = game.frame; let m = FM.get(f); if (!m) FM.set(f, m = { fr: -9, l: [0, 0], x: [0, 0] }); const J = solve(q), X = [J.f1[0], J.f2[0]], hu = hipFor(q);
  if (m.fr !== fr) { const n = fr - m.fr; for (let i = 0; i < 2; i++) { const v = n > 0 && n < 4 ? Math.abs(X[i] - m.x[i]) / n : 0; m.l[i] = mix(n < 4 ? m.l[i] : 0, clamp((v - 0.6) * 3, 0, 11), 0.45); m.x[i] = X[i]; } m.fr = fr; }
  const k = m.l[0] >= m.l[1] ? 0 : 1; if (m.l[k] < 0.3) return; q.hu = hu; const n = k ? 'f2' : 'f1'; place(q, n, X[k] * kit.Z, (J[n][1] + hu) * kit.Z + m.l[k], 1); q.hu = hipFor(q); };
/* his arms are never faster than he is: a hand that would have to jump arrives late instead (24 px a picture, 40 while a blow lands; a locked hand is left alone). Drawing memory only. */
const AM = new WeakMap(), n180 = a => ((a % 360) + 540) % 360 - 180;
const arms = (q, e, lk) => { const f = e.f, sf = game.superFlash && game.superFlash.f === f ? game.superFlash.t : 0, key = game.frame + ':' + sf; let m = AM.get(f); if (!m) AM.set(f, m = { fr: -9 });
  if (m.key !== key) { m.from = game.frame - m.fr <= 2 ? m.now : null; m.key = key; m.fr = game.frame; }
  const J = solve(q), lim = (e.live || e.t > e.S - 3 && e.t <= e.S) && !sf ? 40 : 23; if (m.from) for (const [n, u, l] of [['h1', 'a1u', 'a1l'], ['h2', 'a2u', 'a2l']]) { if (lk && n === 'h1' && e.t > e.S - 4 && e.t <= e.end + 1) continue; const A = J[n], B = m.from[n], d = Math.hypot(A[0] - B[0], A[1] - B[1]); if (d <= lim) continue; const k = lim / d, x = m.from.q; q[u] = x[u] + n180(q[u] - x[u]) * k; q[l] = x[l] + n180(q[l] - x[l]) * k; }
  if (!lk || !e.live) for (const n of ['h1', 'h2']) { const A = lkJ(f, q, q.hu == null ? hipFor(q) : q.hu), dx = A[n][0] - A.head[0], dy = A[n][1] - A.head[1], d = Math.hypot(dx, dy) || 1; if (d < 20) place(q, n, A.head[0] + dx / d * 21, A.head[1] - e.y + dy / d * 21, 1); }
  const N = solve(q); m.now = { h1: N.h1, h2: N.h2, q: { a1u: q.a1u, a1l: q.a1l, a2u: q.a2u, a2l: q.a2l } }; };
const last = (kick, lk) => (q, e) => { orUpright = false; arms(q, e, lk); if (e.y > 8) { const s = game.frame * 0.19, k = clamp((e.y - 8) / 20, 0, 1) * (e.sup ? 1 : 0.7); if (!kick) q.l1l += Math.sin(s) * 5 * k; q.l2u += Math.sin(s + 0.9) * 2.5 * k; q.l2l += Math.sin(s + 0.4) * 7 * k; } else feet(q, e); return q; };

/* ---- things he does again and again ---- */
const REST = V(75.6, 1, 5, [6], [-8], [21, 103], [-13, 88], { tw: 10, pt: -5 });
const KNEES = (d = 0) => V(56 + d, 38 - d, -17 + d, [20], [-16], [33, 47 + d], [14, 47 + d]);            // hands on his knees, breathing
const COAT = V(76, -3, 7, [7], [-9], [18, 112], [12, 108]), TUG = V(75, 2, 8, [7], [-9], [20, 88], [10, 84]); // takes the lapels, pulls the coat straight
const HELD = V(70, -5, 9, [9, -2], [-9, -5], [44, 104], [-48, 100]);                                        // the ring has him under the arms
const CLUMSY = V(50, 17, -5, [26], [-24, 3], [40, 80], [-36, 86]);                                          // down, knees everywhere

S.sup({
/* ---- MAGNUM OPUS: the boulder grows, he backs away from it; both palms push it off, he runs after it with flying arms and jumps at the bang ---- */
alOpus: { at: e => [1, 9, 17, 25].map(n => e.S + n), tail: 42, mod: last(),
  open: [[.14, V(64, 20, -6, [6], [-10], [20, 84], [12, 80])], [.21, V(62, 22, -8, [6], [-10], [17, 83], [15, 79])], [.28, V(64, 20, -5, [6], [-10], [21, 85], [11, 81])], [.35, V(62, 22, -8, [6], [-10], [18, 83], [14, 80])],
    [.56, V(77, -5, 9, [3, 5], [-7, 4], [44, 112], [-47, 110])], [.72, COAT], [1, V(76, -4, 1, [8], [-11], [24, 164], [-15, 88], { tw: -12 })]],
  pre: [[.2, V(76, -3, 1, [8], [-11], [26, 162], [-15, 88], { tw: -8 })], [.44, V(73, -11, 13, [4], [-22], [34, 134], [16, 122], { tw: 4 })], [.66, V(70, -17, 18, [16, 16], [-30], [31, 116], [22, 106])], [.98, V(64, -9, 9, [14], [-34], [20, 92], [12, 84], { tw: -8 })]],
  hits: [
    { s: V(64, 22, -12, [34], [-40], [52, 86], [44, 76], { tw: 8 }), f: V(63, 28, -17, [36], [-42], [58, 82], [50, 74], { tw: 8 }) },
    { s: V(69, 24, -13, [-6, 16], [22], [40, 110], [-26, 112], { tw: -14, pt: -30 }) },
    { s: V(68, 17, -6, [42], [-28, 10], [54, 134], [-34, 128], { tw: 26, pt: 20 }) }],
  last: { s: V(75, -15, 15, [30, 26], [-13], [42, 142], [-42, 126], { tw: 6 }), f: V(74, -19, 19, [32, 30], [-13], [38, 148], [-46, 130], { tw: 6 }) },
  fin: [[.09, V(73, -16, 16, [28, 14], [-14], [36, 138], [-42, 122])], [.2, V(66, 4, 2, [20], [-20], [34, 98], [-26, 96])], [.34, KNEES()], [.44, KNEES(5)], [.53, KNEES()], [.71, COAT], [.8, TUG], [1, REST]] },

/* ---- GRAND OPUS: one stretched finger draws the circle, he checks it; the pull has him on his toes, he digs his heels in, hides behind his forearm, peeps over it; then the last word with both arms ---- */
alOpusMax: { at: e => [12, 24, 36, 48, 62, 75, 87, 99, 111, 124].map(n => Math.max(1, n + e.S - 28)), tail: 46, mod: last(),
  open: [[.16, V(66, 17, -4, [5], [-9], [14, 100], [-6, 92], { tw: 8 })], [.24, V(65, 19, -6, [5], [-9], [16, 98], [-4, 91], { tw: 8 })], [.32, V(66, 17, -4, [5], [-9], [13, 100], [-7, 92], { tw: 8 })], [.52, V(77.5, -7, 11, [2, 6], [-6, 5], [43, 122], [-47, 118])],
    [.66, TUG], [.8, V(76, -1, 5, [7], [-9], [22, 104], [-14, 88])], [1, V(77, -5, -1, [7], [-10], [25, 167], [-15, 88], { tw: -8 })]],
  hits: [
    { s: V(74, 7, -5, [24], [-14], [51, 136], [-20, 92], { tw: 22 }) },
    { s: V(62, 25, -13, [36], [-26], [62, 76], [-28, 104], { tw: 36, pt: 10 }), f: V(58, 29, -15, [37], [-27], [56, 56], [-32, 106], { tw: 34, pt: 10 }) },
    { s: V(56, 30, -14, [35], [-28], [24, 42], [-36, 104], { tw: -6 }) },
    { w: V(66, 6, 2, [22], [-22], [2, 84], [-26, 94], { tw: -28 }), s: V(77, -5, -2, [9], [-12], [28, 165], [-16, 88], { tw: 6 }), f: V(68, 19, -8, [24], [-14], [16, 92], [-20, 84], { tw: 4 }) },
    { w: V(69, 17, -7, [24], [-14], [18, 92], [-20, 84], { tw: 4 }), s: V(67, -13, 15, [7], [-28], [38, 116], [22, 104], { tw: -4 }) },
    { s: V(77.5, 5, 0, [6, 7], [-12, 10], [47, 146], [36, 138]), f: V(78, 8, -2, [8, 9], [-16, 16], [49, 148], [40, 142]) },
    { w: V(74, -8, 10, [16], [-20], [44, 124], [38, 114]), s: V(62, -23, 22, [38], [-18], [36, 108], [30, 96]), f: V(61, -25, 24, [40], [-18], [34, 106], [28, 94]) },
    { w: V(66, -14, 16, [20], [-24], [32, 104], [4, 96], { tw: 10 }), s: V(60, -7, 9, [0], [-32], [31, 101], [-24, 82], { tw: 34, pt: 20 }) },
    { s: V(60, 20, -7, [26], [-32], [44, 58], [-40, 84], { tw: 16, pt: 8 }), f: V(57, 23, -8, [28], [-34], [42, 46], [-44, 74], { tw: 14, pt: 8 }) }],
  last: { w: V(49, 27, -9, [34], [-38], [42, 24], [-22, 34], { tw: 4 }), s: V(74, -8, 0, [30], [-28], [48, 158], [-48, 150]), f: V(74, -12, 3, [32], [-28], [52, 156], [-54, 146]) },
  fin: [[.13, V(74, -10, 2, [31], [-28], [50, 155], [-52, 144])], [.25, V(71, -17, 14, [32, 16], [-20], [44, 126], [30, 138])], [.4, V(67, 2, 4, [22], [-22], [32, 96], [-24, 94])], [.5, KNEES()], [.58, KNEES(6)], [.66, KNEES()], [.82, COAT], [.89, TUG], [1, REST]] },

/* ---- FALLING OBELISK: hoisted like a coat on a hook he points where it shall fall, with the one hand, with the other; his own stones nearly get him, then both arms bring the last one down ---- */
alcLv2Air: { tail: 40, mod: last(),
  open: [[.16, V(56, 20, -6, [20, 22], [4, 18], [28, 84], [18, 80])], [.23, V(57, 18, -4, [18, 20], [6, 20], [26, 86], [20, 82])], [.3, V(56, 20, -6, [20, 22], [4, 18], [28, 84], [18, 80])], [.52, V(70, 11, 7, [6, -4], [-6, -6], [22, 72], [6, 70])],
    [.7, V(70, 10, 6, [2, -4], [-12, -3], [24, 72], [8, 70])], [1, V(68, -7, 2, [12, 4], [-10, -4], [25, 152], [-16, 78], { tw: -14 })]],
  hits: [
    { s: V(66, 14, -7, [2, -2], [-20, 4], [50, 80], [-22, 90], { tw: 24 }), f: V(65, 16, -8, [-6, 0], [-28, 8], [49, 76], [-24, 92], { tw: 26 }) },
    { w: V(68, -4, 4, [12, 4], [-10, 0], [34, 138], [-18, 84], { tw: -4 }), s: V(62, 22, -11, [8, 8], [-30, 12], [50, 62], [-34, 106], { tw: 36, pt: 10 }) },
    { w: V(67, 0, 4, [4, 4], [6, 6], [10, 92], [14, 118], { tw: -26, pt: -20 }), s: V(65, 11, -5, [-18, 4], [16, 12], [-28, 94], [54, 82], { tw: -56, pt: -34 }), f: V(65, 13, -6, [-24, 8], [18, 14], [-30, 98], [54, 76], { tw: -58, pt: -34 }) },
    { w: V(66, 2, 6, [4, 10], [6, 12], [22, 104], [38, 96], { tw: -16, pt: -10 }), s: V(58, -21, 22, [36, 32], [22, 38], [32, 116], [20, 106]), f: V(57, -24, 24, [38, 38], [24, 42], [30, 116], [18, 106]) },
    { w: V(62, -6, 10, [22, 20], [2, 14], [30, 112], [-10, 108]), s: V(68, 15, 2, [-22, 4], [-34, 14], [36, 124], [-44, 112], { tw: 10 }), f: V(68, 8, 6, [-8, 0], [-20, 4], [38, 116], [-42, 108], { tw: 6 }) },
    { s: V(68, 7, -2, [12, -2], [-8, -4], [48, 100], [-14, 80], { tw: 20 }) }],
  last: { w: V(70, -15, 4, [14, 14], [-18, 6], [30, 152], [8, 164]), s: V(58, 27, -14, [10, 10], [-38, 18], [58, 66], [44, 58], { tw: 6 }), f: V(57, 31, -17, [14, 14], [-42, 24], [56, 56], [42, 50], { tw: 6 }) },
  fin: [[.1, V(58, 28, -14, [12, 12], [-38, 20], [55, 58], [40, 52])], [.26, HELD], [.38, V(70, -9, 11, [14, 2], [-12, -4], [40, 116], [-40, 114])], [.5, CLUMSY], [.6, KNEES()], [.68, KNEES(5)], [.82, COAT], [.9, TUG], [1, REST]] },

/* ---- STONE TIDE: he rows; the tide takes the oars and drags him; he finds its rhythm and conducts it; one grand last gesture, and a bow ---- */
alcLv3Air: { tail: 44, mod: last(),
  open: [[.16, V(58, 14, -2, [14, 18], [-2, 14], [30, 92], [-20, 90])], [.24, V(58, 18, -5, [16, 20], [0, 16], [32, 88], [-24, 94])], [.32, V(58, 14, -2, [14, 18], [-2, 14], [30, 92], [-20, 90])], [.52, HELD], [.7, V(66, -5, 8, [26, 18], [10, 10], [18, 98], [10, 94])], [1, V(62, 21, -11, [32, 22], [14, 14], [57, 88], [49, 80])]],
  hits: [
    { s: V(60, -14, 14, [38, 16], [22, 8], [18, 84], [10, 80]) },
    { w: V(61, 22, -11, [30, 24], [12, 16], [58, 90], [50, 82]), s: V(60, -18, 17, [40, 18], [24, 10], [12, 88], [4, 84]) },
    { w: V(61, 26, -14, [28, 26], [10, 18], [58, 82], [52, 72]), s: V(58, -26, 25, [38, 34], [26, 38], [14, 98], [-14, 98]) },
    { w: V(62, -4, 8, [20, 18], [4, 16], [40, 112], [26, 104]), s: V(66, 33, -20, [-22, 6], [-38, 18], [64, 94], [58, 82], { tw: 6 }), f: V(65, 37, -24, [-28, 14], [-44, 26], [66, 90], [60, 78], { tw: 6 }) },
    { s: V(67, 34, -21, [-36, 24], [-26, 4], [58, 80], [66, 96], { tw: -8 }) },
    { w: V(66, 20, -8, [-10, 6], [-20, 8], [52, 100], [46, 92]), s: V(66, -13, 15, [30, 16], [14, 4], [40, 126], [28, 118]) },
    { w: V(68, -5, 6, [12, 4], [-8, -2], [30, 142], [-24, 96], { tw: -8 }), s: V(69, 6, 0, [6, -4], [-12, -2], [46, 86], [-44, 104], { tw: 22 }) },
    { w: V(69, 2, 3, [4, -4], [-8, -4], [30, 80], [-46, 108], { tw: 10 }), s: V(69, -2, 5, [10, -4], [-6, -6], [40, 136], [-36, 82], { tw: -18, pt: -8 }) },
    { w: V(68, 3, 2, [8, 2], [-6, 0], [18, 104], [-4, 98], { tw: 0 }), s: V(70, -6, 6, [16, 2], [-20, -2], [48, 118], [-48, 112], { tw: 4 }) },
    { w: V(68, 0, 3, [2, 4], [6, 4], [10, 96], [16, 112], { tw: -30, pt: -18 }), s: V(66, 10, -4, [-18, 2], [18, 12], [-30, 98], [54, 90], { tw: -58, pt: -34 }) },
    { w: V(68, -4, 6, [-6, 6], [10, 8], [22, 132], [36, 134], { tw: -20, pt: -10 }), s: V(62, 20, -10, [18, 16], [-22, 10], [50, 66], [38, 60], { tw: 6 }) },
    { s: V(71, -10, 6, [8, -3], [-14, -4], [45, 136], [22, 162]) },
    { w: V(71, -11, 7, [10, -2], [-14, -2], [42, 142], [18, 163]), s: V(61, 15, -7, [22, 16], [-28, 14], [54, 82], [-46, 96], { tw: 14 }) }],
  last: { w: V(56, 24, -9, [24, 26], [2, 22], [-22, 72], [-30, 78], { tw: 0 }), s: V(71, 6, -2, [26, 14], [-38, 8], [52, 150], [-44, 92], { tw: 18 }), f: V(71, 9, -4, [28, 18], [-44, 14], [58, 140], [-52, 90], { tw: 22 }) },
  fin: [[.2, V(71, 7, -3, [26, 14], [-40, 10], [56, 138], [-50, 90], { tw: 20 })], [.36, HELD], [.48, V(71, -7, 10, [14, 2], [-12, -4], [39, 114], [-39, 112])], [.56, CLUMSY], [.65, V(74, -3, 6, [9], [-11], [30, 110], [-26, 104])], [.78, V(66, 30, -10, [12], [-14], [22, 78], [-34, 92], { tw: 10 })], [.84, V(66, 31, -10, [12], [-14], [22, 77], [-35, 92], { tw: 10 })], [1, REST]] } });

/* ---------- in the air: the stones carry him, he gives one order ---------- */
const arts = e => (e.mv.haM ? e.mv.haM.at.map(t => e.S + 1 + t) : [e.S + 1]);
const DOWN = [[.45, HELD], [1, V(70, -3, 7, [16, 2], [-10, -3], [45, 108], [-48, 104])]];
const A = {
/* the stone fist goes and takes the arm along; the legs find out later */
'Stone Flick': { pre: [[.62, V(64, -5, 7, [16, 14], [0, 8], [14, 106], [-14, 92], { tw: -24 })]],
  hits: [{ s: V(67, 9, -3, [8, 4], [-14, 6], [52, 117], [-22, 100], { tw: 28 }), f: V(67, 11, -4, [-8, 2], [-32, 14], [52, 117], [-30, 104], { tw: 30 }), lk: 'h1', ln: 30 }], fin: DOWN },
/* both hands on the heavy block, hauled off his seat by it */
'Ring Strike': { pre: [[.35, V(62, -4, 6, [18, 18], [2, 14], [16, 100], [6, 94], { tw: -16 })], [.72, V(60, -15, 13, [26, 24], [10, 22], [-2, 98], [-12, 92], { tw: -30 })]],
  hits: [{ s: V(68, 13, -6, [16, 14], [-14, 14], [55, 115], [46, 104], { tw: 12 }), f: V(68, 18, -10, [-10, 10], [-34, 22], [55, 115], [46, 104], { tw: 14 }), lk: 'h1', ln: 30 }], fin: DOWN },
/* overarm, like somebody who has never thrown anything */
'Air Stone Throw': { pre: [[.35, V(64, 2, 3, [14, 12], [-6, 6], [20, 118], [22, 96], { tw: -10 })], [.8, V(66, -15, 10, [22, 16], [-10, 4], [8, 156], [36, 108], { tw: -34, pt: -10 })]],
  hits: [{ s: V(64, 21, -11, [-2, 4], [-28, 14], [60, 94], [-22, 92], { tw: 34, pt: 12 }), f: V(63, 27, -15, [-8, 10], [-36, 24], [50, 66], [-34, 104], { tw: 40, pt: 14 }) }], fin: DOWN },
/* the ring takes the boot up and he leans out of its way, arms flapping */
'Saturn Ring': { kick: 1, pre: [[.4, V(65, 6, 2, [12, 20], [-8, 6], [32, 100], [-26, 84], { tw: 14 })], [.78, V(68, -12, 12, [30, 50], [-8, 0], [30, 126], [-42, 96], { tw: 6, pt: 10 })]],
  hits: [{ s: V(74, -25, 21, [70, 95], [-12, 2], [18, 122], [-48, 100], { tw: 16, pt: 34 }), f: V(74, -29, 24, [70, 95], [-18, 8], [8, 128], [-52, 110], { tw: 18, pt: 34 }), lk: 'f1', ln: 30 }], fin: DOWN },
/* sits down on nothing and falls: mind your heads */
'Falling Stone': { pre: [[.5, V(60, 4, 4, [28, 22], [14, 16], [34, 118], [22, 112])]],
  hits: [{ s: V(57, 11, -2, [46, 20], [34, 10], [57, 102], [48, 90]), f: V(57, 8, 1, [48, 28], [34, 20], [57, 102], [48, 90]), lk: 'h1', ln: 30 }], fin: [[.1, V(44, 14, -4, [30], [-10, 0], [44, 76], [30, 66])], [.4, V(50, 24, -8, [26], [-20], [34, 62], [-20, 76])], [.72, COAT], [1, REST]] },
/* one stiff leg down like a walking stick, the other knee pulled up out of the way */
'Meteor Knee': { kick: 1, pre: [[.5, V(62, -6, 9, [30, 26], [6, 20], [28, 120], [-24, 112])]],
  hits: [{ s: V(62, -17, 16, [47, -1], [8, 28], [24, 134], [-36, 116], { pt: 20 }), f: V(63, -19, 18, [47, -1], [4, 38], [20, 138], [-42, 124], { pt: 20 }), lk: 'f1', ln: 30 }], fin: [[.1, V(52, 8, -2, [34], [-14, 4], [40, 92], [-34, 96])], [.36, V(56, 20, -7, [24], [-18], [32, 74], [-26, 84])], [.7, COAT], [1, REST]] },
/* the hand opens a fan: low, level, high */
'Shard Fan': { at: arts, pre: [[.4, V(63, -4, 6, [14, 12], [-4, 8], [10, 104], [22, 94], { tw: -28 })], [.78, V(62, -9, 9, [18, 18], [0, 14], [-10, 98], [26, 92], { tw: -48, pt: -12 })]],
  hits: [{ s: V(63, 15, -7, [2, 4], [-20, 10], [52, 72], [-18, 88], { tw: 26 }) }, { s: V(65, 8, -3, [0, 0], [-26, 10], [52, 100], [-28, 96], { tw: 34 }) }], last: { s: V(67, -2, 2, [4, -2], [-26, 6], [42, 136], [-38, 104], { tw: 40 }), f: V(67, -4, 3, [8, -2], [-22, 4], [38, 142], [-41, 106], { tw: 40 }) }, fin: DOWN },
/* it is far too heavy for him: over his head with both arms, and he goes down after it */
'Falling Boulder': { pre: [[.3, V(62, 6, 2, [16, 16], [0, 12], [34, 96], [22, 90])], [.82, V(68, -17, 9, [16, 16], [-14, 8], [26, 148], [4, 160], { tw: 0 })]],
  hits: [{ s: V(62, 26, -14, [8, 12], [-32, 18], [60, 80], [48, 70], { tw: 6 }), f: V(60, 34, -19, [-4, 18], [-40, 32], [54, 52], [42, 46], { tw: 6 }) }], fin: [[.4, V(66, 8, 2, [6, 4], [-18, 4], [42, 92], [-24, 92])], [1, V(70, -3, 7, [16, 2], [-10, -3], [45, 108], [-48, 104])]] },
/* he sits on the top step and rides the stairs down */
'Stair Dive': { at: arts, pre: [[.35, V(68, 5, 2, [20, 6], [-8, -2], [36, 104], [-32, 104])], [.8, V(62, -8, 11, [34, 34], [18, 28], [36, 118], [-34, 116])]],
  hits: [{ s: V(58, -15, 15, [52, 32], [38, 22], [32, 126], [-40, 112]), f: V(59, -20, 19, [54, 26], [40, 30], [26, 134], [-44, 118]) }], fin: [[.3, V(60, -10, 12, [44, 22], [30, 18], [34, 112], [-38, 106])], [.7, V(62, 4, 4, [26, 8], [4, 6], [38, 98], [-34, 98])], [1, V(64, 8, 2, [22, 2], [-14, 0], [40, 92], [-34, 94])]] },
/* a ship's wheel, hand over hand */
'Ring Wheel': { at: arts, pre: [[.4, V(66, -4, 7, [10, 4], [-8, 0], [38, 118], [-26, 82])], [.8, V(66, -7, 8, [16, 8], [-8, 0], [34, 132], [14, 74], { tw: -14 })]],
  hits: [{ s: V(65, 9, -3, [6, 0], [-18, 6], [50, 108], [26, 72], { tw: 16 }) }, { s: V(63, 13, -6, [2, 4], [-22, 10], [48, 84], [22, 98], { tw: 4 }) }, { s: V(65, 9, -3, [8, 0], [-16, 6], [30, 68], [48, 114], { tw: -16 }) }],
  last: { s: V(63, 15, -7, [2, 6], [-26, 12], [24, 92], [52, 82], { tw: -6 }), f: V(63, 17, -8, [0, 8], [-28, 14], [24, 98], [50, 74], { tw: -8 }) }, fin: DOWN },
/* leans on the anvil with both palms; then his fingers hurt */
'Anvil Drop': { at: arts, pre: [[.4, V(64, 12, -2, [12, 12], [-6, 8], [34, 80], [22, 74])], [.82, V(69, -11, 8, [12, 8], [-14, 2], [36, 128], [22, 122])]],
  hits: [{ s: V(66, 26, -13, [-10, 10], [-30, 20], [54, 74], [40, 68], { tw: 4 }), f: V(64, 30, -16, [-16, 18], [-34, 30], [50, 60], [36, 54], { tw: 4 }) }], fin: [[.26, V(67, -8, 11, [16, 10], [-8, 2], [32, 104], [14, 98])], [.36, V(67, -9, 11, [16, 10], [-8, 2], [36, 96], [8, 106])], [.46, V(67, -8, 11, [15, 8], [-8, 1], [31, 106], [15, 96])], [1, V(70, -3, 7, [16, 2], [-10, -3], [45, 108], [-48, 104])]] },
/* it goes off under his own shoes */
'Back Geyser': { at: arts, pre: [[.4, V(58, 12, -2, [18, 20], [2, 16], [26, 82], [14, 78])], [.84, V(54, 18, -5, [20, 26], [6, 24], [24, 70], [12, 66])]],
  hits: [{ s: V(66, -20, 19, [32, 8], [20, 0], [36, 132], [-42, 118]), f: V(66, -27, 25, [40, 18], [24, 6], [26, 142], [-50, 122]) }], fin: [[.3, V(66, -18, 18, [34, 16], [14, 2], [36, 126], [-44, 112])], [.6, HELD], [1, V(70, -3, 7, [16, 2], [-10, -3], [45, 108], [-48, 104])]] },
/* his two hands close, the two of stone do the same; he holds on tight */
'Sky Grip': { at: arts, pre: [[.4, V(66, -2, 5, [12, 4], [-8, 0], [40, 118], [30, 78])], [.8, V(68, -9, 9, [14, 6], [-12, 0], [36, 144], [36, 72], { tw: -4 })]],
  hits: [{ s: V(65, 13, -6, [2, 2], [-24, 10], [54, 106], [52, 88], { tw: 6 }), f: V(62, 4, 3, [14, 16], [-6, 14], [38, 98], [36, 84], { tw: 4 }) }], fin: DOWN },
};
for (const n in A) { const P = A[n]; P.mod = last(P.kick, P.hits.some(h => h.lk === 'h1')); if (/Stone Flick|Ring Strike|Saturn Ring/.test(n)) P.if = e => e.air || e.y > 0; }
S.air(A);
/* the air supers end with a few pictures of 'land' before he stands: the finish goes on through them (the kit would stop it there; the state is only shown to the kit as 'stand' while this one pose is worked out) */
{ const L = LOOK.alchemist, b = L.pose, T = new WeakMap(); L.pose = function (e, p) { const f = e.f; if (e.sup && f.state === 'attack') T.set(f, game.frame); if (f.state !== 'land' || f.y > 0 || game.frame - (T.get(f) || -99) > 12) return b.apply(this, arguments); f.state = 'stand'; try { return b.apply(this, arguments); } finally { f.state = 'land'; } }; }

/* what he looked like in every other picture is remembered too, so that a jump, an attack and a super start from the pose he really had */
{ const L = LOOK.alchemist, b = L.pose; L.pose = function (e, p) { const q = b.apply(this, arguments), k = kit.mem(e.f), r = q || p; if (k.own !== game.frame && r) { k.last = { ...r, hu: r.hu == null ? hipFor(r) : r.hu }; k.fr = game.frame; } return q; }; }

/* the ring picks him up under the arms, his legs come along later; it sets him down and he needs all his arms and knees for it */
S.jump({ up: V(68, -6, 9, [8, 0], [-10, -5], [41, 118], [-49, 112]), top: V(64, 3, 4, [20, 14], [4, 8], [44, 96], [-42, 92]), fall: V(69, -5, 9, [16, 3], [-12, -3], [43, 118], [-50, 112]), land: CLUMSY });
})();
