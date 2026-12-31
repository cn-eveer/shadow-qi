'use strict';
/* HOHEN MOVES LIKE A SCHOLAR WHO CANNOT FIGHT. DRAWING ONLY (frames, hit boxes and hurt boxes stay).
   The stones move first: they tug his arm, lift his boot, push his back; he follows a beat later, half pulled, half pointing,
   surprised, then steadies himself, touches his collar or peeks past his arm. Heels together, shoulders up, small steps back.
   Golem orders are a professor's: beckon, count and point, wind a key, "wait for it", then he gets out of the way.
   Where the stones ride his own hand or boot (the armoured blows) that joint sits exactly where it sat before. */
(() => {
if (typeof MO === 'undefined' || !LOOK.alchemist) return;
const { clamp, ss, eo, RAD } = LK, KEY = 'alchemist';

/* ---- the older pose layers, kept for the hurt box, switched off for the picture of my moves ---- */
let quiet = false, mine = false;
const gesture = orGesture; orGesture = function (f) { return quiet && f && f.key === KEY && mineNow(f) ? null : gesture.apply(this, arguments); };
const older = LOOK.alchemist.pose;

/* ---- which move is which ---- */
const KIND = new WeakMap();
const kindOf = f => { const m = f.state === 'attack' && f.move; if (!m || m.super || String(m.id).startsWith('orStep')) return null;
  const a = haAct(f); if (a) KIND.set(m, a.kind.replace(/S$/, '')); return KIND.get(m) || null; };
const ORDERS = { 'Order: Stone Ward': 'ward', 'Order: Golem Tackle': 'tackle', 'Order: Golem Walk': 'walk', 'Order: Golem Counter': 'counter', 'Order: Collapse': 'collapse', 'Stone Crane': 'crane', 'Orbit Counter': 'mirror', 'Counter Burst': 'burst' };
const nameOf = f => { const m = f && f.state === 'attack' && f.move; if (!m || m.super || m.lv1) return null; const k = kindOf(f); if (k) return M['k:' + k] ? 'k:' + k : null; if (m.id === 'hwFollow') return 'follow'; return ORDERS[m.label] || null; };
const mineNow = f => !!nameOf(f);

const { V, add, blendW, place, mem } = MO.make(KEY, {
  lead: { a1u: 1.6, a2u: 0.4, t: 0, c: 0, tw: 0.3, hu: -0.6, pt: -0.6, l1u: -1, l2u: -1.6, hd: -1.4 }, // the hand is pulled first, the man comes after it
  pick: e => nameOf(e.f), out: 10,
  stance: (q, e, m) => stance(q, e, m) });

/* ---------- between blows: a narrow scholar ---------- */
const SM = new WeakMap();
const stanceFor = (f, e, t) => { const br = Math.sin(t * 0.055), dial = t * 0.11;
  if (f.state === 'guard' || f.state === 'blockstun') { const hit = f.state === 'blockstun' ? 1 : 0; // shrinks back, palms out, peeks past them
    return V(71 - hit * 3, -8 - hit * 5, 11, [8], [-16 - hit * 3], [27 - hit * 4, 125 + br], [32 - hit * 4, 104], { tw: 14, pt: -4 }); }
  if (f.state === 'walk' || f.state === 'stand' && Math.abs(e.vx) > 0.3) { const R = 24, d = e.X * e.d / R, st = u => { u = ((u % 2) + 2) % 2; return u < 1 ? [11 - R * u, 0] : [11 - R + R * ss(u - 1), 6 * Math.sin(Math.PI * (u - 1))]; }, a = st(d), b = st(d + 1), bob = Math.abs(Math.sin(Math.PI * d));
    return V(73.5 + bob * 1.5, 2, 5, [a[0], a[1]], [b[0] - 3, b[1]], [20 + Math.sin(Math.PI * d) * 2, 105 + bob], [-9, 90], { tw: 10, pt: -4 }); }
  const u = (t % 300) / 300, fix = u > 0.72 && u < 0.86 ? Math.sin((u - 0.72) / 0.14 * Math.PI) : 0; // now and then he sets his collar straight
  return V(75.6 + br * 0.9, 1 + br * 0.6, 5 - fix * 3, [6], [-8], [21 + Math.cos(dial) * 2.2 - fix * 10, 103 + Math.sin(dial) * 2.2 + br + fix * 18], [-13, 88 + br * 0.8], { tw: 10, pt: -5 }); };
function stance(q, e, m) { const f = e.f; if (f.state !== 'stand' && f.state !== 'walk' && f.state !== 'guard' && f.state !== 'blockstun') return q;
  if (e.y > 0 || (f.inp && f.inp.down) || (f.ch && f.ch.fused)) return q;
  orUpright = false; const to = stanceFor(f, e, game.frame); let o = SM.get(f); if (!o) SM.set(f, o = { fr: -9, p: null });
  if (o.fr === game.frame) return o.p;
  const from = game.frame - o.fr <= 2 && o.p ? o.p : m.prev; const p = from ? blendW({ ...from, hu: from.hu == null ? hipFor(from) : from.hu }, to, Math.abs(e.vx) > 0.3 ? 0.8 : 0.34) : to;
  p.hu = hipFor(p); o.fr = game.frame; o.p = p; return p; }

/* ---------- the armoured blows: stones on his hand or boot pull him into it ---------- */
/* what the older build drew on this frame: the contact joint is taken from it */
let OLD = null;
const HOLD = new WeakMap();
const contact = kick => (q, e, p) => { const f = e.f, a = haAct(f);
  if (!(e.live || (a && a.t > GOLEM_ACT[a.kind].su && a.t <= GOLEM_ACT[a.kind].su + GOLEM_ACT[a.kind].ac))) { const c = HOLD.get(f); if (!c || c.mv !== e.mv || e.t <= c.t || e.t > c.t + 8) return q; const r = blendW(c.q, q, ss((e.t - c.t) / 8)); r.hu = hipFor(r); return r; } // (the limb comes back from where it struck)
  const n = kick ? 'f1' : 'h1', J = solve(p), hu = OLD.hu;
  q.t = p.t; q.c = p.c || 0; q.tw = p.tw || 0; q.pt = p.pt || 0;
  if (kick) for (const k of ['l1u', 'l1l', 'l2u', 'l2l']) q[k] = p[k];
  for (let i = 0; i < 3; i++) { q.hu = hipFor(q) - Math.max(0, e.y); if (!kick && hu > q.hu + 1) { const L0 = solve(q); for (const fn of ['f1', 'f2']) { q.hu = hu; place(q, fn, L0[fn][0], 4, 1); } q.hu = hipFor(q); } place(q, n, J[n][0], J[n][1] + hu, 1); } HOLD.set(f, { mv: e.mv, t: e.t, q: { ...q } }); return q; }; // (the stones pull him up onto straighter legs)

/* rest of the arms and legs in stage px: f = feet, h = hands (front, back) */
const M = {
/* a pinch and a flick: the stone jumps off his fingers and takes the hand with it */
'k:lp': { T: 11, whole: 1, pre: [[3, V(75, -4, 7, [7], [-10], [10, 110], [-12, 90], { tw: -8 })], [7, V(74, -7, 8, [8], [-12], [4, 112], [-15, 92], { tw: -22 })]],
  X: [[11, V(73, 5, -2, [26], [-22], [46, 112], [-18, 100], { tw: 30 }), k => k * k]], mod: contact(false),
  fin: [[0.16, V(73, 7, -4, [27], [-22], [44, 114], [-22, 104], { tw: 34 }), eo], [0.45, V(76, -6, 6, [12], [-16], [30, 112], [-20, 96], { tw: 12 })], [0.75, V(76, -2, 10, [8], [-10], [20, 108], [-12, 88])]] },
/* scissors: the back arm is flung across after the front */
'k:lp2': { T: 13, whole: 1, pre: [[4, V(75, -5, 6, [8], [-12], [6, 120], [14, 96], { tw: -20 })], [9, V(73, -8, 8, [10], [-14], [0, 122], [20, 92], { tw: -32 })]],
  X: [[13, V(72, 5, -2, [27], [-24], [46, 112], [30, 100], { tw: 34 }), k => k * k]], mod: contact(false),
  fin: [[0.3, V(74, 2, 0, [18], [-20], [34, 106], [20, 106], { tw: 10 })], [0.65, V(76, -2, 9, [9], [-12], [18, 100], [-8, 92])]] },
/* both hands on the dial: the stones haul him forward off his heels */
'k:hp': { T: 16, whole: 1, pre: [[5, V(74, -5, 6, [8], [-12], [12, 106], [2, 102], { tw: -20 })], [11, V(70, -10, 9, [10], [-16], [0, 100], [-10, 100], { tw: -40 })]],
  X: [[16, V(70, 5, -3, [32], [-28], [48, 108], [34, 104], { tw: 26 }), k => k * k * k]], mod: contact(false),
  fin: [[0.14, V(68, 10, -6, [34], [-28], [46, 104], [32, 102], { tw: 30 }), eo], [0.42, V(73, -9, 10, [20], [-26], [30, 114], [-28, 112], { tw: 8 })], [0.7, V(76, -1, 8, [8], [-12], [16, 102], [-12, 88])]] },
/* the boot is lifted for him: arms out, hopping to keep his balance */
'k:lowj': { T: 14, kick: 1, whole: 1, pre: [[4, V(75, -3, 7, [8, 4], [-8], [26, 108], [-18, 104])], [9, V(76, -8, 9, [14, 34], [-8], [30, 116], [-26, 112], { pt: 8 })]],
  X: [[14, V(78, -5, 0, [54, 78], [-10], [28, 120], [-34, 116], { pt: 30 }), k => k * k]], mod: contact(true),
  fin: [[0.22, V(78, -9, 6, [36, 40], [-10], [34, 128], [-38, 122], { pt: 18 }), eo], [0.45, V(72, 6, 2, [22], [-16], [30, 102], [-24, 100])], [0.72, V(76, 0, 9, [8], [-9], [18, 104], [-12, 90])]] },
/* the ring takes the leg round high; he leans out of its way, both arms flapping */
'k:ring': { T: 18, kick: 1, whole: 1, pre: [[5, V(73, 4, 2, [2], [-14], [30, 104], [16, 100], { tw: 30 })], [12, V(75, -9, 10, [-2, 32], [-12], [14, 126], [-20, 118], { tw: 40, pt: -20 })]],
  X: [[18, V(78, -8, 6, [62, 108], [-8], [20, 126], [-38, 112], { pt: 36 }), k => k * k]], mod: contact(true),
  fin: [[0.18, V(77, -12, 9, [44, 56], [-8], [6, 134], [-42, 120], { pt: 20, tw: -20 }), eo], [0.42, V(71, 7, -2, [24], [-20], [34, 108], [-22, 110])], [0.68, V(76, -3, 11, [7], [-10], [16, 104], [-8, 108])]] },
/* crouched over his flask, the shard pops upward; he watches it go */
'k:sky': { T: 12, cr: 1, whole: 1, pre: [[4, V(52, 8, 4, [20], [-24], [16, 70], [6, 66])], [8, V(46, 12, 4, [22], [-26], [12, 54], [-2, 58], { tw: -12 })]],
  X: [[12, V(64, -3, -10, [22], [-24], [24, 160], [-20, 90], { tw: 20 }), k => k * k]], mod: contact(false),
  fin: [[0.24, V(62, -10, -12, [20], [-28], [18, 156], [-28, 96]), eo], [0.55, V(54, -4, -6, [22], [-26], [20, 110], [-22, 80])], [0.8, V(48, 4, 4, [22], [-24], [24, 84], [8, 70])]] },
/* the stones drag his arm up from the floor until he is on his toes */
'k:upper': { T: 17, cr: 1, whole: 1, pre: [[5, V(48, 14, 2, [24], [-24], [30, 48], [8, 70], { tw: -20 })], [12, V(42, 18, 0, [26], [-26], [22, 30], [0, 66], { tw: -36 })]],
  X: [[17, V(72, -3, -8, [16], [-20], [22, 168], [-30, 100], { tw: 40 }), k => k * k * k]], mod: contact(false),
  fin: [[0.14, V(78, -8, -10, [12, 5], [-16], [14, 170], [-36, 106], { tw: 46 }), eo], [0.46, V(74, -10, -2, [8], [-24], [20, 160], [-32, 108], { tw: 30 })], [0.72, V(58, 4, 6, [20], [-24], [30, 92], [-8, 76])]] },
/* juggle: up on his toes, pointing where the stair of stones climbs */
'k:rise': { T: 11, whole: 1, pre: [[4, V(66, 8, 2, [14], [-18], [22, 70], [-6, 80])], [7, V(62, 10, 0, [16], [-20], [16, 60], [-10, 80], { tw: -20 })]],
  X: [[11, V(77, -5, -9, [14], [-16], [26, 164], [-20, 96], { tw: 30 }), k => k * k]], mod: contact(false),
  fin: [[0.4, V(77, -7, -10, [12], [-20], [20, 164], [-24, 98])], [0.72, V(75, -1, 6, [8], [-12], [18, 102], [-12, 88])]] },
/* the big one: he swings the stones up like a pendulum weight and is pulled down after them */
'k:ham': { T: 22, whole: 1, pre: [[7, V(72, -6, 0, [10], [-18], [-16, 140], [-22, 130], { tw: -20 })], [15, V(74, -11, -4, [12], [-22], [-4, 170], [-16, 160], { tw: -30 })]],
  X: [[22, V(66, 5, -4, [34], [-30], [44, 90], [34, 92], { tw: 20 }), k => k * k * k]], mod: contact(false),
  fin: [[0.12, V(61, 12, -8, [35], [-30], [42, 70], [32, 74]), eo], [0.45, V(65, 9, -12, [32], [-28], [36, 66], [-8, 80])], [0.74, V(75, -5, 8, [12], [-16], [12, 118], [-12, 88])]] },
/* bowled along the floor from a squat he can barely hold */
'k:skim': { T: 15, cr: 1, kick: 1, whole: 1, pre: [[5, V(48, 6, 4, [16], [-22], [30, 76], [-22, 66])], [10, V(44, 0, 6, [6, 8], [-26], [34, 88], [-30, 70], { pt: -20 })]],
  X: [[15, V(42, -5, 4, [66, 6], [-28], [22, 86], [-40, 62], { pt: 30 }), k => k * k]], mod: contact(true),
  fin: [[0.2, V(40, -10, 8, [58, 10], [-30], [20, 100], [-44, 70], { pt: 20 }), eo], [0.5, V(46, 8, 2, [24], [-24], [34, 80], [-12, 66])]] },
'k:lowk': { T: 19, cr: 1, kick: 1, whole: 1, pre: [[6, V(50, 10, 2, [14], [-22], [-8, 70], [30, 72], { tw: -40 })], [13, V(46, 14, 0, [4, 6], [-26], [-26, 72], [34, 66], { tw: -60 })]],
  X: [[19, V(44, -5, 4, [68, 8], [-30], [40, 78], [-30, 60], { pt: 36, tw: 30 }), k => k * k]], mod: contact(true),
  fin: [[0.16, V(40, -9, 8, [56, 18], [-32], [48, 86], [-36, 66], { tw: 40 }), eo], [0.46, V(46, 10, 0, [30], [-24], [42, 66], [-10, 62])], [0.74, V(50, 2, 6, [20], [-22], [26, 80], [4, 72])]] },
'k:lowp': { T: 13, cr: 1, whole: 1, pre: [[4, V(50, 8, 2, [20], [-24], [8, 70], [4, 66], { tw: -20 })], [9, V(48, 6, 3, [20], [-24], [2, 66], [2, 64], { tw: -34 })]],
  X: [[13, V(46, 10, -2, [30], [-26], [46, 62], [-14, 70], { tw: 26 }), k => k * k]], mod: contact(false),
  fin: [[0.3, V(47, 8, 0, [26], [-26], [36, 66], [-14, 74])], [0.7, V(50, 6, 5, [20], [-22], [20, 78], [0, 70])]] },

/* ---------- orders: he commands, then gets out of the way ---------- */
/* Ward: both palms under an invisible weight, hauled up from the floor; then he tucks in behind it */
ward: { T: 20, whole: 1, pre: [[5, V(66, 7, 2, [8], [-10], [28, 72], [20, 70])], [11, V(58, 12, 0, [10], [-14], [30, 54], [20, 52])]],
  X: [[17, V(74, -3, -2, [7], [-9], [38, 118], [28, 110]), k => k * k], [20, V(77, -6, -3, [6], [-8], [36, 134], [28, 126]), eo]],
  fin: [[0.25, V(76, -4, 0, [6], [-10], [36, 122], [24, 108])], [0.55, V(70, -8, 12, [0], [-20], [30, 104], [2, 108], { tw: -6 })], [0.8, V(75, -2, 8, [4], [-16], [22, 104], [-12, 90])]] },
/* Tackle: one finger up beside him, count, then the whole arm snaps out at the target; he steps back and dusts his coat */
tackle: { T: 20, whole: 1, pre: [[6, V(76, -2, -4, [6], [-10], [20, 134], [-14, 90], { tw: -10 })], [12, V(77, -7, -6, [8], [-14], [-6, 164], [-18, 92], { tw: -24 })], [16, V(77, -8, -6, [10], [-15], [-10, 162], [-20, 92], { tw: -28 })]],
  X: [[20, V(72, 7, 0, [28], [-24], [50, 122], [-20, 90], { tw: 34 }), k => k * k * k]],
  fin: [[0.14, V(72, 8, 0, [28], [-24], [50, 124], [-21, 90], { tw: 36 }), eo], [0.4, V(74, 3, 2, [14], [-24], [44, 118], [-14, 90])], [0.56, V(73, 5, 12, [2], [-18], [20, 96], [8, 90])], [0.66, V(74, 4, 12, [2], [-18], [14, 76], [4, 92])], [0.76, V(73, 5, 12, [2], [-18], [20, 96], [8, 90])], [0.86, V(74, 4, 10, [3], [-14], [14, 80], [-4, 90])]] },
/* Walk: he winds it like a clock, two turns of the wrist, and beckons it on */
walk: { T: 16, whole: 1, pre: [[3, V(74, 6, 6, [10], [-10], [38, 108], [-12, 92])], [5.5, V(74, 6, 6, [10], [-10], [30, 118], [-12, 92])], [8, V(74, 5, 6, [10], [-10], [22, 106], [-12, 92])], [10.5, V(74, 5, 6, [10], [-10], [30, 96], [-12, 92])], [13, V(76, -7, -2, [8], [-14], [-8, 120], [-16, 94], { tw: -20 })]],
  X: [[16, V(72, 8, -2, [24], [-20], [47, 98], [-18, 92], { tw: 26 }), k => k * k], [21, V(75, -3, 0, [16], [-18], [26, 128], [-18, 94], { tw: 6 }), eo]],
  fin: [[0.25, V(72, 7, 2, [20], [-18], [46, 100], [-16, 92])], [0.55, V(74, -5, 8, [2], [-22], [24, 110], [-20, 98])], [0.8, V(75, 0, 8, [5], [-12], [20, 104], [-12, 90])]] },
/* Counter: both arms open wide as if halting a lecture hall, then small and still behind it: "wait for it" */
counter: { T: 16, whole: 1, pre: [[5, V(72, 4, 8, [6], [-8], [14, 100], [8, 100], { tw: 0 })], [11, V(70, 6, 10, [6], [-8], [8, 96], [2, 96])]],
  X: [[16, V(77, -5, -6, [10], [-14], [44, 130], [-40, 108], { tw: 24 }), k => k * k]],
  fin: [[0.2, V(77, -6, -6, [10], [-14], [42, 134], [-42, 110], { tw: 24 }), eo], [0.45, V(70, -7, 12, [-2], [-20], [22, 112], [8, 106], { tw: 0 })], [0.75, V(70, -6, 12, [-2], [-20], [21, 110], [7, 104])]] },
/* Collapse: both arms stretched up to hold the sky, a long hold, then down with all of it and he hides his chin behind a forearm */
collapse: { T: 25, whole: 1, pre: [[6, V(68, 6, 2, [8], [-12], [28, 82], [18, 80])], [13, V(77, -8, -10, [8], [-12], [22, 168], [-28, 164], { tw: 8 })], [21, V(77.5, -10, -12, [8], [-13], [16, 171], [-24, 168], { tw: 8 })]],
  X: [[25, V(62, 12, -6, [24], [-24], [44, 76], [32, 72], { tw: 10 }), k => k * k * k]],
  fin: [[0.12, V(58, 14, -8, [25], [-24], [42, 66], [30, 64]), eo], [0.34, V(62, -9, 10, [4], [-26], [32, 104], [14, 92], { tw: -8 })], [0.62, V(62, -10, 11, [2], [-28], [31, 106], [13, 92], { tw: -8 })], [0.84, V(74, 0, 6, [6], [-14], [22, 102], [-12, 88])]] },
/* Crane: an upbeat from the hip to the sky, leaning back to follow it, surprised at its size */
crane: { T: 17, whole: 1, pre: [[5, V(66, 9, 2, [14], [-18], [8, 74], [-14, 84], { tw: -20 })], [11, V(62, 11, 2, [16], [-20], [-18, 76], [-6, 92], { tw: -44 })]],
  X: [[17, V(76, -6, -10, [20], [-20], [34, 158], [-30, 88], { tw: 34 }), k => k * k], [28, V(75, -10, -8, [18], [-24], [44, 144], [-36, 90], { tw: 30 }), eo]],
  fin: [[0.2, V(72, -12, -4, [8], [-32], [42, 124], [-36, 94]), eo], [0.5, V(73, -9, 4, [4], [-28], [30, 112], [-24, 90])], [0.78, V(75, 0, 9, [5], [-14], [10, 122], [-12, 88])]] },
/* Orbit Counter: heels together, one palm out, chin tucked; he does not want to look and looks anyway */
mirror: { T: 4, whole: 1, pre: [[2, V(73, -5, 8, [4], [-12], [30, 108], [-6, 96])]],
  X: [[4, V(68, -10, 13, [-2], [-22], [42, 112], [-14, 104], { tw: 18 }), eo], [14, V(67, -11, 14, [-3], [-23], [41, 110], [-16, 102], { tw: 18 })]],
  fin: [[0.35, V(70, -8, 12, [0], [-20], [34, 110], [-14, 98])], [0.7, V(76, -1, 6, [5], [-10], [18, 122], [-12, 88])]] },
/* the mirror gives it back: his palm is knocked forward and he staggers with it */
burst: { T: 7, whole: 1, pre: [[3, V(70, -9, 9, [4], [-20], [16, 110], [0, 104])]], X: [[7, V(72, 8, -2, [30], [-22], [47, 114], [-24, 100], { tw: 28 }), k => k * k]],
  fin: [[0.3, V(75, -10, 10, [18], [-30], [36, 124], [-32, 112])], [0.65, V(75, -2, 8, [8], [-14], [18, 104], [-12, 88])]] },
/* a follow-up order: a quick tap of the finger */
follow: { T: 16, whole: 1, pre: [[6, V(76, -4, 4, [8], [-12], [10, 134], [-13, 90], { tw: -10 })], [12, V(77, -6, 2, [9], [-13], [2, 148], [-15, 90], { tw: -20 })]],
  X: [[16, V(73, 6, 0, [22], [-20], [48, 114], [-18, 90], { tw: 28 }), k => k * k]], fin: [[0.3, V(73, 6, 1, [20], [-20], [46, 112], [-18, 90])], [0.7, V(75, 0, 9, [8], [-12], [20, 104], [-12, 88])]] },
};
M['k:palm'] = M['k:hp']; // (the I strike and the U + I grab share the haul)
const L = add(M), played = L.pose;
/* outside the strike no hand or foot jumps more than 22 px in a frame */
const LAST = new WeakMap(), JN = ['h1', 'h2', 'f1', 'f2'];
L.pose = function (e, p) { const f = e.f, name = e.mv && !e.sup && !e.mv.lv1 ? nameOf(f) : null, was = LAST.get(f);
  if (was && was.fr === game.frame && was.st === f.state) return { ...was.q };
  let r = draw.call(this, e, p, name); const near = was && game.frame - was.fr <= 2, on = !!name || (near && game.frame - was.own <= 14), strike = !!name && e.t > e.S - 4 && e.t <= e.end;
  if (on && near && !strike && e.y <= 4 && !e.sup) { const at = q => lkJ(f, q, q.hu != null ? q.hu : hipFor(q)), B = at(was.q), far = q => { const A = at(q); return Math.max(...JN.map(n => Math.hypot(A[n][0] - B[n][0], A[n][1] - B[n][1]))); };
    let d = far(r); if (d > 22) { const to = r; let k = 22 / d; for (let i = 0; i < 4; i++) { r = blendW(was.q, to, k); r.hu = hipFor(r); d = far(r); if (d <= 23) break; k *= 22 / d; } mem(f).last = r; } }
  LAST.set(f, { fr: game.frame, st: f.state, q: { ...r, hu: r.hu != null ? r.hu : hipFor(r) }, own: name ? game.frame : was ? was.own : -99 }); return r; };
function draw(e, p, name) { const f = e.f;
  if (!name) return played.call(this, e, p);
  // the picture the older layers would have drawn now (the armoured contact joint is read from it)
  const up = orUpright, base = older.call(this, e, { ...p }) || p, hu = base.hu != null ? base.hu : f.y > 0 ? f.hipUp : hipFor(base), g = gesture(f), old = { ...base, ...(g || {}) };
  if (up) { old.t = clamp(old.t || 0, -5, 5); old.c = 0; old.hd = clamp(old.hd || 0, -4, 4); }
  old.hu = hu; OLD = old; orUpright = false;
  return played.call(this, e, old); }
{ const b = drawFighter; drawFighter = function (f) { const was = quiet; quiet = !!(f && f.key === KEY); try { return b.apply(this, arguments); } finally { quiet = was; } }; }

/* Elbow Drive keeps its contact; the stones yank him into it and leave him teetering */
if (typeof HAL_POSE !== 'undefined' && HAL_POSE.alElbow) { const S = HAL_POSE.alElbow[1];
  HAL_POSE.alElbow = [[-14, -35, 80, 80, 130, 14, -2, -24, -22, 8], S, [-12, 60, 150, -70, -20, 26, -4, -34, -30, 8]]; }
})();
