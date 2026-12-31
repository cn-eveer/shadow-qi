'use strict';
/* TANAKA POSSESSED MOVES LIKE SOMEBODY ELSE (owner: 'demon style professional', 'angel is saint-like professional'). DRAWING ONLY; his own form stays js/looks/spec/salary.js.
   DEVIL: stands dead still, spine like a hook, long arms hanging, only the tail alive; every blow is one whip of the whole spine out of that stillness; afterwards he enjoys it.
   ANGEL: weight in the breastbone, long neck, soft wrists, toes hardly touching; arms open like a gate and come down; exact, never angry; a hand over the heart afterwards.
   The thread through all three bodies: the glasses are put straight (office tic / one slow claw / two kind fingers).
   Poses are targets in stage px: D/A(hip height, pelvis lean, chest bend, head, foot1, foot2, hand1, hand2, props). props: fa face tilt, w1 w2 wrists, tx ty tail tip, wg wing. */
(() => { if (typeof SP === 'undefined' || typeof MO === 'undefined' || !LOOK.salary) return;
const { clamp, mix, eo, ei, ss, RAD } = LK;
const ik = (dx, dy, a, b, s) => { const d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1, a + b - 0.15), g = Math.atan2(dx, -dy), A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)), B = Math.acos(clamp((b * b + d * d - a * a) / (2 * b * d), -1, 1)); return [(g - s * A) / RAD, (g + s * B) / RAD]; };
const pose = def => (h, t, c, hd, f1, f2, h1, h2, x) => { const o = { ...def, ...(x || {}) }, s = SEG, T = t + c, sx = Math.sin(t * RAD) * s.LT + Math.sin(T * RAD) * (s.T - s.LT), sy = h + Math.cos(t * RAD) * s.LT + Math.cos(T * RAD) * (s.T - s.LT), sw = Math.sin(o.tw * RAD) * s.SW, hw = Math.sin(o.pt * RAD) * s.HW;
  const A = ik(h1[0] - sx - sw, h1[1] - sy, s.UA, s.LA, 1), B = ik(h2[0] - sx + sw, h2[1] - sy, s.UA, s.LA, 1), L = ik(f1[0] - hw, f1[1] + 4 - h, s.TH, s.SH, -1), M = ik(f2[0] + hw, f2[1] + 4 - h, s.TH, s.SH, -1);
  return { t, c, hd, a1u: A[0], a1l: A[1], a2u: B[0], a2l: B[1], l1u: L[0], l1l: L[1], l2u: M[0], l2l: M[1], hu: h, ...o }; };
const PROPS = ['fa', 'w1', 'w2', 'tx', 'ty', 'wg'], D = pose({ tw: 6, pt: -6, fa: 4, w1: 0, w2: 0, tx: -58, ty: 40, wg: 0 }), A = pose({ tw: 6, pt: -4, fa: 0, w1: 30, w2: 30, tx: 0, ty: 0, wg: 0.15 });
const hit = k => Math.pow(k, 1.9), slow = k => ss(k), snap = k => 1 - Math.pow(1 - k, 3), hang = k => Math.pow(k, 1.4);

/* ================= the devil ================= */
const DS = D(73, -10, 52, 20, [20, 0], [-22, 0], [30, 68], [4, 66]); // the stance: a coat on a hook
const D_GL = D(74, -12, 48, 12, [18, 0], [-22, 0], [47, 121], [2, 66], { fa: -4, w1: 40, tx: -48, ty: 78 }); // one claw under the frame
const D_BOW = D(70, 16, 58, 12, [24, 0], [-26, 0], [46, 52], [-46, 92], { fa: 20, w1: 50, w2: -30, tx: -54, ty: 104, wg: 0.6 }); // the slow bow of contempt
const D_LICK = D(72, -16, 50, 6, [22, 0], [-24, 0], [2, 68], [42, 116], { fa: -12, w2: 60, tx: -46, ty: 92 });
const DM = {
/* both claws close like a jaw; then he tastes it */
'Beast Lunge': { T: 13, lag: { a2u: 0.2 }, pre: [[3, D(64, -4, 56, 26, [22, 0], [-26, 0], [10, 52], [-8, 58], { ty: 20, tx: -50 })], [8, D(55, -26, 58, 30, [28, 0], [-24, 0], [-22, 74], [-26, 66], { tw: -24, ty: 14, tx: -44, wg: 0.8, fa: 0 })]],
  X: [[13, D(57, 22, 26, 14, [42, 0], [-52, 4], [46, 88], [56, 127], { tw: 14, tx: -70, ty: 84, wg: 1, fa: 14, w1: 50, w2: -60 }), hit, 'h1 h2'], [16, D(54, 26, 28, 16, [42, 0], [-52, 4], [46, 88], [56, 127], { tw: 16, tx: -78, ty: 62, wg: 0.7, fa: 16, w1: 70, w2: -80 }), snap, 'h1 h2']], run: D(56, 26, 34, 10, [30, 0], [-30, 0], [-24, 62], [-34, 80], { tx: -74, ty: 60, wg: 1 }),
  fin: [[0.14, D(56, 24, 40, 22, [42, 0], [-46, 0], [34, 60], [50, 96], { tw: 10, ty: 30, fa: 14 }), snap], [0.42, D_LICK, slow], [0.72, { ...D_LICK, t: -18, fa: -18 }]] },
/* a gargoyle, a leap, both claws from above; he unrolls from the ground up, the head last */
'Savage Maul': { T: 15, lag: { a2u: 0.2 }, own: 1, air: 1, pre: [[5, D(50, 14, 60, 10, [26, 0], [-24, 0], [22, 30], [2, 34], { ty: 78, tx: -46, wg: -0.2 })], [11, D(44, 6, 62, 8, [28, 0], [-26, 0], [-14, 32], [-26, 44], { ty: 96, tx: -34, wg: 0.5 })], [14.4, D(62, 24, 26, -6, [24, 0], [-34, 8], [8, 58], [-20, 66], { ty: 20, tx: -50, wg: 1 })]],
  fly: [[0, D(76, 4, 12, -10, [6, 4], [-26, 6], [34, 160], [8, 162], { ty: 10, tx: -40, wg: 1, w1: -40, w2: -40 })], [2.4, D(66, -12, 10, 0, [26, 34], [-26, 16], [18, 168], [-14, 160], { ty: 30, tx: -60, wg: 1, w1: -60, w2: -60 })]],
  X: [[15, D(46, 32, 40, 8, [40, 0], [-54, 6], [72, 90], [81, 85], { tw: 4, tx: -66, ty: 98, wg: 1, fa: 22, w1: 40, w2: 30 }), hit, 'h1 h2'], [19, D(43, 34, 44, 6, [40, 0], [-54, 6], [72, 90], [81, 85], { tw: 4, tx: -72, ty: 74, wg: 0.6, fa: 26, w1: 60, w2: 50 }), snap, 'h1 h2']],
  fin: [[0.12, D(41, 30, 66, 8, [40, 0], [-50, 2], [58, 30], [40, 26], { fa: 32, ty: 40 }), snap], [0.34, D(48, 18, 74, 10, [36, 0], [-42, 0], [34, 28], [18, 30], { fa: 34, ty: 60 })], [0.62, D(68, -6, 74, 6, [28, 0], [-30, 0], [26, 56], [6, 56], { fa: 30, ty: 74 })], [0.8, D(72, -14, 58, -8, [23, 0], [-25, 0], [30, 66], [2, 66], { fa: -10, ty: 60 })]] },
/* flat under everything, the tail goes in before the hands; he stays down there and tilts his head at them */
'Tail Lash': { T: 13, pre: [[4, D(52, 4, 62, 24, [28, 0], [-26, 0], [30, 36], [-4, 44], { tx: -60, ty: 80 })], [9, D(44, -16, 66, 24, [32, 0], [-26, 0], [2, 40], [-20, 56], { tw: -26, tx: -84, ty: 98, wg: 0.4 })]],
  X: [[13, D(34, 48, 24, 0, [36, 0], [-58, 4], [83, 27], [-22, 52], { tw: 34, tx: 118, ty: 13, wg: 0.9, fa: 16, w1: 0, w2: -60 }), hit, 'h1'], [17, D(33, 50, 24, 0, [36, 0], [-58, 4], [83, 27], [-30, 60], { tw: 38, tx: 104, ty: 26, wg: 0.7, fa: 14, w1: 20, w2: -60 }), snap, 'h1']], run: D(40, 40, 34, 4, [30, 0], [-30, 0], [46, 26], [-20, 44], { tx: -80, ty: 50, wg: 0.6 }),
  fin: [[0.16, D(35, 40, 40, 6, [36, 0], [-50, 2], [64, 14], [-14, 40], { tx: 30, ty: 40, fa: 6 }), snap], [0.4, D(38, 14, 58, -6, [32, 0], [-36, 0], [44, 12], [2, 34], { tx: -64, ty: 84, fa: -18 })], [0.68, D(42, 8, 60, -8, [30, 0], [-32, 0], [40, 16], [2, 38], { tx: -50, ty: 96, fa: -26 })]] },
/* he scoops the fire out of the floor and holds it up like a glass */
'Hellfire Geyser': { T: 22, pre: [[7, D(52, 22, 56, 14, [30, 0], [-26, 0], [48, 14], [-14, 60], { ty: 96, tx: -42, fa: 24, w1: 40 })], [16, D(46, 26, 60, 10, [32, 0], [-28, 0], [34, 8], [-22, 66], { ty: 108, tx: -30, fa: 26, w1: 70, wg: -0.2 })], [19, D(48, 22, 52, 10, [32, 0], [-28, 0], [50, 26], [-24, 72], { ty: 100, tx: -40, fa: 20, w1: 40 })]],
  X: [[22, D(74, -18, 6, 8, [22, 0], [-26, 3], [22, 162], [-44, 92], { tw: 20, ty: 14, tx: -70, wg: 1, fa: -16, w1: 60, w2: -40 }), hit], [26, D(75, -22, 6, 6, [22, 0], [-26, 3], [14, 166], [-48, 98], { tw: 20, ty: 26, tx: -76, wg: 1, fa: -20, w1: 90, w2: -50 }), snap]],
  fin: [[0.2, D(75, -20, 14, 10, [22, 0], [-24, 0], [18, 160], [-42, 90], { fa: -22, wg: 0.8, ty: 60, w1: 110 })], [0.55, D(74, -14, 38, 14, [20, 0], [-22, 0], [46, 128], [-18, 74], { fa: -6, ty: 70, w1: 90 })]] },
/* one finger */
'Beckon': { T: 8, pre: [[4, D(73, -14, 50, 24, [20, 0], [-24, 0], [24, 84], [0, 68], { tw: -10, ty: 60 })]],
  X: [[8, D(73, -24, 34, 14, [30, 0], [-22, 0], [42, 118], [-28, 78], { tw: 16, ty: 84, tx: -44, fa: -16, w1: 40, wg: 0.4 }), snap], [22, D(73, -28, 36, 14, [30, 0], [-22, 0], [40, 116], [-30, 80], { tw: 18, ty: 92, tx: -40, fa: -22, w1: 60, wg: 0.4 })]],
  fin: [[0.5, D(73, -14, 48, 18, [22, 0], [-22, 0], [38, 92], [-8, 70], { fa: -8, ty: 60 })]], mod: (q, e) => { if (e.t > 7 && e.t < e.end) q.w1 += 34 * Math.sin((e.t - 7) * 0.55); return q; } },
/* out of his own belly; then hand over hand, leaning back like a man with a dog on a lead */
'Hell Chain': { T: 21, pre: [[5, D(72, -14, 54, 22, [23, 0], [-22, 0], [22, 62], [10, 68], { tx: -62, ty: 56, fa: 2 })], [10, D(69, -20, 60, 24, [28, 0], [-22, 0], [-4, 58], [18, 72], { tw: -14, tx: -50, ty: 84, fa: 4, w1: 30 })], [14.5, D(62, -28, 64, 26, [34, 0], [-22, 0], [-30, 66], [24, 78], { tw: -32, tx: -30, ty: 110, fa: 6, wg: 0.6, w1: 60 })]],
  X: [[18, D(60, 14, 28, 10, [44, 0], [-44, 0], [58, 86], [24, 82], { tw: 26, tx: -78, ty: 50, wg: 1, fa: 6 }), hit], [27, D(60, 2, 40, 14, [44, 0], [-42, 0], [48, 84], [22, 82], { tw: 20, tx: -72, ty: 62, wg: 0.6, fa: -4 })]],
  fin: [[0.12, D(56, -34, 36, 26, [48, 0], [-24, 0], [6, 88], [-26, 80], { tw: -22, tx: -60, ty: 30, wg: 0.8, fa: 0 }), snap], [0.4, D(66, -16, 52, 14, [34, 0], [-24, 0], [44, 76], [-36, 88], { ty: 88, fa: -12, w1: 50, w2: -40 })], [0.7, D(71, -12, 52, 10, [26, 0], [-24, 0], [40, 72], [-24, 78], { ty: 80, fa: -14 })]], mod: (q, e) => { if (e.t < e.S) { const k = Math.min(1, e.t / 6); q.tx += 9 * k * Math.cos(e.t * 0.42); q.ty += 7 * k * Math.sin(e.t * 0.42); q.c += 1.6 * k * Math.sin(e.t * 0.3); } return q; } },
/* the claw goes up through them, and he looks at what is on it */
'Pitchfork Rise': { T: 17, pre: [[5, D(44, 22, 58, 16, [26, 0], [-28, 0], [12, 20], [-16, 50], { ty: 74, fa: 14 })], [12, D(36, 8, 68, 16, [30, 0], [-28, 0], [-20, 18], [20, 50], { tw: -34, ty: 92, tx: -40, fa: 8, wg: -0.2 })]],
  X: [[17, D(66, 4, 8, 6, [30, 0], [-40, 6], [51, 123], [-30, 74], { tw: 34, ty: 16, tx: -64, wg: 1, fa: 0, w1: -10 }), hit, 'h1'], [21, D(74, -10, 2, 4, [26, 0], [-34, 10], [51, 123], [-38, 80], { tw: 36, ty: 8, tx: -52, wg: 1, fa: -10, w1: -20 }), snap, 'h1']],
  fin: [[0.28, D(76, -14, 0, 4, [20, 0], [-24, 12], [22, 166], [-40, 82], { tw: 30, ty: 20, wg: 1, fa: -18, w1: 0 }), snap], [0.5, D(74, -18, 26, 8, [20, 0], [-22, 0], [38, 142], [-26, 74], { fa: -20, ty: 70, w1: 70 })], [0.74, D(73, -14, 44, 8, [20, 0], [-22, 0], [44, 112], [-6, 68], { fa: -2, ty: 62, w1: 100 })]] },
/* ---- normals ---- */
'Claw Swipe': { T: 10, pre: [[5, D(72, -18, 50, 20, [22, 0], [-24, 0], [10, 80], [-10, 66], { tw: -26, ty: 56, w1: -50 })]], // bored: only the wrist
  X: [[10, D(70, -12, 28, 14, [30, 0], [-30, 0], [43, 104], [-20, 74], { tw: 24, ty: 60, tx: -66, fa: -4, w1: 40 }), hit, 'h1'], [13, D(70, -10, 30, 14, [30, 0], [-30, 0], [43, 104], [-22, 76], { tw: 26, ty: 50, tx: -66, fa: -8, w1: 90 }), snap, 'h1']],
  fin: [[0.3, D(72, -10, 46, 16, [26, 0], [-26, 0], [34, 76], [-14, 70], { fa: -12, w1: 60 }), snap], [0.6, D(73, -12, 50, 14, [22, 0], [-23, 0], [31, 70], [-2, 66], { fa: -12, w1: 20 })]] },
'Claw Rake': { T: 10, lead: '2', pre: [[5, D(71, -10, 54, 16, [24, 0], [-26, 0], [30, 80], [-32, 86], { tw: 24, ty: 60 })]],
  X: [[10, D(69, -16, 26, 16, [28, 0], [-32, 0], [26, 122], [44, 112], { tw: -22, ty: 74, tx: -60, fa: 2, w2: 50, w1: -40 }), hit, 'h1'], [13, D(69, -14, 28, 16, [28, 0], [-32, 0], [26, 122], [42, 100], { tw: -26, ty: 60, fa: 0, w2: 90, w1: -60 }), snap, 'h1']],
  fin: [[0.35, D(71, -10, 46, 18, [25, 0], [-27, 0], [30, 90], [34, 72], { fa: -4 }), snap], [0.65, D(73, -11, 51, 20, [21, 0], [-23, 0], [31, 72], [8, 67])]] },
'Hell Hook': { T: 12, pre: [[4, D(66, -14, 60, 22, [26, 0], [-24, 0], [-16, 64], [22, 72], { tw: -24, ty: 40 })], [8, D(60, -26, 48, 24, [32, 0], [-22, 0], [-38, 82], [26, 92], { tw: -46, ty: 20, tx: -46, wg: 0.6, w1: -50 })]],
  X: [[12, D(58, 14, 20, 10, [44, 0], [-50, 4], [51, 101], [-26, 70], { tw: 40, tx: -80, ty: 84, wg: 1, fa: 10, w1: 50 }), hit, 'h1'], [15, D(55, 20, 28, 12, [44, 0], [-50, 5], [51, 101], [-36, 78], { tw: 46, tx: -80, ty: 64, wg: 0.8, fa: 14, w1: 90 }), snap, 'h1']],
  fin: [[0.38, D(54, 22, 50, 16, [44, 0], [-44, 2], [26, 48], [-42, 84], { tw: 40, fa: 22, ty: 40 }), snap], [0.6, D_BOW, slow], [0.74, D_BOW]] },
/* hands behind his back: the tail does the work, he only watches over his shoulder */
'Tail Trip': { T: 10, pre: [[5, D(68, -14, 52, 14, [20, 0], [-26, 0], [2, 74], [-14, 78], { tw: -20, ty: 96, tx: -56, fa: -6 })]],
  X: [[10, D(64, -20, 44, 20, [26, 0], [-30, 0], [-16, 78], [-26, 80], { tw: -30, tx: 74, ty: 12, wg: 0.4, fa: 14 }), hit], [14, D(65, -20, 44, 20, [26, 0], [-30, 0], [-18, 78], [-28, 80], { tw: -30, tx: 66, ty: 30, wg: 0.3, fa: 16 }), snap]],
  fin: [[0.35, D(70, -16, 50, 14, [22, 0], [-25, 0], [-10, 74], [-20, 76], { tx: -40, ty: 26, fa: 0 }), snap], [0.65, D(73, -12, 52, 14, [20, 0], [-22, 0], [16, 68], [-6, 68], { fa: -8, ty: 58 })]] },
/* horns first, arms trailing like a coat; then the glasses */
'Horn Charge': { T: 12, pre: [[4, D(66, -10, 40, -6, [24, 0], [-24, 0], [24, 76], [-8, 76], { ty: 60, fa: -14 })], [8, D(58, -28, 40, 4, [30, 0], [-22, 0], [12, 92], [-24, 76], { ty: 20, wg: 0.8, fa: -10 })]],
  X: [[12, D(58, 34, 26, 10, [40, 0], [-54, 5], [2, 62], [-24, 66], { tw: 10, tx: -72, ty: 92, wg: 1, fa: 52 }), hit], [15, D(56, 38, 26, 8, [40, 0], [-54, 5], [-6, 60], [-30, 66], { tw: 10, tx: -76, ty: 76, wg: 1, fa: 54 }), snap]], run: D(58, 32, 26, 6, [30, 0], [-30, 0], [-6, 60], [-26, 68], { tx: -76, ty: 70, wg: 1, fa: 44 }),
  fin: [[0.36, D(64, -4, 14, -4, [38, 0], [-44, 0], [30, 84], [-34, 82], { fa: -26, ty: 20, wg: 0.8 }), snap], [0.6, D_GL, slow], [0.72, { ...D_GL, fa: -10 }]] },
'Fork Jab': { T: 10, pre: [[5, D(42, -8, 62, 20, [28, 0], [-26, 0], [-4, 56], [22, 44], { tw: -26, ty: 60 })]],
  X: [[10, D(39, 12, 40, 14, [34, 0], [-36, 2], [58, 90], [-16, 38], { tw: 26, ty: 54, tx: -74, fa: 0, w1: 0 }), hit, 'h1'], [13, D(38, 14, 40, 14, [34, 0], [-36, 2], [58, 90], [-18, 40], { tw: 28, ty: 44, tx: -74, fa: -4, w1: 24 }), snap, 'h1']],
  fin: [[0.5, D(41, 6, 56, 14, [30, 0], [-30, 0], [50, 46], [2, 34], { fa: -8 }), snap]] },
'Cloven Stomp': { T: 10, kick: 1, pre: [[5, D(58, -22, 56, 20, [22, 44], [-14, 0], [20, 66], [-12, 60], { ty: 30, fa: 18 })]],
  X: [[10, D(46, 12, 56, 12, [48, 0], [-24, 0], [34, 44], [-20, 58], { tx: -60, ty: 88, fa: 30, wg: 0.3 }), hit], [13, D(43, 16, 58, 12, [48, 0], [-24, 0], [36, 38], [-24, 60], { tx: -60, ty: 74, fa: 34 }), snap]],
  fin: [[0.4, D(43, 14, 58, 6, [47, 0], [-24, 0], [34, 40], [-14, 46], { fa: 18, ty: 80 })]] },
/* he turns on one planted claw and the tail comes round */
'Tail Sweep': { T: 12, pre: [[4, D(42, 6, 62, 14, [22, 0], [-26, 0], [24, 26], [-12, 50], { tw: -20, ty: 80 })], [8, D(38, -12, 64, 20, [28, 0], [-26, 0], [18, 34], [-34, 66], { tw: -46, ty: 60, tx: -96, wg: 0.4 })]],
  X: [[12, D(34, 38, 34, 6, [38, 0], [-46, 2], [52, 47], [-38, 74], { tw: 44, tx: 100, ty: 14, wg: 1, fa: 10, w2: -40 }), hit, 'h1'], [16, D(33, 40, 34, 6, [38, 0], [-46, 2], [52, 47], [-42, 82], { tw: 48, tx: 92, ty: 34, wg: 0.8, fa: 6, w2: -50 }), snap, 'h1']],
  fin: [[0.2, D(38, 20, 52, 0, [34, 0], [-38, 0], [38, 22], [-28, 62], { tx: 10, ty: 60, fa: -8 }), snap], [0.55, D(42, 8, 62, -2, [28, 0], [-30, 0], [32, 24], [-10, 42], { tx: -54, ty: 90, fa: -18 })]] },
'Horn Bump': { T: 10, pre: [[5, D(66, -22, 40, 0, [26, 0], [-24, 0], [20, 90], [-10, 88], { fa: -14, ty: 40 })]],
  X: [[10, D(60, 24, 34, 8, [38, 0], [-46, 2], [50, 100], [-24, 70], { tw: 8, tx: -70, ty: 80, wg: 0.7, fa: 42 }), hit, 'h1'], [13, D(59, 26, 34, 8, [38, 0], [-46, 2], [50, 100], [-28, 72], { tw: 8, tx: -70, ty: 70, wg: 0.7, fa: 44 }), snap, 'h1']],
  fin: [[0.35, D(68, -8, 40, 4, [30, 0], [-32, 0], [34, 80], [-12, 76], { fa: -16 }), snap]] },
'Tail Slap': { T: 10, pre: [[5, D(68, 10, 48, 14, [24, 0], [-26, 0], [26, 66], [-4, 70], { tw: -20, tx: -80, ty: 40 })]],
  X: [[10, D(66, -22, 40, 24, [30, 0], [-28, 0], [14, 72], [-32, 84], { tw: -30, tx: 72, ty: 92, wg: 0.6, fa: 8 }), hit], [14, D(67, -22, 42, 24, [30, 0], [-28, 0], [10, 72], [-32, 84], { tw: -30, tx: 58, ty: 112, wg: 0.5, fa: 8 }), snap]],
  fin: [[0.35, D(71, -14, 50, 18, [24, 0], [-25, 0], [24, 70], [-12, 72], { tx: -30, ty: 96 }), snap]] },
'Hell’s Shove': { T: 17, pre: [[6, D(66, -24, 60, 20, [28, 0], [-22, 0], [4, 80], [-16, 74], { ty: 60 })], [12, D(56, -30, 64, 24, [32, 0], [-24, 0], [-14, 72], [-26, 76], { tw: -10, ty: 100, tx: -40, wg: 0.8 })]],
  X: [[17, D(52, 22, 22, 4, [46, 0], [-54, 5], [58, 98], [60, 88], { tw: 0, tx: -84, ty: 60, wg: 1, fa: 12, w1: -40, w2: -40 }), hit, 'h1 h2'], [20, D(50, 26, 24, 4, [46, 0], [-54, 5], [58, 98], [60, 88], { tw: 0, tx: -84, ty: 48, wg: 0.8, fa: 14, w1: -50, w2: -50 }), snap, 'h1 h2']],
  fin: [[0.2, D(56, 8, 50, 12, [42, 0], [-42, 0], [52, 70], [36, 58], { fa: 8 }), snap], [0.55, D_GL, slow]] },
'Pitchfork Uppercut': null,
'Inferno Dash': { T: 17, pre: [[6, D(58, -18, 62, 24, [28, 0], [-24, 0], [-10, 60], [-22, 74], { ty: 60 })], [12, D(48, -10, 66, 22, [32, 0], [-28, 0], [-26, 60], [-36, 84], { tw: -20, ty: 98, wg: 1 })]],
  X: [[17, D(48, 30, 22, 4, [46, 0], [-58, 5], [68, 93], [70, 80], { tw: 4, tx: -88, ty: 70, wg: 1, fa: 16, w1: 40, w2: 60 }), hit, 'h1 h2'], [20, D(47, 32, 24, 4, [46, 0], [-58, 5], [68, 93], [70, 80], { tw: 4, tx: -88, ty: 56, wg: 1, fa: 18, w1: 70, w2: 90 }), snap, 'h1 h2']], run: D(48, 34, 30, 6, [30, 0], [-30, 0], [-26, 56], [-36, 74], { tx: -84, ty: 50, wg: 1 }),
  fin: [[0.2, D(50, 14, 60, 14, [42, 0], [-46, 0], [46, 46], [30, 44], { fa: 20 }), snap], [0.55, D_LICK, slow]] },
'Hoof Stomp': null, 'Tail Sweep Finish': null,
/* he had them where he wanted them */
'Gotcha!': { T: 4, at: 1, pre: [[2, D(66, -20, 40, 16, [28, 0], [-24, 0], [-22, 90], [-30, 80], { tw: -26, wg: 1 })]],
  X: [[4, D(60, 14, 30, 10, [42, 0], [-46, 2], [56, 104], [-30, 86], { tw: 30, wg: 1, w1: 50, tx: -76, ty: 70 }), hit], [8, D(58, 16, 34, 12, [42, 0], [-46, 2], [26, 74], [58, 100], { tw: -26, wg: 1, w2: 60, tx: -76, ty: 50 }), ss], [12, D(66, 0, 20, 8, [38, 0], [-42, 6], [54, 134], [-20, 90], { tw: 32, wg: 1, w1: 10, tx: -66, ty: 30 }), ss], [16, D(70, -6, 24, 8, [34, 0], [-36, 4], [40, 148], [-30, 86], { tw: 30, wg: 0.8, w1: 30 }), snap]],
  fin: [[0.4, D_LICK, slow], [0.7, D_LICK]], whole: 1 },
};
DM['Pitchfork Uppercut'] = { ...DM['Pitchfork Rise'], X: DM['Pitchfork Rise'].X }; DM['Tail Sweep Finish'] = { ...DM['Tail Sweep'], pre: DM['Tail Sweep'].pre }; DM['Hoof Stomp'] = { ...DM['Cloven Stomp'], pre: [[5, D(60, -26, 54, 20, [18, 50], [-16, 0], [16, 90], [-24, 88], { ty: 30, fa: 18, wg: 0.4 })]] };

/* ================= the angel ================= */
const AS = A(76.4, -5, -5, 6, [9, 0], [-7, 2], [30, 92], [-24, 84]); // the stance: the breastbone is held up by something
const A_HEART = A(75.6, 2, 4, 8, [10, 0], [-9, 3], [12, 106], [-26, 80], { fa: 18, w1: 60, wg: 0 }); // hand over the heart, the head bows
const A_GL = A(76.4, -3, -3, 6, [9, 0], [-8, 2], [16, 137], [-24, 82], { fa: 4, w1: -40, wg: 0.1 }); // two fingers, kindly
const AM = {
/* the palm leaves the heart in a straight line; behind it the other arm opens */
'Divine Jab': { T: 11, lag: { a2u: 0 }, pre: [[4, A(73, -8, -6, 8, [12, 0], [-14, 0], [4, 108], [-14, 96], { tw: -16, wg: -0.1, w1: 40 })], [7, A(68, -16, -4, 12, [20, 4], [-16, 0], [-6, 112], [10, 100], { tw: -30, wg: -0.2, w1: 60 })]],
  X: [[11, A(69, 4, -2, 0, [32, 0], [-38, 8], [41, 118], [-46, 112], { tw: 34, wg: 0.9, w1: 70, w2: -20 }), hit, 'h1'], [14, A(70, 3, -4, 2, [32, 0], [-38, 9], [41, 118], [-50, 118], { tw: 36, wg: 1, w1: 80, w2: -20 }), snap, 'h1']], run: A(72, 14, -6, -4, [20, 0], [-20, 0], [-2, 108], [-30, 88], { wg: 0.6 }),
  fin: [[0.2, A(72, 0, -4, 4, [28, 0], [-28, 6], [46, 112], [-44, 100], { tw: 24, wg: 0.7, w1: 60 })], [0.52, A(74, -3, -4, 8, [16, 0], [-14, 3], [38, 92], [-30, 86], { wg: 0.3, fa: 8, w1: 40 })]] },
/* the judge's hand: all the way round, up, and down once. No anger in it */
'Halo Fist': { T: 13, own: 1, pre: [[4, A(74, -6, -6, 6, [14, 0], [-12, 2], [36, 106], [-30, 84], { tw: -20, wg: 0.2 })], [9, A(75, -16, -10, 14, [24, 6], [-14, 0], [-10, 170], [-38, 90], { tw: -34, wg: 1, w1: -20 })]],
  X: [[13, A(60, 4, 0, 6, [40, 0], [-44, 6], [37, 117], [-34, 76], { tw: 32, wg: 0.2, fa: 8, w1: 80 }), hit, 'h1'], [17, A(56, 8, 0, 6, [40, 0], [-44, 6], [37, 117], [-40, 72], { tw: 34, wg: -0.1, fa: 12, w1: 90 }), snap, 'h1']], run: A(70, 12, -6, -2, [20, 0], [-20, 0], [24, 150], [-36, 88], { wg: 0.8 }),
  fin: [[0.12, A(57, 10, 2, 6, [40, 0], [-42, 4], [48, 78], [-42, 74], { tw: 24, wg: 0, fa: 14, w1: 60 }), snap], [0.4, A(72, -4, -6, 6, [24, 0], [-22, 4], [36, 84], [-40, 84], { wg: 0.8, fa: 4 })], [0.7, A_HEART, slow]] },
/* one knee, both wings, a floor of glass */
'Angel Glide': { T: 15, kick: 1, pre: [[5, A(72, -10, -8, 10, [16, 0], [-14, 0], [26, 118], [-46, 100], { wg: 0.6 })], [11, A(56, 4, -4, 2, [26, 0], [-34, 4], [34, 84], [-40, 100], { wg: 0.9 })]],
  X: [[15, A(38, -20, -10, 22, [66, 5], [-22, 0], [22, 82], [-58, 70], { tw: 14, wg: 1, w1: -10, w2: -30 }), hit, 'f1'], [22, A(37, -16, -12, 22, [66, 5], [-22, 0], [26, 90], [-60, 78], { tw: 16, wg: 1, w1: -20, w2: -40 }), ss, 'f1']], run: A(66, 12, -8, -4, [20, 0], [-22, 0], [-20, 96], [-42, 90], { wg: 1 }),
  fin: [[0.18, A(39, -10, -10, 16, [60, 3], [-20, 0], [32, 74], [-52, 82], { wg: 0.7 })], [0.46, A(48, 2, -4, 4, [38, 0], [-22, 0], [40, 72], [-28, 66], { wg: 0.3, fa: 6 })], [0.72, A(68, -2, -4, 6, [20, 0], [-14, 2], [36, 86], [-26, 80], { wg: 0.5, fa: 2 })]] },
/* everything he has goes up, and he follows it with his eyes */
'Holy Ascension': { T: 18, pre: [[6, A(66, 14, 4, 4, [18, 0], [-18, 2], [36, 62], [24, 60], { wg: -0.2, fa: 16, w1: 40, w2: 40 })], [13, A(54, 22, 6, 2, [24, 0], [-22, 3], [36, 44], [22, 40], { wg: -0.4, fa: 24, w1: 60, w2: 60 })]],
  X: [[18, A(76, -6, -8, 4, [6, 0], [-14, 12], [18, 126], [30, 112], { tw: 10, wg: 1, fa: -8, w1: -10, w2: -20 }), hit, 'h1'], [21.5, A(77, -8, -8, 2, [4, 2], [-12, 16], [24, 158], [-6, 164], { tw: 6, wg: 1, fa: -18, w1: 0, w2: 0 }), snap]], run: A(68, 16, -4, -4, [20, 0], [-20, 0], [20, 60], [-26, 72], { wg: 0.5 }),
  fin: [[0.3, A(77, -9, -9, 2, [6, 0], [-12, 10], [30, 162], [-24, 164], { wg: 1, fa: -20 })], [0.65, A(75, -7, -7, 6, [12, 0], [-13, 3], [42, 122], [34, 102], { fa: 2, w1: -20, w2: -20, wg: 0.8 }), slow]] },
/* asks for nothing, is given it */
'Blessing': { T: 19, pre: [[7, A(74, 2, 4, 8, [8, 0], [-8, 2], [26, 76], [22, 72], { fa: 16, wg: -0.2, w1: 40, w2: 40 })], [14, A(74, -6, -8, 6, [8, 0], [-10, 3], [42, 100], [34, 96], { fa: 0, wg: 0.4 })]],
  X: [[19, A(77, -10, -12, 2, [6, 2], [-10, 8], [34, 156], [-24, 162], { fa: -20, wg: 1, w1: 10, w2: 10 }), slow], [32, A(77, -12, -14, 2, [6, 2], [-10, 9], [38, 160], [-30, 164], { fa: -26, wg: 1.05, w1: 20, w2: 20 })], [42, A(77, -11, -12, 2, [6, 1], [-10, 7], [42, 150], [-20, 162], { fa: -18, wg: 0.8, w1: 10, w2: 10 })]],
  fin: [[0.5, A(75, -4, -4, 6, [8, 0], [-9, 3], [34, 112], [30, 98], { fa: 6, wg: 0.4 })]] },
/* he comes to them with an open hand and lets them strike it */
'Halo Rush': { T: 8, pre: [[4, A(72, 6, -8, 0, [14, 0], [-20, 4], [14, 104], [-26, 88], { tw: 10, wg: 0.6 })]],
  X: [[8, A(73, 4, -8, 2, [18, 0], [-24, 8], [36, 128], [-44, 92], { tw: 28, wg: 0.9, w1: 80, w2: -20 }), snap], [22, A(74, -4, -8, 4, [16, 0], [-18, 5], [36, 130], [-46, 98], { tw: 26, wg: 1, w1: 84, w2: -24 })]],
  fin: [[0.5, A(75, -4, -6, 6, [11, 0], [-10, 3], [34, 106], [-30, 88], { wg: 0.4, fa: 4 })]] },
'Halo Rush Strike': { T: 6, pre: [[3, A(68, -12, -4, 10, [22, 0], [-20, 0], [-4, 112], [-22, 94], { tw: -30, wg: 0 })]],
  X: [[6, A(64, 8, -2, -2, [38, 0], [-46, 7], [54, 108], [-46, 104], { tw: 38, wg: 1, w1: 80 }), hit], [10, A(64, 8, -3, -1, [38, 0], [-46, 8], [55, 108], [-50, 112], { tw: 40, wg: 1, w1: 88 }), snap]],
  fin: [[0.3, A(70, 0, -4, 4, [30, 0], [-28, 4], [44, 92], [-40, 90], { wg: 0.5, fa: 8 })], [0.62, A_HEART, slow]] },
/* he lifts them by the chin of the whole body */
'Rising Halo': { T: 15, pre: [[5, A(48, 14, 4, 2, [24, 0], [-24, 2], [14, 34], [-22, 58], { fa: 12, wg: 0 })], [11, A(42, 4, 6, 4, [28, 0], [-26, 3], [-20, 34], [32, 58], { tw: -28, fa: 14, wg: -0.3 })]],
  X: [[15, A(58, 6, -4, 2, [32, 0], [-32, 6], [51, 106], [-38, 80], { tw: 34, wg: 0.8, fa: -4, w1: 20 }), hit, 'h1'], [19, A(68, -2, -8, 2, [28, 0], [-26, 10], [51, 106], [-46, 90], { tw: 36, wg: 1, fa: -12, w1: 0 }), snap, 'h1']],
  fin: [[0.34, A(76, -10, -10, 2, [18, 0], [-18, 12], [28, 162], [-48, 100], { tw: 26, wg: 1, fa: -22, w1: 10 }), snap], [0.54, A(76, -8, -8, 4, [14, 0], [-14, 8], [36, 148], [-44, 104], { tw: 16, wg: 0.8, fa: -12, w1: -30 })], [0.76, A(75, -5, -5, 6, [11, 0], [-9, 3], [34, 106], [-30, 88], { wg: 0.3 })]] },
/* ---- normals ---- */
'Feather Flick': { T: 10, pre: [[5, A(74, -6, -5, 8, [12, 0], [-12, 0], [6, 116], [-24, 84], { tw: -16, w1: 70, wg: 0 })]], // the backs of the fingers
  X: [[10, A(72, -2, -5, 4, [22, 0], [-24, 6], [40, 118], [-34, 88], { tw: 24, wg: 0.5, w1: -10, fa: 2 }), hit, 'h1'], [13, A(73, -3, -5, 4, [22, 0], [-24, 7], [40, 118], [-36, 90], { tw: 26, wg: 0.6, w1: -46, fa: 2 }), snap, 'h1']],
  fin: [[0.4, A(75, -5, -5, 6, [14, 0], [-12, 4], [38, 100], [-28, 86], { wg: 0.3, w1: 50 }), hang]] },
'Wing Brush': { T: 10, pre: [[5, A(74, -4, -4, 6, [12, 0], [-12, 0], [32, 110], [-38, 90], { tw: 20, wg: 0.8 })]],
  X: [[10, A(72, -4, -4, 6, [22, 0], [-24, 5], [26, 121], [38, 110], { tw: -26, wg: 0, fa: 2, w2: 20 }), hit, 'h1'], [13, A(73, -4, -4, 6, [22, 0], [-24, 5], [26, 121], [40, 106], { tw: -28, wg: -0.2, fa: 2, w2: -20 }), snap, 'h1']], lead: '2',
  fin: [[0.4, A(75, -5, -5, 6, [13, 0], [-11, 3], [32, 98], [10, 88], { wg: 0.2 })]] },
/* the arm goes round like the hand of a clock */
'Halo Swing': { T: 14, pre: [[5, A(73, -8, -8, 8, [16, 0], [-14, 0], [-30, 86], [34, 100], { tw: -26, wg: 0.4 })], [10, A(69, -14, -8, 14, [24, 3], [-18, 0], [-44, 104], [24, 84], { tw: -44, wg: 0.9, w1: -30 })]],
  X: [[14, A(67, 6, -4, 2, [36, 0], [-42, 8], [44, 102], [-44, 104], { tw: 40, wg: 0.8, w1: 30 }), hit, 'h1'], [18, A(68, 5, -5, 2, [36, 0], [-42, 9], [44, 102], [-48, 114], { tw: 44, wg: 1, w1: 10 }), snap, 'h1']],
  fin: [[0.22, A(71, 0, -6, 4, [30, 0], [-30, 6], [34, 78], [-48, 118], { tw: 34, wg: 0.9, fa: 6 })], [0.55, A_HEART, slow], [0.75, A_HEART]] },
'Pilgrim Step': { T: 10, kick: 1, pre: [[5, A(74, -8, -6, 8, [6, 30], [-6, 0], [28, 96], [-28, 92], { wg: 0.3, fa: 6 })]],
  X: [[10, A(68, -10, -8, 12, [52, 9], [-14, 0], [28, 98], [-40, 100], { wg: 0.7, fa: 12, w1: -10, w2: -20 }), hit], [14, A(68, -10, -8, 12, [52, 7], [-14, 0], [28, 100], [-42, 104], { wg: 0.8, fa: 12, w1: -10, w2: -20 }), snap]],
  fin: [[0.35, A(71, -2, -5, 8, [36, 0], [-18, 4], [32, 90], [-32, 88], { wg: 0.3, fa: 10 })], [0.65, A(75, -5, -5, 6, [16, 0], [-9, 3], [30, 92], [-25, 84])]] },
/* both arms open, and the wings close behind the push */
'Wing Gust': { T: 14, pre: [[5, A(74, -6, -8, 8, [16, 0], [-14, 0], [20, 104], [-40, 108], { wg: 0.6 })], [10, A(72, -16, -14, 16, [22, 3], [-16, 0], [40, 118], [-52, 104], { wg: 1.1, w1: -20, w2: -20 })]],
  X: [[14, A(66, 4, 2, 2, [38, 0], [-44, 7], [33, 107], [40, 116], { tw: 0, wg: -0.4, fa: 6, w1: 80, w2: 80 }), hit, 'h1 h2'], [18, A(65, 5, 4, 0, [38, 0], [-44, 7], [33, 107], [40, 116], { tw: 0, wg: -0.6, fa: 8, w1: 84, w2: 84 }), snap, 'h1 h2']],
  fin: [[0.2, A(68, 0, 0, 4, [34, 0], [-34, 4], [46, 92], [30, 84], { wg: 0.2, fa: 8 })], [0.5, A_GL, slow], [0.74, { ...A_GL, fa: 0 }]] },
'Quill Prick': { T: 11, pre: [[5, A(48, -4, -2, 6, [24, 0], [-22, 2], [2, 82], [-22, 60], { tw: -20, wg: 0.1 })]],
  X: [[11, A(44, 10, 2, 0, [34, 0], [-32, 4], [55, 92], [-40, 74], { tw: 28, wg: 0.6, w1: 0 }), hit, 'h1'], [14, A(44, 9, 2, 0, [34, 0], [-32, 4], [55, 92], [-42, 80], { tw: 30, wg: 0.7, w1: 0 }), snap, 'h1']],
  fin: [[0.35, A(47, 2, 0, 4, [28, 0], [-26, 3], [38, 76], [-28, 64], { wg: 0.3, fa: 6 })]] },
'Sandal Sweep': { T: 11, kick: 1, pre: [[5, A(48, 6, -2, 2, [2, 10], [-18, 2], [32, 66], [-28, 74], { wg: 0.2 })]],
  X: [[11, A(38, -14, -8, 16, [58, 6], [-20, 0], [18, 78], [-50, 76], { tw: 14, wg: 0.8, fa: 6, w2: -20 }), hit], [15, A(38, -12, -8, 16, [58, 5], [-20, 0], [22, 84], [-52, 82], { tw: 16, wg: 0.9, fa: 6, w2: -20 }), snap]],
  fin: [[0.4, A(44, -2, -4, 8, [38, 0], [-20, 1], [32, 70], [-34, 66], { wg: 0.3, fa: 8 })]] },
'Wing Sweep': { T: 14, pre: [[5, A(48, 0, -2, 4, [22, 0], [-22, 2], [-10, 60], [28, 78], { tw: -20, wg: 0.4 })], [10, A(42, -8, 0, 10, [30, 0], [-24, 2], [-42, 66], [22, 60], { tw: -42, wg: 1 })]],
  X: [[14, A(36, 26, 8, -4, [40, 0], [-44, 4], [49, 50], [-42, 88], { tw: 40, wg: 0.6, fa: 12, w1: 20 }), hit, 'h1'], [18, A(36, 26, 8, -4, [40, 0], [-44, 4], [49, 50], [-46, 98], { tw: 44, wg: 0.9, fa: 10, w1: 0 }), snap, 'h1']],
  fin: [[0.3, A(42, 8, 0, 4, [34, 0], [-32, 2], [30, 46], [-44, 92], { tw: 24, wg: 0.8, fa: 10 })], [0.6, A(47, 2, -2, 6, [27, 0], [-25, 2], [30, 66], [-28, 68], { wg: 0.3, fa: 8 })]] },
'Halo Tap': { T: 10, pre: [[5, A(72, -8, -4, 8, [18, 0], [-18, 0], [8, 122], [-18, 86], { tw: -20, w1: -20, wg: 0.3 })]],
  X: [[10, A(68, 6, -2, 0, [32, 0], [-34, 6], [50, 100], [-36, 84], { tw: 28, wg: 0.6, w1: 60, fa: 6 }), hit, 'h1'], [13, A(68, 6, -2, 0, [32, 0], [-34, 6], [50, 100], [-38, 88], { tw: 30, wg: 0.7, w1: 70, fa: 6 }), snap, 'h1']],
  fin: [[0.4, A(73, -3, -4, 5, [18, 0], [-15, 3], [36, 92], [-28, 84], { wg: 0.3 })]] },
'Blessed Nudge': { T: 10, pre: [[5, A(73, -10, -6, 10, [14, 0], [-16, 0], [30, 104], [-30, 98], { tw: -10, wg: 0.5 })]],
  X: [[10, A(68, 10, -2, -4, [36, 0], [-40, 6], [34, 74], [-44, 90], { tw: 34, wg: 0.8, fa: 4 }), hit], [14, A(68, 11, -2, -4, [36, 0], [-40, 7], [38, 78], [-46, 98], { tw: 36, wg: 0.9, fa: 4 }), snap]],
  fin: [[0.4, A(73, -2, -4, 5, [20, 0], [-16, 3], [34, 90], [-30, 86], { wg: 0.3 })]] },
'Ascension Uppercut': null,
'Seraph Dash': { T: 17, pre: [[6, A(70, -10, -6, 10, [18, 0], [-18, 0], [-4, 104], [-24, 100], { wg: 0.2 })], [12, A(60, -4, -6, 6, [26, 0], [-26, 4], [-22, 88], [-40, 92], { wg: 1 })]],
  X: [[17, A(54, 26, 2, -10, [44, 0], [-58, 9], [68, 93], [70, 80], { tw: 0, wg: 0.9, fa: 4, w1: 70, w2: 50 }), hit, 'h1 h2'], [21, A(54, 26, 2, -10, [44, 0], [-58, 9], [68, 93], [70, 80], { tw: 0, wg: 1, fa: 4, w1: 70, w2: 50 }), snap, 'h1 h2']], run: A(62, 20, -4, -8, [20, 0], [-24, 0], [-22, 86], [-40, 84], { wg: 1 }),
  fin: [[0.25, A(62, 10, -2, 0, [36, 0], [-36, 4], [54, 84], [36, 70], { wg: 0.4, fa: 6 })], [0.58, A_HEART, slow]] },
'Sandal Stomp': { T: 10, kick: 1, pre: [[5, A(74, -8, -8, 8, [16, 44], [-6, 0], [30, 120], [-44, 98], { wg: 0.7, fa: 8 })]],
  X: [[10, A(62, 0, -2, 6, [44, 0], [-20, 2], [32, 88], [-36, 88], { wg: 0.2, fa: 14 }), hit], [14, A(61, 1, -2, 6, [44, 0], [-20, 2], [34, 82], [-36, 84], { wg: 0.1, fa: 16 }), snap]],
  fin: [[0.4, A(70, -2, -4, 6, [30, 0], [-14, 2], [32, 88], [-28, 84], { wg: 0.3, fa: 8 })]] },
'Wing Sweep Finish': null };
AM['Ascension Uppercut'] = { ...AM['Rising Halo'], pre: AM['Rising Halo'].pre }; AM['Wing Sweep Finish'] = { ...AM['Wing Sweep'], pre: AM['Wing Sweep'].pre };
/* the spirits' own arms open here in his normal strings too: no. (Only while possessed) */

/* ================= standing, walking, guarding ================= */
const blend = (a, b, k) => { const r = {}; for (const n in b) r[n] = mix(a[n] == null ? b[n] : a[n], b[n], k); return r; }, W = new WeakMap(), walkD = f => { let w = W.get(f); if (!w) W.set(f, w = { fr: -9, X: f.x, d: 0, v: 0, st: '', n: 0, age: 0 }); if (w.fr !== game.frame) { const g = game.frame - w.fr; if (g < 0 || g > 6) { w.d = 0; w.X = f.x; w.v = 0; w.a = 0; w.st = ''; } const dx = (f.x - w.X) * f.facing; const go = /^(stand|walk|guard)$/.test(f.state) && Math.abs(dx) > 0.9 && Math.abs(dx) < 9; if (/^(stand|walk|guard)$/.test(f.state)) w.d += clamp(dx, -9, 9); if (go) w.v = dx < 0 ? -1 : 1; w.a = clamp((w.a || 0) + (go ? 0.16 : -0.14), 0, 1); w.X = f.x; w.age = w.st === f.state && g > 0 && g <= 6 ? w.age + g : 0; w.st = f.state; w.fr = game.frame; } return w; };
const stepAt = (d, R, lift, back) => { let u = ((d / R) % 2 + 2) % 2; return u < 1 ? [R / 2 - R * u, 0] : [-R / 2 + R * ss(u - 1), lift * Math.sin(Math.PI * (u - 1))]; }; // on the floor it stays where it is
const stance = (S, mk, isD) => (q, e, m) => { const f = e.f, st = f.state; if (e.y > 4 || !/^(stand|walk|guard|blockstun|crouch)$/.test(st)) return { ...q, ...(isD ? { fa: q.t * 0.5, w1: 0, w2: 0, tx: -58, ty: 44, wg: e.y > 4 ? 0.9 : 0 } : { fa: q.t * 0.5, w1: 20, w2: 20, wg: e.y > 4 ? 0.9 : 0.1 }) }; const w = walkD(f), t = w.age, g = game.frame;
  const step = () => { if (isD) { const R = 62, a = stepAt(w.d, R, 13), b = stepAt(w.d + R, R, 13), c = Math.cos(w.d / R * Math.PI); return mk(66 + 2.5 * Math.abs(c), -4, 54, 22, a, b, [30 - 8 * c, 62], [6 + 9 * c, 60], { tw: -9 * c, pt: 10 * c, fa: 2, ty: 66 + 8 * c, tx: -60 }); } // the head stays on its line, everything under it rolls
    const R = 40, a = stepAt(w.d, R, 7), b = stepAt(w.d + R, R, 7), c = Math.cos(w.d / R * Math.PI); return mk(75, w.v < 0 ? -9 : 2, -7, 5, [a[0] + 2, a[1]], [b[0] - 2, b[1] + 1], [32 + 3 * c, 94], [-26 + 3 * c, 86], { fa: 2, wg: 0.4 + 0.1 * c }); }, on = b => w.a > 0 ? blend(b, step(), ss(w.a)) : b;
  if (st === 'guard' || st === 'blockstun') { const cr = !!(f.guardLow || f.blockLow || e.crouch || q.hu != null && q.hu < 52 || hipFor(q) < 52), k = st === 'blockstun' ? 1 : 0, s = Math.sin(g * 0.05);
    if (isD) return cr ? mk(42, -8 - 5 * k, 62, 10, [30, 0], [-28, 0], [40 - 5 * k, 82], [30, 48], { fa: -6, ty: 74, w1: -30, wg: 0.3 }) : mk(69 - 3 * k, -20 - 7 * k, 40, 10, [24, 0], [-28, 0], [34 - 4 * k, 126], [26, 84], { tw: -12, fa: -10, ty: 60 + 6 * s, w1: -30, w2: 20, wg: 0.3 });
    return cr ? mk(46, -6 - 4 * k, -4, 8, [26, 0], [-24, 2], [36 - 4 * k, 96], [26, 62], { w1: 70, w2: 70, wg: 0.7 }) : mk(73 - 2 * k, -7 - 5 * k, -5, 8, [15, 0], [-17, 3], [32 - 4 * k, 126], [30 - 3 * k, 92], { w1: 70, w2: 70, wg: 0.8 + 0.05 * s }); }
  if (st === 'crouch') { const s = Math.sin(g * 0.05); return isD ? mk(41, 2, 64, 6, [28, 0], [-28, 0], [36, 20], [6, 30], { fa: -4, ty: 72 + 8 * s, tx: -56 }) : mk(46 + 0.4 * s, 0, -4, 6, [24, 0], [-24, 2], [32, 68 + s], [-26, 66], { fa: 4, wg: 0.15 + 0.06 * s }); }
  const cyc = (t + 40) % 420, k = ss((cyc - 190) / 34) * (1 - ss((cyc - 262) / 30)), s = Math.sin(g * (isD ? 0.03 : 0.045)); /* now and then: the glasses */
  if (isD) { const b = mk(73, -10, 52 + 0.6 * s, 20, [20, 0], [-22, 0], [30, 68], [4, 66], { fa: 4 - 10 * ss((cyc - 80) / 40) * (1 - ss((cyc - 150) / 30)) }); return on(k > 0 && w.a <= 0 ? blend(b, D_GL, k) : b); }
  const b = mk(76.4, -5, -5 - 1.2 * s, 6, [9, 0], [-7, 2], [30, 92 + 1.6 * s], [-24, 84 + 1.6 * s], { wg: 0.18 + 0.13 * s }); return on(k > 0 && w.a <= 0 ? blend(b, A_GL, k) : b); };

/* ================= the plain man: weight on one hip, the watch, the glasses; a briefcase between him and whatever this is; late for the train ================= */
const P = pose({ tw: 4, pt: 0 });
const plain = (q, f) => { const st = f.state, w = walkD(f), g = game.frame, t = w.age, on = b => { if (w.a <= 0) return b; const R = 31, a = stepAt(w.d, R, 9), c = stepAt(w.d + R, R, 9), s = Math.cos(w.d / R * Math.PI); return blend(b, P(71 + 1.2 * Math.abs(s), w.v < 0 ? -5 : 9, 4, w.v < 0 ? 4 : -6, [a[0] + 3, a[1]], [c[0] - 3, c[1]], [18 - 11 * s, 70], [-12 + 5 * s, 64], { tw: -6 * s, pt: 4 * s }), ss(w.a)); };
  if (st === 'guard' || st === 'blockstun') { if (hipFor(q) < 54) return q; const k = st === 'blockstun' ? 1 : 0; return P(66 - 4 * k, -12 - 5 * k, -2, -10 - 8 * k, [15, 0], [-20, 0], [31 - 4 * k, 116], [27 - 4 * k, 98], { tw: -14, pt: 6 }); } // eyes half away
  if (st !== 'stand' && st !== 'walk') return q; const cyc = (t + 60) % 520, u = (a, b, c, d) => ss((cyc - a) / (b - a)) * (1 - ss((cyc - c) / (d - c))), watch = u(200, 222, 268, 290), gl = u(400, 416, 440, 458), sh = Math.sin(g * 0.022), s = Math.sin(g * 0.06);
  let b = P(72.5 + 0.4 * s, -4 + 1.2 * sh, 8, 6, [13, 0], [-9, 0], [14, 68 + 0.5 * s], [-13, 62], { pt: 4 }); if (watch > 0) b = blend(b, P(72, 0, 12, 18, [13, 0], [-9, 0], [33, 104], [-12, 62], { tw: 8, pt: 4 }), watch); if (gl > 0) b = blend(b, P(73, -4, 6, 2, [13, 0], [-9, 0], [27, 131], [-13, 62], { pt: 4 }), gl); return on(b); };

/* ================= two bodies on one kit ================= */
if (typeof rdName === 'function') { const b = rdName; rdName = function (f, mv) { return mv && f && f.key === 'salary' && mv.label === 'Hell Chain' ? null : b.apply(this, arguments); }; } // (his own wind-up says it, not the shared throw shape)
const L = LOOK.salary, own = L.pose, form = (M, S, mk, isD) => { L.pose = own; const K = MO.make('salary', { props: PROPS, stance: stance(S, mk, isD), out: 9, lead: isD ? { t: 1.6, c: 0.7, hd: -0.5, hu: 1.8 } : { t: 0.6, c: 1.4, hd: 0.4, hu: 1.2 } }); K.add(M); const r = L.pose; return { play: r, K, M }; };
const DEV = form(DM, DS, D, 1), ANG = form(AM, AS, A, 0); L.pose = own;
const EX = new WeakMap(), exOf = f => { let x = EX.get(f); if (!x) EX.set(f, x = { fr: -99, v: null, ty: 0, fl: 0, mode: null }); return x; }; window.TA_BODY = exOf; /* (wings, tail and face tilt, for js/looks/show/salary.js) */
const free = f => f.state !== 'win' && f.state !== 'intro' && !(f.move && (f.move.super || f.move.lv1 || f.move.kTackle || f.move.grab && f.move.id !== 'sdChainB')) && !f.thS;
/* one spirit out, the next one in: the body flows over in a few frames, nobody waits for it */
const turn = (f, X, who, q, e) => { const fr = game.frame, near = X.last && fr - X.lf <= 3 && fr >= X.lf; if (fr !== X.lf) { if (near && X.who !== who && f.state !== 'win' && e.y <= 4 && !/knock|down|hit|stun/.test(who + ' ' + X.who)) { X.from = X.last; X.t0 = fr; X.n = who.split(':')[0] !== X.who.split(':')[0] ? 8 : /attack/.test(who) ? 5 : 7; } else if (!near) X.from = null; } X.who = who; const k = X.from ? (fr - X.t0 + 1) / X.n : 1; if (k >= 1 || e.y > 4) X.from = null; else { q = DEV.K.blendW(X.from, { ...q, hu: q.hu == null ? hipFor(q) : q.hu }, ss(k)); q.hu = hipFor(q); } X.last = { ...q }; X.lf = fr; return q; };
L.pose = function (e, p) { const f = e.f, X = exOf(f), B = f.taMode === 'devil' ? DEV : f.taMode === 'angel' ? ANG : null; if (!B || f.kAwake > 0) { X.v = null; let q = own.apply(this, arguments) || p; if (!f.taMode && !(f.kAwake > 0) && free(f) && e.y <= 4) q = plain(q, f); const r = turn(f, X, 'own:' + (f.move && f.state === 'attack' ? 'attack' : f.state), q, e); X.mode = null; return r; }
  const other = !free(f) || !(f.state === 'attack' ? B.M[e.label] : true); let q = B.play.call(this, e, p); const fresh = X.fr !== game.frame, jump = !X.v || X.mode !== f.taMode || game.frame - X.fr > 6 || game.frame < X.fr, D_ = B === DEV, t0 = { fa: other || q.fa == null ? clamp((q.t || 0) * 0.5, -30, 40) : q.fa, w1: q.w1 || 0, w2: q.w2 || 0, tx: q.tx == null || q.tx === 0 && D_ ? -58 : q.tx, ty: q.ty == null || q.ty === 0 && D_ ? 42 : q.ty, wg: q.wg == null ? 0.2 : q.wg };
  if (fresh || jump) { const k = jump ? 1 : e.mv && B.M[e.label] ? 0.75 : 0.3; X.v = X.v && !jump ? { fa: mix(X.v.fa, t0.fa, k), w1: mix(X.v.w1, t0.w1, k), w2: mix(X.v.w2, t0.w2, k), tx: mix(X.v.tx, t0.tx, k), ty: mix(X.v.ty, t0.ty, k), wg: mix(X.v.wg, t0.wg, k) } : t0; X.fr = game.frame; X.mode = f.taMode; const up = !D_ && e.y <= 0 && /^(stand|walk|guard)$/.test(f.state) ? 1 : 0; X.fl = jump ? 0 : X.fl + clamp(up - X.fl, -0.2, 0.12); }
  if (!D_ && X.fl > 0 && e.y <= 0) q = { ...q, hu: (q.hu == null ? hipFor(q) : q.hu) + X.fl * (3.4 + 1.4 * Math.sin(game.frame * 0.045)) }; // (his toes hardly touch)
  return turn(f, X, f.taMode + ':', q, e); };

/* ================= the body: the same suit, a spine that bends, a face that keeps looking, fingers ================= */
const spine = (J, w, c) => { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(J.hip[0], J.hip[1]); const k = J.waist, x = 2 * k[0] - (J.hip[0] + J.sh[0]) / 2, y = 2 * k[1] - (J.hip[1] + J.sh[1]) / 2; ctx.quadraticCurveTo(mix(k[0], x, 0.5), mix(k[1], y, 0.5), J.sh[0], J.sh[1]); ctx.stroke(); };
const fingers = (e, h, wr, col, dev) => { const a = Math.atan2(h[1] - e[1], h[0] - e[0]) - wr * RAD * (dev ? 1 : -1), L = dev ? 11 : 9; for (let i = -1; i <= 1; i++) { const q = a + i * (dev ? 0.42 : 0.24), c = Math.cos(q), s = Math.sin(q), b = q - (dev ? 0.55 : -0.12), m = [h[0] + c * L * 0.55, h[1] + s * L * 0.55]; ctx.strokeStyle = col; ctx.lineWidth = dev ? 2.8 : 2.6; ctx.beginPath(); ctx.moveTo(h[0], h[1]); ctx.lineTo(m[0], m[1]); ctx.stroke(); ctx.lineWidth = dev ? 1.7 : 2; ctx.beginPath(); ctx.moveTo(m[0], m[1]); ctx.lineTo(m[0] + Math.cos(b) * L * 0.62, m[1] + Math.sin(b) * L * 0.62); ctx.stroke(); } };
const tail = (J, tx, ty, hu) => { const g = game.frame, R = [J.hip[0] - 7, J.hip[1] + 2], sw = Math.sin(g * 0.07), T = [tx + 3 * Math.sin(g * 0.05), ty - hu + 5 * sw], fw = tx > 0, low = -hu + 6, a = fw ? [R[0] - 34, R[1] - 6] : [R[0] - 26, R[1] - 34], b = fw ? [mix(R[0], T[0], 0.35), Math.min(R[1] - 14, Math.max(low, T[1] - 6))] : [T[0] - 6 + 5 * sw, T[1] - 34], P = []; if (!fw) { a[1] = Math.max(a[1], low); b[1] = Math.max(b[1], low); }
  for (let i = 0; i <= 14; i++) { const u = i / 14, v = 1 - u; P.push([v * v * v * R[0] + 3 * v * v * u * a[0] + 3 * v * u * u * b[0] + u * u * u * T[0], v * v * v * R[1] + 3 * v * v * u * a[1] + 3 * v * u * u * b[1] + u * u * u * T[1]]); }
  LK.stroke(P, u => 2.7 - 1.5 * u, [[1, '#7a1414']]); const n = P.length, q = Math.atan2(P[n - 1][1] - P[n - 3][1], P[n - 1][0] - P[n - 3][0]); LK.at(T[0], T[1], q, () => { ctx.fillStyle = '#7a1414'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-2, 6.5); ctx.lineTo(1, 0); ctx.lineTo(-2, -6.5); ctx.closePath(); ctx.fill(); }); };
const head = (J, C, o, dev, fa) => { const t = globalT; ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(-fa * RAD); ctx.scale(1.2, 1.2); dot([0, 0], 11, C.skin); ctx.fillStyle = C.hair; ctx.beginPath(); ctx.arc(-1, 1.5, 11.3, Math.PI * 0.1, Math.PI * 1.12); ctx.closePath(); ctx.fill(); dot([-6, -1], 2.4, C.skin);
  if (!o.tint) { const hurt = o.face === 'hitstun' || o.face === 'knock' || o.face === 'stunned', eye = dev ? '#ff2a1a' : '#4aa3ff', by = dev ? 4.6 : hurt ? 6 : 5.2, tl = dev ? -1.4 : 0.6; for (const [ex, er] of [[3.6, 1.5], [8.6, 1.3]]) { dot([ex, 1.6], 2.3, '#ffffff'); dot([ex + 0.4, 1.4], er, eye); }
    ctx.strokeStyle = C.glasses; ctx.lineWidth = 1.2; ctx.strokeRect(1.2, -0.6, 4.8, 4.2); ctx.strokeRect(6.6, -0.6, 4.4, 4.2); seg([6, 1.4], [6.6, 1.4], 1, C.glasses); seg([1.6, by + tl], [5.6, by - tl * 0.3], 1.2, C.hair); seg([7, by - tl * 0.3], [10.6, by + tl], 1.2, C.hair); seg([9.6, -1], [10.8, -3], 1.1, '#d9a585');
    if (dev) { ctx.fillStyle = '#5a0a0a'; ctx.beginPath(); ctx.moveTo(3, -5.5); ctx.quadraticCurveTo(7, -9, 10.5, -5); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(4.5, -6, 1.2, 1.4); ctx.fillRect(8, -6, 1.2, 1.4); } else { ctx.strokeStyle = '#8a4a3a'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(7, -4.6, 2.6, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); } }
  if (dev) { ctx.fillStyle = o.tint ? C.hair : '#d32f2f'; ctx.beginPath(); ctx.moveTo(-6, 9); ctx.quadraticCurveTo(-10, 18, -6, 23); ctx.lineTo(-3, 10); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(4, 10); ctx.quadraticCurveTo(4, 20, 9, 23); ctx.lineTo(7, 9); ctx.closePath(); ctx.fill(); }
  else { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,220,110,${0.85 + 0.15 * Math.sin(t * 0.2)})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 18 + Math.sin(t * 0.1) * 1.5, 10, 3, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); };
const lightWing = (J, wg) => { const b = [J.sh[0] - 7, J.sh[1] - 6]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(b[0], b[1]); for (const k of [0, 1]) { ctx.save(); ctx.rotate(-wg * (0.62 + k * 0.34) + 0.08); const s = 1 + 0.3 * Math.max(0, wg); ctx.scale(s, s); ctx.fillStyle = `rgba(255,248,225,${0.55 - k * 0.2})`; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-30 - k * 10, 30, -46 - k * 8, 6); ctx.quadraticCurveTo(-26, -6, 0, -14); ctx.closePath(); ctx.fill(); ctx.restore(); } ctx.restore(); };
const WD = new WeakMap();
{ const b = DRAWERS.salary; DRAWERS.salary = function (J, C, o) { const f = LKF_NOW, X = f && f.key === 'salary' && EX.get(f); if (!X || !X.v || X.fr !== game.frame || !o || o.lk || (o.possess !== 'angel' && o.possess !== 'devil')) return b.apply(this, arguments);
  const dev = o.possess === 'devil', v = X.v, solid = !o.tint && !o.flash, hu = f.hipUp + f.y, hand2 = dev && !o.tint ? '#c44a40' : C.skin, hand1 = dev && !o.tint ? '#e05a4a' : C.skin, nail = o.tint || o.flash ? C.skin : '#5a0a0a';
  if (solid) { if (dev) { WD.set(f, game.frame); ctx.save(); ctx.scale(1, -1); taDrawWing(J.sh[0] - 6, -J.sh[1] + 4, 1, 1, 'devil', -Math.sin(globalT * (v.wg > 0.5 ? 0.16 : 0.05)) * 0.6, 0.78 + 0.14 * clamp(v.wg, 0, 1), 0.34 - 0.42 * v.wg); ctx.restore(); tail(J, v.tx, v.ty, hu); } else lightWing(J, v.wg + 0.05 * Math.sin(globalT * 0.06)); }
  seg(J.p2, J.k2, 10, C.suitB); seg(J.k2, J.f2, 9, C.suitB); foot(J.k2, J.f2, 8.5, 6.5, C.shoe);
  seg(J.s2, J.e2, 9, C.suitB); seg(J.e2, J.h2, 8, C.suitB); dot(J.h2, 4.6, hand2); fingers(J.e2, J.h2, v.w2, dev ? nail : hand2, dev);
  spine(J, 19, C.suit); const n = [J.td[1], -J.td[0]], m = J.waist, S1 = [J.sh[0] + n[0] * 2, J.sh[1] + n[1] * 2]; seg([m[0] + n[0], m[1] + n[1]], S1, 7, C.shirt); seg([m[0] + n[0] * 1.5 + J.td[0] * 3, m[1] + n[1] * 1.5 + J.td[1] * 3], [S1[0] - J.td[0] * 3, S1[1] - J.td[1] * 3], 3.2, C.tie);
  seg(J.p1, J.k1, 10, C.suit); seg(J.k1, J.f1, 9, C.suit); foot(J.k1, J.f1, 9, 6.5, C.shoe);
  if (!o.flash && typeof COSTUME !== 'undefined' && COSTUME.salary) { ctx.save(); try { COSTUME.salary({ ...J, hip: J.hip, sh: S1 }, C, o); } finally { ctx.restore(); } }
  seg(J.sh, J.head, 8, C.skin); head(J, C, o, dev, v.fa);
  seg(J.s1, J.e1, 9, C.suit); seg(J.e1, J.h1, 8, C.suit); seg(mid(J.e1, J.h1, 0.85), J.h1, 6, C.shirt); fingers(J.e1, J.h1, v.w1, dev ? nail : hand1, dev); dot(J.h1, 4.8, hand1);
  if (!dev && !o.tint) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const h of [J.h1, J.h2]) { const r = 13 + Math.sin(globalT * 0.2) * 1.5, g = ctx.createRadialGradient(h[0], h[1], 1, h[0], h[1], r); g.addColorStop(0, 'rgba(255,246,205,.6)'); g.addColorStop(1, 'rgba(255,220,120,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(h[0], h[1], r, 0, Math.PI * 2); ctx.fill(); } ctx.restore(); }
  if (solid && !o.noMinis && o.hideMini !== 'both') { const k = dev ? 'angel' : 'devil'; if (o.hideMini !== k) { ctx.save(); ctx.translate(J.sh[0] + (dev ? -20 : -24), J.sh[1] + (dev ? 16 : -6)); ctx.scale(1, -1); drawMini(k, 0, 0, 1.15, 1); ctx.restore(); } } }; }
{ const b = taDrawBody; taDrawBody = function (f, look) { if (look === 'devil' && WD.get(f) === game.frame) return; return b.apply(this, arguments); }; } // (his wing hangs on his shoulders now, behind him, not at a fixed height in front)
})();
