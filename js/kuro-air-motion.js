'use strict';
/* Poses for Kuro's new air techniques (spec-kuro-air.js). Loaded after kuro-motion.js (kmDef, kmLimit). Each move has a wind-up and a blow pose per hit;
   the engine blends wind-up -> blow (kuroSeqPose) and his hit area follows the striking limb (limb-boxes.js) where the move does not set its own box. */
(() => {
  // Rat Kunai Rain: a tucked hang in the air, one hand then the other whipping a kunai out
  kmDef('km_kuW',  { t: 10, c: 12, hd: -10, tw: -26, pt: -10, a: [150, 230, -30, -10], l: [96, 128, 62, 118] });
  kmDef('km_kuT1', { t: 16, c: 4, hd: -12, tw: 26, pt: 12, a: [96, 86, -36, -12], l: [92, 124, 56, 116] });
  kmDef('km_kuW2', { t: 10, c: 12, hd: -10, tw: -26, pt: -10, a: [-30, -10, 150, 230], l: [96, 128, 62, 118] });
  kmDef('km_kuT2', { t: 16, c: 4, hd: -12, tw: 26, pt: 12, a: [-36, -12, 96, 86], l: [92, 124, 56, 116] });
  // Rabbit Triangle Kick: tuck, the rebound kick off their body, the back-flip tuck, the diving foot
  kmDef('km_trW',  { t: 16, c: 18, hd: -10, tw: -20, pt: -8, a: [40, 120, 40, 120], l: [120, 140, 100, 130] });
  kmDef('km_trK',  { t: -16, c: -6, hd: 6, tw: 22, pt: 14, a: [76, 54, -80, -50], l: [100, 96, -30, -60] });
  kmDef('km_trB',  { t: -26, c: 22, hd: 12, tw: 0, pt: 0, a: [112, 150, 100, 150], l: [132, 150, 112, 140] });
  kmDef('km_trD',  { t: 40, c: -6, hd: -30, tw: 28, pt: 16, a: [52, 40, -60, -30], l: [72, 62, -10, -42] });
  // Horse Back Kick: turn the back to them, then the leg thrown out level while the body leans away
  kmDef('km_bkW',  { t: 24, c: 22, hd: 26, tw: 70, pt: 54, a: [30, 70, 20, 60], l: [72, 12, -30, -60] });
  kmDef('km_bkK',  { t: -38, c: -4, hd: 26, tw: 80, pt: 62, a: [-52, -22, -72, -30], l: [102, 100, -30, -52] });
  // Sheep Clone Assault: he stays in the air and gestures while the clones strike (front, behind, above)
  kmDef('km_clW',  { t: 12, c: 10, hd: -10, tw: -10, pt: -4, a: [70, 150, 60, 150], l: [84, 112, 62, 122] });
  kmDef('km_clW2', { t: 8, c: 8, hd: -14, tw: -8, pt: -4, a: [150, 170, 140, 160], l: [84, 112, 62, 122] });
  kmDef('km_clF',  { t: 22, c: 4, hd: -12, tw: 22, pt: 10, a: [92, 94, -50, -20], l: [76, 104, 40, 112] });
  kmDef('km_clB',  { t: 6, c: 4, hd: -12, tw: -30, pt: -10, a: [-76, -34, 84, 90], l: [76, 104, 40, 112] });
  kmDef('km_clA',  { t: 8, c: 2, hd: -26, tw: 0, pt: 0, a: [168, 176, 40, 70], l: [76, 104, 40, 112] });
  // Tiger Claw Descent: claws raised, then raked down across the body, left, right, both
  kmDef('km_cwW',  { t: -8, c: 4, hd: -22, tw: -20, pt: -8, a: [150, 160, 142, 152], l: [72, 100, 40, 90] });
  kmDef('km_cwA',  { t: 34, c: -4, hd: -28, tw: 26, pt: 12, a: [64, 28, 140, 150], l: [62, 54, 0, -30] });
  kmDef('km_cwB',  { t: 36, c: -4, hd: -28, tw: 24, pt: 12, a: [140, 150, 58, 22], l: [58, 50, 2, -32] });
  kmDef('km_cwC',  { t: 42, c: -8, hd: -32, tw: 30, pt: 14, a: [46, 14, 44, 12], l: [64, 56, -4, -36] });
  for (const n of ['km_kuW', 'km_kuT1', 'km_kuW2', 'km_kuT2', 'km_trW', 'km_trK', 'km_trB', 'km_trD', 'km_bkW', 'km_bkK', 'km_clW', 'km_clW2', 'km_clF', 'km_clB', 'km_clA', 'km_cwW', 'km_cwA', 'km_cwB', 'km_cwC']) Object.assign(POSES[n], kmLimit(POSES[n]));
})();
