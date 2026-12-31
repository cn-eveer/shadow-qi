'use strict';
/* KURO MOVES LIKE A NINJA (1.8.8, owner: 'as ninja professional'). DRAWING ONLY: frames, hit boxes, effects and the ink animals are untouched.
   Side-on, shoulders low, almost motionless; a tiny coil, a burst in long flat strides, one precise point, a frozen low hold with a straight back.
   One hand touches the floor in one move only (the rat sweep). While a blow is live the striking joint sits exactly where the older look had it (lk). */
(() => { const { ss, clamp } = LK;
const OPT = { lead: { a1u: 0.3, a2u: 0.3 }, out: 9, under: true }, R = MO.make('ninja', OPT), V = R.V;
const STANCE = V(65, 9, -2, [27], [-31], [31, 81], [-3, 87], { tw: 40, pt: -8 });
OPT.rest = STANCE;
/* the striking joint, taken from the older look (what the hit box was made for), then let go over six frames */
const mod = (q, e, p, K, m) => {
  /* leaving the floor: five frames out of the coil into the old flight */
  if (K.sky) { if (e.y > 4) { if (m.airMv !== e.mv) { m.airMv = e.mv; m.air0 = game.frame; m.airFrom = m.last; } const k = (game.frame - m.air0 + 1) / 6, r = { ...p }; if (k >= 1 || !m.airFrom) return r; if (r.hu == null) r.hu = e.f.hipUp; const z = R.blendW(m.airFrom, r, ss(k)); return z; } }
  if (m.renF != null) { const k = (game.frame - m.renF + 1) / 6; if (k < 1 && m.renP) { const z = R.blendW(m.renP, q, ss(k)); z.hu = hipFor(z); q = z; } else m.renF = null; }
  if (!K.lk) return q; const t = e.t, live = t > e.S && t <= e.end;
  if (K.near && live) { q.t += (p.t - q.t) * K.near; q.c = (q.c || 0) + ((p.c || 0) - (q.c || 0)) * K.near; q.hu += ((p.hu != null ? p.hu : hipFor(p)) - q.hu) * K.near; if (K.blade) { q.tw = (q.tw || 0) + ((p.tw || 0) - (q.tw || 0)) * K.near; q.pt = (q.pt || 0) + ((p.pt || 0) - (q.pt || 0)) * K.near; } }
  if (live) { const J = lkJ(e.f, p, p.hu != null ? p.hu : e.y > 0 ? e.f.hipUp : hipFor(p)); m.lkP = {}; m.lkMv = e.mv; for (const n of K.lk.split(' ')) { m.lkP[n] = [J[n][0], J[n][1] - e.y]; R.place(q, n, J[n][0], J[n][1] - e.y, 1); }
    if (K.blade) { const S = solve(q), sc = R.Z, o = S.s1, a = p.a1l * LK.RAD, hu = q.hu, ex = J.h1[0] / sc - Math.sin(a) * SEG.LA, ey = (J.h1[1] - e.y) / sc - hu + Math.cos(a) * SEG.LA; q.a1l = p.a1l; q.a1u = Math.atan2(ex - o[0], -(ey - o[1])) / LK.RAD; } }
  else if (t > e.end && t < e.end + 6 && m.lkMv === e.mv && m.lkP) { const k = 1 - ss((t - e.end) / 6); for (const n in m.lkP) R.place(q, n, m.lkP[n][0], m.lkP[n][1], k); }
  return q; };
const mv = (T, lk, pre, X, fin, more) => ({ T, lk, pre, X: [[T, X, k => Math.pow(k, 2.2)]].concat((more && more.X2) || []), fin, whole: 1, mod, ...(more || {}) });

/* the endings: each its own black shape */
const TOES = V(77, -3, 4, [9], [-9], [38, 100], [-24, 68], { tw: 20 }),
  BACK = V(68, 0, 2, [16], [-20], [-56, 94], [-4, 68], { tw: 0 }), FLICK = V(66, 3, 0, [18], [-22], [-52, 68], [-2, 70], { tw: -10 }), SHEATHE = { ...V(68, -2, 2, [20], [-24], [-24, 90], [20, 76], { tw: 30 }), a1u: -80, a1l: 196 },
  WIDE = V(37, 60, -40, [36], [-62], [-40, 80], [50, 6], { tw: -20 }),
  OFF = V(70, 3, -1, [-2], [-36], [26, 80], [-20, 70], { tw: 26 }),
  CAT = V(55, 38, -28, [36], [-38], [-30, 68], [-38, 94], { tw: 0 }),
  SPUN = V(76, 0, 2, [8], [-10], [48, 98], [-46, 92], { tw: 0 }),
  BAL = V(54, -16, 12, [42], [-46], [30, 62], [-62, 100], { tw: -50 }),
  CUT = V(58, 16, -8, [28], [-32], [48, 80], [-26, 84], { tw: 40 }),
  SNAP = V(72, -6, 4, [22], [-28], [-18, 80], [36, 112], { tw: -44 }),
  PIVOT = V(64, -4, 3, [20], [34, 12], [18, 96], [-34, 82], { tw: -55 }),
  SLIDE = V(41, 34, -22, [-56], [14], [44, 62], [30, 24], { tw: 20 }),
  SLMID = V(44, 26, -16, [6], [-30], [34, 62], [-6, 40], { tw: 0 });
/* what is played after a move whose recovery is too short to hold its ending (frames after it; null = the stance) */
const DEEP = V(28, 32, -20, [32], [-38], [36, 36], [-44, 54], { tw: 20 });
const TAIL = {
  'Dragon Drop Kick': [[0, DEEP], [9, DEEP], [28, null]],
  'Sheep Wool Decoy': [[0, OFF], [10, OFF], [18, null]],
  'Ox Horn Uppercut': [[0, CUT], [3, V(76, 2, 0, [4, 16], [-42, 12], [36, 78], [-14, 92], { tw: 36 })], [8, V(60, 8, -2, [6], [-50], [32, 86], [-8, 88], { tw: 40 })], [15, V(60, 8, -2, [6], [-50], [32, 86], [-8, 88], { tw: 40 })], [22, null]],
  'Snake Fang Jab': [[0, SNAP], [10, SNAP], [17, null]],
  'Dog Nip Kick': [[0, PIVOT], [10, PIVOT], [17, null]],
  'Snake Tail Sweep': [[0, SLMID], [7, SLIDE], [13, SLIDE], [23, null]] };

const M = {
/* ---- normals ---- */
/* a reverse punch: the whole hip turns behind the rear hand, the lead hand goes home to the ribs */
'Rat Jab': mv(8, 'h2', [[4.6, V(61, 6, 0, [28], [-32], [34, 94], [-12, 98], { tw: 46, pt: 16 })]], V(63, 9, -4, [40], [-40], [2, 90], [48, 126], { tw: 14, pt: -34 }),
  [[0.1, V(61, 10, -4, [40], [-40], [-2, 88], [48, 124], { tw: 14, pt: -34 })], [0.55, V(62, 16, -3, [34], [-36], [6, 86], [34, 108], { tw: -36 })]], { lead: '2' }),
/* two hands rake: the blade goes up behind the head, comes through the chest, ends low and straight-backed */
'Tiger Claw Slash': mv(12, 'h1 h2', [[6, V(63, 2, 1, [26], [-34], [-2, 100], [-14, 92], { tw: -30 })], [9.5, V(66, -4, 4, [22], [-36], [-10, 112], [-24, 100], { tw: -44, pt: -20 })]], V(61, 17, -6, [36], [-48], [65, 116], [64, 107], { tw: 12 }),
  [[0.12, V(52, 15, -4, [38], [-48], [46, 66], [38, 70], { tw: 34 })], [0.55, V(53, 13, -2, [36], [-46], [40, 66], [20, 74], { tw: 36 })]], { blade: 1, near: 0.6 }),
/* a stamping side kick: knee to the chest, out like a piston, back to the knee, down without a sound */
'Boar Stomp Kick': mv(8, 'f1', [[3, V(70, 8, -2, [12, 30], [-8], [32, 98], [-2, 94], { tw: 24 })], [5, V(74, -4, 4, [24, 66], [-4], [34, 100], [-14, 92], { tw: 30, pt: 20 })]], V(71, -13, 12, [68, 108], [0], [36, 98], [-44, 84], { tw: 30, pt: 34 }),
  [[0.14, V(73, -8, 8, [30, 70], [-2], [34, 96], [-28, 86], { tw: 34, pt: 24 })], [0.55, V(72, -4, 5, [30, 44], [-4], [34, 92], [-18, 88], { tw: 36, pt: 16 })]], { kick: 1 }),
/* the heel from a turn: the back shows first, then the leg goes long */
'Horse Hoof Kick': mv(12, 'f1', [[5, V(61, 18, -8, [6], [-24], [6, 96], [28, 94], { tw: -62, pt: -40 })], [8.5, V(70, 16, -6, [2, 52], [-16], [-4, 100], [14, 98], { tw: -80, pt: -62 })]], V(76, -25, 19, [61, 120], [-16], [-6, 104], [-60, 92], { tw: -52, pt: -44 }),
  [[0.14, V(74, -12, 10, [30, 78], [-16], [6, 100], [-38, 92], { tw: -30, pt: -24 })], [0.55, V(72, -2, 4, [30, 46], [-18], [20, 90], [-24, 88], { tw: -6 })]], { kick: 1 }),
/* a straight snap from a low seat: the fingertips to the thigh */
'Snake Fang Jab': mv(8, 'h1', [[4.5, V(52, 16, -6, [30], [-34], [-2, 72], [30, 84], { tw: -26 })]], V(51, 37, -16, [42], [-42], [51, 56], [-6, 80], { tw: 58, pt: 24 }),
  [[0.3, SNAP], [1, SNAP]], { cr: 1 }),
/* up from the floor through the legs, onto the toes */
'Ox Horn Uppercut': mv(16, 'h1', [[7, V(46, 24, -12, [28], [-30], [6, 58], [-14, 76], { tw: -30 })], [12.5, V(40, 31, -16, [28], [-32], [2, 36], [-16, 70], { tw: -44, pt: -24 })]], V(68, -6, 8, [26], [-24], [32, 148], [-27, 66], { tw: 34, pt: 16 }),
  [[0.2, CUT], [1, CUT]]),
'Dog Nip Kick': mv(8, 'f1', [[4.5, V(47, 22, -8, [14, 10], [-24], [30, 74], [-8, 70], { tw: 30 })]], V(46, 28, -12, [54, 16], [-16], [28, 68], [-22, 66], { tw: -14, pt: 22 }),
  [[0.3, PIVOT], [1, PIVOT]], { kick: 1, cr: 1 }),
/* the tail sweeps: wound behind, carried on past, stopped flat */
'Snake Tail Sweep': mv(12, 'f1', [[5, V(50, 28, -13, [10, 6], [-24], [18, 60], [-4, 68], { tw: 54, pt: -20 })], [8.5, V(46, 32, -15, [-4, 8], [-22], [34, 62], [8, 60], { tw: 66, pt: -40 })]], V(45, 20, -8, [56, 17], [-24], [26, 60], [-30, 70], { tw: -22, pt: 32 }),
  [[0.3, SLMID], [1, SLMID]], { kick: 1, cr: 1 }),
/* ---- the nine specials ---- */
/* the snake: sink, a long flat stride, the blade low and level; then it rears straight up */
'Snake Rising Fang': mv(19, 'h1', [[7, V(40, 46, -30, [30], [-36], [-30, 54], [12, 30], { tw: -34 })], [15, V(29, 68, -48, [34], [-46], [-46, 46], [32, 8], { tw: -44 })]], V(36, 39, -20, [44], [-52], [52, 36], [-24, 68], { tw: 30 }),
  [[0.34, TOES], [1, TOES]], { blade: 1, near: 0.5, run: V(33, 66, -46, [42], [-42], [-48, 56], [26, 18], { tw: -20 }) }),
/* the dog: nose to the floor while he runs, cut, the turn, the second cut; he ends low with the blade laid out behind him */
'Dog Cross Fang': mv(14, 'h1', [[9, V(62, 6, -4, [18], [-30], [-24, 82], [30, 94], { tw: -70 })]], V(36, 39, -20, [44], [-52], [52, 36], [-24, 68], { tw: 30 }),
  [[0.1, V(36, 39, -20, [44], [-52], [52, 36], [-24, 68], { tw: 30 })], [0.32, BACK], [0.42, BACK], [0.54, FLICK], [0.84, SHEATHE], [1, SHEATHE]],
  { blade: 1, near: 0.9, run: V(40, 48, -30, [40], [-40], [-46, 54], [-30, 62], { tw: -10 }), X2: [[30, V(44, 22, -12, [36], [-42], [-30, 104], [34, 62], { tw: -26 }), ss], [33, V(42, 30, -18, [40], [-46], [52, 58], [-34, 70], { tw: 28 }), k => k * k]] }),
/* the ox: shoulder and hip drive low, then the whole leg goes through them; he stands wide over it */
'Ox Stampede Kick': mv(16, 'f1', [[8, V(66, 10, -4, [18, 46], [-6], [30, 92], [-26, 82], { tw: 40 })], [13, V(69, -8, 6, [30, 66], [-2], [24, 88], [-34, 100], { tw: 30, pt: -10 })]], V(59, -18, 14, [66, 78], [-14], [-34, 66], [26, 74], { tw: -18, pt: 24 }),
  [[0.42, WIDE], [1, WIDE]], { kick: 1 }),
/* the dragon: he folds down and is gone; in the air the old dive; he lands on the knees without a sound and stays there */
'Dragon Drop Kick': mv(23, null, [[4, V(44, 40, -26, [24], [-30], [22, 34], [-4, 36], { tw: -10 })], [8, V(27, 56, -38, [24], [-36], [44, 4], [18, 4], { tw: -10 })]], V(32, 30, -16, [34], [-40], [34, 48], [-46, 58], { tw: 30 }),
  [[0.3, V(33, 24, -12, [34], [-40], [30, 50], [-44, 60], { tw: 34 })], [0.68, V(46, 18, -8, [30], [-36], [30, 66], [-20, 72], { tw: 36 })]], { sky: 1 }),
/* the sheep: quiet, thin, side-on; the hands wait where the old guard had them */
'Sheep Wool Decoy': mv(3, 'h1', [[1.6, V(72, -1, 1, [8], [-12], [34, 108], [-10, 66], { tw: 10 })]], V(72, -2, 2, [8], [-12], [38, 118], [-8, 64], { tw: 12 }),
  [[0.6, OFF], [1, OFF]]),
/* the tiger: both hands drawn to the rear hip, pushed out as one, and left there */
'Tiger Thunder Ball': mv(19, 'h1 h2', [[8, V(68, 6, -3, [20], [-26], [-6, 70], [18, 68], { tw: 4 })], [14.5, V(70, 0, 0, [22], [-28], [-12, 68], [22, 64], { tw: -6, pt: -10 })]], V(46, 25, -12, [44], [-46], [64, 84], [52, 74], { tw: 4 }),
  [[0.36, CAT], [0.66, CAT], [0.86, V(62, 22, -14, [32], [-36], [2, 66], [-20, 82], { tw: 20 })]]),
/* the rat: flat to the floor in the run, one hand down, the leg reaps */
'Rat Feint Sweep': mv(31, 'f1', [[6, V(64, 52, -38, [22], [-30], [-34, 84], [-42, 68], { tw: -10 })], [21, V(56, 66, -50, [30], [-36], [-48, 72], [-52, 56], { tw: -20 })]], V(29, -34, 30, [68, 16], [-18], [-49, 5], [24, 68], { tw: -30, pt: 26 }),
  [[0.22, V(48, 8, 0, [20], [-18], [-30, 70], [20, 82], { tw: -10 })], [0.45, SPUN], [0.65, SPUN], [1, V(70, 4, -1, [20], [-24], [32, 86], [-6, 86], { tw: 36 })]], { kick: 1, cr: 1, run: V(62, 76, -58, [30], [-30], [-46, 96], [-54, 76], { tw: -10 }) }),
/* the hare: a deep quick coil, the old flight, a landing that makes no sound */
'Rabbit Moon Leap': mv(37, null, [[9, V(42, 28, -15, [24], [-32], [-18, 52], [-18, 48], { tw: -14 })], [16, V(36, 32, -17, [22], [-34], [-32, 48], [-26, 40], { tw: -22 })]], V(38, 24, -12, [26], [-38], [32, 52], [-40, 60], { tw: 30 }),
  [[0.2, BAL], [0.62, BAL], [1, V(60, 4, -1, [30], [-36], [28, 80], [-24, 84], { tw: 30 })]], { sky: 1 }),
/* ---- strings ---- */
'Rat Jab 2': mv(10, 'h1', [[5.5, V(64, 14, -4, [34], [-40], [16, 100], [28, 110], { tw: -24 })]], V(64, 18, -5, [38], [-48], [60, 115], [-6, 80], { tw: 62, pt: 26 }),
  [[0.1, V(63, 19, -5, [38], [-48], [62, 113], [-8, 80], { tw: 66, pt: 26 })], [0.55, V(63, 13, -3, [33], [-40], [40, 96], [-4, 84], { tw: 50 })]]),
'Rat Thrust': mv(13, 'h1', [[6, V(62, 2, 2, [26], [-36], [-10, 98], [42, 104], { tw: -52, pt: -24 })], [9.5, V(58, -3, 4, [32], [-32], [-18, 94], [40, 100], { tw: -62, pt: -30 })]], V(58, 26, -9, [50], [-48], [66, 112], [-26, 86], { tw: 70, pt: 32 }),
  [[0.12, V(54, 27, -9, [51], [-48], [66, 110], [-30, 86], { tw: 74, pt: 32 })], [0.55, V(62, 14, -3, [36], [-40], [42, 94], [-8, 86], { tw: 46 })]]),
'Rising Tusk': mv(15, 'h1', [[7, V(52, 22, -10, [28], [-30], [0, 64], [34, 96], { tw: -40 })], [11, V(46, 28, -14, [28], [-32], [-4, 50], [36, 92], { tw: -52, pt: -26 })]], V(70, 1, 3, [22], [-31], [40, 124], [-8, 78], { tw: 56, pt: 30 }),
  [[0.14, V(73, -5, 7, [18], [-28], [38, 140], [-12, 80], { tw: 62, pt: 32 })], [0.55, V(66, 5, 0, [26], [-30], [36, 104], [-6, 84], { tw: 46 })]]),
'Snake Coil Sweep': mv(16, 'f1 h1', [[7, V(50, 26, -12, [6, 10], [-18], [-14, 62], [28, 70], { tw: -48, pt: -20 })], [11.5, V(46, 30, -14, [-8, 12], [-10], [-24, 56], [32, 66], { tw: -62, pt: -40 })]], V(42, 26, -11, [55, 7], [4], [55, 40], [-10, 76], { tw: 32, pt: 24 }),
  [[0.14, V(40, 26, -11, [56, 4], [2], [56, 30], [-24, 66], { tw: 40 })], [0.55, V(52, 18, -6, [32], [-24], [30, 70], [-8, 80], { tw: 36 })]], { kick: 1, cr: 1 }),
'Horse Pass (cut lands from behind)': mv(17, 'h1', [[8, V(54, 26, -12, [30], [-38], [-30, 70], [26, 84], { tw: -54 })], [13, V(50, 32, -16, [34], [-46], [-38, 66], [34, 80], { tw: -66, pt: -26 })]], V(70, 16, -6, [28], [-64], [72, 119], [-22, 138], { tw: 60, pt: 24 }),
  [[0.14, V(68, 14, -5, [28], [-62], [74, 118], [-34, 146], { tw: 66, pt: 26 })], [0.6, V(64, 10, -2, [32], [-44], [44, 90], [-14, 90], { tw: 46 })]]),
'Boar Stomp Kick 2': mv(10, 'f1', [[5.5, V(74, 0, 2, [20, 56], [-8], [30, 102], [2, 96], { tw: 20 })]], V(76, -16, 14, [48, 123], [-12], [18, 106], [-6, 98], { tw: 30, pt: 36 }),
  [[0.14, V(75, -9, 8, [30, 76], [-12], [26, 102], [-10, 94], { tw: 34, pt: 24 })], [0.55, V(68, 3, 1, [30, 10], [-24], [32, 90], [-6, 88], { tw: 40 })]], { kick: 1 }),
'Rat Rear Kick': mv(13, 'f1', [[6, V(62, 16, -7, [2, 28], [-20], [20, 96], [30, 92], { tw: -46, pt: -34 })], [9.5, V(68, 18, -7, [0, 52], [-18], [6, 100], [28, 94], { tw: -66, pt: -54 })]], V(74, -21, 16, [50, 97], [-16], [-42, 76], [10, 99], { tw: -40, pt: -36 }),
  [[0.14, V(73, -10, 8, [28, 66], [-16], [-24, 80], [20, 98], { tw: -24 })], [0.55, V(66, 6, 0, [30, 4], [-28], [28, 84], [-6, 86], { tw: 30 })]], { kick: 1 }),
'Snake Strike': mv(10, 'h1 h2', [[5.5, V(50, 24, -10, [28], [-36], [-10, 74], [-18, 66], { tw: -30 })]], V(47, 40, -20, [40], [-44], [44, 55], [42, 62], { tw: 36 }),
  [[0.14, V(45, 41, -21, [40], [-44], [46, 52], [38, 62], { tw: 38 })], [0.55, V(54, 24, -10, [32], [-36], [30, 68], [2, 76], { tw: 38 })]], { cr: 1 }),
'Dog Bite Cut': mv(10, 'h1', [[5.5, V(52, 20, -8, [32], [-44], [-26, 88], [30, 86], { tw: -52 })]], V(57, 24, -9, [38], [-58], [58, 110], [6, 64], { tw: 56, pt: 22 }),
  [[0.14, V(53, 22, -8, [38], [-56], [66, 92], [-12, 66], { tw: 62 })], [0.55, V(58, 14, -4, [34], [-44], [40, 80], [-10, 78], { tw: 44 })]]),
'Rat Dash Kick': mv(3, 'f1 h1', [[1.6, V(44, 30, -14, [20, 8], [-30], [10, 80], [30, 80], { tw: 20 })]], V(44, 30, -14, [60], [-30], [56, 95], [49, 86], { tw: 20 }),
  [[0.2, V(44, 28, -12, [56], [-30], [54, 90], [30, 82], { tw: 20 })], [0.6, V(56, 16, -6, [32], [-32], [34, 80], [0, 84], { tw: 34 })]], { kick: 1 }),
'Ox Push': mv(4, 'h1', [[2.2, V(54, 26, -12, [30], [-42], [10, 90], [-6, 80], { tw: -30 })]], V(62, 24, -10, [34], [-56], [66, 111], [-15, 74], { tw: 40, pt: 20 }),
  [[0.14, V(59, 28, -12, [36], [-56], [70, 110], [-18, 72], { tw: 44 })], [0.55, V(62, 14, -4, [32], [-42], [42, 92], [-8, 82], { tw: 40 })]]),
'Dog Cross Cut': mv(17, 'h1', [[8, V(50, 26, -12, [32], [-44], [-28, 72], [28, 82], { tw: -54 })], [13, V(46, 30, -14, [34], [-50], [-36, 62], [32, 76], { tw: -64, pt: -24 })]], V(57, 18, -6, [38], [-58], [50, 123], [3, 64], { tw: 56, pt: 22 }),
  [[0.14, V(58, 10, -2, [38], [-56], [40, 142], [-14, 62], { tw: 64 })], [0.6, V(60, 9, -2, [34], [-44], [36, 100], [-10, 74], { tw: 46 })]]),
'Rat Low Sweep': mv(16, 'f1', [[7, V(34, 26, -12, [6, 8], [-30], [30, 52], [-26, 44], { tw: 40, pt: -20 })], [11.5, V(30, 20, -8, [-10, 8], [-28], [34, 46], [-32, 36], { tw: 50, pt: -36 })]], V(29, -34, 30, [68, 16], [-18], [-49, 5], [24, 68], { tw: -30, pt: 26 }),
  [[0.14, V(30, -26, 24, [58, 12], [-20], [-46, 5], [28, 66], { tw: -40, pt: 34 })], [0.55, V(44, 20, -8, [30], [-32], [28, 68], [-14, 68], { tw: 30 })]], { kick: 1, cr: 1 }),
'Rat Heel Drop': mv(21, 'f1', [[8, V(56, 4, 0, [20, 36], [-18], [30, 84], [-24, 76], { tw: 24 })], [15, V(61, -16, 13, [42, 116], [-14], [28, 84], [-32, 74], { tw: 30, pt: 36 })]], V(48, 27, -14, [54, 18], [-34], [-21, 74], [30, 66], { tw: -20 }),
  [[0.14, V(44, 28, -14, [52], [-36], [-24, 70], [30, 62], { tw: -26 })], [0.55, V(54, 17, -7, [34], [-34], [20, 76], [-8, 76], { tw: 24 })]], { kick: 1 }) };

/* ================= between the blows ================= */
const UP = ['t', 'c', 'hd', 'tw', 'pt', 'a1u', 'a1l', 'a2u', 'a2l'], GUARD = V(63, 7, 0, [27], [-31], [37, 119], [21, 99], { tw: 36 });
/* idle: nearly still; a slow breath and, rarely, the weight drawn back onto the rear leg */
const idle = fr => { const br = Math.sin(fr * 0.055), c = fr % 320, w = c < 70 ? Math.sin(Math.PI * c / 70) : 0; return V(65 + br * 0.7 - w * 2, 9 + br * 0.5 - w * 3, -2 + w * 3, [27], [-31], [31 - w * 2, 81 + br * 0.8], [-3 - w * 3, 87 + br * 0.5], { tw: 40 + w * 5, pt: -8 }); };
const LAND = V(42, 26, -13, [30], [-36], [34, 50], [-42, 60], { tw: 32 }), ST = new WeakMap();
const tail = (q, e) => { const f = e.f, m = R.mem(f), s = e.state; if (m.own == null || m.tOwn === m.own) { if (m.tOwn !== m.own || m.t0 == null) return null; }
  if (s !== 'stand' && s !== 'land') { if (s !== 'jump') { m.tOwn = m.own; m.t0 = null; } return null; }
  if (m.tOwn !== m.own) { m.tOwn = m.own; m.t0 = game.frame - m.own <= 45 && TAIL[m.lab] ? game.frame : null; m.tLab = m.lab; m.tFrom = m.last; }
  if (m.t0 == null) return null; const K = TAIL[m.tLab], d = game.frame - m.t0; if (d >= K[K.length - 1][0] || (s === 'stand' && d > 2 && f.crouchHeld)) { m.t0 = null; return null; }
  let i = 1; while (d >= K[i][0]) i++; const k = ss((d - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); let z = R.blendW(K[i - 1][1], K[i][1] || { ...idle(e.fr) }, k);
  if (m.tLab === 'Dragon Drop Kick' && d < 4 && m.tFrom) z = R.blendW(m.tFrom, z, ss((d + 1) / 5));
  z.hu = hipFor(z); return z; };
const stance = (q, e) => { const f = e.f, s = e.state; { const z = e.y > 0 ? null : tail(q, e); if (z) { ST.delete(f); return z; } } if (e.y > 0 || (s !== 'stand' && s !== 'walk' && s !== 'guard' && s !== 'blockstun') || (f.crouchHeld && s !== 'stand' && s !== 'walk')) { ST.delete(f); return q; }
  const kind = s === 'blockstun' ? 'guard' : s; let o = ST.get(f); const jolt = s === 'blockstun' ? Math.max(0, 7 - f.st) : 0; let r;
  if (kind === 'guard') { r = { ...q }; for (const n of UP) r[n] = GUARD[n] || 0; r.t -= jolt; r.hu = hipFor(r); } else r = { ...idle(e.fr) };
  if (!o || o.fr < game.frame - 2) ST.set(f, o = { kind, n0: -99, fr: game.frame, last: { ...r } });
  if (o.kind !== kind) { o.kind = kind; o.n0 = game.frame; o.from = o.last; }
  const k = (game.frame - o.n0 + 1) / 5; if (k < 1 && o.from) { r = R.blendW(o.from, r, ss(k)); r.hu = hipFor(r); }
  /* walking (the game calls it standing): short quiet steps on the balls of the feet; the foot on the floor stays where it is */
  if (kind === 'stand') { if (o.fr !== game.frame) { const dx = (f.x - (o.x == null ? f.x : o.x)) * f.facing; o.x = f.x; o.go = clamp((o.go || 0) + (Math.abs(dx) > 0.5 && Math.abs(dx) < 12 ? 0.25 : -0.25), 0, 1); if (o.go > 0) o.d = (o.d || 0) + dx; else o.d = 0; }
    if (o.go > 0) { r = { ...r, t: r.t + 3 * o.go, hu: hipFor(r) - 1.5 * o.go }; for (const [n, x, ph] of [['f1', 27, 0], ['f2', -31, 1]]) { let u = ((o.d / 24 + ph) % 2 + 2) % 2; const on = u < 1, k = on ? u : u - 1; R.place(r, n, x + (on ? 12 - 24 * k : -12 + 24 * ss(k)) * o.go, 4 + (on ? 0 : 9 * Math.sin(Math.PI * k)) * o.go, 1); } } }
  o.fr = game.frame; o.last = r;
  return r; };
/* a follow-up gets its own clock; the Decoy's answer is left as it was */
const pick = e => { const l = e.label; if (e.mv.kHits && e.id === 'kuroParry') return null; if (!M[l]) return null; const m = R.mem(e.f), rat = /^Rat (Low|Heel)/.test(l);
  if (m.lab !== l) { m.renF = null; m.as = l; if (rat && m.mv === e.mv) { if (e.t > 26) m.as = 'Rat Feint Sweep'; /* (nothing pressed: the same sweep goes on) */ else { m.renF = game.frame; m.renP = m.last; m.mv = null; } } m.lab = l; } return m.as; };
/* BACK TURNED for a moment (the dog's end, the rat's spin) and, after the hare, round to look at them: the drawing is mirrored, nothing else */
const turned = f => { const mv = f.move, e = f.lkE; if (f.state !== 'attack' || !mv || !e) return false; const d = e.t - e.end, l = mv.label || '';
  if (/Dog Cross Fang/.test(l)) return d > 2 && d <= 11; if (/^Rat (Feint|Low)/.test(l)) return d > 3 && d <= 9; if (/Moon Leap/.test(l)) return d > 1 && (other(f).x - f.x) * f.facing < 0; return false; };
let CUR = null; { const b = drawFighter; drawFighter = function (f) { const k = CUR; CUR = f && f.key === 'ninja' ? f : null; try { return b.apply(this, arguments); } finally { CUR = k; } }; }
{ const b = drawBody; drawBody = function (key, pose, x, y, face, hu, o) { if (CUR && key === 'ninja' && turned(CUR)) return b.call(this, key, pose, x, y, -face, hu, o); return b.apply(this, arguments); }; }
OPT.pick = pick; OPT.stance = stance; R.add(M);
})();
