'use strict';
/* ================= Jesse's I and K (1.7.16, owner) =================
   Twin Shot (I) and Heavy Shot (K) still do not stun on a hit. The minus is now:
   - on a HIT: about -6 (his recovery is cut to JIK_HIT_LEFT frames once the bullet lands; the target is free at once, he follows 6 frames later);
   - on GUARD: 3 (I) / 4 (K) frames less than his recovery frames: minus = -(recovery - 3) / -(recovery - 4).
   Loaded after jl-recovery / frame-limits (it sees the final recovery). Switch off for measuring with JIK_ON = false. */
let JIK_ON = true;
const JIK = { 'Twin Shot': 3, 'Heavy Shot': 4 }, JIK_HIT_LEFT = 7; // (7 left = -6 measured with the hit-stop frames not counted)
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.state === 'attack' ? f.move : null;
  if (JIK_ON && m && f.key === 'gunman' && m.normal && !m.air && JIK[m.label] != null && !m.jikDone) { m.jikDone = true;
    const blk = -((m.recovery || 0) - JIK[m.label]); m.jikBlk = blk; m.blockAdv = m.advBlock = blk;
    if (m.f171t) { m.f171t = { ...m.f171t, blk }; f.lastF171t = m.f171t; }
    if (typeof SPEC_SHOT !== 'undefined' && SPEC_SHOT[m.label] && typeof SPEC_SHOT[m.label].blk === 'number') SPEC_SHOT[m.label].blk = blk; }
  return r; }; }
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments);
  const mv = a && a.key === 'gunman' && a.state === 'attack' && a.move;
  if (JIK_ON && mv && mv.jikDone && r !== 'block' && r !== 'armor' && !mv.jikCut) { const left = mv.startup + (mv.active || 0) + mv.recovery - a.mf;
    if (left > JIK_HIT_LEFT) { mv.jikCut = true; mv.active = Math.max(0, a.mf - mv.startup); mv.recovery = JIK_HIT_LEFT; } }
  return r; }; }
