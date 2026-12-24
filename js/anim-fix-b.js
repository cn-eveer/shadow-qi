// Movement fixes (1.7.23), DRAWING ONLY: Lyra, Aldric. Hit boxes, hurt boxes and frames read f.pose and must not change.
/* Lyra, raised staff (js/lyra-raise.js) in and out. The tidy layer (move-style.js msDisplayPose) puts its joint limits on the frames that cannot hit, and the raised arm
   (a1u ~170) is past them: in the first recovery frame the arm flipped down BEHIND her (staff lying flat backwards), then flipped up again. Here the arm is taken up in one arc
   over the start-up, held, and brought down in front over the end of the recovery. The last start-up frame and the whole hit window are left exactly as they were. */
let AFB_ON = true;
const AFB_UP = { a1u: 162, a1l: 159 }, AFB_IDLE = { t: 0, c: 0, a1u: 70, a1l: 95, a2u: 50, a2l: 80 }, AFB_OUT = 12;
const AFB_ARM = ['a1u', 'a1l', 'a2u', 'a2l', 't', 'c'];
const afbArc = (a, b) => ((b - a) % 360 + 540) % 360 - 180; // (shortest turn from a to b)
const afbMix = (p, from, to, k) => { const q = { ...p }; for (const n of AFB_ARM) { if (from[n] === undefined && to[n] === undefined) continue; const a = from[n] != null ? from[n] : p[n] || 0, b = to[n] != null ? to[n] : p[n] || 0; q[n] = a + afbArc(a, b) * k; } return q; };
const afbEase = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
function afbLyraRaise(f, r) {
  const mv = f.move, su = mv.startup || 0, mf = f.mf || 0, ac = mv.active || 0, rc = mv.recovery || 0;
  if (f._afbMv !== mv) { f._afbMv = mv; f._afbFrom = f._afbLast || AFB_IDLE; f._afbHold = null; f._afbPre = 0; }
  f._afbPre = Math.max(f._afbPre, f.pre || 0);
  const S = mv.hitFrom != null ? Math.min(su, mv.hitFrom) : su;
  if (!(f.pre > 0) && mf >= S - 1 && mf <= su + ac) {                                      // (last start-up frame + hit window: untouched,
    const H = f._afbHold;                                                                   //  except the one last frame of a window cut by a hit, where the tidy layer had already flipped the arm)
    if (H && mf === su + ac && Math.abs(afbArc(H.a1u, r.a1u)) > 60) return afbMix(r, H, H, 1);
    f._afbHold = r; return r; }
  if (f.pre > 0 || mf < S) { const pre = mv.preTotal || f._afbPre, u = f.pre > 0 ? pre - f.pre : pre + mf; return afbMix(r, f._afbFrom, AFB_UP, afbEase((u + 1) / Math.max(1, pre + S - 1))); }
  const out = Math.max(1, Math.min(AFB_OUT, rc - 2)), k = afbEase((su + ac + rc - 1 - mf) / out);
  return afbMix(r, AFB_IDLE, f._afbHold || AFB_UP, k);
}
/* Lyra's grab: after the hit window the tidy layer flips the arms (up -> down behind in one frame, then back up the long way). Outside the window the arms now travel at most AFB_RATE a frame. */
const AFB_RATE = 24;
function afbLyraGrab(f, r) {
  const mv = f.move, su = mv.startup || 0, mf = f.mf || 0, fr = game.frame | 0;
  if (f.pre > 0 || (mf >= su - 1 && mf < su + (mv.active || 0))) return r;
  if (f._afbSl && f._afbSl.fr === fr && f._afbSl.mv === mv) return { ...r, ...f._afbSl.q };
  const from = (f._afbSl && f._afbSl.mv === mv && fr - f._afbSl.fr <= 2 ? f._afbSl.q : f._afbLast) || AFB_IDLE, q = {};
  const tot = su + (mv.active || 0) + (mv.recovery || 0), home = afbEase((mf - (tot - 16)) / 14), goal = home > 0 ? afbMix(r, r, AFB_IDLE, home) : r; // (the last frames bring the arms home to the stance)
  const norm = v => ((v + 180) % 360 + 360) % 360 - 180, lim = v => Math.max(-AFB_RATE, Math.min(AFB_RATE, v));
  for (const a of ['a1', 'a2']) { const u0 = from[a + 'u'] || 0, e0 = norm((from[a + 'l'] || 0) - u0), u = u0 + lim(afbArc(u0, goal[a + 'u'] || 0)), e = e0 + lim(norm((goal[a + 'l'] || 0) - (goal[a + 'u'] || 0)) - e0); // (upper arm the short way; the elbow keeps to its own side)
    q[a + 'u'] = norm(u); q[a + 'l'] = norm(u) + e; }
  f._afbSl = { fr, mv, q }; return { ...r, ...q };
}
/* Lyra hit, down or in the grab: the staff (on along the forearm, long) went straight through the floor. When its tip would be under the floor it now lies along the floor instead. */
let AFB_FLOORF = null;
{ const base = drawMageStaff; drawMageStaff = function (J, C, o) {
  const f = AFB_FLOORF;
  if (!AFB_ON || !f || f.key !== 'psychic' || f.y > 0 || LYRA_SPIN != null || !['hitstun', 'knock', 'down', 'getup', 'attack'].includes(f.state) || (f.state === 'attack' && f.move && f.move.kTackle)) return base.apply(this, arguments);
  let ux = J.h1[0] - J.e1[0], uy = J.h1[1] - J.e1[1] + 9; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
  const len = 124 + LY_STAFF_PLUS + LYRA_EXT, floor = Math.min(J.f1[1], J.f2[1], J.hip[1], J.head[1]) + 2; // (J: y up, from the hips)
  if (J.h1[1] + uy * len >= floor) return base.apply(this, arguments);
  const vy = Math.max(-1, Math.min(0, (floor - J.h1[1]) / len)), vx = (ux >= -0.35 ? 1 : -1) * Math.sqrt(1 - vy * vy);
  LYRA_SPIN = Math.atan2(vy, vx);
  try { return base.apply(this, arguments); } finally { LYRA_SPIN = null; }
}; }
{ const base = drawFighter; drawFighter = function (f) { const was = AFB_FLOORF; AFB_FLOORF = f && (f.key === 'psychic' || f.key === 'paladin') ? f : null; try { return base.apply(this, arguments); } finally { AFB_FLOORF = was; } }; }
{ const base = msDisplayPose; msDisplayPose = function (f) {
  let r = base.apply(this, arguments);
  if (!AFB_ON || !f || f.key !== 'psychic' || !r) return r;
  const atk = f.state === 'attack' && f.move, raise = atk && f.lyRaiseDraw, grab = atk && (f.move.grab || f.move.kGrab);
  if (raise) r = afbLyraRaise(f, r); else f._afbMv = null;
  if (grab) r = afbLyraGrab(f, r);
  if (grab) f._psR = f._psS = null; // (the grab's arms are rate-limited here: pose-smooth.js must not add its own offsets to them)
  if (raise) for (const S of [f._psR, f._psS]) if (S) for (const n of AFB_ARM) { // (pose-smooth.js must compare the next pose with what was really drawn, or it swings the arm back up after the move)
    S.raw[n] = r[n] || 0; S.d[n] = 0; S.off[n] = 0; S.n[n] = 0; if (S.out) delete S.out[n]; }
  f._afbLast = r; return r;
}; }
/* Aldric, Low Cut / Low Cut 2 recovery: the sword arm jumped back up and down again (a1u 184 -> 143 -> 192 -> 114 -> 36 in five frames). After the hit window it is now brought
   down in one arc from where the blow held it to where the recovery ends. The hit window itself is untouched (there the drawn sword is the hit box). */
{ const base = msDisplayPose; msDisplayPose = function (f) {
  const r = base.apply(this, arguments), mv = f && f.state === 'attack' && f.move;
  if (!AFB_ON || !mv || f.key !== 'paladin' || !r || !/^Low Cut/.test(mv.label || '')) return r;
  const end = (mv.startup || 0) + (mv.active || 0), mf = f.mf || 0;
  if (f.pre > 0 || mf <= end) { f._afbAl = mf >= (mv.startup || 0) ? { mv, a1u: r.a1u, a1l: r.a1l } : null; return r; }
  const H = f._afbAl; if (!H || H.mv !== mv) return r;
  const k = afbEase((mf - end) / Math.max(1, (mv.recovery || 0) - 2)), norm = v => ((v + 180) % 360 + 360) % 360 - 180;
  const u = H.a1u + afbArc(H.a1u, r.a1u) * k, e0 = norm(H.a1l - H.a1u), e = e0 + norm(norm(r.a1l - r.a1u) - e0) * k;
  return { ...r, a1u: u, a1l: u + e };
}; }
/* Aldric hit or down: the greatsword went through the floor the same way. Only while he is being hit (never in his own moves: there the drawn sword is the hit box). */
{ const base = drawGreatsword; drawGreatsword = function (J, C, o) {
  const f = AFB_FLOORF;
  if (!AFB_ON || !f || f.key !== 'paladin' || f.y > 0 || !o || o.staffSpin != null || !['hitstun', 'knock', 'down', 'getup'].includes(f.state)) return base.apply(this, arguments);
  const [ux, uy] = swordDir(J, o.wrist, null), len = 116 + (o.staffExt || 0), floor = Math.min(J.f1[1], J.f2[1], J.hip[1], J.head[1]) + 2;
  if (J.h1[1] + uy * len >= floor) return base.apply(this, arguments);
  const vy = Math.max(-1, Math.min(0, (floor - J.h1[1]) / len)), vx = (ux >= -0.35 ? 1 : -1) * Math.sqrt(1 - vy * vy);
  return base.call(this, J, C, { ...o, staffSpin: Math.atan2(vy, vx) });
}; }
