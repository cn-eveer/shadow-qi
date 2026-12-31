'use strict';
/* ALDRIC MOVES LIKE A TRAINED MAN-AT-ARMS (owner: 'professional knightship movements with long sword and using shield'). DRAWING ONLY, on js/looks/spec/motion.js; his steel crescents and the golden light stay as they are.
   The shield leads every entry and covers him while the sword is chambered behind it; it opens like a door for the cut and closes again.
   The guards he passes through: ROOF (vom Tag: hilt at the rear shoulder, blade up), PLOUGH (hilt at the hip, point at their face), TAIL (blade low behind him), LONGPOINT (arm and blade one line).
   v(hip height, lean, head, front foot, rear foot, sword hand, shield hand, blade angle, x): stage px; blade in degrees (0 forward, 90 up, 180 back); x.sh = shield tilt (+ = its point goes forward), x.sx = how open the shield is turned (1 = facing them). */
let AL_TH = () => null; // the angle of the blade as drawn this frame (radians), or null = the old way (forearm + wrist)
(() => { const { clamp, mix, ss, RAD } = LK, lin = SP.lin, DRAWN = new WeakMap(), now = f => { const d = f && DRAWN.get(f); return d && d.fr === game.frame ? d : null; };
AL_TH = f => { const d = now(f); return d ? d.th : null; };
const K0 = MO.make('paladin', { props: ['bc', 'bs', 'sh', 'sx'], out: 9, lead: { a2u: 1.6, a2l: 1.6, bc: 0, bs: 0, sh: 1.4, sx: 1.4 }, stance: (q, e, m) => stance(q, e, m) }), Z = K0.Z;
const v = (H, t, hd, f1, f2, h1, h2, bl, x) => { const arm = h1[0] === 'a', q = K0.V(H, t, hd, f1, f2, arm ? [20, H + 30] : h1, h2, { bc: Math.cos(bl * RAD), bs: Math.sin(bl * RAD), sh: 0, sx: 1, ...(x || {}) }); if (arm) { q.a1u = h1[1]; q.a1l = h1[2]; } return q; }; // (sword hand: a point, or ['a', upper arm, forearm] in degrees, 0 = hanging, 90 = forward, 180 = up)
const hit = k => Math.pow(k, 2.1), fall = k => k * k, settle = k => 1 - Math.pow(1 - k, 2.2);

/* ================= the blows ================= */
const M = {
/* the wall walks: he packs himself behind the shield, sword up behind him, and puts the shoulder through it */
'Rampart Charge': { T: 18, pre: [[6, v(60, 0, 2, [28], [-36], ['a', -28, 112], [34, 104], 62, { tw: -40 })], [13, v(51, 16, -8, [34], [-34], ['a', -34, 116], [30, 98], 68, { tw: -56, sh: -8 })]],
  X: [[18, v(47, 35, -22, [64], [-64], ['a', -36, 120], [77, 101], 70, { tw: 50, pt: 20, sh: 12 }), hit]], rn: v(54, 24, -14, [40], [-40], ['a', -34, 118], [46, 100], 70, { tw: 10, sh: 4 }),
  fin: [[0.1, v(45, 39, -25, [64], [-64], ['a', -36, 120], [79, 97], 70, { tw: 54, pt: 22, sh: 20 }), settle], [0.4, v(58, 14, -6, [48], [-56], ['a', -26, 114], [58, 102], 64, { tw: 30, sh: 6 })], [0.66, v(66, 5, 0, [36], [-46], ['a', -18, 112], [46, 104], 60, { tw: 10 })]] },
/* plough: the blade lies on the shield's rim and is aimed; the shield turns aside at the last moment and the point goes through the gap */
'Judgement Thrust': { T: 23, pre: [[7, v(62, -3, 4, [34], [-38], ['a', -50, 82], [46, 108], 14, { tw: -40 })], [17, v(54, -11, 9, [50], [-26], ['a', -76, 80], [38, 102], 3, { tw: -66, pt: -30 })], [20, v(54, -9, 8, [54, 5], [-32], ['a', -80, 80], [40, 98], 0, { tw: -60, pt: -26, sh: -10, sx: 0.7 })]],
  X: [[23, v(47, 30, -20, [63], [-64], [80, 94], [6, 84], 0, { tw: 64, pt: 30, sh: -22, sx: 0.6 }), hit]], rn: v(54, 10, -3, [40], [-40], ['a', -62, 84], [46, 104], 5, { tw: -50 }),
  fin: [[0.14, v(45, 33, -22, [64], [-65], [82, 90], [2, 82], 0, { tw: 68, pt: 32, sh: -24, sx: 0.55 }), settle], [0.4, v(47, 28, -18, [62], [-64], [78, 91], [16, 86], 2, { tw: 56, sh: -12, sx: 0.7 })], [0.66, v(62, 4, 2, [42], [-46], ['a', -40, 92], [50, 104], 24, { tw: -20 })]] },
/* tail guard: only the shield is seen; then the hips turn and the edge comes round at the ankles */
'Crouching Slash': { T: 21, pre: [[6, v(56, 8, -2, [30], [-36], ['a', -34, 30], [38, 96], -40, { tw: -44 })], [16, v(40, 18, -10, [38], [-40, 2], ['a', -52, -34], [40, 76], 214, { tw: -70, pt: -30 })], [18.6, v(38, 24, -14, [46], [-46, 2], ['a', -22, -6], [30, 82], 252, { tw: -30, sh: -8, sx: 0.8 }), fall]],
  X: [[21, v(38, 34, -22, [56], [-58, 3], [78, 55], [0, 78], -21, { tw: 60, pt: 30, sh: -18, sx: 0.7 }), hit]], rn: v(47, 26, -14, [40], [-40], ['a', -52, -32], [44, 82], 212, { tw: -50 }),
  fin: [[0.16, v(37, 32, -20, [57], [-58, 3], [72, 66], [-4, 74], 6, { tw: 66, pt: 34, sh: -20, sx: 0.65 }), settle], [0.42, v(42, 20, -10, [52], [-54, 2], ['a', 12, 92], [18, 78], 30, { tw: 30, sh: -6 })], [0.68, v(60, 8, -2, [38], [-46], ['a', -10, 108], [46, 96], 52)]] },
/* roof guard on the leap; he comes down with the whole harness behind the blade, onto the front knee */
'Crusader Leap': { T: 25, air: 1, pre: [[6, v(58, 10, -4, [26], [-32], ['a', 70, 130], [42, 104], 75, { tw: -30 })], [15, v(50, -6, 12, [34], [-30], ['a', 196, 232], [46, 106], 146, { tw: -50, pt: -20 })], [21, v(54, -9, 14, [40, 6], [-26], ['a', 202, 240], [46, 112], 154, { tw: -54 })]],
  fly: [[0, v(64, 2, 2, [30, 6], [-36, 6], ['a', 196, 232], [48, 112], 148, { tw: -40 })], [2.4, v(72, -9, 14, [36, 38], [-30, 16], ['a', 204, 244], [50, 122], 160, { tw: -56, sh: 10 })], [5.1, v(70, -7, 12, [44, 26], [-44, 14], ['a', 204, 242], [48, 112], 158, { tw: -50, sh: 4 })]],
  X: [[25, v(51, 30, -20, [60], [-62, 3], [73, 76], [4, 76], -38, { tw: 56, pt: 24, sh: -20, sx: 0.7 }), hit]],
  fin: [[0.12, v(42, 36, -24, [60], [-62, 3], [72, 64], [-4, 68], -33, { tw: 60, pt: 28, sh: -24, sx: 0.7 }), settle], [0.4, v(44, 30, -18, [58], [-60, 3], [68, 66], [14, 76], -28, { tw: 44, sh: -8 })], [0.68, v(60, 8, -2, [40], [-48], ['a', 6, 100], [48, 98], 42, { tw: 10 })]] },
/* shield held high like a hammer, both knees give, its point goes into the boards; he stays down behind it with the shoulder on the rim */
'Floor Breaker': { T: 19, pre: [[6, v(68, -4, 6, [24], [-28], ['a', -18, 112], [30, 128], 62, { sh: 6 })], [13, v(76, -13, 12, [26, 16], [-22], ['a', -24, 112], [20, 170], 64, { tw: 20, sh: 24 })], [15.4, v(76, -13, 12, [32, 20], [-22], ['a', -26, 112], [18, 171], 64, { tw: 20, sh: 28 })]],
  X: [[19, v(41, 34, -22, [48], [-54, 3], ['a', -36, 116], [71, 54], 62, { tw: -30, sh: 0 }), hit]],
  fin: [[0.12, v(36, 36, -22, [49], [-55, 3], ['a', -38, 116], [69, 47], 62, { tw: -34, sh: -5 }), settle], [0.46, v(38, 30, -16, [48], [-54, 3], ['a', -34, 114], [66, 50], 62, { tw: -26, sh: -3 })], [0.72, v(58, 10, -3, [38], [-46], ['a', -20, 112], [52, 88], 60)]] },
/* out of the tail guard, past his own shield, up into the high longpoint: he finishes tall */
'Rising Blade': { T: 17, soon: 1, pre: [[5, v(56, 12, -4, [28], [-36], ['a', -36, 30], [40, 94], -40, { tw: -40 })], [11.5, v(40, 25, -15, [36], [-38, 2], ['a', -54, -34], [44, 86], 214, { tw: -64, pt: -34 })], [14.2, v(43, 24, -15, [40], [-42], ['a', -14, -8], [30, 88], 262, { tw: -10, sx: 0.8, sh: -8 }), fall]],
  X: [[17, v(58, 13, -8, [44], [-50], [71, 110], [-2, 93], 35, { tw: 60, pt: 34, sh: -16, sx: 0.7 }), hit]],
  fin: [[0.2, v(74, -5, 8, [28], [-32, 4], [40, 164], [-10, 92], 72, { tw: 76, pt: 40, sh: -20, sx: 0.6 }), settle], [0.5, v(74, -4, 7, [28], [-32, 3], [34, 162], [6, 94], 82, { tw: 66, pt: 34, sh: -10, sx: 0.75 })], [0.72, v(65, 4, 1, [33], [-39], ['a', 4, 112], [38, 96], 62, { tw: 16 })]] },
/* he binds: the shield goes out to meet the blow, rim first, the sword waits upright beside him */
'Bulwark Parry': { T: 8, pre: [[3, v(66, -4, 4, [26], [-38], ['a', -14, 112], [28, 106], 60, { tw: -26, sh: -10 })]], X: [[8, v(52, 21, -13, [54], [-54], ['a', 66, 150], [68, 120], 90, { tw: 40, pt: 16, sh: 10 }), settle]],
  fin: [[0.35, v(53, 18, -11, [52], [-53], ['a', 64, 149], [66, 118], 89, { tw: 34, sh: 10 })], [0.7, v(64, 5, 0, [36], [-42], ['a', 24, 126], [48, 106], 70)]] },
/* the same door, but the sword sinks into the plough: the answer is a thrust */
'Riposte Parry': { T: 8, pre: [[3, v(62, 4, 0, [28], [-38], ['a', -44, 90], [34, 100], 28, { tw: -34 })]], X: [[8, v(50, -13, 9, [54], [-26], ['a', -60, 82], [34, 104], 6, { tw: -60, pt: -26, sh: -22, sx: 0.55 }), settle]],
  fin: [[0.35, v(51, -11, 8, [53], [-27], ['a', -59, 82], [36, 104], 7, { tw: -56, sh: -18, sx: 0.6 })], [0.7, v(64, 1, 2, [36], [-38], ['a', -34, 96], [44, 102], 32)]] },
/* the answers: a shove from both legs / the point along the line the shield has just opened */
'Shield Shove': { T: 5, at: -1, pre: [[2, v(55, 2, -2, [38], [-42], ['a', 60, 146], [34, 106], 88, { tw: -30, sh: -8 })]], X: [[5, v(48, 32, -20, [60], [-62], ['a', 40, 136], [78, 102], 80, { tw: 56, pt: 24, sh: 14 }), hit]],
  fin: [[0.16, v(47, 34, -21, [60], [-62], ['a', 38, 135], [80, 99], 79, { tw: 58, sh: 18 }), settle], [0.5, v(60, 10, -3, [42], [-50], ['a', 8, 120], [56, 104], 66, { tw: 20 })]] },
'Riposte': { T: 5, at: -1, pre: [[2, v(50, 2, 0, [46], [-42], ['a', -80, 72], [36, 104], 4, { tw: -58, sh: -20, sx: 0.6 })]], X: [[5, v(47, 30, -20, [62], [-64], [80, 94], [6, 84], 0, { tw: 64, pt: 30, sh: -22, sx: 0.6 }), hit]],
  fin: [[0.2, v(46, 32, -21, [63], [-65], [82, 91], [4, 82], 0, { tw: 66, pt: 32, sh: -22, sx: 0.6 }), settle], [0.55, v(60, 6, 0, [42], [-48], ['a', -24, 98], [48, 102], 34)]] },
/* shield and sword lifted together, feet square: a vow, not a blow */
'Aegis': { T: 9, pre: [[3, v(68, 2, 1, [18], [-18], ['a', -4, 126], [38, 90], 70)]], X: [[6.6, v(52, 9, -3, [17], [-13], ['a', 14, 142], [42, 42], 78, { tw: 6 }), fall]], fin: [[0.35, v(51, 10, -4, [17], [-13], ['a', 14, 142], [42, 41], 78, { tw: 6 })], [0.74, v(54, 8, -3, [18], [-15], ['a', 10, 138], [42, 46], 76, { tw: 4 })]] },
/* ---- plain blows ---- */
'Shield Jab': { T: 10, pre: [[3.6, v(66, -4, 3, [32], [-38], ['a', -20, 112], [31, 112], 60, { tw: 30, sh: -10 })], [6, v(63, -6, 4, [40, 4], [-34], ['a', -24, 112], [22, 116], 62, { tw: 40, sh: -12 })]], X: [[10, v(62, 13, -8, [44], [-48], ['a', -28, 116], [57, 131], 66, { tw: -44, pt: -16, sh: 8 }), hit, 'h2']],
  fin: [[0.2, v(61, 14, -8, [44], [-48], ['a', -28, 116], [60, 126], 66, { tw: -48, sh: 12 }), settle], [0.55, v(66, 5, 0, [38], [-42], ['a', -20, 112], [48, 110], 62, { tw: -14 })]] },
'Heavy Cleave': { T: 12, gb: 1, pre: [[3.6, v(68, -5, 5, [28], [-38], ['a', 92, 144], [44, 106], 86, { tw: -40 })], [8.6, v(66, -13, 10, [42, 8], [-30], ['a', 188, 228], [46, 108], 142, { tw: -60, pt: -26 })]], X: [[12, v(58, 18, -10, [50], [-56], [48, 109], [16, 88], 11, { tw: 56, pt: 26, sh: -14, sx: 0.8 }), hit, 'h1']],
  fin: [[0.2, v(48, 28, -17, [52], [-58, 2], [58, 72], [2, 80], -24, { tw: 66, pt: 30, sh: -18, sx: 0.7 }), settle], [0.42, v(50, 24, -13, [51], [-57], [54, 76], [18, 84], -6, { tw: 48, sh: -8 })], [0.7, v(63, 7, -1, [40], [-46], ['a', 6, 98], [46, 100], 34)]] },
'Low Cut': { T: 10, gb: 1, pre: [[3.4, v(60, 4, 0, [30], [-36], ['a', 14, 130], [42, 100], 76, { tw: -36 })], [6, v(50, 6, 0, [38], [-38], ['a', 52, 162], [44, 86], 98, { tw: -48, pt: -20 })]], X: [[10, v(37, 30, -18, [48], [-50, 3], [54, 81], [22, 62], -26, { tw: 50, pt: 24, sh: -10, sx: 0.8 }), hit, 'h1']],
  fin: [[0.22, v(36, 33, -20, [49], [-51, 3], [44, 66], [30, 66], 0, { tw: 54, sh: -4 }), settle], [0.6, v(54, 12, -4, [40], [-44], ['a', 4, 100], [46, 92], 38)]] },
'Heavy Thrust': { T: 12, gb: 1, pre: [[4, v(64, 0, 2, [34], [-40], ['a', -54, 82], [46, 106], 10, { tw: -40 })], [8, v(58, -9, 7, [46, 6], [-30], ['a', -82, 78], [40, 102], 0, { tw: -62, pt: -26 })]], X: [[12, v(56, 18, -11, [54], [-62], [51, 98], [24, 92], -1, { tw: 58, pt: 28, sh: -16, sx: 0.65 }), hit, 'h1']],
  fin: [[0.2, v(53, 24, -14, [56], [-64, 2], [72, 98], [14, 88], 0, { tw: 64, pt: 30, sh: -18, sx: 0.6 }), settle], [0.64, v(60, 8, -1, [43], [-49], ['a', -30, 96], [46, 102], 20, { tw: 0 })]] },
'Crouch Shield Jab': { T: 10, cr: 1, pre: [[4, v(44, 12, -4, [32], [-36, 3], ['a', -22, 110], [32, 70], 58, { tw: 30, sh: 10 })]], X: [[10, v(34, 43, -29, [43], [-48, 3], ['a', -34, 114], [60, 24], 62, { tw: -46, sh: 42 }), hit, 'h2']],
  fin: [[0.22, v(35, 39, -25, [43], [-48, 3], ['a', -34, 114], [62, 27], 62, { tw: -44, sh: 46 }), settle], [0.6, v(42, 18, -8, [36], [-38, 3], ['a', -24, 110], [46, 60], 58, { sh: 10 })]] },
'Crouch Sword Poke': { T: 9, cr: 1, gb: 1, pre: [[4, v(44, 6, 0, [36], [-36, 3], ['a', -76, 78], [40, 66], 2, { tw: -50 })]], X: [[9, v(36, 34, -22, [46], [-50, 3], [70, 57], [20, 66], -17, { tw: 60, sh: -10, sx: 0.75 }), hit, 'h1']],
  fin: [[0.24, v(36, 35, -22, [46], [-50, 3], [70, 50], [18, 64], -10, { tw: 62, sh: -10, sx: 0.75 }), settle], [0.64, v(41, 19, -9, [38], [-40, 3], ['a', -36, 88], [42, 65], 20)]] },
'Shield Trip': { T: 12, cr: 1, pre: [[4, v(46, 8, 0, [30], [-36, 3], ['a', -24, 110], [14, 70], 58, { tw: 40, sh: 10 })], [8, v(41, 14, -5, [34], [-38, 3], ['a', -28, 112], [2, 52], 60, { tw: 56, sh: 40 })]], X: [[12, v(35, 47, -32, [50], [-54, 3], ['a', -40, 116], [66, 13], 62, { tw: -50, pt: -20, sh: 72 }), hit]],
  fin: [[0.24, v(37, 32, -20, [50], [-54, 3], ['a', -32, 114], [70, 36], 62, { tw: -54, sh: 84 }), settle], [0.6, v(42, 18, -8, [38], [-40, 3], ['a', -24, 110], [48, 60], 58, { sh: 16 })]] },
/* ---- strings: the sword opens where the shield has just closed ---- */
'Shield Bash': { T: 10, pre: [[4, v(62, 0, 2, [38], [-42], ['a', -26, 112], [26, 100], 62, { tw: 36, sh: 14 })], [6.4, v(56, 6, -2, [44, 4], [-40], ['a', -30, 114], [22, 92], 64, { tw: 46, sh: 22 })]], X: [[10, v(51, 24, -14, [54], [-60], ['a', -36, 118], [61, 99], 70, { tw: -46, pt: -20, sh: -14 }), hit, 'h2']],
  fin: [[0.2, v(50, 26, -15, [54], [-60], ['a', -36, 118], [66, 100], 70, { tw: -50, sh: -20 }), settle], [0.6, v(58, 12, -5, [44], [-50], ['a', -24, 112], [50, 98], 62, { tw: -34 })]] },
'Rising Slash': { T: 10, pre: [[3, v(50, 16, -8, [40], [-46], ['a', -48, -24], [42, 92], 228, { tw: -54 })], [7, v(50, 16, -8, [44], [-48], ['a', -18, -8], [32, 94], 262, { tw: -14, sx: 0.8 }), fall]], X: [[10, v(66, 6, -2, [40], [-46], [56, 132], [6, 98], 52, { tw: 60, pt: 28, sh: -14, sx: 0.7 }), hit]],
  fin: [[0.24, v(74, -5, 7, [32], [-38, 3], [26, 160], [2, 98], 92, { tw: 66, sh: -14, sx: 0.7 }), settle], [0.6, v(70, -6, 7, [34], [-38], ['a', 40, 130], [34, 102], 80, { tw: 0 })]] },
'Overhead Cleave': { T: 10, gb: 1, pre: [[4, v(70, -11, 9, [36, 8], [-34], ['a', 80, 140], [44, 110], 84, { tw: -54, pt: -20 })], [6, v(70, -13, 10, [44, 10], [-32], ['a', 200, 238], [42, 110], 150, { tw: -58 })]], X: [[10, v(56, 22, -13, [52], [-58], [45, 97], [12, 86], 3, { tw: 58, pt: 26, sh: -14, sx: 0.75 }), hit, 'h1']],
  fin: [[0.18, v(43, 36, -23, [54], [-60, 3], [60, 54], [0, 72], -30, { tw: 64, sh: -20, sx: 0.7 }), settle], [0.5, v(46, 28, -16, [53], [-59, 2], [54, 68], [22, 80], -6, { tw: 44 })], [0.72, v(62, 8, -1, [40], [-46], ['a', 6, 98], [46, 100], 34)]] },
'Bulwark Breaker': { T: 17, gb: 1, pre: [[6, v(64, -4, 5, [34], [-40], ['a', 74, 132], [24, 108], 78, { tw: -44, sh: -8 })], [12.5, v(60, -14, 11, [48, 12], [-28], ['a', 200, 238], [14, 112], 150, { tw: -60, pt: -26, sh: -12 })]], X: [[17, v(54, 26, -15, [58], [-62], [58, 132], [60, 112], -14, { tw: 20, pt: 20, sh: 8 }), hit, 'h1 h2']],
  fin: [[0.16, v(46, 34, -21, [60], [-64, 2], [66, 74], [48, 88], -24, { tw: 40, sh: 14 }), settle], [0.5, v(48, 28, -16, [58], [-62, 2], [56, 74], [44, 88], -18, { tw: 26 })], [0.74, v(64, 6, 0, [40], [-46], ['a', 6, 98], [46, 102], 34)]] },
"Heaven's Rise": { T: 16, soon: 1, pre: [[5, v(56, 12, -4, [34], [-40], ['a', -24, 112], [30, 84], 60, { tw: 30 })], [11, v(42, 26, -15, [38], [-42, 2], ['a', -34, 116], [24, 58], 66, { tw: 50, sh: 24 })]], X: [[16, v(76, -3, 6, [28], [-34, 4], ['a', -18, 114], [27, 163], 62, { tw: -50, sh: 20 }), hit, 'h2']],
  fin: [[0.2, v(80, -7, 9, [24], [-28, 4], ['a', -16, 114], [26, 174], 62, { tw: -56, sh: 28 }), settle], [0.5, v(78, -5, 8, [26], [-30, 3], ['a', -18, 114], [30, 168], 62, { tw: -48, sh: 22 })], [0.74, v(70, 2, 2, [32], [-38], ['a', -14, 112], [44, 118], 60)]] },
'Low Cut 2': { T: 10, gb: 1, pre: [[3.4, v(46, 10, -4, [42], [-46], ['a', 24, 128], [40, 74], 74, { tw: 10 })], [6, v(48, 4, 0, [44], [-44], ['a', 52, 162], [42, 78], 98, { tw: -20 })]], X: [[10, v(41, 32, -20, [50], [-52, 3], [60, 94], [16, 66], -36, { tw: 50, pt: 20, sh: -12, sx: 0.75 }), hit, 'h1']],
  fin: [[0.22, v(39, 34, -21, [50], [-52, 3], [50, 66], [24, 66], -2, { tw: 56, sh: -8, sx: 0.8 }), settle], [0.6, v(54, 12, -4, [40], [-46], ['a', 4, 100], [46, 92], 38)]] },
'Shield Sweep': { T: 16, pre: [[5, v(52, 8, -2, [38], [-42], ['a', -24, 112], [10, 80], 60, { tw: 44, sh: 16 })], [11, v(42, 12, -4, [42], [-42, 2], ['a', -28, 112], [-4, 54], 60, { tw: 66, pt: 26, sh: 48 })]], X: [[16, v(37, 34, -21, [56], [-60, 3], ['a', -38, 116], [66, 46], 64, { tw: -56, pt: -24, sh: 76 }), hit, 'h2']],
  fin: [[0.2, v(37, 32, -20, [56], [-60, 3], ['a', -36, 116], [68, 52], 64, { tw: -60, sh: 88 }), settle], [0.5, v(41, 22, -11, [52], [-56, 2], ['a', -30, 114], [58, 62], 62, { tw: -40, sh: 40 })], [0.74, v(60, 8, -1, [38], [-44], ['a', -18, 112], [46, 94], 60)]] },
'Tripping Shield': { T: 16, pre: [[5, v(52, 10, -3, [38], [-42], ['a', -24, 112], [16, 84], 60, { tw: 40, sh: 10 })], [11, v(43, 14, -5, [40], [-42, 2], ['a', -28, 112], [0, 58], 60, { tw: 60, sh: 34 })]], X: [[16, v(38, 33, -20, [54], [-58, 3], ['a', -38, 116], [80, 50], 64, { tw: -52, sh: 50 }), hit, 'h2']],
  fin: [[0.22, v(40, 20, -9, [50], [-54, 3], ['a', -32, 114], [44, 44], 62, { tw: -30, sh: 58 }), settle], [0.6, v(56, 10, -3, [40], [-46], ['a', -20, 112], [46, 90], 60, { sh: 10 })]] } };

/* ================= the stance ================= */
/* standing and walking: sword hand in front of the ribs, elbow in, blade forward and up. Guarding: the shield closes, the hilt goes to the hip and the point looks at their face over the rim. Low: the same, knees bent. */
const UP = ['t', 'c', 'hd', 'tw', 'pt', 'a1u', 'a1l', 'a2u', 'a2l', 'bc', 'bs', 'sh', 'sx'], LEG = ['l1u', 'l1l', 'l2u', 'l2l'];
const GUARD = v(63, 5, 0, [38], [-42], ['a', -36, 92], [50, 112], 38, { tw: -16, sh: 4 }), LOWG = v(43, 15, -5, [35], [-38, 3], ['a', -22, 106], [50, 66], 54, { tw: -14, sh: 4 });
const pickUp = (q, P, legs) => { for (const n of UP) q[n] = P[n] || 0; if (legs) for (const n of LEG) q[n] = P[n]; return q; };
const stance = (q0, e, m) => { const f = e.f, st = f.state; if (game.phase !== 'fight' || e.y > 0 || !(st === 'stand' || st === 'walk' || st === 'guard' || st === 'blockstun' || st === 'crouch' || st === 'dash')) { m.kq = null; return q0; }
  if (m.kfr === game.frame && m.kq) return { ...m.kq };
  let q = { ...q0 }; const b = Math.sin(e.fr * 0.055), walk = st === 'walk' || (st === 'stand' && Math.abs(e.vx) > 0.25) ? 1 : 0; m.wk = clamp((m.wk || 0) + (walk ? 0.25 : -0.2), 0, 1);
  if (st === 'guard') pickUp(q, GUARD, 1);
  else if (st === 'blockstun') { const k = 1 - ss(lin(f.st || 0, 1, 11)), low = q0.t > 24 || (f.gLow || f.crouchGuard); if (low) { pickUp(q, LOWG); } else pickUp(q, v(63 - 6 * k, 5 - 9 * k, 0, [38], [-42 - 8 * k], ['a', -36 - 12 * k, 92 + 8 * k], [50 - 11 * k, 112 - 2 * k], 38 + 10 * k, { tw: -16 - 18 * k, sh: 4 - 12 * k }), 1); }
  else if (st === 'crouch') pickUp(q, LOWG);
  else { const w = ss(m.wk), s = Math.sin((q0.l1u || 0) * 0.055), P = v(73 + b * 0.9, 1 + 0.7 * b + 3 * w * (e.vx > 0 ? 1 : -0.4), 1, [29], [-35], ['a', -15 - 1.2 * b + 3 * w * s, 111 + 1.2 * b + 2 * w * s], [50 + 1.5 * w, 100 + 1.4 * b + w * 3], 60 + 1.2 * b + 2 * w * s, { tw: -12 + 6 * w * s, sh: -1 - b });
    pickUp(q, P); if (w < 1 && st !== 'dash') { const L = K0.blendW(P, { ...q0, hu: hipFor(q0) }, w); for (const n of LEG) q[n] = L[n]; } if (st === 'dash') { q.t = Math.max(q.t, Math.min(20, q0.t)); } }
  /* he moves from guard to guard, he does not appear in it */
  const from = m.last && game.frame - (m.kl || -9) <= 2 ? m.last : null;
  if (from && from.bc != null) { const r = K0.blendW(from, { ...q, hu: hipFor(q) }, st === 'blockstun' ? 0.6 : 0.36); for (const n of ['bc', 'bs', 'sh', 'sx']) r[n] = mix(from[n], q[n], 0.36); if (walk && m.wk >= 1 || st === 'crouch' || st === 'dash') for (const n of LEG) r[n] = q[n]; q = r; }
  q.hu = hipFor(q); m.kfr = game.frame; m.kq = { ...q }; return q; };

/* a dash that holds the clock: he runs behind the shield (knees, the foot on the floor stays there), and the blow comes out over the last strides, so that it is there when he is */
const PR = ['bc', 'bs', 'sh', 'sx'], blendP = (a, b, k) => { const r = K0.blendW(a, b, k); for (const n of PR) r[n] = mix(a[n], b[n], k); return r; };
const stride = (q, d, k, o, w) => { const R = 76, st = u => { u = ((u % 2) + 2) % 2; return u < 1 ? [40 - R * u, 4] : [-36 + R * ss(u - 1), 4 + 24 * Math.sin(Math.PI * (u - 1))]; }, a = st(d / R), b = st(d / R + 1); const y = n => Math.max(4, n); K0.place(q, 'f1', a[0] + o[0] * w, y(a[1] + o[1] * w), k); K0.place(q, 'f2', b[0] + o[2] * w, y(b[1] + o[3] * w), k); }; // (o: how far his feet stood from the first stride)
/* the leap: up with the knees, the sword hangs over his back at the top, and the cut falls with his weight in the last frames before the floor */
function leaping(q, e, K, m) { const N = Math.max(8, e.mv.kLeapN || 12), n = Math.min(N, game.frame - m.up + 1), F = K.fly, a = F[0][1], b = F[1][1], c = F[2][1], h = Math.max(3, N * 0.32); let r = n <= h ? blendP(m.hq, blendP(a, b, clamp(n / h, 0, 1)), ss(clamp(n / 3, 0, 1))) : blendP(b, c, ss(clamp((n - h) / Math.max(1, N - h - 4), 0, 1)));
  const k = clamp((n - (N - 4.5)) / 4.5, 0, 1); if (k > 0) r = blendP(r, K.X[0][1], Math.pow(k, 1.7)); if (e.y > 10) r.hu = Math.max(r.hu, hipFor(r) - e.y / Z); return r; }
function running(q, e, K, m, T) { const mv = e.mv, D = mv.kDashD || 0, gone = (e.X - (mv.kDashX0 == null ? e.X : mv.kDashX0)) * e.d, left = D - gone;
  if (D < 15 || e.hit > 0 || m.hitT != null || e.t >= e.end) return q;
  if ((e.t <= T - 6 && gone <= 1) || !m.hq) { m.gx = null; m.hq = { ...q }; m.rk = 0; m.rf = game.frame; return q; }
  if (left <= 1 && e.t > T) return q;
  if (m.rf !== game.frame) { m.rf = game.frame; m.rk = clamp((m.rk || 0) + (gone > 1 ? 0.25 : 0), 0, 1); }
  const near = clamp(1 - left / 44, 0, 1), k = ss(m.rk); let r = blendP(m.hq, K.rn, k); if (near > 0) r = blendP(r, K.X[0][1], hit(near)); const g = (gone > 1 ? 1 : 0) * (1 - ss(clamp(near * 1.3 - 0.3, 0, 1))); if (g > 0) { const J = solve(m.hq), u = m.hq.hu; if (m.gx == null) m.gx = gone - 8; stride(r, gone - m.gx, g, [J.f1[0] * Z - 40, (J.f1[1] + u) * Z - 4, J.f2[0] * Z + 36, (J.f2[1] + u) * Z - 4], 1 - ss(m.rk * 0.999)); }
  const H = mix(mix(m.hq.hu, hipFor(K.rn), k), K.X[0][1].hu, near), h0 = hipFor(r); if (h0 > H + 1) { r.hu = h0; const J = solve(r), a = [J.f1, J.f2].map(q => [q[0] * Z, Math.max(4, (q[1] + H) * Z)]); r.hu = H; K0.place(r, 'f1', a[0][0], a[0][1], 1); K0.place(r, 'f2', a[1][0], a[1][1], 1); } return r; } // (the hips stay level while the legs change over)

/* ================= the last word: blade and shield ================= */
/* the blade (or the shield's edge) stays on the hit area until the blow is over; only then the follow-through begins */
for (const [n, j] of [['Shield Trip', 'h2'], ['Tripping Shield', 'h2']]) { const x = M[n].X[M[n].X.length - 1]; x[3] = j; }
for (const n in M) { const k = M[n]; k.whole = 1; k.soon = 0; if (k.T < 18 && k.fin[0][0] < 0.36 && k.at == null) { k.fin[0][0] = /Thrust|Poke/.test(n) ? 0.24 : 0.36; k.fin[0][2] = ss; if (k.fin[1] && k.fin[1][0] < 0.58) k.fin[1][0] = 0.58; } // (short recoveries: the arm needs its frames for the way through)
  k.mod = (q, e, p, K, m) => { const T = Math.max(3, m.S + (K.at == null ? 1 : K.at));
  if (K.rn) q = running(q, e, K, m, T);
  if (K.air && m.hq && e.t <= T && !(e.hit > 0) && m.hitT == null && m.up != null) return leaping(q, e, K, m);
  if (K.air) { const g = e.mv.kLeapN; if (e.t < T && (g != null ? g > 0 : e.dist > 188)) { if (e.t <= T - 4 || !m.hq) m.hq = { ...q }; else return { ...m.hq }; } } // (about to jump: he does not start the cut on the floor)
  const lk = K.X[K.X.length - 1][3]; if (lk && e.t === e.end && e.t > T) { const J = lkJ(e.f, p, hipFor(p)); for (const n of lk.split(' ')) K0.place(q, n, J[n][0], J[n][1], 1); } // (the last live frame too)
  if (K.gb && e.t >= T && e.t <= e.end) { const J = solve(p), th = Math.atan2(J.h1[1] - J.e1[1], J.h1[0] - J.e1[0]) + (e.mv.wrist != null ? e.mv.wrist : 0.25); q.bc = Math.cos(th); q.bs = Math.sin(th); } return q; }; }
/* a wrist bends about 40 degrees either way, no more: outside the blow itself the blade follows the forearm */
const WR = (e, r, J) => { const out = e.mv && M[e.label] ? Math.max(e.S - 2 - e.t, e.t - e.end - 1, 0) : 9; if (!out) return; const fa = Math.atan2(J.h1[1] - J.e1[1], J.h1[0] - J.e1[0]), th = Math.atan2(r.bs, r.bc), d = Math.atan2(Math.sin(th - fa), Math.cos(th - fa)), m = (40 + 18 * Math.max(0, 6 - out)) * RAD; if (Math.abs(d) <= m) return; const n = fa + clamp(d, -m, m), l = Math.max(0.6, Math.hypot(r.bc, r.bs)); r.bc = Math.cos(n) * l; r.bs = Math.sin(n) * l; };
const L = K0.add(M);
{ const b = L.pose, nat = (q, e) => { if (q.bc != null && (q.bc || q.bs)) { if (q.sx == null) { q.sx = 1; q.sh = q.sh || 0; } return q; } const J = solve(q), w = e.mv && e.mv.wrist != null ? e.mv.wrist : 0.6, th = Math.atan2(J.h1[1] - J.e1[1], J.h1[0] - J.e1[0]) + w; q.bc = Math.cos(th); q.bs = Math.sin(th); q.sh = 0; q.sx = 1; return q; };
  L.pose = function (e, p) { const f = e.f, m = K0.mem(f), n0 = m.n0; const r = b.call(this, e, nat({ ...p }, e)) || p, mine = (e.mv && !e.sup && !e.mv.lv1 && M[e.label]) || (m.kfr === game.frame && m.kq && e.state !== 'attack'); m.kl = game.frame;
    if (m.n0 != null && m.off && m.off.bc != null && !(e.mv && M[e.label])) { const k = ss((game.frame - m.n0 + 1) / 9), t = m.kq || r; for (const n of ['bc', 'bs', 'sh', 'sx']) r[n] = mix(m.off[n], t[n] == null ? r[n] : t[n], k); m.bl = 1; } else m.bl = 0;
    if (!mine && !m.bl) { if (r.bc == null) nat(r, e); DRAWN.delete(f); m.last = r; return r; }
    r.hu = r.hu == null ? hipFor(r) : r.hu; const J = solve(r), y = J.h1[1] + r.hu + e.y / Z; WR(e, r, J); const len = Math.hypot(r.bc, r.bs) || 1, th = Math.atan2(r.bs, r.bc); let cut = 116 * (1 - Math.max(0.5, Math.pow(Math.min(1, len), 0.55)));
    if (r.bs < -0.05 && !(e.live && e.mv)) { const room = (y - 3) / (-r.bs / len); if (room < 116) cut = Math.max(cut, Math.min(92, 116 - room)); } // (swung past him it is seen shorter; it never goes through the boards)
    DRAWN.set(f, { fr: game.frame, th, cut, ext: !!e.mv && e.t > e.S - 3 && e.t < e.end + 2, sh: r.sh || 0, sx: r.sx || 1 }); m.last = r; return r; }; }
const short = (J, d, fn) => { ctx.save(); ctx.translate(J.h1[0], J.h1[1]); ctx.rotate(d.th); ctx.scale(1 - d.cut / 116, 1); ctx.rotate(-d.th); ctx.translate(-J.h1[0], -J.h1[1]); try { fn(); } finally { ctx.restore(); } };
{ const b = drawGreatsword; drawGreatsword = function (J, C, o) { const d = now(LKF_NOW); return !d || LKF_NOW.key !== 'paladin' || (o && (o.lk || o.staffSpin != null || o.bladeHalo)) ? b.apply(this, arguments) : d.cut > 2 ? short(J, d, () => b.call(this, J, C, { ...(o || {}), staffSpin: d.th })) : b.call(this, J, C, { ...(o || {}), staffSpin: d.th, staffExt: d.ext && o && o.staffExt || 0 }); }; }
/* the glint of a stance that has come up sits on his shield, not on the sword hand (js/counter-hit.js draws it at hand 1 of the pose it has kept) */
{ const b = drawBody; drawBody = function (key) { const r = b.apply(this, arguments); if (key === 'paladin' && typeof CTR_J !== 'undefined' && CTR_J && CTR_F && CTR_F.key === key && !CTR_J.al) { const q = { ...CTR_J.p, hu: CTR_J.hu }, J = solve(q); K0.place(q, 'h1', (J.h2[0] + 8) * Z, (J.h2[1] - 4 + q.hu) * Z, 1); CTR_J = { al: 1, hu: CTR_J.hu, p: q }; } return r; }; }
{ const b = drawKiteShield; drawKiteShield = function (J, C, o) { const d = now(LKF_NOW); if (!d || LKF_NOW.key !== 'paladin' || (o && (o.lk || o.shieldSpin)) || (!d.sh && d.sx === 1)) return b.apply(this, arguments); const x = J.h2[0] + 6, y = J.h2[1] - 6; ctx.save(); ctx.translate(x, y); ctx.rotate(d.sh * RAD); ctx.scale(d.sx, 1); ctx.translate(-x, -y); try { return b.apply(this, arguments); } finally { ctx.restore(); } }; }
})();
