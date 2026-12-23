// Pose smoothing (1.7.23, owner: 'make the animation smoother, fix weird movements'). DRAWING ONLY: hit boxes, hurt boxes and frames read f.pose and are untouched.
// A joint that snaps more than PS_POP degrees in ONE frame (a move starting from idle, a crouch or jump starting, a key pose switching) is eased in over PS_N frames
// instead: the snap is kept as an offset that shrinks to nothing. Sustained fast motion (spins) is not touched, hit reactions snap on purpose, and from the last
// start-up frame to the end of the active frames the picture is exact (picture = hit box).
let PS_ON = true;
const PS_POP = 40, PS_N = 4, PS_KEYS = ['t', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l', 'c', 'hd'];
const PS_OK = { stand: 1, crouch: 1, guard: 1, blockstun: 1, jump: 1, dash: 1, bdash: 1, attack: 1, land: 1 };
const psArc = (a, b) => ((a - b) + 540) % 360 - 180;
function psPose(f, p, slot) {
  if (!PS_ON || !p || typeof game === 'undefined') return p;
  const fr = game.frame | 0; let S = f[slot];
  const mv = f.state === 'attack' ? f.move : null, live = mv && f.mf >= (mv.startup || 0) - 1 && f.mf <= (mv.startup || 0) + (mv.active || 0);
  const cut = !S || fr - S.fr > 2 || fr < S.fr || !PS_OK[f.state] || f.facing !== S.fc || Math.abs(f.x - S.x) > 60 || (mv && mv.super) || live;
  const raw = {}; for (const k of PS_KEYS) raw[k] = p[k] || 0;
  if (cut) { f[slot] = { fr, out: null, raw, d: {}, off: {}, n: {}, fc: f.facing, x: f.x }; return p; }
  if (fr === S.fr) return S.out ? { ...p, ...S.out } : p;
  const o2 = {}, off = {}, n = {}, d = {}; let any = false;
  for (const k of PS_KEYS) { const dr = psArc(raw[k], S.raw[k]); d[k] = dr; let o = S.off[k] || 0, left = S.n[k] || 0;
    if (Math.abs(dr) > PS_POP && Math.abs(S.d[k] || 0) < 30) { o = psArc((S.raw[k] + o), raw[k]); left = PS_N; } // a single snap: start from where the joint was drawn
    if (left > 0) { left--; o = o * left / (left + 1); if (left > 0 && Math.abs(o) > 0.5) { o2[k] = raw[k] + o; any = true; } else { o = 0; left = 0; } } else o = 0;
    off[k] = o; n[k] = left; }
  f[slot] = { fr, out: any ? o2 : null, raw, d, off, n, fc: f.facing, x: f.x }; return any ? { ...p, ...o2 } : p; }
{ const base = drawFighter; drawFighter = function (f) {
    if (!PS_ON || !f || !f.pose || f.state === 'win') return base.apply(this, arguments);
    const keep = f.pose, hu = f.hipUp, q = psPose(f, f.pose, '_psR'); if (q === keep) return base.apply(this, arguments);
    f.pose = q; if (f.y <= 0 && hu != null && typeof hipFor === 'function' && Math.abs(hipFor(keep) - hu) < 1.5) f.hipUp = hipFor(q); // (feet stay on the floor in the eased pose)
    try { return base.apply(this, arguments); } finally { f.pose = keep; f.hipUp = hu; } }; }
// the per-fighter stance layer (signature) switches style when a move starts: ease that too
{ const base = sigDisplayPose; sigDisplayPose = function (f) { const p = base.apply(this, arguments); return f && p ? psPose(f, p, '_psS') : p; }; }
