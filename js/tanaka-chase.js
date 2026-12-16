'use strict';
/* ===== Tanaka ← ← + J in his normal and angel forms: a dashing counter, like Kagura's Chasing Ember (1.7.16, owner) =====
   Normal form: Rebuttal Rush (taDevilTrap), angel: Halo Rush (taAngelRush, replaces Heaven's Gaze). A parry that runs forward 8 px/F for 14F (stops 70 px short, wall-clamped);
   a non-low, non-projectile blow that lands in its window is answered by an unblockable strike (52 damage) that leaves +12 on hit. Lows go through (noLowParry in applyHit).
   The devil keeps his Hell Chain. TC_ON = false to measure without it. */
let TC_ON = true;
const TC_SPEED = 8, TC_F = 14, TC_GAP = 70, TC_HIT = 12;
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.key === 'salary' && f.state === 'attack' ? f.move : null;
  if (!TC_ON || !m || m.tcDone || !['taDevilTrap', 'taAngelRush', 'taRebuttal', 'taHaloRush'].includes(m.id)) return r;
  m.tcDone = true; m.noFloor = true;
  if (m.id === 'taDevilTrap' || m.id === 'taAngelRush') { m.noLowParry = true; m.noProjParry = true; m.lowParry = false; m.startup = 7; m.active = 15; m.recovery = 15; // (ready on frame 8, a 15F window, 15F recovery: the same as Kagura's)
   
    const of = m.onFrame; m.onFrame = function (f2, o2, mf) { if (of) of.apply(this, arguments);
      if (mf >= 1 && mf <= TC_F && f2.y <= 0) { const gap = Math.abs(o2.x - f2.x); if (gap > TC_GAP) { f2.x += f2.facing * Math.min(TC_SPEED, gap - TC_GAP); if (typeof WALL_L !== 'undefined') f2.x = Math.max(WALL_L, Math.min(WALL_R, f2.x)); } } }; }
  else { m.kd = false; m.launch = false; m.bounce = false; m.specHit = TC_HIT; const t = { ...(m.f171t || {}), hit: TC_HIT }; m.f171t = t; f.lastF171t = t; }
  return r; }; }
