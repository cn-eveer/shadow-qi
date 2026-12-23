// Movement fixes (1.7.23), DRAWING ONLY: Kappa, Tanaka. Hit boxes, hurt boxes and frames read f.pose and must not change.
// Wraps msDisplayPose (move-style.js): it is the LAST pose layer before the body is drawn (char-signature also uses it to put the feet on the floor).
// The last start-up frame and the active frames of every blow are never touched (picture = hit box).
let AFA_ON = true;
const AFA_K = ['t', 'c', 'hd', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l'], AFA_LEGS = ['l1u', 'l1l', 'l2u', 'l2l'];
const afaArc = (a, b) => ((b - a) + 540) % 360 - 180; // shortest way from a to b
// (blend b over a: the upper arm / thigh turns the short way, the elbow / knee BEND is blended on its own so it can never fold the wrong way on the way over)
const AFA_PAIR = { a1l: 'a1u', a2l: 'a2u', l1l: 'l1u', l2l: 'l2u' };
const afaMix = (a, b, k, keys = AFA_K) => { const q = { ...b }; for (const n of keys) { const u = AFA_PAIR[n];
    if (!u) { q[n] = (a[n] || 0) + afaArc(a[n] || 0, b[n] || 0) * k; continue; }
    const ba = afaArc(a[u] || 0, a[n] || 0), bb = afaArc(b[u] || 0, b[n] || 0); q[n] = (keys.includes(u) ? q[u] : (b[u] || 0)) + ba + (bb - ba) * k; }
  return q; };
const afaEase = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
const AFA_CAST = { t: -8, c: -4, hd: 4, a1u: 112, a1l: 148, a2u: 100, a2l: 140 }; // Tanaka taking a possession: chest out, both hands raised in front
const AFA_TUCK = { l1u: 46, l1l: -24, l2u: 6, l2l: -48 }; // Tanaka's knees in a jump (they hung straight, like a standing man carried into the air)
const AFA_KP_HUNCH = { t: 30, c: 12, l1u: 66, l1l: -70, l2u: 24, l2l: -76 }; // Kappa keeps some of his hunch when he is hit or lands (he stood bolt upright)
function afaPose(f, r) {
  const st = f.state, mv = st === 'attack' ? f.move : null, salary = f.key === 'salary';
  if (!mv) {
    let q = r;
    if (salary && st === 'jump' && f.y > 0) q = afaMix(r, { ...r, ...AFA_TUCK }, afaEase(f.y / 60));
    if (!salary && f.y <= 0 && (st === 'hitstun' || st === 'land')) { q = afaMix(r, { ...r, ...AFA_KP_HUNCH }, 0.6); if (st === 'hitstun' && typeof hipFor === 'function') f.hipUp = hipFor(q); } // (hipUp is put back by the wrapper below)
    // Tanaka: the engine's pose comes back to standing through its crouched stance, a second dip right after a move; stay upright instead
    if (salary && st === 'stand' && f.afaWas === 'attack') f.afaSettle = 0;
    if (salary && st === 'stand' && f.afaIdle && f.afaSettle != null && f.afaSettle < 8) { q = afaMix(f.afaIdle, r, afaEase((f.afaSettle - 3) / 5)); if (f.afaTick !== game.frame) { f.afaSettle++; f.afaTick = game.frame; } }
    f.afaWas = st;
    if (st === 'stand' || st === 'guard' || st === 'dash' || st === 'bdash') f.afaIdle = { ...q };
    return q;
  }
  f.afaWas = mv.crouch || mv.air || f.y > 0 ? "low" : st;
  if (f.afaMv !== mv) { f.afaMv = mv; f.afaFrom = f.afaLast || f.afaIdle || r; } // (a string step starts from where the last one left the body)
  const from = f.afaFrom, idle = f.afaIdle || r, label = mv.label || '', S = Math.min(mv.startup || 0, mv.hitFrom ?? (mv.startup || 0)), end = (mv.startup || 0) + (mv.active || 0);
  if (salary && /Possession$/.test(label)) { // no blow in it: the body lay back flat with the arms turning the long way round
    const k = afaEase((f.mf + 1) / 7) * (1 - afaEase((f.mf - 6) / 6));
    return afaMix(idle, { ...idle, ...AFA_CAST }, k);
  }
  const ground = f.y <= 0 && !mv.air && !mv.grab && !mv.kGrab;
  if (f.pre > 0 || f.mf < S - 1) { // wind-up: out of the stance step by step, never past a quarter during the added wind-up frames
    const total = (mv.preTotal || f.pre || 0) + 1, k = f.pre > 0 ? 0.25 * Math.max(0, 1 - f.pre / total) : 0.25 + 0.75 * (f.mf + 1) / S;
    // Tanaka: the added wind-up frames showed the game's crouched stance for a few frames (a dip, then upright again); the big casts bent over backwards
    // (the big casts: the arms are left alone, they circle all the way round; only the backward bend and the floating feet are reined in)
    if (salary && ground && (mv.super || /Power/.test(label))) { const q = afaMix(from, r, 0.4, AFA_LEGS); q.t = Math.max(-22, q.t || 0); q.c = Math.max(-4, q.c || 0); return q; }
    if (salary && ground && !mv.crouch) return afaMix(from, r, k);
    // Kappa's claws: the front leg folded right back for two frames before the blow and came out again
    if (!salary && ground && /Jab|Rending Claws/.test(label)) return afaMix(from, r, k, AFA_LEGS);
    return r;
  }
  if (f.mf <= end) { if (ground) { f.afaHit = { ...r }; f.afaHitMv = mv; } return r; } // the blow: exact
  // recovery: straight back to the stance by the shortest way (the back leg kicked up behind as if running, the slide snapped upright)
  // (crouching blows are left to the game: they end crouched; over the last quarter the picture hands back to the game's own pose, so nothing jumps when the move ends)
  if (ground && !mv.crouch && f.afaHitMv === mv && f.afaIdle) { const k = (f.mf - end) / Math.max(1, mv.recovery || 1); const q = afaMix(f.afaHit, f.afaIdle, afaEase(k)); const legs = afaMix(f.afaHit, f.afaIdle, afaEase(k * 1.8), AFA_LEGS); for (const n of AFA_LEGS) q[n] = legs[n]; return salary ? q : afaMix(q, r, afaEase((k - 0.75) * 4)); } // (the feet come home first)
  return r;
}
{ const base = msDisplayPose; msDisplayPose = function (f) { const r = base.apply(this, arguments);
    try { if (AFA_ON && r && f && (f.key === 'kappa' || f.key === 'salary')) return (f.afaLast = afaPose(f, r)); } catch (e) {} return r; }; }
// (the hit-stun hunch lowers the hips for the picture only: put the game's own height back after every draw)
{ const base = drawFighter; drawFighter = function (f) { const hu = f && f.hipUp; try { return base.apply(this, arguments); } finally { if (f && (f.key === 'kappa' || f.key === 'salary')) f.hipUp = hu; } }; }
// Kappa's blows were drawn lying almost flat: the signature layer and the move-style layer each add their own lean on top of a strike that already leans about 77 degrees.
// His drawn lean is now at most AFF_T over the game's own pose (the one the hit box reads); on frames that can hit, hands and feet are put back exactly where that pose has them.
let AFF_ON = true; const AFF_T = 6;
{ const base = drawFighter; drawFighter = function (f) {
    if (!AFF_ON || !f || f.key !== 'kappa' || f.state !== 'attack' || !f.move) return base.apply(this, arguments);
    const was = f._affRaw; f._affRaw = f.pose; try { return base.apply(this, arguments); } finally { f._affRaw = was; } }; }
{ const base = msDisplayPose; msDisplayPose = function (f) {
    const r = base.apply(this, arguments), p = f && f._affRaw;
    if (!AFF_ON || !p || !r || f.key !== 'kappa' || f.state !== 'attack' || !f.move) return r;
    const top = (p.t || 0) + AFF_T; if (!((r.t || 0) > top)) return r;
    let q = { ...r, t: top };
    const live = msLive(f, f.move); for (const L of ['a1', 'a2', 'l1', 'l2']) q = kmFit(q, L, kmContact(live ? p : r, L));
    return q; }; }
