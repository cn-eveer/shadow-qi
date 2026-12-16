'use strict';
/* ================= guard minus floor (1.7.14, owner: "at least -6F on guard for every character") =================
   Every guarded ground blow of a melee move leaves its user at least GUARD_FLOOR frames behind, counted from the END of the move:
   the guarder's stun is set from the attacker's remaining start-up + active + recovery (+ the guard stall that is added after the hit) so the minus
   comes after the rest of the active frames and the recovery, never from the moment of contact. A move that is already further behind keeps its own number.
   Left out: shots (their advantage depends on the distance), supers, air moves (their end is the landing), and anything with `mv.noFloor`. */
const GUARD_FLOOR = -6, GF_ADJ = 0; let GF_ON = true; // (GF_ON: the test harness switches it off to measure the old numbers)
{ const base = applyHit; applyHit = function (a, d, h) {
  const r = base.apply(this, arguments);
  if (!GF_ON || r !== 'block' || !d || d.state !== 'blockstun') return r;
  const mv = a.state === 'attack' && a.move;
  if (!mv || (h && h.proj) || mv.super || mv.air || mv.untilLand || mv.noFloor || mv.startup >= 900 || a.y > 0) return r;
  const stall = !mv.guardStalled && !mv.super ? GUARD_STALL : 0;
  const left = mv.startup + (mv.active || 0) + mv.recovery - a.mf + stall;
  const lag = a.guardLagUntil ? a.guardLagUntil - game.frame : 0;
  const A = Math.max(left, lag), D = d.stun - d.st, want = A + GUARD_FLOOR + GF_ADJ;
  if (D > want) { if (want >= 1) d.stun = d.st + want; else { d.stun = d.st + 1; mv.recovery += 1 - want; } }
  return r;
}; }
