'use strict';
/* ================= Mirai (1.7.14, owner: "remove the hearts, and every air attack has armor") =================
   The three hearts (a barrier that took one hit while she attacked in the air) are gone: no hearts under the life bar, no 'BARRIER!'.
   Instead EVERY attack she makes in the air is armored for the whole blow (jump normals and air techniques, not supers/grabs): one hit is absorbed
   (85 % damage, guard meter cost, `armorCost`), then it is a normal hit; with the guard meter empty there is no armor. Air TECHNIQUES also pay the
   armor use cost (js/armor-rules.js `armorProbe`); jump normals do not. */
const MR_NOARM = ['mrHeelDive', 'mrPlunge', 'mrBackJet']; // (1.7.16, owner: in-air → → + J, → → + K and ← ← + J have no armor)
{ const base = hasArmor; hasArmor = function (f) {
  const mv = f && f.key === 'mirai' && isSpec(f) && f.state === 'attack' && f.move;
  if (mv && f.y > 0 && !mv.super && !mv.parry && !mv.noArmor && !MR_NOARM.includes(mv.id) && !mv.kGrab && !mv.kTackle && !mv.kPower) return (f.armorHits || 0) < 1 && !(f.guardOutT > 0) && f.guard > 0;
  return base.apply(this, arguments); }; }
/* Mirai's blows wear the guard meter down 40 % less (1.7.16, owner: "make Mirai's attacks cost less guard meter"; same `guardDmgMul` as Mei). */
CHARS.mirai.guardDmgMul = 0.6;

/* Mirai's air attacks (1.7.16, owner: "every in-air attack has less than -10 on guard and always more than +8 on hit"): counted from the moment she is FREE
   after landing (an air move ends at the landing, and most of them hover and then fall). The guarder / the victim in plain hit-stun is re-set every frame to
   (her frames until free) + MR_AIR_BLK (-8 on guard) / MR_AIR_HIT (+10 on a hit). Knockdowns, launches and juggles keep their own rules (no hit-stun to set). */
const MR_AIR_BLK = -6, MR_AIR_HIT = 12, MR_LAND_F = 3;
function mrAirOk(a, h) { if (a && a.key === 'mirai' && isSpec(a) && a.y > 0 && a.state === 'jump' && h && h.proj) return true; /* (her air shot lands after the move ended, while she is still falling) */ const mv = a && a.key === 'mirai' && isSpec(a) && a.state === 'attack' && a.move; return !!mv && (a.y > 0 || mv.air || mv.id === 'mrPlunge') && !mv.super && !mv.parry && !mv.kGrab && !mv.kTackle && !mv.kPower && !mv.noAdv && mv.id !== 'mrUpper'; }
function mrFall(y, vy, g) { let n = 0; while ((y > 0 || vy > 0) && n < 300) { vy -= g; y += vy; n++; if (y <= 0) break; } return n; }
function mrLeft(a) { // frames until she can act again
  if (a.state === 'attack' && a.move) { const mv = a.move; return Math.max(0, mv.startup + (mv.active || 0) + mv.recovery - a.mf) + (a.y > 0 ? mrFall(a.y, 0, G * (a.jumpG || 1)) : 0) + MR_LAND_F; }
  if (a.state === 'jump') return mrFall(a.y, a.vy, G * (a.jumpG || 1)) + MR_LAND_F;
  if (a.state === 'land') return Math.max(0, MR_LAND_F - (a.mrLandN || 0));
  return 0; }
{ const base = applyHit; applyHit = function (a, d, h) {
  const air = mrAirOk(a, h), r = base.apply(this, arguments);
  if (air && ((r === 'block' && d.state === 'blockstun') || (r === 'hit' && d.state === 'hitstun'))) d.mrAirAdv = { src: a, adv: r === 'block' ? (a.move && a.move.id === 'mrPlunge' ? -2 : MR_AIR_BLK) : MR_AIR_HIT, st: d.state };
  return r; }; }
{ const base = update; update = function (f, o) {
  const r = base.apply(this, arguments);
  if (f && f.key === 'mirai') {
    f.mrLandN = f.state === 'land' ? (f.mrLandN || 0) + 1 : 0;
    const m = o && o.mrAirAdv;
    if (m && m.src === f) { if (o.state === m.st && f.state !== 'stand' && f.state !== 'walk') o.stun = (o.st || 0) + Math.max(1, mrLeft(f) + m.adv + (m.st === 'hitstun' ? o.ctrPlus || 0 : 0)); else o.mrAirAdv = null; } }
  return r; }; }

/* Mirai → → + K Jet Charge (1.7.16, owner: a ground dash charge like the air → → + U that carries them up; she ends in the air, heavy minus on guard, armor):
   once the charge has hit or been guarded she rises on the jets for 12F (her recovery is played in the air). */
{ const base = update; update = function (f, o, inp) { const mv = f && f.key === 'mirai' && f.state === 'attack' && f.move;
  if (mv && mv.id === 'mrUpper') { if (f.mf <= 1) { f.mrRiseN = 0; f.mrRiseOn = false; }
    if (f.hitConnected && !f.mrRiseOn) f.mrRiseOn = true;
    if (f.hitCount >= (mv.multi || 1) && f.lastResult === 'hit' && !f.mrCut) { f.mrCut = true; mv.airFollow = true; mv.active = Math.max(0, f.mf - mv.startup); mv.recovery = 0; /* (1.7.16, owner: a juggle that lands leaves 0 recovery: after the last hit she is free in the air at once) */ } if (f.mf <= 1) f.mrCut = false; }
  if (f && f.key === 'mirai' && f.mrRiseOn && (f.mrRiseN || 0) < 14 && (f.state === 'attack' || f.state === 'jump')) { f.mrRiseN = (f.mrRiseN || 0) + 1; f.vy = Math.max(f.vy, 14); }
  else if (f && f.key === 'mirai' && f.mrRiseN >= 14) f.mrRiseOn = false;
  return base.apply(this, arguments); }; }

/* Jet Plunge (air → → + K) recovers fast (1.7.16, owner: "faster recovery on the whip and the guard, less punishable"): the move's own clock ran on while she was still falling,
   so after a low jump she sat 38-65F on the floor. Now the blow's window opens the frame she lands (9 active, 15 recovery), whatever height she dived from. */
{ const base = update; update = function (f, o, inp) { const mv = f && f.key === 'mirai' && f.state === 'attack' && f.move;
  if (mv && mv.id === 'mrPlunge') { if (f.mf <= 1) f.mrPlungeLanded = false;
    if (!f.mrPlungeLanded && f.y <= 0 && f.mf > 3) { f.mrPlungeLanded = true; mv.startup = f.mf; mv.active = 9; mv.recovery = 15; } if (f.mrPlungeLanded && f.y <= 0) f.vy = 0; /* (the dive's own speed must not hop her back up after the move) */ }
  return base.apply(this, arguments); }; }
