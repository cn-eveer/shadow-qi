'use strict';
/* ================= Close-range dashes (1.7.19, owner: 'specials with dashes still dash at 0 distance; closer = shorter active frames, no dash') =================
   A ground technique that moves forward while the bodies are ALREADY touching does not move (no shove through the guard), and every such
   frame that falls in its active window is taken off the active frames (the dash part of the move is not played). The forward run that is
   left over is dropped too (kDashD), so the spec engine's held clock never waits for a run that cannot happen.
   Not for: normals / string steps, supers, air moves or an airborne target, moves made to pass through (noPush, Miles, Kuro's Dog Cross Fang),
   anything after the blow has connected (carries, wall pushes), a target that is knocked down / launched.  CD_ON = false switches it off. */
let CD_ON = true;
const CD_LEAP_NONE = 16, CD_SU_MIN = 16, CD_TOUCH = 4, CD_SKIP_KEYS = new Set(['miles']), CD_SKIP_IDS = new Set(['swordSlash', 'counterVanish']);
function cdApplies(f, o) {
  const mv = f.move;
  if (!CD_ON || !f || !o || f.state !== 'attack' || !mv || mv.normal || mv.inString || mv.super || mv.air || mv.noPush || mv.grab || mv.kGrab) return false;
  if (CD_SKIP_KEYS.has(f.key) || CD_SKIP_IDS.has(mv.id) || f.hidden || f.hitConnected || f.lastResult) return false;
  if (f.y > 8 || o.y > 8 || ['knock', 'down', 'getup', 'roll', 'broll', 'ko', 'caught'].includes(o.state)) return false;
  return true;
}
{ const base = update; update = function (f, o) {
  if (!cdApplies(f, o)) return base.apply(this, arguments);
  const x0 = f.x, dir = Math.sign(o.x - f.x) || f.facing || 1, touching = Math.abs(o.x - x0) <= pushMin(f, o) + CD_TOUCH, mv = f.move;
  const r = base.apply(this, arguments);
  if (touching && f.move === mv && f.state === 'attack' && !f.hitConnected && (f.x - x0) * dir > 0.5) {
    f.x = x0; if (f.vx * dir > 0) f.vx = 0;
    if (mv.kDashD != null && mv.kDashX0 != null) mv.kDashD = Math.max(0, (f.x - mv.kDashX0) * (f.kDir || f.facing || dir));   // (the run is over: no held clock for it)
    const su = mv.startup || 0, act = mv.active || 0;
    if (f.mf > su && act > 1) { const lo = Math.max(1, f.mf - su + 1); if (act > lo) { mv.active = act - 1; mv.cdCut = (mv.cdCut || 0) + 1; } }
  }
  return r; }; }
