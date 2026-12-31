'use strict';
/* MIRAI MOVES LIKE A KICKBOXER WHO BUILDS HER OWN GEAR (owner: clever, quirky, brave, kick-boxing experience). DRAWING ONLY.
   She bounces on the balls of her feet, gloves beside the jaw, chin down, face always clear. Every kick is chambered and taken back; every punch comes home to the chin.
   While a blow is live the striking arm / leg is exactly the game's own (picture = hit area); what she does before and after, and what her free hand does, is hers.
   Her specials (machines) are played in js/looks/spec/mirai.js. */
(() => {
const { clamp, mix, ss, RAD } = LK, O = MO.make('mirai', { under: true, out: 8, stance: (q, e, m, V) => stance(q, e) }), V = O.V, Z = O.Z;
/* G(hip, lean, front foot, back foot, front glove, back glove) */
const G = (H, t, f1, f2, h1, h2, x) => V(H, t, -6, f1, f2, h1, h2, { tw: 14, ...(x || {}) });
const F = [17], B = [-22], GH = [30, 116], GB = [22, 106];
const hit = k => Math.pow(k, 2.2), out = k => 1 - Math.pow(1 - k, 3);

/* ---------- stances ---------- */
const bump = (k, a) => ss(clamp(Math.min(k / a, (1 - k) / a), 0, 1));
const stance = (q, e) => { const f = e.f, s = e.state === 'walk' || (e.state === 'stand' && Math.abs(e.vx) > 0.6) ? 'walk' : e.state; if (e.y > 2 || (e.mv && !e.sup)) return q;
  if (s === 'stand') { const fr = e.fr + (f === fighters[1] ? 13 : 0), b = Math.abs(Math.sin(fr * 0.11)), w = Math.sin(fr * 0.055); /* light on her feet: a bounce, the weight going front and back */
    let r = G(62.5 + b * 3.4, 10 + w * 3.5, F, B, [30 + w * 3, 115 + b * 2.4], [22 + w * 2, 106 + b * 1.8]);
    const c = fr % 560;
    if (c >= 200 && c < 250) r = O.blendW(r, G(65, 8, F, B, [24, 94], [26 + Math.sin(c * 0.9) * 2, 98], { tw: 6 }), bump((c - 200) / 50, 0.22)), r.hd = mix(r.hd, 16, bump((c - 200) / 50, 0.22)); /* checks the gauge on her wrist, taps it */
    else if (c >= 450 && c < 490) r = O.blendW(r, G(68, 0, F, B, [28, 112], [-20, 140]), bump((c - 450) / 40, 0.3)); /* pushes the goggles up */
    r.hu = hipFor(r); return r; }
  if (s === 'walk') { const L = 40, d = e.X * e.d, foot = (x, ph) => { const u = (((d / L + ph) % 1) + 1) % 1; return u < 0.5 ? [x + L / 4 - L * u, 0] : [x - L / 4 + L / 2 * ss(u * 2 - 1), 7 * Math.sin(Math.PI * (u * 2 - 1))]; }, b = Math.abs(Math.sin(d / L * Math.PI * 2));
    const r = G(63 + b * 2.4, e.vx >= 0 ? 12 : 6, foot(17, 0), foot(-22, 0.5), [30, 115 + b * 1.5], [22, 106 + b]); r.hu = hipFor(r); return r; } /* step and slide: the feet never cross */
  if ((s === 'guard' || s === 'blockstun') && hipFor(q) > 55) { const r = G(61, 14, [20], [-24], [32, 119], [26, 107], { tw: 20 }); r.hd = -12; r.hu = hipFor(r); return r; } /* tight shell, eyes over the gloves */
  return q; };

/* ---------- the blows ---------- */
const P = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l) => { const q = { t, c: 0, hd: -6, tw: 0, pt: 0, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l }; q.hu = hipFor(q); return q; };
const LEGS = ['l1u', 'l1l', 'l2u', 'l2l'], BODY = ['t', 'c', 'tw', 'pt', 'hy', 'hu', 'za1', 'za2', 'zl1', 'zl2', ...LEGS], A1 = ['a1u', 'a1l'], A2 = ['a2u', 'a2l'];
/* live: her body and the striking limb are the game's; a free glove goes to the jaw */
const own = (take, guard, gx, gy) => (q, e, p, K, m) => { if (!e.live) { const v = m.lv, k = v && v.mv === e.mv ? (e.t - v.t) / 5 : 1; if (k <= 0 || k >= 1) return q; const r = O.blendW(v.q, q, ss(k)); r.hu = hipFor(r); return r; } /* (leaving the blow: from the picture it ended on) */
  const r = { ...q }; for (const k of BODY.concat(take)) r[k] = p[k] != null ? p[k] : (k === 'hu' ? hipFor(p) : 0); if (guard) { const J = solve(r); O.place(r, guard, J.head[0] * Z + (gx == null ? 12 : gx), (J.head[1] + r.hu) * Z + (gy == null ? -17 : gy), 1); } m.lv = { q: { ...r }, t: e.t, mv: e.mv }; return r; };
const BOUNCE = () => [[0.6, G(68, 8, [17, 7], [-22, 7], [30, 119], [22, 110])], [0.7, G(60, 12, F, B, GH, GB)], [0.82, G(68, 8, [17, 7], [-22, 7], [30, 119], [22, 110])], [0.92, G(61, 12, F, B, GH, GB)]]; /* two quick bounces in guard */
/* the arm on the other side of a roundhouse swings down past the hip */
const swing = o => (q, e, p, K, m) => { const r = o(q, e, p, K, m); if (!e.live) return r; const c = { ...r }; O.place(c, 'h2', -38, 56, 1); if (m.lv) m.lv.q = { ...c }; return c; };
const M = {}, def = (label, K) => { M[label] = { T: 10, at: 1, ...K }; };
/* U: the jab on a spring. In from the jaw, out, back to the jaw faster than it went */
const U = P(30, 100, 80, -60, -20, 44, -8, -42, -26);
def('Clockwork Punch', { pre: [[4, G(62, 6, F, B, [20, 108], [14, 108], { tw: -14 })], [7.5, G(60, 14, [22], [-26], [24, 104], [24, 108], { tw: 24 })]], X: [[10, U, hit]], mod: own(A1, 'h2'),
  fin: [[0.18, G(56, 24, [30], [-30], [52, 98], [34, 100], { tw: 30 })], [0.42, G(66, 4, F, B, [24, 110], [20, 108]), out], [0.6, G(61, 12, F, B, GH, GB)]] });
/* U, U: the cross. The rear hip and heel turn over */
const U2 = P(4, 10, 110, 100, 80, 26, 0, -28, -14);
def('Clockwork Punch 2', { lead: '2', pre: [[4, G(61, 4, F, B, [34, 112], [-4, 104], { tw: -30 })], [7.5, G(60, 8, [20], [-24], [30, 114], [2, 100], { tw: -36 })]], X: [[10, U2, hit]], mod: own(A2, 'h1'),
  fin: [[0.2, G(59, 18, [22], [-18, 7], [26, 108], [50, 106], { tw: -36 })], [0.5, G(65, 6, F, B, [30, 114], [18, 108]), out]] });
/* U, U, U: both emitters, braced like a shooter who knows the kick */
const TW = P(12, 70, 96, 70, 96, 30, 2, -30, -16);
def('Twin Blaster', { pre: [[4, G(62, -4, F, B, [6, 92], [-2, 94])], [7.5, G(58, -8, [22], [-28], [-2, 86], [-10, 90])]], X: [[10, TW, hit]], mod: own(A1.concat(A2)),
  fin: [[0.15, G(60, -10, [20], [-32], [30, 124], [24, 118])], [0.42, G(66, -2, F, B, [36, 118], [6, 100])], [0.62, G(62, 10, F, B, GH, GB)]] });
/* I: the baton cocks back over the rear shoulder, she thumbs it on, and swings the whole body through */
const BT = P(12, 63, 83, 70, 96, 30, 2, -30, -16);
def('Laser Baton', { pre: [[3.5, G(62, 6, F, B, [10, 96], [8, 98], { tw: -10 })], [7, G(66, -8, [14], [-24], [-24, 96], [-14, 90], { tw: -34 })]], X: [[10, BT, hit]], mod: own(A1.concat(A2)),
  fin: [[0.16, G(55, 20, [24], [-28], [48, 76], [44, 80], { tw: 30 })], [0.38, G(66, -2, F, B, [34, 116], [22, 92])], /* flicks it up: still warm */ [0.56, G(66, -2, F, B, [36, 120], [18, 90])], [0.74, G(62, 10, F, B, GH, GB)]] });
/* J: the teep. Knee up first, the hips drive the heel, the knee comes back before the foot goes down */
const JH = P(-10, 40, 130, 10, 110, 101, 121, -8, -4);
def('Jet Heel', { kick: 1, pre: [[4, G(68, 2, [10, 26], B, [30, 118], [20, 106])], [7.5, G(70, -10, [20, 54], [-10], [30, 120], [16, 108])]], X: [[10, JH, hit]], mod: own(LEGS.concat(A1, A2)),
  fin: [[0.12, G(70, -10, [46, 58], [-9], [30, 118], [-34, 66])], [0.28, G(70, -4, [14, 54], [-9], [30, 116], [-8, 90])], /* snapped back to the chamber */ [0.46, G(62, 12, F, B, GH, GB)], ...BOUNCE()] });
/* K: the roundhouse. The standing foot turns, the hip comes over, the near arm cuts down the other way */
const RK = P(-28, 30, 100, -50, -20, 122, 102, -10, -4);
const RKd = { kick: 1, pre: [[3.5, G(64, 8, [20], [-12], [36, 114], [8, 106], { tw: 34, pt: -10 })], [7.5, G(70, -14, [8, 66], [-8], [32, 118], [16, 112], { tw: 30, pt: -34 })]], X: [[10, RK, hit]], mod: swing(own(LEGS, 'h1', 18, -12)),
  fin: [[0.12, G(68, -22, [52, 62], [-8], [28, 114], [-42, 56], { tw: -30, pt: 50 })], [0.28, G(69, -8, [8, 64], [-8], [30, 116], [-30, 70], { tw: 0, pt: 10 })], /* snapped back to the chamber */ [0.46, G(61, 12, F, B, GH, GB)], ...BOUNCE()] };
def('Roller Kick', RKd);
/* J, K: the same hip, thrown all the way: she spins out of it and hops back to guard */
def('Booster Finish', { ...RKd, pre: [[4, G(62, 14, [22], [-20], [36, 108], [2, 90], { tw: 40, pt: -20 })], [7.8, G(70, -18, [-18, 58], [-8], [30, 120], [-30, 112], { tw: 40, pt: -40 })]],
  fin: [[0.14, G(70, -26, [56, 74], [-6], [6, 104], [-46, 78], { tw: -50, pt: 60 })], [0.3, G(66, -10, [40, 40], [-10], [20, 108], [-36, 92], { tw: -40, pt: 40 })], [0.5, G(52, 18, [28], [-30], [38, 92], [-10, 80])], [0.66, G(72, 4, [16, 10], [-18, 12], [24, 140], [14, 104])], /* a hop: did you see that */ [0.82, G(60, 12, F, B, GH, GB)]] });
/* down U: kneels, thumbs the remote, sets the drone down like it might bite */
const DR = P(37, 28, 48, -30, 30, 85, -15, 20, -90);
def('Mini Drone', { cr: 1, pre: [[4, G(46, 16, [22], [-26], [22, 62], [18, 60])], [7.5, G(50, 8, [22], [-26], [2, 82], [30, 70])]], X: [[10, DR, hit]], mod: own(A1.concat(A2)),
  fin: [[0.2, G(40, 30, [24], [-26], [50, 40], [34, 66])], [0.45, G(46, 14, [22], [-26], [40, 74], [24, 70])], [0.66, G(44, 16, [22], [-26], [46, 60], [26, 64])]] });
/* down J: a short chopping low kick from the crouch, gloves stay up */
const AS = P(34, 40, 150, 20, 40, 80, 25, 20, -90);
def('Ankle Snap', { cr: 1, kick: 1, pre: [[4, G(46, 14, [20, 8], [-26], [38, 84], [30, 70])], [7.5, G(44, 20, [2, 16], [-28], [40, 86], [28, 72], { pt: -16 })]], X: [[10, AS, hit]], mod: own(LEGS, 'h1', 18, -12),
  fin: [[0.18, G(42, 28, [52, 6], [-24], [46, 72], [24, 64], { pt: 20 })], [0.34, G(46, 18, [6, 26], [-26], [44, 82], [30, 70])], /* the shin folds back before the foot goes down */ [0.54, G(40, 26, [24], [-24], [46, 80], [34, 68])], [0.68, G(47, 22, [24, 4], [-24, 4], [46, 86], [34, 74])], [0.8, G(40, 26, [24], [-24], [46, 80], [34, 68])]] });
/* down K: sinks, lights the boots and rides them in; rolls up into the guard */
const JS = P(21, -30, -60, -50, -80, 71, -12, 40, -22);
def('Jet Slide', { cr: 1, pre: [[4, G(42, 24, [22], [-24], [36, 66], [26, 56])], [7.5, G(34, 34, [16], [-32], [14, 74], [2, 66])]], X: [[10, JS, hit]], mod: own(LEGS.concat(A1, A2)),
  fin: [[0.24, G(36, 4, [50], [-16], [4, 44], [-14, 50])], [0.5, G(58, 16, [30], [-22], [34, 96], [20, 88])], [0.64, G(52, 18, [14, 26], [-24], [38, 92], [20, 82])], [0.78, G(46, 22, [22], [-24], [40, 80], [24, 70])], [0.9, G(53, 18, [22, 4], [-24, 4], [40, 86], [24, 76])]] });
O.add(M);

/* ---------- last word on every picture: gloves never in front of the eyes, no limb teleports, and her full stop after a machine ---------- */
const STOP = { thumb: () => G(68, -4, F, B, [46, 122], [-18, 74]), goggles: () => G(70, -8, F, B, [28, 154], [22, 104]), gauge: () => G(60, 20, F, B, [34, 96], [22, 90]), hop: () => G(74, 4, [16, 12], [-18, 14], [40, 104], [-30, 98]) };
const STOP_BY_LABEL = { 'Jet Knuckle': 'thumb', 'Gatling Nail': 'goggles', 'Rocket Kick': 'hop', 'Holo Shield': 'gauge', 'Typhoon Core': 'goggles', 'Drone Launcher': 'thumb', 'Heart Balloon': 'gauge' }, MEMO = new WeakMap(), LIMBS = ['f1', 'f2', 'h1', 'h2'];
const L = LOOK.mirai, under = L.pose;
L.pose = function (e, p) { const f = e.f; let q = under.apply(this, arguments) || p; let m = MEMO.get(f); if (!m) MEMO.set(f, m = { fr: -9 });
  const fresh = m.fr !== game.frame, gap = game.frame - m.fr, atk = e.mv && !e.sup && !e.mv.lv1;
  if (atk) { m.sp = SPEC_STOP(e.mv); m.done = game.frame; } else if (f.state !== 'stand' && f.state !== 'recover') m.sp = null;
  const k = m.sp && !atk && f.state === 'stand' && e.y <= 0 ? game.frame - m.done : 0;
  if (k > 0 && k < 20) { const s = STOP[m.sp](), w = k < 5 ? ss(k / 5) : k < 15 ? 1 : 1 - ss((k - 14) / 6); q = O.blendW({ ...q, hu: q.hu == null ? hipFor(q) : q.hu }, s, w); q.hu = hipFor(q) + (m.sp === 'hop' && k > 3 && k < 11 ? 8 * Math.sin(Math.PI * (k - 3) / 8) : 0); }
  if (e.live) { if (fresh) keep(m, q, e); return q; }
  q = { ...q, hu: q.hu == null ? (e.y > 4 ? f.hipUp : hipFor(q)) : q.hu };
  const strike = atk && e.t > e.S && e.t <= e.end; /* (between the hits of a multi-hit) */
  if (!strike && m.pos && gap >= 0 && gap <= 2 && (atk || game.frame - m.done < 30)) { const set = (names) => { const J = solve(q); for (const n of names) { const i = LIMBS.indexOf(n), a = m.pos[i], x = J[n][0] * O.Z, y = (J[n][1] + q.hu) * O.Z, d = Math.hypot(x - a[0], y - a[1]), max = (names[0][0] === 'h' && a[1] > 95 ? 17 : 22) * Math.max(1, gap); if (d > max) O.place(q, n, a[0] + (x - a[0]) * max / d, a[1] + (y - a[1]) * max / d, 1); } };
    const ride = q.hu - hipFor(q); set(['f1', 'f2']); if (e.y <= 4) { q.hu = hipFor(q) + (ride > 2 || ride < -2 ? ride : -Math.max(0, e.y) / O.Z); if (m.hu != null) q.hu = clamp(q.hu, m.hu - 20 * Math.max(1, gap), m.hu + 20 * Math.max(1, gap)); } /* (riding a machine keeps its height) */
    set(['f1', 'f2']); clear(q); set(['h1', 'h2']); }
  clear(q); if (fresh) keep(m, q, e); return q; };
const SPEC_STOP = mv => { const n = STOP_BY_LABEL[mv.label]; return n || null; };
const keep = (m, q, e) => { const J = solve(q), h = q.hu != null ? q.hu : hipFor(q); m.pos = LIMBS.map(n => [J[n][0] * O.Z, (J[n][1] + h) * O.Z]); m.hu = h; m.fr = game.frame; };
/* a glove that would cover the face goes under the jaw */
const clear = q => { for (const n of ['h1', 'h2']) { const J = solve(q), dx = (J[n][0] - J.head[0]) * O.Z, dy = (J[n][1] - J.head[1]) * O.Z; if (Math.hypot(dx, dy) >= 20) continue; O.place(q, n, J.head[0] * O.Z + dx, (J.head[1] + q.hu) * O.Z - Math.sqrt(400 - dx * dx), 1); } }; /* (always the same way round, under the chin, so it cannot flip from one side to the other) */
})();
