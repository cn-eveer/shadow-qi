// Movement fixes (1.7.23), DRAWING ONLY: Kuro, Tetsu, Jesse, Hohen, Uru. Hit boxes, hurt boxes and frames read f.pose and must not change.
let AFD_ON = true;
const AFD_KEYS = ['t', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l', 'c', 'hd'];
const afdArc = (a, b) => ((a - b) + 540) % 360 - 180;
// (1) Hohen: while he orders the golem, throws a stone or sets a trap (no hit box of his own) his torso folded to 50-70 degrees and he read as lying down. Cap the lean, keep the head up.
const AFD_HO_T = 28, AFD_HO_K = 0.2, AFD_HO_HD = 6;
// (2) Kuro, Horse Hoof Kick: after the hit window the kicking leg flicked round BEHIND him before landing. Recover straight from the kick to the stance.
const AFD_RECOVER = { ninja: { 'Horse Hoof Kick': 1 } };
// (3) Uru, Sora: Orbit Dive (Sora is the blow): the call pose flipped the spear about 100 degrees in one frame. Limit how fast his arms turn.
const AFD_SLEW = { tamer: { 'Sora: Orbit Dive': 1 } }, AFD_SLEW_MAX = 24, AFD_ARMS = ['a1u', 'a1l', 'a2u', 'a2l'];
// (msDisplayPose is the last drawing layer: the signature stance and the move's own lean are already in it)
{ const base = msDisplayPose; msDisplayPose = function (f) { let p = base.apply(this, arguments);
  if (!AFD_ON || !f || !p) return p;
  const mv = f.state === 'attack' ? f.move : null;
  if (mv && f.key === 'alchemist' && !mv.punchNow && !mv.super && !mv.hitbox && f.y <= 0 && (p.t || 0) > AFD_HO_T)
    p = { ...p, t: AFD_HO_T + (p.t - AFD_HO_T) * AFD_HO_K, hd: Math.min(p.hd || 0, AFD_HO_HD) };
  if (mv && AFD_SLEW[f.key] && AFD_SLEW[f.key][mv.label]) { const fr = game.frame | 0; let S = f.afdS;
    const J = solve(p), want = AFD_ARMS.map(k => p[k] || 0).concat(typeof p.sp === 'number' ? p.sp : Math.atan2(J.h1[1] - J.h2[1], J.h1[0] - J.h2[0]) * 180 / Math.PI); // (the arms, and the spear's own angle)
    if (!S || S.mv !== mv || fr < S.fr || fr - S.fr > 2) S = f.afdS = { mv, fr, a: want };
    else if (fr !== S.fr) { S.fr = fr; S.a = S.a.map((v, i) => v + Math.max(-AFD_SLEW_MAX, Math.min(AFD_SLEW_MAX, afdArc(want[i], v)))); }
    p = { ...p, sp: S.a[AFD_ARMS.length] }; AFD_ARMS.forEach((k, i) => { p[k] = S.a[i]; }); }
  return p; }; }
{ const base = drawFighter; drawFighter = function (f) {
  if (!AFD_ON || !f || !f.pose) return base.apply(this, arguments);
  if (f.state === 'stand' && f.y <= 0 && Math.abs(f.vx || 0) < 0.5) f.afdStand = { p: { ...f.pose }, hu: f.hipUp };
  const mv = f.state === 'attack' ? f.move : null;
  if (!mv || !AFD_RECOVER[f.key] || !AFD_RECOVER[f.key][mv.label] || f.y > 0) return base.apply(this, arguments);
  const end = (mv.startup || 0) + (mv.active || 0);
  if (f.mf <= end) { f.afdEnd = { mv, p: { ...f.pose }, hu: f.hipUp }; return base.apply(this, arguments); }
  const A = f.afdEnd, B = f.afdStand; if (!A || A.mv !== mv || !B) return base.apply(this, arguments);
  let u = Math.min(1, (f.mf - end) / Math.max(1, mv.recovery || 1)); u = u * u * (3 - 2 * u);
  const keep = f.pose, hu = f.hipUp, q = { ...keep };
  for (const k of AFD_KEYS) q[k] = (A.p[k] || 0) + afdArc(B.p[k] || 0, A.p[k] || 0) * u;
  f.pose = q; f.hipUp = A.hu + (B.hu - A.hu) * u;
  try { return base.apply(this, arguments); } finally { f.pose = keep; f.hipUp = hu; } }; }
// Tetsu's Cyclone Lariat: the turning-round squash went down to a sliver (0.18 of his width) mid-spin and read as a flat line. He now keeps at least half his width.
function spinSx(f, c) { return f.key === 'brawler' ? (c >= 0 ? 1 : -1) * Math.max(0.55, Math.abs(c)) : c; }
