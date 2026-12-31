'use strict';
/* KAPPA IN THE AIR AND IN HIS SUPERS (owner: 'majestic, appropriate to each character'). DRAWING ONLY. An old river beast: mass, a sumo's hips, a frog's leap, a turtle's shell; the water in the bowl on his head stays level,
   except when he pours it out himself (Cloudburst Bowl). Lv2: he paddles up the rapids with both claws. Lv3: he slaps the river awake, breathes it in, sways in it, climbs it and falls on them.
   Air Lv2: a skipping stone with limbs. Air Lv3: a careful bow that empties the bowl, and then he is dry.
   Extra numbers of a pose: kh = tilt of the face, nk = neck out (js/looks/move/kappa.js), bly = belly full of breath, gd = 1: his feet are on the floor although the game holds him a little above it, up = px he is lifted. */
(() => { const { clamp, mix, ss, RAD } = LK, PROPS = ['kh', 'nk', 'bly', 'gd', 'up'];
const kit = MO.make('kappa', { props: PROPS, lead: { hd: 1.6, kh: 1.6, nk: 1, bly: 0, gd: 0, up: 0 } }), { V, place, Z } = kit, S = STAGE_ACT('kappa', kit, { v2: 1, mixProps: PROPS, landF: 15 });
/* (never on one knee: low = a frog's squat over the rear foot, higher = a wide sumo stance, as in js/looks/move/kappa.js)
   hip height, lean, hunch, where the head points from the shoulders (0 up, 90 ahead), tilt of the face, neck, feet, claws, extras */
const k = (H, lean, c, dir, kh, nk, f1, f2, h1, h2, x) => { if (f1.length === 1 && f2.length === 1 && f2[0] < 0 && H < 55) { if (H < 46) { f2 = [6]; f1 = [Math.max(42, f1[0])]; } else f2 = [-Math.round(Math.sqrt(4761 - (H - 4) * (H - 4)))]; } const t = lean - c * 0.6, q = V(H, t, dir - t - c, f1, f2, h1, h2, { bly: 0, gd: 0, up: 0, ...x }); q.c = c; q.kh = kh; q.nk = nk; place(q, 'h1', h1[0], h1[1], 1); place(q, 'h2', h2[0], h2[1], 1); return q; };
const snap = u => Math.pow(clamp(u, 0, 1), 2.6), soft = u => 1 - Math.pow(1 - clamp(u, 0, 1), 2.4), G = { gd: 1 };
const lift = (q, e) => { q.hu = mix(q.hu, hipFor(q) - Math.max(0, e.y) / Z, clamp(q.gd || 0, 0, 1)) + (q.up || 0) / Z; return q; };

/* ================= Lv2, Rapids Rake ================= */
const SQUAT = k(32, 8, 12, 30, 0, 2, [46], [-44], [40, 34], [-36, 36]);
const LEG = k(56, -20, 4, 20, -8, 0, [58, 74], [-16], [56, 70], [-34, 70]), STAMP = k(29, 22, 16, 44, 10, 2, [50], [-46], [42, 28], [-38, 30]);
const SLAP = k(38, -10, 0, 16, -10, -2, [46], [-44], [58, 74], [-46, 60], { bly: 0.7 }), SLAP2 = k(35, -4, 4, 26, 0, 1, [46], [-44], [23, 52], [-40, 42], { bly: 0.45 });
const DRAG = k(32, 44, 16, 64, -6, 6, [38], [-40], [-22, 12], [-34, 26], { tw: -22 });
const RAPIDS = { tail: 44, open: [[0.16, SQUAT], [0.36, LEG], [0.47, STAMP, snap], [0.58, SLAP], [0.66, SLAP2, snap], [0.74, SLAP], [0.81, SLAP2, snap], [1, DRAG]],
  hits: [{ s: k(36, 52, 10, 66, 2, 8, [46], [-42], [78, 14], [86, 32]), f: k(35, 50, 12, 62, 4, 6, [46], [-42], [66, 26], [60, 14]) },
    /* low, on the haunches: near claw up, far claw down, near claw along the bed */
    { s: k(38, 16, 8, 42, -10, 4, [48], [-44], [72, 88], [-30, 30], { tw: 24 }) }, { s: k(35, 36, 12, 54, 4, 6, [48], [-44], [-20, 74], [84, 42], { tw: -30 }) }, { s: k(28, 54, 12, 68, 2, 9, [54], [-46], [90, 22], [-44, 62], { tw: 30 }), f: k(30, 50, 14, 60, 8, 6, [54], [-46], [64, 14], [-40, 76], { tw: 34 }) },
    /* the shell rolls round: half up, he steps through, both claws pull across */
    { s: k(50, 2, 6, 30, -12, 3, [40], [-46], [-26, 44], [66, 118], { tw: -34 }) }, { s: k(47, 30, 10, 50, 4, 7, [42], [-48], [86, 72], [-36, 100], { tw: 32 }) }, { s: k(38, 46, 14, 62, 0, 9, [-46, 6], [46], [90, 50], [84, 78], { tw: -8, pt: 20 }), f: k(40, 40, 16, 56, 8, 5, [-46, 6], [46], [60, 30], [66, 56], { tw: 14, pt: 26 }) },
    /* reared to his full height, then down with everything */
    { s: k(66, -10, 2, 14, -16, 0, [30], [-34], [50, 144], [-34, 56], { tw: 30, bly: 0.3 }) }, { s: k(61, 18, 6, 38, -2, 5, [34], [-38], [-24, 132], [82, 98], { tw: -32 }) }, { s: k(50, 40, 12, 60, 4, 8, [44], [-46], [90, 62], [-60, 82], { tw: 34 }), f: k(44, 50, 16, 66, 12, 5, [44, 0], [-50, 0], [62, 16], [-58, 92], { tw: 38 }) }],
  last: { w: k(25, 48, 24, 58, 14, -5, [44], [-40], [6, 10], [-16, 12]), s: k(70, -22, -8, -6, -20, 3, [34], [-32], [62, 134], [40, 156], { bly: 0.9 }), f: k(71, -27, -10, -8, -24, 1, [34], [-32], [44, 148], [6, 164], { bly: 1 }) },
  fin: [[0.16, k(68, -24, -8, 0, -18, 0, [34], [-32], [46, 140], [18, 156], { bly: 0.9 })], [0.26, k(54, -8, 2, 14, -6, 0, [42], [-40], [56, 96], [44, 98], { bly: 0.7 })], [0.36, k(40, 4, 10, 30, 4, 0, [48], [-46], [54, 50], [-50, 54], { bly: 0.5 })], [0.42, k(29, 14, 14, 36, 10, 0, [50], [-48], [44, 28], [-40, 30], { bly: 0.4 }), snap], [0.52, k(33, 6, 10, 26, -4, 2, [50], [-48], [42, 32], [-38, 34], { bly: 0.5 })],
    [0.62, k(33, 2, 8, 22, -10, 2, [50], [-48], [25, 48], [-38, 34], { bly: 0.55 })], [0.86, k(33, 2, 8, 34, 8, 0, [50], [-48], [25, 48], [-38, 34], { bly: 0.45 })], [1, k(34, 6, 10, 30, 0, 0, [48], [-46], [34, 38], [-36, 36], { bly: 0.2 })]],
  /* he scratches his full belly, and nods slowly */
  mod: (q, e) => { lift(q, e); return q; } };

/* ================= Lv3, Torrent Fury: the river does the hitting, he moves with it ================= */
const ROLL1 = k(40, 10, 14, 34, 6, 0, [44], [-42], [30, 58], [-34, 40], { tw: 40 }), ROLL2 = k(39, 6, 14, 28, -8, 2, [44], [-42], [44, 38], [-20, 62], { tw: -40 });
const seaF = (H, l, x, y) => k(H, l, -4, l + 14, 6, 4, [40], [-38], [x, y], [x - 26, y + 6]), seaB = (H, l, x, y) => k(H, l, 6, l + 4, -10, 0, [38], [-40], [x, y], [x - 34, y - 4]);
const climb = (a, up) => a ? k(58, 10, 4, 14, -18, 5, [32, 42], [-20, 2], [52, 146], [40, 88], { up, tw: 22 }) : k(58, 12, 4, 22, -14, 5, [12, 4], [2, 44], [44, 90], [56, 142], { up, tw: -22 });
const FLOOD = { tail: 45, open: [[0.2, ROLL1], [0.42, ROLL2], [0.6, SQUAT], [0.86, k(64, -16, 0, 4, -18, 0, [36], [-34], [22, 158], [-14, 156], { bly: 0.5 })], [1, k(66, -20, -2, 2, -20, 0, [36], [-34], [6, 162], [-30, 146], { bly: 0.6 })]],
  hits: [{ s: k(27, 56, 12, 66, 2, 7, [46], [-42], [72, 8], [46, 8]) },
    k(34, 34, 14, 44, 6, 2, [46], [-42], [46, 18], [16, 14], { bly: 0.2 }), k(44, 10, 8, 24, -2, 0, [44], [-42], [44, 46], [-20, 40], { bly: 0.5 }), k(55, -6, 0, 6, -12, -2, [42], [-40], [48, 76], [-46, 70], { bly: 0.8 }), k(62, -17, -6, -6, -20, 0, [40], [-38], [44, 100], [-54, 92], { bly: 1.1 }),
    seaF(56, 24, 82, 120), seaB(62, -14, 14, 156), seaF(46, 32, 88, 98), seaB(54, -20, -2, 146), { s: seaF(36, 44, 92, 74) },
    climb(1, 6), climb(0, 20), climb(1, 34), climb(0, 48), climb(1, 62), climb(0, 74), k(40, 22, 14, 36, -4, 4, [30, 8], [-26, 4], [60, 60], [-44, 66], { up: 86 }), k(38, 12, 12, 28, 6, 3, [32, 6], [-28, 6], [54, 44], [-52, 84], { up: 92 })],
  last: { w: k(62, -16, -8, 0, -18, 2, [40, 22], [-40, 26], [38, 150], [-34, 146], { up: 108, bly: 1.2 }), s: k(29, 74, -12, 66, -4, 6, [-62, 44], [-58, 66], [94, 16], [82, 40], { bly: 0.8 }), f: k(26, 80, -6, 62, 4, 4, [-60, 34], [-60, 54], [88, 8], [66, 9], { bly: 0.4 }) },
  fin: [[0.08, k(30, 78, 0, 60, 6, 2, [-40, 9], [-58, 14], [80, 12], [60, 10], { up: 7, bly: 0.4 })], [0.17, k(24, 80, 2, 58, 12, 0, [-40, 8], [-58, 12], [76, 9], [58, 9], { bly: 0.2 })], [0.34, k(27, 66, 8, 40, -14, 5, [18], [-46], [62, 8], [40, 8])],
    [0.52, k(32, 26, 14, 24, 0, 0, [44], [-22], [48, 98], [30, 10])], [0.68, k(33, 6, 10, 16, 0, 0, [48], [-44], [34, 116], [-36, 36])], [0.82, k(33, 6, 10, 16, 2, 0, [48], [-44], [35, 115], [-36, 36])], [1, k(33, 6, 11, 32, 6, 1, [48], [-46], [42, 34], [-38, 36], { bly: 0.35 })]],
  mod: (q, e) => lift(q, e) };

/* ================= air Lv2, Skipping Shell ================= */
const BALL = k(50, 66, 20, 60, 30, -9, [16, 34], [0, 32], [44, 44], [34, 38]);
const SKIP = { tail: 42, open: [[0.22, k(56, 6, 4, 26, -4, 4, [46, 24], [-46, 22], [58, 104], [-50, 98], { bly: 0.2 })], [0.42, k(52, 14, 12, 50, 10, 5, [34, 34], [-10, 24], [54, 90], [-46, 88])], [0.6, k(50, 32, 18, 52, -10, 7, [20, 36], [0, 32], [44, 52], [-28, 78])], [0.76, k(50, 44, 20, 60, -14, 10, [18, 35], [0, 32], [44, 46], [28, 44])], [0.88, k(50, 52, 20, 64, 12, 10, [17, 34], [0, 32], [44, 45], [32, 40])], [1, BALL, snap]],
  hits: [null], last: { w: k(60, -14, -8, 0, -18, 6, [50, 34], [-48, 38], [56, 140], [-48, 134], { up: 46, bly: 0.6 }), s: k(24, 10, 14, 30, 8, -2, [54], [-50], [50, 10], [-44, 10], G), f: k(30, 4, 10, 22, -4, 2, [54], [-50], [48, 20], [-44, 20], G) },
  fin: [[0.1, k(25, 16, 14, 40, 10, 0, [54], [-50], [48, 12], [-42, 14], G)], [0.22, k(36, 20, 8, 46, 16, 3, [50], [-46], [54, 44], [-40, 46], G)], [0.34, k(38, -12, 4, -4, -16, 3, [50], [-46], [44, 58], [-54, 50], G)], [0.46, k(36, 16, 8, 40, 14, 3, [50], [-46], [52, 42], [-42, 50], G)], [0.57, k(36, -6, 6, 6, -10, 2, [50], [-46], [42, 48], [-48, 44], G)],
    [0.68, k(31, 14, 14, 30, 8, -3, [50], [-46], [42, 32], [-38, 34], G)], [0.75, k(33, 10, 12, 34, -8, 2, [50], [-46], [42, 34], [-38, 36], G)], [1, k(33, 6, 10, 28, 2, 1, [48], [-46], [40, 34], [-36, 36], G)]],
  mod: (q, e) => { const H = e.mv && e.mv.id === 'kpLv2Air' ? e.mv.kHits : null; if (H) { const mf = e.f.mf, out = H[H.length - 2].su + 7; e.f.kpHide = !(game.superFlash && game.superFlash.f === e.f) && mf >= 6 && mf < out; } else e.f.kpHide = false; return lift(q, e); } };

/* ================= air Lv3, Cloudburst Bowl: the bowl goes where his back goes (kh is left out while he pours) ================= */
const tip = (H, l, h1, h2, x) => k(H, l, 6, l + 8, 0, 0, [32], [-32], h1, h2, { gd: 1, ...x });
const RAIN = { tail: 40, open: [[0.24, k(54, 0, 4, 6, 0, 0, [20, 26], [-14, 24], [58, 84], [-54, 84])], [0.46, k(54, -5, 4, 0, 0, 0, [20, 28], [-14, 24], [36, 134], [-54, 92])], [0.64, k(54, 5, 4, 10, 0, 0, [20, 26], [-14, 26], [40, 132], [-36, 130])], [0.82, k(55, 0, 2, 4, 0, 0, [18, 20], [-16, 16], [62, 104], [-58, 104], { bly: 0.4 })], [1, k(56, -6, 0, -2, 0, 0, [18, 18], [-18, 14], [60, 116], [-58, 114], { bly: 0.7 })]],
  pre: [[0.55, k(56, 2, 4, 8, 0, 0, [24, 4], [-24, 2], [64, 98], [-60, 104], { bly: 0.5, gd: 0.3 })], [0.86, k(40, 6, 8, 12, 0, 0, [36], [-34], [62, 74], [-58, 78], G)]],
  hits: [ /* he tips it, balancing with both arms */
    tip(52, 26, [62, 58], [-50, 98]), tip(50, 32, [72, 40], [-44, 60]), tip(53, 24, [76, 112], [-48, 100]), { s: tip(44, 44, [84, 50], [-48, 94]) },
    /* one claw stirs the rain in a great circle */
    { w: tip(52, 28, [44, 34], [-30, 44], { tw: -18 }), s: tip(54, 24, [84, 72], [-26, 42], { tw: 10 }) }, { w: tip(56, 18, [80, 100], [-28, 44], { tw: 16 }), s: tip(58, 10, [60, 136], [-28, 42], { tw: 20 }) }, { w: tip(50, 26, [84, 90], [-28, 42], { tw: -16 }), s: tip(48, 34, [58, 32], [-28, 42], { tw: -10 }) }, { w: tip(62, 4, [66, 132], [-32, 48], { tw: 18 }), s: tip(46, 42, [90, 56], [-44, 66], { tw: 30 }) },
    /* both of them, one against the other */
    { s: tip(52, 26, [64, 112], [30, 30], { tw: -20 }) }, { s: tip(48, 34, [70, 26], [72, 100], { tw: 22 }) }, { s: tip(54, 24, [58, 126], [-52, 60], { tw: -26 }) },
    /* deeper, and deeper, arms behind him like wings */
    tip(50, 50, [24, 40], [-46, 92]), tip(48, 58, [-6, 46], [-54, 90]), { s: tip(46, 66, [-22, 58], [-52, 104]) }],
  last: { e: u => Math.pow(clamp(u, 0, 1), 4), w: tip(68, -20, [40, 152], [-44, 146], { bly: 1.2 }), s: k(52, 80, 14, 92, 0, 0, [30], [-36], [-24, 84], [-46, 100], { gd: 1 }), f: k(48, 86, 16, 100, 0, 0, [30], [-36], [-14, 92], [-40, 110], { gd: 1 }) },
  fin: [[0.12, k(48, 87, 16, 102, 0, 0, [30], [-36], [-12, 90], [-38, 108], { gd: 1 })], [0.24, k(58, 2, 6, 8, 0, 0, [32], [-30], [42, 112], [-36, 44], { gd: 1 })], [0.5, k(56, -3, 6, 2, -3, 0, [32], [-30], [42, 112], [-34, 42], { gd: 1 })], [0.6, k(54, -6, 4, -4, -14, 3, [32], [-32], [38, 122], [-30, 40], { gd: 1 })], [0.67, k(54, -6, 4, -4, -12, 3, [32], [-32], [30, 129], [-30, 40], { gd: 1 })],
    [0.82, k(36, 24, 22, 44, 18, -2, [44], [-42], [44, 14], [-14, 12], { gd: 1 })], [1, k(34, 28, 24, 48, 20, -3, [44], [-42], [46, 10], [-10, 8], { gd: 1 })]],
  mod: (q, e, p, i) => { const H = e.mv && e.mv.id === 'kpLv3Air' ? e.mv.kHits : null; e.f.kpHide = false; lift(q, e); const m = MEM.get(e.f) || {}, a = H ? e.t - (H[H.length - 1].su - 1) : 99, sf = game.superFlash && game.superFlash.f === e.f;
    if (a < 28 || sf) { q.kh = null; } if (H && a > 14 && a < 40) { const w = Math.sin((a - 14) * 0.62) * ss((a - 14) / 4) * ss((40 - a) / 5); q.a1u += w * 9; q.a1l += w * 20; } return q; } };
const MEM = new WeakMap();
S.sup({ kpRapids: RAPIDS, kpGreatFlood: FLOOD, kpLv2Air: SKIP, kpLv3Air: RAIN });

/* ================= in the air ================= */
const CURL = k(52, 34, 22, 50, 6, -3, [26, 38], [2, 34], [36, 62], [20, 52]);
const REACH = k(60, 10, 8, 34, 0, 2, [24, 2], [-22, 0], [46, 56], [-40, 66]);
/* the claws that hit stay where the game has them as long as they can hit; only the body lives */
const air = (P, names, o = {}) => { if (P.stay) { const a = { ...P.hits[0].s }; a.t += 3; a.hd = (a.hd || 0) - 3; P.fin = [[0.58, a]].concat(P.fin); } /* (the stretch is held while the claws can hit) */ P.mod = (q, e, p, i) => { if (e.live && i >= 0) { const g = lkJ(e.f, p, e.f.hipUp), a = e.t - e.S; if (e.y <= 4) q.hu = hipFor(q); for (const n of names.split(' ').filter(Boolean)) place(q, n, g[n][0], g[n][1] - e.y, 1); if (o.live) o.live(q, a); } return o.mod ? o.mod(q, e) || q : q; }; return P; };
S.air({
  /* curled like a carp, then the far claw is thrown out of the whole uncoiled length of him */
  'Air Rake': air({ pre: [[0.5, k(52, 24, 22, 44, -6, -2, [28, 38], [4, 36], [30, 58], [-34, 88], { tw: 34 })], [0.8, k(53, 14, 20, 44, -10, 3, [26, 36], [0, 30], [34, 56], [-40, 98], { tw: 40 })]], hits: [{ s: k(56, 46, -2, 58, -4, 8, [-22, 18], [-56, 34], [-34, 52], [65, 82], { tw: -34 }) }], fin: [[1, REACH]], stay: 1 }, 'h2'),
  /* arched back with both claws behind his ears, then shut like a jaw, frog legs wide */
  'Air Rending Claws': air({ pre: [[0.24, k(57, 2, 4, 20, -6, 0, [32, 16], [-32, 14], [46, 108], [30, 66])], [0.5, k(56, -10, 0, 12, -12, 0, [32, 26], [-38, 20], [26, 136], [46, 106])], [0.82, k(58, -20, -6, 6, -18, 2, [36, 20], [-46, 26], [-2, 146], [6, 144], { bly: 0.3 })]], hits: [{ s: k(54, 26, 14, 50, 2, 8, [48, 16], [-50, 14], [61, 71], [63, 124]) }], fin: [[1, REACH]], stay: 1 }, 'h1 h2'),
  /* a bird of prey's stoop: foot and claw go down together, the shell and the other claw hang back */
  'Air Claw Drop': air({ pre: [[0.5, k(50, 2, 16, 34, 0, 0, [34, 46], [6, 38], [30, 96], [-44, 82], { tw: -20 })], [0.8, k(50, -6, 14, 38, -8, 4, [36, 54], [2, 38], [26, 108], [-48, 92], { tw: -28 })]], hits: [{ s: k(56, -12, 10, 40, 8, 7, [60, 27], [-18, 36], [46, 52], [-54, 116], { tw: 22 }) }], fin: [[1, REACH]], stay: 1 }, 'f1'),
  /* a lump of water: rolled up behind both fists of webbed claws, the knees pulled in wide */
  'Water Drop': air({ pre: [[0.24, k(55, 6, 8, 20, -4, 0, [26, 24], [-22, 16], [46, 106], [30, 66])], [0.5, k(54, -2, 6, 14, -10, 0, [22, 32], [-20, 24], [24, 136], [46, 104], { bly: 0.4 })], [0.82, k(56, -10, 2, 8, -16, -2, [26, 34], [-22, 28], [-2, 144], [6, 142], { bly: 0.8 })]], hits: [{ s: k(48, 22, 26, 42, 12, -3, [40, 38], [-8, 28], [53, 99], [54, 86], { bly: 0.6 }) }], fin: [[1, REACH]], stay: 1 }, 'h1 h2'),
  /* head first, one claw ahead, everything else swept back along the shell */
  'Claw Dive': air({ pre: [[0.25, CURL], [0.5, k(53, 32, 20, 54, -4, 1, [22, 40], [-4, 38], [10, 48], [-14, 58], { tw: -16 })], [0.8, k(54, 30, 18, 58, -14, 4, [16, 40], [-12, 42], [-26, 62], [-30, 70], { tw: -34 })]], hits: [{ s: k(58, 66, -4, 74, 0, 10, [-44, 40], [-62, 62], [60, 96], [-52, 78], { tw: 30 }) }], fin: [[1, REACH]], stay: 1 }, 'h1'),
  /* everything spread, webs and all, the belly first */
  'Belly Flop': air({ pre: [[0.4, k(52, 16, 16, 34, -8, 0, [32, 36], [-10, 32], [40, 74], [-34, 80])], [0.8, k(58, -4, -4, 20, -16, 3, [44, 34], [-44, 36], [44, 132], [-46, 124], { bly: 0.8 })]], hits: [{ s: k(50, 70, -12, 62, -10, 6, [-26, 14], [-66, 52], [72, 98], [62, 34], { bly: 1.1 }) }], fin: [[1, REACH]], stay: 1 }, 'h1'),
  /* straight down from as high as he can reach; the claws stay in, the haunches and the shell come after */
  'Claw Plunge': air({ pre: [[0.25, CURL], [0.46, k(56, 16, 10, 28, -8, 0, [26, 24], [-10, 22], [42, 92], [42, 94])], [0.7, k(62, -10, -4, 8, -18, 4, [16, 2], [-22, 10], [30, 156], [-6, 156])], [0.85, k(60, -4, 0, 22, -16, 6, [30, 30], [-26, 34], [38, 150], [10, 152], { bly: 0.4 })]], hits: [{ s: k(52, 34, 12, 54, 4, 9, [46, 18], [-34, 30], [61, 71], [63, 124]), f: k(34, 24, 18, 42, 12, 2, [50], [-46], [61, 60], [60, 90]) }], fin: [[0.12, k(28, 48, 18, 58, 14, 4, [50], [-46], [66, 62], [60, 92])], [0.4, k(33, 44, 16, 50, -8, 5, [48], [-46], [62, 66], [62, 100])], [0.6, k(36, 32, 14, 46, -4, 4, [46], [-44], [62, 58], [62, 86])], [0.84, k(43, 22, 14, 42, 6, 3, [40], [-39], [50, 40], [30, 40])], [1, k(48, 18, 12, 32, 4, 0, [34], [-36], [34, 44], [2, 42])]] }, 'h1 h2'),
  /* into the shell, spinning; it lies there like a dropped bowl; then the head looks out */
  'Shell Drop': air({ roll: 1, pre: [[0.4, k(50, 60, 20, 60, 24, -6, [22, 34], [4, 34], [46, 46], [36, 42])], [0.8, BALL]], hits: [{ s: k(34, 74, 22, 68, 24, -10, [24, 6], [-2, 4], [50, 26], [34, 22]), f: k(30, 72, 24, 66, 26, -11, [26, 4], [0, 4], [50, 22], [34, 18]) }], fin: [[0.14, k(31, 70, 22, 62, 14, -4, [26, 4], [0, 4], [50, 20], [34, 16])], [0.32, k(32, 66, 18, 66, -14, 9, [28], [-6], [56, 14], [36, 10])], [0.52, k(32, 64, 18, 58, 10, 9, [30], [-8], [58, 9], [36, 9])], [0.78, k(40, 40, 14, 46, 6, 3, [34], [-22], [46, 24], [8, 24])], [1, k(48, 18, 12, 32, 4, 0, [34], [-36], [34, 44], [2, 42])]] }, '')
});
S.jump({ up: k(66, 16, -4, 30, -12, 6, [-2, -14], [-28, -6], [52, 118], [-30, 60]), top: k(52, 20, 18, 40, 2, 0, [38, 34], [-12, 32], [46, 66], [-34, 74]), fall: k(62, 8, 2, 40, 8, 5, [38, 8], [-40, 12], [62, 98], [-58, 100], { bly: 0.15 }), land: k(26, 30, 18, 44, 10, 0, [50], [-48], [50, 12], [-30, 14]) });

/* ================= the picture round it ================= */
/* every act starts from what was drawn last, whoever drew it (take-off, press out of the stance) */
{ const b = LOOK.kappa.pose; LOOK.kappa.pose = function (e, p) { const q = b.apply(this, arguments) || p, m = kit.mem(e.f), hold = e.mv && e.sup; if (e.f.kpHide && !(e.mv && (e.id === 'kpLv2Air' || e.id === 'kpShellSpinDash'))) e.f.kpHide = false;
  if (m.fr !== game.frame || !hold) { m.last = { ...q, hu: q.hu == null ? e.y > 0 ? e.f.hipUp : hipFor(q) : q.hu }; m.fr = game.frame; } return q; }; }
/* a belly full of breath; and the colours he wears, for the limbs of the skipping shell */
const COL = new WeakMap(), fwd = (J, u, b) => [J.hip[0] + (J.sh[0] - J.hip[0]) * u + J.td[1] * b, J.hip[1] + (J.sh[1] - J.hip[1]) * u - J.td[0] * b];
{ const b = DRAWERS.kappa; DRAWERS.kappa = function (J, C, o) { const f = LKF_NOW, mine = f && f.key === 'kappa' ? f : null; if (mine && C !== FLASH && C.skin !== C.belly) COL.set(mine, C); b.apply(this, arguments); const v = mine && !mine.kpHide && mine.pose ? clamp(mine.pose.bly || 0, 0, 1.3) : 0; if (v < 0.05) return;
  const c = fwd(J, 0.4, 5 + 5 * v), d = fwd(J, 0.66, 4 + 2.5 * v); dot(c, 13 + 3.5 * v, C.skin); dot(d, 11 + 2 * v, C.skin); dot(c, 11 + 3.5 * v, C.belly); dot(d, 9 + 2 * v, C.belly); seg(J.sh, J.e1, 8, C.skin); }; }
/* Skipping Shell: between two skips a limb or the head comes out of it, and is gone again before the next. Same path as the shell itself (js/looks/kappa.js shellX). */
const PEEP = [['head'], ['arms'], ['head', 'legs'], ['arms', 'legs'], ['head', 'arms'], ['legs'], ['head', 'arms', 'legs']];
const path = (e, H, mf) => { const n = H.length, g = e.hitKind === 'block', T = Math.max(66, e.sr && e.sr.miss ? e.sr.px : e.dist), C = i => H[i].su - 1, at = i => g ? T - 48 : i % 2 ? T + 42 : T - 44, turn = i => g ? T - 116 : i % 2 ? T - 92 : T + 88, P = [[C(0), at(0)]]; for (let i = 0; i < n - 2; i++) P.push([(C(i) + C(i + 1)) / 2, turn(i)], [C(i + 1), at(i + 1)]); P.push([C(n - 2) + 8, turn(n - 2)]);
  for (let i = 1; i < P.length; i++) if (mf <= P[i][0]) return mix(P[i - 1][1], P[i][1], clamp((mf - P[i - 1][0]) / (P[i][0] - P[i - 1][0]), 0, 1)); return P[P.length - 1][1]; };
const web = (a, b, r, C) => { seg(a, b, 6.5, C.skin); const x = b[0] - a[0], y = b[1] - a[1], L = Math.hypot(x, y) || 1, ux = x / L, uy = y / L; for (const s of [-0.7, 0, 0.7]) { const cx = ux * Math.cos(s) - uy * Math.sin(s), cy = ux * Math.sin(s) + uy * Math.cos(s); seg(b, [b[0] + cx * r, b[1] + cy * r], 3, C.skin); } dot(b, 4.2, C.skin); };
const limbs = e => { const m = e.mv, f = e.f, H = m && m.id === 'kpLv2Air' && f.kpHide && m.kHits, C = COL.get(f); if (!H || !C) return; const mf = f.mf, n = H.length; let i = -1; for (let j = 0; j < n - 1; j++) if (mf >= H[j].su - 1) i = j; if (i < 0 || i >= PEEP.length) return; const u = (mf - H[i].su + 1) / (H[i + 1].su - H[i].su), v = ss((u - 0.12) / 0.22) * ss((0.92 - u) / 0.22); if (v < 0.05) return;
  const x = path(e, H, mf), y = 117 + Math.abs(Math.sin((mf - H[0].su + 1) / 5 * 3.14)) * 7, W = PEEP[i], kick = Math.sin(mf * 1.1) * 5; ctx.save(); if (e.sr && e.sr.miss) ctx.globalAlpha *= 0.45; ctx.translate(x, y);
  if (W.includes('arms')) { web([16, 3], [16 + 22 * v, 3 + 20 * v + kick], 6.5, C); web([-14, 3], [-14 - 20 * v, 3 + 19 * v - kick], 6.5, C); }
  if (W.includes('legs')) { web([-12, -4], [-12 - 24 * v, -4 - 17 * v - kick], 7, C); web([9, -5], [9 + 13 * v, -5 - 22 * v + kick], 7, C); }
  if (W.includes('head')) { const hx = 18 + 20 * v, hy = 2 + 7 * v; seg([14, 0], [hx, hy], 8, C.skin); dot([hx, hy], 12, C.skin); ctx.fillStyle = C.beak; ctx.beginPath(); ctx.moveTo(hx + 8, hy); ctx.quadraticCurveTo(hx + 19, hy - 1, hx + 17, hy - 5); ctx.quadraticCurveTo(hx + 11, hy - 6, hx + 7, hy - 4); ctx.closePath(); ctx.fill(); dot([hx + 4, hy + 4], 4.8, '#ffffff'); dot([hx + 5.4, hy + 3.8], 2.7, '#1a1a1a'); LK.ell(hx - 1, hy + 12.5, 9.5, 3.2, '#b9d8d0'); LK.ell(hx - 1, hy + 13, 7.4, 2, C.water); }
  ctx.restore(); };
{ const b = LOOK.kappa.fx; LOOK.kappa.fx = function (e) { limbs(e); return b.apply(this, arguments); }; }
})();
