'use strict';
/* Tetsu's three new air techniques (1.7.15). Loaded after spec-kuro-air.js and before spec-engine.js (which builds the moves from these rows and
   from SPEC_CFG.brawler.tech below). The carry + the wall smash are in js/tetsu-wall.js.
   Command         | move                              | hits                                   | what it does
   air → → + U     | Qi Push Palm   (気掌押し)          | 1 mid, 10F                              | pushes a juggled opponent 140 px on, he flies with them
   air → → + J     | Rush Kick      (突進蹴り)          | 2 mid, 12F then +6F                     | carries them 80 px per kick (160 px)
   air ← ← + I     | Wall Smash Palm (壁砕き掌)         | 1 mid, 14F                              | drives them 330 px sideways; into a wall = WALL SMASH
   Every hit is active for 8 frames (min-active rule). */
{
  const D = SPEC_DATA.brawler, add = r => { if (!D.some(x => x.c === r.c)) D.push(r); };
  add({ c: '(in air) → → + U', nm: 'Qi Push Palm', hits: [
    { l: 'Qi Push Palm', h: 'mid', su: 10, ac: 8, rc: 14, g: -6, ht: 10, a: [30, 120, 40, 110], dm: 40, cx: 'air' }] });
  add({ c: '(in air) → → + J', nm: 'Rush Kick', hits: [
    { l: 'Rush Kick 1', h: 'mid', su: 12, ac: 8, a: [28, 110, 10, 80], dm: 25 },
    { l: 'Rush Kick 2', h: 'mid', su: 6, ac: 8, rc: 16, g: -10, ht: 10, a: [28, 110, 10, 80], dm: 35, cx: 'air' }] });
  add({ c: '(in air) ← ← + I', nm: 'Wall Smash Palm', hits: [
    { l: 'Wall Smash Palm', h: 'mid', su: 14, ac: 8, rc: 18, g: -14, ht: 'hit:kd', a: [30, 130, 30, 120], dm: 70 }] });
}
Object.assign(SPEC_CFG.brawler.tech, {
  '(in air) → → + U': { id: 'tPushPalm', mode: 'seq', go: 'air', air: 'stay', noPage: true, poses: ['tsPush'], winds: ['tsPushW'] },
  '(in air) → → + J': { id: 'tRushKick', mode: 'seq', go: 'air', air: 'stay', noPage: true, poses: ['tsRush1', 'tsRush2'], winds: ['tsRushW', 'tsRushW2'] },
  '(in air) ← ← + I': { id: 'tWallPalm', mode: 'seq', go: 'air', air: 'stay', noPage: true, poses: ['tsSmash'], winds: ['tsSmashW'] },
});
// poses (t torso lean, a1/a2 arms, l1/l2 legs, upper / lower: 0 down, 90 forward, 180 up)
Object.assign(POSES, {
  tsPushW:  { t: -6, a1u: 30, a1l: 150, a2u: 40, a2l: 150, l1u: 96, l1l: 20, l2u: 50, l2l: -30 },   // palms drawn back at the hip, knees tucked
  tsPush:   { t: 22, a1u: 92, a1l: 92, a2u: 84, a2l: 90, l1u: 100, l1l: 16, l2u: 40, l2l: -40 },    // both palms thrust straight forward
  tsRushW:  { t: -14, a1u: 50, a1l: 120, a2u: 30, a2l: 130, l1u: 130, l1l: 150, l2u: 20, l2l: -50 }, // the lead knee pulled up
  tsRush1:  { t: -18, a1u: 40, a1l: 100, a2u: 70, a2l: 110, l1u: 98, l1l: 94, l2u: 40, l2l: -40 },  // front kick, leg level
  tsRushW2: { t: -26, a1u: 40, a1l: 110, a2u: 60, a2l: 120, l1u: 40, l1l: 120, l2u: 130, l2l: 150 }, // the other knee up
  tsRush2:  { t: -30, a1u: 60, a1l: 110, a2u: 50, a2l: 100, l1u: 20, l1l: -10, l2u: 100, l2l: 96 },  // second kick, other leg
  tsCycloneW: { t: 16, a1u: 70, a1l: 100, a2u: 50, a2l: 110, l1u: 125, l1l: 20, l2u: 70, l2l: -50 },   // Cyclone Air Kick wind-up: coiled, fists in guard, knee drawn high
  tsCyclone:  { t: -22, a1u: 125, a1l: 150, a2u: -60, a2l: -30, l1u: 92, l1l: 92, l2u: 25, l2l: -45 },     // leg whipped straight and level, arms flung wide, leaning back into the spin
  tsSmashW: { t: -12, a1u: 20, a1l: 160, a2u: 30, a2l: 160, l1u: 70, l1l: 10, l2u: 20, l2l: -50 },   // both hands loaded behind the shoulder
  tsSmash:  { t: 36, a1u: 100, a1l: 96, a2u: 94, a2l: 90, l1u: -20, l1l: -40, l2u: -34, l2l: -60 },  // flying level, both palms driven forward
});
// Iron Elbow (I, I): its old "wall splat" (a relaunch that counted as a lift) is now the WALL SMASH of js/tetsu-wall.js
{ const r = SPEC_DATA.brawler.find(x => x.c === 'I, I'); if (r) for (const h of r.hits) if (typeof h.ht === 'string') h.ht = h.ht.replace('wall splat', 'wall smash'); }
