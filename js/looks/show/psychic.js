'use strict';
/* LYRA IN THE AIR AND IN HER SUPERS (1.8.8, owner: 'similar to professionals and majestic'). DRAWING ONLY, on the kit js/looks/spec/show.js.
   The spells strike, she conducts them: one large slow gesture per phrase of blows, a small pulse of the fingers and of the staff on every blow. The staff is never swung.
   The staff numbers of a pose (sa angle, sg grip, sf floating free at sx sy) are those of js/looks/move/psychic.js. */
(() => {
const { clamp, mix, ss } = LK, PROPS = ['sa', 'sg', 'sf', 'sx', 'sy', 'hv'];
const kit = MO.make('psychic', { props: PROPS, lead: { a2u: 1, hd: 0.8, tw: 1, sa: -0.8, sx: -0.6, sy: -0.6 } });
const wave = k => 0.5 - 0.5 * Math.cos(Math.PI * clamp(k, 0, 1)), slow = k => 1 - Math.pow(1 - clamp(k, 0, 1), 1.8), fall = k => Math.pow(clamp(k, 0, 1), 1.7);
const D = (H, t, hd, f1, f2, h1, h2, x) => kit.V(H, t, hd, f1, f2, h1, h2, { sa: 88, sg: 84, sf: 0, sx: 40, sy: 96, hv: 0, ...(x || {}) });
const AIR = {};
const by = (s, e, x) => ({ s, e: e || wave, ...(x || {}) }); // (a gesture that arrives softly)

/* ---- what lies under the performance: her own movement. It is remembered, so that a gesture starts from the picture before it and is left without a jump (the staff too) ---- */
const L0 = LOOK.psychic, OWN = L0.pose, OUT = 14, REST = { recover: 1, land: 1 }, CALM = { stand: 1, walk: 1, crouch: 1, guard: 1, blockstun: 1, recover: 1, land: 1, dash: 1, bdash: 1 };
const X = new WeakMap(), mine = f => { let m = X.get(f); if (!m) X.set(f, m = { from: null, n0: 0, idle: null }); return m; };
L0.pose = function (e, p) { const f = e.f, k = kit.mem(f), m = mine(f), fr = game.frame; let r = OWN.apply(this, arguments) || p; if (REST[f.state] && r.sa == null && m.idle) r = { ...m.idle };
  if (k.fr !== fr) { m.from = k.own === k.fr && fr - k.fr <= 3 && k.last ? k.last : k.own === k.fr ? null : m.from; if (k.own === k.fr) m.n0 = fr; k.fr = fr; }
  else if (k.own === fr && !m.from && !e.mv && k.last) { m.from = k.last; m.n0 = fr; } /* (the kit has just let go of the finish of a super) */
  if (m.from) { const u = (fr - m.n0 + 1) / OUT; if (u >= 1 || !CALM[f.state] || e.mv || r.sa == null) m.from = null; else { const w = ss(u), a = m.from, b = { ...r, hu: r.hu == null ? hipFor(r) : r.hu }; r = kit.blendW(a, b, w); if (a.sa != null) for (const n of PROPS) r[n] = mix(a[n] || 0, b[n] || 0, w); r.hu = e.y <= 4 ? hipFor(r) : r.hu; } }
  if (f.state === 'stand' && e.y <= 0 && !e.mv && !m.from) m.idle = { ...r }; k.last = r; return r; };
const S = STAGE_ACT('psychic', kit, { landF: 16 });
{ const b = L0.pose; L0.pose = function (e, p) { const r = b.apply(this, arguments), f = e.f; if (r && f.ch.hover && e.y <= 0 && !e.mv && f.state === 'stand') r.hu = hipFor(r) - hoverOf(f); return r; }; } // (she stands on the floor, also while a gesture goes on)
/* while the name banner stands the game's frame counter stands too: the staff is told a moment of its own so that it moves with her */
{ const b = drawMageStaff; drawMageStaff = function () { const s = game.superFlash, f = s && s.f; if (!f || f.key !== 'psychic' || !f.pose || f.pose.sa == null) return b.apply(this, arguments); const k = game.frame; game.frame = k - 0.9 + 0.8 * clamp(1 - s.t / (s.max || 45), 0, 1); try { return b.apply(this, arguments); } finally { game.frame = k; } }; }

/* the older supers rocked, spun and lunged the whole body at every blow (a flat picture turning on its heel): not while she conducts */
const STILL = ['kRot', 'kSpinH', 'spin'];
{ const b = drawFighter; drawFighter = function (f) { const mv = f && f.key === 'psychic' && f.state === 'attack' && f.move; if (!mv || !(mv.super || AIR[mv.label]) || mv.lv1) return b.apply(this, arguments); const k = STILL.map(n => mv[n]), x = f.animDX; STILL.forEach(n => { if (mv[n]) mv[n] = null; }); f.animDX = 0; try { return b.apply(this, arguments); } finally { STILL.forEach((n, i) => { if (k[i]) mv[n] = k[i]; }); f.animDX = x; } }; }

/* the last blow of a super lets her go while time stands still: the blinking of the untouchable moment would freeze her half transparent */
{ const at = new WeakMap(), b = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'psychic') return b.apply(this, arguments); if (f.state === 'attack' && f.move && f.move.super) at.set(f, game.frame); const d = game.frame - (at.has(f) ? at.get(f) : -99); if (f.state !== 'stand' || !(f.invul > 0) || d < 0 || d > 60) return b.apply(this, arguments); const k = f.invul; f.invul = 0; try { return b.apply(this, arguments); } finally { f.invul = k; } }; }

/* a pulse on each blow: the fingers open a little, the staff nods */
const beat = (e, n = 7) => { const H = e.mv && e.mv.kHits; let a = 99; if (H && H.length) { const off = e.S - (e.mv.startup || 0); for (const q of H) { const d = e.t - (q.su - 1 + off); if (d >= 0 && d < a) a = d; } } else if (e.hit > 0) a = e.hit - 1; return a < n ? Math.sin(Math.PI * (a + 0.6) / (n + 0.6)) : 0; };
const nod = (g = 1) => (q, e) => { const k = beat(e) * g; q.a2l += 6 * k; q.sg += 3 * k; q.sa -= 1.2 * k; q.hd -= 1.5 * k; return q; };

/* ================= the supers ================= */
const TALL = D(70, -2, -1, [9], [-8], [38, 100], [22, 82], { sa: 88 }), BOW = D(50, 30, 16, [19], [-26, 5], [44, 74], [-34, 84], { sa: 52, sg: 104 });
S.sup({
/* PRISM BARRAGE: she opens her hand and leads the light: high, level, low; then sends all of it */
lyraPrism: { tail: 45, open: [[0.22, D(58, 9, 7, [17], [-17, 3], [35, 90], [22, 98], { sa: 88, sg: 97 }), wave], [0.62, D(73, -7, -5, [7, 0], [-7, 3], [48, 126], [-30, 78], { sa: 90, sg: 90 }), wave], [0.78, D(73, -8, -5, [7, 0], [-7, 3], [49, 128], [-34, 82], { sa: 90, sg: 90 })], [1, D(66, -10, 0, [14], [-14], [30, 104], [-26, 104], { sa: 89, sg: 96, tw: 18 }), wave]],
  pre: [[0.5, D(65, -11, 1, [15], [-15], [28, 102], [-30, 112], { sa: 90, sg: 98, tw: 22 })]],
  order: i => i, hits: [
    by(D(70, -7, -6, [12], [-13, 3], [28, 102], [44, 150], { sa: 90, sg: 98, tw: -6 }), fall), null, null, by(D(72, -10, -9, [10], [-12, 4], [27, 104], [34, 162], { sa: 92, sg: 96, tw: -10 }), slow),
    by(D(66, 2, -1, [18], [-18, 3], [22, 98], [58, 128], { sa: 91, sg: 100, tw: -22 })), null, null, by(D(64, 7, -1, [21], [-21, 4], [14, 94], [68, 112], { sa: 95, sg: 102, tw: -34 }), slow),
    by(D(53, 12, 7, [22], [-26, 4], [24, 88], [58, 70], { sa: 90, sg: 104, tw: -14 })), by(D(50, 14, 8, [22], [-28, 5], [26, 86], [55, 60], { sa: 88, sg: 106, tw: -8 }), slow), by(D(60, -3, 4, [20], [-19, 3], [16, 94], [32, 86], { sa: 92, sg: 102, tw: 12 }))],
  last: { w: D(64, -13, 3, [19], [-15], [2, 92], [14, 96], { sa: 95, sg: 98, tw: 30 }), s: D(60, 13, -3, [31], [-34, 6], [-34, 100], [68, 122], { sa: 106, sg: 100, tw: -55, pt: -14 }), f: D(59, 15, -3, [32], [-36, 7], [-37, 101], [70, 117], { sa: 108, sg: 100, tw: -60, pt: -16 }) },
  fin: [[0.22, D(60, 13, -2, [31], [-34, 6], [-35, 98], [68, 112], { sa: 107, sg: 100, tw: -56, pt: -14 })], [0.42, D(68, -2, 0, [15], [-15], [22, 92], [30, 100], { sa: 92, sg: 90 }), wave], [0.66, BOW, wave], [0.78, BOW], [0.88, TALL, wave], [1, TALL]], mod: nod() },

/* CRYSTAL STORM: her palm draws them out of the floor and she grows with them; she turns, opens her arms, brings the storm together, waits, closes her hand */
thousandFists: { tail: 45, open: [[0.2, D(62, 6, 6, [15], [-15], [37, 92], [14, 88], { sa: 88, sg: 95 }), wave], [0.52, D(74, -5, -4, [6, 0], [-6, 3], [58, 122], [-16, 74], { sa: 90, sg: 92 }), wave], [0.72, D(74, -6, -4, [6, 0], [-6, 3], [59, 124], [-20, 76], { sa: 90, sg: 92 })], [1, D(42, 20, 12, [24], [-32, 5], [40, 76], [50, 34], { sa: 88, sg: 111 }), wave]],
  pre: [[0.6, D(38, 23, 13, [25], [-34, 5], [40, 73], [54, 24], { sa: 88, sg: 114 })]],
  at: e => { const o = e.S - (e.mv.startup || 0); return [17, 29, 41, 53, 65, 77, 96].map(t => t + o); }, order: i => i, hits: [
    by(D(43, 15, 7, [24], [-31, 5], [40, 77], [57, 54], { sa: 88, sg: 110 }), slow), by(D(56, 4, 1, [20], [-22, 4], [39, 88], [56, 100], { sa: 89, sg: 98 })), by(D(72, -8, -9, [10], [-10, 4], [38, 100], [30, 160], { sa: 91, sg: 86 }), null, { f: D(71, -7, -5, [12], [-11, 3], [40, 100], [42, 128], { sa: 89, sg: 88, tw: 6 }) }),
    by(D(66, -11, 4, [20], [-15], [46, 104], [-60, 110], { sa: 78, sg: 96, tw: 44, pt: 12 }), null, { w: D(69, -4, 0, [15], [-12], [42, 102], [22, 80], { sa: 84, sg: 92, tw: 14 }) }), by(D(71, -9, -7, [15], [-15, 3], [46, 142], [-64, 130], { sa: 90, sf: 1, sx: 62, sy: 104, tw: 10 })), by(D(53, 8, 5, [29], [-36, 5], [43, 98], [-58, 118], { sa: 89, sf: 0.3, sx: 46, sy: 98, sg: 98, tw: 12 }))],
  last: { w: D(45, 15, 7, [34], [-42, 6], [42, 88], [-62, 128], { sa: 88, sf: 0, sg: 106, tw: 24 }), s: D(66, -3, -3, [24], [-28, 6], [26, 154], [66, 117], { sa: 91, sg: 76, tw: -26 }), f: D(66, -5, -3, [24], [-29, 7], [25, 156], [68, 119], { sa: 91, sg: 76, tw: -30 }) },
  fin: [[0.33, D(66, -5, -3, [24], [-29, 7], [25, 155], [66, 115], { sa: 91, sg: 76, tw: -28 })], [0.52, D(69, -3, -1, [13], [-12], [38, 106], [-20, 86], { sa: 88, sg: 86 }), wave], [0.71, D(46, 34, 18, [18], [-30, 6], [46, 66], [-42, 78], { sa: 50, sg: 106 }), wave], [0.77, D(45, 35, 18, [18], [-30, 6], [46, 65], [-43, 78], { sa: 49, sg: 106 })], [0.92, TALL, wave], [1, TALL]], mod: nod() },

/* HANGING CHANDELIER: the drop hangs from her staff and she sways with it like a slow bell, wider each time */
lyLv2Air: (() => { const R = k => D(66 - 3 * k, 3 + 11 * k, -2 - 4 * k, [-6 - 12 * k, 8 + 4 * k], [-16 - 14 * k, 14 + 6 * k], [36 + 8 * k, 146 - 6 * k], [-24 - 18 * k, 92 + 12 * k], { sa: 90 - 14 * k, sg: 76, tw: 14 * k }), L = k => D(67, -3 - 11 * k, 2 + 3 * k, [2 + 14 * k, 6 + 3 * k], [-8 + 14 * k, 13 + 2 * k], [32 - 6 * k, 148 + 4 * k], [22 + 26 * k, 88 + 4 * k], { sa: 90 + 12 * k, sg: 76, tw: -12 * k });
  return { tail: 45, open: [[0.3, D(62, 7, 6, [6, 16], [-6, 24], [34, 104], [28, 88], { sa: 90, sg: 86 }), wave], [0.75, D(70, -6, -5, [-4, 4], [-12, 9], [33, 152], [-36, 106], { sa: 90, sg: 74 }), wave], [1, L(0.45), wave]], pre: [[0.45, R(0.1)], [0.76, L(0.4)]],
    at: e => { const o = e.S - (e.mv.startup || 0), H = e.mv.kHits.map(q => q.su - 1 + o); return H.map((h, i) => i < H.length - 1 ? h + 5 : h); }, order: i => i, hits: [0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.15].map((k, i) => by((i % 2 ? L : R)(k))),
    last: { w: D(72, -9, -8, [-2, 4], [-10, 9], [36, 154], [-38, 96], { sa: 91, sg: 74 }), s: D(52, 19, 8, [12, 9], [-24, 17], [52, 82], [-58, 112], { sa: 84, sg: 104, tw: 20 }), f: D(50, 22, 9, [12, 8], [-26, 18], [53, 76], [-60, 114], { sa: 82, sg: 107, tw: 23 }) },
    fin: [[0.24, D(52, 20, 8, [12, 6], [-22, 13], [52, 78], [-56, 108], { sa: 83, sg: 106, tw: 20 })], [0.48, D(66, 0, 0, [10], [-10, 3], [34, 98], [-10, 84], { sa: 90 }), wave], [0.7, D(48, 24, 14, [18], [-30, 5], [42, 78], [-38, 88], { sa: 74, sg: 104 }), wave], [0.88, TALL, wave], [1, TALL]], mod: nod(0.7) }; })(),

/* ECLIPSE LENS: the staff stands in the air behind her, both hands hold the lens open and slowly narrow it, until it is shut */
lyLv3Air: (() => { const F = { sa: 92, sf: 1, sx: -46, sy: 104, sg: 84 }, G = (H, t, hd, a, b, h1, h2, x) => D(H, t, hd, a, b, h1, h2, { ...F, ...(x || {}) });
  return { tail: 45, open: [[0.28, D(64, 5, 5, [2, 14], [-8, 22], [30, 112], [20, 96], { sa: 90, sg: 84 }), wave], [0.58, G(69, -7, -3, [-4, 6], [-12, 12], [40, 116], [22, 92], { sx: -30 }), wave], [1, G(71, -11, -7, [-6, 6], [-14, 12], [42, 148], [34, 74]), wave]], pre: [[0.6, G(71, -13, -8, [-6, 6], [-14, 12], [34, 158], [28, 66])]],
    order: i => i, hits: [by(G(69, -8, -8, [-8, 6], [-16, 13], [44, 158], [46, 70])), null, null, by(G(67, -4, -8, [-11, 7], [-20, 14], [50, 154], [54, 76]), wave),
      by(G(66, 6, -7, [-18, 10], [-28, 17], [64, 130], [36, 66], { tw: 16 })), null, null, by(G(64, 9, -8, [-20, 10], [-31, 18], [67, 128], [42, 72], { tw: 20 })),
      by(G(68, -13, -5, [6, 9], [-6, 14], [40, 156], [62, 98], { tw: -20 })), null, null, by(G(69, -16, -5, [10, 9], [-3, 14], [46, 151], [64, 102], { tw: -24 })), by(G(66, 0, -4, [-6, 6], [-15, 12], [56, 134], [56, 96])), by(G(65, 2, -3, [-7, 6], [-16, 12], [57, 129], [57, 101]))],
    last: { w: G(74, -13, -8, [4, 4], [-12, 14], [46, 156], [-54, 142], { tw: 10 }), s: G(65, 11, -5, [-14, 7], [-36, 24], [73, 134], [-45, 106], { sx: -45, sa: 94, tw: 26 }), f: G(65, 13, -5, [-15, 7], [-38, 26], [74, 132], [-45, 105], { sx: -45, sa: 94, tw: 28 }) },
    fin: [[0.2, G(64, 11, -2, [-11, 7], [-30, 19], [69, 122], [-44, 102], { sx: -44, sa: 93, tw: 22 })], [0.42, D(68, -4, -2, [4, 5], [-8, 10], [40, 102], [-30, 96], { sa: 91, sf: 0.2, sx: 10 }), wave], [0.66, D(44, 28, 15, [20], [-32, 6], [40, 76], [-36, 74], { sa: 90, sg: 106 }), wave], [0.76, D(44, 29, 15, [20], [-32, 6], [40, 76], [-37, 74], { sa: 90, sg: 106 })], [0.88, TALL, wave], [1, TALL]], mod: nod(0.6) }; })() });

/* ================= in the air: she drifts, legs together, the robe behind her ================= */
const HANG = D(68, -3, -2, [-10, 7], [-18, 14], [36, 102], [-22, 88], { sa: 90, sg: 86 }), DOWN = D(68, 2, 1, [2, 3], [-8, 8], [36, 100], [-28, 96], { sa: 89, sg: 88 });
Object.assign(AIR, {
/* the crystal bows and touches the air in front of it */
'Air Tap': { pre: [[0.5, D(64, -7, 2, [4, 14], [-6, 22], [28, 116], [16, 112], { sa: 84, sg: 92 }), wave]], hits: [{ s: D(67, 11, -4, [-20, 9], [-30, 18], [50, 108], [-40, 106], { sa: 8, sg: 88, tw: 26 }), f: D(66, 13, -4, [-22, 9], [-32, 19], [52, 105], [-43, 109], { sa: 2, sg: 88, tw: 28 }) }], fin: [[0.45, D(67, 8, -2, [-16, 7], [-25, 15], [46, 104], [-34, 96], { sa: 22, sg: 90, tw: 18 })], [1, DOWN, wave]] },
/* from the open hand a crystal is let fall */
'Air Glyph Drop': { pre: [[0.78, D(70, -9, -8, [2, 12], [-8, 19], [36, 106], [44, 126], { sa: 91, sg: 84 }), wave]], hits: [{ s: D(59, 13, 7, [-10, 14], [-22, 22], [44, 96], [56, 72], { sa: 90, sg: 92, tw: -16 }), f: D(58, 15, 8, [-11, 14], [-24, 23], [44, 94], [54, 60], { sa: 91, sg: 92, tw: -18 }) }], fin: [[0.45, D(60, 11, 6, [-8, 11], [-20, 18], [43, 96], [50, 64], { sa: 90, sg: 91 })], [1, DOWN, wave]] },
/* she turns once round the still staff with her arms wide */
'Air Glyph Spin': { pre: [[0.62, D(66, 2, 3, [2, 12], [-6, 18], [30, 106], [32, 96], { sa: 90, sg: 88, tw: -40 }), wave]], hits: [{ s: D(70, -5, -4, [-8, 5], [-15, 11], [56, 128], [-62, 122], { sa: 84, sg: 80, tw: 34 }), f: D(71, -7, -5, [-9, 5], [-16, 11], [57, 132], [-63, 126], { sa: 86, sg: 80, tw: 42 }) }], fin: [[0.45, D(70, -5, -4, [-8, 5], [-15, 11], [54, 126], [-60, 116], { sa: 87, sg: 82, tw: 34 })], [1, DOWN, wave]] },
/* both hands on the staff, it is set down on nothing, and far below the floor answers */
'Falling Glyph': { pre: [[0.55, D(68, -5, -6, [0, 14], [-9, 22], [31, 142], [28, 118], { sa: 91, sg: 76 }), wave]], hits: [{ s: D(56, 10, 11, [-6, 18], [-18, 27], [42, 84], [38, 64], { sa: 90, sg: 104 }), f: D(54, 12, 12, [-7, 18], [-20, 28], [42, 80], [38, 60], { sa: 90, sg: 107 }) }], fin: [[0.38, D(59, 8, 8, [-3, 8], [-13, 14], [41, 84], [34, 66], { sa: 90, sg: 104 })], [1, DOWN, wave]] },
/* her hand takes hold of something in the sky and brings it down: her longest gesture in the air */
'Crystal Smash': { pre: [[0.48, D(66, -6, -6, [0, 11], [-9, 17], [36, 104], [42, 112], { sa: 91, sg: 88 }), wave], [0.86, D(73, -14, -12, [2, 4], [-8, 10], [14, 96], [26, 165], { sa: 95, sg: 88 }), wave]], hits: [{ s: D(54, 19, 8, [-14, 18], [-30, 28], [-30, 88], [58, 60], { sa: 101, sg: 92, tw: -24 }), f: D(52, 22, 9, [-15, 18], [-32, 30], [-33, 88], [54, 48], { sa: 103, sg: 92, tw: -28 }) }], fin: [[0.3, D(53, 20, 9, [-14, 17], [-30, 28], [-32, 88], [53, 50], { sa: 102, sg: 92, tw: -26 })], [0.6, HANG, wave], [1, DOWN, wave]] },
/* the staff stands alone in the air; both arms call the rain and let it go */
'Shard Smash': { pre: [[0.4, D(63, 4, 5, [2, 16], [-8, 24], [36, 104], [-34, 88], { sa: 90, sf: 0.7, sx: 48, sy: 98 }), wave], [0.86, D(72, -11, -11, [0, 5], [-9, 11], [42, 152], [-64, 130], { sa: 90, sf: 1, sx: 60, sy: 104 }), wave]], hits: [{ s: D(60, 9, 9, [-8, 14], [-20, 24], [54, 78], [-46, 78], { sa: 90, sf: 1, sx: 58, sy: 98 }), f: D(58, 11, 10, [-9, 14], [-22, 25], [52, 68], [-46, 68], { sa: 90, sf: 1, sx: 56, sy: 96 }) }], fin: [[0.3, D(59, 10, 9, [-8, 13], [-20, 23], [51, 71], [-45, 71], { sa: 90, sf: 1, sx: 55, sy: 96 })], [0.6, D(68, -3, -2, [-10, 7], [-18, 14], [38, 100], [-24, 92], { sa: 90, sf: 0, sg: 86 }), wave], [1, DOWN, wave]] } });
S.air(AIR);

/* she leaves the floor without a push, hangs, and comes down on her toes */
S.jump({ up: D(73, -4, -6, [-6, 0], [-13, 5], [35, 106], [-6, 74], { sa: 86, sg: 84 }), top: HANG, fall: D(70, 3, 2, [1, 1], [-7, 6], [37, 98], [-38, 112], { sa: 92, sg: 88 }), land: D(56, 9, 7, [15], [-19, 6], [38, 88], [-30, 84], { sa: 88, sg: 99 }) });
})();
