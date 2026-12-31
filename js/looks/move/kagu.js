'use strict';
/* KAGURA MOVES LIKE A MASTER OF IAI (owner: 'katana user samurai professional Iai, very artistic'). DRAWING ONLY: his flame, frames and hit boxes stay.
   The hips lead, the blade is last. At rest the sword is in the scabbard and the hand lies on the hilt; every blow is drawn from there, or flows on from the kata position the last one ended in
   (seigan, hasso, jodan, waki). He stays drawn for a moment after a blow; when nothing follows he slides the blade home, slowly. The big Forms end with their own: held line, one short flick, blade home.
   Extra numbers in a pose: o = how far the blade is out (0 = home, hand on the hilt; 1 = free), bl = angle of the blade (0 ahead, 90 up, 200 = along the scabbard), bk = how flat it is seen,
   g2 = left hand on the hilt too, gs = left hand at the mouth of the scabbard.
   While a blow is live the blade lies where the game has it (KG_SW in js/new-draw.js: his hit box is the blade); only the pose around it is new. */
(() => { const { clamp, mix, ss, RAD } = LK, HOME = 200, AX = [Math.cos(19.8 * RAD), Math.sin(19.8 * RAD)], IN = 11, OUT = 40;
const ZAN = 26, NOTO1 = 11, NOTO2 = 16; // frames: he stays drawn / brings the blade to the scabbard / slides it home
const O = { lead: { o: 0, bl: 0, bk: 0, g2: 0.5, gs: 1 }, props: ['o', 'bl', 'bk', 'g2', 'gs'], out: 9 }, kit = MO.make('kagu', O), { V, place, blendW, mem, Z } = kit;
const hit = k => Math.pow(k, 2.1), snap = k => 1 - Math.pow(1 - k, 2.6), sink = k => k * k, even = k => k;
/* k(hip height, lean, head, front foot, rear foot, right hand, left hand or null, extras) */
const k = (H, t, hd, f1, f2, h1, h2, x) => V(H, t, hd, f1, f2, h1, h2 || [h1[0] - 10, h1[1] - 4], { o: 1, bl: 0, bk: 1, g2: 0, gs: 0, ...x });
const G = { g2: 1 }, S = { gs: 1 }, off = { o: 0, bl: HOME, gs: 1 };
/* ---- where he rests ---- */
const IDLE = k(66, 3, 2, [32], [-37], [22, 78], [8, 72], { ...off, tw: -14 });
const REST = k(65, 4, 1, [34], [-38], [38, 90], null, { ...G, bl: -26, tw: 12 }), LOWR = k(46, 12, -4, [32], [-30], [40, 66], null, { ...G, bl: -14, tw: 10 });
const LINE = k(66, 5, 1, [32], [-37], [58, 94], null, { ...S, bl: HOME, tw: -6 }); // the point of the blade is at the mouth of the scabbard
const CARRY = k(65, 4, 1, [34], [-38], [30, 74], null, { ...S, bl: -38, tw: 16 }), GUARD = k(65, 1, 3, [31], [-35], [36, 100], null, { ...G, bl: 74, tw: 8 });

/* ---- the moves. d: 1 = a key of the draw (left out when the blade is out already), n: 1 = only then ---- */
const dr = (t, H, lean, f1, f2, x) => [t, k(H, lean, -lean / 2, [f1], [f2], [57, H + 27], null, { ...S, bl: HOME, tw: -26, pt: -14, ...x }), sink, 'd'];
const NOTO = (a, b) => [[a, LINE], [b, k(66, 6, 2, [32], [-37], [22, 80], null, off), ss], [1, IDLE]];
const M = {
/* ---- plain cuts ---- */
/* seigan: a two-handed thrust to the throat, one straight line from the rear heel to the point */
'Tip Thrust': { T: 8, pre: [dr(2.4, 58, 6, 32, -32), [5, k(56, 3, 3, [38], [-32], [22, 104], null, { ...G, BL: 164, tw: -34 }), even]],
  X: [[8, k(61, 20, -11, [45], [-50, 4], [58, 133], null, { ...G, tw: 34, pt: 20 }), hit, 'h1']], fin: [[0.2, k(59, 22, -12, [46], [-51, 4], [62, 128], null, { ...G, tw: 38, pt: 22, bl: 4 }), snap], [0.6, k(62, 8, -1, [38], [-42], [48, 104], null, { ...G, bl: 12 })]] },
/* hasso, then the slanted cut from the collarbone to the hip: the body falls with the sword */
'Kesa Cut': { T: 12, pre: [dr(3, 62, 4, 30, -32), [7.2, k(70, -7, 6, [30, 3], [-28], [17, 149], null, { ...G, bl: 118, tw: -44, pt: -20 }), even]],
  X: [[12, k(55, 27, -14, [48], [-54, 4], [66, 94], null, { ...G, tw: 44, pt: 26 }), hit, 'h1']], fin: [[0.16, k(50, 31, -16, [50], [-56, 4], [62, 78], null, { ...G, bl: -50, tw: 50, pt: 30 }), snap], [0.55, k(52, 26, -12, [49], [-54, 3], [60, 78], null, { ...G, bl: -47, tw: 44 })]] },
/* straight out of the scabbard, one hand, under the guard; the left hand pulls the scabbard back */
'Shin Reap': { T: 8, pre: [dr(3.6, 53, 18, 36, -34, { tw: -34 })], X: [[8, k(54, 34, -20, [48], [-56, 4], [65, 94], null, { ...S, tw: 40, pt: 26 }), hit, 'h1']],
  fin: [[0.22, k(51, 30, -16, [49], [-57, 4], [76, 84], null, { ...S, tw: 54, pt: 32, bl: -8 }), snap], [0.5, k(53, 26, -12, [48], [-54, 3], [72, 82], null, { ...S, tw: 48, bl: -10 })]] },
/* do-giri: sinks, turns from the hips and opens his whole side with both hands */
'Body Reap': { T: 12, pre: [dr(3, 57, 12, 32, -34), [7.2, k(49, 14, -6, [28], [-34], [4, 78], null, { ...G, bl: 188, tw: -70, pt: -44 })]],
  X: [[12, k(55, 17, -9, [50], [-58, 4], [63, 94], null, { ...G, tw: 48, pt: 34 }), hit, 'h1']], fin: [[0.44, k(52, 15, -7, [52], [-60, 4], [58, 96], [-28, 78], { tw: 72, pt: 44, bl: 14 }), ss], [0.66, k(54, 13, -5, [51], [-57, 3], [56, 95], [-28, 82], { tw: 64, pt: 38, bl: 12 })]] },
/* from the knee: one hand, long, at the foot in front */
'Low Thrust': { T: 8, cr: 1, pre: [dr(2.6, 44, 12, 30, -32), [5, k(42, 10, -2, [36], [-32], [26, 72], null, { ...S, bl: -34, tw: -36 })]],
  X: [[8, k(42, 40, -25, [46], [-54, 4], [75, 78], null, { ...S, tw: 38, pt: 24 }), hit, 'h1']], fin: [[0.24, k(39, 43, -27, [47], [-55, 4], [78, 70], null, { ...S, tw: 42, pt: 26, bl: -40 }), snap], [0.62, k(44, 22, -10, [38], [-42, 2], [56, 66], null, { ...S, bl: -26 })]] },
/* gyaku-kesa: out of a deep knee the edge is turned up and the whole body stands up behind it */
'Rising Wind': { T: 15, pre: [dr(3.4, 48, 14, 32, -30), [9.6, k(37, 36, -20, [40], [-32, 4], [34, 40], null, { ...G, bl: -72, tw: -38, pt: -20 })]],
  X: [[15, k(66, 0, 6, [30], [-38, 4], [30, 136], null, { ...S, tw: 40, pt: 24 }), hit, 'h1']], fin: [[0.16, k(70, -5, 9, [28], [-34, 4], [26, 146], null, { ...S, tw: 46, pt: 28, bl: 108 }), snap], [0.46, k(69, -4, 8, [28], [-34, 3], [27, 144], null, { ...S, tw: 42, bl: 106 })], [0.72, k(64, 2, 3, [30], [-34], [40, 118], null, { ...G, bl: 58 })]] },
'Foot Cut': { T: 8, cr: 1, pre: [dr(3.6, 42, 24, 34, -34, { tw: -34 })], X: [[8, k(38, 40, -24, [48], [-54, 4], [70, 57], null, { ...S, tw: 36, pt: 24 }), hit, 'h1']],
  fin: [[0.24, k(37, 38, -22, [49], [-55, 4], [78, 54], null, { ...S, tw: 50, pt: 30, bl: -14 }), snap], [0.6, k(43, 24, -11, [40], [-42, 2], [62, 60], null, { ...S, bl: -16, tw: 34 })]] },
/* the rear knee on the floor, a wide level cut with both hands that ends past his own knee */
'Grass Reap': { T: 12, cr: 1, pre: [dr(3, 45, 16, 32, -32), [7.4, k(36, 24, -12, [36], [-36, 4], [0, 58], null, { ...G, bl: 196, tw: -66, pt: -40 })]],
  X: [[12, k(36, 34, -20, [56], [-50, 4], [72, 56], null, { ...G, tw: 46, pt: 30 }), hit, 'h1']], fin: [[0.46, k(34, 31, -18, [57], [-52, 4], [66, 58], [-24, 54], { tw: 70, pt: 40, bl: 4 }), ss], [0.68, k(38, 26, -13, [52], [-48, 3], [62, 60], [-22, 56], { tw: 56, bl: 2 })]] },
/* ---- strings ---- */
'Through Cut': { T: 15, pre: [dr(3.4, 58, 10, 32, -34), [5, k(64, 0, 3, [24], [-24, 4], [8, 100], null, { ...G, bl: 172, tw: -48 }), null, 'n'], [10.4, k(50, 4, 2, [30], [-44], [-14, 88], null, { ...G, bl: 190, tw: -78, pt: -48 })]],
  X: [[15, k(48, 37, -21, [58], [-64, 4], [75, 109], [-34, 74], { tw: 66, pt: 40 }), hit, 'h1']], fin: [[0.12, k(45, 39, -22, [60], [-66, 4], [80, 104], [-38, 70], { tw: 74, pt: 44, bl: 4 }), snap], [0.46, k(47, 35, -18, [59], [-64, 3], [78, 102], [-36, 70], { tw: 70, bl: 3 })], [0.74, k(57, 14, -4, [42], [-46], [54, 90], null, { ...G, bl: -8 })]] },
'Reverse Kesa': { T: 16, pre: [dr(3.4, 54, 12, 32, -32), [9.8, k(45, 28, -14, [42], [-40, 3], [20, 54], null, { ...G, bl: -46, tw: -46, pt: -24 })]],
  X: [[16, k(66, 2, 3, [38], [-46, 4], [38, 96], null, { ...G, tw: 34, pt: 22 }), hit, 'h1']], fin: [[0.14, k(69, -4, 6, [36], [-44, 4], [30, 110], null, { ...G, tw: 38, pt: 26, bl: 126 }), snap], [0.44, k(68, -3, 5, [36], [-43, 3], [30, 109], null, { ...G, tw: 34, bl: 124 })], [0.72, k(63, 3, 2, [33], [-37], [38, 96], null, { ...G, bl: 50 })]] },
/* ---- the Forms ---- */
/* 2: nothing moves but the hips, sinking. Then the cut is already there. A long calm line, one flick, home */
'Second Form: Drawn Fire': { T: 16, pre: [[2.4, k(58, 6, 0, [30], [-33], [57, 84], null, { ...S, bl: HOME }), null, 'n'], [6, k(50, 22, -10, [34], [-38], [20, 64], null, { ...off, tw: -44, pt: -26 })], [12.4, k(44, 32, -17, [40], [-46, 2], [18, 58], null, { ...off, tw: -66, pt: -44 })], [14.8, k(46, 34, -18, [54, 5], [-52, 4], [58, 72], null, { ...S, bl: HOME, tw: -20 }), sink]],
  X: [[16, k(48, 34, -18, [57], [-58, 4], [70, 84], null, { ...S, tw: 14, pt: 10 }), hit, 'h1'], [20, k(54, 17, -8, [56], [-62, 4], [68, 108], null, { ...S, tw: 58, pt: 38 }), snap, 'h1']],
  fin: [[0.08, k(52, 16, -7, [57], [-63, 4], [74, 108], null, { ...S, tw: 72, pt: 46, bl: 14 }), snap], [0.34, k(53, 14, -5, [56], [-62, 3], [72, 107], null, { ...S, tw: 70, pt: 44, bl: 13 })], [0.44, k(56, 10, -2, [50], [-54, 2], [54, 80], null, { ...S, tw: 40, bl: -52 }), sink], [0.53, k(57, 9, -2, [48], [-52], [54, 81], null, { ...S, tw: 36, bl: -50 })], ...NOTO(0.72, 0.95)] },
/* 3: jodan, down through everything; the wrists turn; and back up the same line, onto his toes */
'Third Form: Layered Flames': { T: 17, pre: [dr(4, 62, 4, 28, -32), [9.4, k(73, -8, 7, [24, 2], [-28], [4, 158], null, { ...G, bl: 122, tw: -16 }), even], [12.6, k(75, -11, 9, [28, 6], [-26], [0, 160], null, { ...G, bl: 128, tw: -20 })]],
  X: [[17, k(53, 32, -17, [50], [-54, 4], [65, 80], null, { ...G, tw: 22, pt: 22 }), hit, 'h1'], [24, k(47, 38, -22, [52], [-56, 4], [68, 79], null, { ...G, tw: 14, pt: 14 }), ss, 'h1'], [30, k(73, -3, 6, [38], [-44, 7], [25, 160], null, { ...G, tw: 30, pt: 28 }), hit, 'h1']],
  fin: [[0.1, k(76, -7, 9, [36], [-42, 8], [20, 162], null, { ...G, tw: 34, pt: 30, bl: 132 }), snap], [0.34, k(75, -6, 8, [36], [-42, 6], [20, 161], null, { ...G, tw: 32, bl: 130 })], [0.68, k(64, 3, 2, [34], [-38], [40, 108], null, { ...G, bl: 34 })]] },
/* 4: the point trails behind him through the floor (waki), then is dragged past the ankle; he never rises */
'Fourth Form: Creeping Fire': { T: 17, cr: 1, run: k(44, 38, -22, [40], [-40], [64, 40], [-40, 74], { tw: 26, bl: -10 }), pre: [dr(3.6, 50, 20, 30, -34), [10.5, k(41, 30, -14, [34], [-50], [-22, 50], null, { ...S, bl: 206, bk: 0.8, tw: -66, pt: -34 })], [13, k(40, 34, -18, [38], [-52], [-18, 46], null, { ...S, bl: 214, bk: 0.5, tw: -60, pt: -30 })]],
  X: [[17, k(42, 41, -26, [56], [-58, 4], [66, 39], [-42, 76], { tw: 30, pt: 26 }), hit]], fin: [[0.2, k(39, 43, -28, [58], [-60, 4], [70, 36], [-46, 74], { tw: 36, pt: 30, bl: -8 }), snap], [0.5, k(41, 38, -23, [56], [-57, 3], [68, 38], [-42, 72], { tw: 32, bl: -8 })]] },
/* 5: kneels, both hands drive the point down; a held breath; then he pulls the fire out of the floor to the sky */
'Fifth Form: Fire Pillar': { T: 21, run: k(46, 26, -14, [40], [-40], [16, 58], null, { ...S, bl: HOME, tw: -34 }), pre: [dr(3.8, 56, 8, 28, -32), [8, k(60, 2, 0, [30], [-30], [38, 104], null, { ...G, bl: -86, tw: 0 }), even], [11, k(37, 25, -10, [40], [-34, 4], [42, 66], null, { ...G, bl: -86, tw: 4 }), sink], [16, k(33, 29, -13, [41], [-35, 4], [42, 60], null, { ...G, bl: -86, tw: 6 })]],
  X: [[21, k(77, -9, 9, [22], [-26, 6], [-5, 172], null, { ...G, tw: 10, pt: 14 }), hit, 'h1']], fin: [[0.08, k(80, -11, 11, [20], [-24, 8], [-6, 174], null, { ...G, tw: 12, bl: 100 }), snap], [0.27, k(78, -9, 10, [21], [-26, 5], [-4, 172], null, { ...G, tw: 10, bl: 98 })], [0.5, k(62, 5, 1, [30], [-34], [54, 84], null, { ...S, tw: 24, bl: -44 }), ss], [0.58, k(62, 5, 1, [30], [-34], [54, 85], null, { ...S, tw: 24, bl: -42 })], ...NOTO(0.73, 0.94)] },
/* 6: one short draw to the upright, and he is a stone: feet together, eyes over the hilt */
'Sixth Form: Lantern Return': { T: 8, pre: [dr(2.8, 64, 2, 22, -26)], X: [[8, k(73, -4, 6, [18], [-20], [16, 153], null, { ...S, tw: 6 }), snap, 'h1']], fin: [[0.24, k(71, -2, 5, [19], [-22], [22, 142], null, { ...S, bl: 80 })], [0.46, k(68, 3, 2, [25], [-28], [52, 112], null, { ...S, bl: 4 }), even], ...NOTO(0.7, 0.95)] },
'answer6': { T: 6, pre: [[2.6, k(72, -10, 9, [30, 3], [-26], [2, 158], null, { ...S, g2: 0.3, bl: 110, tw: -30 })]], X: [[6, k(52, 30, -16, [52], [-58, 4], [66, 88], null, { ...G, tw: 34, pt: 28 }), hit, 'h1']],
  fin: [[0.12, k(48, 32, -17, [54], [-60, 4], [62, 74], null, { ...G, tw: 38, pt: 30, bl: -46 }), snap], [0.4, k(50, 28, -13, [53], [-58, 3], [61, 74], null, { ...G, tw: 34, bl: -44 })], ...NOTO(0.7, 0.94)] },
/* 7: he turns once about his own axis, upright and light, and lets the last quarter drop with his whole weight */
'Seventh Form: Bonfire Moon': { T: 16, pre: [dr(3.6, 60, 6, 26, -30), [10.6, k(56, 3, 1, [22], [-36], [2, 104], null, { ...G, bl: 180, bk: 0.4, tw: -80, pt: -56 })]],
  X: [[16, k(70, 2, 0, [24], [-28, 4], [47, 124], [-32, 112], { tw: 58, pt: 40 }), hit, 'h1'], [22.5, k(74, -5, 6, [20, 3], [-22, 6], [50, 124], [-34, 122], { tw: 40, pt: 10 }), ss, 'h1'], [27, k(54, 32, -17, [50], [-54, 4], [66, 80], null, { ...G, tw: 28, pt: 24 }), hit, 'h1'], [32, k(41, 36, -19, [54], [-52, 4], [68, 67], null, { ...G, tw: 32, pt: 26 }), snap, 'h1']],
  fin: [[0.16, k(38, 38, -20, [55], [-53, 4], [68, 54], null, { ...G, tw: 34, bl: -34 }), snap], [0.5, k(40, 34, -17, [54], [-51, 3], [66, 56], null, { ...G, tw: 30, bl: -32 })]] },
/* 8: he runs in with the sword still in the scabbard; what answers is the draw itself */
'Eighth Form: Chasing Ember': { T: 8, pre: [[2.2, k(56, 14, -6, [30], [-34], [57, 80], null, { ...S, bl: HOME }), null, 'n'], [4, k(48, 32, -18, [38], [-46, 6], [20, 60], null, { ...off, tw: -40, pt: -20 })]], X: [[8, k(42, 43, -27, [56], [-62, 5], [22, 52], null, { ...off, tw: -58, pt: -30 }), snap], [20, k(40, 40, -24, [56], [-60, 4], [22, 50], null, { ...off, tw: -64, pt: -36 }), ss]],
  fin: [[0.3, k(44, 30, -15, [50], [-54, 2], [22, 56], null, { ...off, tw: -44 })], [1, IDLE]] },
'answer8': { T: 6, pre: [[2.4, k(46, 34, -18, [46, 4], [-50, 3], [58, 72], null, { ...S, bl: HOME, tw: -30 }), sink], [4, k(48, 30, -15, [54, 3], [-56, 4], [40, 92], null, { ...S, BL: 165, tw: -6 })]], X: [[6, k(46, 44, -28, [60], [-66, 5], [72, 104], [-36, 66], { tw: 40, pt: 30 }), hit, 'h1']],
  fin: [[0.12, k(44, 46, -29, [61], [-67, 5], [84, 98], [-42, 64], { tw: 48, pt: 34, bl: 2 }), snap], [0.36, k(46, 42, -25, [60], [-65, 4], [82, 98], [-40, 64], { tw: 46, bl: 2 })], [0.48, k(55, 12, -4, [46], [-50], [56, 82], null, { ...S, tw: 30, bl: -48 }), sink], ...NOTO(0.72, 0.95)] },
/* 9: up with the sword behind his back, down with everything; and while they still look down, the way back */
'Ninth Form: Leaping Spark': { T: 17, air: 1, pre: [dr(3.6, 54, 10, 28, -30), [9, k(48, 14, -5, [30], [-28], [37, 104], null, { ...G, bl: 138, tw: -30 })], [13, k(80, -13, 11, [22, 8], [-20, 10], [-6, 166], null, { ...G, bl: 134, tw: -18 }), hit]],
  X: [[17, k(62, 26, -13, [44, 4], [-46, 6], [70, 89], null, { ...G, tw: 14, pt: 20 }), hit, 'h1'], [21, k(48, 36, -20, [52], [-54, 4], [71, 76], null, { ...G, tw: 18, pt: 22 }), snap, 'h1'], [26.6, k(39, 38, -21, [50], [-50, 4], [57, 51], null, { ...G, tw: 4, pt: 6 }), ss, 'h1'], [32, k(74, -6, 8, [32], [-38, 7], [11, 153], null, { ...G, tw: 30, pt: 30 }), hit, 'h1']],
  fly: [[0, k(76, -4, 5, [16, 10], [-24, 14], [-6, 156], null, { ...G, bl: 150, tw: -20 })], [2.4, k(74, -16, 13, [30, 36], [-26, 26], [-10, 160], null, { ...G, bl: 150, tw: -30 })], [4.4, k(72, -14, 12, [30, 34], [-30, 22], [-8, 162], null, { ...G, bl: 140, tw: -26 })]],
  fin: [[0.08, k(78, -9, 10, [30], [-36, 8], [6, 164], null, { ...G, tw: 34, pt: 32, bl: 116 }), snap], [0.24, k(77, -8, 9, [30], [-36, 6], [7, 163], null, { ...G, tw: 32, bl: 114 })], [0.48, k(62, 6, 0, [34], [-38], [58, 88], null, { ...S, tw: 26, bl: -40 }), ss], [0.54, k(62, 6, 0, [34], [-38], [57, 88], null, { ...S, tw: 24, bl: -38 })], ...NOTO(0.72, 0.95)] } };
const PARRY = n => n === 'kgParry' || n === 'kgChase';

/* ================= the blade: angles are laid along the keys so that it always takes the short way (BL = this many degrees on from the key before) ================= */
const near = (a, b) => a + 360 * Math.round((b - a) / 360); // a, on b's side
const build = (n, K, drawn) => { const S0 = KG_SW[n === 'answer6' ? 'Sixth Form: Lantern Return' : n === 'answer8' ? 'Eighth Form: Chasing Ember' : n], R = { ...K, whole: 1 }; let p = HOME;
  const two = { 'Third Form: Layered Flames': ['Layered Flames 1', null, 'Layered Flames 2'], 'Seventh Form: Bonfire Moon': ['Bonfire Moon 1', null, 'Bonfire Moon 2', 'Bonfire Moon 2'], 'Ninth Form: Leaping Spark': ['Leaping Spark 1', 'Leaping Spark 1', null, 'Leaping Spark 2'] }[n];
  const go = (q, raw) => { const r = { ...q[1] }; r.bl = r.BL != null ? p + r.BL : raw != null ? near(raw, p) : near(r.bl, p); p = r.bl; return [q[0], r, q[2], q[3]]; };
  R.pre = K.pre.filter(q => q[3] === 'd' ? !drawn : q[3] === 'n' ? drawn : 1); R.pre = R.pre.map(q => go([q[0], q[1], q[2]]));
  R.X = K.X.map((x, i) => { const s = two ? two[i] && KG_SW[two[i]] : S0, a = n === 'Sixth Form: Lantern Return' ? 84 : n === 'Eighth Form: Chasing Ember' ? HOME : s ? s.th != null ? s.th : s.a[1] : null; if (a == null) x = [x[0], { ...x[1], bl: p }, x[2], x[3]]; else x = [x[0], { ...x[1], bl: a }, x[2], x[3]]; return go(x); });
  if (K.fly) { const p0 = p; p = R.pre.length ? R.pre[R.pre.length - 1][1].bl : p; R.fly = K.fly.map(q => go(q)); p = p0; } if (K.run) R.run = go([0, K.run])[1];
  R.fin = K.fin.concat(K.fin[K.fin.length - 1][0] < 1 ? [[1, K.cr ? LOWR : REST]] : []).map(q => go(q)); R.last = R.fin[R.fin.length - 1][1]; R.mod = blow; return R; };

/* ================= what is drawn this frame ================= */
const BLADE = new WeakMap(), st = f => { let s = BLADE.get(f); if (!s) BLADE.set(f, s = { o: 0, bl: HOME, bk: 1, fr: -9, q: 0, mv: null, cur: null }); return s; };
/* the hands on hilt and scabbard */
const mouth = q => { const a = (q.t + (q.c || 0)) * RAD, tx = Math.sin(a), ty = Math.cos(a), h = q.hu == null ? hipFor(q) : q.hu; return [(tx * 7 - ty * 2 + 10) * Z, (ty * 7 + tx * 2 + 3 + h) * Z]; };
const slot = o => ss((0.97 - o) / 0.12); // 1 = the blade is in the slot: it lies along the scabbard
/* a hand on its way: along a line, not along the swing of an arm */
const to = (q, n, X, Y, w) => { if (w <= 0) return; const J = solve(q)[n], h = q.hu == null ? hipFor(q) : q.hu; place(q, n, mix(J[0] * Z, X, w), mix((J[1] + h) * Z, Y, w), 1); };
const hands = q => { const m = mouth(q), w = slot(q.o); if (w > 0) { const L = (IN + OUT * clamp(q.o, 0, 1)) * Z; to(q, 'h1', m[0] + AX[0] * L, m[1] + AX[1] * L, w); }
  if (q.gs > 0.02) to(q, 'h2', m[0] - 1, m[1] - 2, clamp(q.gs, 0, 1)); if (q.g2 > 0.02) { const J = solve(q), h = J.h1, a = q.bl * RAD, h0 = q.hu == null ? hipFor(q) : q.hu; to(q, 'h2', (h[0] - Math.cos(a) * 11) * Z, (h[1] - Math.sin(a) * q.bk * 11 + h0) * Z, clamp(q.g2, 0, 1) * (1 - w)); } return q; };
const note = (f, q, mv) => { const s = st(f); s.o = q.o; s.bl = q.bl; s.bk = q.bk; s.fr = game.frame; s.mv = mv; s.q = 0; s.cur = null; };
function blow(q, e, p) { q.o = clamp(q.o, 0, 1); q.bk = clamp(q.bk || 1, 0.2, 1); if (!e.mv.parryInto) { const B = own(e.f); if (B) { q.bl = near(B.th / RAD, q.bl); } } if (e.y <= 4) q.hu = hipFor(q); if (e.t === e.end && e.end > e.S && !e.mv.parryInto && !/Creeping/.test(e.label)) { const f = e.f, J = lkJ(f, p, e.y > 0 ? f.hipUp : hipFor(p)); place(q, 'h1', J.h1[0], J.h1[1] - e.y, 0.55); } /* (the last live frame: half way to where the game's hand already goes) */ hands(q); note(e.f, q, e.mv); return q; }
/* the game's blade, while it is the game's turn: from the start of the sweep to the end of the live frames */
let base = kgBlade; const own = f => { const A = nfAct(f), S0 = A && KG_SW[A.l]; if (!S0 || S0.sheath || S0.hold != null) return null; const e = f.lkE; if (!e || e.t > e.end) return null; if (e.t <= e.S && A.d < (S0.th != null ? -1 : -4)) return null; return base(f, {}); };
kgBlade = function (f, o) { const B = base.apply(this, arguments); if (!f || f.key !== 'kagu' || o && (o.lk || o.flash)) return B; const s = BLADE.get(f); if (!s || game.frame - s.fr > 1 || (f.state === 'attack' ? f.move : null) !== s.mv) return B;
  const w = slot(s.o); if (s.o < 0.03) return null; const mine = s.mv && own(f); if (mine && w <= 0) return mine;
  const th = mix(s.bl, near(HOME, s.bl), w) * RAD, C = B || { es: -1, fire: 0.3 }, live = s.mv ? 1 : 0; return { ...C, th, k: mix(s.bk, 1, w), es: C.es == null || w > 0 || !live ? -1 : C.es, fire: w > 0 ? Math.min(C.fire, 0.25) : live ? C.fire : B ? C.fire : 0.22 * s.o, eng: w > 0 ? false : C.eng, trail: C.trail && !C.trail.thrust && w <= 0 ? C.trail : null, slot: w > 0.5 ? (IN + OUT * s.o) : 0 }; };
/* a blade that is partly in the scabbard ends at its mouth */
{ const b = kgKatana; kgKatana = function (h, B, c) { if (!B || !B.slot) return b.apply(this, arguments); const x = Math.cos(B.th), y = Math.sin(B.th), p = (u, v) => [h[0] + x * u - y * v, h[1] + y * u + x * v]; ctx.save(); try { ctx.beginPath(); [p(-60, -40), p(B.slot, -40), p(B.slot, 40), p(-60, 40)].forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.clip(); return b.apply(this, arguments); } finally { ctx.restore(); } }; }

/* ================= between the blows ================= */
const ARMS = ['a1u', 'a1l', 'a2u', 'a2l'], STAY = { stand: 1, walk: 1, crouch: 1, guard: 1, blockstun: 1, recover: 1 };
O.stance = (q, e, m) => { const f = e.f, s = st(f); if (!STAY[f.state] || e.y > 0) { s.o = 0; s.bl = HOME; s.q = 99; s.cur = null; return q; }
  const fresh = s.fr !== game.frame || !s.cur; if (fresh) { const gap = game.frame - s.fr; if (gap > 6) { s.o = 0; s.bl = HOME; s.q = 99; s.cur = null; } s.fr = game.frame; s.mv = null; const gd = f.state === 'guard' || f.state === 'blockstun', cr = f.state === 'crouch', B = gd ? null : base(f, {}); s.q = gd ? 6 : B ? 0 : s.q + 1;
    let A = IDLE; if (gd) { A = GUARD; s.o = Math.min(1, s.o + 0.34); } else if (B) { A = CARRY; s.o = Math.min(1, s.o + 0.2); } else if (s.o > 0) { const u = s.q - ZAN; if (u <= 0) A = cr ? LOWR : REST; else if (u <= NOTO1) A = LINE; else { A = LINE; s.o = Math.min(s.o, 1 - ss((u - NOTO1) / NOTO2)); if (s.o < 0.02) s.o = 0; } }
    const go = near(s.o < 1 && !gd && !B ? HOME : A.bl, s.bl), d = go - s.bl, v = gd ? 0.4 : 0.24; s.bl += clamp(d * v, -26, 26); s.bk = 1;
    const T = { ...A, hu: hipFor(A) }, w = f.state === 'walk' || Math.abs(e.vx) > 0.3, leg = cr || w; T.t += 0.7 * Math.sin(e.fr * 0.045); // (one slow breath)
    if (cr) { T.t = mix(T.t, q.t, 0.8); T.hd = q.hd; T.c = q.c || 0; } else if (w) { T.t = 5; T.hd = 0; }
    if (leg) for (const n of ['l1u', 'l1l', 'l2u', 'l2l']) T[n] = q[n]; else if (!s.o || s.cur == null) { const z = 0.8 * Math.sin(e.fr * 0.045); T.l1u += z; T.l1l -= z; T.l2u += z; T.l2l -= z; }
    const from = s.cur || { ...q, hu: hipFor(q), o: 0, bl: HOME, bk: 1, g2: 0, gs: s.q > 90 ? 1 : 0 }, r = blendW(from, T, s.cur ? 0.24 : s.q > 90 ? 0.4 : 1); if (w && !cr) for (const n of ['l1u', 'l1l', 'l2u', 'l2l']) r[n] = q[n];
    r.g2 = mix(from.g2 || 0, T.g2, 0.24); r.gs = mix(from.gs || 0, T.gs, 0.24); r.tw = mix(from.tw || 0, T.tw || 0, 0.24); s.cur = r; }
  const r = { ...s.cur, o: s.o, bl: s.bl, bk: 1 }; r.hu = hipFor(r); return hands(r); };
O.pick = e => { const f = e.f, l = e.label, n = M[l] ? e.id === 'kgCounter' ? 'answer6' : e.id === 'kgChaseHit' ? 'answer8' : l : null; if (!n || !K0[n]) return null; const m = mem(f), s = st(f);
  if (s.pk !== e.mv) { s.pk = e.mv; const p = m.last, near1 = p && game.frame - m.fr <= 6; s.drawn = !!(near1 && p.o > 0.6); const K = K0[s.drawn ? n + '~' : n]; if (p) { if (!near1 || p.o == null) { p.o = 0; p.bl = HOME; p.bk = 1; p.g2 = 0; p.gs = 0; } p.bl = near(p.bl, K.pre.length ? K.pre[0][1].bl : HOME); if (K.pre.length && K.pre[0][1].BL != null) p.bl = near(p.bl, K.pre[0][1].bl); } }
  const k1 = s.drawn ? n + '~' : n; O.rest = O.low = K0[k1].last; return k1; };
const K0 = {}; for (const n in M) { K0[n] = build(n, M[n], false); K0[n + '~'] = build(n, M[n], true); }
kit.add(K0);
})();
