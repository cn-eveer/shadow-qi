'use strict';
/* ALDRIC, AIR ATTACKS AND SUPERS (js/looks/spec/show.js). DRAWING ONLY.
   Ritual: he grounds the shield, bows his head beside it, lifts the sword in salute. Cross of Judgement = he strikes himself, shield and sword in turn; Sanctuary = a prayer over the planted sword that ends on his feet;
   Homeward Shield = thrown like a discus, met and sent off again, caught on landing; Sword of Dawn = he calls the great sword down, one command a phrase, and kneels when it has come.
   v(hip height, lean, head, front foot, rear foot, sword hand, shield hand, blade, x) as in js/looks/move/paladin.js: stage px over his feet; blade in degrees (0 forward, 90 up, -90 down), it always takes the short way from the key before;
   sword hand also ['a', upper arm, forearm]; x.sh = tilt of the shield, x.sx = how far it is turned open, x.pl = 1: the sword stands on its point, hand on the pommel. */
(() => { const { clamp, mix, ss, RAD } = LK, kit = MO.make('paladin', { props: ['bl', 'sh', 'sx', 'pl'], lead: { a2u: 0.9, bl: 0, sh: 0.8, sx: 0.8, pl: 0 } }), Z = kit.Z, S = STAGE_ACT('paladin', kit);
const PR = ['bl', 'sh', 'sx', 'pl'], near = (a, b) => a + ((((b - a) % 360) + 540) % 360 - 180), soft = ss, go = k => Math.pow(k, 1.6), sink = k => 1 - Math.pow(1 - k, 2.2);
const v = (H, t, hd, f1, f2, h1, h2, bl, x) => { const arm = h1[0] === 'a', q = kit.V(H, t, hd, f1, f2, arm ? [20, H + 30] : h1, h2, { sh: 0, sx: 1, pl: 0, ...(x || {}) }); q.bl = bl; if (arm) { q.a1u = h1[1]; q.a1l = h1[2]; } return q; };
/* every key of a move gets its blade angle next to the one before */
const chain = P => { let a = 60; const c = q => { if (!q) return q; const r = { ...q, bl: q.bx ? q.bl : near(a, q.bl) }; a = r.bl; return r; }, L = K => K && K.map(k => [k[0], c(k[1]), k[2]]), h = o => !o ? o : o.s ? { ...o, w: c(o.w), s: c(o.s), f: c(o.f) } : c(o); const R = { ...P }; R.open = L(P.open); R.pre = L(P.pre); R.hits = (P.hits || []).map(h); if (P.last) R.last = h(P.last); R.fin = L(P.fin); for (const n of ['open', 'pre', 'last', 'fin']) if (!R[n]) delete R[n]; return R; };
/* his own list of moments (frames since the press) for a super whose first blow lands on frame n0 */
const plan = (n0, T) => e => { const d = e.mv.kHits[0].su - 1 + e.S - (e.mv.startup || 0) - n0; return T.map(t => t + d); };

const HOLD = v(73, 1, 1, [29], [-35], ['a', -15, 111], [50, 100], 60, { tw: -12, sh: -1 });
const GROUND = v(65, 7, 8, [27], [-34], ['a', -16, 110], [46, 50], 62, { tw: -6 }), BOW = v(62, 12, 20, [27], [-34], ['a', -12, 114], [47, 48], 68, { tw: -2 }), SALUTE = v(75, -3, 2, [24], [-30], [36, 116], [44, 88], 88, { tw: 8 });

/* ================= Lv2: Cross of Judgement ================= */
const roofBack = v(56, -14, 11, [52, 4], [-24], ['a', 192, 232], [44, 104], 146, { tw: -60, pt: -26 });
S.sup({ alOath: chain({ tail: 34, at: plan(21, [21, 27, 33, 39, 45, 51, 57, 63, 69, 75, 84]),
  open: [[0.24, GROUND], [0.38, BOW], [0.56, BOW], [0.76, SALUTE], [0.86, SALUTE], [1, v(64, -10, 8, [40], [-30], ['a', 150, 196], [46, 106], 122, { tw: -40, pt: -16 })]],
  pre: [[0.5, v(58, -8, 7, [42], [-30], ['a', 188, 230], [46, 106], 144, { tw: -56, pt: -22 })], [0.86, roofBack]],
  hits: [
    /* four: cut from the roof, shield, the blade up out of the tail, and down with all his weight */
    { s: v(50, 24, -14, [56], [-58, 2], [58, 82], [6, 86], -16, { tw: 58, pt: 26, sh: -16, sx: 0.75 }), f: v(48, 26, -15, [56], [-58, 2], [56, 74], [8, 82], -26, { tw: 60, pt: 28, sh: -16, sx: 0.75 }) },
    v(52, 22, -13, [52], [-58], ['a', -38, 40], [68, 104], -62, { tw: -50, pt: -22, sh: 6 }),
    { s: v(68, 2, 1, [36], [-44], [54, 130], [2, 96], 48, { tw: 60, pt: 28, sh: -14, sx: 0.7 }), f: v(75, -7, 9, [30], [-36, 4], [26, 160], [2, 98], 80, { tw: 60, pt: 28, sh: -14, sx: 0.7 }) },
    { s: v(41, 34, -21, [62], [-60, 3], [68, 60], [0, 74], -30, { tw: 66, pt: 30, sh: -22, sx: 0.7 }), f: v(39, 36, -22, [62], [-60, 3], [66, 54], [0, 72], -34, { tw: 68, pt: 32, sh: -22, sx: 0.7 }) },
    /* three: low behind the shield's edge, up past it, and round at the ankles */
    v(40, 28, -17, [50], [-52, 3], ['a', -54, -30], [66, 58], -124, { tw: -54, pt: -24, sh: 30 }),
    { s: v(63, 8, -3, [40], [-48], [62, 122], [-2, 94], 40, { tw: 62, pt: 30, sh: -16, sx: 0.7 }), f: v(66, 0, 5, [36], [-44], [44, 148], [4, 96], 64, { tw: 62, pt: 30, sh: -16, sx: 0.7 }) },
    { s: v(37, 34, -22, [58], [-60, 3], [76, 54], [-2, 76], -19, { tw: 64, pt: 30, sh: -20, sx: 0.65 }), f: v(37, 32, -20, [58], [-60, 3], [70, 60], [-4, 74], -4, { tw: 68, pt: 32, sh: -20, sx: 0.65 }) },
    /* three: the shield thrown up, the point through the gap, the shoulder behind the rim */
    v(76, -5, 7, [28], [-34, 4], ['a', -40, 84], [30, 158], 24, { tw: -52, pt: -20, sh: 20 }),
    { s: v(47, 29, -19, [64], [-64], [81, 94], [4, 84], 0, { tw: 66, pt: 30, sh: -22, sx: 0.6 }), f: v(46, 31, -20, [64], [-64], [82, 92], [2, 82], 0, { tw: 68, pt: 32, sh: -22, sx: 0.6 }) },
    v(45, 32, -20, [56], [-60, 3], ['a', -34, 118], [78, 100], 72, { tw: -54, pt: -22, sh: 14 })],
  last: { w: v(76, -15, 13, [34, 26], [-20], ['a', 200, 214], [40, 122], 128, { tw: -50, pt: -24, sh: 8 }), s: v(38, 38, -24, [66], [-62, 3], [72, 56], [-6, 70], -30, { tw: 68, pt: 32, sh: -26, sx: 0.65 }), f: v(35, 40, -25, [66], [-62, 3], [70, 48], [-8, 66], -30, { tw: 72, pt: 34, sh: -26, sx: 0.65 }) },
  fin: [[0.26, v(35, 39, -24, [66], [-62, 3], [70, 49], [-6, 67], -29, { tw: 70, pt: 33, sh: -24, sx: 0.65 })], [0.44, v(58, 10, -3, [42], [-48], [50, 84], [26, 90], -24, { tw: 40, sh: -8, sx: 0.9 }), soft], [0.62, SALUTE], [0.78, SALUTE], [1, HOLD]] }) });

/* ================= Lv3: Sanctuary ================= */
const K = (H, t, hd, y, h2, x) => v(H, t, hd, [40], [-42, 2], [43, y], h2, -90, { pl: 1, tw: 4, ...(x || {}) });
S.sup({ alSanctuary: chain({ tail: 40, at: plan(19, [19, 25, 31, 37, 43, 49, 55, 61, 67, 73, 79, 85, 91, 99]),
  open: [[0.2, GROUND], [0.36, BOW], [0.58, BOW], [0.8, SALUTE], [1, v(77, -6, 6, [22], [-26, 2], ['a', 178, 186], [46, 92], 90, { tw: 10 })]],
  pre: [[0.42, v(74, -2, 3, [26], [-30], [44, 136], [46, 90], 14, { tw: 10 })], [0.72, v(76, -5, 6, [30, 6], [-28], [40, 142], [46, 88], -88, { pl: 1, tw: 10 })]],
  hits: [
    /* head bowed over the hilt */
    { s: K(41, 26, 20, 80, [60, 56]), f: K(43, 23, 18, 82, [60, 57]) }, { s: K(41, 26, 22, 80, [60, 55]), f: K(43, 23, 20, 82, [60, 57]) }, { s: K(41, 27, 23, 79, [60, 55]), f: K(42, 25, 22, 81, [59, 57]) }, { s: K(38, 32, 26, 74, [61, 52]), f: K(39, 30, 24, 76, [60, 54]) },
    /* he looks up */
    { s: K(42, 24, 14, 80, [60, 57]), f: K(43, 21, 10, 82, [60, 58]) }, { s: K(43, 20, 5, 81, [60, 60]), f: K(44, 16, 1, 83, [60, 62]) }, { s: K(44, 15, -3, 82, [59, 66]), f: K(45, 11, -5, 84, [58, 68]) }, { s: K(47, 3, -8, 85, [54, 74], { tw: -6 }), f: K(48, 1, -9, 87, [54, 77], { tw: -8 }) },
    /* the shield comes up from the floor */
    { s: K(46, 7, -5, 85, [57, 84], { tw: -10 }), f: K(47, 5, -4, 86, [57, 87], { tw: -12 }) }, { s: K(47, 7, -5, 86, [58, 95], { tw: -14 }), f: K(48, 5, -4, 87, [57, 98], { tw: -16 }) }, { s: K(48, 7, -5, 87, [58, 107], { tw: -18, sh: 4 }), f: K(49, 5, -4, 88, [57, 110], { tw: -20, sh: 4 }) }, { s: K(50, 10, -7, 88, [62, 116], { tw: -28, sh: 8 }), f: K(49, 9, -5, 87, [60, 114], { tw: -26, sh: 8 }) },
    { s: K(43, 20, 6, 82, [46, 86], { tw: 4 }), f: K(38, 28, 17, 76, [38, 68], { tw: 14 }) }],
  last: { w: K(39, 27, 14, 77, [37, 67], { tw: 16 }), s: v(70, 0, -3, [34], [-32], [40, 94], [38, 154], -90, { pl: 1, tw: -44, pt: -16, sh: 14 }), f: v(76, -4, 0, [30], [-28, 2], [38, 98], [34, 162], -90, { pl: 1, tw: -48, pt: -18, sh: 18 }) },
  fin: [[0.2, v(76, -4, 0, [30], [-28, 2], [38, 98], [34, 161], -90, { pl: 1, tw: -48, pt: -18, sh: 18 })], [0.32, v(75, -2, 1, [28], [-30], [44, 124], [46, 122], 6, { tw: -20, sh: 6 })], [0.44, v(78, -7, 5, [24], [-26, 2], ['a', 180, 188], [44, 92], 92, { tw: 20 })], [0.68, v(78, -8, 5, [24], [-26, 2], ['a', 180, 189], [44, 90], 93, { tw: 20 })], [0.84, SALUTE], [1, HOLD]] }) });

/* ================= in the air (feet = his own height, about 30 px over the floor) ================= */
/* Lv2: Homeward Shield. While it flies (from frame 12 until 8 frames after the last blow) the shield hand is empty; it passes in front of him half way through every second gap: there he meets it. */
S.sup({ alLv2Air: chain({ tail: 30, at: plan(21, [15.5, 21, 27, 37.5, 43, 49, 59.5, 65, 71, 81.5, 87, 95, 103]),
  open: [[0.26, v(62, 8, 14, [30, 24], [-16, 12], ['a', -12, 112], [44, 78], 66, { tw: 0 })], [0.42, v(62, 9, 16, [30, 25], [-16, 12], ['a', -10, 114], [44, 76], 68, { tw: 0 })], [0.66, v(66, -2, 3, [26, 18], [-18, 2], [36, 112], [44, 92], 88, { tw: 6 })], [1, v(64, -4, 4, [32, 28], [-20, 4], [50, 112], [-18, 84], 44, { tw: 56, pt: 20, sh: -10, sx: 0.8 })]],
  pre: [[0.68, v(58, -9, 7, [40, 26], [-22, 0], [54, 106], [-38, 86], 28, { tw: 74, pt: 32, sh: -20, sx: 0.7 })]],
  hits: [
    /* the discus: the whole body goes round, the arm last */
    { s: v(60, 20, -12, [34, 6], [-44, 4], ['a', -34, 84], [68, 98], 28, { tw: -66, pt: -30 }) },
    v(56, 28, -17, [40, 4], [-50, 10], ['a', -46, 74], [52, 74], 14, { tw: -76, pt: -34 }),
    { s: v(62, 0, 2, [32, 24], [-20, 2], ['a', -14, 104], [38, 96], 54, { tw: -14 }), e: soft },
    /* met with the open hand, sent off backhand */
    { s: v(57, -11, 8, [44, 20], [-20, -4], ['a', -40, 76], [34, 89], 10, { tw: 26, pt: 14 }), e: soft },
    { s: v(60, 20, -12, [40, 4], [-48, 6], ['a', 30, 70], [68, 96], 48, { tw: -62, pt: -28 }) },
    { s: v(62, 4, 0, [16, 6], [-10, 26], ['a', 80, 130], [40, 92], 84, { tw: -20 }), e: soft },
    /* met low on the other knee, thrown up from below */
    { s: v(50, 6, -2, [20, -10], [-30, 14], ['a', 186, 214], [34, 87], 128, { tw: 40, pt: 18 }), e: soft },
    { s: v(68, 4, -3, [22, -6], [-28, -14], ['a', 150, 176], [64, 118], 116, { tw: -58, pt: -26 }) },
    { s: v(63, 0, 2, [32, 26], [-22, 4], ['a', 20, 112], [38, 98], 66, { tw: -16 }), e: soft },
    /* met with both knees up, and the longest throw */
    { s: v(56, -14, 11, [40, 34], [-10, 14], ['a', -30, 90], [34, 89], 30, { tw: 52, pt: 24 }), e: soft },
    { s: v(56, 30, -19, [46, 4], [-58, 12], ['a', -62, 52], [76, 94], 2, { tw: -72, pt: -34 }) },
    /* the arm stays out, waiting for it */
    { s: v(64, 0, 0, [28, 16], [-24, -2], ['a', -20, 104], [56, 98], 56, { tw: -34, pt: -10 }), e: soft }],
  last: { s: v(66, -2, 1, [26, 8], [-22, -8], ['a', -22, 104], [56, 96], 58, { tw: -38, pt: -12 }), e: soft },
  fin: [[0.11, v(58, -6, 5, [34, 2], [-30, 0], ['a', -24, 108], [40, 106], 60, { tw: 10, sh: -8 }), sink], [0.24, v(42, 20, -10, [42], [-42, 3], ['a', -34, 108], [54, 84], 56, { tw: -22, sh: 6 }), soft], [0.52, v(42, 19, -9, [42], [-42, 3], ['a', -34, 109], [55, 86], 56, { tw: -24, sh: 6 })], [0.8, v(66, 5, -1, [33], [-38], ['a', -18, 110], [50, 98], 60, { tw: -12 })], [1, HOLD]] }) });

/* Lv3: Sword of Dawn. He does not strike: he points, and it falls. */
const UPH = v(70, -9, 6, [22, 8], [-20, -10], ['a', 184, 192], [44, 96], 92, { tw: 24, pt: 10 });
S.sup({ alLv3Air: chain({ tail: 40, at: plan(21, [21, 31, 41, 51, 61, 71, 81, 91, 101, 111, 121, 131, 141, 151, 167]),
  open: [[0.24, v(62, 9, 16, [30, 24], [-16, 12], ['a', -10, 114], [42, 80], 68)], [0.42, v(62, 10, 18, [30, 25], [-16, 12], ['a', -10, 114], [42, 80], 69)], [0.64, v(66, -2, 3, [26, 18], [-18, 2], [36, 114], [44, 92], 88, { tw: 6 })], [1, UPH]],
  pre: [[0.62, v(72, -12, 8, [24, 14], [-22, -12], ['a', 186, 195], [42, 98], 95, { tw: 28, pt: 12 })]],
  hits: [
    /* the first call: from the sky to the mark, then the point beats time */
    { s: v(58, 22, -13, [40, 18], [-46, 4], [70, 96], [12, 84], -14, { tw: 56, pt: 26, sh: -12, sx: 0.8 }), f: v(56, 24, -14, [40, 18], [-46, 4], [69, 90], [12, 82], -19, { tw: 58, pt: 26, sh: -12, sx: 0.8 }) },
    { w: v(60, 15, -8, [38, 20], [-42, 4], [64, 106], [18, 88], 6, { tw: 44, sh: -8, sx: 0.85 }), s: v(57, 23, -14, [40, 18], [-46, 4], [70, 92], [12, 84], -17, { tw: 56, sh: -12, sx: 0.8 }) },
    { w: v(61, 13, -7, [38, 21], [-41, 4], [62, 110], [20, 89], 12, { tw: 40, sh: -8, sx: 0.85 }), s: v(56, 24, -15, [41, 18], [-47, 4], [69, 90], [12, 82], -20, { tw: 58, sh: -12, sx: 0.8 }) },
    { w: v(67, -6, 5, [30, 26], [-26, -4], ['a', 160, 190], [40, 98], 104, { tw: -10 }), s: v(50, 32, -20, [48, 10], [-54, 8], [66, 72], [4, 76], -34, { tw: 64, pt: 30, sh: -18, sx: 0.7 }) },
    /* the second: across from the other shoulder, and the shield presses it home */
    { w: v(62, 2, 1, [18, 2], [-14, 24], [26, 112], [44, 100], 134, { tw: -44, pt: -18 }), s: v(60, 12, -7, [16, -4], [-34, 20], [70, 112], [10, 92], 8, { tw: 52, pt: 20, sh: -10, sx: 0.8 }) },
    { w: v(62, 4, -1, [16, -2], [-30, 22], ['a', -14, 100], [34, 122], 54, { tw: 4, sh: -6 }), s: v(58, 16, -10, [16, -6], [-36, 20], ['a', -26, 98], [62, 92], 48, { tw: -40, pt: -14, sh: 10 }) },
    { w: v(61, 8, -4, [16, -4], [-33, 21], ['a', -20, 100], [54, 112], 54, { tw: -26, sh: 2 }), s: v(57, 18, -11, [16, -7], [-37, 19], ['a', -28, 98], [62, 86], 46, { tw: -44, pt: -16, sh: 12 }) },
    { w: v(67, -8, 7, [22, 14], [-22, 6], ['a', -20, 108], [28, 154], 60, { tw: 14, sh: 10 }), s: v(50, 30, -18, [44, 4], [-48, 10], ['a', -38, 112], [68, 68], 62, { tw: -54, pt: -24, sh: 22 }) },
    /* the third: the blade stays high and dips */
    { w: v(66, -7, 5, [34, 32], [-20, 0], ['a', 176, 196], [44, 100], 108, { tw: -20 }), s: v(64, 6, -4, [36, 30], [-30, 0], [58, 138], [34, 92], 40, { tw: 40, pt: 14, sh: -4 }) },
    { w: v(66, 0, 1, [35, 32], [-26, -1], [44, 148], [38, 94], 66, { tw: 28 }), s: v(63, 8, -5, [36, 29], [-32, 1], [62, 130], [32, 90], 28, { tw: 44, pt: 16, sh: -5 }) },
    { w: v(68, -10, 7, [30, 36], [-24, -6], ['a', 186, 200], [42, 100], 112, { tw: -24 }), s: v(48, 34, -22, [48, 8], [-56, 10], [70, 66], [2, 74], -32, { tw: 66, pt: 30, sh: -20, sx: 0.7 }) },
    /* the last: with every beat he and the sword stand higher */
    { s: v(56, 18, -11, [36, 6], [-42, 2], [68, 100], [16, 86], 6, { tw: 50, pt: 20, sh: -8, sx: 0.85 }), f: v(60, 12, -7, [32, 4], [-36, -2], [66, 112], [22, 90], 18, { tw: 44, pt: 16, sh: -6, sx: 0.9 }) },
    { s: v(62, 7, -4, [28, 2], [-30, -6], [60, 126], [28, 92], 32, { tw: 38, pt: 14 }), f: v(66, 1, 0, [26, 2], [-26, -9], [50, 142], [34, 94], 52, { tw: 34, pt: 12 }) },
    { s: v(68, -3, 2, [24, 4], [-22, -12], [40, 154], [40, 96], 70, { tw: 30, pt: 10 }), f: v(73, -11, 7, [22, 10], [-20, -16], ['a', 184, 194], [44, 100], 94, { tw: 28, pt: 12 }) }],
  last: { w: v(75, -16, 11, [26, 20], [-24, -18], ['a', 192, 204], [42, 104], 106, { tw: 24, pt: 10 }), s: v(44, 38, -25, [54, -8], [-56, 4], [72, 56], [-4, 70], -40, { tw: 68, pt: 32, sh: -24, sx: 0.65 }), f: v(40, 38, -25, [54, -10], [-56, 0], [70, 52], [-4, 68], -42, { tw: 70, pt: 32, sh: -24, sx: 0.65 }) },
  fin: [[0.14, v(38, 36, -23, [54], [-54, 3], [68, 54], [0, 68], -42, { tw: 66, pt: 30, sh: -22, sx: 0.7 })], [0.32, K(43, 16, 2, 84, [58, 58])], [0.42, K(41, 25, 22, 80, [60, 55])], [0.66, K(41, 26, 23, 80, [60, 55])], [0.8, v(62, 6, 0, [36], [-38], [44, 104], [50, 82], 6, { tw: 0 })], [1, HOLD]] }) });

/* ================= attacks from a jump ================= */
const FALL = v(66, 3, 0, [27, 3], [-20, -6], ['a', -18, 108], [48, 98], 60, { tw: -12 }), LANDED = v(43, 20, -10, [42], [-40, 3], ['a', -32, 108], [53, 84], 54, { tw: -16, sh: 5 });
S.air({
  /* the hilt, driven down over the shield like a hammer; the rear leg goes the other way */
  'Air Pommel': chain({ pre: [[0.5, v(66, -8, 6, [34, 34], [-8, 20], ['a', 60, 150], [40, 106], 96, { tw: -44, pt: -20 })], [0.78, v(66, -11, 9, [38, 36], [-12, 12], ['a', 110, 186], [44, 108], 118, { tw: -56, pt: -26 })]],
    hits: [{ s: v(56, 26, -16, [22, 22], [-46, 16], [43, 93], [20, 76], 84, { tw: 56, pt: 26, sh: -8, sx: 0.85 }), f: v(54, 30, -18, [20, 18], [-50, 20], [46, 84], [14, 74], 70, { tw: 60, pt: 28, sh: -10, sx: 0.8 }), lk: 'h1', ln: 3 }], fin: [[0.55, v(62, 8, -3, [26, 12], [-26, 4], ['a', -6, 100], [40, 90], 60, { tw: 0 })], [1, FALL]] }),
  /* roof guard at the top, both heels drawn up, then the harness falls behind the edge */
  'Air Cleave': chain({ pre: [[0.6, v(68, -8, 7, [30, 34], [-20, 26], ['a', 176, 214], [44, 106], 126, { tw: -48, pt: -20 })], [0.88, v(66, -15, 12, [36, 32], [-34, 30], ['a', 200, 236], [48, 104], 152, { tw: -62, pt: -28 })]],
    hits: [{ s: v(56, 14, -8, [34, 20], [-46, 14], [54, 118], [10, 84], 8, { tw: 28, pt: 28, sh: -16, sx: 0.75 }), f: v(50, 34, -22, [26, 12], [-56, 22], [62, 74], [0, 74], -38, { tw: 68, pt: 32, sh: -20, sx: 0.7 }), lk: 'h1', ln: 3 }], fin: [[0.3, v(52, 30, -18, [28, 10], [-48, 16], [58, 74], [8, 78], -34, { tw: 56, sh: -12, sx: 0.8 })], [1, FALL]] }),
  /* sabaton first: he leans away behind the shield, the sword balances behind him */
  'Air Knee': chain({ pre: [[0.5, v(64, 6, -2, [26, 38], [-16, 12], ['a', -20, 106], [42, 100], 60, { tw: 20, pt: 20 })], [0.8, v(62, 0, 2, [30, 46], [-20, 0], ['a', -30, 100], [38, 102], 58, { tw: 36, pt: 30 })]],
    hits: [{ s: v(59, -18, 12, [72, 79], [-26, -8], ['a', -46, 78], [26, 104], 36, { tw: -36, pt: -34, sh: -8 }), f: v(58, -20, 13, [70, 74], [-30, -6], ['a', -50, 76], [24, 102], 34, { tw: -40, pt: -36, sh: -8 }), lk: 'f1', ln: 3 }], fin: [[0.45, v(62, -4, 3, [40, 24], [-22, 0], ['a', -26, 100], [40, 98], 54, { tw: -20 })], [1, FALL]] }),
  /* the shield hauled up by the rim, then its point comes down with him on top */
  'Air Shield Drop': chain({ pre: [[0.5, v(66, -6, 6, [32, 34], [-14, 22], ['a', -16, 110], [32, 140], 62, { tw: 20, sh: 8 })], [0.8, v(67, -13, 11, [36, 36], [-18, 18], ['a', -24, 112], [22, 160], 64, { tw: 34, pt: 16, sh: 14 })]],
    hits: [{ s: v(56, 24, -15, [26, 24], [-44, 18], ['a', -38, 112], [60, 104], 66, { tw: -54, pt: -26, sh: 16 }), f: v(50, 34, -22, [24, 16], [-54, 24], ['a', -46, 112], [66, 74], 68, { tw: -60, pt: -28, sh: 26 }), lk: 'h2', ln: 3 }], fin: [[0.35, v(53, 28, -17, [26, 14], [-46, 16], ['a', -40, 112], [62, 78], 66, { tw: -50, sh: 20 })], [1, FALL]] }),
  /* ↓: he rides down on the shield, knees packed behind it */
  'Shield Dive': chain({ pre: [[0.4, v(68, -4, 5, [30, 36], [-12, 26], ['a', -16, 110], [38, 124], 62, { tw: 10, sh: 6 })], [0.8, v(66, -8, 8, [34, 42], [-10, 32], ['a', -26, 112], [36, 118], 66, { tw: 20, sh: 10 })]],
    hits: [{ s: v(56, 28, -17, [28, 30], [-34, 34], ['a', -44, 114], [50, 98], 72, { tw: -50, pt: -22, sh: 24 }), f: v(54, 32, -20, [26, 26], [-42, 36], ['a', -48, 114], [54, 96], 74, { tw: -56, pt: -24, sh: 30 }), lk: 'h2', ln: 9 }], fin: [[0.5, v(58, 20, -12, [28, 18], [-34, 18], ['a', -34, 112], [54, 92], 66, { tw: -36, sh: 14 })], [1, FALL]] }),
  /* ↓: the sword turned over, hand on the pommel, his weight goes down the blade */
  'Plunging Sword': chain({ pre: [[0.4, v(68, -6, 6, [30, 32], [-16, 26], [40, 146], [44, 100], 30, { tw: 4 })], [0.8, v(68, -10, 8, [34, 38], [-26, 36], [38, 152], [42, 98], -72, { tw: 10, pl: 1 })]],
    hits: [{ s: v(58, 20, -12, [18, 28], [-40, 36], [39, 112], [12, 86], -84, { tw: 46, pt: 20, pl: 1, sh: -12, sx: 0.8 }), f: v(55, 28, -17, [16, 26], [-48, 38], [48, 98], [8, 80], -86, { tw: 52, pt: 24, pl: 1, sh: -14, sx: 0.75 }) }], fin: [[0.5, v(60, 16, -8, [24, 14], [-34, 14], [48, 92], [28, 88], -40, { tw: 20 })], [1, FALL]] }),
  /* he hangs with the sword behind his head, turns it over as he falls and drives it into the boards; the knee follows */
  'Smiting Dive': chain({ pre: [[0.34, v(70, -10, 8, [30, 36], [-24, 28], ['a', 182, 214], [46, 104], 130, { tw: -40, pt: -18 })], [0.5, v(72, -15, 12, [34, 40], [-34, 34], ['a', 194, 226], [48, 106], 140, { tw: -52, pt: -24 })], [0.84, v(62, 6, -3, [32, 26], [-44, 22], [50, 118], [30, 92], 14, { tw: 20 })]],
    hits: [{ s: v(56, 32, -20, [36, 6], [-52, 14], [42, 68], [8, 76], -82, { tw: 56, pt: 26, pl: 1, sh: -16, sx: 0.75 }), f: v(40, 34, -20, [46], [-52, 3], [47, 68], [4, 70], -83, { tw: 52, pt: 24, pl: 1, sh: -14, sx: 0.8 }), lk: 'h1', ln: 15 }],
    fin: [[0.3, v(39, 32, -18, [46], [-52, 3], [48, 66], [10, 70], -84, { tw: 44, pl: 1, sh: -10, sx: 0.85 })], [0.66, v(56, 10, -3, [38], [-44], [46, 92], [36, 88], -10, { tw: 10 })], [1, HOLD]] }),
  /* the shield over his head like a roof, then the roof comes down */
  'Shield Drop': chain({ pre: [[0.34, v(68, -6, 6, [30, 34], [-16, 26], ['a', -16, 110], [30, 146], 62, { tw: 20, sh: 8 })], [0.62, v(72, -15, 13, [36, 42], [-20, 30], ['a', -26, 112], [16, 168], 66, { tw: 40, pt: 18, sh: 16 })], [0.84, v(64, 4, -1, [34, 26], [-34, 18], ['a', -34, 112], [48, 138], 66, { tw: -16, sh: 14 })]],
    hits: [{ s: v(54, 28, -17, [40, 10], [-48, 12], ['a', -42, 114], [66, 102], 68, { tw: -56, pt: -26, sh: 14 }), f: v(44, 30, -18, [52], [-52, 3], ['a', -40, 114], [70, 100], 66, { tw: -54, pt: -24, sh: 18 }), lk: 'h2', ln: 15 }],
    fin: [[0.3, v(42, 28, -16, [50], [-50, 3], ['a', -38, 112], [66, 84], 64, { tw: -44, sh: 12 })], [0.68, v(60, 9, -2, [38], [-44], ['a', -20, 111], [52, 96], 60, { tw: -16 })], [1, HOLD]] }) });

/* ================= the jump, the landing, and the way from one picture to the next ================= */
const RISEJ = v(73, 7, -3, [14, -2], [-26, -12], ['a', -22, 104], [46, 108], 62, { tw: -18 }), TOP = v(64, 6, -2, [31, 30], [-12, 18], ['a', -20, 108], [46, 102], 60, { tw: -14 });
const blend = (a, b, k) => { const r = kit.blendW(a, b, k); for (const n of PR) r[n] = n === 'bl' ? mix(near(b.bl, a.bl), b.bl, k) : mix(a[n] == null ? (n === 'sx' ? 1 : 0) : a[n], b[n] == null ? (n === 'sx' ? 1 : 0) : b[n], k); return r; };
const jumping = (vy, h) => { const q = vy > 5 ? blend(TOP, RISEJ, ss((vy - 6) / 9)) : blend(TOP, FALL, ss((3 - vy) / 11)); q.hu = Math.max(q.hu, hipFor(q) - h / Z); return q; };
const DRAWN = new WeakMap(), now = f => { const d = f && DRAWN.get(f); return d && d.st === stamp() ? d : null; }, stamp = () => game.frame * 100 + (game.superFlash ? game.superFlash.t : 0), MEM = new WeakMap(), OKS = { stand: 1, walk: 1, crouch: 1, guard: 1, blockstun: 1, attack: 1, recover: 1, land: 1, jump: 1, dash: 1, bdash: 1 };
/* a pose of the older layers: its blade is the forearm plus the wrist, unless it says so itself */
const withBlade = (q, e) => { if (q.bl != null) return q; if (q.bc != null && (q.bc || q.bs)) q.bl = near(60, Math.atan2(q.bs, q.bc) / RAD); else { const J = solve(q); q.bl = near(60, (Math.atan2(J.h1[1] - J.e1[1], J.h1[0] - J.e1[0]) + (e.mv && e.mv.wrist != null ? e.mv.wrist : 0.6)) / RAD); } if (q.sx == null) q.sx = 1; q.sh = q.sh || 0; q.pl = 0; return q; };
/* he runs to them on his own feet while the first blow is wound up */
const run = (q, e, m) => { const R = 70, d = -e.x0, st = u => { u = ((u % 2) + 2) % 2; return u < 1 ? [38 - R * u, 4] : [-32 + R * ss(u - 1), 4 + 20 * Math.sin(Math.PI * (u - 1))]; }, a = st(d / R + 0.2), b = st(d / R + 1.2), k = ss(m.rk); kit.place(q, 'f1', a[0], a[1], k); kit.place(q, 'f2', b[0], b[1], k); q.hu = hipFor(q); };
const L = LOOK.paladin, inner = L.pose; L.pose = function (e, p) { const f = e.f, k = kit.mem(f), S0 = stamp(); let m = MEM.get(f); if (!m) MEM.set(f, m = { st: -1e9 });
  if (m.st !== S0) { m.gap = S0 - m.st; m.prev = m.gap > 0 && game.frame - m.fr <= 3 ? m.cur : null; m.wasOwn = m.prev ? m.own : 0; m.st = S0; m.fr = game.frame; const X = m.X; m.X = e.X; m.rk = clamp((m.rk || 0) + (X != null && Math.abs(e.X - X) > 5 && e.y <= 0 ? 0.34 : -0.34), 0, 1); if (e.y > 4) m.air = game.frame; if (e.mv || e.state === 'jump') m.ld = null; if (e.y <= 4 && m.air != null && game.frame - m.air === 1 && !e.mv) m.ld = game.frame; m.n = m.n0 == null ? null : m.n0; m.m0 = m.off; }
  if (m.prev) { k.last = m.prev; k.fr = game.frame - 1; } else k.last = null;
  let q = inner.apply(this, arguments), own = 0; const show = e.mv && kit.mem(f).own === game.frame, tail = !e.mv && kit.mem(f).own === game.frame;
  if (!q) { if (!OKS[e.state]) { DRAWN.delete(f); m.cur = null; m.own = 0; return q; } q = { ...p }; }
  q = withBlade({ ...q }, e); if (q.hu == null) q.hu = e.y > 0 ? f.hipUp : hipFor(q);
  if (show || tail) own = 1;
  else if (e.state === 'jump' && e.y > 0 && !e.mv) { q = jumping(e.vy, e.y); own = 2; }
  else if (m.ld != null && (e.state === 'land' || (e.state === 'stand' && Math.abs(e.vx) < 0.3)) && game.frame - m.ld < 16) { const d = game.frame - m.ld, base = e.state === 'land' ? { ...HOLD } : q; q = blend(LANDED, base, ss((d - 4) / 11)); q.hu = hipFor(q); own = 3; }
  if (!OKS[e.state] || (e.mv && !show && !(m.wasOwn && e.y > 0))) { if (!OKS[e.state] || !m.wasOwn) { DRAWN.delete(f); m.cur = OKS[e.state] ? q : null; m.own = 0; m.n0 = null; k.last = m.cur; k.fr = game.frame; return q; } }
  if (show && e.sup && e.id === 'alOath' && m.rk > 0 && e.y <= 0 && e.t < e.S) run(q, e, m);
  /* from one hand to the next: jump and landing follow softly, everything else is eased over nine pictures */
  if (m.prev && (own === 2 || own === 3)) { const r = blend(m.prev, q, own === 2 ? 0.36 : Math.min(0.36, 0.2 + 0.05 * (game.frame - m.ld))), h = mix(m.prev.hu == null ? q.hu : m.prev.hu, q.hu, 0.42); r.hu = own === 3 ? hipFor(r) : Math.max(h, hipFor(r) - e.y / Z); q = r; m.n0 = null; }
  else if (!own && m.prev && (m.wasOwn || m.n != null)) { const s = m.wasOwn ? game.frame : m.n, off = m.wasOwn ? m.prev : m.m0, u = (game.frame - s + 1) / 9; if (u < 1 && off) { q = blend(off, q, ss(u)); q.hu = e.y > 4 ? Math.max(q.hu || 0, hipFor(q) - e.y / Z) : hipFor(q); m.n0 = s; m.off = off; own = 0.5; } else m.n0 = null; } else m.n0 = null;
  if (own === 0) { DRAWN.delete(f); m.cur = q; m.own = 0; return q; }
  /* the wrist bends about 45 degrees, more only in the blow itself or with the hand on the pommel; the blade never goes through the boards */
  const J = solve(q), fa = Math.atan2(J.h1[1] - J.e1[1], J.h1[0] - J.e1[0]) / RAD, d0 = near(0, q.bl - fa), lim = (show ? (e.live && !e.sup ? 84 : 62) : 42) + 130 * clamp(q.pl || 0, 0, 1), th = (Math.abs(d0) > lim ? fa + clamp(d0, -lim, lim) : q.bl) * RAD, y = J.h1[1] + q.hu + e.y / Z; let cut = 0; const s = Math.sin(th); if (s < -0.05 && !((q.pl || 0) > 0.5)) { const room = (y - 3) / -s; if (room < 116) cut = Math.min(80, 116 - room); }
  DRAWN.set(f, { st: S0, th, cut, sh: q.sh || 0, sx: q.sx == null ? 1 : q.sx, pl: q.pl || 0, floor: -q.hu - e.y / Z + 4 }); m.cur = { ...q }; m.own = own >= 1 ? 1 : 0; k.last = m.cur; k.fr = game.frame; return q; };
{ const b = AL_TH; AL_TH = f => { const d = now(f); return d ? d.th : b(f); }; }
{ const b = drawGreatsword; drawGreatsword = function (J, C, o) { const f = LKF_NOW, d = f && f.key === 'paladin' && now(f); if (!d || (o && (o.lk || o.staffSpin != null || o.bladeHalo))) return b.apply(this, arguments);
  const O = { ...(o || {}), staffSpin: d.th }; if (d.pl > 0.5) { ctx.save(); ctx.beginPath(); ctx.rect(-600, d.floor, 1200, 900); ctx.clip(); try { return b.call(this, J, C, O); } finally { ctx.restore(); } }
  if (d.cut < 2) return b.call(this, J, C, O); ctx.save(); ctx.translate(J.h1[0], J.h1[1]); ctx.rotate(d.th); ctx.scale(1 - d.cut / 116, 1); ctx.rotate(-d.th); ctx.translate(-J.h1[0], -J.h1[1]); try { return b.call(this, J, C, O); } finally { ctx.restore(); } }; }
{ const b = drawKiteShield; drawKiteShield = function (J, C, o) { const f = LKF_NOW, d = f && f.key === 'paladin' && now(f); if (!d || (o && (o.lk || o.shieldSpin)) || (!d.sh && d.sx === 1)) return b.apply(this, arguments); const x = J.h2[0] + 6, y = J.h2[1] - 6; ctx.save(); ctx.translate(x, y); ctx.rotate(d.sh * RAD); ctx.scale(d.sx, 1); ctx.translate(-x, -y); try { return b.apply(this, arguments); } finally { ctx.restore(); } }; }
/* the old turns and tilts of the whole figure (they belong to the old poses) lift his front foot and put the rear one through the floor: off while he is drawn, put back at once */
const TURNED = { alOath: 1, alSanctuary: 1, alSmite: 1, alShieldDrop: 1 };
{ const b = drawFighter; drawFighter = function (f) { const m = f && f.key === 'paladin' && f.state === 'attack' && f.move && TURNED[f.move.id] ? f.move : null; if (!m || !(m.kRot || m.kSpinH)) return b.apply(this, arguments); const r = m.kRot, h = m.kSpinH; m.kRot = null; m.kSpinH = null; try { return b.apply(this, arguments); } finally { m.kRot = r; m.kSpinH = h; } }; }
})();
