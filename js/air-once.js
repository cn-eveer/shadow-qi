'use strict';
/* ================= Air techniques end (1.8.4, owner: 'please check other as well') =================
   Every fighter: the same air technique only once per jump. (Mei's Cloud Kick Dive went on 6 or 7 times in one jump while it kept hitting.)
   Miles: every run in the air left him free to attack again, also on a miss or a guard, so he never had to come down.
   Now only a run that HIT goes on (AO_MAX attack runs per jump, as Kuro has); Air Flicker and Air Kick-off do no damage and can each be used once per jump.
   Missed or guarded: he falls and lands with AO_LAG frames of recovery. AO_ON = false switches it all off. (Mirai's own rules are in mirai-land.js.) */
let AO_ON = true; const AO_LAG = 15, AO_MAX = 3, AO_LAND = 3;
const aoMl = f => AO_ON && f && f.key === 'miles' && isSpec(f);
const aoRun = mv => mv && mv.kAirTech && mv.mlPlan && !mv.super && !mv.ut && !mv.mbRoute;
{ const base = kuroAirTechId; kuroAirTechId = function (f, inp) { const id = base.apply(this, arguments), A = f && f.aoUsed;
  if (!AO_ON || !id || !A || inp.sup) return id;
  if (A.includes(id)) return null;
  return aoMl(f) && ML[id] && !ML[id].nohit && A.filter(x => ML[x] && !ML[x].nohit).length >= AO_MAX ? null : id; }; }
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  if (AO_ON && f && mv) { f.aoLag = 0; if (f.y > 0 && mv.kAirTech && !mv.super) f.aoUsed = [...(f.aoUsed || []), mv.id]; }
  return r; }; }
// (guarded: the guarder is held for the landing recovery as well, so the guard numbers stay what they were)
{ const base = applyHit; applyHit = function (a, d) { const r = base.apply(this, arguments), mv = a && a.state === 'attack' && a.move;
  if (r === 'block' && aoMl(a) && aoRun(mv) && a.y > 0 && mv.mlPlan.Y[Math.min(mv.mlPlan.n - 1, mv.startup + mv.active + mv.recovery)] > 0 && d.state === 'blockstun') d.stun += AO_LAG - AO_LAND;
  return r; }; }
{ const base = endMove; endMove = function (f) { const mv = f && f.move, on = aoMl(f) && aoRun(mv) && !mv.mlMove && f.y > 0 && !(f.hitConnected && f.lastResult === 'hit');
  const r = base.apply(this, arguments);
  if (on && f.state === 'jump') { f.airAttacked = true; f.aoLag = AO_LAG; }
  return r; }; }
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments);
  if (!f) return r;
  if (f.y <= 0) { f.aoUsed = null;
    if (f.aoLag > 0 && ['land', 'stand', 'crouch', 'walk', 'guard'].includes(f.state)) { setState(f, 'land'); f.landT = f.aoLag; f.vx = 0; f.aoLag = 0; } }
  if (f.aoLag > 0 && ['hitstun', 'blockstun', 'knock', 'down', 'stunned', 'gbreak'].includes(f.state)) f.aoLag = 0;
  return r; }; }
{ const base = resetFighter; resetFighter = function (f) { const r = base.apply(this, arguments); if (f) { f.aoUsed = null; f.aoLag = 0; } return r; }; }
