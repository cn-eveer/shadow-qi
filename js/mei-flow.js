'use strict';
/* Mei's "Cloud Dragon Staff" refinement (1.7.16). Loaded after tetsu-air.js, before spec-engine.js (which builds her moves from SPEC_DATA.staff
   and SPEC_CFG.staff below). One mixed style: thrusts, spins, the plant-and-kick, the thrown staff, the parry-and-throw, the air game.
   Command            | move                          | change
   I, I, I            | Triple Dragon Thrust (三連龍突き) | NEW string: three thrusts, each a little further out, guard −16 after the last
   → → + K            | Cyclone Cartwheel (旋風蹴り)    | a ground dash into a cartwheel: kick, staff, staff — 3 hits, the last launches (was a 2-hit leap that knocked down)
   ← ← + U, then hit  | Whirling Guard → Cloud Toss    | the 3 counter blows are one throw (same total damage)
   → → + P + K        | Cloud Dragon Barrage (雲龍乱舞) | Lv3: six thrusts, five whirls, a rising dragon that launches (same 12 hits, same damage, 3 bars)
   (Hit boxes here are written as final numbers: spec-fighters.js added MEI_REACH to the old rows before this file loads. Adding it here made the string's 2nd thrust
    land from further out and the guard push then carried them past the 3rd: measured 2 of 3 on guard, so the boxes stay as they are.)
   Frames and damage of every other move are untouched. */
{
  const D = SPEC_DATA.staff, by = c => D.find(r => r.c === c), cl = h => JSON.parse(JSON.stringify(h));
  // ---- I, I, I ----
  if (!by('I, I, I')) {
    const first = { ...cl(by('I').hits[0]), rc: null, g: null, ht: null };
    D.push({ c: 'I, I, I', nm: 'Triple Dragon Thrust', hits: [first,
      { l: 'Dragon Thrust 2', h: 'mid', su: 12, ac: 4, a: [64, 158, 94, 118], st: 30, dm: 45, cx: 'super' },
      { l: 'Dragon Thrust 3', h: 'mid', su: 14, ac: 5, rc: 26, g: -16, ht: 4, a: [68, 166, 94, 118], st: 40, dm: 70, cx: 'super' }] });
    Object.assign(SPEC_CFG.staff.strings, { 'I, I, I': ['mI2', 'mI3'] });
    Object.assign(SPEC_CFG.staff.stringPose, { mI2: ['thrustW', 'thrust'], mI3: ['thrustW', 'staffJab'] });
  }
  // ---- → → + U: Cloud Rush is a body blow (1.8.4, the armor break: js/armor-break.js) ----
  { const r = by('→ → + U'); if (r) { for (const x of r.hits) { x.h = 'mid'; x.a = [15, 75, 62, 108]; } Object.assign(SPEC_CFG.staff.tech['→ → + U'], { poses: ['thrust', 'thrust'], winds: ['thrustW', 'thrustW'] }); } }
  // ---- → → + K: Cyclone Cartwheel ----
  { const r = by('→ → + K'); if (r) {
    r.nm = 'Cyclone Cartwheel';
    r.hits = [
      { l: 'Cartwheel Kick', h: 'mid', su: 22, ac: 8, a: [25, 70, 30, 110], dm: 30, tr: 250 },
      { l: 'Cartwheel Staff', h: 'mid', su: 9, ac: 8, a: [25, 90, 40, 120], dm: 30 },
      { l: 'Cyclone Launch', h: 'mid', su: 10, ac: 8, rc: 24, g: -19, ht: 'hit:launch', a: [25, 100, 40, 140], dm: 45, cx: 'super' }];
    Object.assign(SPEC_CFG.staff.tech['→ → + K'], { id: 'mCloudDive', mode: 'seq', go: 'dash', floor: false, goPose: 'cloudSit',
      poses: ['mcKick', 'mcSwing', 'staffRise'], winds: ['mcWind', 'mcWind2', 'staffSwingUp'] });
    delete SPEC_CFG.staff.tech['→ → + K'].floor;
    if (typeof MEI_SPRING !== 'undefined') delete MEI_SPRING.mCloudDive; // (no spring-up after it: she plays the move out, the launch is the reward)
  } }
  // cartwheel poses (1.7.16: the first version used the Lv3 vault pose, which swung the staff up and behind her and leaned her body into the target)
  Object.assign(POSES, {
    mcWind:  { t: 6, a1u: 150, a1l: 160, a2u: 140, a2l: 150, l1u: 60, l1l: -30, l2u: 20, l2l: -50 },   // staff overhead, the lead knee raised: the hands go over for the cartwheel
    mcKick:  { t: -22, a1u: 100, a1l: 96, a2u: 88, a2l: 92, l1u: 92, l1l: 90, l2u: -30, l2l: -26 },    // front kick, leg level, the staff held out in front
    mcWind2: { t: 20, a1u: 130, a1l: 110, a2u: 112, a2l: 100, l1u: 50, l1l: 0, l2u: -30, l2l: -30 },  // the staff drawn across for the second blow
    mcSwing: { t: 28, a1u: 88, a1l: 92, a2u: 76, a2l: 84, l1u: 60, l1l: 4, l2u: -36, l2l: -30 },      // the staff swung level through them
  });
  // ---- ← ← + U: the parry answers with one throw ----
  { const r = by('← ← + U'); if (r && r.hits.length > 2) { const H = r.hits, last = H[H.length - 1];
    r.hits = [H[0], { ...last, su: H[1].su, l: 'Cloud Toss', dm: H.slice(1).reduce((s, x) => s + (x.dm || 0), 0), ht: 'hit:kd' }];
    Object.assign(SPEC_CFG.staff.tech['← ← + U'], { poses: ['staffSlam'], winds: ['slamW'] }); } }
  // ---- → → + P + K: Cloud Dragon Barrage ----
  { const r = by('→ → + Punch + Kick'); if (r) { r.nm = 'Lv3 Super: Cloud Dragon Barrage';
    r.hits.forEach((h, i) => { h.l = i < 6 ? 'Dragon Thrust ' + (i + 1) : i < 11 ? 'Cloud Whirl ' + (i - 5) : 'Rising Dragon'; }); } }
  const air = by('(in air) → → + Punch + Kick'); if (air) air.hits.forEach((h, i) => { h.l = i < 6 ? 'Dragon Thrust ' + (i + 1) : i < 11 ? 'Cloud Whirl ' + (i - 5) : 'Rising Dragon'; });
  if (typeof SPEC !== 'undefined' && SPEC.staff && SPEC.staff.HT) Object.assign(SPEC.staff.HT, { 'Cartwheel Kick': 'ovh', 'Cartwheel Staff': 'ovh', 'Cyclone Launch': 'ovh' });
}
// Rising Staff (↓ + I) is the Rising Dragon: a golden dragon of cloud climbs along the staff through the active frames (look only; numbers untouched)
{ const base = update; update = function (f, o, inp) {
  const r = base.apply(this, arguments);
  const mv = f && f.key === 'staff' && f.state === 'attack' && f.move;
  if (mv && mv.label === 'Rising Staff' && f.mf >= mv.startup && f.mf <= mv.startup + mv.active + 8 && f.mf % 2 === 0) {
    const k = f.mf - mv.startup, x = f.x + f.facing * (30 + k * 5), y = GROUND - f.y - 50 - k * 14;
    parts.push({ type: 'aura', x, y, vx: f.facing * 0.6, vy: -1.4, life: 18, max: 18, r: 7 - Math.min(4, k * 0.3), col: '255,210,90' });
    parts.push({ type: 'smoke', x: x - f.facing * 10, y: y + 10, vx: -f.facing * 0.4, vy: -0.4, r: 8, vr: 0.4, life: 16, max: 16, col: '255,240,190' });
  }
  return r;
}; }

