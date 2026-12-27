'use strict';
/* ================= A dash runs on UNDER a jumper (1.8.4, owner: 'when a tackle dash is jumped over they should pass each other') =================
   Before: the dash was told to stop at the opponent's body even when that body was in the air, so he stood still right under the jumper, and when
   they landed in him the two were shoved up to 100 px apart in one frame.
   (1) ANY ground dash (Guard Dash and, since the owner's 'every other dash is the same', every dash technique) that finds its opponent off the floor runs on and
       comes out on the other side (Guard Dash: its 280 px, DU_TRAVEL; a technique: until it is clear of them, DU_CLEAR; Miles's runs already pass through people); it still hits nobody in the air, and nobody it has already passed.
   (2) After any ground dash (techniques too): if the jumper does land on him, the two slide apart over a few frames (DU_SLIDE px a frame each), never in one jump.
   (3) A THROW that is jumped over does the same (owner: 'throws should go pass through when jumped over'): the thrower runs on underneath and comes out behind them, no shove.
       Hohen's Orbit Clutch stands still by design: there the jumper only slides past. Before: he stopped dead under the jumper and they were shoved up to 55 px in one frame.
   DU_ON = false switches it off. */
let DU_ON = true;
const DU_SLIDE = 9;
const DU_CLEAR = 78; // (a dash technique runs on until it is this far past the jumper, never further than DU_TRAVEL from where it started)
const duTackle = mv => !!(mv.kTackle || mv.id === 'alDesperate');
const duAir = o => o.y > 0 && (o.state === 'jump' || o.state === 'attack') && !o.juggle && !o.kJug;
const DU_TRAVEL = 280;
const duThrow = mv => !!(mv.grab || mv.kGrab || mv.id === 'urBackThrust' || mv.label === 'Orbit Clutch') && !mv.airCatch && !mv.super;
const duFree = f => f.hidden || f.grabLock > 0 || ['knock', 'down', 'roll', 'broll', 'getup', 'ko', 'caught', 'lowclash', 'hitstun', 'blockstun'].includes(f.state);
let duPair = null; // (the two are passing each other right now)
{ const base = update; update = function (f, o, inp) {
  const x0 = f ? f.x : 0, m0 = f && f.move, r = base.apply(this, arguments);
  if (!DU_ON || !f || !o || f.state !== 'attack' || !f.move) return r;
  const mv = f.move; const thr = duThrow(mv); if (!(prDash(mv) || thr) || f.y > 8 || f.th) return r;
  if (mv.duX0 == null) { mv.duX0 = m0 === mv ? x0 : f.x; mv.duDir = f.kDir || f.facing; }
  if (!f.hitConnected && !f.lastResult && duAir(o) && Math.abs(o.x - f.x) < 200) { mv.duOn = duTackle(mv) || thr || (f.key !== 'miles' && !aaBlow(f, null)); duPair = { f, o }; }
  if (!mv.duOn || f.hitConnected || f.lastResult) return r;
  if (thr && (mv.label === 'Orbit Clutch' || mv.id === 'urBackThrust')) return r; // (he never moves in that throw)
  const dir = mv.duDir; if (mv.duRan && (f.x - x0) * dir < 0) f.x = x0; // (some moves carry their own spot to stop at: never pulled back to it)
  const done = (f.x - mv.duX0) * dir, step = (f.x - x0) * dir;
  if (step > 1 || (mv.kTackle && f.mf >= 5) || (!duTackle(mv) && f.mf >= mv.startup - 4)) mv.duRan = true; // (also from up close, where he had no way to go)
  if (mv.duRan && f.mf <= mv.startup + (mv.active || 0) && !(o.y <= 0 && (o.x - f.x) * dir > 0)) { // (he keeps his speed to the end of his way; someone standing in front again stops him as always)
    const left = duTackle(mv) ? DU_TRAVEL - done : Math.min(DU_TRAVEL - done, (o.x - f.x) * dir + DU_CLEAR), want = Math.min(18, Math.max(0, left), Math.max(3, left * 0.3)); // (runs out softly)
    if (step < want) f.x = clamp(x0 + dir * want, WALL_L, WALL_R); }
  return r; }; }
{ const base = pushApart; pushApart = function (a, b) {
  if (!DU_ON || !duPair || !(duPair.f === a || duPair.f === b) || !(duPair.o === a || duPair.o === b)) return base.apply(this, arguments);
  if (duFree(a) || duFree(b)) { duPair = null; return base.apply(this, arguments); }
  const o = duPair.o, f = duPair.f, s = Math.sign(b.x - a.x) || duPair.s || 1, min = specPair(a, b) ? specMin(a, b, s) : pushMin(a, b), need = min - Math.abs(b.x - a.x);
  if (o.y <= 8 && f.y <= 8 && need <= 0.5 && f.state !== 'attack') { duPair.n = (duPair.n || 0) + 1; if (duPair.n > 14) { duPair = null; return base.apply(this, arguments); } } // (apart for a moment: poses change width when the dash ends)
  duPair.s = s; game.side = s; game.sideF = game.frame;
  if (o.y < 60 && need > 0) { let k = Math.min(DU_SLIDE, need / 2); a.x -= s * k; b.x += s * k; // (coming down on him: they slide off each other)
    for (const [p, q, e] of [[a, b, -s], [b, a, s]]) { const c = clamp(p.x, WALL_L, WALL_R); if (c !== p.x) { q.x = clamp(q.x - e * Math.abs(p.x - c), WALL_L, WALL_R); p.x = c; } } }
  game.sideAx = a.x; game.sideBx = b.x; }; }
{ const base = bodyKeep; bodyKeep = function (a, b) { if (DU_ON && duPair && !duFree(a) && !duFree(b)) return; return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  if (DU_ON && a && d && h && !h.proj && a !== d && a.state === 'attack' && a.move && a.move.duOn && !d.juggle && !d.kJug && d.state !== 'knock' && (d.x - a.x) * a.move.duDir < 0) return null; // (already behind him)
  return base.apply(this, arguments); }; }
{ const base = resetFighter; resetFighter = function () { duPair = null; return base.apply(this, arguments); }; }
