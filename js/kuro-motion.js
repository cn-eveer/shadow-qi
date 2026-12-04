'use strict';
/* ================= Kuro's motion: a stance and a set of key poses of his own for every move =================
   Why his moves used to look alike: every normal ran through one function (kuroPoseFn: lerp to the wind-up for 62% of the startup, lerp to
   the strike for the rest, freeze it, then a generic recovery), and the strike poses were solved to the frame data page's hit areas, so a jab,
   a thrust, a slash and a palm all ended as the same upright figure with one arm held out. Here each move gets its own stance and key poses
   (the extra joints from setup.js: a bent chest, a head that keeps its eyes on the opponent, turning shoulders and hips) and its own timing
   (anticipation, snap, hold, overshoot, recoil, each with its own curve).
   What is NOT touched: frames, damage, boxes, travel. His boxes follow his limbs (limb-boxes.js), so the pose is part of the game: while a blow
   can hit, the striking hand or foot is put (two-bone IK) on the very point the move's original pose reached, and the body that carries it is free.
   Loaded after low-poses.js, so every original strike pose is read in its final form. */

const KM = { T: {}, loco: {} };                   // T: a move's track by key; loco: his own poses for walking, guarding, hit-stun...
const KM_R = Math.PI / 180;
const KM_W = d => ((d % 360) + 540) % 360 - 180;

// a pose written readably: { t, c, hd, tw, pt, a: [front upper, front fore, back upper, back fore], l: [front thigh, shin, back thigh, shin] }
function kmDef(name, o) {
  POSES[name] = { t: o.t, a1u: o.a[0], a1l: o.a[1], a2u: o.a[2], a2l: o.a[3], l1u: o.l[0], l1l: o.l[1], l2u: o.l[2], l2l: o.l[3], c: o.c || 0, hd: o.hd || 0, tw: o.tw || 0, pt: o.pt || 0, hy: o.hy || 0, za1: (o.z || [])[0] || 0, za2: (o.z || [])[1] || 0, zl1: (o.z || [])[2] || 0, zl2: (o.z || [])[3] || 0 };
}
// the third axis added to a pose already defined: yaw of the shoulders (tw), hips (pt), head (hy), and how far each limb points at the camera (z: [front arm, back arm, front leg, back leg])
function kmDepth(name, o) { const b = POSES[name]; if (!b) throw new Error('kmDepth: ' + name); for (const k of ['tw', 'pt', 'hy']) if (o[k] !== undefined) b[k] = o[k]; if (o.z) ['za1', 'za2', 'zl1', 'zl2'].forEach((k, i) => { if (o.z[i] != null) b[k] = o.z[i]; }); return b; }
// a pose from another with a few joints changed (a: [..4] / l: [..4] replace those limbs)
function kmFrom(base, o) { const b = { ...POSES[base] }; for (const k of ['t', 'c', 'hd', 'tw', 'pt', 'hy']) if (o[k] !== undefined) b[k] = o[k]; if (o.z) ['za1', 'za2', 'zl1', 'zl2'].forEach((k, i) => { if (o.z[i] != null) b[k] = o.z[i]; }); if (o.a) ['a1u', 'a1l', 'a2u', 'a2l'].forEach((k, i) => { if (o.a[i] != null) b[k] = o.a[i]; }); if (o.l) ['l1u', 'l1l', 'l2u', 'l2l'].forEach((k, i) => { if (o.l[i] != null) b[k] = o.l[i]; }); return b; }

// ---- two-bone IK: the angles (0 = down, 90 = forward) that put a limb's tip on (tx, ty), as near as its bones reach; the elbow / knee bends the way the hint angle does
function kmIK(origin, L1, L2, tx, ty, hintU) {
  const vx = tx - origin[0], vy = ty - origin[1], D0 = Math.hypot(vx, vy) || 1e-6;
  const D = Math.min(Math.max(D0, Math.abs(L1 - L2) + 0.01), L1 + L2 - 0.01), beta = Math.atan2(vx, -vy);
  const g = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))));
  const c0 = beta + g, c1 = beta - g;
  let ua = Math.abs(KM_W(c0 / KM_R - hintU)) <= Math.abs(KM_W(c1 / KM_R - hintU)) ? c0 : c1;
  const ex = origin[0] + Math.sin(ua) * L1, ey = origin[1] - Math.cos(ua) * L1, px = origin[0] + vx / D0 * D, py = origin[1] + vy / D0 * D;
  const u = hintU + KM_W(ua / KM_R - hintU), l = Math.atan2(px - ex, -(py - ey)) / KM_R;
  return [u, u + KM_W(l - u)];
}
// the pose with one limb ('a1' 'a2' 'l1' 'l2') put on a point [x from the hip, height above the ground]; returns a new pose
function kmFit(p, limb, ref) {
  const q = { ...p }, arm = limb[0] === 'a', n = limb[1];
  for (let i = 0; i < 3; i++) { // (the hip's height depends on the pose, which depends on the limb: a few rounds settle it)
    const J = solve(q), hu = hipFor(q), fs = Math.cos((q['z' + limb] || 0) * KM_R), [u, l] = kmIK(arm ? J['s' + n] : J['p' + n], (arm ? SEG.UA : SEG.TH) * fs, (arm ? SEG.LA : SEG.SH) * fs, ref[0], ref[1] - hu, q[limb + 'u']);
    q[limb + 'u'] = u; q[limb + 'l'] = l;
  }
  return q;
}
const kmTip = (p, limb) => { const J = solve(p); return J[{ a1: 'h1', a2: 'h2', l1: 'f1', l2: 'f2' }[limb]]; };
const kmContact = (p, limb) => { const t = kmTip(p, limb); return [t[0], t[1] + hipFor(p)]; }; // [forward of the hip, above the ground]

// a pose between two, with no clamp: t may run past 1 (overshoot) or below 0 (anticipation); the forearms and shins follow the bend, as lerpPose does
function kmMix(a, b, t) {
  const o = { t: a.t + (b.t - a.t) * t };
  for (const [u, l] of LIMB) { o[u] = a[u] + (b[u] - a[u]) * t; const ba = wrap180(a[l] - a[u]), bb = wrap180(b[l] - b[u]); o[l] = o[u] + ba + wrap180(bb - ba) * t; }
  for (const k of XK) { const av = a[k] || 0, bv = b[k] || 0; if (av || bv) o[k] = av + (bv - av) * t; }
  return o;
}
const KM_EASE = {
  lin: k => k, in: k => k * k, in3: k => k * k * k, snap: k => k * k * k * k, out: k => 1 - (1 - k) * (1 - k), out3: k => 1 - Math.pow(1 - k, 3),
  io: k => k < 0.5 ? 2 * k * k : 1 - 2 * (1 - k) * (1 - k), hold: k => (k >= 1 ? 1 : 0), // (hold: stays on the earlier pose, then jumps)
  back: k => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); }, // (overshoots the target, then settles)
  spring: k => (k >= 1 ? 1 : 1 - Math.exp(-6 * k) * Math.cos(k * Math.PI * 3)), // (rings past it a couple of times)
  whip: k => Math.pow(k, 5), // (almost nothing, then everything: a snap)
};
// a track key is [phase, fraction, pose, ease]: phase 0 = the startup, 1 = the active frames, 2 = the recovery; the time is that fraction of the phase
function kmKeys(mv) {
  if (mv.kmK) return mv.kmK;
  const S = mv.startup, E = S + (mv.active || 0), R = E + (mv.recovery || 0), ph = [[0, S], [S, E - S], [E, R - E]]; let last = 0;
  mv.kmK = mv.kmTrk.keys.map(k => { last = Math.max(last, ph[k[0]][0] + ph[k[0]][1] * k[1]); return { t: last, p: k[2], e: k[3] || 'io' }; });
  mv.kmDX = (mv.kmTrk.dx || []).map(k => ({ t: ph[k[0]][0] + ph[k[0]][1] * k[1], v: k[2], e: k[3] || 'io' }));
  return mv.kmK;
}
function kmPoseOf(f, name) { if (name === 'prev') return f.prevPose; if (name === 'idle') return POSES[f.ch.idle || 'idle'] || POSES.idle; return POSES[name] || POSES[f.ch.idle || 'idle'] || POSES.idle; }
function kmEval(f, mf, mv) {
  const trk = mv.kmTrk, K = kmKeys(mv), S = mv.startup, E = S + (mv.active || 0), R = E + (mv.recovery || 0);
  if (mf > R) return null;
  let p, i = 0; while (i < K.length && K[i].t < mf) i++;
  if (i >= K.length) p = { ...kmPoseOf(f, K[K.length - 1].p) };
  else { const A = i ? kmPoseOf(f, K[i - 1].p) : f.prevPose, B = kmPoseOf(f, K[i].p), t0 = i ? K[i - 1].t : 0, k = K[i].t > t0 ? clamp((mf - t0) / (K[i].t - t0), 0, 1) : 1;
    p = kmMix(A, B, (KM_EASE[K[i].e] || KM_EASE.io)(k)); }
  if (trk.limb) { // while a blow can land, the striking limb is on the original pose's contact point (blended in over the last frames of the strike, out over the first of the follow-through)
    const ramp = mf < S - 3 ? 0 : mf < S ? (mf - (S - 3)) / 3 : mf <= E ? 1 : mf < E + 4 ? 1 - (mf - E) / 4 : 0;
    if (ramp > 0) { const o = (mv.kmOrig && mv.kmOrig.call(mv, f, clamp(mf, S, E))) || POSES[mv.pose];
      if (o) { const l = trk.limb, zk = 'z' + l; if (p[zk]) p = { ...p, [zk]: p[zk] * (1 - ramp) }; const q = kmFit(p, l, kmContact(o, trk.refLimb || l)), bendP = KM_W(p[l + 'l'] - p[l + 'u']), bendQ = KM_W(q[l + 'l'] - q[l + 'u']), u = p[l + 'u'] + KM_W(q[l + 'u'] - p[l + 'u']) * ramp;
        p = { ...p, [l + 'u']: u, [l + 'l']: u + bendP + KM_W(bendQ - bendP) * ramp }; } } }
  const dx = mv.kmDX; if (dx && dx.length) { let v = 0, j = 0; while (j < dx.length && dx[j].t < mf) j++; if (j >= dx.length) v = dx[dx.length - 1].v; else { const a = j ? dx[j - 1] : { t: 0, v: 0 }, b = dx[j], k = b.t > a.t ? clamp((mf - a.t) / (b.t - a.t), 0, 1) : 1; v = a.v + (b.v - a.v) * (KM_EASE[b.e] || KM_EASE.io)(k); } f.animDX = f.facing * v; }
  return p;
}

// ---- hooking in: every move he starts gets its track's poseFn (the original one stays behind it, for the frames the track doesn't cover and for the contact points)
const kmKeyOf = mv => mv.strKey || (mv.normal && mv.stance ? mv.stance + mv.kind + mv.str : mv.id);
{ const base = startMove; startMove = function (f, mv, str, keepBuffer) {
    if (f && f.key === 'ninja' && mv && !mv.kmTrk) { const trk = KM.T[kmKeyOf(mv)]; if (trk) { mv.kmTrk = trk; mv.kmOrig = mv.poseFn; mv.poseFn = function (ff, mf) { return kmEval(ff, mf, mv) || (mv.kmOrig ? mv.kmOrig.call(mv, ff, mf) : null); }; } }
    return base.apply(this, arguments); }; }

// the wind-up frames before the move's own count starts (f.pre) are his too: from where he stood into the track's first pose
{ const base = movePose; movePose = function (f) {
    const mv = f.move;
    if (mv && mv.kmTrk && f.pre > 0 && mv.antiPre && !mv.pre && !mv.tellPre) { const tot = mv.preTotal || (f.pre + 1), el = tot - f.pre; if (el === 0) f.prevPose = { ...f.pose };
      const K = kmKeys(mv), B = kmPoseOf(f, K[0].p), p = kmMix(f.prevPose, B, KM_EASE.out(clamp((el + 1) / tot, 0, 1))); if (f.pre === 1) f.prevPose = { ...p }; return p; }
    return base.apply(this, arguments); }; }

/* ================= the stances and key poses =================
   Angles: limbs 0 = down, 90 = forward, 180 = up; t = the torso's lean forward; c = the chest bent over the pelvis (+ hunches, - arches);
   hd = the head against the chest's line (- lifts it: eyes up on the opponent); tw / pt = shoulders / hips turned (+ front side forward).
   A move's strike pose only has to be the right SHAPE: the striking hand or foot is put on the original contact point while the blow is live. */
kmDef('km_idle',  { t: 18, c: 10, hd: -28, tw: 6, pt: -4, a: [64, 150, 28, 112], l: [50, 4, -20, -72] });   // Shadow Kamae: a low coiled crouch, the lead hand up at the chin, the kunai hand low
// U — Rat Jab (子): a scurrying dart — hunched, head up, the lead shoulder drives the fist
kmDef('km_ratW',  { t: 24, c: 16, hd: -36, tw: -14, a: [26, 146, 44, 150], l: [44, 2, -16, -68] });
kmDef('km_rat',   { t: 16, c: 8, hd: -22, tw: 26, a: [80, 92, 48, 150], l: [60, 16, -10, -50] });
kmDef('km_ratF',  { t: 18, c: 6, hd: -20, tw: 32, a: [84, 90, 50, 154], l: [62, 18, -8, -46] });
kmDef('km_ratV',  { t: 20, c: 14, hd: -30, tw: 4, a: [60, 124, 36, 140], l: [50, 6, -20, -70] });
// I — Tiger Claw Slash (寅): the arm hauled overhead and the back arched, then the whole body pitches into a diagonal rake
kmDef('km_tigW',  { t: -4, c: -14, hd: 8, tw: -26, a: [158, 186, -36, 4], l: [36, -16, -28, -62] });
kmDef('km_tig',   { t: 30, c: 6, hd: -32, tw: 30, a: [84, 96, -44, 26], l: [68, 18, -32, -40] });
kmDef('km_tigF',  { t: 38, c: 10, hd: -38, tw: 36, a: [34, 50, -58, 14], l: [70, 20, -34, -36] });
kmDef('km_tigV',  { t: 24, c: 12, hd: -28, tw: 8, a: [56, 104, 20, 100], l: [56, 10, -22, -66] });
// J — Boar Stomp Kick (亥): the knee driven up, then a heavy straight thrust, leaning back over the planted leg
kmDef('km_boarW', { t: -8, c: -6, hd: 6, pt: 16, a: [62, 96, -34, 18], l: [102, 8, -8, -16] });
kmDef('km_boar',  { t: -22, c: -10, hd: 16, pt: 26, a: [74, 66, -52, -26], l: [84, 78, 2, -6] });
kmDef('km_boarF', { t: -26, c: -10, hd: 18, pt: 28, a: [70, 60, -56, -30], l: [86, 82, 4, -4] });
// K — Horse Hoof Kick (午): the rear leg swung up in an arc, arms thrown wide like a rearing horse
kmDef('km_horW',  { t: 16, c: 8, hd: -26, tw: -8, pt: -12, a: [104, 66, -58, -34], l: [-46, -78, 6, -14] });
kmDef('km_hor',   { t: -30, c: -8, hd: 14, pt: 20, a: [150, 112, -74, -24], l: [92, 84, 6, -10] });
kmDef('km_horF',  { t: -34, c: -6, hd: 16, pt: 22, a: [158, 120, -80, -26], l: [70, 40, 6, -10] });
// ↓ + U — Snake Fang Jab (巳): the body slid low and long, the chest up and the head lifted like a striking snake
kmDef('km_snW',   { t: 52, c: -22, hd: -46, tw: -18, a: [20, 40, 14, 20], l: [86, -6, 70, -44] });
kmDef('km_sn',    { t: 74, c: 4, hd: -72, tw: 30, a: [74, 74, 20, 30], l: [88, 2, 74, -40] });
kmDef('km_snF',   { t: 76, c: 6, hd: -74, tw: 34, a: [78, 76, 22, 34], l: [90, 4, 76, -38] });
kmDef('km_snV',   { t: 46, c: 6, hd: -50, tw: 4, a: [36, 70, 24, 56], l: [86, 0, 68, -40] });
// ↓ + I — Ox Horn Uppercut (丑): head lowered like horns, then the whole body uncoils upward
kmDef('km_oxW',   { t: 46, c: 22, hd: 22, tw: -10, a: [8, 40, 20, 60], l: [84, -4, 62, -40] });
kmDef('km_ox',    { t: 6, c: -16, hd: -18, tw: 16, a: [40, 148, -34, 22], l: [26, 8, -14, -22] });
kmDef('km_oxF',   { t: 0, c: -22, hd: -14, tw: 20, a: [30, 160, -40, 20], l: [14, 2, -16, -10] });
kmDef('km_oxV',   { t: 22, c: 10, hd: -24, tw: 4, a: [58, 110, 24, 100], l: [56, 6, -18, -64] });
// ↓ + J — Dog Nip Kick (戌): scampering low, one hand on the floor, the shin snapped out
kmDef('km_dogW',  { t: 44, c: 12, hd: -48, pt: 14, a: [16, 14, 150, 160], l: [96, -26, 56, -50] });
kmDef('km_dog',   { t: 38, c: 8, hd: -44, pt: 22, a: [14, 12, -30, -4], l: [86, 82, 58, -54] });
kmDef('km_dogV',  { t: 40, c: 10, hd: -46, pt: 8, a: [18, 20, 20, 30], l: [90, -10, 58, -52] });
// ↓ + K — Snake Tail Sweep (巳): crouched, hips turned, the leg swept round low while the hands stay near the floor
kmDef('km_swpW',  { t: 40, c: 6, hd: -40, tw: -20, pt: -26, a: [34, 28, 16, 20], l: [70, -50, 68, -36] });
kmDef('km_swp',   { t: 36, c: 6, hd: -38, tw: 12, pt: 30, a: [38, 30, -40, -10], l: [76, 80, 66, -40] });
kmDef('km_swpF',  { t: 34, c: 6, hd: -36, tw: 18, pt: 36, a: [42, 32, -48, -14], l: [78, 84, 64, -40] });
kmDef('km_swpV',  { t: 38, c: 10, hd: -44, tw: 0, pt: 0, a: [40, 60, 24, 50], l: [82, -4, 64, -40] });

// ---- the tracks: [phase, fraction, pose, ease] (phase 0 startup, 1 active, 2 recovery); limb: the striking limb, put on the original contact point while the blow is live
//      dx: [phase, fraction, px, ease] — a weight shift in px, 0 while the blow is live (his boxes ride the body, so the reach stays the page's)
KM.T.sp0 = { limb: 'a1', keys: [[0, 0.6, 'km_ratW', 'out'], [0, 1, 'km_rat', 'whip'], [1, 1, 'km_ratF', 'out'], [2, 0.5, 'km_ratV', 'io'], [2, 1, 'idle', 'io']], dx: [[0, 0.6, -4, 'out'], [0, 1, 0, 'whip']] };
KM.T.sp1 = { limb: 'a1', keys: [[0, 0.42, 'km_tigW', 'out3'], [0, 0.8, 'km_tigW', 'lin'], [0, 1, 'km_tig', 'whip'], [1, 1, 'km_tigF', 'out3'], [2, 0.5, 'km_tigV', 'io'], [2, 1, 'idle', 'io']], dx: [[0, 0.5, -6, 'out'], [0, 1, 0, 'whip']] };
KM.T.sk0 = { limb: 'l1', keys: [[0, 0.6, 'km_boarW', 'out'], [0, 1, 'km_boar', 'whip'], [1, 1, 'km_boarF', 'out'], [2, 0.4, 'km_boarW', 'in'], [2, 1, 'idle', 'io']], dx: [[0, 0.6, -3, 'out'], [0, 1, 0, 'whip']] };
KM.T.sk1 = { limb: 'l1', keys: [[0, 0.55, 'km_horW', 'out'], [0, 1, 'km_hor', 'whip'], [1, 1, 'km_horF', 'out3'], [2, 0.5, 'km_horW', 'io'], [2, 1, 'idle', 'io']], dx: [[0, 0.55, -4, 'out'], [0, 1, 0, 'whip']] };
KM.T.cp0 = { limb: 'a1', keys: [[0, 0.6, 'km_snW', 'out'], [0, 1, 'km_sn', 'whip'], [1, 1, 'km_snF', 'out'], [2, 0.5, 'km_snV', 'io'], [2, 1, 'idle', 'io']] };
KM.T.cp1 = { limb: 'a1', keys: [[0, 0.5, 'km_oxW', 'out'], [0, 0.85, 'km_oxW', 'lin'], [0, 1, 'km_ox', 'whip'], [1, 1, 'km_oxF', 'out3'], [2, 0.5, 'km_oxV', 'io'], [2, 1, 'idle', 'io']] };
KM.T.ck0 = { limb: 'l1', keys: [[0, 0.6, 'km_dogW', 'out'], [0, 1, 'km_dog', 'whip'], [1, 1, 'km_dog', 'out'], [2, 0.5, 'km_dogV', 'io'], [2, 1, 'idle', 'io']] };
KM.T.ck1 = { limb: 'l1', keys: [[0, 0.55, 'km_swpW', 'out'], [0, 0.9, 'km_swpW', 'lin'], [0, 1, 'km_swp', 'whip'], [1, 1, 'km_swpF', 'out'], [2, 0.5, 'km_swpV', 'io'], [2, 1, 'idle', 'io']] };
CHARS.ninja.idle = 'km_idle'; // (his neutral stance)

// ---- in the air
// J + U — Monkey Fist (申): curled into a ball, then the whole body unrolls into a hammering overhead fist
kmDef('km_monW',  { t: 38, c: 30, hd: -10, tw: -20, a: [30, 160, 60, 150], l: [100, 130, 70, 120] });
POSES['km_mon'] = kmFrom('kap0G', { c: 14, hd: -30, tw: 32, a: [null, null, -46, -18], l: [null, null, 56, 30] });
POSES['km_monF'] = kmFrom('kap0G', { c: 16, hd: -34, tw: 38, t: 66, a: [null, null, -52, -20], l: [null, null, 60, 34] });
// J + I — Bird Talon Slash (酉): wings flung wide with the back arched, then a swooping rake
kmDef('km_birdW', { t: -14, c: -22, hd: 10, tw: -30, a: [150, 168, -50, -10], l: [20, -40, -30, -80] });
POSES['km_bird'] = kmFrom('kap1G', { c: 8, hd: -32, tw: 36, a: [null, null, -74, -30], l: [null, null, 30, -50] });
POSES['km_birdF'] = kmFrom('kap1G', { c: 10, hd: -36, tw: 42, t: 54, a: [null, null, -84, -34], l: [null, null, 24, -56] });
// J + J — Rabbit Flying Kick (卯): knees pulled to the chest, then one leg springs out as the body leans back
kmDef('km_rabW',  { t: 24, c: 26, hd: -12, tw: -6, pt: -10, a: [40, 150, 50, 150], l: [120, 140, 100, 130] });
POSES['km_rab'] = kmFrom('kak0G', { c: -12, hd: 20, tw: 10, pt: 22, a: [150, 130, -60, -30], l: [null, null, 110, 126] });
POSES['km_rabF'] = kmFrom('kak0G', { c: -14, hd: 22, tw: 12, pt: 26, a: [156, 134, -66, -34], l: [null, null, 116, 130] });
// J + K — Horse Hoof Drop (午): the heel hauled up over the head, then it falls like an axe
kmDef('km_hdW',   { t: -26, c: -16, hd: 12, pt: 14, a: [120, 90, -80, -30], l: [160, 170, -10, -40] });
POSES['km_hd'] = kmFrom('kak1G', { c: 8, hd: -14, pt: 12, a: [140, 120, -70, -30], l: [null, null, 10, -30] });
POSES['km_hdF'] = kmFrom('kak1G', { c: 10, hd: -18, pt: 14, a: [130, 110, -76, -34], l: [null, null, 6, -34] });
// ---- the string hits
// U,U — Rat Jab 2: the rear shoulder comes round hard (the hips turned the other way from the first jab)
kmDef('km_r2W',   { t: 16, c: 22, hd: -24, tw: 34, pt: 28, a: [20, 120, 50, 20], l: [40, 6, -30, -60] });
kmDef('km_r2',    { t: 20, c: 4, hd: -14, tw: -30, pt: -34, a: [90, 92, -30, -70], l: [52, 10, -44, -50] });
kmDef('km_r2F',   { t: 20, c: 2, hd: -12, tw: -36, pt: -40, a: [94, 94, -34, -74], l: [54, 12, -46, -50] });
// U,U,U — Rat Thrust: a long lunging step, the whole body one line behind the blade hand
kmDef('km_r3W',   { t: 12, c: 14, hd: -24, tw: -34, pt: -12, a: [34, 150, 20, 60], l: [20, -4, 4, -90] });
kmDef('km_r3',    { t: 38, c: -4, hd: -40, tw: 38, pt: 20, a: [86, 84, -50, -20], l: [84, 6, 4, -6] });
kmDef('km_r3F',   { t: 44, c: -4, hd: -44, tw: 42, pt: 24, a: [92, 88, -56, -22], l: [88, 8, 6, -4] });
// string finisher — Rising Tusk: crouch and drive up with the whole body, an uppercut with the head thrown back
kmDef('km_tuW',   { t: 40, c: 26, hd: 18, tw: -22, a: [20, 70, 36, 50], l: [60, -4, 10, -60] });
kmDef('km_tu',    { t: 6, c: -16, hd: -24, tw: 24, a: [44, 146, -50, -10], l: [14, 4, 96, 60] });
kmDef('km_tuF',   { t: 4, c: -20, hd: -20, tw: 28, a: [34, 156, -56, -10], l: [8, 2, 104, 64] });
// string low — Snake Coil Sweep
kmDef('km_coW',   { t: 30, c: 14, hd: -40, tw: -52, pt: -56, a: [20, 20, 60, 70], l: [40, -10, 6, -80] });
kmDef('km_co',    { t: 50, c: 4, hd: -44, tw: 56, pt: 58, a: [30, 26, -80, -76], l: [78, 82, 66, -40] });
kmDef('km_coF',   { t: 52, c: 4, hd: -46, tw: 62, pt: 64, a: [32, 28, -84, -80], l: [80, 86, 64, -40] });
// string — Horse Pass: the cut lands as he runs through, shoulders square to the far side
kmDef('km_psW',   { t: 28, c: 10, hd: -30, tw: -40, pt: -30, a: [10, 20, 60, 70], l: [62, -6, -26, -70] });
kmDef('km_ps',    { t: 16, c: -14, hd: -22, tw: 44, pt: 30, a: [76, 80, 160, 150], l: [44, 10, -72, -60] });
kmDef('km_psF',   { t: 18, c: -14, hd: -26, tw: 50, pt: 34, a: [64, 70, 166, 156], l: [46, 12, -76, -58] });
// string — Goat Somersault Heel: head over heels, the heel comes down last
kmDef('km_gtW',   { t: -40, c: -26, hd: 20, pt: 20, a: [140, 150, 100, 120], l: [60, -30, -40, -70] });
kmDef('km_gt',    { t: -8, c: -8, hd: 4, pt: 22, a: [120, 100, -40, -30], l: [150, 120, -20, -40] });
kmDef('km_gtF',   { t: 6, c: 4, hd: -6, pt: 20, a: [100, 90, -40, -30], l: [120, 100, -10, -36] });

KM.T.jp0 = { limb: 'a1', keys: [[0, 0.6, 'km_monW', 'out'], [0, 1, 'km_mon', 'whip'], [1, 1, 'km_monF', 'out'], [2, 0.5, 'km_monF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.jp1 = { limb: 'a1', keys: [[0, 0.6, 'km_birdW', 'out3'], [0, 1, 'km_bird', 'whip'], [1, 1, 'km_birdF', 'out'], [2, 0.5, 'km_birdF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.jk0 = { limb: 'l1', keys: [[0, 0.6, 'km_rabW', 'out'], [0, 1, 'km_rab', 'whip'], [1, 1, 'km_rabF', 'out'], [2, 0.5, 'km_rabW', 'io'], [2, 1, 'idle', 'io']] };
KM.T.jk1 = { limb: 'l1', keys: [[0, 0.65, 'km_hdW', 'out'], [0, 0.9, 'km_hdW', 'lin'], [0, 1, 'km_hd', 'whip'], [1, 1, 'km_hdF', 'out'], [2, 0.5, 'km_hdF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.n2 = { limb: 'a1', keys: [[0, 0.6, 'km_r2W', 'out'], [0, 1, 'km_r2', 'whip'], [1, 1, 'km_r2F', 'out'], [2, 0.5, 'km_r2W', 'io'], [2, 1, 'idle', 'io']] };
KM.T.n3 = { limb: 'a1', keys: [[0, 0.6, 'km_r3W', 'out'], [0, 1, 'km_r3', 'whip'], [1, 1, 'km_r3F', 'out'], [2, 0.5, 'km_r3', 'io'], [2, 1, 'idle', 'io']] };
KM.T.nL = { limb: 'a1', keys: [[0, 0.5, 'km_tuW', 'out'], [0, 0.85, 'km_tuW', 'lin'], [0, 1, 'km_tu', 'whip'], [1, 1, 'km_tuF', 'out3'], [2, 0.5, 'km_tuF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.nD = { limb: 'l1', keys: [[0, 0.6, 'km_coW', 'out'], [0, 1, 'km_co', 'whip'], [1, 1, 'km_coF', 'out'], [2, 0.5, 'km_coF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.kPass = { limb: 'a1', keys: [[0, 0.6, 'km_psW', 'out'], [0, 1, 'km_ps', 'whip'], [1, 1, 'km_psF', 'out'], [2, 0.5, 'km_psF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.kFlip = { limb: 'l1', keys: [[0, 0.6, 'km_gtW', 'out'], [0, 1, 'km_gt', 'whip'], [1, 1, 'km_gtF', 'out'], [2, 0.5, 'km_gtF', 'io'], [2, 1, 'idle', 'io']] };

/* ================= moving about: his stance, his walk, his guard, how he takes a hit =================
   Not just the arms and legs: the chest, head and hips lead and follow, so a still frame of each state already reads as him. */
POSES.km_crouch = kmFrom('crouch', { t: 34, c: 8, hd: -30, tw: 8, pt: -6, a: [64, 150, 30, 120] });
POSES.km_cguard = kmFrom('cguard', { t: 20, c: 10, hd: -24, tw: 14, pt: -6, a: [74, 172, 56, 160] });
POSES.km_guard  = kmFrom('guard',  { t: 12, c: 16, hd: -22, tw: 12, pt: -8, a: [76, 172, 54, 162], l: [30, -2, -26, -34] });
POSES.km_hit    = kmFrom('hit',    { c: -22, hd: 26, tw: -22, pt: 12, a: [-40, 10, -60, -10] });
POSES.km_chit   = kmFrom('chit',   { t: 4, c: 14, hd: 12, tw: -16, pt: 10 });
POSES.km_jump   = kmFrom('jump',   { c: 18, hd: -14, tw: 8, pt: -8, a: [52, 150, 24, 130], l: [112, 22, 70, -30] });
POSES.km_land   = kmFrom('land',   { c: 24, hd: -22, tw: 6, a: [46, 140, 30, 120] });
POSES.km_dash   = kmFrom('dash',   { c: 12, hd: -34, tw: -24, pt: 14, a: [-58, -30, -80, -60] });
{ const base = targetPose; targetPose = function (f) {
    const r = base.apply(this, arguments);
    if (!f || f.key !== 'ninja' || f.grabLock > 0) return r;
    switch (f.state) {
      case 'crouch': return f.backHeld ? POSES.km_cguard : Math.abs(f.vx) < 0.3 ? POSES.km_crouch : r;
      case 'guard': return POSES.km_guard;
      case 'blockstun': return f.cguard ? POSES.km_cguard : POSES.km_guard;
      case 'jump': return POSES.km_jump;
      case 'land': return POSES.km_land;
      case 'hitstun': return f.crouchHit ? POSES.km_chit : POSES.km_hit;
      case 'dash': return POSES.km_dash;
      case 'bdash': return f.st < 7 ? POSES.km_guard : lerpPose(POSES.km_guard, POSES.km_idle, (f.st - 7) / 5);
    }
    return r; }; }
// the walk: a low stalking prowl — the hips and shoulders turn against each other with every step, the head stays level and the lead hand stays at his chin
{ const base = walkPose; walkPose = function (f) {
    if (!f || f.key !== 'ninja') return base.apply(this, arguments);
    const p = { ...POSES.km_idle }, s = Math.sin(f.walkPh), c = Math.cos(f.walkPh);
    p.l1u = 22 + s * 28; p.l2u = -16 - s * 28; p.l1l = p.l1u - 24 - Math.max(0, c) * 26; p.l2l = p.l2u - 30 - Math.max(0, -c) * 26;
    p.pt = -4 - s * 16; p.tw = 6 + s * 14; p.c = 12 + Math.abs(c) * 4; p.t = 22 + Math.abs(s) * 3; p.hd = -30;
    p.a2u = 28 - s * 16; p.a2l = 112 - s * 10; p.a1u = 64 + s * 4;
    return p; }; }
// standing still: the breath goes through the chest and shoulders, the weight drifts between his feet, and now and then the kunai hand flicks
{ const base = idlePose; idlePose = function (phase, key, ch) {
    if (key !== 'ninja') return base.apply(this, arguments);
    const p = { ...POSES.km_idle }, t = globalT * 0.09 + phase, s = Math.sin(t), w = Math.sin(t * 0.37 + 1.3), g = (globalT + phase * 40) % 260;
    p.c += s * 3.2; p.hd -= s * 2.2; p.t += s * 1.4; p.tw += w * 3; p.pt -= w * 2.5; p.a1l += s * 5; p.a2l += Math.sin(t * 0.8) * 5; p.l1u += w * 2.5; p.l2u -= w * 2; p.l1l -= s * 2; p.l2l -= s * 2;
    if (g < 22) { const k = Math.sin(Math.PI * g / 22); p.a2u += k * 22; p.a2l += k * 44; p.hd += k * 6; } // (the kunai spun in his fingers)
    return p; }; }

/* ================= techniques: the zodiac animals again, each with its own body =================
   Same rules as the normals (frames, boxes, travel and effects stay as they are; the striking limb sits on the original contact point). */
// → → + I ... Snake Rising Fang (巳): flat and low on the approach like a snake over the floor, the weight drawn back, then the whole body uncoils at the opponent's feet
kmDef('km_fangRun', { t: 66, c: 12, hd: -66, tw: 10, pt: 6, a: [-30, -20, -46, -30], l: [60, 4, -50, -70] });
kmDef('km_fangW',   { t: 58, c: 30, hd: -52, tw: -34, pt: -20, a: [-20, 20, 40, 30], l: [86, -4, -34, -66] });
kmDef('km_fang',    { t: 72, c: 0, hd: -40, tw: 40, pt: 24, a: [42, 30, -60, -40], l: [105, 20, -54, -60] });
kmDef('km_fangF',   { t: 70, c: -2, hd: -42, tw: 44, pt: 28, a: [44, 32, -64, -42], l: [106, 22, -56, -58] });
kmDef('km_fangV',   { t: 50, c: 10, hd: -50, tw: 8, pt: 0, a: [50, 90, 20, 70], l: [76, -6, -24, -66] });
// → → + U (held) ... Dog Kunai Slash (戌): the iai draw — a deep wide stance, the blade hand on the hip, and one cut from the hips with the whole body turning into it
kmDef('km_iaiRun',  { t: 24, c: 14, hd: -26, tw: -34, pt: -22, a: [-14, 44, 70, 120], l: [56, -6, -34, -66] });
kmDef('km_iaiW',    { t: 20, c: 12, hd: -22, tw: -46, pt: -36, a: [-30, 30, 74, 124], l: [62, -8, -40, -62] });
POSES['km_iai'] = kmFrom('pk_slash_r17_0', { c: -8, hd: -30, tw: 54, pt: 38, a: [null, null, -60, -20], l: [null, null, -44, -44] });
POSES['km_iaiF'] = kmFrom('pk_slash_r17_0', { t: 36, c: 18, hd: -24, tw: 60, pt: 44, a: [null, null, -76, -30], l: [null, null, -46, -44] });
kmDef('km_iaiV',    { t: 30, c: 14, hd: -26, tw: 20, pt: 14, a: [50, 90, 30, 100], l: [50, 2, -26, -60] });
// → → + K ... Ox Stampede Kick (丑): head down and shoulders square like horns on the charge, then one heavy stomping kick with the arms thrown back
kmDef('km_oxRun',   { t: 56, c: 30, hd: 30, tw: 0, pt: 0, a: [100, 70, 90, 60], l: [70, 8, -46, -60] });
kmDef('km_stW',     { t: 40, c: 34, hd: 28, tw: -14, pt: -10, a: [120, 90, 100, 80], l: [60, -4, -30, -50] });
kmDef('km_st',      { t: -6, c: -12, hd: 8, tw: 6, pt: 22, a: [120, 80, -110, -60], l: [80, 12, -2, -10] });
kmDef('km_stF',     { t: -10, c: -14, hd: 10, tw: 8, pt: 26, a: [126, 84, -116, -64], l: [84, 14, -2, -8] });
kmDef('km_stV',     { t: 24, c: 16, hd: 8, tw: 0, pt: 0, a: [90, 90, 60, 90], l: [50, 6, -20, -66] });
// ← → + K ... Dragon Drop Kick (龍): a coil rising skyward with both arms high, then the body arches and the leg lances down along the line of the spine
kmDef('km_drW',     { t: -14, c: -30, hd: 20, tw: -10, pt: 8, a: [170, 168, 150, 160], l: [30, 4, 10, -20] });
kmDef('km_dr',      { t: -34, c: -20, hd: 30, tw: 16, pt: 22, a: [150, 130, -100, -80], l: [100, 98, 40, 30] });
kmDef('km_drF',     { t: -38, c: -22, hd: 32, tw: 18, pt: 24, a: [154, 134, -106, -84], l: [102, 100, 40, 30] });
// ← ← + I ... Tiger Thunder Ball (虎): crouched wide with both fists drawn to the hip, then a lunge and a double palm thrown out with a roar
kmDef('km_tbW',     { t: 34, c: 26, hd: -26, tw: -18, pt: -14, a: [-10, 80, -20, 70], l: [70, -20, -34, -80] });
kmDef('km_tb',      { t: 22, c: -14, hd: -40, tw: 30, pt: 16, a: [100, 100, 94, 96], l: [64, 14, -30, -50] });
kmDef('km_tbF',     { t: 24, c: -16, hd: -44, tw: 34, pt: 18, a: [104, 104, 98, 100], l: [66, 16, -32, -48] });
// ← → + K ... Mouse Slide (鼠): down on the hip like a mouse under a door, head up and alert, one hand on the floor, the leg sliding out
kmDef('km_msW',     { t: 40, c: 20, hd: -40, tw: -10, pt: -10, a: [30, 60, 30, 60], l: [100, -30, 50, -70] });
kmDef('km_ms',    { t: -38, c: -6, hd: -26, tw: 22, pt: 30, a: [70, 100, -50, -30], l: [85, 80, 30, -70] });
kmDef('km_msF',   { t: -40, c: -6, hd: -28, tw: 24, pt: 32, a: [70, 100, -54, -34], l: [85, 82, 30, -70] });
// ← → + K (hold) ... Rabbit Back-flip Kick (卯): a deep spring-load, then thrown backwards with the legs scissoring up
kmDef('km_rbW',     { t: 30, c: 24, hd: -20, tw: 0, pt: 0, a: [20, 60, 20, 60], l: [90, -40, 70, -70] });
kmDef('km_rb',    { t: -12, c: -10, hd: 12, tw: 14, pt: 20, a: [100, 60, -90, -60], l: [138, 130, -20, -40] });
kmDef('km_rbF',   { t: -12, c: -12, hd: 14, tw: 16, pt: 22, a: [104, 64, -94, -64], l: [138, 134, -24, -40] });
// ← → + U ... Boar Tusk Tempest (亥): head down and the whole body thrown into one flat tusk-like sweep of the blade
kmDef('km_btW',     { t: 34, c: 26, hd: 26, tw: -44, pt: -26, a: [-24, 40, 80, 100], l: [66, -2, -30, -66] });
POSES['km_bt'] = kmFrom('slash', { c: 22, hd: 22, tw: 50, pt: 30, a: [null, null, -60, -40], l: [null, null, -30, -40] });
POSES['km_btF'] = kmFrom('slash', { t: 34, c: 24, hd: 24, tw: 56, pt: 34, a: [null, null, -66, -44], l: [null, null, -30, -38] });
// (in air) → → + I ... Monkey Stoop Slash (申): hanging high like a monkey from a branch, then it swings over and down in a stooped slash, the free arm thrown up for balance
kmDef('km_mkW',     { t: 10, c: 30, hd: -14, tw: -20, a: [170, 160, 150, 150], l: [96, 130, 110, 140] });
kmDef('km_mk',      { t: 56, c: 12, hd: -50, tw: 34, pt: 16, a: [60, 56, 150, 120], l: [50, 90, 30, 100] });
kmDef('km_mkF',     { t: 60, c: 14, hd: -54, tw: 38, pt: 18, a: [56, 52, 156, 124], l: [48, 90, 28, 100] });
// (in air) ← ← + K ... Bird Wheel Kick (酉): folded in the tuck, then opened into a spread-winged wheel, the heel flying out last
kmDef('km_bwW',     { t: 30, c: 34, hd: -10, tw: 0, a: [30, 150, 40, 150], l: [120, 150, 110, 140] });
kmDef('km_bw',    { t: 22, c: -10, hd: -14, tw: 10, pt: 14, a: [120, 118, -116, -112], l: [147, 26, -20, -10] });
kmDef('km_bwF',   { t: 22, c: -12, hd: -14, tw: 12, pt: 16, a: [126, 122, -122, -118], l: [147, 26, -22, -12] });
// ← ← + U (parry) ... Sheep Wool Counter (未): soft and rounded to take the blow, then rooted and wide, both palms pushed out together
kmDef('km_swW',     { t: -4, c: 22, hd: -12, tw: -8, a: [60, 170, 70, 170], l: [30, -6, -26, -40] });
kmDef('km_sw',    { t: 30, c: -4, hd: -22, tw: 8, pt: 10, a: [90, 88, 92, 90], l: [64, 8, -58, -34] });
kmDef('km_swF',   { t: 32, c: -6, hd: -24, tw: 10, pt: 12, a: [92, 90, 94, 92], l: [66, 10, -60, -34] });
// desperation: a low charge with the shoulder leading, then the whole body thrown into the one who is hit
kmDef('km_tkW',     { t: 52, c: 30, hd: 24, tw: -22, pt: -16, a: [110, 100, 80, 80], l: [90, -16, -40, -60] });
POSES['km_tk'] = kmFrom('pk_upper_r16_0', { c: 22, hd: 18, tw: 24, pt: 16, a: [null, null, 54, 70], l: [null, null, -34, -40] });
POSES['km_tkF'] = kmFrom('pk_upper_r16_0', { t: 12, c: 24, hd: 20, tw: 26, pt: 18, a: [null, null, 52, 68], l: [null, null, -36, -40] });

KM.T.shadowCharge = { limb: 'a1', keys: [[0, 0.08, 'km_fangRun', 'out'], [0, 0.68, 'km_fangRun', 'lin'], [0, 0.88, 'km_fangW', 'out'], [0, 1, 'km_fang', 'whip'], [1, 1, 'km_fangF', 'out'], [2, 0.5, 'km_fangV', 'io'], [2, 1, 'idle', 'io']] };
KM.T.swordSlash = { limb: 'a1', keys: [[0, 0.15, 'km_iaiRun', 'out'], [0, 0.7, 'km_iaiW', 'io'], [0, 0.9, 'km_iaiW', 'lin'], [0, 1, 'km_iai', 'whip'], [1, 1, 'km_iaiF', 'out'], [2, 0.5, 'km_iaiF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.cloneStrike = { limb: 'l1', keys: [[0, 0.1, 'km_oxRun', 'out'], [0, 0.7, 'km_oxRun', 'lin'], [0, 0.88, 'km_stW', 'out'], [0, 1, 'km_st', 'whip'], [1, 1, 'km_stF', 'out'], [2, 0.5, 'km_stV', 'io'], [2, 1, 'idle', 'io']] };
KM.T.teleKick = { limb: 'l1', keys: [[0, 0.2, 'km_drW', 'out'], [0, 0.8, 'km_drW', 'lin'], [0, 1, 'km_dr', 'whip'], [1, 1, 'km_drF', 'out'], [2, 0.5, 'km_drF', 'io'], [2, 1, 'idle', 'io']] };
kmDef('km_tbG', { t: 40, c: 32, hd: -22, tw: -64, pt: -48, hy: -36, a: [-16, 90, -26, 80], l: [76, -24, -38, -84] }); // (deeper into the crouch while the qi gathers)
KM.T.fireballs = { keys: [[0, 0.2, 'km_tbW', 'out'], [0, 0.5, 'km_tbG', 'io'], [0, 0.78, 'km_tbW', 'io'], [0, 0.88, 'km_tbW', 'lin'], [0, 1, 'km_tb', 'whip'], [1, 1, 'km_tbF', 'out'], [2, 1, 'idle', 'io']] };
KM.T.vanishSlide = { limb: 'l1', keys: [[0, 0.5, 'km_msW', 'out'], [0, 1, 'km_ms', 'whip'], [1, 1, 'km_msF', 'out'], [2, 0.5, 'km_msF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.vanishDrop = { limb: 'l1', keys: [[0, 0.3, 'km_rbW', 'out'], [0, 0.8, 'km_rbW', 'lin'], [0, 1, 'km_rb', 'whip'], [1, 1, 'km_rbF', 'out'], [2, 0.5, 'km_rbF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.moonTempest = { limb: 'a1', keys: [[0, 0.5, 'km_btW', 'out'], [0, 1, 'km_bt', 'whip'], [1, 1, 'km_btF', 'out'], [2, 0.5, 'km_btF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.kFallMoon = { limb: 'a1', keys: [[0, 0.5, 'km_mkW', 'out'], [0, 1, 'km_mk', 'whip'], [1, 1, 'km_mkF', 'out'], [2, 0.5, 'km_mkF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.kMoonWheel = { limb: 'l1', keys: [[0, 0.5, 'km_bwW', 'out'], [0, 1, 'km_bw', 'whip'], [1, 1, 'km_bwF', 'out'], [2, 0.5, 'km_bwF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.kuroCounter = { limb: 'a1', keys: [[0, 0.5, 'km_swW', 'out'], [0, 1, 'km_sw', 'whip'], [1, 1, 'km_swF', 'out'], [2, 0.5, 'km_swF', 'io'], [2, 1, 'idle', 'io']] };
KM.T.kTackle = { limb: 'a1', keys: [[0, 0.1, 'km_tkW', 'out'], [0, 0.7, 'km_tkW', 'lin'], [0, 1, 'km_tk', 'whip'], [1, 1, 'km_tkF', 'out'], [2, 0.5, 'km_tkF', 'io'], [2, 1, 'idle', 'io']] };

/* ================= the third axis =================
   He is a body in space, not a flat cut-out: side-on to his opponent the camera sees him from the side, and every move turns him through that view —
   the chest and hips swing toward the camera (−) or show their back to it (+), the head follows or looks over the shoulder, and arms and legs that
   reach toward or away from the camera shorten and come in front of or go behind the body. tw = shoulders, pt = hips, hy = head, z = [front arm, back arm, front leg, back leg].
   Every move has its own turn: a jab opens to the camera and drives home shoulder-first; a claw whips the whole body round from front to back; a stomp
   lifts the knee at the camera and sends the hips away... Only the shape on the screen changes: the striking limb is still square to the screen (z = 0) while the blow can land. */
const KMD = {
  // standing normals
  km_ratW: { tw: -46, pt: -26, hy: -48, z: [0, 42, 0, 0] },   km_rat: { tw: 22, pt: 12, hy: 0 },            km_ratF: { tw: 30, pt: 14, hy: 0 },           km_ratV: { tw: -14, pt: -8, hy: -24 },
  km_tigW: { tw: -74, pt: -34, hy: -34, z: [34, -20, 0, 0] }, km_tig: { tw: 60, pt: 34, hy: 0, z: [0, -52, 0, 0] }, km_tigF: { tw: 74, pt: 42, hy: 14, z: [0, -60, 0, 0] }, km_tigV: { tw: 26, pt: 14, hy: 0 },
  km_boarW: { tw: -30, pt: -54, hy: -14, z: [0, 24, 56, 0] }, km_boar: { tw: 26, pt: 46, hy: 0, z: [0, -22, 0, 0] }, km_boarF: { tw: 30, pt: 52, hy: 0, z: [0, -24, 0, 0] },
  km_horW: { tw: 62, pt: 52, hy: 0, z: [30, -34, 0, -56] },   km_hor: { tw: 44, pt: 66, hy: 0, z: [38, -38, 0, 0] },   km_horF: { tw: 48, pt: 70, hy: 10, z: [40, -40, 0, 0] },
  // crouching normals
  km_snW: { tw: -42, pt: -30, hy: -34, z: [0, 30, 0, 0] },    km_sn: { tw: 32, pt: 20, hy: 0, z: [0, -34, 0, 0] },  km_snF: { tw: 36, pt: 22, hy: 0, z: [0, -36, 0, 0] },   km_snV: { tw: -10, pt: -6, hy: -20 },
  km_oxW: { tw: -58, pt: -20, hy: -50, z: [0, 26, 0, 0] },    km_ox: { tw: 24, pt: 8, hy: -10, z: [0, -30, 0, 0] },  km_oxF: { tw: 36, pt: 12, hy: -20, z: [0, -36, 0, 0] }, km_oxV: { tw: 8, pt: 0, hy: -22 },
  km_dogW: { tw: -24, pt: -52, hy: -44, z: [0, 0, 0, 30] },   km_dog: { tw: 20, pt: 42, hy: 0, z: [0, 52, 0, 0] },    km_dogV: { tw: -6, pt: 14, hy: -30, z: [0, 30, 0, 0] },
  km_swpW: { tw: -48, pt: -54, hy: -30, z: [0, 36, 0, 0] },   km_swp: { tw: 14, pt: 62, hy: 0, z: [0, 44, 0, 0] },   km_swpF: { tw: 20, pt: 70, hy: 8, z: [0, 46, 0, 0] },   km_swpV: { tw: -22, pt: 18, hy: -20 },
  // air normals
  km_monW: { tw: -54, pt: -20, hy: -34, z: [36, 36, 30, 30] }, km_mon: { tw: 30, pt: 10, hy: 0 },                 km_monF: { tw: 38, pt: 12, hy: 0 },
  km_birdW: { tw: -84, pt: -40, hy: -40 },                     km_bird: { tw: 42, pt: 20, hy: 0, z: [0, -60, 0, 0] }, km_birdF: { tw: 50, pt: 24, hy: 6, z: [0, -64, 0, 0] },
  km_rabW: { tw: -34, pt: -24, hy: -20, z: [0, 0, 24, 34] },   km_rab: { tw: 22, pt: 28, hy: 0, z: [0, -30, 0, 36] }, km_rabF: { tw: 26, pt: 30, hy: 0, z: [0, -32, 0, 40] },
  km_hdW: { tw: -22, pt: -34, hy: -14, z: [24, 0, 30, 0] },    km_hd: { tw: 12, pt: 26, hy: 0, z: [0, -34, 0, 0] },   km_hdF: { tw: 16, pt: 30, hy: 0, z: [0, -36, 0, 0] },
  // strings
  km_r2W: { tw: 44, pt: 32, hy: 14, z: [0, -30, 0, 0] },       km_r2: { tw: -34, pt: -36, hy: 0, z: [0, 22, 0, 0] },  km_r2F: { tw: -40, pt: -40, hy: 0, z: [0, 24, 0, 0] },
  km_r3W: { tw: -38, pt: -14, hy: -16, z: [0, 24, 0, -20] },   km_r3: { tw: 40, pt: 22, hy: 0, z: [0, -44, 0, 0] },   km_r3F: { tw: 46, pt: 26, hy: 0, z: [0, -48, 0, 0] },
  km_tuW: { tw: -26, pt: -10, hy: -18, z: [0, 18, 0, 0] },     km_tu: { tw: 26, pt: 8, hy: -6, z: [0, -46, 0, 36] },  km_tuF: { tw: 30, pt: 10, hy: -6, z: [0, -50, 0, 40] },
  km_coW: { tw: -54, pt: -58, hy: -64, z: [0, 40, 0, 0] },     km_co: { tw: 58, pt: 60, hy: 0, z: [0, -58, 0, 0] },   km_coF: { tw: 64, pt: 66, hy: 0, z: [0, -60, 0, 0] },
  km_psW: { tw: -42, pt: -32, hy: -20, z: [0, 20, 0, 0] },     km_ps: { tw: 52, pt: 34, hy: 40, z: [0, -42, 0, 0] },  km_psF: { tw: 64, pt: 40, hy: 74, z: [0, -46, 0, 0] },
  km_gtW: { tw: -18, pt: 24, hy: -24, z: [30, 30, 0, 0] },     km_gt: { tw: 10, pt: 24, hy: 0, z: [0, -30, 0, 0] },   km_gtF: { tw: 14, pt: 22, hy: 0, z: [0, -30, 0, 0] },
  // techniques
  km_fangRun: { tw: 8, pt: 4, hy: -26, z: [0, -30, 0, -20] },  km_fangW: { tw: -38, pt: -22, hy: -34, z: [0, 30, 0, 0] }, km_fang: { tw: 42, pt: 26, hy: 0, z: [0, -40, 0, 0] }, km_fangF: { tw: 46, pt: 30, hy: 0, z: [0, -44, 0, 0] }, km_fangV: { tw: -6, pt: -4, hy: -18 },
  km_iaiRun: { tw: -40, pt: -24, hy: 0 },                      km_iaiW: { tw: -62, pt: -42, hy: 0, z: [-26, 30, 0, 0] }, km_iai: { tw: 56, pt: 40, hy: 0, z: [0, -42, 0, 0] }, km_iaiF: { tw: 62, pt: 46, hy: 36, z: [0, -46, 0, 0] }, km_iaiV: { tw: 22, pt: 16, hy: 10 },
  km_oxRun: { tw: 0, pt: 0, hy: -50, z: [26, 26, 0, 0] },      km_stW: { tw: -40, pt: -20, hy: -44, z: [30, 26, 0, 0] }, km_st: { tw: 12, pt: 28, hy: 0, z: [0, -40, 0, 0] }, km_stF: { tw: 14, pt: 32, hy: 0, z: [0, -44, 0, 0] }, km_stV: { tw: -8, pt: 0, hy: -16 },
  km_drW: { tw: -32, pt: 10, hy: -44, z: [30, 30, 0, 0] },     km_dr: { tw: 20, pt: 24, hy: 0, z: [0, -30, 0, 0] },   km_drF: { tw: 24, pt: 26, hy: 0, z: [0, -32, 0, 0] },
  km_tbW: { tw: -52, pt: -42, hy: -30, z: [0, 0, 0, 0] },      km_tb: { tw: 32, pt: 18, hy: 0 },                      km_tbF: { tw: 38, pt: 20, hy: 0 },
  km_msW: { tw: -40, pt: -18, hy: -34, z: [0, 24, 0, 0] },     km_ms: { tw: 24, pt: 32, hy: -8, z: [0, 46, 0, 0] },   km_msF: { tw: 26, pt: 34, hy: -8, z: [0, 48, 0, 0] },
  km_rbW: { tw: -14, pt: -10, hy: -12 },                       km_rb: { tw: 16, pt: 24, hy: 0, z: [0, -30, 0, 34] },  km_rbF: { tw: 18, pt: 26, hy: 0, z: [0, -32, 0, 36] },
  km_btW: { tw: -46, pt: -28, hy: -30, z: [0, 24, 0, 0] },     km_bt: { tw: 52, pt: 32, hy: 0, z: [0, -46, 0, 0] },   km_btF: { tw: 58, pt: 36, hy: 8, z: [0, -50, 0, 0] },
  km_mkW: { tw: -22, pt: -10, hy: -34, z: [30, 30, 0, 0] },    km_mk: { tw: 36, pt: 18, hy: 0, z: [0, 52, 0, 0] },    km_mkF: { tw: 40, pt: 20, hy: 0, z: [0, 56, 0, 0] },
  km_bwW: { tw: 0, pt: 0, hy: -20, z: [24, 24, 24, 24] },      km_bw: { tw: -78, pt: -36, hy: -26, z: [0, 0, 0, 0] }, km_bwF: { tw: -84, pt: -40, hy: -30, z: [0, 0, 0, 0] },
  km_swW: { tw: -10, pt: -6, hy: -14, z: [20, 26, 0, 0] },     km_sw: { tw: -32, pt: -12, hy: 0, z: [0, 30, 0, 0] },  km_swF: { tw: -36, pt: -14, hy: 0, z: [0, 32, 0, 0] },
  km_tkW: { tw: -26, pt: -14, hy: -30 },                       km_tk: { tw: 62, pt: 32, hy: 0, z: [0, -40, 0, 0] },   km_tkF: { tw: 66, pt: 34, hy: 4, z: [0, -44, 0, 0] },
  // his stances
  km_guard: { tw: -30, pt: -16, hy: -12, z: [0, 20, 0, 0] },   km_cguard: { tw: -34, pt: -14, hy: -14, z: [0, 22, 0, 0] }, km_crouch: { tw: -22, pt: -10, hy: -16, z: [0, 16, 0, 0] },
  km_hit: { tw: 46, pt: 30, hy: -30, z: [30, -30, 0, 0] },     km_chit: { tw: 40, pt: 26, hy: -26, z: [20, -20, 0, 0] }, km_jump: { tw: -26, pt: -14, hy: -12, z: [0, 0, 18, 24] },
  km_land: { tw: -20, pt: -8, hy: -16 },                       km_dash: { tw: 28, pt: 16, hy: -10, z: [0, -26, 0, -18] },
};
for (const [k, v] of Object.entries(KMD)) kmDepth(k, v);
// (his neutral stance sits a little open to the camera)
kmDepth('km_idle', { tw: -14, pt: -8, hy: -10, z: [0, 14, 0, 0] });
// each move recovers in its own way: how soon it starts back, and how it settles (a jab snaps back; a stomp rocks on its heel; a sweep rises slowly)
function kmRec(id, vFrac, vEase, endEase) { const ks = KM.T[id].keys, n = ks.length; ks[n - 2] = [2, vFrac, ks[n - 2][2], vEase]; ks[n - 1] = [2, 1, 'idle', endEase]; }
kmRec('sp0', 0.35, 'out3', 'out');   kmRec('sp1', 0.55, 'io', 'out3');    kmRec('sk0', 0.4, 'back', 'io');   kmRec('sk1', 0.6, 'spring', 'out');
kmRec('cp0', 0.3, 'out', 'in');      kmRec('cp1', 0.6, 'io', 'out3');     kmRec('ck0', 0.35, 'back', 'out'); kmRec('ck1', 0.7, 'io', 'in');
kmRec('jp0', 0.4, 'out', 'io');      kmRec('jp1', 0.5, 'spring', 'out');  kmRec('jk0', 0.4, 'out3', 'io');   kmRec('jk1', 0.5, 'in', 'out');
kmRec('n2', 0.3, 'out3', 'out');     kmRec('n3', 0.55, 'io', 'out3');     kmRec('nL', 0.6, 'back', 'io');    kmRec('nD', 0.6, 'spring', 'in');
kmRec('kPass', 0.5, 'out', 'out3');  kmRec('kFlip', 0.5, 'io', 'back');
kmRec('shadowCharge', 0.45, 'in', 'out'); kmRec('swordSlash', 0.7, 'io', 'in'); kmRec('cloneStrike', 0.4, 'back', 'io'); kmRec('teleKick', 0.5, 'spring', 'out');
kmRec('vanishSlide', 0.5, 'io', 'out3'); kmRec('vanishDrop', 0.5, 'out', 'back'); kmRec('moonTempest', 0.4, 'spring', 'out'); kmRec('kFallMoon', 0.5, 'io', 'spring');
kmRec('kMoonWheel', 0.45, 'out3', 'io'); kmRec('kuroCounter', 0.72, 'io', 'io'); kmRec('kTackle', 0.55, 'in', 'out3');
