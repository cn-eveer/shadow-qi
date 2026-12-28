'use strict';
/* ================= Kagura (1.7.14, owner) =================
   1. The flamed command's guard bonus (+KG_FLAME.guard = +7) is added HERE, outside every other wrapper: the guard stun is recomputed late
      (guard floor, techniques play out their whole move), which swallowed the +10 that js/new-style.js used to add (measured: J/K +0, I +4, U +0).
   2. His normals are ARMORED in their active frames (one hit absorbed, guard meter cost, no armor on a low / overhead blow, no extra frames after the active ones). */
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments);
  if (r === 'block' && a && a.key === 'kagu' && a.kgGuardPlus === game.frame && d && d.state === 'blockstun') { d.stun += KG_FLAME.guard; a.kgGuardPlus = -1; }
  return r; }; }
{ const base = hasArmor; hasArmor = function (f) {
  const mv = f && f.key === 'kagu' && isSpec(f) && f.state === 'attack' && f.move;
  if (mv && (mv.normal || mv.inString) && !mv.super && !mv.parry && !mv.kGrab && !mv.kTackle) {
    if (mv.low === true || mv.overhead === true || mv.height === 'low' || mv.label === 'Rising Wind') return false; // (↓ + I Rising Wind: no armor, owner)
    return f.mf > (mv.hitFrom != null ? mv.hitFrom : mv.startup) && !(f.pre > 0) && /* (1.8.4, owner: never in the start-up; it began one frame early) */ f.mf <= (mv.startup || 0) + (mv.active || 0) && (f.armorHits || 0) < 1 && !(f.guardOutT > 0) && f.guard > 0; }
  if (mv && mv.label === 'Third Form: Layered Flames' && (f.pre > 0 || f.mf <= mv.startup)) return false; // (1.8.4, council: no armor of Kagura's in any start-up frame; the blade has to be out)
  return base.apply(this, arguments); }; }
