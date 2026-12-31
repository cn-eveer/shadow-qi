'use strict';
/* KAPPA MOVES LIKE AN OLD RIVER BEAST (1.8.8, owner: 'kappa properly as a beast youkai movements'). DRAWING ONLY.
   Part frog, part snapping turtle, part sumo wrestler: a deep wide squat with the claws hanging low; the HEAD leads (it darts, tilts, freezes and stares) and the dish stays level, so no water spills.
   Every blow: the spine coils the other way, a dead-still stare, then one SNAP; lands on hands and feet and creeps back. kh = tilt of the face, nk = how far the neck is out (read by the drawing in js/looks/kappa.js). */
(() => { if (typeof MO === 'undefined') return;
const { clamp, ss } = LK;
const LEAD = { hd: 2.4, kh: 2.4, nk: 1.6 };
const opt = { under: true, props: ['kh', 'nk'], lead: LEAD, out: 9 };
const m = MO.make('kappa', opt), { V, place } = m;
/* hip height, lean of the spine, its hunch, where the head points from the shoulders (0 = up, 90 = forward), tilt of the face, neck, feet, claws (stage px) */
/* never on one knee: a planted rear foot is either drawn under him (a frog's squat, knees up) or far behind on a straight leg (a wide sumo stance) */
const K = (H, lean, c, dir, kh, nk, f1, f2, h1, h2, x) => { if (f2.length === 1 && f2[0] < 0 && H < 55) { if (H < 46) { f2 = [6]; f1 = [Math.max(42, f1[0]), f1[1]]; } else f2 = [-Math.round(Math.sqrt(4761 - (H - 4) * (H - 4)))]; } const t = lean - c * 0.6, q = V(H, t, dir - t - c, f1, f2, h1, h2, x); q.c = c; q.kh = kh; q.nk = nk; place(q, 'h1', h1[0], h1[1], 1); place(q, 'h2', h2[0], h2[1], 1); return q; };
opt.rest = null;
const snap = k => Math.pow(k, 2.6), jerk = k => clamp(k * 1.6, 0, 1), soft = k => 1 - Math.pow(1 - k, 2.4);

/* ================= how he holds himself ================= */
const N = K(49, 17, 11, 30, 5, 0, [33], [-33], [33, 45], [3, 43]);
const CRAWL = K(31, 60, 14, 56, 4, 5, [34], [-6], [60, 8], [36, 7]);          // frog on his knuckles
const CREEP = K(41, 40, 14, 42, 9, 2, [33], [-18], [44, 22], [8, 22]);          // half up, still watching
const PEER = K(47, 24, 12, 52, -9, 6, [34], [-26], [36, 36], [-2, 40]);         // head out, tilted
const FIN = [[0.16, CRAWL, soft], [0.46, CRAWL], [0.68, CREEP], [0.86, PEER, jerk]];
const RUN = K(40, 56, 8, 66, 2, 8, [30], [-30], [-22, 40], [-34, 52]);          // the low rush: head first, claws trailing

opt.rest = N; opt.low = null;
/* ---- coils (wind-ups) ---- */
const COIL = K(44, 4, 18, 14, 2, -5, [30], [-30], [-8, 56], [30, 46], { tw: -30 });       // claw drawn back past the shell
const COIL_S = K(44, 8, 18, 46, -4, 5, [30], [-30], [-14, 54], [30, 44], { tw: -34 });    // ...and the head already creeping out, staring
const SHUT = K(33, 26, 24, 22, 14, -7, [28], [-8], [30, 34], [16, 30]);                   // head half into the shell
const SKY = K(56, -10, 4, 10, -12, -2, [32], [-34], [-4, 138], [-28, 122], { tw: -16 });   // reared up, both claws high behind
const SKY2 = K(58, -13, 3, 40, -14, 3, [33], [-35], [-10, 138], [-34, 118], { tw: -20 });
const FLOORB = K(34, 56, 14, 62, -6, 4, [30], [-10], [-20, 12], [34, 10], { tw: -30 });    // flat over his feet, a claw dragged back along the floor
const SPRING = K(30, 38, 20, 46, -14, -2, [30], [-10], [6, 8], [-10, 8]);                 // frog, loaded: hands between the feet
const SUMO = K(40, 8, 12, 30, -6, 4, [48], [-46], [36, 38], [-32, 40]);                   // wide, claws on the knees
const rec = (T, pre, X, extra) => ({ T, pre, X, fin: FIN, ...(extra || {}) });
/* a contact key for the specials: the claws sit where the game has them (lock), only the spine and the head are his own */
const HIT = (H, lean, c, dir, kh, nk) => K(H, lean, c, dir, kh, nk, [44], [-44], [68, 56], [-24, 72]);

const M = {
/* ---------------- the nine specials ---------------- */
'Claw Frenzy': { T: 16, pre: [[5, K(58, -6, 6, 16, -10, 0, [20], [-26], [6, 112], [-20, 104])], [10, K(62, -14, 4, 44, -12, 4, [18], [-24], [-18, 136], [-38, 112])], [13, SKY2]],
  X: [[16, HIT(43, 34, 4, 56, -6, 8), snap, 'h1 h2 f1 f2'], [20, HIT(44, 32, 4, 38, 6, 3), soft, 'h1 h2 f1 f2'], [28, HIT(46, 30, 6, 58, -10, 6), jerk, 'h1 h2 f1 f2']], run: RUN,
  fin: [[0.22, K(44, 46, 12, 54, 8, 4, [34], [-34], [50, 9], [6, 92]), soft], [0.45, K(42, 52, 14, 40, 16, 2, [34], [-34], [48, 8], [-30, 108])], [0.68, K(44, 44, 14, 60, -10, 6, [34], [-34], [46, 9], [-10, 84])], [0.86, PEER, soft]] },
'Shell Gate': { T: 17, pre: [[5, SHUT], [11, K(29, 34, 28, 18, 20, -9, [28], [-6], [24, 30], [14, 26])], [13, K(31, 36, 28, 40, 8, -6, [30], [-10], [22, 34], [12, 30])]],
  X: [[17, K(71, 8, 9, 34, -4, 7, [26], [-30], [45, 113], [37, 104]), snap, 'h1 h2 f1 f2'], [25, K(70, 4, 9, 18, -12, 3, [26], [-30], [45, 113], [37, 104]), soft, 'h1 h2 f1 f2']],
  fin: [[0.14, K(62, -6, 6, 4, -14, -2, [32], [-36], [40, 84], [-10, 76]), soft], [0.32, K(52, 0, 10, 24, -8, 0, [44], [-44], [38, 56], [-28, 58])], [0.5, SUMO], [0.72, K(40, 10, 12, 52, 12, 6, [48], [-46], [36, 38], [-32, 40])], [0.88, PEER, soft]] },
'Belly Slide': { T: 14, pre: [[4, K(36, 30, 18, 40, -6, 2, [30], [-16], [18, 30], [-4, 34])], [8, K(30, 46, 18, 66, -10, 6, [30], [-18], [-8, 26], [-22, 34])], [11, K(32, 62, 10, 64, -12, 9, [8], [-34], [34, 56], [14, 50])]],
  X: [[14, K(22, 80, 0, 62, 0, 8, [-60, 16], [-68, 28], [82, 12], [74, 9]), snap, 'h1 h2 f1 f2']], run: RUN,
  fin: [[0.3, K(22, 80, 0, 46, 10, -2, [-60, 16], [-68, 28], [72, 9], [62, 8])], [0.52, K(26, 76, 8, 62, -4, 4, [-30, 10], [-44, 14], [64, 8], [44, 8])], [0.72, CRAWL], [0.88, CREEP]] },
'Pounce': { T: 19, air: 1, pre: [[5, K(36, 34, 18, 44, -8, 0, [30], [-18], [20, 24], [-6, 26])], [11, SPRING], [15, K(27, 52, 22, 60, -22, 2, [32], [-12], [18, 8], [2, 8])]],
  fly: [[0, K(62, 24, 10, 46, -14, 6, [14, 4], [-30, 8], [34, 80], [2, 74])], [2, K(58, 20, 12, 46, -14, 6, [28, 22], [-32, 22], [20, 104], [-6, 96])], [4, K(54, 20, 10, 50, -8, 8, [40, 14], [-40, 18], [12, 126], [-20, 112])]],
  X: [[19, HIT(42, 40, -4, 58, 4, 8), snap, 'h1 h2 f1 f2'], [26, HIT(39, 46, -2, 50, 14, 4), soft, 'h1 h2 f1 f2']],
  fin: [[0.22, K(50, 76, 0, 66, 16, 4, [14], [-36], [66, 9], [46, 8]), soft], [0.48, K(62, 84, -4, 92, 26, 8, [6], [-32], [56, 8], [30, 9])], [0.72, K(46, 58, 10, 56, -12, 6, [26], [-30], [52, 10], [22, 12])], [0.9, PEER, soft]] },
/* the counter: he shrinks behind his own hands and does not breathe */
'Shell Parry': { T: 8, pre: [[3, K(58, -6, 6, 12, -10, -3, [26], [-30], [30, 104], [-26, 50])], [5, K(56, -2, 10, 22, 4, -6, [32], [-34], [44, 108], [8, 40])]],
  X: [[8, K(46, 8, 8, 30, 4, -2, [38], [-38], [46, 84], [38, 62]), soft, 'h1 h2 f1 f2'], [20, K(45, 9, 9, 44, -8, 3, [38], [-38], [46, 84], [38, 62]), jerk, 'h1 h2 f1 f2']], fin: [[0.4, K(40, 6, 12, 36, -12, 2, [48], [-46], [38, 38], [-30, 40])], [0.75, SUMO]] },
/* into the shell and out of it again (the spinning shell itself is drawn by the other layer) */
'Shell Spin Dash': { T: 17, pre: [[2.5, SPRING]], X: [[17, SHUT]], fin: [[0.2, SHUT], [0.45, K(26, -12, 16, 12, -8, -2, [44], [26], [-30, 10], [-40, 12])], [0.66, K(24, -16, 14, 34, -14, 6, [46], [28], [-34, 9], [-20, 40])], [0.84, K(40, 22, 12, 56, 10, 6, [36], [-10], [40, 24], [-4, 30])], [0.93, PEER]],
  mod: (q, e, p) => e.f.kpHide ? p : q },
/* sumo: the leg goes up, the foot comes down on the river bed, both claws heave the water out of it */
'Geyser': { T: 19, pre: [[5, K(42, 2, 10, 24, 0, 0, [38], [-36], [30, 50], [-30, 60])], [9, K(52, -18, 6, 20, -6, -2, [46, 56], [-18], [44, 68], [-28, 74])], [12, K(52, -19, 6, 44, -10, 3, [46, 58], [-18], [44, 70], [-28, 76])], [15, K(36, 28, 16, 48, 14, 3, [48], [-46], [34, 26], [-6, 30]), snap]],
  X: [[19, K(44, -4, -2, 4, -16, -2, [44], [-42], [40, 112], [30, 125]), snap, 'h1 h2 f1 f2'], [30, K(46, -6, -2, 16, -18, 1, [44], [-42], [40, 112], [30, 125]), soft, 'h1 h2 f1 f2']],
  fin: [[0.14, K(52, -10, 0, 4, -18, -2, [42], [-40], [38, 128], [20, 134]), soft], [0.34, K(44, 10, 8, 30, -6, 2, [46], [-44], [52, 70], [-44, 78])], [0.54, K(34, 24, 14, 40, 14, 2, [48], [-46], [20, 10], [-6, 12])], [0.72, K(34, 26, 14, 54, -10, 6, [48], [-46], [22, 10], [-4, 12])], [0.87, SUMO]] },
/* up out of the floor: both claws dive behind him, the spine uncoils, the claw climbs the whole body of the foe */
'Surfacing Rake': { T: 16, pre: [[5, FLOORB], [9, K(28, 68, 12, 74, -12, 8, [20], [-30], [-28, 9], [34, 8], { tw: -34 })], [12, K(24, 74, 10, 72, -16, 6, [12], [-44], [-14, 8], [42, 7], { tw: -36 })]],
  X: [[16, K(56, 6, 0, 18, -10, 4, [56], [-46], [64, 108], [-34, 66], { tw: 30 }), snap, 'h1 h2 f1 f2'], [22, K(60, -4, -2, 12, -18, 2, [56], [-46], [64, 108], [-34, 66], { tw: 34 }), soft, 'h1 h2 f1 f2']],
  fin: [[0.18, K(70, -12, 0, 2, -18, -2, [22], [-24], [24, 146], [-36, 58], { tw: 36 }), soft], [0.4, K(71, -14, 0, 30, -8, 4, [20], [-22], [16, 148], [-38, 56])], [0.62, K(52, 2, 10, 50, 8, 4, [34], [-32], [42, 74], [-20, 44])], [0.84, PEER, soft]] },
/* ---------------- plain blows ---------------- */
/* a claw shot up from the hip at the face */
'Claw Jab': { T: 10, pre: [[3, COIL], [6.5, COIL_S]], X: [[10, K(56, 28, 2, 52, -4, 7, [40], [-36], [75, 108], [-14, 52], { tw: 36 }), snap, 'h1 h2 f1 f2']],
  fin: [[0.14, K(53, 34, 4, 56, 6, 8, [41], [-36], [76, 98], [-16, 48], { tw: 40 }), soft], [0.42, PEER, jerk], [0.75, N]] },
/* both claws from over his head, crossing on the way down */
'Rending Claws': { T: 12, pre: [[3, K(52, 10, 8, 24, -6, 0, [28], [-38], [34, 92], [6, 96])], [6, SKY], [9, SKY2]], X: [[12, K(60, 28, 14, 46, -2, 8, [24], [-42], [66, 96], [61, 128]), snap, 'h1 h2 f1 f2'], [16, K(57, 34, 16, 52, 8, 7, [26], [-42], [78, 78], [70, 100]), soft]],
  fin: [[0.14, K(52, 40, 16, 54, 10, 7, [32], [-42], [70, 56], [44, 56]), soft], [0.3, K(40, 52, 16, 58, 14, 6, [34], [-42], [56, 16], [18, 20])], [0.46, CRAWL], [0.66, CREEP], [0.86, PEER, jerk]] },
/* one claw scything along the ankles, the other braced on the floor */
'Ankle Claw': { T: 10, cr: 1, pre: [[3, FLOORB], [6.5, K(30, 50, 18, 68, -10, 8, [38], [-34], [-32, 16], [30, 8], { tw: -36 })]],
  X: [[10, K(38, 62, 14, 64, 2, 7, [36], [-42], [82, 22], [22, 8], { tw: 32 }), snap, 'h1 h2 f1 f2']],
  fin: [[0.18, K(34, 66, 14, 60, 8, 6, [36], [-42], [76, 36], [18, 8], { tw: 40 }), soft], [0.45, CRAWL], [0.72, CREEP]] },
/* the snapping turtle: the head goes in, waits, and shoots out from the legs */
'Beak Snap': { T: 12, pre: [[4, K(44, -4, 22, 16, 4, -8, [30], [-36], [20, 40], [-6, 36])], [8, K(40, -10, 24, 24, 2, -9, [30], [-36], [-10, 46], [-24, 40])]],
  X: [[12, K(56, 56, -2, 76, -4, 21, [40], [-40], [-12, 66], [-26, 46], { tw: 8 }), snap, 'h1 h2 f1 f2']],
  fin: [[0.12, K(55, 57, 0, 78, 12, 18, [40], [-40], [22, 72], [-24, 46]), soft], [0.26, K(49, 40, 8, 58, -10, 8, [38], [-44], [4, 40], [-18, 34])], [0.46, CRAWL], [0.68, CREEP], [0.86, PEER, jerk]] },
'Creek Jab': { T: 10, cr: 1, pre: [[3, K(33, 40, 20, 40, 4, -3, [32], [-34], [14, 10], [-14, 26], { tw: 24 })], [6.5, K(32, 40, 22, 62, -10, 6, [32], [-34], [10, 10], [-20, 28], { tw: 26 })]],
  X: [[10, K(40, 56, 16, 66, -2, 8, [36], [-42], [54, 8], [86, 22], { tw: -30 }), snap, 'h1 h2 f1 f2']], fin: [[0.18, K(38, 58, 16, 60, 6, 6, [36], [-42], [52, 8], [84, 30]), soft], [0.45, CRAWL], [0.72, CREEP]] },
/* a frog's leap onto the belly, claws first along the floor */
'Belly Dive': { T: 10, cr: 1, pre: [[3, SPRING], [6.5, K(44, 30, 14, 56, -10, 6, [20], [-30], [-20, 40], [-28, 52])]],
  X: [[10, K(30, 76, 4, 70, -2, 7, [-20], [-58, 24], [88, 14], [74, 9]), snap, 'h1 h2 f1 f2']], fin: [[0.22, K(28, 78, 4, 56, 12, 0, [-22], [-58, 18], [82, 9], [66, 8]), soft], [0.48, CRAWL], [0.74, CREEP]] },
/* weight on both hands, the whole hind quarters and a leg whip round along the floor */
'Shell Sweep': { T: 12, cr: 1, kick: 1, pre: [[4, K(36, 54, 16, 54, 2, 2, [-4], [-42], [40, 8], [14, 8], { pt: -30 })], [8, K(40, 64, 14, 66, -8, 6, [-44, 22], [-34], [48, 8], [26, 8], { pt: -42 })]],
  X: [[12, K(30, 46, 10, 62, 0, 4, [78, 8], [-36], [44, 9], [-14, 16], { pt: 44, tw: -20 }), snap, 'h1 h2 f1 f2']],
  fin: [[0.2, K(30, 40, 10, 56, 6, 3, [66, 6], [-40], [30, 14], [-24, 12], { pt: 48 }), soft], [0.45, CRAWL], [0.72, CREEP], [0.88, PEER, jerk]] },

/* ---------------- string steps ---------------- */
'Backhand Claw': { T: 10, pre: [[4, K(46, 14, 14, 44, -4, 4, [32], [-36], [6, 104], [34, 40], { tw: 40 })], [6.5, K(45, 14, 14, 56, -8, 6, [32], [-36], [-2, 100], [34, 38], { tw: 44 })]],
  X: [[10, K(50, 34, 6, 46, 2, 6, [40], [-36], [78, 96], [-16, 50], { tw: -30 }), snap, 'h1 h2 f1 f2']], fin: [[0.2, K(52, 24, 6, 30, -8, 3, [40], [-42], [58, 128], [-20, 44], { tw: -38 }), soft], [0.55, PEER, jerk]] },
'Beak Peck': { T: 10, pre: [[4, K(62, -2, 6, 0, -16, -4, [30], [-36], [26, 80], [0, 70])], [6.5, K(63, -4, 6, 14, -18, -2, [30], [-36], [20, 82], [-6, 70])]],
  X: [[10, K(56, 48, 6, 80, 18, 17, [38], [-46], [55, 122], [46, 40]), snap, 'h1 h2 f1 f2']], fin: [[0.14, K(52, 52, 8, 92, 30, 14, [38], [-46], [40, 96], [20, 34]), soft], [0.45, CREEP], [0.75, PEER, jerk]] },
'Tail Sweep': { T: 10, cr: 1, kick: 1, lead: '2', pre: [[4, K(38, 58, 16, 60, -4, 4, [-30, 14], [-44], [46, 8], [24, 8], { pt: -36 })]], X: [[10, K(38, 66, 10, 68, 0, 5, [34], [-48, 8], [78, 40], [80, 18], { pt: 30 }), snap, 'h1 h2 f1 f2']], fin: [[0.25, CRAWL, soft], [0.62, CREEP]] },
'Tail Trip': { T: 17, cr: 1, kick: 1, pre: [[6, K(40, 40, 18, 40, 6, -3, [34], [-36], [20, 20], [-10, 24], { pt: -30 })], [12, K(36, 62, 16, 66, -10, 7, [-20, 18], [-44], [50, 8], [26, 8], { pt: -42 })]], X: [[17, K(46, 66, 10, 66, 2, 5, [34], [-48, 6], [77, 41], [80, 19], { pt: 36 }), snap, 'h1 h2 f1 f2']], fin: [[0.2, CRAWL, soft], [0.5, CRAWL], [0.74, CREEP]] },
/* he rears, then slams with the whole shell */
'Shell Slam': { T: 17, pre: [[6, SHUT], [11, SKY], [13, SKY2]], X: [[17, K(56, 74, 0, 82, 12, 4, [34], [-40], [86, 56], [87, 54]), snap, 'h1 h2 f1 f2']], fin: [[0.14, K(42, 80, 6, 78, 22, 0, [36], [-48], [68, 14], [50, 10]), soft], [0.44, CRAWL], [0.68, CREEP], [0.86, PEER, jerk]] },
'Ankle Claw 2': { T: 10, cr: 1, lead: '2', pre: [[4, K(36, 46, 16, 62, -8, 6, [36], [-40], [46, 8], [-24, 22], { tw: 34 })]], X: [[10, K(40, 64, 10, 62, 4, 7, [36], [-42], [76, 20], [81, 21], { tw: -28 }), snap, 'h1 h2 f1 f2']], fin: [[0.2, K(36, 66, 12, 58, 10, 5, [36], [-42], [46, 8], [72, 36], { tw: -36 }), soft], [0.5, CRAWL], [0.76, CREEP]] },
'Belly Trip': { T: 17, cr: 1, pre: [[6, SPRING], [12, K(46, 22, 14, 62, -12, 8, [24], [-30], [-24, 52], [-32, 60])]], X: [[17, K(32, 78, 6, 70, 0, 7, [28], [-46, 7], [79, 17], [79, 33]), snap, 'h1 h2 f1 f2']], fin: [[0.22, K(28, 80, 4, 52, 14, -2, [-40], [-58, 14], [74, 9], [56, 8]), soft], [0.5, CRAWL], [0.74, CREEP], [0.88, PEER, jerk]] },
/* the string's last blows */
'Whirlpool Spin': { T: 17, pre: [[6, SHUT], [12, K(36, 24, 22, 0, 10, -6, [30], [-30], [26, 30], [-16, 30], { tw: -50 })]],
  X: [[17, K(52, 12, 4, 40, -4, 6, [44], [-44], [78, 96], [-60, 86], { tw: 40 }), snap, 'h1 h2 f1 f2'], [21, K(50, 8, 6, 20, 6, 0, [44], [-44], [-58, 84], [70, 62], { tw: -40 }), soft], [25, K(52, 14, 4, 46, -8, 6, [44], [-44], [74, 70], [-58, 100], { tw: 40 }), soft]], fin: [[0.24, CRAWL, soft], [0.55, CREEP], [0.82, PEER, jerk]] },
'Rising Geyser': { T: 17, pre: [[6, FLOORB], [12, K(30, 52, 20, 56, -14, 5, [40], [-36], [-14, 10], [22, 8])]], X: [[17, K(58, 6, 0, 24, -14, 4, [46], [-44], [58, 118], [36, 130]), snap, 'h1 h2 f1 f2']], fin: [[0.22, K(64, -10, 0, 6, -18, -2, [40], [-38], [30, 144], [8, 140]), soft], [0.5, CRAWL, snap], [0.74, CREEP]] },
'Undertow Rake': { T: 17, pre: [[6, FLOORB], [12, K(29, 54, 20, 62, -12, 6, [40], [-36], [-26, 10], [28, 8], { tw: -36 })]], X: [[17, K(46, 36, 6, 44, -4, 6, [52], [-46], [88, 62], [-24, 46], { tw: 30 }), snap, 'h1 h2 f1 f2']], fin: [[0.2, K(56, 6, 2, 14, -16, 0, [44], [-40], [48, 112], [-30, 44], { tw: 36 }), soft], [0.48, CRAWL, snap], [0.74, CREEP]] },
};

/* ================= standing, walking: slow breath, sudden little twitches of the head, a crawling walk ================= */
const PAT_ARMS = (q, fr) => { const J = solve(q), x = J.head[0] + (q.nk || 0), y = q.hu + J.head[1] + 19, w = Math.sin(fr * 0.5) * 4; place(q, 'h1', x + 9, y + w, 1); place(q, 'h2', x - 7, y - w, 1); };
const idle = (fr, st) => { const br = Math.sin(fr * 0.046), sw = Math.sin(fr * 0.023), c = fr % 230;
  let dir = 30 + br * 2, kh = 5, nk = br * 1.2;
  if (c >= 92 && c < 128) { dir = 44; kh = -13; nk = 4; }          /* it tilts, and stares */
  else if (c >= 168 && c < 184) { dir = 66; kh = 9; nk = 9; }      /* it darts */
  const q = K(49 + br * 1.6, 17 + br * 1.5 + sw * 2, 11 - br * 2.5, dir, kh, nk, [33], [-33], [33 + sw * 3, 45 + br * 2.5], [3 - sw * 3, 43 - br * 1.5]);
  const p = fr % 440; if (p < 70) { const k = ss(p / 8) * ss((70 - p) / 10) * ss((st - 16) / 12); if (k > 0) { const h = { ...q }; PAT_ARMS(h, fr); return m.blendW(q, h, k); } }
  return q; };
/* a slinking walk: the foot on the floor stays where it is, the hips do not bounce, the claws brush along */
const stride = u => { u = ((u % 2) + 2) % 2; return u < 1 ? [22 - 44 * u, 0] : [-22 + 44 * ss(u - 1), 9 * Math.sin(Math.PI * (u - 1))]; };
const walk = e => { const d = e.f.x * e.f.facing / 44, a = stride(d), b = stride(d + 1), s = Math.sin(d * Math.PI), c = Math.cos(d * Math.PI);
  return K(46, 30 + c * c * 2, 13, 50 + s * 5, 3 - s * 5, 4 + s * 2, [15 + a[0], a[1]], [-19 + b[0], b[1]], [34 - a[0] * 0.55, 38 + b[1]], [2 - b[0] * 0.55, 36 + a[1]]); };
opt.stance = (q, e, mem) => { const f = e.f, st = e.state; if (e.mv || f.y > 0) return q;
  if (st === 'crouch' || st === 'guard' || st === 'blockstun') return { ...q, kh: clamp(((q.t || 0) + (q.c || 0)) * 0.3, -6, 18) };
  if (st !== 'stand' && st !== 'walk') return q;
  const move = st === 'walk' || Math.abs(e.vx) > 0.4, r = move ? walk(e) : idle(e.fr, e.st);
  if (mem.last && e.st < 7 && game.frame - mem.fr <= 2) { const a = mem.last, z = m.blendW(a.hu == null ? { ...a, hu: hipFor(a) } : a, r, 0.45); z.hu = hipFor(z); z.kh = ((a.kh || 0) + r.kh) / 2; z.nk = ((a.nk || 0) + r.nk) / 2; return z; }
  return r; };
/* the hit area: while the blow is live the named joints sit where the game has them; if the arm cannot reach from here, the body gives way towards the game's own shape */
const BODY = { t: 1, c: 1, hu: 1, pt: 1 }, gap = (A, B) => Math.hypot(A[0] - B[0], A[1] - B[1]);
const onHit = (q, e, p, names) => { const G = lkJ(e.f, p, e.y > 0 ? e.f.hipUp : hipFor(p)), game = { ...p, hu: hipFor(p) };
  for (const k of [0, 0.25, 0.5, 0.75, 1]) { const r = k ? m.blendW(q, game, k, n => BODY[n] ? k : 0) : { ...q }; r.kh = q.kh; r.nk = q.nk; if (e.y <= 4) r.hu = hipFor(r);
    for (const n of names) place(r, n, G[n][0], G[n][1] - e.y, 1); if (e.y <= 4) r.hu = hipFor(r); const J = lkJ(e.f, r, r.hu); if (names.every(n => gap(J[n], G[n]) < 5)) return r; }
  return { ...game, kh: q.kh, nk: q.nk }; };
for (const n in M) { const R = M[n], own = R.mod; R.whole = 1; R.at = 0; const names = (R.X[0][3] || '').split(' ').filter(Boolean);
  R.mod = (q, e, p, K, mem) => { if (e.live && names.length) return onHit(q, e, p, names); return own ? own(q, e, p, K, mem) : q; }; }
m.add(M);
/* no jerks: outside the snap (the last frames before the blow, and the live frames) no claw and no foot travels more than STEP px between two pictures. Drawing memory only. */
const STEP = 22, SEEN = new WeakMap(), ENDS = ['h1', 'h2', 'f1', 'f2'], CALM = { stand: 1, crouch: 1, guard: 1, blockstun: 1, walk: 1, attack: 1, recover: 1, dash: 1, bdash: 1 };
const HELD = new Set(Object.keys(M).filter(n => M[n].run || M[n].air).concat('Shell Gate', 'Shell Slam'));
{ const L = LOOK.kappa, base = L.pose; L.pose = function (e, p) { const out = base.apply(this, arguments) || p, f = e.f; let S = SEEN.get(f); if (!S) SEEN.set(f, S = { fr: -9 });
  if (S.fr === game.frame) return S.out || out;
  const snapping = e.mv && f.state === 'attack' && (e.live || (!HELD.has(e.label) && e.S - e.t >= 0 && e.S - e.t <= 2 && e.t !== S.t)), had = game.frame - S.fr <= 2 && S.q && CALM[f.state];
  let q = { ...out, hu: out.hu == null ? (e.y > 0 ? f.hipUp : hipFor(out)) : out.hu }, J = lkJ(f, q, q.hu), cut = false;
  if (had && !snapping) { const air = e.y > 4, far = A => Math.max(...ENDS.map(n => air ? Math.hypot(A[n][0] - A.hip[0] - S.J[n][0] + S.J.hip[0], A[n][1] - A.hip[1] - S.J[n][1] + S.J.hip[1]) : gap(A[n], S.J[n]))); // (in a leap the body's own flight belongs to the game)
     if (far(J) > STEP) { const to = q; let lo = 0, hi = 1; cut = true; q = { ...S.q }; if (air) q.hu = to.hu; J = lkJ(f, q, q.hu);
      for (let i = 0; i < 7; i++) { const k = (lo + hi) / 2, r = m.blendW(S.q, to, k); r.kh = LK.mix(S.q.kh == null ? to.kh || 0 : S.q.kh, to.kh || 0, k); r.nk = LK.mix(S.q.nk || 0, to.nk || 0, k); if (air) r.hu = to.hu; const Jr = lkJ(f, r, r.hu); if (far(Jr) > STEP) hi = k; else { lo = k; q = r; J = Jr; } } } }
  S.fr = game.frame; S.t = e.t; S.q = q; S.J = J; S.out = cut ? q : out; return S.out; }; }
})();
