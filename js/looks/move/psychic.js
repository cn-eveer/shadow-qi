'use strict';
let lyStaffAt = null;
/* LYRA MOVES LIKE A HIGH SORCERESS (1.8.8, owner: 'professional magic crystal caster, very majestic, not swinging around, magical'). DRAWING ONLY.
   The staff is never a weapon: it is carried upright, floated between two hands, lifted, set down on the floor, lowered to point. The free hand (h2) conducts, and says what the crystal does.
   A pose carries the staff as numbers of its own: sa = its angle (90 = upright), sg = hand to crystal, sf = 1: it floats free at (sx, sy), hv = how high she hovers. The butt never goes through the floor. */
(() => {
const { clamp, mix, ss, RAD } = LK, LEN = 187, TIP = 163;
const PROPS = ['sa', 'sg', 'sf', 'sx', 'sy', 'hv'], mo = MO.make('psychic', { props: PROPS, out: 11, lead: { a2u: 1, hd: 0.8, tw: 1, sa: -0.8, sx: -0.6, sy: -0.6 }, pick: e => pick(e), stance: (q, e) => stance(q, e) });
const C = (H, t, hd, f1, f2, h1, h2, x) => mo.V(H, t, hd, f1, f2, h1, h2, { sa: 86, sg: 84, sf: 0, sx: 40, sy: 92, hv: 8, ...(x || {}) });
const slow = k => 1 - Math.pow(1 - k, 1.8), fall = k => Math.pow(k, 1.7), wave = k => 0.5 - 0.5 * Math.cos(Math.PI * k);

const BOW = C(56, 17, 6, [20], [-24, 4], [-20, 86], [62, 86], { sa: 99, sg: 98, hv: 2 });

/* ================= the spells ================= */
const M = {
/* the finger finds a star overhead, she rises on her toes to it; then the arm comes down with it, and she bows */
'Falling Star': { T: 19, whole: 1, pre: [[6, C(65, 4, 5, [14], [-11], [12, 82], [34, 72], { sa: 96, sg: 90 }), wave], [14.5, C(72, -10, -10, [8], [-9, 4], [-34, 98], [10, 163], { sa: 104, sg: 92, hv: 15 }), wave]],
  X: [[19, C(72, -9, -9, [8], [-9, 4], [-35, 98], [19, 161], { sa: 104, sg: 92, hv: 14 })], [27, C(56, 17, 6, [20], [-24, 4], [-20, 86], [62, 86], { sa: 99, sg: 98, hv: 2 }), fall]],
  fin: [[0.3, C(53, 21, 8, [21], [-26, 4], [-18, 84], [60, 70], { sa: 98, sg: 100, hv: 2 }), slow], [0.68, C(66, 0, 0, [14], [-13], [14, 82], [40, 100], { sa: 92, sg: 92 }), wave]],
  mod: (q, e) => { const w = mem(e.f); if (w.star !== e.mv) { w.star = e.mv; w.starAt = null; } if (e.t >= e.S && w.starAt == null) w.starAt = e.fr; const n = w.starAt == null ? -1 : e.fr - w.starAt; if (n > 1 && e.t < e.S + 8) { const r = mo.blendW(q, BOW, fall(clamp((n - 1) / 8, 0, 1))); for (const x of PROPS) r[x] = mix(q[x], BOW[x], fall(clamp((n - 1) / 8, 0, 1))); return r; } } }, // (the star may keep the clock waiting: her arm goes down with it all the same)
/* the staff is laid level on both open palms and offered up: she and the columns rise together */
'Psychic Lift': { T: 17, whole: 1, pre: [[6, C(61, 6, 5, [15], [-15], [40, 84], [4, 76], { sa: 34, sg: 92, hv: 5 }), wave], [12.5, C(50, 13, 9, [20], [-22, 4], [46, 62], [-8, 60], { sa: 3, sg: 94, hv: 0 }), wave], [14.8, C(62, 3, 0, [13], [-14, 4], [42, 112], [-37, 112], { sa: 2, sg: 94, hv: 8 }), wave]],
  X: [[17, C(72, -5, -8, [7], [-7, 4], [30, 156], [-25, 163], { sa: 1, sg: 94, hv: 17 }), fall]],
  fin: [[0.32, C(73, -7, -10, [6], [-7, 6], [27, 159], [-28, 163], { sa: 1, sg: 94, hv: 19 }), slow], [0.7, C(68, -3, -2, [12], [-10], [40, 112], [-44, 116], { sa: 52, sg: 88 }), wave]] },
/* the staff is let go and stands in the air; both arms open as wide as they go, then everything is drawn in to the heart */
'Gravity Pull': { T: 15, whole: 1, pre: [[5, C(67, -2, -2, [12], [-12], [45, 104], [-14, 82], { sa: 90, sf: 0.8, sx: 54, sy: 96 }), wave], [11, C(70, -9, -6, [18], [-16], [42, 134], [-52, 116], { sa: 90, sf: 1, sx: 62, sy: 102, hv: 13 }), wave]],
  X: [[15, C(59, -17, 7, [23], [-20], [19, 100], [10, 88], { sa: 93, sf: 1, sx: 46, sy: 96, hv: 4 }), fall]],
  fin: [[0.35, C(56, -21, 11, [24], [-22], [13, 95], [4, 84], { sa: 95, sf: 1, sx: 40, sy: 96, hv: 3 }), slow], [0.7, C(66, -5, 0, [14], [-13], [34, 98], [24, 84], { sa: 89, sf: 0.6, sx: 40, sy: 94 }), wave]] },
/* the staff is lifted in both hands and its foot is set on the floor: a queen's curtsey */
'Rune Seal': { T: 13, pre: [[4.5, C(69, -3, -3, [10], [-10], [33, 118], [30, 96], { sa: 90, sg: 92, hv: 10 }), wave], [9.5, C(72, -6, -6, [8], [-8, 3], [29, 138], [27, 114], { sa: 91, sg: 84, hv: 14 }), wave]],
  X: [[13, C(42, 7, 7, [22], [-36, 5], [38, 88], [-28, 74], { sa: 90, sg: 99, tw: 14, hv: 0 }), fall]],
  fin: [[0.38, C(38, 10, 11, [23], [-38, 5], [38, 85], [-38, 76], { sa: 90, sg: 102, tw: 18, hv: 0 }), slow], [0.7, C(62, 0, 1, [15], [-18], [38, 92], [4, 78], { sa: 87, hv: 5 }), wave]] },
/* the crystal is lowered to point out there; the other arm opens behind her like a dancer's */
'Far Rune Seal': { T: 15, pre: [[4.5, C(67, -3, -3, [12], [-11], [26, 96], [38, 112], { sa: 74, sg: 98 }), wave], [8.5, C(66, -5, -4, [13], [-14], [22, 98], [43, 112], { sa: 48, sg: 108, hv: 10 }), wave]],
  X: [[15, C(68, 6, 2, [18], [-24, 6], [44, 110], [-38, 100], { sa: 13, sg: 116, tw: 24, hv: 9 }), wave]],
  fin: [[0.4, C(69, 8, 3, [18], [-26, 9], [46, 112], [-41, 112], { sa: 10, sg: 116, tw: 28, hv: 10 }), slow], [0.72, C(68, 0, 0, [13], [-13], [38, 98], [-14, 88], { sa: 58, sg: 104 }), wave]],
  mod: (q, e) => { const a = e.t - e.S - 3; if (a > 0) { const k = clamp(a / 6, 0, 1) * clamp(e.out * 2.6 - 0.9, 0, 1); q.sa += Math.sin(a * 0.36) * 5 * k; q.sg += Math.cos(a * 0.36) * 5 * k; } } }, // (the tip goes on drawing the ring)
/* one knee to the floor, the palm on the stone, and it lifts three times: a ring of spears each */
'Ground Burst': { T: 20, cr: 1, whole: 1, pre: [[6, C(46, 10, 6, [22], [-22, 4], [34, 84], [46, 54], { sa: 86, hv: 2 }), wave], [15, C(34, 20, 10, [26], [-30, 4], [36, 70], [50, 22], { sa: 85, sg: 116, hv: 0 }), wave]],
  X: [[20, C(36, 9, 5, [26], [-30, 4], [36, 74], [52, 58], { sa: 88, sg: 112, hv: 0 }), fall], [24, C(38, 2, 0, [25], [-29, 4], [36, 78], [48, 88], { sa: 90, sg: 108, hv: 0 }), wave], [28, C(41, -7, -7, [24], [-28, 4], [36, 82], [30, 128], { sa: 92, sg: 104, hv: 0 }), wave]],
  fin: [[0.35, C(42, -9, -8, [24], [-28, 4], [36, 83], [26, 131], { sa: 93, sg: 104, hv: 0 }), slow], [0.7, C(44, 2, 2, [23], [-26, 4], [36, 82], [42, 84], { sa: 88, hv: 1 }), wave]] },
/* the plates are gathered behind the shoulder and sent on with an open palm; the staff glides back to stand behind her */
'Spirit Fist': { T: 16, pre: [[7, C(66, -5, -2, [15], [-12], [26, 88], [-10, 82], { sa: 93, tw: 16 }), wave], [12.5, C(60, -11, 2, [22], [-15], [2, 78], [-44, 96], { sa: 98, sg: 96, tw: 30, hv: 4 }), wave]],
  X: [[16, C(63, 11, -2, [27], [-27, 5], [-30, 88], [66, 119], { sa: 104, sg: 96, tw: -55, pt: -12, hv: 6 }), fall]],
  fin: [[0.3, C(62, 13, -2, [28], [-29, 6], [-32, 88], [67, 115], { sa: 106, sg: 96, tw: -60, pt: -14, hv: 6 }), slow], [0.68, C(67, 1, 0, [15], [-14], [8, 78], [48, 108], { sa: 94, sg: 90, tw: -16 }), wave]] },
/* as above, so below: she sinks with the staff, then holds it to the sky while the other hand points at the ground */
'Sky Fist': { T: 17, pre: [[6, C(60, 5, 5, [15], [-15], [34, 86], [34, 66], { sa: 88, sg: 99, hv: 4 }), wave], [12.5, C(50, 9, 8, [20], [-22, 4], [34, 74], [33, 52], { sa: 88, sg: 111, hv: 0 }), wave]],
  X: [[17, C(73, -5, -9, [6], [-6, 5], [16, 164], [-26, 78], { sa: 90, sg: 62, hv: 17 }), fall]],
  fin: [[0.32, C(73, -7, -11, [6], [-6, 6], [12, 165], [-31, 76], { sa: 91, sg: 62, hv: 19 }), slow], [0.68, C(68, -3, -2, [11], [-10], [33, 118], [-8, 80], { sa: 88, sg: 80 }), wave]] },
/* the oar is not swung: she turns, and it comes round on her two hands */
'Crystal Oar': { T: 16, own: 1, pre: [[6, C(66, -3, 0, [16], [-13], [4, 80], [32, 100], { sa: 138, sg: 104, tw: -20 }), wave], [12.5, C(60, -7, 5, [23], [-16], [-28, 88], [12, 92], { sa: 170, tw: -52, pt: -22, hv: 2 }), wave]],
  X: [[16, C(59, 7, 1, [29], [-31, 4], [46, 90], [26, 82], { sa: 0, sg: 116, tw: 45, pt: 18, hv: 2 }), fall]],
  fin: [[0.2, C(60, 8, 1, [29], [-32, 5], [47, 92], [6, 86], { sa: 6, sg: 116, tw: 50, pt: 20, hv: 3 }), slow], [0.46, C(68, -4, -3, [17], [-19, 3], [43, 104], [-38, 90], { sa: 38, sg: 108, tw: 26, hv: 10 }), wave], [0.75, C(68, -3, -1, [13], [-12], [38, 94], [-6, 86], { sa: 78, sg: 90 }), wave]] },
/* ---- plain spells: small, exact, each with one gesture ---- */
'Ripple': { T: 8, pre: [[3.4, C(66, -5, 0, [13], [-12], [36, 92], [12, 106], { sa: 90 }), wave]], X: [[8, C(67, 4, 0, [15], [-14, 2], [36, 94], [49, 122], { sa: 81 }), fall]],
  fin: [[0.3, C(67, 5, 1, [15], [-14, 2], [36, 94], [51, 113], { sa: 80 }), slow], [0.65, C(68, -1, 0, [13], [-11], [38, 92], [34, 96], { sa: 85 }), wave]] },
'Floor Glyph': { T: 9, pre: [[3.8, C(68, -3, -2, [12], [-11], [37, 92], [38, 112], { sa: 90, hv: 10 }), wave]], X: [[9, C(61, 7, 7, [16], [-15], [35, 88], [50, 76], { sa: 84, hv: 3 }), fall]],
  fin: [[0.3, C(60, 9, 8, [16], [-15], [35, 87], [48, 68], { sa: 83, hv: 3 }), slow], [0.65, C(66, 0, 1, [13], [-12], [38, 92], [34, 82], { sa: 86 }), wave]] },
/* the crystal bows toward the far spot and lights it */
'Glyph Burst': { T: 10, pre: [[4.4, C(67, -5, -2, [12], [-12], [24, 100], [28, 112], { sa: 72, sg: 100 }), wave]], X: [[10, C(66, 7, 2, [19], [-20, 4], [45, 104], [-22, 92], { sa: 34, sg: 112, tw: 18 }), wave]],
  fin: [[0.32, C(66, 9, 3, [19], [-21, 5], [46, 103], [-31, 98], { sa: 31, sg: 112, tw: 22 }), slow], [0.68, C(68, -1, 0, [13], [-12], [38, 95], [2, 84], { sa: 68, sg: 98 }), wave]] },
/* the hand takes hold of the air up there and brings it down */
'Gravity Well': { T: 10, pre: [[5.4, C(71, -7, -7, [9], [-9, 3], [32, 112], [30, 150], { sa: 92, sg: 92, hv: 13 }), wave]], X: [[10, C(56, 9, 6, [19], [-19, 3], [36, 90], [36, 84], { sa: 89, sg: 97, hv: 0 }), fall]],
  fin: [[0.32, C(54, 11, 8, [19], [-20, 3], [36, 88], [27, 76], { sa: 89, sg: 99, hv: 0 }), slow], [0.68, C(66, 0, 1, [14], [-12], [38, 92], [26, 88], { sa: 87 }), wave]] },
'Ripple low': { T: 8, cr: 1, pre: [[3.4, C(36, 8, 4, [24], [-28, 4], [36, 76], [20, 76], { sa: 88, hv: 0 }), wave]], X: [[8, C(35, 15, 4, [25], [-29, 4], [36, 74], [57, 74], { sa: 82, hv: 0 }), fall]],
  fin: [[0.35, C(35, 16, 5, [25], [-29, 4], [36, 74], [57, 66], { sa: 81, hv: 0 }), slow]] },
'Crouch Floor Glyph': { T: 6, cr: 1, pre: [[2.8, C(36, 8, 4, [24], [-28, 4], [36, 76], [36, 78], { sa: 88, hv: 0 }), wave]], X: [[6, C(33, 20, 8, [26], [-30, 4], [36, 70], [59, 38], { sa: 84, hv: 0 }), fall]],
  fin: [[0.35, C(33, 22, 9, [26], [-30, 4], [36, 69], [56, 29], { sa: 83, hv: 0 }), slow]] },
/* the crystal is laid just over the floor and draws the line that trips them */
'Glyph Trip': { T: 10, cr: 1, pre: [[4.4, C(37, 6, 3, [24], [-28, 4], [26, 74], [30, 88], { sa: 56, sg: 100, hv: 0 }), wave]], X: [[10, C(34, 16, 6, [27], [-32, 5], [46, 54], [-22, 58], { sa: -4, sg: 112, tw: 15, hv: 0 }), wave]],
  fin: [[0.35, C(34, 18, 7, [27], [-33, 5], [48, 50], [-32, 64], { sa: -6, sg: 112, tw: 20, hv: 0 }), slow], [0.7, C(37, 8, 3, [24], [-28, 4], [36, 74], [4, 66], { sa: 56, sg: 100, hv: 0 }), wave]] },
/* ---- strings: the same hand goes on conducting ---- */
'Glyph Spark': { T: 9, pre: [[3.6, C(66, 5, 4, [14], [-13], [37, 92], [40, 84], { sa: 82 }), wave]], X: [[9, C(69, -6, -4, [12], [-12, 2], [36, 96], [42, 142], { sa: 92, hv: 12 }), fall]],
  fin: [[0.3, C(69, -7, -5, [12], [-12, 2], [36, 96], [34, 150], { sa: 93, hv: 12 }), slow], [0.65, C(68, -2, -1, [13], [-11], [38, 93], [36, 112], { sa: 87 }), wave]] },
'Crystal Needle': { T: 9, pre: [[3.6, C(66, -8, 0, [14], [-13], [34, 92], [-20, 124], { sa: 93, tw: 20 }), wave]], X: [[9, C(66, 8, -1, [20], [-20, 4], [22, 90], [60, 126], { sa: 90, tw: -35 }), fall]],
  fin: [[0.3, C(66, 9, 0, [20], [-20, 4], [20, 90], [62, 122], { sa: 91, tw: -38 }), slow], [0.65, C(68, -1, 0, [13], [-12], [36, 92], [36, 100], { sa: 87 }), wave]] },
'Floor Rune': { T: 7, pre: [[3, C(69, -4, -3, [11], [-10], [32, 114], [30, 94], { sa: 90, sg: 90, hv: 11 }), wave]], X: [[7, C(56, 5, 6, [17], [-20, 3], [36, 90], [50, 74], { sa: 90, sg: 97, hv: 0 }), fall]],
  fin: [[0.3, C(55, 7, 7, [17], [-21, 3], [36, 89], [51, 66], { sa: 90, sg: 98, hv: 0 }), slow], [0.65, C(65, 0, 1, [13], [-13], [38, 92], [34, 86], { sa: 87, hv: 6 }), wave]] },
/* five stars: the staff stands alone, both arms open to the sky */
'Constellation Burst': { T: 17, whole: 1, pre: [[6, C(63, 5, 7, [14], [-14], [30, 92], [22, 86], { sa: 90, sf: 0.6, sx: 46, sy: 94, hv: 5 }), wave], [12, C(60, 7, 9, [15], [-15], [26, 94], [16, 90], { sa: 90, sf: 1, sx: 50, sy: 96, hv: 4 }), wave]],
  X: [[17, C(72, -9, -10, [9], [-9, 4], [38, 148], [-42, 146], { sa: 90, sf: 1, sx: 54, sy: 104, hv: 16 }), fall]],
  fin: [[0.35, C(72, -11, -11, [9], [-9, 4], [36, 152], [-46, 142], { sa: 90, sf: 1, sx: 54, sy: 104, hv: 17 }), slow], [0.7, C(68, -3, -2, [13], [-11], [40, 108], [-14, 96], { sa: 88, sf: 0.6, sx: 42, sy: 96 }), wave]] },
/* a stair of crystal: the hand climbs it step by step */
'Crystal Ascension': { T: 13, whole: 1, pre: [[5, C(60, 8, 6, [16], [-15], [34, 88], [42, 66], { sa: 80, hv: 3 }), wave]],
  X: [[13, C(64, 4, 0, [17], [-17, 2], [36, 92], [53, 98], { sa: 84, hv: 5 }), wave], [17, C(68, 0, -3, [15], [-15, 3], [36, 95], [50, 124], { sa: 87, hv: 10 }), wave], [21, C(72, -6, -8, [11], [-11, 4], [35, 98], [36, 153], { sa: 91, hv: 15 }), wave]],
  fin: [[0.35, C(72, -8, -9, [10], [-10, 4], [35, 99], [30, 157], { sa: 92, hv: 16 }), slow], [0.7, C(68, -2, -1, [13], [-11], [38, 94], [40, 112], { sa: 87 }), wave]] },
/* the last of the ten: both arms bring the great crystal down */
'Zenith Fall': { T: 17, whole: 1, pre: [[6, C(68, -5, -4, [12], [-12], [36, 112], [10, 126], { sa: 90, sg: 88 }), wave], [13, C(73, -12, -11, [7], [-9, 5], [24, 150], [-6, 164], { sa: 93, sg: 70, hv: 18 }), wave]],
  X: [[17, C(50, 12, 9, [21], [-28, 4], [36, 92], [55, 70], { sa: 90, sg: 95, hv: 0 }), fall]],
  fin: [[0.35, C(47, 14, 10, [22], [-30, 4], [36, 90], [54, 60], { sa: 90, sg: 97, hv: 0 }), slow], [0.7, C(65, 0, 1, [14], [-14], [38, 92], [36, 92], { sa: 87, hv: 6 }), wave]] } };
const ALIAS = { 'Echo Glyph': 'Floor Glyph', 'Echo Ripple': 'Glyph Spark', 'Echo Glyph 2': 'Floor Rune', 'Echo Ripple 2': 'Crystal Needle', 'Grasping Hands': 'Gravity Pull', 'Violet Fist': 'Spirit Fist', 'Glyph Detonation': 'Glyph Burst', 'Gravity Crush': 'Gravity Well', 'Starburst': 'Constellation Burst', 'Floor Glyph 2': 'Crouch Floor Glyph' };
const pick = e => { if (!e.mv || e.mv.air || e.y > 4 && !e.mv.lyRoute && !M[e.label]) return null; const l = ALIAS[e.label] || e.label; return l === 'Ripple' && e.mv.crouch ? 'Ripple low' : M[l] ? l : null; };

/* ================= between the spells ================= */
const ST = { stand: 1, walk: 1, guard: 1, blockstun: 1, crouch: 1, dash: 1, bdash: 1, jump: 1 };
const MEM = new WeakMap(), mem = f => { let m = MEM.get(f); if (!m) MEM.set(f, m = { st: null, fr: -9, last: null, off: null, n0: 0, step: 0, X: null, h: null, a: null }); return m; };
const lowG = e => { const f = e.f; return !!(e.state === 'crouch' || e.state === 'blockstun' && f.cguard); };
const goal = (q, e, w) => { const t = e.fr, f = e.f, b = Math.sin(t * 0.055), b2 = Math.sin(t * 0.055 - 0.9), c = Math.sin(t * 0.021);
  if (e.state === 'dash' || e.state === 'bdash') return { ...q, sa: e.state === 'dash' ? 118 : 72, sg: 88, sf: 0, sx: 40, sy: 92, hv: 8 };
  if (e.state === 'jump') return { ...q, sa: 78 + clamp((e.vy || 0) * 0.8, -12, 12), sg: 80, sf: 0, sx: 40, sy: 92, hv: 0 };
  if (lowG(e)) { const g = e.state !== 'crouch'; /* a deep curtsey behind the planted staff */ return C(31 + 0.6 * b, g ? 9 : 13, 5, [23], [-32, 5], [36 + (g ? 3 : 0), 74 + b], g ? [44, 48] : [30 + 2 * c, 50 + 1.6 * b2], { sa: g ? 90 : 87 + c, sg: 110, hv: 0 }); }
  if (e.state === 'guard' || e.state === 'blockstun') { const j = e.state === 'blockstun' ? Math.max(0, 1 - e.st / 9) : 0; /* the staff stands in the air between her two hands */
    return C(64 - 4 * j, -4 - 7 * j, 3 + 3 * j, [17], [-17], [31 - 7 * j, 122 + b], [33 - 8 * j, 74 + b2], { sa: 90 + 5 * j, sf: 1, sx: 39 - 6 * j, sy: 98, sg: 84, hv: 5, tw: 12 }); }
  if (e.state === 'walk' || e.state === 'stand' && Math.abs(e.vx) > 0.4) { const d = w.dir >= 0 ? 1 : -1, p = w.step / 46 * Math.PI, s = Math.sin(p), u = Math.max(0, Math.cos(p)), v = Math.max(0, -Math.cos(p)); /* she glides: small steps under the robe, the staff goes with her, a little behind */
    return C(68, d > 0 ? 3 : -5, d > 0 ? -2 : 1, [2 + 13 * s, 5 * u], [2 - 13 * s, 5 * v], [37 - 2 * s, 96 + s], [d > 0 ? -14 - 4 * s : 24, d > 0 ? 80 : 94 + 2 * s], { sa: 86 + 8 * d + 1.5 * s, sg: 82, hv: 9, tw: 4 * s }); }
  /* standing: one long breath; the free hand lies open in front of her and turns with it */
  return C(68, -3 + 0.8 * b, -2 - 0.8 * b2, [11], [-9], [38 + 0.4 * b, 93 + 1.6 * b], [25 + 3 * c, 84 + 3 * b2 + 2 * c], { sa: 85 + 1.2 * c, sg: 84, hv: 8, tw: 3 * c }); };
const stance = (q, e) => { if (!ST[e.state]) return q; const m = mem(e.f); if (m.wf !== e.fr) { const v = m.X == null ? 0 : (e.X - m.X) * e.d; if (Math.abs(v) < 24) { m.step += v; if (Math.abs(v) > 0.4) m.dir = v; } m.X = e.X; m.wf = e.fr; } return goal(q, e, m); };
const L0 = mo.add(M), base = L0.pose;

/* the last word: state changes are eased (the kit does it only after a blow), she hovers, and what the staff does is remembered */
L0.pose = function (e, p) { const f = e.f, m = mem(f), mm = mo.mem(f), own = e.state === 'attack' && !!(e.mv && !e.sup && !e.mv.lv1 && pick(e)), was = mm.n0; let r = base.apply(this, arguments) || p; const fr = e.fr;
  if (!own && ST[e.state] && mm.n0 == null && e.state !== 'jump') { const key = e.state === 'blockstun' ? 'guard' : e.state; if (m.fr !== fr) { if (m.key !== key && m.last && fr - m.fr <= 3 && m.sa) { m.off = m.last; m.n0 = fr; } m.key = key; }
    if (m.off) { const k = (fr - m.n0 + 1) / 8; if (k >= 1) m.off = null; else { r = mo.blendW(m.off, { ...r, hu: r.hu == null ? hipFor(r) : r.hu }, ss(k)); r.hu = hipFor(r); } } } else { if (m.fr !== fr) m.key = own || mm.n0 != null ? 'stand' : e.state; m.off = null; }
  if (m.fr !== fr) { m.prevS = fr - m.fr <= 3 ? m.now : null; }
  if (m.fr !== fr || !m.last) { m.fr = fr; } m.last = r; m.sa = r.sa != null; mm.last = r.sa == null && m.now ? { ...r, sa: m.now.a, sg: m.now.g, sf: 0, sx: 40, sy: 92, hv: 0 } : r;
  if (r.sa == null || e.y > 4) { m.h = null; return r; }
  const want = e.state === 'dash' || e.state === 'bdash' ? r.hv : 0; /* (her feet stay on the floor: owner; only a dash glides) */ if (m.hf !== fr) { m.h = m.h == null ? Math.min(want, 6) : m.h + clamp(want - m.h, -3, 2); m.hf = fr; }
  return { ...r, hu: (r.hu == null ? hipFor(r) : r.hu) + m.h - (f.ch.hover ? hoverOf(f) : 0) }; };

/* a thread of light follows the fingers that conduct: a hair's breadth, gone in a few frames (behind her, so that it never crosses her robe) */
{ const b = L0.bg; L0.bg = function (e) { b.apply(this, arguments); if (!e.mv || !pick(e) || e.sup || e.mv.lv1) return; const k = clamp(e.t / 4, 0, 1) * clamp((e.end + 6 - e.t) / 6, 0, 1); if (k <= 0) return; const T = LK.trail(e, 'h2', 8), n = T.length; if (n < 4) return; let d = 0; for (let i = 1; i < n; i++) { const g = Math.hypot(T[i][0] - T[i - 1][0], T[i][1] - T[i - 1][1]); if (g > 45) return; d += g; } if (d < 14) return;
  const P = [T[0]]; for (let i = 0; i < n - 1; i++) { const q0 = T[Math.max(0, i - 1)], q1 = T[i], q2 = T[i + 1], q3 = T[Math.min(n - 1, i + 2)]; for (const u of [0.33, 0.67, 1]) P.push([0, 1].map(j => 0.5 * (2 * q1[j] + (q2[j] - q0[j]) * u + (2 * q0[j] - 5 * q1[j] + 4 * q2[j] - q3[j]) * u * u + (3 * q1[j] - q0[j] - 3 * q2[j] + q3[j]) * u * u * u))); }
  LT.add(0.22 * k, () => LK.stroke(P, u => 3.4 * u * u, [[1, '#b98cff']])); LT.add(0.6 * k, () => LK.stroke(P, u => 0.9 * u * u + 0.05, [[1, '#d9ccff']])); }; }

/* ================= the staff ================= */
let NOW = null; { const b = drawFighter; drawFighter = function (f) { const k = NOW; NOW = f && f.key === 'psychic' ? f : null; try { return b.apply(this, arguments); } finally { NOW = k; } }; }
{ const b = drawMageStaff; drawMageStaff = function (J, C2, o) { const f = NOW, q = f && f.pose; if (!f) return b.apply(this, arguments); const m = mem(f), fr = game.frame;
  if (!q || q.sa == null) { if (m.sf !== fr) { let ux = J.h1[0] - J.e1[0], uy = J.h1[1] - J.e1[1] + 9; const rs = f.state === 'attack' && f.lyRaiseDraw; m.now = { a: Math.atan2(uy, ux) / RAD, g: rs ? 90 : TIP, p: [J.h1[0], J.h1[1] + (f.hipUp || 0)], key: null }; m.tip = null; m.sf = fr; } return b.apply(this, arguments); }
  const hu = f.hipUp || 0, oar = f.state === 'attack' && f.move && f.move.abNew && f.mf + ((f.move.preTotal || f.move.flPre || 0) - (f.pre || 0)) >= 6 && f.mf < f.move.startup + 17 && f.psOm === f.move;
  if (oar) { m.now = { a: q.sa, g: q.sg, p: [J.h1[0], J.h1[1] + hu], key: 'oar' }; m.tip = null; m.sf = fr; return b.call(this, { ...J, bareHand: true }, C2, o); }
  if (m.sf !== fr) { const key = f.state === 'attack' ? f.move : f.state === 'blockstun' ? 'guard' : f.state, w = m.now, lift = m.h || 0, P = [mix(J.h1[0], q.sx, q.sf), mix(J.h1[1] + hu, q.sy + lift, q.sf)], G = { a: q.sa, g: q.sg, p: P, key };
    /* a new state takes the staff over from where it was */
    if (w && fr - m.sf <= 3 && w.key !== key) { m.o = { a: w.a - G.a, g: w.g - G.g, x: w.p[0] - P[0], y: w.p[1] - P[1] }; m.on = fr; } if (m.o) { const k = 1 - ss((fr - m.on + 1) / 9); if (k <= 0) m.o = null; else { G.a += m.o.a * k; G.g += m.o.g * k; if (q.sf > 0.05 || w && w.free) { P[0] += m.o.x * k; P[1] += m.o.y * k; } } } G.free = q.sf > 0.05 || !!(m.o && w && w.free);
    const s = Math.sin(G.a * RAD); if (s > 0.2) G.g = clamp(Math.max(G.g, LEN - (P[1] - 1) / s), 30, TIP); else if (s < 0) G.g = Math.min(G.g, (P[1] - 9) / -s); /* (its foot, or its crystal, stops at the floor) */
    m.now = G; m.sf = fr; m.tip = [P[0] + Math.cos(G.a * RAD) * G.g, P[1] + Math.sin(G.a * RAD) * G.g + f.y, G.a * RAD]; }
  const N = m.now, u = [Math.cos(N.a * RAD), Math.sin(N.a * RAD)], h = [N.p[0], N.p[1] - hu], foot = LEN - N.g, x = LYRA_EXT, z = LY_STAFF_ZERO, sp = LYRA_SPIN, rd = f.lyRaiseDraw;
  if (foot > 26) { const A = [h[0] - u[0] * foot, h[1] - u[1] * foot], B = [h[0] - u[0] * 22, h[1] - u[1] * 22]; seg(A, B, 5, '#3e2a55'); seg(A, B, 3, '#7a5aa0'); }
  LYRA_EXT = N.g - 83; LY_STAFF_ZERO = true; LYRA_SPIN = N.a * RAD; f.lyRaiseDraw = false; ctx.save(); if (Math.abs(N.p[0] - J.head[0]) < 34 && J.head[1] > h[1]) { ctx.beginPath(); ctx.rect(-400, -400, 800, 900); ctx.arc(J.head[0], J.head[1], 12, 0, Math.PI * 2, true); ctx.clip('evenodd'); } /* (it passes behind her head, never over her face) */
  try { return b.call(this, { ...J, h1: h, own: J }, C2, o); } finally { ctx.restore(); LYRA_EXT = x; LY_STAFF_ZERO = z; LYRA_SPIN = sp; f.lyRaiseDraw = rd; } }; }
/* where the crystal is drawn, for the light on it and the beams that leave it (js/looks/psychic.js) */
lyStaffAt = e => { const m = MEM.get(e.f); return m && m.tip && e.fr - m.sf <= 1 && e.fr >= m.sf ? m.tip : null; };
})();
