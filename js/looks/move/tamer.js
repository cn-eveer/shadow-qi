'use strict';
/* URU MOVES LIKE A WILD KID (1.8.8, owner: 'a prehistoric person, not professional, a wild person, but boyish'). DRAWING ONLY: spear, clothes, colours, effects, frames and hit boxes stay.
   He squats on his heels with the spear over his shoulder like a stick, bounces, sniffs, scratches. A blow takes his whole body, goes too far, and he catches himself on one hand, grinning.
   With his animals he does what they do, half a beat late: stamps with Don, claws with Garu, arms like wings with Sora. (How the animals themselves move: js/looks/spec/tamer.js.)
   sp = angle of the spear (degrees over 'forward'), sl = how far it is pushed through his hands, oh = 1: only the front hand holds it, -1: only the rear hand. */
(() => { const { clamp, mix, ss, eo } = LK, sn = Math.sin;
const hit = k => Math.pow(k, 2.1), out = k => 1 - Math.pow(1 - k, 2.2);
/* ================= between the blows ================= */
const stance = (q, e, m, V) => { const f = e.f, s = e.state, t = e.fr + (f.p === 2 ? 71 : 0); if (e.mv || e.y > 4 || !['stand', 'walk', 'crouch', 'guard', 'blockstun'].includes(s)) return q;
  if (s === 'guard' || s === 'blockstun') { if (f.crouching || q.t > 10) return q; const k = s === 'blockstun' ? Math.exp(-e.st / 5) : 0, b = sn(t * 0.16) * 0.8; return W(51 + b - 4 * k, 9 - 9 * k, 4, [25], [-31], [36 - 7 * k, 98 + b], [31 - 7 * k, 72 + b], 82 + 5 * k, 0, 0); } // hunched behind the shaft, looking past it
  const c = t % 260, br = sn(t * 0.09);
  if (s === 'crouch') { const w = sn(t * 0.13); return W(29 + br, 26, -12, [25], [-13, 4], [23, 63 + br], [40, 7], 137 + w * 2, 0, 1); } // on his heels, knuckles on the floor
  /* standing: two small bounces, a rest; now and then he sniffs the air or scratches his ribs */
  const u = (t % 52) / 52, hop = u < 0.44 ? Math.abs(sn(u / 0.22 * 3.1416)) : 0, sniff = ss((c - 96) / 12) * (1 - ss((c - 138) / 14)), scr = ss((c - 188) / 14) * (1 - ss((c - 232) / 14)), jig = scr * sn(t * 0.95), nose = sniff * Math.max(0, sn(t * 0.42));
  const H = 47 + hop * 4.2 + br * 0.6, st = W(H, 27 - sniff * 9 + scr * 5, -13 - sniff * 11 - nose * 5 + scr * 9, [21, hop * 1.6], [-24, 3 + hop * 2.4], [29, 76 + hop * 3.4 + br], [mix(29, 5, scr) + jig * 3.5, mix(47, 66, scr) + hop * 3 + jig * 4.5], 139 - hop * 5 + br * 2, 0, 1);
  const go = s === 'walk' || Math.abs(e.vx) > 0.4 ? 1 : 0; if (m.wf !== e.fr) { m.wk = clamp((e.fr - m.wf < 4 ? m.wk || 0 : 0) + (go ? 0.22 : -0.22), 0, 1); m.wf = e.fr; } if (!m.wk) return st;
  /* walking: a loose bouncing lope, the free arm swings; the foot on the floor stays where it is */
  const L = 44, D = f.x * f.facing / L, foot = d => { const v = ((d % 2) + 2) % 2; return v < 1 ? [23 - L * v, 0] : [23 - L + L * ss(v - 1), 13 * sn((v - 1) * 3.1416)]; }, w = sn(D * 3.1416), b2 = Math.abs(sn(D * 3.1416)), lope = W(50 + 5 * b2, 20 - 4 * b2, -9, foot(D), foot(D + 1), [30 + 2 * w, 79 + 4 * b2], [4 - 25 * w, 57 + 3 * b2 + 4 * Math.abs(w)], 141 - 7 * b2, 0, 1);
  return m.wk >= 1 ? lope : { ...A.blendW(st, lope, ss(m.wk)), sp: mix(st.sp, lope.sp, m.wk), sl: 0, oh: 1 }; };
const own = (q, e, p) => { const z = e.t - e.end; if (e.t <= e.S || z >= 5) return q; if (z > 0) { const k = 1 - ss(z / 5), J = own.J; if (J && own.mv === e.mv) { A.place(q, 'h1', J.h1[0], J.h1[1], k); A.place(q, 'h2', J.h2[0], J.h2[1], k); } return q; } const a = e.t - e.S, J = lkJ(e.f, p, hipFor(p)); q.t += 1.5 + 5 * Math.min(1, a / 10) + 1.6 * sn(a * 0.9); q.hd -= 3; q.hu = hipFor(q); q.sp = p.sp; q.sl = p.sl; q.oh = 0; A.place(q, 'h1', J.h1[0], J.h1[1] - e.y, 1); A.place(q, 'h2', J.h2[0], J.h2[1] - e.y, 1); own.J = J; own.mv = e.mv; return q; }; // (his own blows: hands and spear are exactly where the hit area is, the body goes on sinking into it)
const A = MO.make('tamer', { props: ['sp', 'sl', 'oh'], lead: { sp: 0.3, sl: 0, oh: 0.5, hd: 0.6 }, out: 9, stance: (q, e, m) => stance(q, e, m), pick: e => { const l = e.label || ''; if (M[l]) return l; if (e.y > 6 || /^(Air|Sora)/.test(l) || !e.mv || !(e.mv.inString || e.mv.normal)) return null; return /Garu/.test(l) ? (/Bite/.test(l) ? 'Garu: Low Bite' : 'Garu: Claw Swipe') : /Don/.test(l) ? (/Upper/.test(l) ? 'Don: Tusk Uppercut' : 'Don: Tusk Thrust') : /Butt|Shin/.test(l) ? (e.mv.crouch ? 'Shin Jab' : 'Butt Jab') : /Thrust/.test(l) ? (e.mv.crouch ? 'Low Thrust' : 'Short Thrust') : null; } });
const W = (H, t, hd, f1, f2, h1, h2, sp, sl, oh, x) => A.V(H, t, hd, f1, f2, h1, h2, { sp, sl: sl || 0, oh: oh || 0, ...(x || {}) });
/* ================= the blows ================= */
const M = {
/* a poke with all of him behind it: he runs into his own thrust and has to hop after it */
'Short Thrust': { T: 8, pre: [[3, W(48, 6, 2, [18, 5], [-26], [18, 84], [8, 62], 40, 0, 0, { tw: -40 })], [5.5, W(45, -8, 9, [30, 9], [-20], [6, 82], [-14, 70], 10, -4, 0, { tw: -58 })]],
  X: [[8, W(47, 33, -20, [42], [-46, 6], [59, 93], [58, 83], 3, 30, 0, { tw: 45 }), hit, 'h1 h2']], mod: own, whole: 1,
  fin: [[0.24, W(43, 41, -27, [43], [-40, 13], [63, 82], [46, 78], -5, 22, 0, { tw: 48 }), out], [0.55, W(50, 16, -8, [36], [-8, 13], [44, 88], [14, 80], 34, 8, 0, { tw: 15 })], [0.8, W(48, 21, -10, [27], [-20], [36, 84], [28, 60], 96, 2, 0.7)]] },
/* the other end, swung round like a stick */
'Butt Jab': { T: 8, pre: [[3, W(50, 14, -6, [22], [-26, 5], [32, 90], [14, 68], 118, 0, 0, { tw: 30 })], [5.5, W(46, 4, 3, [30, 7], [-22], [18, 88], [0, 78], 142, 0, 0, { tw: -30 })]],
  X: [[8, W(48, 30, -16, [42], [-44, 5], [51, 86], [49, 81], 176, 8, 0, { tw: 40 }), hit, 'h1 h2']], mod: own, whole: 1,
  fin: [[0.26, W(45, 37, -22, [43], [-38, 10], [54, 76], [48, 74], 186, 6, 0, { tw: 46 }), out], [0.6, W(50, 12, -4, [34], [-22], [36, 90], [24, 70], 158, 2, 0.5)], [0.82, W(48, 22, -10, [26], [-22], [31, 80], [27, 54], 143, 0, 1)]] },
/* from a squat, sprawling forward, he pokes at the feet */
'Low Thrust': { T: 8, cr: 1, pre: [[3, W(33, 14, -2, [18], [-22, 4], [20, 66], [22, 30], 40, 0, 0, { tw: -30 })], [5.5, W(29, 4, 6, [24], [-20, 4], [8, 62], [-2, 48], -4, 0, 0, { tw: -45 })]],
  X: [[8, W(31, 47, -30, [38], [-46, 6], [69, 63], [68, 56], -40, 24, 0, { tw: 40 }), hit, 'h1 h2']], mod: own, whole: 1,
  fin: [[0.24, W(27, 55, -36, [38], [-48, 7], [67, 53], [52, 48], -34, 18, 0, { tw: 40 }), out], [0.6, W(28, 38, -20, [30], [-26, 5], [44, 60], [40, 26], 34, 6, 0.6)], [0.84, W(29, 28, -12, [26], [-15, 4], [27, 62], [40, 12], 118, 0, 1)]] },
/* flat on his heels he knocks the butt against a shin, like cracking a nut */
'Shin Jab': { T: 8, cr: 1, pre: [[3, W(32, 16, -6, [24], [-14, 4], [32, 74], [30, 34], 112, 0, 0)], [5.5, W(31, 6, 2, [27], [-13, 4], [28, 72], [16, 56], 100, 0, 0)]],
  X: [[8, W(29, 46, -28, [32], [-24, 5], [70, 55], [68, 49], 142, 6, 0), hit, 'h1 h2']], mod: own, whole: 1,
  fin: [[0.26, W(26, 50, -32, [32], [-22, 5], [64, 46], [56, 42], 150, 4, 0), out], [0.62, W(30, 32, -16, [27], [-15, 4], [38, 64], [40, 24], 138, 0, 0.7)]] },
/* on Don: back with him on the wind-up, thrown over his brow by the thrust, then he stamps along, late */
'Don: Tusk Thrust': { T: 12, pre: [[4, W(54, 6, -2, [14], [-14], [30, 96], [30, 70], 84, 0, 1)], [8.5, W(50, -22, 16, [18], [-16], [-10, 128], [42, 84], 36, 0, 1, { tw: -40 })]],
  X: [[12, W(48, 48, -32, [16], [-20], [64, 90], [44, 58], -8, 8, 1, { tw: 50 }), hit]],
  fin: [[0.08, W(45, 54, -36, [16], [-20], [62, 80], [42, 52], -14, 8, 1, { tw: 50 }), out], [0.34, W(60, 2, -8, [14, 10], [-14], [38, 124], [34, 88], 62, 0, 1)], [0.54, W(47, 16, -8, [14], [-14], [34, 92], [30, 66], 84, 0, 1)], [0.8, W(54, 14, -6, [15], [-15], [30, 88], [26, 60], 118, 0, 1)]] },
/* he heaves with both arms as if he had the tusks himself */
'Don: Tusk Uppercut': { T: 16, pre: [[6, W(52, 24, -14, [14], [-14], [40, 76], [26, 62], 20, 0, 1)], [12, W(45, 56, -34, [15], [-20], [44, 40], [28, 36], -34, 0, 1)]],
  X: [[16, W(58, -10, 2, [16], [-14], [34, 134], [16, 128], 72, 6, 1), hit]],
  fin: [[0.12, W(60, -20, 8, [18], [-12], [22, 142], [2, 134], 98, 6, 1), out], [0.44, W(57, -14, 6, [18], [-12], [18, 138], [32, 100], 112, 2, 1)], [0.72, W(48, 18, -8, [15], [-15], [30, 90], [16, 66], 122, 0, 1)]] },
/* up on his toes with his fingers as claws, he rips downwards with Garu and nearly falls over it */
'Garu: Claw Swipe': { T: 12, pre: [[4, W(40, 34, -18, [20], [-26], [34, 62], [-14, 54], 160, 0, -1)], [8.5, W(58, -14, 6, [26, 12], [-18], [24, 140], [-26, 66], 176, 0, -1, { tw: -35 })]],
  X: [[12, W(45, 38, -24, [44], [-42, 5], [68, 80], [-24, 74], 168, 0, -1, { tw: 40 }), hit]],
  fin: [[0.1, W(38, 52, -34, [46], [-44, 8], [46, 34], [-22, 86], 160, 0, -1, { tw: 46 }), out], [0.36, W(33, 58, -40, [40], [-36, 24], [54, 4], [-22, 92], 150, 0, -1, { tw: 40 })], [0.62, W(42, 32, -18, [32], [-24], [38, 36], [-8, 74], 146, 0, -0.6)], [0.82, W(47, 26, -13, [24], [-23], [31, 66], [16, 56], 141, 0, 0.6)]] },
/* on all fours: he snaps with his teeth when Garu does */
'Garu: Low Bite': { T: 12, cr: 1, pre: [[5, W(31, 40, -26, [18], [-26, 5], [42, 5], [-6, 58], 158, 0, -1)], [9, W(29, 24, -8, [14], [-28, 5], [30, 5], [-18, 60], 166, 0, -1)]],
  X: [[12, W(27, 64, -46, [24], [-50, 6], [70, 6], [4, 56], 170, 0, -1), hit]],
  fin: [[0.1, W(25, 66, -44, [24], [-50, 6], [66, 5], [4, 52], 172, 0, -1), out], [0.34, W(29, 48, -40, [22], [-36, 6], [54, 5], [0, 60], 160, 0, -1)], [0.66, W(29, 34, -18, [24], [-18, 5], [40, 22], [12, 56], 146, 0, -0.4)]],
  mod: (q, e) => { const a = e.t - e.S; if (a > 2 && a < 16) q.hd += sn(a * 1.2) * 9 * Math.exp(-a / 9); return q; } }, // shakes his head like the cat
/* standing on Don he whirls the spear over his head, whooping; the impact throws him flat on Don's brow */
'Don: Stampede Carry': { T: 21, pre: [[5, W(48, 30, -18, [14], [-16], [32, 84], [36, 64], 76, 0, 1)], [9, W(60, -8, 0, [16], [-14], [18, 142], [34, 78], 128, 0, 1)], [13, W(57, -2, -4, [16], [-14], [34, 138], [36, 76], 52, 0, 1)], [17, W(60, -10, 2, [16], [-14], [12, 144], [30, 82], 122, 0, 1)]],
  X: [[21, W(46, 50, -34, [16], [-22], [66, 86], [46, 54], -4, 6, 1, { tw: 45 }), hit]],
  fin: [[0.12, W(44, 56, -38, [16], [-22], [62, 78], [44, 50], -10, 6, 1), out], [0.42, W(60, -12, 2, [16, 6], [-14], [22, 142], [-30, 118], 84, 0, 1)], [0.7, W(50, 14, -6, [14], [-15], [32, 92], [-8, 62], 106, 0, 1)]],
  mod: (q, e) => { const a = e.t - e.S; if (a > 5 && a < 18 && e.t < e.end) { q.t -= 6 * Math.abs(sn(a * 0.6)); } return q; } }, // jolted by every step
/* a boy who is an eagle: down, beat, beat, and he throws himself after the stoop, balanced on one leg */
'Sora: Orbit Dive': { T: 20, pre: [[4, W(38, 32, -16, [18], [-20], [18, 50], [-24, 46], 170, 0, 1)], [8.5, W(60, -10, -10, [14], [-14], [50, 124], [-48, 104], 96, 0, 1)], [12, W(50, 10, -22, [16], [-16], [46, 70], [-36, 66], 58, 0, 1)], [16, W(61, -14, -8, [12], [-14, 5], [46, 136], [-52, 108], 100, 0, 1)]],
  X: [[20, W(54, 50, -34, [18], [-48, 34], [54, 74], [-24, 96], 22, 0, 1, { tw: 20 }), hit]],
  fin: [[0.12, W(50, 58, -42, [20], [-52, 46], [56, 62], [-24, 94], 10, 0, 1, { tw: 25 }), out], [0.32, W(53, 44, -32, [20], [-48, 40], [58, 88], [-24, 80], 34, 0, 1)], [0.52, W(50, 34, -22, [20], [-40, 24], [52, 66], [-24, 72], 46, 0, 1)], [0.78, W(47, 26, -12, [23], [-24], [36, 74], [2, 58], 112, 0, 1)]] },
/* bottom up, wriggling like the cat, then he hops after him and slaps down with both hands, half a beat late */
'Garu: Bounding Bite': { T: 17, cr: 1, pre: [[5, W(33, 48, -34, [10], [-28, 5], [48, 5], [30, 5], 164, 0, 1)], [9, W(38, 62, -52, [4], [-30, 4], [48, 5], [34, 5], 176, 0, 1)], [13, W(30, 36, -28, [6], [-26, 5], [30, 14], [14, 14], 178, 0, 1)]],
  X: [[17, W(50, 58, -44, [22], [-54, 18], [66, 58], [54, 70], 176, 0, -1), hit]],
  fin: [[0.12, W(42, 66, -52, [24], [-54, 12], [62, 34], [48, 46], 172, 0, -1), out], [0.4, W(44, 48, -42, [24], [-42, 6], [56, 40], [36, 50], 164, 0, -1)], [0.7, W(36, 34, -18, [25], [-22, 4], [38, 42], [36, 22], 148, 0, 0.4)]],
  mod: (q, e) => { const a = e.t - e.S; if (a < -4 && a > -12) q.l1u += sn(e.t * 2.3) * 3; if (a > 4 && a < 20) q.hd += sn(a * 1.15) * 11 * Math.exp((4 - a) / 9); return q; } },
/* he leaps with Garu in his head: claws up, claws down, too much of it: over on one hand, a leg in the air */
'Garu: Wall Pounce': { T: 15, own: 1, pre: [[5, W(35, 38, -22, [20], [-24, 4], [36, 42], [28, 56], 168, 0, -1)], [11, W(61, -20, 8, [24, 22], [-14], [26, 144], [24, 122], 188, 0, -1)]],
  X: [[15, W(46, 44, -28, [46], [-46, 6], [72, 92], [40, 108], 160, 0, -1, { tw: 15 }), hit]],
  fin: [[0.08, W(40, 58, -38, [48], [-48, 12], [68, 60], [30, 98], 154, 0, -1), out], [0.24, W(37, 80, -52, [38], [-50, 44], [62, 4], [10, 108], 140, 0, -1)], [0.42, W(37, 76, -50, [36], [-48, 50], [60, 4], [4, 110], 136, 0, -1)], [0.66, W(34, 40, -24, [32], [-20, 5], [46, 22], [4, 64], 142, 0, -0.8)], [0.84, W(46, 28, -14, [24], [-22], [32, 62], [14, 58], 141, 0, 0.5)]] },
/* he ducks behind Don's forehead with both arms over his head, then looks who it was */
'Don: Wall Counter': { T: 8, pre: [[4, W(52, 20, -10, [14], [-14], [36, 100], [30, 78], 80, 0, 1)]],
  X: [[8, W(44, 32, -12, [16], [-18], [50, 112], [6, 120], 158, 0, 1), ss]],
  fin: [[0.3, W(47, 26, -16, [16], [-18], [46, 106], [14, 112], 140, 0, 1)], [0.65, W(56, 6, -8, [15], [-15], [36, 96], [30, 66], 104, 0, 1)]] },
/* from his heels straight up on his toes, fist and spear after the bird, and he drops on his seat */
'Sora: Sky Talon': { T: 16, pre: [[6, W(40, 30, -14, [18], [-20], [22, 50], [-20, 58], 150, 0, 1)], [12, W(27, 42, -18, [22], [-18, 4], [6, 34], [-28, 48], 176, 0, 1)]],
  X: [[16, W(61, -9, -14, [10, 16], [-10], [24, 148], [-30, 70], 84, 8, 1), hit]],
  fin: [[0.12, W(61, -15, -12, [16, 24], [-8], [16, 151], [-36, 82], 92, 8, 1), out], [0.34, W(52, -18, -4, [28, 14], [-12], [16, 140], [-40, 60], 100, 4, 1)], [0.54, W(27, -16, 0, [34], [-2, 3], [22, 90], [-38, 6], 108, 0, 1)], [0.74, W(33, 14, -8, [28], [-14, 4], [28, 74], [-6, 34], 126, 0, 1)]] },
/* he hauls the spear back over his head as if the trunk were his own arm */
'Don: Trunk Seize': { T: 19, pre: [[8, W(52, 26, -16, [14], [-14], [44, 88], [22, 82], 8, 0, 0)], [14, W(48, 6, -4, [18], [-16], [20, 84], [-6, 80], 10, 0, 0, { tw: -35 })]],
  X: [[19, W(46, 46, -30, [18], [-22], [68, 86], [42, 86], 2, 6, 0, { tw: 25 }), hit]],
  fin: [[0.1, W(45, 40, -26, [18], [-22], [62, 78], [36, 76], 4, 4, 0), out], [0.34, W(58, -16, 6, [18], [-14], [30, 142], [6, 138], 12, 0, 0)], [0.52, W(58, -28, 16, [20], [-12], [0, 146], [-22, 136], 24, 0, 0)], [0.78, W(52, 10, -4, [15], [-15], [30, 94], [18, 74], 92, 0, 0.8)]] },
/* wings out at the top, then he comes down on the spear like a stone and rolls out of it on one hand */
'Sora: Eagle Drop': { T: 15, whole: 1, pre: [[3, W(34, 30, -14, [16], [-18, 4], [14, 46], [-24, 44], 160, 0, 1)], [6, W(56, 2, -14, [16, 26], [-20, 12], [38, 96], [-36, 60], 110, 0, 1)], [9, W(50, 20, -18, [28, 34], [-10, 26], [54, 112], [-46, 94], 40, 0, 1)], [12, W(52, 34, -22, [30, 36], [-24, 28], [54, 108], [-26, 86], -58, 4, 1)]],
  X: [[15, W(31, 46, -30, [32], [-32, 6], [56, 62], [-24, 80], -52, 10, 1), hit]],
  fin: [[0.2, W(27, 52, -34, [34], [-34, 7], [54, 54], [-6, 58], -46, 8, 1), out], [0.5, W(30, 48, -32, [32], [-26, 6], [46, 66], [48, 5], 40, 2, 1)], [0.78, W(42, 30, -15, [25], [-22], [32, 72], [36, 34], 120, 0, 1)]] } };
const L = A.add(M), b = L.pose; L.pose = function (e, p) { const q = b.apply(this, arguments); e.f.urQ = q; return q; }; // (the effects ask for the end of the spear that is drawn)
})();
