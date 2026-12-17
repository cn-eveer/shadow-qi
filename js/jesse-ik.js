'use strict';
/* ================= Jesse's U, I and K by range (1.7.16, owner) =====
   (also the non-finishing string steps, Second Shot / Cross Draw / Spin Shot: the same rule; the knockdown finishers keep their own numbers)============
   Hip Shot (U), Twin Shot (I), Heavy Shot (K), decided when the bullet lands, by the gap:
   - FAR  (gap >= JIK_CLOSE): no hit-stun, the target can walk on; on a hit he is only -6 (his recovery is cut to JIK_HIT_LEFT frames); on guard the minus is
                              a little under his recovery: -(recovery - 3), K -(recovery - 4).
   - CLOSE (gap < JIK_CLOSE): a normal hit-stun with a plus on hit (U +2, I +3, K +4); on guard a smaller minus: -(recovery - 9), at least -6 (the guard floor).
   Loaded after jl-recovery / frame-limits (it sees the final recovery). Switch off for measuring with JIK_ON = false. */
let JIK_ON = true;
const JIK = { 'Hip Shot': { far: 3, hit: 2 }, 'Twin Shot': { far: 3, hit: 3 }, 'Heavy Shot': { far: 4, hit: 4 }, 'Second Shot': { far: 3, hit: 2, str: 1 }, 'Cross Draw': { far: 3, hit: 2, str: 1 }, 'Spin Shot': { far: 3, hit: 2, str: 1 } }, JIK_CLOSE = 120, JIK_ZERO = 105, JIK_ZERO_BLK = 2, JIK_ZERO_HIT = 2, JIK_NEAR_CUT = 9, JIK_HIT_LEFT = 7;
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.state === 'attack' ? f.move : null;
  if (JIK_ON && m && f.key === 'gunman' && (m.normal || m.inString) && !m.air && JIK[m.label] && !!JIK[m.label].str === !!m.inString && !m.jikDone) { m.jikDone = true; m.jikRec = m.recovery || 0; m.jikB0 = m.f171t && typeof m.f171t.blk === 'number' ? m.f171t.blk : null; }
  return r; }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  const mv = a && a.key === 'gunman' && a.state === 'attack' && a.move;
  const q = JIK_ON && mv && mv.jikDone && JIK[mv.label];
  let far = false;
  if (q && d) { const gap = Math.abs(d.x - a.x); far = gap >= JIK_CLOSE; const rec = mv.jikRec;
    let blk = far ? -(rec - q.far) : Math.min(-6, -(rec - JIK_NEAR_CUT));
    const zero = !far && gap < JIK_ZERO; if (zero) blk = JIK_ZERO_BLK; // (point-blank: plus on guard too)
    if (q.str && !zero && mv.jikB0 != null) blk = Math.max(blk, mv.jikB0); // (a string step is never worse than its own row)
    mv.blockAdv = mv.advBlock = blk;
    const t = { ...(mv.f171t || {}), blk }; if (!far) t.hit = q.hit + (zero ? JIK_ZERO_HIT : 0); mv.f171t = t; a.lastF171t = t;
    if (typeof SPEC_SHOT !== 'undefined' && SPEC_SHOT[mv.label] && typeof SPEC_SHOT[mv.label].blk === 'number') SPEC_SHOT[mv.label].blk = blk;
    if (h) h.noStun = far; }
  const r = base.apply(this, arguments);
  if (q && far && r !== 'block' && r !== 'armor' && !mv.jikCut) { const left = mv.startup + (mv.active || 0) + mv.recovery - a.mf;
    if (left > JIK_HIT_LEFT) { mv.jikCut = true; mv.active = Math.max(0, a.mf - mv.startup); mv.recovery = JIK_HIT_LEFT; } }
  return r; }; }
