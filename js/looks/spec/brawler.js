'use strict';
/* TETSU MOVES LIKE A MASTER (owner: no concept effects, 'attack with his own body and fist'; better poses and movement). DRAWING ONLY: his qi effects stay as they are, frames and hit boxes too.
   Every blow: sink and coil the other way, hold it loaded, rear leg - hips - torso - fist one after the other into the contact, a held line, a long held finish, a step back into the stance.
   MOVES[label] = { T: frame of the contact the keys were written for, at: contact = e.S + at, pre: [[frame, pose]], X: [[frame, pose, ease, lock]], fin: [[share of the recovery, pose]], run: upper body while a dash holds the clock, cr: ends low }.
   lock = the joint that is put exactly where the game has it (picture = hit area) while the blow is live. Poses are written in stage px: hip height, lean, head, feet, hands. */
(() => { const { clamp, mix, eo, ss, RAD } = LK, Z = 1.08, DOWN = 4.32;
const w = q => [q[0] / Z, (q[1] || 0) / Z];
const V = (H, t, hd, f1, f2, h1, h2, x) => { const p = SP.S(H / Z, t, hd, w(f1), w(f2), w(h1), w(h2), { tw: 0, pt: 0, ...(x || {}) }); p.hu = H / Z; return p; };
/* ---- angles: upper parts take the short way from the key before, lower parts keep the bend of their own elbow / knee ---- */
const LIMB = [['a1u', 'a1l', 1], ['a2u', 'a2l', 1], ['l1u', 'l1l', -1], ['l2u', 'l2l', -1]], OTHER = ['t', 'c', 'hd', 'tw', 'pt', 'hy', 'hu'];
const arm0 = a => { while (a < -135) a += 360; while (a >= 225) a -= 360; return a; }; // an arm swings through the front, never up behind the back
const n180 = a => ((a % 360) + 540) % 360 - 180;
const bend = (p, L) => { let b = n180((p[L[1]] || 0) - (p[L[0]] || 0)); if (L[2] > 0 && b < -40) b += 360; if (L[2] < 0 && b > 40) b -= 360; return b; };
const blendW = (a, b, k, kf) => { const r = { ...b }; for (const L of LIMB) { const q = kf ? kf(L[0]) : k, m = L[2] > 0 ? arm0 : n180, u = m(a[L[0]] || 0); r[L[0]] = mix(u, m(b[L[0]] || 0), q); r[L[1]] = r[L[0]] + mix(bend(a, L), bend(b, L), q); } for (const n of OTHER) { const x = n === 'hu' ? (a.hu == null ? hipFor(a) : a.hu) : a[n] || 0, y = n === 'hu' ? (b.hu == null ? hipFor(b) : b.hu) : b[n] || 0; r[n] = mix(x, y, kf ? kf(n) : k); } return r; };
/* ---- who moves first: rear leg and hips, then the torso, then the shoulders, last the striking hand ---- */
const LEAD = { l1u: 1.2, l2u: 1.7, hu: 1.5, pt: 1.5, t: 1, c: 1, tw: 0.7, hd: 0.2 };
const hit4 = k => Math.pow(k, 2.1), settle = k => 1 - Math.pow(1 - k, 2.2);
const at1 = (K, t) => { if (t <= K[0][0]) return [0, 0, 0]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return [i - 1, i, (K[i][2] || ss)((t - K[i - 1][0]) / Math.max(0.01, K[i][0] - K[i - 1][0]))]; return [K.length - 1, K.length - 1, 0]; };
const track = (K, t, m) => { const s1 = m.lead === '2' ? 'a2u' : 'a1u', P = K.map(k => ({ ...k[1] })); /* unwrap once along the keys */
  for (let i = 0; i < P.length; i++) for (const L of LIMB) { const b = bend(P[i], L); P[i][L[0]] = (L[2] > 0 ? arm0 : n180)(P[i][L[0]] || 0); P[i][L[1]] = b; }
  const v = (n, tt) => { const [i, j, k] = at1(K, tt); return mix(P[i][n] || 0, P[j][n] || 0, k); }, r = {}, g = Math.min(1, t / 4); // (nobody is ahead of himself on the first frame)
  for (const L of LIMB) { const d = LEAD[L[0]] != null ? LEAD[L[0]] : L[0] === s1 && !m.kick ? 0 : 0.8, dl = m.kick && L[0] === 'l1u' ? 0 : d; r[L[0]] = v(L[0], t + dl * g); r[L[1]] = r[L[0]] + v(L[1], t + dl * g); } for (const n of OTHER) r[n] = v(n, t + (LEAD[n] || 0) * g); return r; };
/* ---- put one joint on a point (stage px over his feet), the limb solves itself ---- */
const place = (q, n, X, Y, k) => { if (k <= 0) return; const J = solve(q), arm = n[0] === 'h', i = n[1], L = LIMB[(arm ? 0 : 2) + (i === '2' ? 1 : 0)], o = J[(arm ? 's' : 'p') + i], a = arm ? SEG.UA : SEG.TH, b = arm ? SEG.LA : SEG.SH, dx = X / Z - o[0], dy = Y / Z - q.hu - o[1], d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1, a + b - 0.1), g = Math.atan2(dx, -dy) / RAD, A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)) / RAD, B = Math.acos(clamp((b * b + d * d - a * a) / (2 * b * d), -1, 1)) / RAD, u = g - L[2] * A, f = L[2] * (A + B), u0 = q[L[0]], b0 = q[L[1]] - u0; q[L[0]] = u0 + n180(u - u0) * k; q[L[1]] = q[L[0]] + mix(b0, f, k); };

/* ================= the moves ================= */
const M = {
/* open palm: one straight line from the rear heel through the hip and the shoulder */
'Qi Drive Palm': { T: 16, pre: [[6, V(59, -7, 8, [46], [-26], [-14, 82], [48, 118], { tw: -60, pt: -25 })], [12, V(53, -12, 11, [56], [-18], [-22, 74], [52, 113], { tw: -76, pt: -35 })]],
  X: [[16, V(50, 36, -20, [52], [-64, 4], [81, 112], [-12, 68], { tw: 76, pt: 32 }), hit4, 'h1']], run: V(56, 26, -14, [40], [-40], [-8, 84], [42, 106], { tw: -40 }),
  fin: [[0.12, V(47, 39, -22, [53], [-64, 4], [82, 107], [-14, 66], { tw: 80, pt: 34 }), settle], [0.4, V(61, 10, -2, [40], [-54], [60, 112], [-8, 84], { tw: 55, pt: 20 })], [0.66, V(63, 7, 0, [39], [-52], [58, 109], [-8, 86], { tw: 48, pt: 16 })]] },
/* coil, full stretch in the air, all his weight behind the fist; then the front foot drives through */
'Meteor Fist': { T: 16, T2: 25, air: 1, pre: [[5, V(60, 14, -8, [28], [-28], [-24, 80], [36, 90], { tw: -48 })], [11, V(50, 26, -16, [24], [-20], [-36, 82], [32, 78], { tw: -66 })], [14, V(80, 0, 4, [12, 4], [-22, 9], [-24, 146], [36, 138], { tw: -40 }), hit4]],
  X: [[16, V(62, 30, -18, [34, 24], [-58, 20], [62, 117], [-12, 84], { tw: 74, pt: 25 }), hit4, 'h1'], [18, V(45, 36, -20, [46], [-60, 4], [60, 100], [-18, 72], { tw: 74, pt: 25 }), settle], [21.5, V(47, 26, -14, [44], [-50, 2], [46, 92], [-6, 78], { tw: 30 })], [25, V(76, -13, 11, [47, 64], [-20], [-4, 92], [30, 118], { tw: -35, pt: 25 }), hit4, 'f1']],
  fly: [[0, V(79, -3, 6, [10, 10], [-26, 12], [-26, 150], [38, 134], { tw: -50 })], [2.2, V(66, -13, 12, [32, 42], [-36, 4], [-34, 148], [46, 128], { tw: -66 })], [4, V(66, -2, 6, [34, 36], [-46, 10], [-24, 156], [52, 116], { tw: -50 })]],
  fin: [[0.16, V(50, 16, -8, [48], [-42], [18, 94], [48, 102], { tw: -20 }), ss], [0.38, V(61, 5, 0, [38], [-54], [-6, 84], [54, 116], { tw: -45, pt: -20 })], [0.68, V(63, 4, 0, [37], [-52], [-5, 86], [52, 114], { tw: -40, pt: -18 })]] },
/* he seizes the air, bends like a bow, and throws his whole body at them: the arms go back as the head goes in */
'Iron Brow': { T: 14, at: 0, pre: [[4.5, V(60, -12, 8, [40], [-36], [48, 122], [42, 110], { tw: 10 })], [9, V(54, -23, 13, [54], [-16], [50, 120], [42, 108], { tw: 0 })], [11.5, V(54, 8, 4, [54, 10], [-54, 4], [38, 104], [28, 98]), k => k * k]],
  X: [[14, V(49, 59, 4, [44], [-64, 4], [4, 64], [-8, 72]), hit4]],
  fin: [[0.07, V(46, 64, 2, [45], [-66, 5], [-2, 62], [-14, 70]), settle], [0.26, V(50, 42, -14, [45], [-56, 2], [6, 62], [-6, 66])], [0.46, V(62, 2, 3, [38], [-52], [12, 82], [-12, 84])], [0.74, V(65, 0, 3, [37], [-48], [13, 85], [-11, 87])]] },
/* the body as one ram: shoulder in front, both forearms locked on the chest */
'Shoulder Charge': { T: 16, T2: 30, pre: [[4.5, V(58, 16, -8, [30], [-34], [2, 88], [40, 108], { tw: -50 })], [10, V(50, 32, -20, [22], [-24, 3], [-16, 76], [46, 90], { tw: -64 })], [13, V(52, 42, -28, [52, 8], [-58, 4], [36, 80], [48, 88], { tw: 20 }), k => k * k]],
  X: [[16, V(48, 56, -34, [44], [-64, 4], [76, 95], [58, 96], { tw: 62, pt: 25 }), hit4, 'h1 h2'], [26.5, V(53, 32, -18, [26, 5], [-50, 2], [58, 92], [46, 92], { tw: 30 }), ss], [30, V(48, 48, -28, [56], [-64, 4], [90, 82], [49, 92], { tw: 66, pt: 28 }), hit4]], run: V(53, 43, -28, [40], [-40], [52, 84], [50, 92], { tw: 40 }),
  fin: [[0.12, V(48, 44, -26, [54], [-62, 4], [84, 82], [44, 88], { tw: 66 }), settle], [0.42, V(61, 10, -3, [40], [-54], [54, 104], [4, 86], { tw: 50, pt: 20 })], [0.7, V(63, 7, -1, [38], [-51], [53, 105], [5, 88], { tw: 42, pt: 16 })]] },
/* calm: the open hands draw one circle, nothing else moves much */
'Push Parry': { T: 8, pre: [[2.6, V(68, 2, 2, [34], [-38], [30, 90], [40, 122], { tw: -25 })], [5, V(63, -3, 4, [36], [-44], [50, 82], [30, 112], { tw: 5 })]],
  X: [[8, V(63, 2, 2, [38], [-53], [67, 112], [25, 84], { tw: 35, pt: 15 }), ss, 'h1']], fin: [[0.35, V(63, 1, 2, [37], [-46], [58, 132], [22, 88], { tw: 25 })], [0.7, V(67, 3, 0, [35], [-40], [40, 130], [26, 94], { tw: 8 })]] },
/* the hands gather at the rear hip, the whole back opens, then he breathes out */
'Qi Wave': { T: 19, pre: [[7, V(60, -2, 5, [42], [-38], [-8, 90], [-14, 80], { tw: -66, pt: -28 })], [15, V(54, -10, 10, [54], [-30], [-26, 80], [-30, 70], { tw: -84, pt: -40 })]],
  X: [[19, V(50, 37, -20, [47], [-63, 4], [79, 102], [67, 100], { tw: 8 }), hit4, 'h1 h2']],
  fin: [[0.14, V(47, 38, -20, [48], [-63, 4], [80, 98], [70, 96], { tw: 8 }), settle], [0.42, V(59, 12, -3, [42], [-56], [60, 108], [54, 98])], [0.68, V(62, 4, 1, [42], [-42], [46, 82], [36, 78])]] },
/* high knee, arms open, then he drops his whole weight into the heel and stays there */
'Earth Stomp': { T: 17, kick: 1, pre: [[4.5, V(58, 14, -6, [25], [-30], [26, 72], [6, 70])], [9.5, V(79, -7, 7, [28, 66], [-12], [42, 128], [-34, 112], { tw: 10 })], [13.5, V(82, -13, 11, [28, 78], [-8], [42, 142], [-40, 122], { tw: 14 })]],
  X: [[17, V(58, 8, -3, [48], [-55], [40, 80], [-34, 80]), hit4]],
  fin: [[0.1, V(50, 13, -6, [52], [-62, 3], [42, 66], [-36, 68]), settle], [0.32, V(55, 7, -2, [50], [-58], [44, 74], [-34, 74])], [0.62, V(56, 6, -1, [50], [-57], [44, 76], [-33, 76])]] },
/* the hips throw the arm: half a turn, the other arm comes round, half a turn back */
'Cyclone Lariat': { T: 19, T2: 33, whole: 1, pre: [[6, V(66, 2, 2, [35], [-34], [-48, 112], [46, 118], { tw: -66, pt: -30 })], [14, V(56, -5, 6, [48], [-24], [-66, 108], [50, 110], { tw: -86, pt: -50 })], [17, V(56, 2, 2, [44, 6], [-40], [6, 104], [14, 106], { tw: 0 }), k => k * k]],
  X: [[19, V(59, 4, 0, [40], [-54], [50, 110], [-44, 104], { tw: 18, pt: 42 }), k => k, 'h1'], [29, V(57, 6, -1, [41], [-56], [50, 110], [-48, 100], { tw: 26, pt: 46 }), null, 'h1'], [31, V(60, 6, 0, [6, 12], [-14], [10, 102], [4, 106], { tw: 0 }), k => k * k], [33, V(60, 4, 0, [-52], [38], [-54, 104], [40, 110], { tw: -10, pt: -42 }), settle, 'h2'], [42, V(58, 5, 0, [-54], [39], [-54, 98], [40, 108], { tw: -16, pt: -46 }), null, 'h2']],
  fin: [[0.2, V(57, 6, 0, [-54], [40], [-50, 92], [50, 104], { tw: -24, pt: -46 }), settle], [0.5, V(61, 3, 1, [-50], [38], [-40, 92], [54, 110], { tw: -24, pt: -40 })], [0.72, V(68, 3, 1, [2, 14], [2], [16, 96], [24, 104], { tw: 0 })]] },
/* a spiral out of the floor: knee, hip, shoulder, fist, up on the toes */
'Rising Fist': { T: 16, soon: 1, pre: [[4.5, V(58, 16, -8, [28], [-28], [0, 64], [46, 94], { tw: -56, pt: -25 })], [12, V(47, 27, -15, [24], [-20], [-8, 46], [50, 80], { tw: -80, pt: -45 })]],
  X: [[16, V(76, 5, 5, [23], [-24, 5], [46, 126], [-4, 86], { tw: 74, pt: 40 }), hit4]],
  fin: [[0.14, V(82, -6, 9, [15, 3], [-16, 3], [40, 150], [-12, 82], { tw: 84, pt: 46 }), settle], [0.44, V(81, -5, 9, [16, 2], [-17, 2], [40, 147], [-11, 83], { tw: 80, pt: 42 })], [0.68, V(60, 8, -2, [30], [-34], [46, 110], [0, 84], { tw: 40 })]] },
/* ---- plain blows ---- */
'Qi Jab': { T: 8, pre: [[3, V(66, -1, 3, [33], [-36], [12, 104], [36, 114], { tw: -48 })], [4.6, V(64, -2, 4, [35], [-37], [8, 102], [38, 113], { tw: -56 })]], X: [[8, V(62, 14, -7, [43], [-47, 4], [70, 114], [-2, 90], { tw: 74, pt: 25 }), hit4, 'h1']],
  fin: [[0.14, V(60, 15, -7, [44], [-48, 4], [71, 111], [-4, 88], { tw: 80, pt: 28 }), settle], [0.45, V(65, 8, -2, [40], [-42], [57, 111], [6, 94], { tw: 40, pt: 14 })]] },
'Qi Palm': { T: 12, pre: [[4.5, V(62, -6, 7, [36], [-37], [-8, 96], [48, 116], { tw: -62, pt: -25 })], [8, V(58, -9, 9, [48], [-26], [-15, 90], [50, 113], { tw: -76, pt: -35 })]], X: [[12, V(55, 22, -12, [48], [-60, 4], [74, 114], [-10, 78], { tw: 78, pt: 34 }), hit4, 'h1']],
  fin: [[0.12, V(52, 25, -13, [49], [-60, 4], [76, 110], [-12, 76], { tw: 84, pt: 36 }), settle], [0.45, V(63, 9, -2, [40], [-51], [62, 112], [-4, 84], { tw: 55, pt: 20 })]] },
'Quick Kick': { T: 8, kick: 1, pre: [[3, V(76, 4, 1, [24, 40], [-16], [34, 114], [24, 104])], [4.8, V(80, -5, 6, [30, 64], [-9], [30, 114], [12, 104], { pt: 20 })]], X: [[8, V(83, -17, 13, [71, 113], [-6], [16, 116], [-26, 100], { pt: 45, tw: -20 }), hit4, 'f1']],
  fin: [[0.22, V(81, -9, 8, [38, 72], [-9], [26, 116], [-8, 102], { pt: 20 }), settle], [0.42, V(64, 8, -2, [44], [-34], [40, 110], [16, 98])]] },
'Axe Kick': { T: 12, kick: 1, pre: [[4, V(74, 6, 0, [22, 44], [-18], [34, 106], [14, 98])], [8.5, V(83, -22, 16, [36, 152], [-4], [20, 112], [-40, 104], { pt: 30, tw: -20 }), k => k * k]], X: [[12, V(82, -12, 10, [68, 116], [-7], [24, 110], [-38, 96], { pt: 40, tw: -25 }), hit4]],
  fin: [[0.2, V(50, 16, -8, [52], [-46], [30, 78], [-14, 74]), k => k * k], [0.5, V(58, 12, -5, [46], [-55], [40, 92], [-6, 80])]] },
'Low Jab': { T: 8, cr: 1, pre: [[3, V(48, 14, -6, [32], [-30], [4, 66], [42, 86], { tw: -52 })], [4.6, V(45, 14, -6, [34], [-31], [0, 62], [43, 84], { tw: -62 })]], X: [[8, V(42, 42, -24, [43], [-48, 3], [62, 36], [-4, 62], { tw: 66, pt: 25 }), hit4]],
  fin: [[0.16, V(40, 44, -25, [44], [-49, 3], [64, 32], [-6, 60], { tw: 72, pt: 28 }), settle], [0.5, V(45, 26, -13, [38], [-38], [54, 66], [8, 72], { tw: 30 })]] },
'Low Kick': { T: 8, cr: 1, kick: 1, pre: [[3, V(48, 8, -2, [18, 16], [-20], [34, 86], [22, 80])], [4.8, V(47, 0, 3, [16, 22], [-20], [28, 86], [8, 80], { pt: 20 })]], X: [[8, V(43, -12, 11, [52, 12], [-24], [16, 86], [-30, 66], { pt: 45, tw: -20 }), hit4]],
  fin: [[0.18, V(46, -4, 5, [28, 14], [-23], [26, 86], [-10, 74], { pt: 20 }), settle], [0.5, V(48, 14, -5, [32], [-28], [42, 90], [22, 80])]] },
'Qi Sweep': { T: 12, cr: 1, kick: 1, pre: [[4.5, V(52, 14, -6, [24], [-24], [44, 88], [14, 76], { tw: 40, pt: -20 })], [8, V(47, 20, -9, [2, 10], [-14], [50, 76], [24, 70], { tw: 60, pt: -45 })]], X: [[12, V(45, -14, 12, [62, 12], [-16], [6, 80], [-42, 60], { tw: -45, pt: 45 }), hit4]],
  fin: [[0.18, V(46, -16, 13, [58, 24], [-15], [0, 82], [-46, 66], { tw: -60, pt: 55 }), settle], [0.4, V(48, -4, 5, [38, 10], [-18], [24, 86], [-24, 74], { tw: -20, pt: 20 })], [0.62, V(50, 14, -5, [34], [-28], [46, 94], [26, 84])]] },
/* ---- strings ---- */
'Twin Qi Jab': { T: 10, lead: '2', pre: [[3, V(63, 8, -2, [40], [-42], [52, 108], [-8, 94], { tw: 60, pt: 20 })], [6, V(60, 6, -1, [41], [-43], [46, 108], [-14, 92], { tw: 72, pt: 28 })]], X: [[10, V(59, 22, -12, [44], [-54, 6], [2, 90], [66, 120], { tw: -76, pt: -40 }), hit4, 'h2']],
  fin: [[0.16, V(57, 24, -13, [45], [-54, 6], [0, 88], [69, 115], { tw: -82, pt: -44 }), settle], [0.45, V(63, 10, -3, [41], [-44], [16, 98], [54, 112], { tw: -45, pt: -20 })]] },
'Qi Palm Thrust': { T: 12, pre: [[4, V(60, 0, 3, [38], [-38], [2, 86], [-4, 78], { tw: -48 })], [8, V(53, -5, 7, [50], [-24], [-8, 78], [-14, 70], { tw: -64, pt: -25 })]], X: [[12, V(53, 19, -9, [46], [-60, 4], [54, 102], [50, 90], { tw: 10 }), hit4]],
  fin: [[0.12, V(49, 24, -12, [48], [-61, 4], [64, 100], [60, 88], { tw: 10 }), settle], [0.4, V(60, 9, -2, [41], [-54], [58, 106], [52, 94])], [0.68, V(60, 5, 0, [42], [-43], [48, 90], [40, 82])]] },
'Rising Upper': { T: 15, pre: [[5, V(58, 15, -8, [30], [-28], [-2, 66], [46, 104], { tw: -60, pt: -25 })], [11, V(48, 26, -14, [24], [-20], [-8, 50], [48, 90], { tw: -80, pt: -42 })]], X: [[15, V(77, 2, 6, [26], [-28, 6], [45, 130], [-4, 88], { tw: 76, pt: 40 }), hit4, 'h1']],
  fin: [[0.14, V(82, -7, 10, [16, 3], [-18, 3], [36, 165], [-12, 84], { tw: 84, pt: 44 }), settle], [0.44, V(81, -6, 9, [17, 2], [-19, 2], [35, 161], [-11, 85], { tw: 80, pt: 42 })], [0.68, V(62, 7, -1, [34], [-36], [48, 114], [0, 88], { tw: 40 })]] },
'Stamping Kick': { T: 15, kick: 1, pre: [[5, V(74, 8, -2, [24, 40], [-16], [36, 106], [16, 98])], [11, V(80, -12, 10, [24, 88], [-8], [32, 116], [-6, 106], { pt: 25 })]], X: [[15, V(78, -24, 17, [72, 94], [-14], [6, 108], [-40, 92], { pt: 55, tw: -25 }), hit4, 'f1']],
  fin: [[0.12, V(76, -26, 18, [74, 90], [-15], [4, 106], [-44, 90], { pt: 55, tw: -25 }), settle], [0.3, V(48, 15, -8, [54], [-48], [34, 74], [-18, 74]), k => k * k], [0.62, V(57, 11, -5, [47], [-56], [40, 90], [-8, 80])]] },
'Iron Elbow': { T: 15, pre: [[5, V(62, -2, 4, [36], [-38], [20, 116], [46, 110], { tw: -50 })], [11, V(55, -10, 10, [50], [-24], [8, 118], [48, 106], { tw: -76, pt: -35 })]], X: [[15, V(51, 30, -15, [48], [-63, 5], [43, 132], [2, 78], { tw: 80, pt: 34 }), hit4, 'h1']],
  fin: [[0.14, V(47, 34, -18, [50], [-64, 5], [46, 126], [-2, 74], { tw: 86, pt: 38 }), settle], [0.45, V(60, 11, -3, [42], [-54], [40, 130], [-2, 82], { tw: 60, pt: 20 })], [0.7, V(60, 7, -1, [42], [-42], [44, 120], [4, 86], { tw: 35 })]] },
'Quick Kick 2': { T: 10, kick: 1, pre: [[3, V(70, 8, -2, [18, 26], [-20], [40, 110], [22, 102], { tw: 20 })], [6, V(79, 6, 0, [6, 58], [-10], [44, 114], [22, 106], { tw: 35, pt: -20 })]], X: [[10, V(83, -20, 15, [60, 122], [-8], [-14, 100], [30, 118], { pt: 65, tw: -60 }), hit4, 'f1']],
  fin: [[0.18, V(82, -22, 16, [58, 124], [-7], [-22, 96], [30, 116], { pt: 70, tw: -65 }), settle], [0.32, V(78, -6, 6, [34, 60], [-12], [12, 104], [30, 112], { pt: 20 })], [0.52, V(60, 9, -3, [44], [-38], [40, 104], [16, 94])]] },
'Heel Smash': { T: 13, kick: 1, pre: [[4, V(72, 8, -2, [22, 40], [-20], [38, 104], [18, 96])], [9.5, V(83, -24, 17, [30, 154], [-4], [18, 110], [-42, 106], { pt: 30, tw: -20 }), k => k * k]], X: [[13, V(77, -8, 7, [58, 94], [-14], [24, 104], [-36, 92], { pt: 40, tw: -25 }), hit4, 'f1']],
  fin: [[0.12, V(48, 20, -11, [54], [-48], [30, 72], [-20, 70]), k => k * k], [0.4, V(46, 18, -9, [54], [-50], [34, 74], [-16, 70])], [0.66, V(57, 11, -5, [47], [-56], [40, 90], [-8, 76])]] },
'Kick-Palm Burst': { T: 13, kick: 1, pre: [[4, V(66, 8, -2, [28, 10], [-26], [8, 100], [44, 112], { tw: -40 })], [9, V(78, -6, 7, [28, 74], [-12], [-14, 104], [44, 114], { tw: -66, pt: -10 })]], X: [[13, V(82, -15, 13, [62, 108], [-10], [44, 126], [-32, 100], { pt: 45, tw: 45 }), hit4, 'f1']],
  fin: [[0.2, V(53, 30, -16, [52], [-60, 3], [76, 108], [-12, 72], { tw: 80, pt: 34 }), k => k * k], [0.5, V(61, 10, -2, [41], [-54], [60, 112], [-8, 86], { tw: 55, pt: 20 })]] },
'Crescent Heel (overhead)': { T: 17, kick: 1, pre: [[5, V(66, 12, -4, [16, 30], [-24], [38, 98], [12, 90], { tw: 25 })], [10, V(83, -24, 17, [28, 155], [-4], [14, 112], [-42, 108], { pt: 30, tw: -20 }), k => k * k], [13, V(83, -26, 18, [24, 157], [-4], [12, 114], [-44, 110], { pt: 32, tw: -22 })]], X: [[17, V(74, 0, 2, [62, 70], [-18], [28, 100], [-34, 88], { pt: 40, tw: -25 }), hit4, 'f1']],
  fin: [[0.1, V(46, 22, -12, [54], [-50], [30, 66], [-22, 66]), k => k * k], [0.36, V(44, 20, -11, [55], [-52], [34, 68], [-18, 66])], [0.66, V(56, 12, -5, [47], [-57], [40, 88], [-8, 76])]] } };
const LOW = V(50, 18, -7, [30], [-28], [50, 100], [36, 88]), REST = V(74, 7, 0, [33], [-34], [43, 117], [28, 104]);

/* ================= playing them ================= */
/* what was drawn last (for starting a blow from the picture before it, and for leaving one without a jump). Drawing memory only. */
const MEM = new WeakMap(), mem = f => { let m = MEM.get(f); if (!m) MEM.set(f, m = { fr: -9, last: null, prev: null, mv: null }); return m; };
const tick0 = (m, e) => { const fr = game.frame; if (m.fr === fr) return; m.gap = fr - m.fr; if (m.gap < 0) m.gap = 99; m.fr = fr; m.prev = m.gap <= 6 ? m.last : null; if (e.mv !== m.mv) { m.mv = e.mv; m.st = m.prev; m.S = e.S; m.t = -1; m.held = 0; m.run = 0; m.hit = 0; m.up = null; }
  m.held = e.t === m.t && !(e.hit > 0 && e.hit < 3) ? m.held + 1 : 0; m.t = e.t; m.run = clamp(m.run + (m.held > 1 && e.y <= 4 && Math.abs(e.X - (m.X == null ? e.X : m.X)) > 5 ? 0.34 : -0.34), 0, 1); m.X = e.X; if (e.y > 4 && m.up == null) m.up = fr; if (e.hit > 0) m.hit = e.t; else m.hitT = null; };
/* a low run under the held upper body: the foot on the floor stays where it is */
const legs = (q, d, k) => { const R = 76, st = u => { u = ((u % 2) + 2) % 2; return u < 1 ? [40 - R * u, 0] : [-36 + R * ss(u - 1), 24 * Math.sin(Math.PI * (u - 1))]; }, a = st(d / R), b = st(d / R + 1); place(q, 'f1', a[0], a[1] + DOWN, k); place(q, 'f2', b[0], b[1] + DOWN, k); };
const play = (e, p, K) => { const f = e.f, m = mem(f), at = K.at == null ? 1 : K.at, T = Math.max(3, m.S + at), s = T / K.T, end = Math.max(T + 1, e.end), t = e.t; tick0(m, e); if (t <= T + 1 && f.ltL && f.ltL.mv === e.mv) f.ltL.j = null; /* (his qi settles on the hand that strikes, not on the one that sights) */ const st = m.st || { ...p, hu: hipFor(p) };
  const rest = K.cr ? LOW : m.idle || REST, X = K.X.map(x => [x[0] + (T - K.T), x[1], x[2], x[3]]), last = X[X.length - 1], got = e.hit > 0 && (!K.T2 || t >= K.T2 + T - K.T) && !K.whole;
  if (got && m.hitT == null) m.hitT = t; const fs = got ? Math.max(last[0] + 0.5, Math.min(end, m.hitT + (K.soon ? 0.5 : 3))) : Math.max(end, last[0] + 1), L = Math.max(7, e.end + e.rc - fs);
  const hold = { ...last[1] }; hold.t += 2; hold.hu -= 1.5; hold[K.lead === '2' ? 'a1u' : 'a2u'] -= 4;
  let keys = [[0, st]].concat(K.pre.map(k => [k[0] * s, k[1], k[2]]), X.map(x => [x[0], x[1], x[2]])); if (fs - last[0] > 2) keys.push([fs, hold]); keys = keys.concat(L < 13 && K.fin.length > 1 ? [[fs + 6, K.fin[1][1], ss], [fs + 16, rest]] /* (cut short: the stance takes over) */ : K.fin.map(k => [fs + k[0] * L, k[1], k[2]]), [[fs + L - 1, rest]]).filter((k, i, a) => !i || k[0] > a[i - 1][0]);
  let q;
  if (K.air && e.y > 4 && t <= T) { const n = game.frame - (m.up == null ? game.frame : m.up); q = track(K.fly.concat([[6, X[0][1], hit4]]), t >= T ? 6.01 : Math.min(n, 5.6), { lead: '9' }); }
  else q = track(keys, K.air && e.y > 4 ? T : t, K);
  if (K.run && m.run > 0) { const c = { ...q }; const r = blendW(q, K.run, ss(m.run)); q = r; legs(q, -e.x0, ss(m.run)); }
  /* stepping back into the stance: the rear foot is lifted, not dragged */
  const kr = (t - (fs + K.fin[K.fin.length - 1][0] * L)) / Math.max(1, L * (1 - K.fin[K.fin.length - 1][0])); if (kr > 0 && kr < 1 && !K.cr) { const z = Math.sin(Math.PI * kr); q.l2u += 9 * z; q.l2l -= 13 * z; }
  if (e.y > 10) q.hu = Math.max(q.hu, hipFor(q) - e.y / Z); else q.hu = hipFor(q) - Math.max(0, e.y) / Z;
  /* the striking joint sits exactly where the game has it */
  let lk = null; for (const x of X) if (t >= x[0]) lk = x; if (lk && lk[3] && t < end && t < fs + 0.6) { const J = lkJ(f, p, e.y > 0 ? f.hipUp : hipFor(p)); for (const n of lk[3].split(' ')) place(q, n, J[n][0], J[n][1] - e.y, 1); }
  m.last = q; return q; };
/* Iron Brow carries its own pose table further inside (js/armor-break-looks.js): this one replaces it */
if (typeof ablPose === 'function') { const b = ablPose; ablPose = function (f) { return f && f.key === 'brawler' && f.move && f.move.label === 'Iron Brow' ? null : b.apply(this, arguments); }; }
const KS = {}; for (const n of Object.keys(M)) KS[n] = { keep: true, pose: (e, p) => play(e, p, M[n]) };
try { for (const n of Object.keys(M)) if (TELL_MOVE.brawler[n] != null) TELL_MOVE.brawler[n] = ''; TELL_MOVE.brawler['Iron Brow'] = ''; } catch (x) {} /* (the older wind-up shapes would sit on top) */
SP.add('brawler', l => M[l] ? l : null, KS);
/* leaving a blow: the stance takes over from the picture that was there (not when he is hit: that snaps on purpose) */
{ const b = LOOK.brawler.pose, OK = { stand: 1, crouch: 1, guard: 1, blockstun: 1, walk: 1, attack: 1, recover: 1 }; LOOK.brawler.pose = function (e, p) { const f = e.f, m = mem(f), mine = !!(e.mv && !e.sup && !e.mv.lv1 && M[e.label]); if (mine) { m.own = game.frame; m.n0 = null; return b.apply(this, arguments); }
  const q = b.apply(this, arguments) || p; if (m.fr !== game.frame) { const from = m.own === m.fr && game.frame - m.fr <= 3 ? m.last : null; tick0(m, e); if (from && OK[f.state] && e.y <= 4) { m.n0 = game.frame; m.off = from; } }
  let r = q; if (m.n0 != null) { const k = (game.frame - m.n0 + 1) / 8; if (k >= 1 || !OK[f.state] || e.y > 4) m.n0 = null; else { r = blendW(m.off, { ...q, hu: q.hu == null ? hipFor(q) : q.hu }, ss(k)); r.hu = hipFor(r); } }
  if (f.state === 'stand' && m.n0 == null && e.y <= 0) m.idle = { ...q, hu: hipFor(q) }; m.last = r; return r; }; }
})();
