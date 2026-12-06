'use strict';
/* How each fighter built from the frame data page (spec-data.js) plays its moves (spec-engine.js reads this).
   Numbers never live here: frames, hit areas, damage, guard and hit values all come from the page. This only says, per move:
   which game move slot it is, whether it keeps the game's own animation ('old': the original technique's motion, the page's hits on top),
   is a projectile ('shot'), a parry ('parry') or a hit sequence built from poses ('seq': go = how it approaches — dash, leap, vanish, bat,
   step, air — and one pose per hit, cycled), and the poses for the normals (wind = the coil / gather before the strike).
   Strings: the page's string commands and the ids of their follow-up hits (hits after the first; the first is the normal itself). */
const SPEC_CFG = {
  // ---------------- Kuro (ninja): the zodiac ninja, ninjutsu kamae ----------------
  ninja: {
    idle: 'kuIdle', crouch: 'kuCrouch', aura: '170,110,255', power: ['SHADOW CLONE', '影分身の術'],
    normals: { U: { pose: 'kU', wind: 'kuCoil' }, J: { pose: 'kJ', wind: 'kuCoilK' }, I: { pose: 'kI', wind: 'kuCoil' }, K: { pose: 'kK', wind: 'kuCoilK' },
      dU: { pose: 'kdU', wind: 'kuCoilLow' }, dJ: { pose: 'kdJ', wind: 'kuCoilLow' }, dI: { pose: 'kdI', wind: 'kuCoilLow' }, dK: { pose: 'kdK', wind: 'kuCoilLow' } },
    air: { p0: { pose: 'kap0G', poseA: 'kap0A', wind: 'kuAjC' }, k0: { pose: 'kak0G', poseA: 'kak0A', wind: 'kuAkC' }, p1: { pose: 'kap1G', poseA: 'kap1A', wind: 'kuAhW' }, k1: { pose: 'kak1G', poseA: 'kak1A', wind: 'kuAeW' } },
    strings: { 'U, U, U': ['n2', 'n3'], 'U, I': ['nL'], 'U, U, K': ['n2', 'nD'], 'I, I': ['kPass'], 'K, K': ['kFlip'] },
    stringPose: { n2: ['kuCoil', 'kJab2'], n3: ['kuCoil', 'kThrust'], nL: ['kuCoilLow', 'kRise'], nD: ['kuCoilLow', 'kSweep2'], kPass: ['slashW', 'kPassCut'], kFlip: ['tuck', 'kFlipHeel'] },
    tech: {
      '← → + U': { id: 'moonTempest', slot: 'bf:lp', mode: 'shot' },
      '← → + I': { id: 'fullMoon', slot: 'bf:hp', mode: 'shot' }, // (1.7.1: Full Moon Tempest is back — the tall, slow moon from the floor up; it costs half a bar)
      '→ → + U': { id: 'shadowCharge', slot: 'fP', mode: 'seq', go: 'dash', goPose: 'dash' }, // (dashes in like → → + J, at the same pace: spec-kuro-tech.js; the page's rising-fang pose for the hit)
      '→ → + I': { id: 'swordSlash', slot: 'fPH', mode: 'old' },
      '→ → + J': { id: 'cloneStrike', slot: 'fK', mode: 'seq', go: 'dash', goPose: 'dash', noPage: true, poses: ['kHeel'], winds: ['kHeelW'] }, // (his own charging ox kick, now a heel drop from above: spec-kuro-tech.js)
      '→ → + K': { id: 'teleKick', slot: 'fKH', mode: 'old', boxes: [[8, 70, -15, 25], [25, 70, 50, 70]] }, // (the dive's box rides the kicking foot, as on the page)
      '← ← + U': { id: 'kuroParry', slot: 'bP', mode: 'parry', counter: 'kuroCounter', poses: ['kPalm', 'kElbow', 'kThrust'], winds: ['palmW', 'kPalm', 'slashW'] },
      '← ← + I': { id: 'fireballs', slot: 'bPH', mode: 'shot' },
      '← ← + J': { id: 'vanishSlide', slot: 'bK', mode: 'old' },
      '← ← + K': { id: 'vanishDrop', slot: 'bKH', mode: 'old', boxes: [[8, 70, -15, 25], [25, 70, 90, 120]] },
      '(in air) → → + I': { id: 'kFallMoon', mode: 'seq', go: 'air', air: 'swoop', noPage: true, boxes: [[0, 82, -50, 60]], poses: ['kuSwoop'], winds: ['kuSwoopW'], plainMid: true }, // (the monkey swoop: dives down at them, the kunai slashing ahead and below)
      '(in air) ← ← + K': { id: 'kMoonWheel', mode: 'seq', go: 'air', air: 'flip', travel: 110, noPage: true, poses: ['kFlipHeel'], winds: ['tuck'], boxes: [[5, 88, -40, 55]] }, // (the bird wheel: a forward somersault, the heel down in front — K, K's heel)
    },
    supers: {
      'Punch + Kick': { id: 'kLv1', go: 'step', poses: ['kPalm', 'kKnee', 'kBurst'], winds: ['palmW', 'kneeW', 'blastW'], knee: 1 },
      '← ← + Punch + Kick': { id: 'kLv2', go: 'dash', goPose: 'dash', poses: ['kRush', 'kElbow', 'kU', 'kJab2', 'kFin'], winds: ['jabW', 'kPalm', 'kuCoil', 'kuCoil', 'uppercutW'] },
      '(in air) ← ← + Punch + Kick': { id: 'kLv2Air', go: 'air', air: 'dive', poses: ['kaJ', 'kaI', 'kThrust', 'kFin'], winds: ['jump', 'jump', 'slashW', 'uppercutW'] },
      '→ → + Punch + Kick': { id: 'kLv3', go: 'dash', goPose: 'dash', clones: [2, 5, 8],
        poses: ['kRush', 'kdI', 'kI', 'kJ', 'kFlipHeel', 'kSweep2', 'kK', 'kPalm', 'kRise', 'kaK', 'kdU', 'kFin'], winds: ['jabW', 'kuCoilLow', 'slashW', 'kuCoilK', 'tuck', 'kuCoilLow', 'kuCoilK', 'palmW', 'kuCoilLow', 'jump', 'kuCoilLow', 'uppercutW'] },
      '(in air) → → + Punch + Kick': { id: 'kLv3Air', go: 'air', air: 'float', clones: [2, 5, 8],
        poses: ['kaU', 'kaI', 'kaK', 'kaJ', 'kaU', 'kaI', 'kaK', 'kaJ', 'kaU', 'kaI', 'kaK', 'kFin'] },
    },
  },
  // ---------------- Tetsu (brawler): Bajiquan qi master ----------------
  brawler: {
    idle: 'teIdle', crouch: 'teCrouch', aura: '255,215,90', power: ['SUPER SAIYAN', 'スーパーサイヤ'],
    normals: { U: { pose: 'teU', wind: 'teUW' }, J: { pose: 'teJ', wind: 'teGathL' }, I: { pose: 'teI', wind: 'teGath' }, K: { pose: 'teK', wind: 'teGath' },
      dU: { pose: 'ted_U', wind: 'teCpG' }, dJ: { pose: 'ted_J', wind: 'teCpG' }, dI: { pose: 'ted_I', wind: 'teDPW', inv: [0, 12] }, dK: { pose: 'ted_K', wind: 'teSwpC' } },
    air: { p0: { pose: 'teap0G', poseA: 'teap0A', wind: 'teAjC' }, k0: { pose: 'teak0G', poseA: 'teak0A', wind: 'teAkC' }, p1: { pose: 'teap1G', poseA: 'teap1A', wind: 'teAhW' }, k1: { pose: 'teak1G', poseA: 'teak1A', wind: 'kuAeW' } }, meteor: ['kuMeteorC', 'kuMeteor'],
    strings: { 'U, I': ['tUp'], 'K, K': ['tAxe2'] },
    stringPose: { tUp: ['teDPW', 'teUp'], tAxe2: ['teGath', 'teAxe2'] },
    tech: {
      '← → + U': { id: 'qiBlast', slot: 'bf:lp', mode: 'shot' },
      '→ → + U': { id: 'meteorFist', slot: 'fP', mode: 'old' },
      '→ → + I': { id: 'tDrivePalm', slot: 'fPH', mode: 'seq', go: 'dash', travel: 340, dsp: 14, goPose: 'teChopRun', poses: ['teChop'], winds: ['teChopW'], armor: [6, 21] },
      '→ → + K': { id: 'shoulder', slot: 'fKH', mode: 'old', armor: [6, 21] },
      '← ← + U': { id: 'tParry', slot: 'bP', mode: 'parry', counter: 'tCounter', base: 'pushParry', poses: ['teDPalm', 'teStompP', 'teKao'], winds: ['teGath', 'teGathL', 'teGath'] },
      '← ← + I': { id: 'tQiWave', slot: 'bPH', mode: 'shot', base: 'qiBlast', wave: true },
      '← ← + K': { id: 'tornado', slot: 'bKH', mode: 'old', armor: [4, 24] },
      '(in air) → → + I': { id: 'tFallHammer', mode: 'seq', go: 'air', air: 'drop', boxes: [[30, 80, 40, 90], [30, 80, 50, 70]], poses: ['teAh', 'teCpS'], winds: ['teAhW', 'crouch'] },
      '(in air) ← ← + K': { id: 'tCycloneAir', mode: 'seq', go: 'air', air: 'wheel', travel: 100, poses: ['kuWheel', 'kuAeD'], winds: ['teTuck', 'kuAeW'], boxes: [[20, 75, 40, 100], [30, 80, -10, 40]] },
    },
    supers: {
      'Punch + Kick': { id: 'tLv1', go: 'step', poses: ['teL1a', 'kKnee', 'teL1c'], winds: ['teGath', 'kneeW', 'teKameC'], knee: 1 },
      '← ← + Punch + Kick': { id: 'tLv2', go: 'dash', travel: 340, goPose: 'teDash', poses: ['teL2a', 'teL2b', 'teL2a', 'teL2b', 'teL2c'], winds: ['teGathL', 'teGath', 'teGathL', 'teGath', 'teDPW'] },
      '(in air) ← ← + Punch + Kick': { id: 'tLv2Air', go: 'air', air: 'dive', poses: ['teAk', 'teAkD', 'teCpS', 'teDP'], winds: ['teAkC', 'teAkC', 'teCpG', 'teDPW'] },
      '→ → + Punch + Kick': { id: 'tLv3', go: 'dash', travel: 340, goPose: 'teDash', poses: ['teL3a', 'teL3b', 'teL3a', 'teL3b', 'teL3c', 'teL3a', 'teL3b', 'teL3a', 'teL3b', 'teL3c', 'teL3a', 'teL3f'],
        winds: ['teGathL', 'teGath', 'teGathL', 'teGath', 'teGath', 'teGathL', 'teGath', 'teGathL', 'teGath', 'teGath', 'teGathL', 'teKameC'] },
      '(in air) → → + Punch + Kick': { id: 'tLv3Air', go: 'air', air: 'float', poses: ['teAj', 'teAh', 'teAk', 'teAj', 'teAh', 'teAk', 'teAj', 'teAh', 'teAk', 'teAj', 'teAh', 'teKame'] },
    },
    clear: { hitPlus: 0, counterStun: null, armor: 0, spLow: null, spUp: null },
  },
  // ---------------- Mei (staff): the long staff, the golden cloud — her own staff animations kept ----------------
  staff: {
    aura: '255,210,90', power: ['GOLDEN CLOUD', '金斗雲'],
    normals: { dI: { inv: [0, 13] } },
    air: { p0: { pose: 'meAirD', poseA: 'meAir', wind: 'meAirW' }, k0: { pose: 'meAirD', poseA: 'meAir', wind: 'meAirW' }, p1: { pose: 'meAirHD', poseA: 'meAirH', wind: 'meAirHW' }, k1: { pose: 'meDrop', poseA: 'meDrop', wind: 'meDropW' } }, // (the page's staff air poses: her staff is aimed at the box as it strikes)
    strings: { 'U, I': ['mUp'], 'K, K': ['mSwing2'] },
    stringPose: { mUp: ['staffLowW', 'staffSwingUp'], mSwing2: ['slamW', 'staffSlam'] },
    tech: {
      '← → + U': { id: 'staffThrow', slot: 'bf:lp', mode: 'shot' },
      '← → + I': { id: 'staffWhirl', slot: 'bf:hp', mode: 'shot' }, // (the staff thrown from low, curving up like an uppercut)
      '→ → + U': { id: 'mCloudRush', slot: 'fP', mode: 'seq', go: 'dash', goPose: 'cloudSit', poses: ['staffSweep', 'staffFloorPoke'], winds: ['staffLowW', 'staffLowW'] },
      '→ → + I': { id: 'mLunge', slot: 'fPH', mode: 'seq', go: 'dash', goPose: 'thrustW', poses: ['thrust'], winds: ['thrustW'] },
      '→ → + K': { id: 'mCloudDive', slot: 'fKH', mode: 'seq', go: 'leap', floor: true, goPose: 'cloudSit', poses: ['staffSlamAir', 'staffSlam'], winds: ['slamWAir', 'slamW'] },
      '← ← + U': { id: 'mParry', slot: 'bP', mode: 'parry', counter: 'mCounter', base: 'pushParry', parryPose: 'staffWhirl', poses: ['staffJab', 'thrust', 'staffSwing'], winds: ['staffJabW', 'thrustW', 'staffSwingW'] },
      '← ← + K': { id: 'mCloudUpper', slot: 'bKH', mode: 'seq', go: 'dash', goPose: 'cloudSit', poses: ['staffRise', 'staffUp'], winds: ['cloudSit', 'staffSwingUp'], inv: [3, 16] },
      '(in air) → → + I': { id: 'mVault', mode: 'seq', go: 'air', air: 'drop', boxes: [[30, 80, 40, 90], [30, 80, 50, 70]], poses: ['meDrop', 'meCrDown'], winds: ['meDropW', 'crouch'] },
      '(in air) ← ← + K': { id: 'mCloudHop', mode: 'seq', go: 'air', air: 'wheel', travel: 100, poses: ['meSpin', 'meDrop'], winds: ['meAirW', 'meDropW'], boxes: [[20, 75, 40, 100], [30, 80, -10, 40]] },
    },
    supers: {
      'Punch + Kick': { id: 'mLv1', go: 'step', poses: ['thrust', 'airStaffWhirl', 'staffSlam'], winds: ['thrustW', 'staffWhirl', 'slamW'] },
      '← ← + Punch + Kick': { id: 'mLv2', go: 'dash', goPose: 'cloudSit', poses: ['thrust', 'staffJab', 'thrust', 'staffJab', 'staffSwingUp'], winds: ['thrustW', 'staffJabW', 'thrustW', 'staffJabW', 'staffLowW'] },
      '(in air) ← ← + Punch + Kick': { id: 'mLv2Air', go: 'air', air: 'dive', poses: ['airStaffJab', 'airStaffSwing', 'staffSlam', 'staffUp'], winds: ['airStaff', 'airStaff', 'slamW', 'staffSwingUp'] },
      '→ → + Punch + Kick': { id: 'mLv3', go: 'dash', goPose: 'cloudSit', poses: ['staffJab', 'staffSwing', 'thrust', 'staffSweep', 'staffJab', 'staffSwing', 'thrust', 'staffSweep', 'staffJab', 'staffSwing', 'thrust', 'staffRise'] },
      '(in air) → → + Punch + Kick': { id: 'mLv3Air', go: 'air', air: 'float', poses: ['airStaffJab', 'airStaffSwing', 'airStaffWhirl', 'airStaffDown', 'airStaffJab', 'airStaffSwing', 'airStaffWhirl', 'airStaffDown', 'airStaffJab', 'airStaffSwing', 'airStaffWhirl', 'staffRise'] },
    },
    clear: { antiAir: 0, reachAdd: 0, recPlus: 0, slowTech: 0, pushMul: 1.9, guardDmgMul: 1, spLow: null, spUp: null }, // (pushMul: her blows push them back out to staff range, on a hit and on a guard)
  },
};
// Mei reaches further than the page (on request): every staff hit's far edge (the tip) is MEI_REACH px further out — normals, jump attacks,
// strings, techniques and supers; the staff is drawn out to it (spec-engine.js aims its tip at the far edge)
const MEI_REACH = 70;
{ const far = a => { if (Array.isArray(a) && a.length === 4) a[1] += MEI_REACH; };
  for (const r of SPEC_DATA.staff) if (r.c !== '↓ + Punch + Kick') for (const h of r.hits) { far(h.a); far(h.aa); } // (the tackle is her body, not the staff)
  for (const t of Object.values(SPEC_CFG.staff.tech || {})) for (const b of t.boxes || []) far(b); }
// Tetsu's extra strings (rows added in spec-kuro-tech.js): U, U, K · J, I · I, I
Object.assign(SPEC_CFG.brawler.strings, { 'U, U, K': ['tJab2', 'tStamp'], 'J, I': ['tKickPalm'], 'I, I': ['tElbow'] });
Object.assign(SPEC_CFG.brawler.strings, { 'U, U, U': ['tJab2', 'tJab3'], 'U, U, I': ['tJab2', 'tUp2'] }); // (1.7.1: every fighter has U, U, U / U, U, I / U, U, K)
Object.assign(SPEC_CFG.brawler.stringPose, { tJab3: ['pt_tGathL', 'pt_tStompP_r22_0'], tUp2: SPEC_CFG.brawler.stringPose.tUp });
Object.assign(SPEC_CFG.ninja.strings, { 'U, U, I': ['n2', 'nL2'] }); Object.assign(SPEC_CFG.ninja.stringPose, { nL2: SPEC_CFG.ninja.stringPose.nL });
Object.assign(SPEC_CFG.staff.strings, { 'U, U, U': ['mJab2', 'mJab3'], 'U, U, I': ['mJab2', 'mUp2'], 'U, U, K': ['mJab2', 'mRam'] });
Object.assign(SPEC_CFG.ninja.strings, { 'J, J': ['nJ2'], 'J, K': ['nJK'], 'J, J, K': ['nJ2', 'nJK2'] }); Object.assign(SPEC_CFG.ninja.stringPose, { nJ2: ['kuCoilK', 'kJ'], nJK: ['kuCoilK', 'kK'], nJK2: ['kuCoilK', 'kK'] });
Object.assign(SPEC_CFG.brawler.strings, { 'J, J': ['tJ2'], 'J, K': ['tJK'], 'J, J, K': ['tJ2', 'tJK2'] }); Object.assign(SPEC_CFG.brawler.stringPose, { tJ2: ['teGathL', 'teJ'], tJK: ['teGath', 'teK'], tJK2: ['teGath', 'teK'] });
Object.assign(SPEC_CFG.staff.strings, { 'J, J': ['mJ2'], 'J, K': ['mJK'], 'J, J, K': ['mJ2', 'mJK2'] }); Object.assign(SPEC_CFG.staff.stringPose, { mJ2: ['staffSwingW', 'staffSwing'], mJK: ['slamW', 'staffSlam'], mJK2: ['slamW', 'staffSlam'] });
Object.assign(SPEC_CFG.staff.stringPose, { mJab2: ['staffJabW', 'staffJab'], mJab3: ['staffLowW', 'staffLowThrust'], mUp2: SPEC_CFG.staff.stringPose.mUp, mRam: ['slamW', 'staffSlam'] });
Object.assign(SPEC_CFG.brawler.stringPose, { tJab2: ['pt_tGathL', 'pt_tStompP_r22_0'], tStamp: ['pt_tGathL', 'pt_tStampK_r1_0'], tKickPalm: ['pt_tGath', 'pt_tDPalm_r2_0'], tElbow: ['teGath', 'teKao'] });
// Mei's J and K (on request): the page draws them exactly like U and I; here they go backward — she leans in, then pulls her body back
// as the staff's butt end drives into them (spec-engine.js: MEI_BUTT turns the staff round for them)
Object.assign(POSES, {
  pm_buttW: { t: 16, a1u: 60, a1l: 100, a2u: 50, a2l: 110, l1u: 60, l1l: -10, l2u: -20, l2l: -50 },
  pm_butt: { t: -14, a1u: 100, a1l: 80, a2u: 95, a2l: 85, l1u: 40, l1l: -4, l2u: -28, l2l: -78 },
  pm_buttK: { t: -20, a1u: 110, a1l: 70, a2u: 100, a2l: 80, l1u: 50, l1l: -8, l2u: -22, l2l: -84 } });
PAGE_POSES.staff.J = [['pm_buttW', 'pm_butt']];
PAGE_POSES.staff.K = [['pm_mb_cresc', 'pm_buttK']];
// P + K: the desperation tackle (spec-kuro-tech.js) in place of the Lv1 super — a dash in, shoulder first
// its animation: sinks low, shoulder down (tkSet), charges in bent double (tkDash), then throws the whole body in, shoulder and arms first (tkHit)
Object.assign(POSES, {
  tkSet: { t: 34, a1u: 10, a1l: 120, a2u: -15, a2l: 110, l1u: 62, l1l: -58, l2u: -18, l2l: -96 },
  tkDash: { t: 46, a1u: 25, a1l: 105, a2u: -30, a2l: 80, l1u: 78, l1l: -30, l2u: -48, l2l: -88 },
  tkHit: { t: 56, a1u: 75, a1l: 80, a2u: 55, a2l: 95, l1u: 70, l1l: -6, l2u: -62, l2l: -30 } });
for (const [k, id] of [['ninja', 'kTackle'], ['brawler', 'tTackle'], ['staff', 'mTackle']])
  { delete SPEC_CFG[k].supers['Punch + Kick']; SPEC_CFG[k].supers['↓ + Punch + Kick'] = { id, tackle: true, go: 'dash', goPose: 'tkDash', noPage: true, poses: ['tkHit'], winds: ['tkDash'] }; }
// Kuro's monkey swoop (in air → → + I): drawn back, kunai high; then diving, body pitched forward, the blade slashing down ahead
Object.assign(POSES, {
  kuSwoopW: { t: 10, a1u: 165, a1l: 195, a2u: 60, a2l: 120, l1u: 105, l1l: -15, l2u: 60, l2l: -70 },
  kuSwoop: { t: 40, a1u: 70, a1l: 35, a2u: 20, a2l: 80, l1u: 40, l1l: -40, l2u: -40, l2l: -90 } });
