'use strict';
/* ================= Uru, the pack's techniques (1.7.19, owner) =================
   The 'ideal routes' of the concept page as moves of their own (no super needed):
   → → + J  Garu: Bounding Bite  — low, Garu bounds in from behind Uru, lifts them (juggle)
   → → + I  Sora: Orbit Dive     — overhead (中段), Sora loops around Uru, climbs, dives: ground bounce
   ← ← + J  Don: Trunk Seize     — a throw (cannot be guarded): Don rears up, seizes them with the trunk and flings them toward the wall
   → → + U  Don: Stampede Carry  — Don charges (armor) and carries them up to UP_CARRY px; a wall inside that = wall splat (Tetsu's wall smash, tetsu-wall.js)
   → → + K  Garu: Wall Pounce    — launches; against someone near a wall Garu bounces them off it, back toward Uru
   崩し: → → + I, → → + J and ← ← + J all begin with the same 10F call gesture (UR_CF / UR_CF_F, tamer-draw.js); the animal only shows after it.
   UP_ON = false switches the behaviour off (the rows stay). */
let UP_ON = true;
const UP_CARRY = 300, UP_WALL_NEAR = 160;
if (typeof UR_ANIM !== 'undefined') UR_ANIM.urBackThrust = 'upper';   // (the seize: Don's head and trunk swing up)
if (UP_ON && typeof KSEQ !== 'undefined' && KSEQ.urBackThrust) KSEQ.urBackThrust.grab = true;   // (Trunk Seize is a throw: unblockable)
// the call gesture of the 崩し moves: the first 10 frames look the same whichever animal is coming
{ const base = kuroSeqPose; kuroSeqPose = function (f, mf, mv) {
  if (UP_ON && f && f.key === 'tamer' && mv && typeof UR_CF !== 'undefined' && UR_CF.has(mv.id) && mf < UR_CF_F) return lerpPose(POSES.urCallW, POSES.urCall, ease(clamp(mf / (UR_CF_F - 2), 0, 1)));
  return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  const r = base.apply(this, arguments);
  if (UP_ON && r === 'hit' && a && d && a.key === 'tamer' && a.state === 'attack' && a.move && !a.move.super) {
    const id = a.move.id, dir = Math.sign(d.x - a.x) || a.facing || 1, wallGap = dir > 0 ? WALL_R - d.x : d.x - WALL_L;
    if (id === 'urCharge' && !d.twSmashed && !d.twCarry && d.hp > 0 && typeof twStartCarry === 'function') { const f0 = a.facing; a.facing = dir; twStartCarry(a, d, UP_CARRY, true, true); a.facing = f0; }   // (carried; a wall in reach = splat)
    else if (id === 'urSaber' && wallGap <= UP_WALL_NEAR) { d.vx = -dir * 4.5; d.upWallBounce = 1; }   // (off the wall, back toward Uru)
  }
  return r; }; }
