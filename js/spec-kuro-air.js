'use strict';
/* Kuro's five new air techniques and the Rat barrage (1.7.14), from the approved table. Loaded after spec-balance.js (so the damage here is final, the
   balance pass does not touch it) and before spec-engine.js (which builds the moves from these rows and from SPEC_CFG.ninja.tech below).
   Command | move                                        | hits (heights)                                    | guard (whole move)
   air → → + U  Rat Kunai Rain      (鼠・苦無乱れ撃ち)    5 kunai at 12/16/20/24/28F, the 5th bursts         -12   上段(胴), 260 px
   air → → + J  Rabbit Triangle Kick (兎・三角蹴り)       rebound kick 上段(胴) 10F, back-flip dive 中段 +13F   -18
   air → → + K  Horse Back Kick      (馬・後ろ蹴り)       one blow 上段(胴) 14F, knockdown, long slide          -16
   air ← ← + U  Sheep Clone Assault  (羊・影分身連携)     front 上段(胴) 12F, behind 上段(胴) +10F, above 中段 +10F  -20
   air ← ← + I  Tiger Claw Descent   (虎・爪降ろし)       three 中段 claws 11F, +10F, +10F, knockdown              -22
   ← ← + U, U   Rat Barrage          (鼠・5連)            after the Wool Decoy catch: 5 thrusts, 6F then +8F each, cannot be guarded
   Every hit is active for 8 frames. The last hit of each air technique can be cancelled into another air technique on a hit (cx 'air'): that is how the routes chain. */
{
  const D = SPEC_DATA.ninja, add = r => { if (!D.some(x => x.c === r.c)) D.push(r); };
  const kunai = (i) => ({ l: 'Kunai Rain ' + (i + 1), h: 'mid', su: i ? 4 : 12, ac: 8, a: [30, 260, -75, 90], dm: 10 });
  add({ c: '(in air) → → + U', nm: 'Rat Kunai Rain', z: '子', hits: [kunai(0), kunai(1), kunai(2), kunai(3),
    { l: 'Kunai Rain Burst', h: 'mid', su: 4, ac: 8, rc: 24, g: -12, ht: 'hit:bounce', a: [30, 260, -75, 90], dm: 30, cx: 'air' }] });
  add({ c: '(in air) → → + J', nm: 'Rabbit Triangle Kick', z: '卯', hits: [
    { l: 'Rebound Kick', h: 'mid', su: 10, ac: 8, a: [28, 100, -35, 90], dm: 30 },
    { l: 'Back-flip Dive', h: 'mid', su: 13, ac: 8, rc: 14, g: -18, ht: 'hit:bounce', a: [20, 80, -50, 105], dm: 40, cx: 'air' }] });
  add({ c: '(in air) → → + K', nm: 'Horse Back Kick', z: '午', hits: [
    { l: 'Horse Back Kick', h: 'mid', su: 14, ac: 8, rc: 20, g: -16, ht: 'hit:kd', a: [30, 110, 0, 85], dm: 60, cx: 'air' }] });
  add({ c: '(in air) ← ← + U', nm: 'Sheep Clone Assault', z: '未', hits: [
    { l: 'Clone Strike (front)', h: 'mid', su: 12, ac: 8, a: [20, 100, -10, 100], dm: 20 },
    { l: 'Clone Strike (behind)', h: 'mid', su: 10, ac: 8, a: [40, 150, -10, 100], dm: 20 },
    { l: 'Clone Strike (above)', h: 'mid', su: 10, ac: 8, rc: 16, g: -20, ht: 'hit:bounce', a: [50, 140, -50, 100], dm: 40, cx: 'air' }] });
  add({ c: '(in air) ← ← + I', nm: 'Tiger Claw Descent', z: '寅', hits: [
    { l: 'Claw Descent 1', h: 'mid', su: 11, ac: 8, a: [20, 95, -45, 95], dm: 25 },
    { l: 'Claw Descent 2', h: 'mid', su: 10, ac: 8, a: [20, 95, -45, 95], dm: 25 },
    { l: 'Claw Descent 3', h: 'mid', su: 10, ac: 8, rc: 22, g: -22, ht: 'hit:kd', a: [20, 95, -45, 95], dm: 40 }] });
  // the Wool Decoy's counter when U is pressed during the parry (replaces the Ram Toss): five thrusts into the back of the one who was caught
  const rat = (i) => ({ l: 'Rat Barrage ' + (i + 1), h: 'high', su: i ? 8 : 6, ac: 8, a: [50, 94, 80, 118], dm: 14 });
  add({ c: '← ← + U, U', nm: 'Rat Barrage', z: '子', hits: [rat(0), rat(1), rat(2), rat(3), { ...rat(4), l: 'Rat Barrage 5', rc: 22, ht: 4 }] });
}
Object.assign(SPEC_CFG.ninja.tech, {
  '(in air) → → + U': { id: 'kKunaiRain', mode: 'seq', go: 'air', air: 'stay', noPage: true, poses: ['km_kuT1', 'km_kuT2'], winds: ['km_kuW', 'km_kuW2'] },
  '(in air) → → + J': { id: 'kTriKick', mode: 'seq', go: 'air', air: 'stay', noPage: true, poses: ['km_trK', 'km_trD'], winds: ['km_trW', 'km_trB'] },
  '(in air) → → + K': { id: 'kBackKick', mode: 'seq', go: 'air', air: 'stay', noPage: true, poses: ['km_bkK'], winds: ['km_bkW'] },
  '(in air) ← ← + U': { id: 'kCloneAssault', mode: 'seq', go: 'air', air: 'stay', noPage: true, poses: ['km_clF', 'km_clB', 'km_clA'], winds: ['km_clW', 'km_clW', 'km_clW2'] },
  '(in air) ← ← + I': { id: 'kClawDescent', mode: 'seq', go: 'air', air: 'stay', noPage: true, poses: ['km_cwA', 'km_cwB', 'km_cwC'], winds: ['km_cwW', 'km_cwW', 'km_cwW'] },
  '← ← + U, U': { id: 'kuroCounterRat', mode: 'seq', go: 'none', noPage: true, poses: ['kThrust', 'kJab2', 'kThrust', 'kJab2', 'kThrust'], winds: ['kuCoil', 'kuCoil', 'kuCoil', 'kuCoil', 'kuCoil'] },
});
// heights: the horizontal blows are 上段（胴）(a standing or a crouching guard stops them, nobody ducks them); the blows from above are 中段
{ const H = SPEC_DATA.ninja, T = (typeof HEIGHTS !== 'undefined' && HEIGHTS.ninja) || {};
  for (const l of ['Kunai Rain 1', 'Kunai Rain 2', 'Kunai Rain 3', 'Kunai Rain 4', 'Kunai Rain Burst', 'Rebound Kick', 'Horse Back Kick', 'Clone Strike (front)', 'Clone Strike (behind)']) { T[l] = 'mid'; if (typeof OVH_EXEMPT !== 'undefined') OVH_EXEMPT.add(l); }
  if (typeof OVH_EXEMPT !== 'undefined') for (const l of ['Rat Kunai Rain', 'Rabbit Triangle Kick', 'Horse Back Kick', 'Sheep Clone Assault']) OVH_EXEMPT.add(l); // (the engine looks the blow up by the move's name)
  for (const l of ['Back-flip Dive', 'Clone Strike (above)', 'Claw Descent 1', 'Claw Descent 2', 'Claw Descent 3']) T[l] = 'ovh';
  for (let i = 1; i <= 5; i++) T['Rat Barrage ' + i] = 'high'; T['Rat Barrage'] = 'high';
  // the clone blows come from other bodies, not from his limbs: their hit areas are set by hand
  if (typeof BODY_FIT !== 'undefined') BODY_FIT.skip = new RegExp(BODY_FIT.skip.source + '|Clone Assault|Clone Strike|Kunai Rain'); }
