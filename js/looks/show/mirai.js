'use strict';
/* MIRAI IN THE AIR AND IN HER SUPERS (owner: 'majestic, appropriate to each character'). DRAWING ONLY. A kickboxer on jets who enjoys her own inventions: every kick is chambered and comes from the hip, the free arm swings the other way,
   the jets turn her in mid-air (tuck, somersault, open), and she always has a small moment for herself before (wrist gear, guard, grin) and after.
   Lv2: she directs her drones, digs three gadgets out and throws each one another way, then braces behind the beam. Lv3: slide, clinch, a kick a floor higher each time, somersault, heels down, two axe kicks, standing split.
   Air Lv2: catches and carries, then sits in the air and lets the drones work, heels down. Air Lv3: out of every gate in another pose. A super is one row of keys on the move's own clock: [frame, pose, ease].
   rl = degrees the whole body is turned round the hip (forward = +), so that a somersault is one number and the pose stays readable. */
(() => {
const { clamp, mix, ss, eo } = LK, kit = MO.make('mirai', { props: ['rl'], lead: { rl: 0 } }), { V, place, track, blendW, Z } = kit, S = STAGE_ACT('mirai', kit, { v2: 1, mixProps: ['rl'], landF: 14 });
const lin = k => k, snap = k => 1 - Math.pow(1 - k, 2.6), hit = k => Math.pow(k, 2.1);
/* hip height, lean, front foot, back foot, front hand, back hand; the head looks at the opponent whatever the body does */
const G = (H, t, f1, f2, h1, h2, x) => V(H, t, clamp(5 - t, -42, 32) + (x && x.look || 0), f1, f2, h1, h2, { rl: 0, ...(x || {}) });
const F = [18], B = [-22], turn = (q, rl) => ({ ...q, rl });
const GUARD = G(61, 11, F, B, [30, 114], [22, 105], { tw: 14 }), UPG = G(65, 6, [16, 6], [-20], [31, 119], [23, 110], { tw: 10 }), GAUGE = G(64, 9, F, B, [27, 95], [29, 101], { tw: 6, look: 15 }), GRIN = G(66, -5, [16], [-20], [40, 122], [-18, 76], { tw: 16 }), TUCK = G(52, 36, [20, 32], [8, 28], [37, 62], [31, 55]);

/* ---------- last word on every picture ---------- */
const floor = (q, e) => { const h = hipFor(q); q.hu = e.y <= 4 ? h - Math.max(0, e.y) / Z : Math.max(q.hu == null ? h : q.hu, h - e.y / Z); return q; };
const roll = q => { const r = q.rl || 0; if (r) { q.t += r; for (const n of ['a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l']) q[n] -= r; q.t = ((q.t + 180) % 360 + 360) % 360 - 180; } q.rl = 0; return q; };
const clear = q => { for (const n of ['h1', 'h2']) { const J = solve(q), dx = (J[n][0] - J.head[0]) * Z, dy = (J[n][1] - J.head[1]) * Z; if (Math.hypot(dx, dy) < 20) place(q, n, J.head[0] * Z + dx, (J.head[1] + q.hu) * Z - Math.sqrt(400 - dx * dx), 1); } return q; };
const last = (q, e) => { roll(q); if (e.y > 4) q.hu = Math.max(q.hu, hipFor(q) - e.y / Z); return clear(q); };

/* ---------- supers (S = the start-up the frames are written for: from further away the run-in is longer and everything moves back with it): one row of keys, then the finish on the same clock, also after the move is over ---------- */
const SUP = {}, sup = (id, D) => { const T = D.keys, end = T[T.length - 1], P = { open: D.open, at: e => { const n = e.S - D.S, b = D.S + 1; return T.map(k => k[0] <= b ? k[0] * (b + n) / b : k[0] + n); }, hits: T.map(k => ({ s: k[1], e: k[2] || ss })), tail: 0 }; D.t1 = end[0]; D.fin = [[0, end[1]]].concat(D.fin); D.len = D.fin[D.fin.length - 1][0];
  P.mod = (q, e) => { const f = e.f, n = e.S - D.S, over = e.t - D.t1 - n; if (over > 0 && !(game.superFlash && game.superFlash.f === f)) q = floor(track(D.fin, over, {}), e); if (D.shake) D.shake(q, e.t - n, e); last(q, e); const m = my(f); m.D = D; m.d = Math.max(0, over); m.fr = game.frame; m.q = q; m.from = null; return q; }; SUP[id] = P; };
const MEM = new WeakMap(), my = f => { let m = MEM.get(f); if (!m) MEM.set(f, m = { fr: -9 }); return m; };

/* Lv2 MAGICAL BEAM. Conducts (down here, up there), digs, overarm; digs, underarm; turns away, over the shoulder; lands wide, both hands from the hip into the beam, leans against it */
const BEAM = G(49, 14, [44], [-50], [55, 100], [47, 88], { tw: 8 });
sup('mrLv2', { S: 5, open: [[0.12, G(56, 14, F, B, [30, 106], [22, 98])], [0.22, UPG], [0.32, G(57, 13, F, B, [30, 108], [22, 99])], [0.46, GAUGE], [0.6, G(64, 9, F, B, [25, 92], [31, 99], { tw: 6, look: 17 })], [0.72, GUARD], [0.84, GRIN], [1, G(52, 20, [20], [-26], [-14, 60], [-24, 66], { tw: -44, pt: -20 })]],
  keys: [[3, G(56, 20, [16, 18], [-26, 6], [-18, 62], [-28, 68], { tw: -46 })], [6, G(58, 8, [26, 32], [-28, 6], [52, 108], [42, 84], { tw: 22 }), hit], [10, G(57, 13, [22, 28], [-32, 10], [55, 96], [44, 74], { tw: 28 }), snap],
    [15, G(57, -5, [12, 32], [-20, 2], [-14, 62], [38, 118], { tw: -34 })], [20, G(56, -3, [16, 36], [-18, 4], [-18, 56], [42, 106], { tw: -40 })], [25, G(58, -2, [18, 26], [-20, 2], [34, 92], [20, 82], { look: 9 })], [31, G(59, -18, [32, 34], [-20, 4], [-16, 142], [27, 106], { tw: -48, pt: -20 })],
    [36, G(55, 22, [18, 10], [-44, 20], [60, 106], [-28, 78], { tw: 46, pt: 20 }), hit], [41, G(54, 34, [10, 14], [-48, 32], [46, 62], [-24, 82], { tw: 56 }), snap],
    [47, G(55, 24, [18, 28], [-16, 14], [10, 56], [-20, 96], { tw: 30, look: 10 })], [53, G(57, 8, [20, 24], [-22, 4], [31, 72], [22, 94], { tw: 6 })], [59, G(53, 24, [32, 30], [-30, 8], [-22, 60], [48, 96], { tw: -50, pt: -24 })],
    [64, G(61, -10, [8, 4], [-36, 22], [40, 112], [-42, 82], { tw: 40, pt: 20 }), hit], [69, G(62, -16, [4, 0], [-38, 28], [24, 136], [-46, 76], { tw: 44 }), snap],
    [75, G(57, 10, [-4, 28], [16, 12], [6, 64], [-12, 72], { tw: -62, pt: -44 })], [81, G(55, 15, [0, 32], [18, 16], [2, 60], [-14, 70], { tw: -66, pt: -46, look: 6 })], [87, G(52, 28, [20, 34], [-6, 26], [16, 52], [-10, 60], { tw: -60, pt: -40 })],
    [92, G(60, -26, [38, 28], [14, 0], [20, 122], [-58, 86], { tw: 26 }), hit], [97, G(58, -12, [26, 14], [-14, 2], [28, 110], [-42, 98], { tw: 18 }), snap],
    [102, G(41, 20, [36], [-38], [22, 58], [-10, 60])], [108, G(50, 3, [41], [-46], [6, 74], [-8, 78], { tw: -40, pt: -20 })], [115, G(45, 12, [43], [-50], [-6, 64], [-18, 70], { tw: -56, pt: -28 })], [119, BEAM, hit]],
  fin: [[3, G(51, -5, [42], [-52], [36, 104], [27, 92])], [8, G(44, 27, [42], [-55], [60, 92], [52, 80], { tw: 10 })], [15, G(45, 23, [42], [-55], [58, 95], [50, 83], { tw: 8 })], [20, G(43, 28, [42], [-56], [61, 91], [53, 79], { tw: 10 })], [24, G(47, 16, [42], [-52], [54, 97], [38, 84])],
    [29, G(56, -2, [38], [-42], [42, 112], [-16, 92])], [34, G(60, -13, [34], [-32], [22, 138], [-32, 128])], [40, G(62, -5, [20, 9], [-28], [36, 100], [-28, 88])], [44, G(64, 4, F, B, [38, 82], [-18, 76], { look: 8 })], [47, G(64, 4, F, B, [34, 96], [-18, 76], { look: 6 })], [50, G(64, 4, F, B, [40, 81], [-18, 76], { look: 8 })], [53, G(64, 3, F, B, [34, 95], [-18, 76], { look: 4 })],
    [59, G(67, -5, [15], [-19], [27, 146], [-20, 77])], [67, G(67, -5, [15], [-19], [25, 148], [-20, 77])], [74, UPG], [80, GUARD]],
  shake: (q, t) => { if (t > 119 && t < 144) { const s = Math.sin(t * 2.1) * 1.3; q.t += s; q.a1u += s; q.a2u -= s; } else if (t > 6 && t < 98) { const s = Math.sin(t * 0.32) * 5; q.l1l += s; q.l2l -= s; } } });

/* Lv3 GADGET FULL COURSE */
const SPLIT = G(60, -36, [24, 121], [-30, 2], [6, 92], [-66, 76], { tw: -20, pt: 40 });
sup('mrLv3', { S: 9, open: [[0.1, G(56, 14, F, B, [30, 106], [22, 98])], [0.19, G(65, 6, [18, 16], [-18], [31, 119], [23, 110])], [0.28, G(57, 13, F, B, [30, 108], [22, 99])], [0.37, G(65, 6, [16], [-22, 16], [31, 119], [23, 110])], [0.5, GAUGE], [0.6, GAUGE], [0.72, G(59, 15, [22], [-26], [33, 114], [27, 103], { tw: 20 })], [0.82, G(59, 13, [22], [-26], [34, 116], [27, 103], { tw: 20 })], [1, G(38, 46, [30], [-40, 5], [48, 30], [-14, 74], { tw: 24 })]],
  keys: [[4, G(44, 30, [40, 12], [-38, 12], [46, 48], [-26, 66], { tw: 10 })], [10, G(27, -20, [63, 11], [-20, 6], [24, 78], [-48, 38], { tw: -14 }), hit], [14, G(30, -2, [60, 11], [-22, 5], [34, 66], [-40, 48]), snap], [18, G(44, 27, [34, 8], [-20, 8], [60, 82], [54, 62])],
    [21, G(50, 24, [14, 8], [-22, 4], [58, 82], [52, 66])], [24, G(61, 10, [30, 42], [-16, -2], [52, 92], [46, 78], { pt: 20 }), hit], [28, G(60, 4, [22, 26], [-14, 0], [48, 90], [6, 84]), snap], [34, G(60, -10, [22, 52], [-12, 0], [33, 108], [-12, 86], { tw: -24, pt: -20 })],
    [38, G(58, -26, [64, 44], [-12, -4], [23, 106], [-57, 76], { tw: 10, pt: 24 }), hit], [42, G(59, -16, [34, 52], [-10, -2], [30, 106], [-46, 78], { tw: 14 }), snap], [47, G(60, 4, [-4, 40], [-8, 0], [36, 106], [22, 98], { tw: 50, pt: -44 })],
    [52, G(60, -34, [62, 80], [-10, -4], [12, 106], [-58, 66], { tw: -40, pt: 60 }), hit], [57, G(58, -14, [32, 42], [-8, 2], [22, 100], [-42, 74], { tw: -60, pt: 30 }), snap], [61, G(57, 14, [-4, 22], [10, 26], [10, 74], [26, 86], { tw: -72, pt: -60 })],
    [66, G(57, -44, [-10, -6], [62, 72], [-4, 78], [-20, 70], { tw: -62, pt: -70 }), hit], [70, G(56, -22, [0, 6], [40, 50], [4, 86], [-26, 84], { tw: -40, pt: -40 }), snap], [74, TUCK], [79, turn(TUCK, 265), lin], [82, G(60, -5, [26, 4], [-28, 4], [33, 126], [-40, 124], { rl: 360 }), lin], [87, G(59, 2, [22, 36], [-12, 0], [32, 112], [-36, 108], { rl: 360 })],
    [91, G(55, 41, [53, 17], [2, 34], [62, 66], [2, 106], { rl: 360, tw: 10, pt: 20 }), hit], [94, G(55, 36, [38, 24], [18, 28], [58, 72], [-4, 104], { rl: 360 })], [97, G(54, 47, [56, 20], [50, 10], [24, 112], [0, 100], { rl: 360 }), hit], [100, G(52, -8, [36, 4], [-10, 10], [32, 112], [-44, 104], { rl: 360 })],
    [103, G(33, 32, [44], [-42, 4], [48, 34], [-26, 92], { rl: 360, tw: 26 }), hit], [108, G(31, 35, [44], [-43, 4], [50, 30], [-24, 90], { rl: 360, tw: 28 })], [113, G(60, -2, [8, 24], [-14], [30, 104], [6, 92], { rl: 360 })], [117, G(64, -24, [28, 118], [-8], [22, 106], [-52, 72], { rl: 360, pt: 30 })],
    [121, G(51, 20, [50, 5], [-34], [36, 82], [-26, 94], { rl: 360, pt: 20 }), lin], [125, G(48, 24, [49], [-36], [34, 76], [-24, 98], { rl: 360 }), snap], [130, G(60, -4, [-10], [4, 46], [28, 100], [-20, 84], { rl: 360, tw: 40, pt: -40 })], [135, G(64, -27, [-8], [29, 110], [-54, 74], [18, 104], { rl: 360, pt: -40 })],
    [139, G(47, 25, [-38], [52, 5], [-24, 92], [40, 78], { rl: 360, pt: -30 }), lin], [142, G(45, 28, [-39], [51], [-22, 96], [38, 70], { rl: 360, pt: -30 }), snap], [147, G(39, 32, [18], [-34, 3], [8, 48], [-6, 54], { rl: 360, tw: -50 })], [152, turn(SPLIT, 360), hit]],
  fin: [[4, turn(G(60, -39, [21, 123], [-34, 4], [4, 90], [-68, 74], { tw: -24, pt: 44 }), 360)], [7, turn(G(60, -38, [22, 122], [-33, 4], [4, 91], [-68, 76], { tw: -22, pt: 44 }), 360)], [11, G(58, -20, [48, 66], [-30, 6], [16, 100], [-54, 88], { rl: 360 })], [15, G(56, 2, [30, 14], [-28, 8], [36, 110], [-38, 106], { rl: 360 })], [19, G(35, 16, [46], [-46, 4], [30, 54], [-32, 88], { rl: 360 })], [26, G(37, 13, [44], [-45, 4], [34, 58], [-30, 86], { rl: 360 })],
    [35, G(64, 4, F, B, [28, 88], [24, 80], { rl: 360, look: 8 })], [38, G(64, 4, F, B, [24, 80], [30, 90], { rl: 360, look: 9 })], [41, G(64, 4, F, B, [30, 90], [24, 80], { rl: 360, look: 9 })], [44, G(64, 4, F, B, [24, 80], [30, 90], { rl: 360, look: 9 })], [47, G(64, 4, F, B, [30, 89], [22, 82], { rl: 360, look: 4 })],
    [55, G(66, -6, [14], [-16], [18, 150], [-26, 148], { rl: 360 })], [68, G(67, -8, [14], [-16], [14, 152], [-28, 149], { rl: 360 })], [75, turn(UPG, 360)], [82, turn(GUARD, 360)]] });

/* air Lv2: catch, three lifts, then she sits back in the air and points; heels, floor, one last wave of the arm */
const SHOOT = G(45, 18, [43], [-48], [57, 88], [-30, 78], { tw: 26 });
sup('mrLv2Air', { S: 7, open: [[0.18, G(56, 6, [24, 32], [-10, 20], [32, 100], [20, 92])], [0.38, G(56, 6, [28, 36], [12, 28], [27, 90], [29, 97], { look: 14 })], [0.55, G(56, 7, [28, 36], [12, 28], [25, 87], [31, 95], { look: 16 })], [0.72, G(60, -8, [22, 28], [-10, 4], [18, 142], [-28, 78])], [0.84, G(60, -9, [22, 28], [-10, 4], [14, 144], [-28, 78])], [1, G(54, 22, [22, 38], [-18, 34], [2, 68], [-12, 74], { tw: -30 })]],
  keys: [[4, G(52, 40, [-10, 36], [-30, 40], [46, 86], [30, 72])], [8, G(50, 58, [-44, 32], [-30, 10], [78, 78], [71, 56]), hit], [12, G(54, 32, [14, 28], [-24, 16], [64, 80], [58, 62]), snap], [16, G(51, 26, [20, 32], [-6, 24], [59, 78], [53, 62])],
    [20, G(62, 5, [8, -3], [-14, 0], [47, 100], [41, 84]), hit], [26, G(54, 18, [20, 26], [-8, 16], [55, 84], [48, 68])], [32, G(61, -8, [26, 36], [-12, -4], [36, 104], [-42, 80], { tw: 24 }), hit], [38, G(52, 24, [20, 32], [4, 26], [58, 78], [51, 64])],
    [44, G(63, -13, [8, -2], [-26, 6], [24, 138], [4, 144]), hit], [50, G(55, -14, [36, 36], [22, 26], [24, 96], [-42, 80])], [54, G(54, -14, [38, 38], [26, 24], [14, 74], [-44, 82], { tw: -20 })],
    [57, G(54, -12, [39, 36], [28, 20], [35, 102], [-44, 80], { tw: 22 }), hit], [64, G(56, 0, [28, 24], [-6, 16], [18, 84], [4, 134], { tw: -10 })], [71, G(58, 10, [14, 6], [-24, 22], [-12, 72], [46, 92], { tw: -44, pt: -20 }), hit], [78, G(60, -14, [24, 26], [-12, 0], [12, 140], [-30, 140])],
    [85, G(56, 24, [6, 16], [-38, 28], [59, 86], [52, 68]), hit], [89, G(52, 28, [22, 34], [10, 30], [38, 68], [30, 62])], [93, G(60, -4, [18, -4], [16, 34], [31, 118], [-20, 84], { pt: 14 }), hit], [97, G(56, 6, [16, 16], [14, 22], [34, 110], [-34, 98])],
    [100, G(60, -10, [16, -4], [5, -5], [10, 144], [-42, 116]), hit], [106, G(54, 8, [24, 4], [-24, 10], [36, 114], [-34, 100])], [109, G(32, 28, [40], [-38, 4], [46, 40], [-26, 90], { tw: 20 }), hit], [115, G(39, 7, [40], [-42], [8, 58], [-26, 80], { tw: -34 })], [121, SHOOT, hit]],
  fin: [[3, G(47, 10, [43], [-48], [50, 96], [-32, 76], { tw: 20 })], [8, G(44, 20, [43], [-50], [58, 86], [-30, 78], { tw: 28 })], [16, G(45, 18, [43], [-49], [57, 88], [-30, 78], { tw: 26 })], [26, G(62, -3, [20], [-24], [32, 90], [-22, 78], { look: -14 })],
    [34, G(66, -5, [16], [-20], [22, 146], [-20, 77], { look: -12 })], [39, G(66, -4, [16], [-20], [33, 140], [-20, 77], { look: -12 })], [44, G(66, -5, [16], [-20], [20, 147], [-20, 77], { look: -12 })], [49, G(66, -4, [16], [-20], [33, 140], [-20, 77], { look: -8 })], [58, UPG], [65, GUARD]],
  shake: (q, t) => { if (t > 48 && t < 88) { const s = Math.sin(t * 0.3) * 6; q.l1l += s; q.l2l -= s; } } });

/* air Lv3: fist first into the gate, heel first out of it, side kick, fist, flying knee, spinning back fist, high round kick, and the long straight */
const LONG = G(47, 17, [48], [-47], [60, 109], [-30, 86], { tw: 50, pt: 26 });
sup('mrLv3Air', { S: 7, open: [[0.16, G(58, 4, [20, 24], [-12, 12], [34, 92], [-28, 90])], [0.3, G(58, 2, [20, 24], [-12, 12], [40, 82], [-36, 82])], [0.44, G(57, 8, [24, 30], [-8, 20], [27, 92], [29, 98], { look: 14 })], [0.6, G(57, 12, [24, 32], [-14, 22], [32, 112], [26, 101], { tw: 18 })], [0.8, G(60, -8, [22, 22], [-10, 2], [-2, 70], [-24, 72], { tw: 10 })], [1, G(52, 32, [20, 40], [2, 38], [10, 64], [2, 60], { tw: -30 })]],
  keys: [[4, G(51, 50, [-8, 38], [-28, 38], [20, 58], [50, 78], { tw: -40 })], [8, G(50, 66, [-34, 20], [-58, 38], [84, 69], [8, 52], { tw: 44 }), hit], [11, G(52, 24, [22, 38], [8, 34], [34, 80], [26, 72])], [15, G(58, -24, [44, 10], [4, 32], [20, 108], [-56, 100], { pt: 20 }), hit], [18, G(54, 4, [6, 4], [16, 26], [20, 94], [2, 88], { tw: -40, pt: -40 })],
    [21, G(58, -34, [-10], [60, 40], [2, 84], [-38, 62], { tw: -40, pt: -60 }), hit], [25, G(56, -10, [4], [30, 20], [22, 96], [-20, 88], { tw: -40, pt: -30 }), snap], [30, G(50, 18, [26], [-30], [-4, 72], [42, 98], { tw: -56, pt: -30 })], [36, G(52, 20, [40], [-42, 5], [60, 108], [-24, 86], { tw: 46, pt: 24 }), hit], [42, G(51, 23, [40], [-42, 6], [60, 98], [-24, 82], { tw: 54 }), snap],
    [49, G(60, 8, [18], [-22], [32, 112], [22, 102])], [56, G(46, 24, [22], [-28], [40, 96], [30, 88], { tw: -16 })], [62, G(64, -6, [27, 58], [-10], [36, 110], [-36, 80], { tw: 20, pt: 30 }), hit], [67, G(63, -2, [24, 44], [-10], [36, 106], [-32, 82]), snap], [74, G(56, 12, [24], [-20], [26, 88], [12, 80], { tw: 40, pt: 20 })],
    [81, G(52, 14, [10], [-12, 8], [12, 74], [24, 80], { tw: 60, pt: 50 })], [88, G(52, 4, [-40], [42], [-46, 78], [44, 112], { tw: -76, pt: -60 }), hit], [94, G(51, 0, [-40], [42], [-44, 84], [30, 116], { tw: -80, pt: -60 }), snap], [101, G(57, 12, [22], [-22], [33, 108], [24, 98], { tw: 20 })], [108, G(62, 4, [-2, 44], [-8], [36, 108], [24, 100], { tw: 46, pt: -44 })],
    [114, G(63, -40, [54, 101], [-6], [6, 98], [-64, 74], { tw: -46, pt: 60 }), hit], [119, G(62, -26, [38, 70], [-7], [16, 100], [-54, 74], { tw: -56, pt: 40 }), snap], [127, G(60, 8, [20], [-24], [32, 112], [24, 102])], [137, G(43, 26, [28], [-42, 3], [-10, 60], [50, 88], { tw: -60, pt: -34 })], [145, G(40, 29, [30], [-45, 4], [-14, 56], [52, 84], { tw: -68, pt: -40 })], [150, LONG, hit]],
  fin: [[4, G(46, 20, [49], [-48], [62, 107], [-30, 84], { tw: 56, pt: 28 })], [14, G(46, 20, [49], [-48], [62, 107], [-30, 84], { tw: 56, pt: 28 })], [22, G(58, 6, [28], [-30], [36, 96], [-20, 80])], [29, G(63, -2, [20], [-22], [30, 88], [-18, 76])], [36, G(52, 14, [22], [-24], [24, 74], [-22, 78], { tw: -20 })], [42, G(66, -7, [20], [-16, 14], [18, 149], [-28, 78], { tw: 20 })],
    [53, G(67, -7, [18], [-16], [16, 150], [-28, 78], { tw: 20 })], [60, G(57, 12, F, B, [30, 107], [22, 98])], [65, UPG], [70, G(58, 12, F, B, [30, 109], [22, 100])], [76, GUARD]] });
S.sup(SUP);

/* the finish goes on after the move (also while she comes down from it) as long as she only stands there: a step, a blow, a guard or a hit ends it, eased */
const L = LOOK.mirai, under = L.pose, FREE = { stand: 1, jump: 1, land: 1, recover: 1 }, SOFT = { stand: 1, jump: 1, land: 1, recover: 1, crouch: 1, guard: 1, blockstun: 1, dash: 1, bdash: 1, attack: 1 };
/* standing, walking and guarding are drawn by another file with its own memory: hand its picture over at take-off, and bring the last picture in the air down into the landing (5 frames) */
const ease = (e, m, r, K, was, wf) => { const f = e.f; if (f.state === 'jump' || !SOFT[f.state]) { m.air = f.state === 'jump' ? game.frame : -99; m.w = null; return r; }
  const q = { ...r, hu: r.hu == null || e.y <= 4 ? hipFor(r) : r.hu, rl: 0 };
  if (e.y <= 4 && was && m.fl && game.frame - wf <= 2 && game.frame !== m.wf) { m.w = { ...was }; m.wf = game.frame; }
  m.fl = 0; if (m.w) { const u = (game.frame - m.wf + 1) / 6; if (u > 0 && u < 1) { const b = blendW(m.w, q, ss(u)); b.rl = 0; floor(b, e); K.last = b; K.fr = game.frame; return b; } m.w = null; }
  K.last = q; K.fr = game.frame; return r; };
L.pose = function (e, p) { const f = e.f, m = my(f), K0 = kit.mem(f), was = K0.fr === game.frame ? null : K0.last, wf = K0.fr; let r = under.apply(this, arguments) || p;
  if (!m.D) return e.mv ? r : ease(e, m, r, K0, was, wf); if (e.mv && e.mv.super) return r; const gone = game.frame - m.fr;
  if (gone < 0 || gone > 3 && !m.from) { m.D = null; return r; }
  let q = null; if (!m.from) { const d = m.d + gone; if (!e.mv && FREE[f.state] && Math.abs(e.vx) < 0.3 && d <= m.D.len && !(f.state === 'jump' && e.vy > 6)) { q = last(floor(track(m.D.fin, d, {}), e), e); m.d = d; m.fr = game.frame; m.q = q; } else m.from = game.frame; }
  if (m.from) { const u = (game.frame - m.from + 1) / (e.mv ? 4 : 8); if (u >= 1 || u < 0 || !SOFT[f.state]) { m.D = null; return r; } const a = { ...r, hu: r.hu == null ? (e.y > 4 ? f.hipUp : hipFor(r)) : r.hu }; q = blendW(m.q, a, ss(u)); q.rl = 0; floor(q, e); }
  const K = kit.mem(f); K.last = q; K.fr = game.frame; return q; };
const out = L.pose; L.pose = function (e) { const q = out.apply(this, arguments); if (e.y > 4) my(e.f).fl = 1; return q; };

/* ---------- the jump: one knee drives, a tuck at the top, feet reach down, she lands sliding on one foot ---------- */
S.jump({ up: G(61, 5, [18, 24], [-14, -4], [16, 84], [-28, 80], { tw: 10 }), top: G(55, 9, [24, 34], [-8, 24], [33, 101], [21, 92], { tw: 10 }), fall: G(58, 7, [22, 8], [-20, 16], [38, 108], [-34, 104]), land: G(40, 20, [38], [-34], [36, 72], [-22, 82]) });

/* ---------- air attacks: gather, turn, strike, and back over her feet ---------- */
const DOWN = G(58, 8, [20, 8], [-22, 16], [36, 106], [-32, 100]), GATH = G(55, 6, [26, 34], [-8, 26], [30, 104], [21, 94], { tw: 10 }), SQUAT = G(31, 28, [40], [-36, 4], [42, 34], [-26, 88], { tw: 20 });
const on = (q, t, d) => { const r = { ...q, t: q.t + t, hd: q.hd - t * 0.6 }; for (const n in d || {}) r[n] = (r[n] || 0) + d[n]; return r; };
const air = P => { const m0 = P.after; P.mod = (q, e) => { if (m0) m0(q, e); return last(q, e); }; if (!P.fin) P.fin = [[0.4, DOWN], [1, DOWN]]; return P; }, one = (g, w, s, f, lk, x) => air({ pre: [[0.42, g], [0.8, w]], hits: [{ s, f, lk, ln: lk ? 60 : 0 }], ...(x || {}) });
S.air({
  /* the baton from behind her ear, cut down across the body; the rear leg swings back against it */
  'Air Baton': one(GATH, G(58, -14, [30, 38], [-18, 22], [-12, 138], [28, 104], { tw: -48, pt: -24 }), G(54, 28, [8, 12], [-46, 26], [64, 88], [-24, 74], { tw: 40, pt: 20 }), G(53, 34, [2, 10], [-50, 32], [64, 88], [-28, 70], { tw: 50, pt: 26 }), 'h1'),
  /* the cross: rear hand, hip and shoulder turned over, front knee up */
  'Jet Dive': one(G(54, 12, [26, 36], [-14, 30], [32, 98], [4, 84], { tw: 30 }), G(53, 12, [30, 38], [-20, 30], [48, 92], [-24, 76], { tw: 56, pt: 30 }), G(52, 34, [24, 32], [-50, 18], [-4, 64], [64, 82], { tw: -50, pt: -26 }), G(51, 38, [20, 30], [-53, 22], [-10, 60], [64, 82], { tw: -56, pt: -30 }), 'h2'),
  /* flying side kick: knee to the chest, then one line from the head to the heel */
  'Air Heel': one(G(55, 0, [22, 42], [-6, 28], [30, 104], [20, 94], { tw: 14 }), G(54, -10, [18, 50], [-2, 32], [26, 104], [8, 90], { tw: -20, pt: -24 }), G(54, -30, [62, 28], [0, 32], [16, 98], [-60, 74], { tw: 16, pt: 40 }), G(53, -34, [62, 28], [4, 34], [12, 96], [-62, 68], { tw: 20, pt: 46 }), 'f1'),
  /* straight down: one leg a piston, the other knee at her chest, arms wide */
  'Rocket Stomp': one(G(56, 12, [22, 40], [10, 36], [36, 100], [24, 92]), G(56, 18, [22, 48], [12, 44], [46, 104], [-10, 76]), G(62, 6, [14, 0], [16, 36], [38, 124], [-40, 104], { pt: 10 }), G(62, 2, [14, 0], [18, 40], [34, 130], [-42, 112], { pt: 14 }), 'f1'),
  /* head first, legs thrown up behind her, the fist far down */
  'Dive Strike': one(G(54, 4, [24, 40], [-4, 34], [34, 118], [24, 114]), G(56, -8, [18, 38], [-14, 34], [6, 140], [16, 100], { tw: -40 }), G(49, 46, [-30, 52], [-50, 36], [56, 58], [-12, 78], { tw: 30 }), G(48, 52, [-36, 58], [-52, 42], [56, 58], [-20, 84], { tw: 36 }), 'h1'),
  /* the knee: both hands pull down past it */
  'Meteor Knee': one(G(55, 0, [16, 30], [-12, 26], [32, 112], [22, 106]), G(57, -8, [4, 26], [-20, 18], [30, 124], [16, 128], { pt: -30 }), G(54, 12, [30, 28], [-40, 14], [44, 78], [-16, 70], { pt: 30, tw: -14 }), G(53, 16, [28, 26], [-44, 18], [42, 68], [-24, 64], { pt: 34, tw: -18 }), null),
  /* flat out on the jets: one fist, then both */
  'Jet Rush': air({ pre: [[0.32, G(52, 26, [20, 38], [4, 34], [0, 70], [-14, 76], { tw: -30 })], [0.76, G(50, 56, [-20, 42], [-34, 34], [16, 54], [68, 82], { tw: -44 })]], hits: [{ s: G(50, 68, [-34, 20], [-58, 38], [84, 63], [8, 50], { tw: 40 }), lk: 'h1', ln: 6 }], last: { s: G(50, 68, [-58, 36], [-52, 24], [85, 64], [88, 52]), f: G(50, 66, [-59, 34], [-53, 22], [85, 64], [88, 52]), lk: 'h1 h2', ln: 5 }, fin: [[0.45, TUCK], [1, DOWN]] }),
  /* arms wide open, round him, and up */
  'Air Catch': air({ pre: [[0.3, G(56, 0, [24, 34], [-16, 28], [38, 114], [-22, 78])], [0.75, G(54, 28, [10, 34], [-34, 32], [58, 110], [-6, 66])]], hits: [{ s: G(51, 42, [-14, 24], [-40, 14], [70, 84], [63, 62]), f: G(57, 22, [14, 20], [-20, 6], [58, 96], [51, 80]) }], fin: [[0.5, G(61, 2, [16, 16], [-16, 0], [42, 124], [34, 118])], [1, DOWN]] }),
  /* one somersault, and the heel comes out of it */
  'Jet Heel Dive': air({ pre: [[0.2, TUCK], [0.84, turn(TUCK, 270), lin]], hits: [{ s: G(51, -6, [1, -15], [22, 30], [34, 106], [-42, 100], { rl: 360, pt: 14 }), lk: 'f1', ln: 6, e: lin }], last: { s: G(51, -14, [1, -15], [26, 36], [26, 112], [-52, 104], { rl: 360, pt: 20 }), lk: 'f1', ln: 60 }, fin: [[0.4, turn(DOWN, 360)], [1, turn(DOWN, 360)]] }),
  /* both heels, arms thrown up, an arrow; down on one knee, a look up */
  'Jet Plunge': air({ pre: [[0.4, G(50, 26, [18, 34], [8, 32], [36, 70], [28, 62])], [0.8, G(52, 18, [18, 42], [8, 40], [34, 76], [26, 68])]], hits: [{ s: G(51, 0, [3, -15], [-6, -14], [20, 134], [-24, 132]), lk: 'f1', ln: 5 }], last: { s: G(51, 4, [2, -14], [-6, -12], [24, 132], [-26, 130]) }, fin: [[0.1, on(SQUAT, -4, {})], [0.22, SQUAT], [0.45, on(SQUAT, 3, {})], [0.8, G(56, 12, [24], [-24], [34, 98], [6, 86])], [1, GUARD]] }),
  /* wound up behind the hip, pushed out with both palms, and the kick of it throws her legs up */
  'Air Typhoon Core': air({ pre: [[0.36, G(55, 10, [26, 34], [-10, 24], [27, 88], [17, 78], { tw: -20 })], [0.8, G(54, -4, [32, 40], [-16, 22], [-14, 74], [-24, 82], { tw: -58, pt: -30 })]], hits: [{ s: G(52, 32, [4, 14], [-42, 28], [66, 72], [58, 60], { tw: 16 }), f: G(54, 8, [30, 30], [-22, 26], [50, 92], [42, 80]), lk: 'h1' }], fin: [[0.25, G(55, -12, [40, 32], [10, 18], [30, 112], [-44, 90])], [0.6, G(56, 2, [28, 22], [-14, 20], [36, 100], [-30, 96])], [1, DOWN]] }),
  /* kicks off with the heel, the jets take her back, she turns over once */
  'Reverse Jet': air({ pre: [[0.4, G(53, 14, [22, 38], [-6, 30], [34, 98], [24, 90])], [0.8, G(52, 18, [18, 44], [-8, 30], [44, 92], [28, 84], { tw: 20, pt: -20 })]], hits: [{ s: G(52, -24, [38, -1], [16, 26], [18, 98], [-56, 86], { pt: 24 }), f: G(51, -30, [40, 0], [22, 30], [12, 96], [-60, 82], { pt: 28 }) }], fin: [[0.2, turn(TUCK, -20)], [0.6, turn(TUCK, -275), lin], [0.88, turn(DOWN, -360)], [1, turn(DOWN, -360)]] }),
  /* over them: heel from above while she is upside down, then the legs split and the rear heel finds them */
  'Loop Boost': air({ at: e => { const o = e.S - (e.mv.startup || 0), H = e.mv.kHits.map(h => h.su - 1 + o); return [H[0], H[0] + 2, H[1]]; }, pre: [[0.3, G(56, -4, [22, 34], [-14, 24], [36, 112], [-22, 80])], [0.62, turn(TUCK, 30)]],
    hits: [{ s: G(51, 6, [-20, -13], [26, 8], [30, 106], [-22, 78], { rl: 180 }), e: lin }, { s: turn(TUCK, 270), e: lin }], last: { s: G(51, -6, [66, 53], [-60, 30], [24, 112], [-38, 108], { rl: 360, pt: 30 }), f: G(51, -10, [66, 53], [-62, 36], [20, 116], [-44, 108], { rl: 360, pt: 36 }), lk: 'f1', ln: 60, e: lin }, fin: [[0.5, turn(GATH, 360)], [1, turn(DOWN, 360)]] })
});
})();
