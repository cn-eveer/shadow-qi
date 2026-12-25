'use strict';
/* ================= Mirai: her air techniques have a real recovery (1.8.4, owner: 'almost no recovery ... we can do → → + U in the air infinite times') =================
   Before, every air technique lifted her again and she could attack at once, up to 6 times (8 powered up), also after a miss or a guard.
   Now: only a technique that HIT lets her go on in the air, and never with the same technique twice in one jump. After a miss or a guard she has no more
   attack in this jump: she falls, and lands with ML_LAG frames of landing recovery (no guard, no attack). ML_AIR_ON = false switches it off. */
let ML_AIR_ON = true; const ML_LAG = 15;
const mlOn = f => ML_AIR_ON && f && f.key === 'mirai' && isSpec(f);
const mlHit = f => !!f.hitConnected && f.lastResult === 'hit';
{ const base = kuroAirTechId; kuroAirTechId = function (f, inp) { const id = base.apply(this, arguments); return id && mlOn(f) && !inp.sup && (f.mlUsed || []).includes(id) ? null : id; }; }
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments); if (mlOn(f) && f.y > 0 && mv && mv.kAirTech && !mv.super) { f.mlUsed = [...(f.mlUsed || []), mv.id]; f.mlLag = 0; } return r; }; }
{ const base = endMove; endMove = function (f) { const mv = f && f.move, on = mlOn(f) && mv && !mv.super && (mv.kAirTech || mv.airCatch) && f.y > 0, hit = on && mlHit(f), vy = on ? f.vy : 0;
  const r = base.apply(this, arguments);
  if (on && !hit && f.state === 'jump') { f.airAttacked = true; f.vy = Math.min(vy, 0); f.mlLag = ML_LAG; }
  return r; }; }
{ const base = update; update = function (f, o, inp) {
  if (!mlOn(f)) return base.apply(this, arguments);
  const mv = f.state === 'attack' && f.y > 0 && f.move, was = mv && !mv.super && mv.id !== 'mrPlunge' && (mv.kAirTech || mv.airCatch); // (Jet Plunge plays its own 15F on the floor)
  if (was) f.mlLag = mlHit(f) ? 0 : ML_LAG;
  const r = base.apply(this, arguments);
  if (was && f.move === mv && f.y <= 0 && !mlHit(f)) { f.y = 0; f.vy = 0; endMove(f); } // (she touched the floor while the technique was still playing: it ends there)
  if (f.y <= 0) { f.mlUsed = null;
    if (f.mlLag > 0 && ['land', 'stand', 'crouch', 'walk', 'guard'].includes(f.state)) { setState(f, 'land'); f.landT = f.mlLag; f.vx = 0; f.mlLag = 0; } }
  if (f.mlLag > 0 && ['hitstun', 'blockstun', 'knock', 'down', 'stunned', 'gbreak'].includes(f.state)) f.mlLag = 0;
  return r; }; }
{ const base = mrLeft; mrLeft = function (a) { const n = base.apply(this, arguments), mv = a.state === 'attack' && a.move;
  if (!mlOn(a)) return n;
  if (mv) return n + (mv.kAirTech && mv.id !== 'mrPlunge' && !mlHit(a) ? ML_LAG - MR_LAND_F : 0);
  if (a.state === 'jump') return n + (a.mlLag > 0 ? a.mlLag - MR_LAND_F : 0);
  if (a.state === 'land' && a.mlLag > 0) return a.mlLag;
  if (a.state === 'land' && a.landT > MR_LAND_F) return Math.max(0, a.landT - a.st);
  return n; }; }
