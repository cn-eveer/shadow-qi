'use strict';
/* ================= Mirai (1.7.14, owner: "remove the hearts, and every air attack has armor") =================
   The three hearts (a barrier that took one hit while she attacked in the air) are gone: no hearts under the life bar, no 'BARRIER!'.
   Instead EVERY attack she makes in the air is armored for the whole blow (jump normals and air techniques, not supers/grabs): one hit is absorbed
   (85 % damage, guard meter cost, `armorCost`), then it is a normal hit; with the guard meter empty there is no armor. Air TECHNIQUES also pay the
   armor use cost (js/armor-rules.js `armorProbe`); jump normals do not. */
{ const base = hasArmor; hasArmor = function (f) {
  const mv = f && f.key === 'mirai' && isSpec(f) && f.state === 'attack' && f.move;
  if (mv && f.y > 0 && !mv.super && !mv.parry && !mv.kGrab && !mv.kTackle && !mv.kPower) return (f.armorHits || 0) < 1 && !(f.guardOutT > 0) && f.guard > 0;
  return base.apply(this, arguments); }; }
/* Mirai's blows wear the guard meter down 40 % less (1.7.16, owner: "make Mirai's attacks cost less guard meter"; same `guardDmgMul` as Mei). */
CHARS.mirai.guardDmgMul = 0.6;
