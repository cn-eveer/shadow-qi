'use strict';
/* LEO IN THE AIR AND IN HIS SUPERS (1.8.8). DRAWING ONLY: dragon, circles, thunder, frames and hit boxes stay as they are. Format: js/looks/spec/show.js.
   A sovereign who never hurries: the DRAGON strikes, he commands it: one gesture per seal, a new stance for every phrase, long stillness before the last word. In the air he sits upright on his wings as on a throne; what follows below him follows like a serpent.
   G(hx, hip height, lean, head, foot1, foot2, hand1, hand2, x) = a pose over the FLOOR (hx = where the hips are; feet keep their spot), as in js/looks/move/kourai.js. V = in the air (px over the height of his feet).
   x: fs / fs2 = 0 open hand 1 fist, hs = 0 palm 1 claw, tw / pt = shoulders / hips turned (below -55 his back shows), c = the chest arched back (-) or rounded (+). */
(() => { const { clamp, mix, ss } = LK, PROPS = ['fs', 'fs2', 'hs', 'hx', 'hh', 'x1', 'y1', 'x2', 'y2'], FEET = { x1: 1.2, y1: 1.2, x2: 1.7, y2: 1.7 };
const O = { props: PROPS, lead: { c: 2, tw: 1, hx: 1.5, hh: 1.5, ...FEET } }, kit = MO.make('kourai', O), { place, blendW } = kit, Z = kit.Z;
/* he has no LOOK entry: one hook into the pose is taken here and handed to the stage kit; its own easing is kept out (the joins are done at the bottom) */
const bare = MO.make('kourai'), L = bare.add({}); { const b = L.pose; L.pose = function (e, p) { bare.mem(e.f).fr = -99; return b.apply(this, arguments); }; }
const S = STAGE_ACT('kourai', { ...kit, add: () => L });
/* js/looks/move/steps.js (loaded after this) hangs one more such hook on him: its five-picture easing would stand still with the clock while the banner is up and hold him in his stance. It gets this hook instead */
{ const mk = MO.make; MO.make = function (key) { const k = mk.apply(this, arguments), add = k.add; if (key === 'kourai') k.add = M => (Object.keys(M).length ? add(M) : L); return k; }; }
/* a hand held out behind him is lowered until its upper arm stays under the line where the kit would swing it round over the top, past his face */
const n180 = a => ((a % 360) + 540) % 360 - 180, BK = [1, 90], V = (H, t, hd, f1, f2, h1, h2, x) => { let q; for (let i = 0; i < 20; i++) { q = V0(H, t, hd, f1, f2, h1, h2, x); const a = h1[0] < -8 && n180(q.a1u) < -122, b = h2[0] < -8 && n180(q.a2u) < -122; if (!a && !b) break; if (a) h1 = [h1[0], h1[1] - 3]; if (b) h2 = [h2[0], h2[1] - 3]; } return q; },
  V0 = (H, t, hd, f1, f2, h1, h2, x) => kit.V(H, t, hd, f1, f2, h1, h2, { fs: 1, fs2: 1, hs: 0, hx: 0, hh: H / Z, x1: f1[0], y1: f1[1] || 0, x2: f2[0], y2: f2[1] || 0, ...(x || {}) });
const G = (hx, H, t, hd, f1, f2, h1, h2, x) => { const q = V(H, t, hd, [f1[0] - hx, f1[1]], [f2[0] - hx, f2[1]], [h1[0] - hx, h1[1]], h2 === BK ? BK : [h2[0] - hx, h2[1]], x); q.hx = hx; q.x1 = f1[0]; q.x2 = f2[0]; return q; };
const o1 = { fs: 0 }, o2 = { fs: 0, fs2: 0 }, X = (a, b) => ({ ...a, ...b });
/* feet on the floor stay on their spot while the hips move; one that has to go somewhere else is lifted */
const FM = new WeakMap(), plant = (q, e) => { if (e.y > 4) return q; const f = e.f; let m = FM.get(f); if (!m) FM.set(f, m = { fr: -9 }); const fr = game.frame; if (m.fr !== fr) { const n = fr - m.fr; for (const k of ['1', '2']) { const v = n > 0 && n < 4 ? Math.abs(q['x' + k] - m['x' + k]) / n : 0, w = clamp((v - 0.5) * 3.2, 0, 13); m['l' + k] = mix(n < 4 ? m['l' + k] || 0 : 0, w, 0.4); m['x' + k] = q['x' + k]; } m.fr = fr; }
  const y1 = Math.max(0, q.y1) + m.l1, y2 = Math.max(0, q.y2) + (m.l1 > m.l2 ? m.l2 * 0.35 : m.l2), R = 76, dn = (x, y) => y < 6 ? Math.sqrt(Math.max(300, R * R - x * x)) + 4 + y : 999; q.hu = Math.min(q.hh * Z, dn(q.x1 - q.hx, q.y1), dn(q.x2 - q.hx, q.y2)) / Z;
  place(q, 'f1', q.x1 - q.hx, y1 + 4.24, 1); place(q, 'f2', q.x2 - q.hx, y2 + 4.24, 1); q.hu = hipFor(q); return q; };
const at = e => e.mv.koHits || [e.S + 1];
/* closed feet, one fist in his back, chin level, then the eyes go down to whoever lies there */
const END = d => G(0, 78, -4, 5 + d, [11], [-9], [30, 88], BK), CLOSE = G(2, 76, -5, 9, [18], [-9], [38, 98], BK, { fs: .5 });

S.sup({
/* ---- FOUR SEALS: four stances, one for each gate; the open palm sends the head out of it. Then he takes the last dragon out of the floor: one palm to heaven, one to the earth ---- */
koLv2: { at, tail: 40, mod: plant,
  open: [[.16, G(0, 78, -2, 3, [12], [-10], [26, 80], [-20, 82], o2)], [.5, G(-2, 78, -8, 9, [14], [-14], [52, 108], [-50, 104], X(o2, { c: -5 }))], [.7, G(-3, 78, -10, 11, [14], [-14], [54, 122], [-54, 116], X(o2, { c: -7 }))], [1, G(-12, 70, -7, 9, [24], [-24], [22, 164], BK, X(o1, { tw: -34, pt: -20 }))]],
  hits: [
    { s: G(8, 60, 4, 0, [44], [-42], [78, 112], [-28, 92], X(o1, { tw: 36, pt: 30 })), f: G(9, 59, 4, 0, [44], [-42], [78, 110], [-30, 92], X(o1, { tw: 38, pt: 30 })) },
    { s: G(12, 56, 9, -5, [44], [-42], [76, 90], [-42, 108], X(o1, { tw: 54, pt: 40 })), f: G(12, 55, 9, -5, [44], [-42], [75, 86], [-44, 108], X(o1, { tw: 54, pt: 40 })) },
    { w: G(-12, 66, -6, 7, [28, 5], [-40], [8, 108], [-8, 88], X(o1, { tw: -50, pt: -30 })), s: G(4, 47, 12, -8, [48], [-42], [60, 58], [-54, 112], X(o2, { tw: 60, pt: 50 })) },
    { s: G(8, 42, 17, -12, [48], [-42], [66, 44], [-56, 120], X(o2, { tw: 64, pt: 50 })) },
    { w: G(10, 66, 2, 2, [8], [24, 14], [20, 88], [-22, 106], X(o2, { tw: -44, pt: -50 })), s: G(16, 52, 18, -10, [-22, 2], [50], [-32, 108], [82, 80], X(o2, { tw: -72, pt: -60 })) },
    { s: G(21, 45, 24, -14, [-22, 4], [50], [-28, 118], [88, 62], X(o2, { tw: -76, pt: -62 })), f: G(21, 44, 24, -14, [-22, 4], [50], [-29, 118], [88, 59], X(o2, { tw: -76, pt: -62 })) },
    { w: G(10, 72, -2, 4, [14, 28], [16], [10, 84], [30, 92], X(o1, { tw: 4, pt: -20 })), s: G(5, 79, -8, 12, [24, 46], [3], [48, 150], [-42, 108], X(o2, { tw: 40, pt: 10 })) },
    { s: G(5, 81, -11, 15, [24, 54], [3], [43, 163], [-50, 120], X(o2, { tw: 46, pt: 10 })) }],
  last: { w: G(2, 43, 24, -15, [36], [-34, 4], [44, 40], [-14, 60], X(o2, { hs: 1, tw: 30, c: 6 })), s: G(8, 66, -11, 15, [46], [-36], [46, 156], [-44, 66], X(o2, { hs: 1, tw: 54, pt: 40, c: -6 })), f: G(7, 68, -13, 17, [46], [-36], [42, 164], [-46, 62], X(o2, { hs: 1, tw: 54, pt: 40, c: -8 })) },
  fin: [[.26, G(7, 68, -12, 16, [46], [-36], [42, 162], [-45, 63], X(o2, { hs: 1, tw: 52, pt: 40, c: -7 }))], [.44, G(4, 73, -6, 9, [32], [-24], [48, 124], [-22, 78], { fs: .3, fs2: .8, tw: 20 })], [.6, CLOSE], [.78, END(0)], [1, END(9)]] },

/* ---- THE THUNDER DRAGON DESCENDS: both palms to the ground, he LIFTS it out of the floor, walks its circle with a turning body, one arm high and nothing moves; then one palm falls ---- */
koLv3: { at: e => { const H = at(e), z = H[H.length - 1]; return H.slice(0, -1).concat([z - 37, z - 21, z]); }, tail: 40, mod: plant,
  open: [[.2, G(0, 78, -4, 7, [13], [-11], [32, 90], BK)], [.46, G(-3, 78, -11, 14, [15], [-15], [50, 144], [-53, 120], X(o2, { c: -7 }))], [.6, G(-3, 78, -12, 15, [15], [-15], [52, 148], [-54, 124], X(o2, { c: -8 }))], [1, G(0, 46, 20, -10, [30], [-34, 4], [42, 58], [22, 52], X(o2, { c: 6 }))]],
  hits: [
    { s: G(6, 36, 34, -20, [36], [-36, 5], [52, 30], [36, 27], X(o2, { c: 6 })), f: G(5, 35, 34, -20, [36], [-36, 5], [50, 28], [34, 26], X(o2, { c: 7 })) },
    { w: G(2, 38, 30, -17, [36], [-36, 4], [46, 30], [26, 28], X(o2, { c: 8 })), s: G(-12, 43, 16, -6, [34], [-34], [34, 44], [12, 44], X(o2, { c: 8, tw: -20 })) },
    { w: G(-10, 48, 16, -7, [34], [-34], [36, 50], [14, 48], X(o2, { c: 8, tw: -20 })), s: G(3, 76, -9, 13, [28], [-20], [52, 144], [38, 156], X(o2, { c: -7, tw: 14 })), f: G(3, 78, -11, 15, [28], [-20], [48, 154], [36, 164], X(o2, { c: -8, tw: 14 })) },
    { s: G(9, 67, -3, 7, [24], [2, 6], [56, 132], [20, 92], X(o2, { tw: 26, pt: -20 })) },
    { w: G(8, 68, -2, 6, [10], [26, 12], [42, 116], [36, 104], X(o2, { tw: -26, pt: -50 })), s: G(8, 63, -5, 9, [-12], [30], [-34, 124], [58, 128], X(o2, { tw: -72, pt: -60 })) },
    { w: G(-4, 60, -4, 6, [-18], [36, 10], [-28, 110], [40, 134], X(o2, { tw: -76, pt: -60, c: -4 })), s: G(-8, 41, 14, -6, [-22], [48, 1], [-52, 104], [48, 54], X(o2, { tw: -62, pt: -50 })), f: G(-6, 39, 18, -9, [-22], [48, 1], [-52, 110], [54, 44], X(o2, { tw: -60, pt: -50 })) },
    { s: G(4, 64, 0, 3, [-20], [22], [40, 100], [34, 122], X(o2, { tw: -10, pt: -40 })) },
    { s: G(4, 79, -7, 11, [26, 46], [4], [54, 136], [-34, 116], X(o2, { tw: 40, pt: 10 })) },
    { w: G(2, 81, -10, 14, [24, 58], [1], [44, 158], [-42, 132], X(o2, { tw: 44, c: -5 })), s: G(8, 54, -7, 11, [50], [-30], [60, 112], [-46, 114], X(o2, { tw: 62, pt: 50, c: -6 })), f: G(8, 52, -8, 12, [50], [-30], [58, 106], [-46, 108], X(o2, { tw: 62, pt: 50, c: -7 })) },
    { s: G(4, 74, -7, 12, [30], [-20], [46, 146], [-20, 84], X(o1, { fs2: .8, tw: 26, pt: 16 })) },
    { s: G(1, 79, -11, 17, [18], [-16], [24, 176], BK, X(o1, { tw: 16, c: -5 })) }],
  last: { w: G(-2, 80, -14, 20, [18, 3], [-16], [12, 180], BK, X(o1, { tw: 0, c: -8 })), s: G(12, 47, 17, -8, [52], [-42], [62, 46], [-44, 104], X(o1, { tw: 58, pt: 44, c: 4 })), f: G(13, 41, 21, -11, [52], [-42], [60, 32], [-46, 106], X(o1, { tw: 60, pt: 44, c: 5 })) },
  fin: [[.24, G(13, 41, 20, -10, [52], [-42], [60, 33], [-45, 104], X(o1, { tw: 58, pt: 44, c: 4 }))], [.44, G(9, 58, 6, 0, [44], [-26], [50, 66], [-30, 92], { fs: .4, tw: 30, pt: 20 })], [.62, CLOSE], [.8, END(0)], [1, END(10)]] },

/* ---- SEALS IN THE SKY: he sits on nothing as on his throne and gives four orders with one hand ---- */
koLv2Air: { at, tail: 34, mod: plant,
  open: [[.2, V(60, -9, 11, [12, 12], [-10, 0], [44, 98], [-40, 96], X(o2, { c: -9 }))], [.42, V(58, 0, 3, [26, 20], [6, 8], [36, 82], [-26, 76], X(o1, { c: 5 }))], [.72, V(58, -7, 9, [36, 22], [20, 13], [34, 82], [-20, 70])], [1, V(58, -9, 12, [37, 24], [20, 14], [28, 150], [-20, 70], X(o1, { c: -5 }))]],
  hits: [
    { s: V(57, -4, 7, [36, 22], [20, 13], [52, 112], [-20, 70], X(o1, { tw: 24 })) },
    { s: V(57, 1, 2, [36, 21], [20, 12], [50, 94], [-20, 72], X(o1, { tw: 34 })) },
    { w: V(59, -9, 9, [30, 22], [6, 12], [22, 146], [-28, 84], X(o1, { tw: -16, c: -8 })), s: V(58, 15, -9, [24, 16], [-24, 12], [46, 62], [-44, 100], X(o1, { tw: 46, pt: 20, c: 5 })) },
    { s: V(56, 20, -12, [24, 20], [-34, 16], [44, 52], [-48, 106], X(o1, { tw: 52, pt: 20, c: 6 })) },
    { w: V(59, 2, 3, [10, 18], [2, 14], [26, 82], [0, 92], X(o2, { tw: -30, pt: -30, c: -7 })), s: V(58, 10, -4, [-18, 12], [28, 22], [-36, 96], [58, 86], X(o2, { tw: -68, pt: -50, c: 4 })) },
    { s: V(57, 15, -8, [-26, 16], [28, 25], [-34, 104], [60, 72], X(o2, { tw: -72, pt: -54, c: 5 })) },
    { w: V(60, 0, 5, [6, 20], [8, 10], [36, 92], [18, 88], X(o2, { tw: -10, c: 6 })), s: V(62, -13, 17, [24, 34], [-6, -4], [38, 150], [-44, 98], X(o2, { tw: 40, pt: 14, c: -7 })), f: V(62, -14, 18, [23, 36], [-7, -5], [36, 153], [-46, 102], X(o2, { tw: 40, pt: 14, c: -8 })) }],
  last: { w: V(60, -18, 21, [16, 28], [-22, 12], [8, 158], [-44, 122], X(o2, { hs: 1, tw: -10, c: -11 })), s: V(57, 21, -12, [16, 20], [-42, 16], [54, 60], [-46, 116], X(o2, { hs: 1, tw: 54, pt: 24, c: 7 })), f: V(56, 25, -15, [18, 24], [-46, 22], [48, 48], [-50, 120], X(o2, { hs: .6, tw: 56, pt: 24, c: 8 })) },
  fin: [[.12, V(57, 20, -11, [18, 22], [-42, 20], [48, 54], [-48, 112], X(o2, { tw: 50, pt: 20, c: 5 }))], [.3, V(68, -6, 10, [12, 6], [-12, -4], [46, 92], [-40, 92], X(o2, { c: -6 }))], [.41, V(72, -4, 7, [14, 0], [-16, -2], [42, 90], [-30, 90], { fs: .5, fs2: .6 })], [.53, G(1, 58, 5, 1, [24], [-26, 3], [40, 80], [-8, 84])], [.76, END(0)], [1, END(9)]] },

/* ---- SKY THUNDER DRAGON: he folds himself in his own arms and breaks open; the dragon rises round him and he turns inside its ring, wrists and heels trailing like its tail; the throne again; then the whole body falls behind one palm ---- */
koLv3Air: { at: e => { const H = at(e), z = H[H.length - 1]; return H.slice(0, -1).concat([z - 14, z]); }, tail: 34, mod: plant,
  open: [[.22, V(62, -12, 15, [8, 4], [-10, -6], [50, 122], [-48, 116], X(o2, { c: -10 }))], [.44, V(62, -13, 16, [8, 4], [-10, -6], [52, 128], [-50, 122], X(o2, { c: -11 }))], [.8, V(58, 10, -2, [20, 30], [-2, 22], [22, 96], [20, 84], { c: 8, tw: -14 })], [1, V(57, 13, -4, [20, 33], [-2, 25], [18, 94], [18, 82], { c: 10, tw: -20 })]],
  hits: [
    { s: V(61, -13, 17, [12, 2], [-16, 2], [50, 132], [-48, 126], X(o2, { c: -10 })), f: V(61, -11, 15, [12, 3], [-16, 3], [52, 124], [-50, 118], X(o2, { c: -8 })) },
    { s: V(59, -6, 10, [18, 14], [-10, 4], [54, 104], [-48, 98], X(o2, { c: -2, tw: 10 })) },
    { w: V(59, 2, 3, [14, 18], [-2, 10], [46, 84], [-30, 82], X(o2, { c: 4, tw: 10 })), s: V(60, 2, 3, [2, 12], [18, 20], [40, 84], [-42, 98], X(o2, { tw: -34, pt: -30 })) },
    { w: V(60, -2, 6, [-4, 8], [22, 24], [16, 72], [20, 84], X(o2, { tw: -56, pt: -46 })), s: V(61, -7, 11, [-14, 2], [26, 28], [-38, 86], [44, 144], X(o2, { tw: -74, pt: -60, c: -5 })) },
    { s: V(59, 9, -1, [-24, 14], [18, 12], [-36, 72], [58, 108], X(o2, { tw: -66, pt: -44, c: 4 })) },
    { s: V(60, 0, 5, [4, 20], [0, 6], [24, 74], [40, 90], X(o2, { tw: -14, pt: -10, c: 5 })) },
    { w: V(60, 3, 2, [16, 28], [-4, 2], [34, 70], [8, 78], X(o2, { tw: 6, c: 7 })), s: V(63, -14, 18, [24, 38], [-8, -6], [42, 150], [-46, 88], X(o2, { tw: 50, pt: 24, c: -8 })), f: V(63, -15, 19, [23, 40], [-9, -7], [38, 156], [-48, 92], X(o2, { tw: 50, pt: 24, c: -9 })) },
    { s: V(58, -6, 9, [36, 22], [20, 13], [50, 120], [-20, 70], X(o1, { tw: 20 })) },
    { s: V(58, -7, 11, [37, 24], [20, 14], [44, 138], [-20, 70], X(o1, { tw: 14, c: -3 })) },
    { s: V(63, -14, 20, [10, 6], [-12, -4], [22, 166], [-46, 108], X(o2, { tw: 4, c: -8, hx: -26 })) }],
  /* (1.8.8: he gives way behind the ring for the last word: his body stands clear of the dragon) */
  last: { w: V(64, -17, 23, [12, 12], [-20, 4], [12, 168], [-46, 118], X(o2, { tw: -10, c: -11, hx: -44 })), s: V(54, 23, -12, [24, 26], [-46, 22], [56, 58], [-46, 122], X(o1, { fs2: 0, tw: 58, pt: 30, c: 7, hx: -60 })), f: V(53, 28, -16, [24, 28], [-50, 28], [50, 44], [-50, 126], X(o1, { fs2: 0, tw: 60, pt: 30, c: 9, hx: -62 })) },
  fin: [[.14, V(54, 24, -12, [24, 26], [-47, 26], [50, 48], [-49, 120], X(o1, { fs2: 0, tw: 56, pt: 28, c: 7, hx: -58 }))], [.36, V(68, -7, 12, [12, 6], [-12, -4], [44, 96], [-42, 98], X(o2, { c: -6 }))], [.48, V(72, -4, 7, [14, 0], [-16, -2], [42, 90], [-30, 90], { fs: .5, fs2: .6 })], [.6, G(1, 56, 6, 0, [24], [-28, 3], [40, 78], [-8, 82])], [.8, END(0)], [1, END(10)]] } });

/* ---- in the air: gathered on the wings, the chest opens first, one blow, the lower body swings after it like a tail ---- */
const LANDV = V(70, -2, 5, [16, 0], [-18, 2], [38, 86], [-20, 88]);
S.air({
/* the elbow is pulled far back under the wing, the fist comes down with the whole back; the rear leg goes out the other way */
'Air Fist': { at, pre: [[.55, V(58, -10, 11, [28, 26], [-6, 12], [-26, 86], [32, 102], { tw: -50, pt: 24, c: -8 })], [.68, V(58, -11, 12, [29, 29], [-8, 14], [-30, 90], [34, 100], { tw: -58, pt: 28, c: -10 })]],
  hits: [{ s: V(58, 28, -13, [10, 20], [-50, 22], [65, 72], [-28, 80], { tw: 44, pt: -24, c: 4 }), f: V(58, 30, -14, [14, 16], [-52, 26], [65, 70], [-36, 84], { tw: 46, pt: -24, c: 5 }), lk: 'h1', ln: 14 }] },
/* side on, one straight line from the head to the heel; the arms stay quiet */
'Air Boot': { at, kick: 1, pre: [[.5, V(58, 8, -2, [22, 40], [-10, 12], [34, 98], [-30, 88], { tw: -20, pt: -40 })], [.78, V(58, -4, 9, [30, 48], [-10, 20], [30, 96], [-40, 94], { tw: -26, pt: -50 })]],
  hits: [{ s: V(58, -34, 30, [65, 16], [6, 32], [14, 84], [-60, 76], { tw: 34, pt: 40 }), f: V(58, -36, 32, [66, 16], [4, 34], [12, 82], [-62, 74], { tw: 34, pt: 40 }), lk: 'f1', ln: 14 }] },
/* seated; the palm goes out over the armrest and the head comes out of the circle under it */
'Air Jaws': { at, pre: [[.45, V(58, -8, 10, [30, 24], [10, 12], [16, 88], [-22, 72], X(o1, { tw: -34, c: -8 }))], [.76, V(58, -10, 12, [33, 26], [14, 14], [8, 86], [-22, 70], X(o1, { tw: -44, c: -10 }))]],
  hits: [{ s: V(57, 5, -1, [37, 23], [-16, 12], [54, 88], [-24, 70], X(o1, { tw: 40, pt: 20, c: 3 })), f: V(57, 8, -3, [36, 22], [-24, 14], [50, 78], [-24, 72], X(o1, { fs: .3, tw: 42, pt: 20, c: 4 })) }], fin: [[.8, LANDV]] },
/* the claw is held high over him and hooks down */
'Air Claw': { at, pre: [[.42, V(60, -9, 12, [16, 26], [-12, 4], [42, 128], [-36, 92], X(o1, { hs: 1, tw: -10, c: -8 }))], [.68, V(61, -14, 18, [18, 34], [-16, 6], [20, 162], [-44, 104], X(o1, { hs: 1, tw: -20, c: -11 }))]],
  hits: [{ s: V(57, 17, -10, [26, 30], [-38, 18], [48, 62], [-46, 112], X(o1, { hs: 1, tw: 50, pt: 24, c: 6 })), f: V(56, 21, -13, [26, 32], [-44, 24], [38, 50], [-48, 116], { fs: .4, hs: 1, tw: 50, pt: 24, c: 7 }) }], fin: [[.8, LANDV]] },
/* he turns his back to them: the rear arm comes round from behind and throws the dragon down */
'Thunderbolt Dive': { at, pre: [[.4, V(59, -5, 8, [20, 20], [-6, 8], [40, 108], [-44, 92], X(o2, { tw: 30, pt: 20, c: -6 }))], [.62, V(60, -10, 13, [12, 14], [4, 22], [46, 96], [-46, 104], X(o2, { tw: 34, pt: 6, c: -10 }))]],
  hits: [{ s: V(58, 14, -7, [-26, 14], [28, 28], [-38, 92], [56, 68], X(o2, { tw: -70, pt: -54, c: 5 })), f: V(57, 18, -10, [-34, 20], [28, 30], [-38, 100], [52, 56], { fs: 0, fs2: .3, tw: -72, pt: -54, c: 6 }) }], fin: [[.4, V(60, 2, 4, [-6, 6], [14, 10], [10, 84], [16, 80], { tw: -20, pt: -10 })], [.72, V(70, -3, 5, [14, 0], [-16, 2], [36, 88], [-14, 88])], [1, G(0, 76, -3, 4, [18], [-19], [33, 94], BK)]] },
/* the leg goes up past his chest and the heel comes down like a gate; the rear leg catches him */
'Thunder Heel': { at, kick: 1, pre: [[.18, V(58, 8, 0, [22, 36], [-10, 10], [36, 96], [-32, 88], { pt: -30 })], [.54, V(58, -16, 19, [44, 104], [-10, 6], [8, 78], [-46, 80], { tw: 20, pt: 30 })], [.7, V(58, -18, 21, [43, 108], [-10, 8], [6, 78], [-48, 80], { tw: 22, pt: 34 })]],
  hits: [{ s: V(60, -30, 28, [53, 3], [-6, 12], [16, 84], [-60, 78], { tw: 30, pt: 40 }), f: V(56, -22, 21, [53, 1], [-18, 2], [18, 82], [-54, 78], { tw: 30, pt: 40 }), lk: 'f1', ln: 2 }],
  fin: [[.28, V(52, 0, 3, [44, 0], [-26, 3], [42, 80], [-30, 84], { tw: 24, pt: 20 })], [.6, V(68, -5, 6, [28, 0], [-22, 0], [40, 94], [-10, 88])], [1, V(77, -3, 4, [18, 0], [-20, 0], [33, 94], BK)]] },
/* the hand closes and they are bitten; the arm opens to the sky and they fly */
'Dragon Toss': { at, pre: [[.42, V(59, -9, 12, [14, 22], [-12, 4], [44, 128], [-38, 88], X(o1, { hs: 1, c: -8 }))], [.76, V(60, -12, 16, [16, 28], [-14, 4], [32, 152], [-42, 96], X(o1, { hs: 1, tw: -14, c: -10 }))]],
  hits: [{ s: V(56, 16, -9, [28, 28], [-26, 16], [50, 66], [-40, 106], { fs: .6, hs: 1, tw: 40, pt: 16, c: 5 }), f: V(55, 18, -10, [28, 30], [-28, 20], [42, 58], [-40, 106], { hs: 1, tw: 34, pt: 16, c: 7 }) }],
  last: { s: V(63, -14, 18, [24, 38], [-14, -4], [42, 150], [-46, 80], X(o2, { tw: 50, pt: 24, c: -8 })), f: V(63, -16, 20, [22, 40], [-16, -6], [36, 156], [-48, 84], X(o2, { tw: 50, pt: 24, c: -9 })) }, fin: [[.6, V(70, -3, 6, [14, 0], [-16, 0], [42, 96], [-34, 92], { fs: .4, fs2: .5 })], [1, G(0, 76, -3, 4, [18], [-19], [33, 94], BK)]] },
/* arms open like a crane; then he sits down on the dragon's neck and rides it in, one hand on its horn */
'Dragon Dive': { at, pre: [[.28, V(60, -8, 12, [18, 24], [-14, 8], [50, 124], [-48, 116], X(o2, { c: -9 }))], [.55, V(58, 10, 0, [20, 30], [-16, 16], [58, 92], [-48, 106], { fs: .4, fs2: 0, hs: 1, tw: 16 })], [.76, V(57, 24, -12, [25, 24], [-28, 18], [65, 67], [-36, 104], { hs: 1, fs2: 0, tw: 24, c: 3 })], [.92, V(57, 24, -12, [25, 24], [-28, 18], [65, 66], [-36, 104], { hs: 1, fs2: 0, tw: 24, c: 3 })]],
  hits: [{ s: V(45, 28, -14, [25, 9], [-34, 5], [65, 52], [-40, 92], { hs: 1, fs2: 0, tw: 30, c: 3 }), f: V(46, 25, -12, [25, 9], [-36, 5], [65, 53], [-42, 94], { hs: 1, fs2: 0, tw: 30, c: 2 }), lk: 'h1', ln: 15 }],
  fin: [[.24, V(46, 23, -11, [25, 8], [-36, 5], [63, 51], [-40, 93], { hs: 1, fs2: 0, tw: 28 })], [.46, V(48, 14, -5, [28, 0], [-36, 4], [54, 60], [-34, 90], { tw: 20 })], [.7, V(68, -3, 4, [24, 0], [-24, 0], [42, 90], [-12, 88])], [1, V(77, -3, 4, [18, 0], [-20, 0], [33, 94], BK)]] } });
/* one push of the wings, then he sits in the air; the feet look for the floor and he lands on them with one fist in his back */
S.jump({ up: V(66, -4, 8, [10, 2], [-10, -8], [32, 78], [-36, 82], { fs: .3, fs2: .4, c: -7 }), top: V(58, -6, 8, [35, 22], [16, 12], [38, 90], [-30, 80], { fs: .4, fs2: .6, c: -2 }), fall: V(66, 0, 4, [18, 6], [-16, 0], [46, 102], [-46, 98], { fs: .3, fs2: .4, c: -5 }), land: V(50, 8, -2, [27, 0], [-34, 4], [40, 72], BK) });

/* the thin streak behind his fist and boot in the air follows the limb that is drawn (js/looks/move/kourai.js knows only the ground) */
{ const PX = new WeakMap(), b = drawSmear; drawSmear = function (f, mv) { const k = f && f.key === 'kourai' ? kit.mem(f) : null; if (!k || !k.last || !mv || !/^(Air Fist|Air Boot|Thunder Heel)$/.test(mv.label || '') || game.frame - k.own > 1) return b.apply(this, arguments); let o = PX.get(f); if (!o) PX.set(f, o = Object.create(f)); o.pose = k.last; o.hipUp = k.last.hu; const n = Object.create(mv); n.lead = mv.label === 'Air Fist' ? 'h1' : 'f1'; return b.call(this, o, n); }; }

/* ---- the joins: whatever he did last grows into the next picture (jump, blow in the air, landing, stance) and the hips glide back over the feet ---- */
const JM = new WeakMap(), SOFT = { stand: 1, walk: 1, crouch: 1, land: 1, recover: 1, jump: 1, guard: 1, blockstun: 1, dash: 1, bdash: 1 };
{ const b = L.pose; L.pose = function (e, p) { const f = e.f, fr = game.frame, k = kit.mem(f); let j = JM.get(f); if (!j) JM.set(f, j = { fr: -9 }); let r = b.apply(this, arguments) || p; const own = k.own === fr;
  r = { ...r, hu: r.hu == null ? (f.y > 0 ? f.hipUp : hipFor(r)) : r.hu }; for (const [n, d] of [['fs', 1], ['fs2', 1], ['hs', 0], ['hx', 0]]) if (r[n] == null) r[n] = d;
  if (own && f.state === 'jump') r.t += clamp(e.vx * 1.7, -9, 9);
  if (j.fr !== fr) { const cut = own && j.own && f.state === 'jump' && j.st === 'attack'; if ((j.own && !own || cut) && j.q && fr - j.fr <= 2 && (SOFT[f.state] || f.state === 'attack')) { j.off = j.q; j.n0 = fr; j.n = f.state === 'attack' ? 4 : 9; } else if (own && f.state === 'attack' || fr - j.fr > 2 || !(SOFT[f.state] || f.state === 'attack')) j.off = null; }
  if (j.off) { const u = (fr - j.n0 + 1) / (j.n + 1); if (u >= 1) j.off = null; else { const z = ss(u), q = blendW(j.off, r, z); for (const n of ['fs', 'fs2', 'hs', 'hx']) q[n] = mix(j.off[n] || 0, r[n] || 0, z); if (f.y <= 4) q.hu = hipFor(q) - Math.max(0, f.y) / Z; r = q; } }
  { const J = solve(r), h = r.hu; r.x1 = J.f1[0] * Z + r.hx; r.y1 = Math.max(0, (J.f1[1] + h) * Z - 4.24); r.x2 = J.f2[0] * Z + r.hx; r.y2 = Math.max(0, (J.f2[1] + h) * Z - 4.24); r.hh = h; }
  j.fr = fr; j.own = own; j.st = f.state; j.q = r; k.last = r; k.fr = fr; return r; }; }
})();
