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
if (typeof UR_ANIM !== 'undefined') UR_ANIM.urBackThrust = 'seize';   // (the seize: head and trunk reach low and far, then he rears back hauling them up; 'upper' was the same as Don: Uppercut)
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

/* 1.7.19 follow-up: remember Uru's last move so its animal can stay 10F after it ends (see urLingerDx / urFriendStage in tamer-draw.js) */
{ const base = update; update = function (f) { const r = base.apply(this, arguments);
  try { if (f && f.key === 'tamer') { if (f.state === 'attack' && f.move) f.urL = f.move.super ? null : { mv: f.move, mf: f.mf || 0, x: f.x, facing: f.facing, t: 0 };
    else if (f.urL) { f.urL.t++; if (f.urL.t > UR_LINGER || f.facing !== f.urL.facing || f.y > 6 || urDis(f)) f.urL = null; } } } catch (e) {}
  return r; }; }
{ const base = resetFighter; resetFighter = function (f) { const r = base.apply(this, arguments); if (f) { f.urL = null; f.urSz = null; f.urSzThrown = false; } return r; }; }

/* 1.7.19 follow-up (owner: 'Trunk Seize must not look like Don: Uppercut; use his nose: grab, put him up, throw him away'):
   after the grab connects the victim is held at the trunk tip: UR_SZ_WRAP frames on the floor (the trunk curls round),
   lifted over UR_SZ_LIFT frames to UR_SZ_HY px in front of Don (UR_SZ_HX from Uru), swung, then flung away
   (vx UR_SZ_VX, vy UR_SZ_VY) at UR_SZ_REL frames after the grab. Damage is dealt at the grab as before. */
let UR_SZ_ON = true, UR_SZ_WRAP = 3, UR_SZ_LIFT = 10, UR_SZ_REL = 18, UR_SZ_HX = 80, UR_SZ_HY = 105, UR_SZ_VX = 9, UR_SZ_VY = 3, UR_SZ_WAIST = 58, UR_SZ_DOWN_CUT = 25;
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments);
  if (UR_SZ_ON && r === 'hit' && a && d && a.key === 'tamer' && a.state === 'attack' && a.move && a.move.id === 'urBackThrust' && !(a.urSz && a.urSz.mv === a.move)) a.urSz = { mv: a.move, t0: a.mf, x0: d.x, done: false, tRel: 0 };
  return r; }; }
function urSzPos(a, sz, d) { const dd = a.mf - sz.t0, dir = a.facing || 1, e = x => x * x * (3 - 2 * x);
  const p = dd < UR_SZ_WRAP ? 0 : e(Math.min(1, (dd - UR_SZ_WRAP) / UR_SZ_LIFT)), sw = Math.max(0, dd - UR_SZ_WRAP - UR_SZ_LIFT) / Math.max(1, UR_SZ_REL - UR_SZ_WRAP - UR_SZ_LIFT);
  const hx = a.x + dir * UR_SZ_HX, x = sz.x0 + (hx - sz.x0) * p + dir * 30 * sw, y = UR_SZ_HY * p + 24 * Math.sin(Math.PI * 0.5 * Math.min(1, sw));
  return [Math.max(WALL_L, Math.min(WALL_R, x)), Math.max(1, y)]; }
{ const base = update; update = function (f, o) {
  const a = o, sz = UR_SZ_ON && a && a.key === 'tamer' && a.urSz && !a.urSz.done && a.state === 'attack' && a.move === a.urSz.mv && f.state === 'knock' ? a.urSz : null;
  if (!sz && f.urSzThrown) { const r = base.apply(this, arguments); if (f.state === 'down') { f.st += UR_SZ_DOWN_CUT; f.urSzThrown = false; } else if (f.state !== 'knock') f.urSzThrown = false; return r; }   // (the long flight is taken off the time on the floor: the knockdown advantage stays what it was, +38)
  if (!sz) { if (a && a.key === 'tamer' && a.urSz && !a.urSz.done && (a.state !== 'attack' || a.move !== a.urSz.mv)) a.urSz.done = true; return base.apply(this, arguments); }
  const P = urSzPos(a, sz, f); f.x = P[0]; f.y = P[1]; f.vx = 0; f.vy = 0;
  const r = base.apply(this, arguments);
  if (f.state === 'knock') { if (a.mf - sz.t0 >= UR_SZ_REL) { sz.done = true; sz.tRel = a.mf; f.vx = (a.facing || 1) * UR_SZ_VX; f.vy = UR_SZ_VY; f.urSzThrown = true; } else { const Q = urSzPos(a, sz, f); f.x = Q[0]; f.y = Q[1]; f.vx = 0; f.vy = 0; } }
  else sz.done = true;
  return r; }; }
{ const base = drawFighter; drawFighter = function (f) { if (f && f.key === 'tamer') UR_ROOT_M = ctx.getTransform(); return base.apply(this, arguments); }; }
/* 1.7.19 (owner: 'when Uru jumps the bird takes him up, a bit higher'): frames since the jump started, for Sora's swoop-in (tamer-draw.js UR_JUMP_CARRY); the height is jumpV 19.4 in tamer-data.js */
{ const base = update; update = function (f) { const r = base.apply(this, arguments); if (f && f.key === 'tamer') f.urJT = f.state === 'jump' ? (f.urJT || 0) + 1 : 0; return r; }; }
