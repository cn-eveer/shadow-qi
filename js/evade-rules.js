'use strict';
/* ================= jumping and crouching always work (1.8.4, owner: 'every evasive action through jumps and crouches should be properly maintained with any moves with armor') =================
   (1) An ARMORED technique never hits a free jumper (leaps such as Pounce and Dragon Drop too; the ground dashes already did not: js/priority-rules.js).
       Exceptions, on purpose: anti-airs (aaBlow), blows drawn going up (PR_RISE), shots and spells that fly, normals (their box decides), supers.
   (2) An ARMORED technique whose blow is a head blow misses whoever crouches, on every one of its hits.
   (3) MIRAI IN THE AIR can be jumped over: her air attacks miss a free jumper whose feet are above her hips (ER_OVER px over her own feet) or whom she has already flown past.
       (Air Catch aims at their height and keeps its own rule; supers too.)
   Someone juggled, knocked up or stunned is hit as before: combos do not change. ER_ON = false to measure without it. */
let ER_ON = true;
const ER_OVER = 45, ER_PAST = 20;
const erFree = d => d.y > 0 && (d.state === 'jump' || d.state === 'attack') && !d.juggle && !d.kJug;
const erArmored = (a, mv) => mv.erArm != null ? mv.erArm : (mv.erArm = !!(mv.kTackle || mv.armorPaid || armorProbe(a)));
const erCrouch = d => d.y <= 0 && (d.state === 'crouch' || !!(d.inp && d.inp.down && ['stand', 'walk', 'guard', 'blockstun', 'recover', 'land'].includes(d.state)));
{ const base = applyHit; applyHit = function (a, d, h) {
  const mv = ER_ON && a && d && h && a !== d && !h.proj && !h.superHit && a.state === 'attack' && a.move;
  if (!mv || mv.super || mv.normal || mv.inString || mv.grab || mv.kGrab || mv.parry) {
    if (mv && a.key === 'mirai' && (a.y > 0 || mv.air) && !mv.super && !mv.grab && !mv.airCatch && erFree(d) && (d.y - a.y > ER_OVER || (d.x - a.x) * a.facing < -ER_PAST)) return null; // (3, her plain air attacks)
    return base.apply(this, arguments); }
  if (a.key === 'mirai' && (a.y > 0 || mv.air) && !mv.airCatch && mv.id !== 'mrUpper' && erFree(d) && (d.y - a.y > ER_OVER || (d.x - a.x) * a.facing < -ER_PAST)) return null; // (3)
  if (!mv.air && !PR_RISE.has(mv.id) && erFree(d) && erArmored(a, mv) && !aaBlow(a, h)) { if (DU_ON && !duPair) duPair = { f: a, o: d }; return null; } // (1; a leap that comes down where they come down: the two slide apart, js/dash-under.js)
  if (!mv.air && erCrouch(d) && heightOfLabel(a.key, mv.label) === 'high' && erArmored(a, mv)) return null; // (2)
  return base.apply(this, arguments); }; }
