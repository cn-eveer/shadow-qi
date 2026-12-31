'use strict';
/* CASEY IN THE AIR AND IN HIS SUPERS (1.8.8). DRAWING ONLY: the band, sounds, frames and hit boxes stay as they are (js/kanade-draw.js, js/kanade-data.js). Format: js/looks/spec/show.js.
   A stage show: the pick hand crosses the strings exactly when the note strikes, the whole body plays that note, and the neck of the guitar tells how high the music is.
   How the guitar follows a pose (hands() in js/kanade-draw.js): it hangs at the waist at the angle `ga`; hand 1 of a pose says 'on the neck' and the FAR arm is drawn fretting there; hand 2 is the pick hand, drawn with the NEAR arm. With hold = 1 he has it by the neck (hand 1 = end of the neck, body of the guitar 62 px on in direction gh).
   P(hip height, lean, head, foot1, foot2, pick, ga, x): pick = 0 on the strings, or [angle, reach] from the shoulder (0 = down, 90 = to the front, 180 = up, -45 = swung past his hip). N(... hand on the neck, gh, x) = the guitar held by its neck. */
(() => { const { clamp, mix, ss, RAD } = LK, KEY = 'kanade', PROPS = ['ga', 'gh', 'hold', 'shut'], kit = MO.make(KEY, { props: PROPS, lead: { a2u: 0, a1u: 0 } }), { place } = kit, Z = kit.Z;
/* he has no LOOK entry: the pose hook of the kit, without a second easing layer */
const L = MO.host(KEY);
const S = STAGE_ACT(KEY, { ...kit, add: () => L }, { v2: 1, mixProps: PROPS });
const sn = a => Math.sin(a * RAD), cs = a => Math.cos(a * RAD), dir = (o, a, r) => [o[0] + sn(a) * r, o[1] - cs(a) * r];
const P = (H, t, hd, f1, f2, s, ga, x) => { const g = [sn(t) * 20 + 10, H + cs(t) * 20 - 2], c = (x && x.c) || 0, sh = [sn(t) * 20 + sn(t + c) * 28, H + cs(t) * 20 + cs(t + c) * 28], r = ga > 40 ? 30 : 25;
  return kit.V(H, t, hd, f1, f2, [g[0] + cs(ga) * r, g[1] + sn(ga) * r], s ? dir(sh, s[0], s[1] || 47) : [g[0] + 5, g[1] + 1], { ga, gh: ga - 180, hold: 0, shut: 0, ...(x || {}) }); };
const N = (H, t, hd, f1, f2, h, gh, x) => kit.V(H, t, hd, f1, f2, h, [h[0] + cs(gh) * 15, h[1] + sn(gh) * 15], { ga: gh + 180, gh, hold: 1, shut: 0, ...(x || {}) });
const at = e => (e.mv.knHits && e.mv.knHits.length ? e.mv.knHits : [e.S + 1]), lin = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const PAST = [-46, 48], UP = [168, 48], SHUT = { shut: 1 };
/* the windmill: a whole turn of the straight arm (over the top, down the front) that ends on the strings at t1 */
const mill = (q, t, t0, t1, n) => { if (t <= t0 || t >= t1) return; const u = lin(t, t0, t1), k = Math.pow(u, 1.55), b = q.a2l - q.a2u, w = ss(lin(t, t1 - 4, t1)), a = q.a2u + 360 * n * (1 - k); q.a2u = a; q.a2l = a + mix(10, b, w); };
/* a jump on the accent: only on the floor, only drawn */
const hop = (q, e, L) => { if (e.y > 4) return; for (const [a, b, h] of L) if (e.t > a && e.t < b) { const u = lin(e.t, a, b); q.hu += 4 * h * u * (1 - u) / Z; } };
/* once he is low his boots are on the boards */
const low = (q, e) => { if (e.y > 4) { const w = ss((44 - e.y) / 30); if (w > 0) q.hu = mix(q.hu, hipFor(q) - e.y / Z, w); } };
/* a jump attack that is about to touch down: the boots look for the boards while the note still rings */
const reach = (q, e) => { if (e.y > 62 || e.y <= 4 || e.vy > 0) return; const w = ss((62 - e.y) / 44); q.hu = mix(q.hu, 62 / Z, w); place(q, 'f1', 20, 5, w); place(q, 'f2', -18, 5, w); };
const shake = (q, e, a, b, k) => { if (e.t > a && e.t < b) q.ga += k * Math.sin(e.t * 1.5) * Math.min(1, (b - e.t) / 4, (e.t - a) / 4); };

S.sup({
/* ---- GUITAR SOLO: three chords that walk forward, a run that climbs the neck while he leans back further and further, one long note to the sky, a windmill ---- */
knLv2: { at, tail: 42,
  mod(q, e) { shake(q, e, 101, 112, 3); mill(q, e.t, 105, 120, 1); },
  open: [[.14, P(71, -5, 6, [18], [-14], [12, 46], 6)], [.34, P(68, -3, 24, [34], [-16], 0, 24)], [.42, P(68, -4, 22, [34], [-16], [62, 46], 25)], [.52, P(68, -9, 12, [34], [-16], 0, 30)], [.6, P(66, -5, 12, [34], [-18], 0, 18)], [.68, P(68, -10, 14, [34], [-18], 0, 42)], [.76, P(66, -5, 12, [34], [-18], 0, 20)], [1, P(62, -17, 14, [32], [-30], UP, 48)]],
  hits: [
    { s: P(52, 10, -4, [50], [-46], 0, 4), f: P(51, 12, -5, [50], [-46], PAST, 0) },
    { w: P(66, -8, 10, [30], [-28], [140, 48], 24), s: P(54, 28, -14, [40], [-46], 0, -14), f: P(53, 31, -14, [40], [-46], PAST, -18) },
    { w: P(62, 4, 2, [24, 10], [-28], [120, 48], 10), s: P(66, -24, 22, [44, 34], [-12], 0, 38), f: P(66, -27, 24, [47, 40], [-12], PAST, 42) },
    { w: P(62, -2, 6, [44], [-26], [78, 47], 14), s: P(54, 14, -4, [48], [-42], 0, 8) },
    { w: P(61, 4, 2, [48], [-36], [78, 47], 18), s: P(53, 2, 5, [48], [-44], 0, 22) },
    { w: P(61, -4, 8, [48], [-36], [78, 47], 32), s: P(52, -10, 12, [48], [-44], 0, 38) },
    { w: P(60, -14, 14, [48], [-36], [78, 47], 48), s: P(50, -19, 18, [50], [-44], 0, 54) },
    { w: P(59, -20, 18, [50], [-36], [78, 47], 62), s: P(48, -27, 23, [52], [-44], 0, 68), f: P(48, -28, 24, [52], [-44], [-30, 46], 70) },
    { w: P(46, 12, -2, [44], [-40], [150, 48], 20), s: P(50, -37, 28, [54], [-34], 0, 82, SHUT), f: P(51, -40, 30, [54], [-34], [-78, 48], 84, SHUT) }],
  last: { w: P(60, -20, 18, [36], [-34], 0, 40), s: P(47, 24, -10, [56], [-48], 0, -10), f: P(46, 28, -12, [56], [-48], [-58, 48], -14) },
  fin: [[.16, P(46, 27, -11, [56], [-48], [-58, 48], -13)], [.38, P(62, -8, 10, [38], [-32], [-10, 46], 46)], [.52, P(68, -16, 16, [28], [-24], [40, 47], 78)], [.68, P(66, -4, 7, [34], [-24], [101, 49], 4)], [.86, P(66, -5, 8, [34], [-24], [103, 49], 3)], [1, P(71, -4, 6, [20], [-16], [30, 46], 30)]] },

/* ---- FULL BAND: he gives each of them the cue (a look, a nod, an open arm to the back), then plays WITH them: stamping with the drums, prowling with the bass, on his toes with the piano, on one knee for the voice; all of them, and one leap into the last chord ---- */
knLv3: { at: e => { const H = at(e), z = H[H.length - 1]; return H.slice(0, -1).concat([z - 22, z - 7, z]); }, tail: 44,
  mod(q, e) { hop(q, e, [[45, 54, 30], [133, 144, 22], [194, 210, 62]]); shake(q, e, 168, 182, 3); mill(q, e.t, 197, 210, 1); },
  open: [[.16, P(71, -7, 8, [16], [-16], [20, 46], 20)], [.36, P(68, -16, 12, [22], [-24], [-82, 48], 40)], [.5, P(68, -17, 12, [22], [-24], [-86, 49], 42)], [.6, P(67, -5, 14, [28], [-22], 0, 50)], [.68, P(65, 0, 12, [28], [-22], 0, 22)], [.76, P(67, -6, 14, [28], [-22], 0, 52)], [.84, P(65, 0, 12, [28], [-22], 0, 22)], [1, P(68, -16, 14, [28, 32], [-8], UP, 44)]],
  hits: [
    { s: P(50, 14, -2, [48], [-48], 0, -4), f: P(49, 17, -4, [48], [-48], PAST, -8) },
    { w: P(64, -10, 12, [38], [-30], [120, 48], 26), s: P(55, 31, -8, [42], [-40], 0, -12), f: P(55, 34, -8, [42], [-40], PAST, -16) },
    { w: P(62, -12, 14, [40], [-34], [112, 48], 34), s: P(54, 27, -6, [44], [-42], 0, 6) },
    { w: P(66, -6, 8, [26, 20], [-26, 14], [150, 48], 30), s: P(47, 6, 2, [54], [-50], 0, 12), f: P(46, 8, 2, [54], [-50], PAST, 8) },
    { w: P(62, -14, 6, [30], [-30], [-80, 48], 6), s: P(43, 21, -8, [54], [-36], 0, -26), f: P(42, 23, -9, [54], [-36], [40, 47], -28) },
    { w: P(50, 8, 0, [48], [-46], [66, 47], -14), s: P(45, -12, 12, [40], [-54], 0, -8), f: P(45, -13, 13, [40], [-54], [40, 47], -8) },
    { w: P(52, 4, 2, [48], [-46], [70, 47], -10), s: P(41, 32, -14, [56], [-34], 0, -38), f: P(41, 34, -15, [56], [-34], PAST, -40) },
    { w: P(70, -10, 14, [16], [-16], [176, 49], 34), s: P(74, -7, 8, [14, 2], [-10, 8], 0, 54), f: P(74, -9, 10, [14, 2], [-10, 8], [74, 47], 56) },
    { w: P(70, -4, 8, [14, 8], [-12], [96, 47], 44), s: P(71, -13, 14, [28, 40], [-4], 0, 44), f: P(71, -14, 15, [28, 42], [-4], [74, 47], 44) },
    { w: P(66, 2, 4, [18, 14], [-18, 10], [120, 48], 26), s: P(66, -27, 24, [58, 40], [-14], 0, 30), f: P(66, -29, 25, [59, 42], [-14], PAST, 32) },
    { w: P(58, -12, 10, [40], [-32], [-88, 49], 40), s: P(37, -21, 20, [34], [-28, 8], 0, 70, SHUT), f: P(36, -25, 23, [34], [-28, 8], [78, 49], 74, SHUT) },
    { s: P(68, -13, 12, [26], [-24], [-92, 49], 46), e: ss, f: P(48, 12, 2, [30], [-30], 0, 16) },
    { s: P(60, -12, 12, [44, 24], [-46, 22], 0, 40), e: ss }],
  last: { s: P(50, -7, 9, [54], [-52], 0, -4), f: P(48, -13, 13, [55], [-53], [-66, 48], 6) },
  fin: [[.16, P(48, -12, 12, [55], [-53], [-66, 48], 6)], [.4, P(33, -14, 14, [2, 8], [-16, 8], [120, 48], 56)], [.54, P(31, -28, 24, [-2, 8], [-20, 8], [168, 49], 78)], [.76, P(31, -30, 25, [-2, 8], [-20, 8], [172, 49], 80)], [.89, P(48, -2, 6, [28], [-26, 8], [70, 46], 40)], [1, P(69, -5, 7, [22], [-18], [34, 46], 28)]] },

/* ---- SKY SOLO: played while falling: hung backwards in the air, a kick, then running on nothing up the scale; he folds over the last note. On the boards he takes the guitar off and leans on it ---- */
knLv2Air: { at, tail: 44,
  mod(q, e) { if (e.y > 40 && e.t < 86) { q.t += 2.5 * Math.sin(e.t * .16); } shake(q, e, 80, 86, 3); mill(q, e.t, 84, 98, 1); low(q, e); },
  open: [[.2, P(62, -12, 14, [20, 24], [-18, 6], [60, 46], 40)], [.44, P(60, 6, 12, [14, 26], [-4, 18], 0, 22)], [.56, P(60, 4, 14, [16, 28], [-6, 18], [64, 46], 24)], [.68, P(60, 6, 12, [14, 26], [-4, 18], 0, 24)], [1, P(62, -20, 16, [-6, 18], [-26, 24], UP, 52)]],
  hits: [
    { s: P(60, -30, 24, [-14, 12], [-34, 20], 0, 58), f: P(60, -33, 26, [-16, 12], [-37, 22], PAST, 62) },
    { w: P(60, -14, 14, [6, 24], [-24, 22], [100, 48], 34), s: P(60, 12, -2, [24, 30], [-40, 18], 0, 6), f: P(60, 14, -3, [24, 30], [-44, 20], PAST, 2) },
    { w: P(60, 4, 4, [20, 34], [-22, 24], [120, 48], 16), s: P(62, -28, 25, [60, 42], [-14, 18], 0, 36), f: P(62, -30, 26, [61, 44], [-18, 20], PAST, 40) },
    { w: P(60, -8, 10, [30, 30], [4, 14], [78, 47], 14), s: P(59, 5, 2, [30, 34], [-14, 4], 0, 6) },
    { w: P(60, 0, 4, [20, 20], [8, 20], [78, 47], 22), s: P(59, -7, 10, [2, 4], [28, 36], 0, 34) },
    { w: P(60, -12, 13, [16, 20], [10, 20], [78, 47], 48), s: P(59, -19, 18, [30, 38], [-14, 6], 0, 64), f: P(59, -21, 19, [30, 38], [-16, 6], [-30, 46], 66) },
    { w: P(58, 8, 2, [18, 34], [4, 32], [130, 48], 26), s: P(64, -34, 28, [40, 12], [-44, 14], 0, 80, SHUT), f: P(64, -37, 30, [42, 12], [-46, 14], [-84, 48], 82, SHUT) }],
  last: { w: P(58, -16, 16, [18, 34], [-10, 34], 0, 44), s: P(58, 32, -14, [22, 34], [-52, 34], 0, -22), f: P(57, 37, -17, [22, 36], [-55, 38], [-60, 48], -28) },
  fin: [[.16, P(60, 14, -4, [22, 14], [-32, 14], [-40, 47], -4)], [.36, P(38, 20, -4, [28], [-26, 8], [10, 46], -30)], [.54, P(64, -5, 8, [22], [-20], [150, 36], 72)], [.595, P(68, -7, 9, [20], [-20], [150, 40], 78)], [.605, N(68, -7, 9, [20], [-20], [28, 148], -102)], [.74, N(70, 6, 2, [18], [-16, 0], [38, 92], -88)], [.84, N(70, 7, 1, [18], [-16, 0], [38, 92], -88)], [.93, N(68, -7, 9, [20], [-20], [28, 148], -102)], [.94, P(68, -7, 9, [20], [-20], [150, 40], 78)], [1, P(70, -4, 6, [20], [-18], [80, 46], 48)]] },

/* ---- ROOFTOP CONCERT: scissor jumps with the drums, one boot on a monitor that is not there for the bass, knees back for the piano, an open arm for the voice; one tight tuck and the biggest jump of the night ---- */
knLv3Air: { at, tail: 44,
  mod(q, e) { if (e.y > 40 && e.t < 128) q.t += 2 * Math.sin(e.t * .13); shake(q, e, 105, 114, 3); mill(q, e.t, 131, 146, 1); low(q, e); },
  open: [[.18, P(62, -14, 14, [16, 10], [-16, 8], [-70, 47], 34)], [.4, P(62, -18, 16, [18, 8], [-18, 6], [-96, 49], 44)], [.52, P(60, -4, 12, [18, 20], [-6, 14], 0, 50)], [.6, P(60, 0, 12, [18, 20], [-6, 14], 0, 24)], [.68, P(60, -4, 12, [18, 20], [-6, 14], 0, 50)], [1, P(58, 6, 4, [16, 34], [0, 32], UP, 30)]],
  hits: [
    { s: P(62, -8, 10, [56, 32], [-56, 28], 0, 20), f: P(62, -10, 12, [57, 34], [-57, 30], PAST, 18) },
    { w: P(60, 2, 4, [20, 26], [-14, 24], [130, 48], 30), s: P(60, 24, -8, [30, 36], [-54, 34], 0, -10), f: P(60, 27, -9, [29, 37], [-56, 37], PAST, -14) },
    { w: P(60, 4, 3, [20, 30], [-12, 26], [150, 48], 26), s: P(64, -26, 24, [58, 46], [-48, 12], 0, 48), f: P(64, -28, 25, [58, 49], [-50, 12], PAST, 52) },
    { w: P(62, -12, 10, [30, 40], [-16, 4], [-70, 48], 10), s: P(60, 22, -10, [38, 30], [-22, -6], 0, -26), f: P(59, 24, -11, [38, 30], [-24, -6], [40, 47], -28) },
    { w: P(62, 4, 2, [36, 30], [-18, -6], [70, 47], -8), s: P(62, -11, 12, [38, 30], [-16, -8], 0, 12), f: P(62, -13, 13, [38, 30], [-16, -8], [40, 47], 14) },
    { w: P(62, 0, 5, [37, 30], [-18, -6], [80, 47], 4), s: P(57, 30, -14, [38, 30], [-32, -2], 0, -38), f: P(57, 32, -15, [38, 30], [-34, -2], PAST, -40) },
    { w: P(58, -8, 10, [14, 26], [-12, 22], [165, 49], 30), s: P(56, -24, 21, [-12, 16], [-30, 22], 0, 62), f: P(56, -26, 22, [-13, 16], [-32, 23], [74, 47], 66) },
    { w: P(58, -14, 15, [-6, 18], [-26, 22], [110, 48], 50), s: P(56, -38, 30, [-18, 14], [-38, 22], 0, 80, SHUT), f: P(56, -40, 31, [-19, 14], [-40, 23], [-60, 47], 82, SHUT) },
    { w: P(60, -16, 14, [10, 12], [-14, 12], [-90, 49], 44), s: P(63, -6, 8, [22, 2], [6, -6], 0, 34, SHUT), f: P(63, -9, 11, [24, 2], [6, -7], [98, 49], 38, SHUT) }],
  last: { w: P(56, 14, 0, [14, 40], [2, 38], 0, 24), s: P(64, 17, -6, [60, 26], [-60, 30], 0, -14), f: P(64, 21, -8, [61, 28], [-61, 33], [-62, 48], -18) },
  fin: [[.2, P(62, 12, -3, [28, 12], [-34, 14], [-40, 47], 0)], [.36, P(36, 24, -4, [34], [-28, 8], [-14, 46], -32)], [.5, P(37, 16, 4, [34], [-28, 8], [30, 44], -4)], [.66, P(38, -8, 11, [34], [-28, 8], [166, 49], 2)], [.84, P(38, -10, 12, [34], [-28, 8], [171, 49], 0)], [1, P(68, -5, 7, [22], [-18], [36, 46], 28)]] } });

/* ---- nine buttons, seven stage jumps ---- */
S.air({
/* knees to the chest, then both heels fly up behind him with the pick stroke */
'Air Pick': { at, mod: reach, pre: [[.4, P(58, -8, 10, [24, 36], [6, 32], [130, 48], 34)], [.72, P(58, -13, 14, [22, 40], [4, 36], [172, 49], 40)]],
  hits: [{ s: P(58, -10, 10, [-30, 38], [-42, 34], 0, -10), f: P(58, -14, 13, [-31, 44], [-43, 40], PAST, -14) }], fin: [[.8, P(68, 6, 0, [16, 6], [-18, 4], [20, 46], 14)]] },
/* the scissor split: chest thrown back, both boots level, the chord goes down in front of him */
'Air Chord': { at, mod: reach, pre: [[.4, P(58, 8, 0, [12, 30], [-10, 28], [60, 47], 10)], [.72, P(60, -16, 14, [30, 34], [-30, 30], UP, 16)]],
  hits: [{ s: P(62, -16, 13, [64, 36], [-60, 40], 0, 30), f: P(62, -20, 16, [65, 39], [-60, 43], PAST, 34) }], fin: [[.8, P(68, 0, 4, [20, 6], [-20, 4], [20, 46], 10)]] },
/* both boots together, straight down on the pedal */
'Low Octave': { at, mod: reach, pre: [[.42, P(56, 12, 0, [22, 40], [12, 38], [70, 47], 20)], [.74, P(55, 16, -2, [22, 46], [12, 44], [84, 47], 30)]],
  hits: [{ s: P(74, -4, 14, [8, 2], [-1, 0], 0, -36), f: P(75, -6, 17, [8, 0], [-1, 0], [-38, 47], -40) }], fin: [[.8, P(70, 2, 5, [14, 4], [-12, 8], [10, 46], 0)]] },
/* the guitar by its neck, bent back like a bow, then folded over it */
'Axe Fall': { at, mod: reach, pre: [[.3, P(60, -8, 10, [0, 16], [-20, 20], [160, 48], 40)], [.34, N(60, -10, 12, [-2, 18], [-22, 22], [30, 140], 150)], [.62, N(60, -28, 24, [-22, 22], [-40, 32], [-6, 158], 134)], [.78, N(60, -34, 27, [-26, 24], [-45, 36], [-14, 154], 128)]],
  hits: [{ s: N(56, 48, -26, [40, 34], [22, 24], [70, 62], -44), f: N(56, 53, -29, [40, 38], [20, 28], [66, 56], -50), lk: 'h1 h2', ln: 12 }], fin: [[.7, N(64, 14, -4, [20, 6], [-14, 4], [44, 90], -30)]] },
/* seated in the air like a conductor: the arm that was up falls, and the keys fall with it */
'Key Rain': { at, tail: 0, mod(q, e) { low(q, e); }, pre: [[.36, P(56, -6, 9, [30, 24], [22, 12], [110, 48], 40)], [.8, P(57, -15, 15, [34, 28], [24, 14], [176, 49], 58)]],
  hits: [{ s: P(56, 10, -2, [32, 18], [14, 8], [66, 49], 26), f: P(56, 14, -4, [30, 16], [10, 8], [48, 49], 20) }], fin: [[.3, P(58, 8, 0, [26, 12], [0, 8], 0, 18)], [.8, P(68, 0, 4, [18, 2], [-18, 8], 0, 22)]] },
/* over the kit in a ball, one boot on the drum, then everything opens */
'Tom Tumble': { at, roll: 1, mod(q, e) { low(q, e); }, pre: [[.3, P(50, 34, 0, [16, 34], [6, 32], [120, 47], 30)], [.8, P(50, 30, 0, [16, 34], [6, 32], [120, 47], 24)]],
  hits: [{ s: P(60, 24, -8, [44, 14], [-26, 22], 0, -10), f: P(59, 26, -9, [44, 14], [-28, 24], PAST, -14) }],
  last: { w: P(56, 14, 0, [26, 20], [-8, 22], [60, 47], 14), s: P(66, -20, 18, [38, 8], [-40, 10], [160, 49], 52), f: P(66, -23, 20, [40, 8], [-42, 10], [172, 49], 56) }, fin: [[.7, P(68, -4, 6, [18, 2], [-18, 8], [60, 46], 30)]] },
/* arms wide to the crowd, he lets himself go; the knees come up and hit the boards first */
'Stage Drop': { at, mod(q, e) { low(q, e); }, pre: [[.32, P(66, -16, 18, [12, 4], [-14, 6], [-52, 49], 30)], [.5, P(64, -22, 22, [8, 8], [-22, 14], [-88, 49], 40)], [.88, P(52, 6, 6, [6, 30], [-10, 32], [10, 46], 34)]],
  hits: [{ s: P(33, 10, 2, [-4, 8], [-22, 8], 0, -8), f: P(31, -16, 18, [-2, 8], [-20, 8], PAST, 34) }], fin: [[.3, P(31, -20, 20, [-2, 8], [-20, 8], PAST, 44)], [.65, P(46, 4, 4, [28], [-24, 8], [20, 46], 26)], [1, P(70, -2, 4, [20], [-18], 0, 22)]] } });
S.jump({ up: P(66, -8, 10, [16, 18], [-20, -4], [128, 47], 46), top: P(60, -12, 13, [44, 36], [-44, 32], [150, 48], 54), fall: P(68, 6, 2, [18, 6], [-16, 8], [62, 46], 14), land: P(40, 18, -4, [30], [-28, 8], [-26, 47], -4) });

/* ---- the guitar of the picture: angle and hold go to the drawing for this one figure and are taken back at once ---- */
const G = new WeakMap(), AIR = /^(Air Pick|Air Chord|Low Octave|Axe Fall|Key Rain|Tom Tumble( \d)?|Stage Drop)$/;
{ const b = L.pose; L.pose = function (e, p) { const f = e.f, k = kit.mem(f), fr = game.frame; let g = G.get(f); if (!g) G.set(f, g = { air: -99, ga: 22 }); const g0 = f.knGa == null ? 22 : f.knGa;
  if (e.y > 4) g.air = fr; const r = b.call(this, e, { ...p, ga: g0, gh: g0 - 180, hold: 0, shut: 0 }) || p, mine = k.own === fr, d = fr - g.air; g.on = false;
  if (mine && f.state === 'jump') { const v = e.vy, want = v > 4 ? mix(54, 44, clamp((v - 4) / 8, 0, 1)) : mix(12, 54, ss((v + 7) / 9)); if (g.fr !== fr) g.ga = g0 + clamp((want - g0) * .3, -9, 9); r.ga = g.ga; r.gh = r.ga - 180; g.on = true; g.hold = 0; g.shut = 0; }
  else if (mine) { g.on = true; g.ga = r.ga; g.gh = r.gh; g.hold = r.hold; g.shut = r.shut; }
  else if (!e.mv && d > 0 && d < 24 && (f.state === 'stand' || f.state === 'recover' || f.state === 'land')) { /* (the guitar still swings on its strap when his knees have taken the landing) */ if (g.fr !== fr) { const s0 = g.hold > .5 ? -32 : g0; /* (swung by its neck: it comes back to the strap neck low in front, not past his face) */ g.ga = s0 + clamp(22 - 34 * Math.exp(-d / 8) * Math.sin(d * .42) - s0, -9, 9); } g.on = true; g.hold = 0; g.shut = 0; }
  if (!mine) { k.last = { ...r, hu: r.hu == null ? (e.y > 0 ? f.hipUp : hipFor(r)) : r.hu }; k.fr = fr; } // (the next blow or jump grows out of what is on the screen)
  g.fr = fr; g.at = fr; return r; }; }
KNX.knShow = { ga: 22 };
{ const b = DRAWERS.kanade, KEYS = [[0, 'knShow']]; DRAWERS.kanade = function () { const f = NF.cur && NF.cur.key === KEY ? NF.cur : null, g = f && G.get(f); if (!g || !g.on || g.at !== game.frame) return b.apply(this, arguments);
  const X = KNX.knShow, m = f.state === 'attack' && f.move; X.ga = g.ga; X.gh = g.hold > .5 ? g.gh : null; X.shut = g.shut > .5; f.knGa = g.ga;
  if (m) { const k = m.knKeys; m.knKeys = KEYS; try { return b.apply(this, arguments); } finally { m.knKeys = k; } }
  const old = new Map(), names = [undefined, 'knJump', 'knLand']; for (const n of names) { old.set(n, KNX[n]); KNX[n] = X; } try { return b.apply(this, arguments); } finally { for (const n of names) if (old.get(n) === undefined) delete KNX[n]; else KNX[n] = old.get(n); } }; }
/* the pale streak behind the old arm of his air attacks has no arm to follow (his ground chords have none either) */
{ const b = drawSmear; drawSmear = function (f, mv) { if (f && f.key === KEY && mv && AIR.test(mv.label || '')) { f.smear = null; return; } return b.apply(this, arguments); }; }
/* the victim of his supers is a white cut-out for two pictures a blow, not as long as time stands still (as js/looks/palettes.js does it for the others) */
{ const b = drawFighter, M = new WeakMap(); drawFighter = function (f) { const o = f && fighters.find(z => z !== f); if (!f || !o || !(o.key === KEY || o.key === 'kourai') || !(o.move && o.move.super)) return b.apply(this, arguments);
  let m = M.get(f); if (!m) M.set(f, m = { n: 0, w: 0, h: f.hp, t: -1 }); const k = f.flash || 0; if (k > m.w || f.hp !== m.h) m.n = 0; m.w = k; m.h = f.hp; if (m.t !== globalT) { m.t = globalT; m.n++; } if (!k || m.n <= 2) return b.apply(this, arguments);
  f.flash = 0; try { return b.apply(this, arguments); } finally { f.flash = k; } }; }
})();
