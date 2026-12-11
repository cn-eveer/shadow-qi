'use strict';
/* ================= Kagura (カグラ, key: kagu) and Mirai (ミライ) =================
   Two new fighters built on the frame-data engine (spec-engine.js) like Kuro, Tetsu and Mei: every number is in a SPEC_DATA row, every animation in SPEC_CFG.
   This file is loaded just before spec-engine.js, which then builds both of them with the others. Their drawing is in new-draw.js.
   Kagura: a plain, formal wandering swordsman (rurouni) of the Hitō style (緋灯流). The katana rests in its scabbard; every attack draws it, and fire follows each cut.
     P + K  焔纏い Flame Mantle (1 bar, 10 s): the blade burns — every blow that lands sets them burning.
   Mirai: a kid otaku girl in a cat-ear hoodie, with gadget gauntlets and jet boots. Wind. She steers in the air (like Mei) and has a battery that fuels jets.
     P + K  フルブースト (1 bar, 20 s): the boots stay lit, her jumps go farther and higher, her hearts come back twice as fast.                                                               */
const NF = {
  shade: (hex, d) => { const v = parseInt(hex.slice(1), 16), c = x => Math.max(0, Math.min(255, x)); return '#' + ((1 << 24) | (c((v >> 16) + d) << 16) | (c(((v >> 8) & 255) + d) << 8) | c((v & 255) + d)).toString(16).slice(1); },
  hexA: (hex, a) => { const v = parseInt(hex.slice(1), 16); return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`; },
};
// a hit of a row: [name, height, 発生 su, 持続 ac, 硬直 rc, 硬直差 on guard g, 硬直差 on hit ht, area [near, far, bottom, top], damage dm, extras (st step-in, cx cancel, tr travel, ...)]
const NH = (l, h, su, ac, rc, g, ht, a, dm, x) => ({ l, h, su, ac, rc, g, ht, a, dm, ...(x || {}) });
// a later hit of a sequence (su counted from the previous hit): no 硬直 until the last
const NS = (l, h, su, ac, a, dm, x) => ({ l, h, su, ac, a, dm, ...(x || {}) });

/* ---------------------------------------------------------------- poses ---------------------------------------------------------------- */
// P(torso lean, front arm upper/lower, back arm upper/lower, front leg upper/lower, back leg upper/lower) — degrees, 0 = straight down, 90 = forward.
// Every pose here is their own: nobody else's stance, wind-up or strike is reused.
Object.assign(POSES, {
  // ---- Kagura: the blade rests in the scabbard (hand on the hilt); every attack draws it. Two hands on the hilt for the big cuts ----
  kgIdle: P(8, 14,52, 2,34, 20,-6, -22,-20), kgCrouch: P(40, 30,80, 20,60, ...CL),
  kgUW: P(2, -30,60, 0,40, 14,-4, -20,-14), kgU: P(22, 92,94, -30,-50, 40,6, -38,-22),                // Tip Thrust: one hand, the other thrown back
  kgJW: P(16, -20,30, -10,20, 24,-4, -24,-16), kgJ: P(44, 44,52, -40,-70, 56,-8, -44,-34),               // Shin Reap: from behind the hip, low across the shins
  kgIW: P(-6, 160,150, 150,140, 16,-2, -24,-14), kgI: P(30, 70,74, 60,68, 46,6, -36,-22),             // Kesa Cut: from overhead, down across the shoulder
  kgKW: P(-14, -50,-10, -60,20, 22,-2, -30,-10), kgK: P(26, 100,96, -60,-80, 58,4, -46,-30),                // Body Reap: from the rear hip, level through the body
  kgdU: P(42, 84,88, 40,70, ...CL), kgdJW: P(36, -10,40, 0,30, ...CL), kgdJ: P(38, 60,70, 50,64, ...CL),
  kgdIW: P(44, 30,50, 24,44, ...CL), kgdI: P(-12, 166,172, 10,40, 34,-16, -14,-30),                    // Rising Wind: up from the floor to the sky
  kgdKW: P(40, -20,20, -10,10, ...CL), kgdK: P(50, 62,70, 50,62, ...CL),
  kgAirU: P(20, 70,74, -20,-40, 30,-30, -10,-60), kgAirJ: P(10, 80,80, 60,70, 40,-20, -20,-50),
  kgAirIW: P(-10, 165,155, 155,145, 30,-20, 10,-50), kgAirI: P(36, 60,64, 52,58, 50,0, -20,-60), kgAirK: P(-10, 100,95, 85,90, 20,-40, -30,-70),
  kgRiseW: P(30, 40,50, 30,44, 30,-4, -30,-20), kgRise: P(-18, 176,180, 150,170, 44,-20, -30,-4),       // (U, I) the rising cut
  kgK2: P(48, 120,112, 100,104, 70,-6, -56,-40), kgRK: P(10, 128,140, -20,10, 40,0, -36,-18),            // (J, K) cut through · (I, I) the reverse kesa
  kgF1W: P(26, -10,30, 0,24, 30,-6, -30,-20), kgF1: P(30, 110,124, 96,112, 70,-20, -30,-70),            // 壱 Running Bonfire: a scoop along the floor
  kgIai: P(46, 34,70, -10,20, 64,-16, -52,-36), kgIaiCut: P(26, 96,92, -40,-60, 60,4, -50,-34),         // 弐 Drawn Fire: the running draw
  kgF3W: P(0, 150,120, 140,110, 20,0, -26,-14), kgF3a: P(34, 60,60, 50,54, 52,8, -40,-26), kgF3b: P(-4, 150,130, 136,118, 30,8, -40,-10), // 参 Layered Flames: down, then back up across it
  kgF4: P(62, 70,84, 56,76, 80,84, -10,-100),                                                          // 肆 Creeping Fire: a slide, the blade along the floor
  kgF5W: P(46, 20,40, 12,32, 60,-10, -30,-50), kgF5: P(-12, 172,176, 164,170, 40,-10, -10,-20),       // 伍 Fire Pillar
  kgParry: P(-10, 110,170, 70,150, 26,6, -34,-4), kgParryCut: P(36, 50,56, 38,48, 40,-12, -44,-36),    // 陸 Lantern Return: the blade upright before the face
  kgF7W: P(10, 120,60, 100,40, 20,0, -24,-12), kgF7a: P(4, 90,90, -80,-90, 24,0, -24,-12), kgF7b: P(40, 60,44, 48,36, 60,0, -30,-50), // 漆 Bonfire Moon: a full turn
  kgF8W: P(-6, -20,80, -30,60, 10,0, -30,-10), kgF8: P(52, 98,96, 56,104, 78,-8, -58,-42),              // 捌 Lingering Ember: back, then the long thrust
  kgF9Go: P(10, 150,160, 140,150, 60,-40, 20,-70), kgF9a: P(40, 60,60, 50,56, 50,-20, -10,-70), kgF9b: P(-6, 150,164, 138,152, 70,-40, 10,-60), // 玖 Leaping Spark
  kgF10W: P(0, 160,150, 150,140, 40,-30, 0,-60), kgF10: P(50, 60,62, 50,56, 30,-50, -30,-80), kgF10b: P(46, 50,54, 40,48, ...CL), // 拾 Dripping Fire: the dive
  kgF11W: P(60, 80,100, 70,90, 100,-20, 80,-40), kgF11: P(30, 66,70, 56,62, 60,10, -10,-50),          // 拾壱 Spark Turn
  kgSupW: P(-20, 176,150, 168,140, 30,10, -40,0), kgSup: P(46, 48,54, 40,46, 74,-30, -24,-84),         // 終 Thousand Lanterns: the last cut
  kgPower: P(-4, 110,165, 96,155, 14,0, -20,-10), kgWin: P(4, 40,60, -4,30, 12,0, -16,-8),
  kgNoto: P(20, 30,70, 10,50, 60,-40, -30,-90),                                                          // 奥義: the blade slides home
  kgTkSet: P(36, 12,54, 2,36, 40,-14, -36,-40), kgTkGo: P(44, 10,60, 0,40, 56,-10, -46,-30), kgTk: P(30, 70,100, 10,40, 60,0, -50,-34), // Hilt Ram: the pommel leads, the blade stays home
  // ---- Mirai: light on her feet, gauntlets up; every move is a gadget — the spring fist, the blaster, the fan, the boots' jets ----
  mrIdle: P(6, 60,150, 40,140, 16,-4, -20,-12), mrCrouch: P(34, 96,160, 20,120, ...CL),
  mrUW: P(-8, -30,100, 50,150, 16,-4, -24,-8), mrU: P(30, 100,96, -60,-20, 44,-8, -42,-26),               // Spring Punch
  mrJW: P(-4, 50,140, 30,130, 70,-30, -8,-4), mrJ: P(-10, 40,130, 10,110, 84,70, -8,-4),              // Snap Boot
  mrIW: P(-6, 40,160, 60,120, 12,-2, -22,-10), mrI: P(12, 90,90, 70,96, 30,2, -30,-16),               // Point Blaster: the other hand braces the cannon arm
  mrKW: P(10, 60,130, -20,40, 30,-60, -6,-2), mrK: P(-28, 30,100, -50,-20, 110,104, -10,-4),          // Booster Heel: the jet swings the leg round
  mrdU: P(52, 84,88, -30,30, ...CL), mrdJ: P(36, 40,150, 60,140, 72,86, 24,-92),
  mrdIW: P(46, 30,60, 40,70, ...CL), mrdI: P(-10, 160,170, 20,60, 24,-4, -26,-6),                    // Updraft Fan
  mrdK: P(-56, -30,-60, -50,-80, 86,88, 70,80),                                                       // Jet Slide: feet first
  mrAirU: P(24, 86,88, 30,140, 40,-30, -10,-60), mrAirJ: P(-6, 50,140, 30,130, 80,60, -20,-70),
  mrAirI: P(30, 50,52, 60,110, 30,-40, -20,-70), mrAirK: P(-6, 60,150, 40,140, 20,10, 10,-80),        // Dive Blaster · Rocket Stomp
  mrRkW: P(30, 50,140, 40,130, 40,-40, -40,-90), mrRk: P(40, 80,100, 20,60, 40,-40, -40,-90),         // Pocket Rocket: down on one knee, the pack fires
  mrVxW: P(-10, 150,120, 140,110, 14,-4, -26,-10), mrVx: P(26, 104,98, 72,80, 46,-4, -40,-26),             // Vortex Cannon: both palms
  mrGunW: P(-6, -20,70, -10,60, 18,-2, -28,-10), mrGunA: P(-6, 94,94, -10,100, 20,6, -30,-6), mrGunB: P(4, 10,110, 96,92, 26,0, -28,-14), mrGunC: P(-8, 92,92, 84,84, 22,10, -34,-8), // Rapid Blaster: one arm, the other, both
  mrJetW: P(20, 20,100, 0,80, 50,-30, -30,-60), mrJet: P(-62, -140,-150, -120,-140, 102,100, 60,20),  // Rocket Kick (old)
  mrJetLow: P(-84, -52,-60, -30,-40, 100,98, 70,40),  // Rocket Kick: flat out, the legs thrusting ahead
  mrUpperW: P(44, 30,70, 20,60, 70,-20, -20,-50), mrUpper: P(-10, 176,178, -20,40, 60,-30, -6,-4),    // Cyclone Lift
  mrParry: P(-2, 84,100, 60,130, 14,-2, -22,-12), mrParryShot: P(6, 100,96, -50,-80, 30,10, -40,-10),    // Holo Shield
  mrTyW: P(4, 70,110, 60,100, 16,-2, -22,-12), mrTy: P(30, 66,76, 56,66, 56,-10, -46,-36),              // Typhoon Core: wound up between the hands
  mrBackW: P(-14, 60,150, 40,140, 40,20, 10,-10), mrBack: P(40, -10,60, 20,120, 50,0, -44,-30),       // Reverse Thruster: the shoulder
  mrSpinW: P(16, 70,140, 50,130, 24,-20, -24,-20), mrSpinA: P(-34, 60,150, -60,-30, 104,98, -12,-4), mrSpinB: P(-30, -50,-20, 50,140, -12,-4, 106,100), // Propeller Kick
  mrRushW: P(30, 60,100, 40,90, 20,-30, -20,-60), mrRush: P(76, 98,100, 90,94, -50,-68, -64,-84),               // Jet Rush: flat out on the arm jets, the legs trailing
  mrMeteorW: P(10, -20,90, 20,120, 30,-40, -20,-70), mrMeteor: P(56, 96,98, -40,-70, 20,-40, -40,-80), // Meteor Punch
  mrLoopW: P(70, 60,120, 50,110, 110,-10, 90,-30), mrLoop: P(-20, 40,130, 20,120, 100,96, 40,-40),    // Loop Boost
  mrLoopM: P(176, 40,60, 30,50, 150,170, 130,160),                                                     // Loop Boost: upside down at the top of the loop
  mrDiveW: P(168, 150,170, 140,160, 130,150, 120,150), mrDive: P(-4, 110,90, 70,60, 4,-2, -26,70),     // Jet Heel Dive: a somersault, then the heel stamps straight down
  mrLiftW: P(30, 50,140, 40,130, 40,-30, -30,-60), mrLift: P(-30, 60,100, 30,70, 172,178, 16,8),     // Air Sky Lift: the leg thrown up on its jet
  mrSup1: P(12, 90,90, 60,100, 44,-8, -44,-28), mrSup2: P(24, 86,88, 58,98, 56,-14, -52,-34), mrSup3: P(-16, 100,96, 70,104, 24,6, -40,-10), // the cannon: braced, leaning in, the recoil
  mrPower: P(-4, 60,170, 50,160, 70,-30, -8,-4), mrWin: P(-8, 150,176, -30,60, 10,4, -40,-90),
  mrSky: P(30, 60,62, 56,58, 30,-30, -20,-60),                                                         // the cannon from the air: both arms down at them
  mrTkSet: P(40, -10,40, -20,30, 44,-16, -38,-42), mrTkGo: P(50, -30,40, -40,30, 60,-10, -50,-30), mrTk: P(46, 20,110, -40,20, 64,0, -52,-34), // Boost Tackle: the shoulder, the pack roaring
});

/* ---------------------------------------------------------------- the fighters ---------------------------------------------------------------- */
CHARS.kagu = {
  name: 'KAGURA', title: 'Wandering Samurai', nameJa: 'カグラ', titleJa: '流浪の侍', dmgMul: 1, scale: 1.02, walk: 2.9, back: 2.3, jumpX: 3.8, jumpV: 18, jugDmg: 1,
  pDmg: 1, kDmg: 1, pReach: 1, kReach: 1, chargeRate: 0.66, auraCol: '255,140,60', fxCol: '255,150,70',
  sp: {}, spBF: {}, sup: null,
  colors: { kimono: '#3d4d72', hakama: '#6c717c', obi: '#2b2b33', hair: '#2a1a14', trim: '#d9633a', flame: '#ff7a2e', saya: '#241a14', skin: '#e6c19b', tabi: '#ece6da' },
  meterCol: ['#e0572e', '#ffd08a'], bannerCol: 'rgba(200,70,30,.9)', idle: 'kgIdle', chargePose: 'kgPower', winPose: 'kgWin', atkCD: 8, recoverT: 9, hitFx: 'star',
};
Object.assign(CHARS.kagu, { altColors: { ...CHARS.kagu.colors, kimono: '#6a2d2d', hakama: '#2f3340', obi: '#d8c9a0', trim: '#9ad0ff', flame: '#6ab8ff', haori: '#1e1f27' } });
CHARS.mirai = {
  name: 'MIRAI', title: 'Gadget Girl', nameJa: 'ミライ', titleJa: 'ガジェット少女', dmgMul: 1, scale: 0.92, walk: 3.5, back: 3.0, jumpX: 4.6, jumpV: 19, jugDmg: 1, airSteer: true,
  pDmg: 1, kDmg: 1, pReach: 1, kReach: 1, chargeRate: 0.7, auraCol: '88,224,255', fxCol: '120,230,255',
  sp: {}, spBF: {}, sup: null,
  colors: { top: '#f0a8c8', bottom: '#3a3f6a', hair: '#5a3a8a', boot: '#e8eef7', glow: '#58e0ff', accent: '#ffe066', pack: '#2c3050', skin: '#f6d2b8', gauntlet: '#bcd0e6' },
  meterCol: ['#33b8e8', '#d4f6ff'], bannerCol: 'rgba(40,150,200,.9)', idle: 'mrIdle', chargePose: 'mrPower', winPose: 'mrWin', atkCD: 7, recoverT: 8, hitFx: 'star',
};
Object.assign(CHARS.mirai, { altColors: { ...CHARS.mirai.colors, top: '#7b5cff', bottom: '#ff7ac8', hair: '#ffd04a', glow: '#ff8cf0', accent: '#58e0ff' } });
CHARS.kagu.key = 'kagu'; CHARS.mirai.key = 'mirai';
GHOST_TINT.kagu = new Proxy({}, { get: () => '#ffb27a' }); GHOST_TINT.mirai = new Proxy({}, { get: () => '#9fefff' });
DEMO_VS.kagu = 'ninja'; DEMO_VS.mirai = 'ninja';

/* ---------------------------------------------------------------- Kagura: the move table ---------------------------------------------------------------- */
// His school is the Hitō style (緋灯流, "scarlet lantern"): eleven numbered forms and a final one. Every attack is a cut or a thrust of the katana.
SPEC_DATA.kagu = [
  // normals (the 1.7.1 numbers: U 17 · I 35 · J 22 · K 42)
  { c: 'U', nm: 'Tip Thrust', hits: [NH('Tip Thrust', 'high', 8, 2, 8, -2, 0, [46, 78, 92, 112], 18, { st: 12, cx: 'tech' })] },
  { c: 'J', nm: 'Shin Reap', hits: [NH('Shin Reap', 'mid', 7, 3, 9, -3, 0, [42, 84, 40, 76], 22, { st: 8, cx: 'tech' })] },
  { c: 'I', nm: 'Kesa Cut', hits: [NH('Kesa Cut', 'mid', 11, 4, 17, -10, 0, [55, 135, 86, 122], 38, { st: 10, cx: 'tech' })] },
  { c: 'K', nm: 'Body Reap', hits: [NH('Body Reap', 'mid', 9, 4, 16, -6, 1, [44, 100, 50, 100], 44, { st: 14, cx: 'tech' })] },
  { c: '↓ + U', nm: 'Low Thrust', hits: [NH('Low Thrust', 'low', 9, 2, 9, -7, 1, [50, 78, 10, 28], 15, { st: 10, cx: 'tech' })] },
  { c: '↓ + J', nm: 'Foot Cut', hits: [NH('Foot Cut', 'low', 10, 3, 11, -9, 1, [45, 95, 6, 24], 21, { st: 12, cx: 'tech' })] },
  { c: '↓ + I', nm: 'Rising Wind', hits: [NH('Rising Wind', 'high', 13, 6, 22, -15, 'hit:launch', [28, 70, 90, 160], 59, { st: 12, cx: 'super' })] },
  { c: '↓ + K', nm: 'Grass Reap', hits: [NH('Grass Reap', 'low', 9, 4, 18, -15, 1, [50, 110, 0, 22], 47, { st: 14 })] },
  // jump attacks
  { c: '(in air) U', nm: 'Air Thrust', hits: [NH('Air Thrust', 'mid', 8, 10, 4, 2, 10, [40, 75, 59, 75], 15, { aa: [40, 75, 42, 58], st: 0, cx: 'air', air: 36, ar: 6 })] },
  { c: '(in air) J', nm: 'Air Reap', hits: [NH('Air Reap', 'mid', 8, 12, 4, 2, 10, [30, 64, 56, 72], 15, { aa: [30, 64, 42, 58], st: 0, cx: 'air', air: 50, ar: 7 })] },
  { c: '(in air) I', nm: 'Helm Splitter', hits: [NH('Helm Splitter', 'mid', 11, 8, 4, 5, 12, [33, 105, 52, 70], 28, { aa: [33, 105, 41, 59], st: 0, cx: 'air', air: 34, ar: 10 })] },
  { c: '(in air) K', nm: 'Air Sweep', hits: [NH('Air Sweep', 'mid', 12, 8, 4, 6, 14, [28, 85, 54, 70], 30, { aa: [28, 85, 42, 58], st: 0, cx: 'air', air: 30, ar: 12 })] },
  // strings
  { c: 'U, I', nm: 'Thrust and Rising Cut', hits: [NH('Tip Thrust', 'high', 8, 2, null, null, null, [46, 78, 92, 112], 12, { st: 12, cx: 'tech' }), NH('Rising Cut', 'high', 15, 5, 24, -10, 'hit:launch', [30, 75, 95, 150], 50, { st: 8 })] },
  { c: 'J, K', nm: 'Double Reap', hits: [NH('Shin Reap', 'mid', 7, 3, null, null, null, [42, 84, 40, 76], 12, { st: 8, cx: 'tech' }), NH('Through Cut', 'mid', 14, 4, 20, -12, 'hit:kd', [44, 100, 50, 100], 52, { st: 12 })] },
  { c: 'I, I', nm: 'Kesa and Return', hits: [NH('Kesa Cut', 'mid', 11, 4, null, null, null, [55, 135, 86, 122], 22, { st: 10, cx: 'tech' }), NH('Reverse Kesa', 'mid', 15, 5, 20, -12, 'hit:kd', [55, 140, 70, 122], 48, { st: 6 })] },
  // the forms
  { c: '← → + U', nm: 'First Form: Running Bonfire', hits: [NH('First Form: Running Bonfire', 'mid', 22, 3, 25, -2, 2, null, 43, { p: 380 })] },
  { c: '→ → + U', nm: 'Second Form: Drawn Fire', hits: [NH('Second Form: Drawn Fire', 'mid', 22, 6, 32, -20, 'hit:kd', [20, 130, 70, 120], 82, { tr: 260 })] },
  { c: '→ → + I', nm: 'Third Form: Layered Flames', hits: [NS('Layered Flames 1', 'mid', 16, 3, [40, 120, 80, 120], 29, { tr: 120 }), NH('Layered Flames 2', 'mid', 10, 4, 26, -16, 'hit:kd', [40, 125, 60, 125], 49)] },
  { c: '→ → + J', nm: 'Fourth Form: Creeping Fire', hits: [NH('Fourth Form: Creeping Fire', 'low', 18, 8, 28, -20, 'hit:kd', [20, 110, 0, 30], 72, { tr: 220 })] },
  { c: '→ → + K', nm: 'Fifth Form: Fire Pillar', hits: [NH('Fifth Form: Fire Pillar', 'high', 14, 9, 34, -28, 'hit:launch', [25, 95, 60, 190], 87, { tr: 60 })] },
  { c: '← ← + U', nm: 'Sixth Form: Lantern Return', hits: [NH('Lantern Stance', null, 6, 24, 30, null, null, null, 0), NS('Sixth Form: Lantern Return', 'mid', 5, 5, [30, 110, 70, 125], 46, { })] },
  { c: '← ← + I', nm: 'Seventh Form: Bonfire Moon', hits: [NS('Bonfire Moon 1', 'mid', 14, 4, [10, 120, 70, 125], 32, { tr: 40 }), NH('Bonfire Moon 2', 'mid', 8, 5, 28, -18, 'hit:kd', [10, 125, 70, 125], 51)] },
  { c: '← ← + J', nm: 'Eighth Form: Lingering Ember', hits: [NH('Eighth Form: Lingering Ember', 'mid', 16, 5, 24, -14, 'hit:kd', [20, 100, 40, 100], 65, { tr: 100 })] },
  { c: '← ← + K', nm: 'Ninth Form: Leaping Spark', hits: [NS('Leaping Spark 1', 'mid', 22, 8, [25, 85, 50, 120], 37, { tr: 110 }), NH('Leaping Spark 2', 'high', 10, 7, 32, -22, 'hit:launch', [25, 95, 50, 150], 62)] },
  { c: '(in air) → → + I', nm: 'Tenth Form: Dripping Fire', hits: [NS('Dripping Fire (dive)', 'mid', 11, 14, [30, 90, 40, 80], 35, { air: 110, tr: 60 }), NH('Tenth Form: Dripping Fire', 'mid', 6, 9, 16, -12, 'hit:down', [30, 95, 40, 90], 46)] },
  { c: '(in air) ← ← + K', nm: 'Eleventh Form: Spark Turn', hits: [NS('Spark Turn (wheel)', 'mid', 15, 11, [20, 80, 40, 100], 32, { air: 120, tr: 100 }), NH('Eleventh Form: Spark Turn', 'mid', 4, 11, 19, -9, 'hit:bounce', [30, 85, 40, 80], 41, { cx: 'airsuper' })] },
  // supers: Lv2 (← ← + P + K, two bars)
  { c: '← ← + Punch + Kick', nm: 'Lv2 Super: Final Form: Thousand Lanterns', hits: [NS('Lantern Cut 1', null, 7, 7, [40, 120, 40, 125], 41, { tr: 200 }), NS('Lantern Cut 2', null, 12, 7, [40, 125, 40, 125], 41), NS('Lantern Cut 3', null, 12, 7, [40, 125, 40, 125], 41), NS('Lantern Cut 4', null, 12, 7, [40, 130, 40, 125], 41), NH('Ten Thousand Blossoms', null, 12, 7, 30, -20, 'hit:down', [40, 135, 40, 125], 82)] },
  // Lv3 (→ → + P + K, three bars), the air versions, and the guard-meter ram (↓ + P + K)
  { c: '(in air) ← ← + Punch + Kick', nm: 'Lv2 Super: Final Form: Thousand Lanterns (air)', hits: [NS('Falling Lantern 1', null, 7, 11, [20, 130, 40, 90], 49, { air: 60 }), NS('Falling Lantern 2', null, 12, 9, [20, 130, 40, 90], 49, { air: 60 }), NS('Landing Lantern', null, 12, 6, [20, 130, 40, 90], 49), NH('Blossom Landing', null, 12, 'until landing', 22, -18, 'hit:down', [20, 130, 40, 90], 98)] },
  { c: '→ → + Punch + Kick', nm: 'Lv3 Super: Secret Art: Twelve Lanterns', hits: [NS('Lantern 1', null, 9, 6, [30, 135, 50, 125], 30, { tr: 220 }), NS('Lantern 2', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 3', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 4', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 5', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 6', null, 11, 6, [30, 135, 50, 125], 30, { g: -40, gapBs: -6 }), NS('Lantern 7', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 8', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 9', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 10', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 11', null, 11, 6, [30, 135, 50, 125], 30), NH('Scarlet Sky', null, 13, 8, 40, -40, 'hit:launch', [15, 135, 95, 140], 61)] },
  { c: '(in air) → → + Punch + Kick', nm: 'Lv3 Super: Secret Art: Twelve Lanterns (air)', hits: [NS('Lantern 1', null, 9, 6, [30, 135, 50, 125], 30, { air: 60 }), NS('Lantern 2', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 3', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 4', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 5', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 6', null, 11, 6, [30, 135, 50, 125], 30, { g: -40, gapBs: -6 }), NS('Lantern 7', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 8', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 9', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 10', null, 11, 6, [30, 135, 50, 125], 30), NS('Lantern 11', null, 11, 6, [30, 135, 50, 125], 30), NH('Scarlet Sky', null, 13, 8, 40, -40, 'hit:launch', [15, 135, 95, 140], 61)] },
  { c: '↓ + Punch + Kick', nm: 'Hilt Ram', hits: [NH('Hilt Ram', 'mid', 16, 6, 26, -14, 'hit:launch', [30, 115, 60, 110], 60, { tr: 150, cx: null })] },
  { c: 'Punch + Kick', nm: 'Flame Mantle (power-up)', hits: [NH('Mantle Burst', null, 10, 8, 31, -24, 'hit:down · power-up', [50, 110, 80, 120], 40)] },
];

/* ---------------------------------------------------------------- Mirai: the move table ---------------------------------------------------------------- */
SPEC_DATA.mirai = [
  { c: 'U', nm: 'Clockwork Punch', hits: [NH('Clockwork Punch', 'high', 6, 2, 6, 0, 2, [46, 80, 92, 112], 17, { st: 12, cx: 'tech' })] },
  { c: 'J', nm: 'Jet Heel', hits: [NH('Jet Heel', 'mid', 5, 3, 6, -1, 2, [42, 82, 40, 76], 22, { st: 8, cx: 'tech' })] },
  { c: 'I', nm: 'Laser Baton', hits: [NH('Laser Baton', 'mid', 9, 4, 13, -7, 3, [50, 135, 84, 120], 35, { st: 8, cx: 'tech' })] },
  { c: 'K', nm: 'Roller Kick', hits: [NH('Roller Kick', 'mid', 7, 4, 12, -3, 4, [44, 100, 50, 100], 42, { st: 14, cx: 'tech' })] },
  { c: '↓ + U', nm: 'Mini Drone', hits: [NH('Mini Drone', 'low', 7, 2, 6, -5, 3, [50, 80, 10, 28], 15, { st: 10, cx: 'tech' })] },
  { c: '↓ + J', nm: 'Ankle Snap', hits: [NH('Ankle Snap', 'low', 8, 3, 8, -7, 3, [45, 92, 6, 24], 20, { st: 12, cx: 'tech' })] },
  { c: '↓ + I', nm: 'Heart Balloon', hits: [NH('Heart Balloon', 'high', 11, 6, 16, -11, 'hit:launch', [26, 66, 90, 165], 50, { st: 10, cx: 'super' })] },
  { c: '↓ + K', nm: 'Jet Slide', hits: [NH('Jet Slide', 'low', 7, 4, 13, -11, 5, [50, 110, 0, 22], 40, { st: 14 })] },
  { c: '(in air) U', nm: 'Air Baton', hits: [NH('Air Baton', 'mid', 6, 10, 4, 2, 10, [40, 75, 59, 75], 15, { aa: [40, 75, 42, 58], st: 0, cx: 'air', air: 36, ar: 6 })] },
  { c: '(in air) J', nm: 'Air Heel', hits: [NH('Air Heel', 'mid', 6, 12, 4, 2, 10, [30, 64, 56, 72], 15, { aa: [30, 64, 42, 58], st: 0, cx: 'air', air: 50, ar: 7 })] },
  { c: '(in air) I', nm: 'Jet Dive', hits: [NH('Jet Dive', 'mid', 9, 8, 4, 5, 12, [33, 105, 52, 70], 28, { aa: [33, 105, 41, 59], st: 0, cx: 'air', air: 34, ar: 10 })] },
  { c: '(in air) K', nm: 'Rocket Stomp', hits: [NH('Rocket Stomp', 'mid', 10, 8, 4, 6, 14, [28, 85, 54, 70], 30, { aa: [28, 85, 42, 58], st: 0, cx: 'air', air: 30, ar: 12 })] },
  { c: 'U, I', nm: 'Clockwork and Updraft', hits: [NH('Clockwork Punch', 'high', 6, 2, null, null, null, [46, 80, 92, 112], 12, { st: 12, cx: 'tech' }), NH('Updraft Burst', 'high', 13, 5, 24, -10, 'hit:launch', [30, 70, 95, 150], 46, { st: 8 })] },
  { c: 'J, K', nm: 'Heel and Booster', hits: [NH('Jet Heel', 'mid', 5, 3, null, null, null, [42, 82, 40, 76], 12, { st: 8, cx: 'tech' }), NH('Booster Finish', 'mid', 12, 4, 20, -12, 'hit:kd', [44, 100, 50, 100], 48, { st: 12 })] },
  { c: 'U, U, U', nm: 'Triple Clockwork', hits: [NH('Clockwork Punch', 'high', 6, 2, null, null, null, [46, 80, 92, 112], 10, { st: 12, cx: 'tech' }), NH('Clockwork Punch 2', 'high', 8, 2, null, null, null, [46, 80, 92, 112], 10, { st: 8 }), NH('Twin Blaster', 'high', 10, 3, 22, -9, 'hit:kd', [46, 110, 90, 118], 38, { st: 8 })] },
  { c: '← → + U', nm: 'Pocket Rocket', hits: [NH('Pocket Rocket', 'mid', 18, 3, 19, 2, 6, null, 33, { p: 400 })] },
  { c: '→ → + U', nm: 'Jet Knuckle', hits: [NH('Jet Knuckle', 'mid', 14, 3, 18, -6, 'hit:kd', [40, 105, 70, 125], 48, { tr: 200 })] },
  { c: '→ → + I', nm: 'Gatling Nail', hits: [NS('Gatling Nail 1', 'mid', 12, 2, [40, 125, 80, 120], 12, { tr: 60 }), NS('Gatling Nail 2', 'mid', 5, 2, [40, 125, 80, 120], 12), NS('Gatling Nail 3', 'mid', 5, 2, [40, 125, 80, 120], 12), NS('Gatling Nail 4', 'mid', 5, 2, [40, 125, 80, 120], 12), NH('Gatling Nail 5', 'mid', 5, 4, 22, -12, 'hit:kd', [40, 130, 80, 120], 26)] },
  { c: '→ → + J', nm: 'Rocket Kick', hits: [NH('Rocket Kick', 'mid', 14, 6, 22, -12, 'hit:kd', [10, 120, 20, 100], 58, { tr: 340 })] },
  { c: '→ → + K', nm: 'Sky Lift', hits: [NH('Sky Lift', 'high', 12, 9, 28, -22, 'hit:launch', [25, 95, 60, 190], 66, { tr: 60 })] },
  { c: '← ← + U', nm: 'Holo Shield', hits: [NH('Holo Shield (stance)', null, 6, 24, 26, null, null, null, 0), NS('Holo Shield', 'mid', 5, 5, [20, 110, 50, 140], 38, { })] },
  { c: '← ← + I', nm: 'Typhoon Core', hits: [NH('Typhoon Core', 'mid', 26, 8, 22, 6, 'hit:stun', null, 70, { p: 350 })] },
  { c: '← ← + J', nm: 'Drone Launcher', hits: [NH('Drone Launcher', 'mid', 16, 3, 20, -6, 'hit:stun', null, 36, { p: 380 })] },
  { c: '← ← + K', nm: 'Propeller Kick', hits: [NS('Propeller Kick 1', 'mid', 16, 6, [20, 90, 40, 110], 26, { tr: 30 }), NH('Propeller Kick 2', 'mid', 8, 7, 26, -16, 'hit:launch', [20, 95, 40, 140], 48)] },
  { c: '(in air) → → + I', nm: 'Meteor Punch', hits: [NS('Meteor Punch (dive)', 'mid', 9, 14, [0, 120, -260, 70], 34, { air: 110, tr: 0 }), NH('Meteor Punch', 'mid', 6, 9, 12, -8, 'hit:down', [0, 120, -260, 80], 46, { cx: 'air' })] },
  { c: '(in air) ← ← + K', nm: 'Loop Boost', hits: [NS('Loop Boost (loop)', 'high', 14, 8, [-30, 110, -60, 150], 24), NH('Loop Boost', 'mid', 4, 8, 16, -8, 'hit:bounce', [-100, 0, -50, 100], 36, { cx: 'air' })] },
  { c: '(in air) → → + U', nm: 'Jet Rush', hits: [NS('Jet Rush 1', 'mid', 8, 6, [30, 150, -40, 110], 22), NH('Jet Rush 2', 'mid', 6, 6, 14, -6, 4, [30, 150, -40, 110], 22, { cx: 'air' })] },
  { c: '(in air) → → + J', nm: 'Jet Heel Dive', hits: [NS('Jet Heel Dive (dive)', 'mid', 10, 12, [-25, 55, -90, 15], 14), NH('Jet Heel Dive', 'mid', 6, 6, 14, -6, 4, [-25, 55, -90, 15], 26, { cx: 'air' })] },
  { c: '(in air) → → + K', nm: 'Air Sky Lift', hits: [NH('Air Sky Lift', 'high', 11, 10, 18, -16, 'hit:launch', [-20, 80, 0, 190], 50, { cx: 'air' })] },
  { c: '(in air) ← ← + I', nm: 'Air Typhoon Core', hits: [NH('Air Typhoon Core', 'mid', 14, 4, 16, -6, 'hit:stun', null, 0, { cx: 'air' })] },
  { c: '(in air) ← ← + J', nm: 'Reverse Jet', hits: [NH('Reverse Jet', 'mid', 10, 6, 10, -2, 4, [20, 125, -80, 100], 24, { cx: 'air' })] },
  { c: '(in air) ← → + U', nm: 'Sky Flare', hits: [NH('Sky Flare', 'high', 9, 6, 12, -6, 'hit:launch', [20, 120, -240, 220], 28, { cx: 'air' })] },
  { c: '← ← + Punch + Kick', nm: 'Lv2 Super: Magical Beam', hits: [NS('Magic Shot 1', null, 7, 7, [40, 560, 40, 125], 40, { tr: 160 }), NS('Magic Shot 2', null, 12, 7, [40, 560, 40, 125], 40), NS('Magic Shot 3', null, 12, 7, [40, 560, 40, 125], 40), NS('Magic Shot 4', null, 12, 7, [40, 560, 40, 125], 40), NH('Magical Beam', null, 12, 7, 30, -20, 'hit:down', [40, 580, 30, 130], 80)] },
  { c: '(in air) ← ← + Punch + Kick', nm: 'Lv2 Super: Magical Beam (air)', hits: [NS('Sky Beam 1', null, 7, 11, [20, 150, 40, 90], 49, { air: 60 }), NS('Sky Beam 2', null, 12, 9, [20, 150, 40, 90], 49, { air: 60 }), NS('Sky Beam 3', null, 12, 6, [20, 150, 40, 90], 49), NH('Sky Beam Finish', null, 12, 'until landing', 22, -18, 'hit:down', [20, 150, 40, 90], 98)] },
  { c: '→ → + Punch + Kick', nm: 'Lv3 Super: Gadget Full Course', hits: [NS('Full Course 1', null, 8, 6, [30, 135, 50, 125], 30, { tr: 220 }), NS('Full Course 2', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 3', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 4', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 5', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 6', null, 11, 6, [30, 135, 50, 125], 30, { g: -40, gapBs: -6 }), NS('Full Course 7', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 8', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 9', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 10', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 11', null, 11, 6, [30, 135, 50, 125], 30), NH('Grand Cyclone', null, 13, 8, 40, -40, 'hit:launch', [15, 135, 95, 140], 61)] },
  { c: '(in air) → → + Punch + Kick', nm: 'Lv3 Super: Gadget Full Course (air)', hits: [NS('Full Course 1', null, 8, 6, [30, 135, 50, 125], 30, { air: 60 }), NS('Full Course 2', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 3', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 4', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 5', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 6', null, 11, 6, [30, 135, 50, 125], 30, { g: -40, gapBs: -6 }), NS('Full Course 7', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 8', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 9', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 10', null, 11, 6, [30, 135, 50, 125], 30), NS('Full Course 11', null, 11, 6, [30, 135, 50, 125], 30), NH('Grand Cyclone', null, 13, 8, 40, -40, 'hit:launch', [15, 135, 95, 140], 61)] },
  { c: '↓ + Punch + Kick', nm: 'Boost Tackle', hits: [NH('Boost Tackle', 'mid', 16, 6, 26, -14, 'hit:launch', [30, 115, 60, 110], 60, { tr: 150, cx: null })] },
  { c: 'Punch + Kick', nm: 'Full Boost (power-up)', hits: [NH('Full Boost', null, 10, 8, 31, -24, 'hit:down · power-up', [50, 110, 80, 120], 40)] },
];

/* ---------------------------------------------------------------- how each is played ---------------------------------------------------------------- */
SPEC_CFG.kagu = {
  idle: 'kgIdle', crouch: 'kgCrouch', aura: '255,130,50', power: ['FLAME MANTLE', '焔纏い'],
  normals: { U: { pose: 'kgU', wind: 'kgUW' }, J: { pose: 'kgJ', wind: 'kgJW' }, I: { pose: 'kgI', wind: 'kgIW' }, K: { pose: 'kgK', wind: 'kgKW' },
    dU: { pose: 'kgdU', wind: 'kgCrouch' }, dJ: { pose: 'kgdJ', wind: 'kgdJW' }, dI: { pose: 'kgdI', wind: 'kgdIW' }, dK: { pose: 'kgdK', wind: 'kgdKW' } },
  air: { p0: { pose: 'kgAirU', poseA: 'kgAirU', wind: 'kgF9Go' }, k0: { pose: 'kgAirJ', poseA: 'kgAirJ', wind: 'kgF9Go' }, p1: { pose: 'kgAirI', poseA: 'kgAirI', wind: 'kgAirIW' }, k1: { pose: 'kgAirK', poseA: 'kgAirK', wind: 'kgAirIW' } },
  strings: { 'U, I': ['kgS1'], 'J, K': ['kgS2'], 'I, I': ['kgS3'] },
  stringPose: { kgS1: ['kgRiseW', 'kgRise'], kgS2: ['kgKW', 'kgK2'], kgS3: ['kgI', 'kgRK'] },
  tech: {
    '← → + U': { id: 'kgFlame', slot: 'bf:lp', mode: 'shot' },
    '→ → + U': { id: 'kgSpark', slot: 'fP', mode: 'seq', go: 'dash', goPose: 'kgIai', dsp: 14, poses: ['kgIaiCut'], winds: ['kgIai'] },
    '→ → + I': { id: 'kgBlaze', slot: 'fPH', mode: 'seq', go: 'step', poses: ['kgF3a', 'kgF3b'], winds: ['kgF3W', 'kgF3a'] },
    '→ → + J': { id: 'kgSlide', slot: 'fK', mode: 'seq', go: 'dash', goPose: 'kgF4', dsp: 14, poses: ['kgF4'], winds: ['kgF4'] },
    '→ → + K': { id: 'kgRise', slot: 'fKH', mode: 'seq', go: 'dash', goPose: 'kgF5W', dsp: 9, poses: ['kgF5'], winds: ['kgF5W'] },
    '← ← + U': { id: 'kgParry', slot: 'bP', mode: 'parry', counter: 'kgCounter', base: 'pushParry', parryPose: 'kgParry', poses: ['kgParryCut'], winds: ['kgParry'] },
    '← ← + I': { id: 'kgWheel', slot: 'bPH', mode: 'seq', go: 'step', poses: ['kgF7a', 'kgF7b'], winds: ['kgF7W', 'kgF7a'] },
    '← ← + J': { id: 'kgHeel', slot: 'bK', mode: 'seq', go: 'backstep', poses: ['kgF8'], winds: ['kgF8W'] },
    '← ← + K': { id: 'kgMoon', slot: 'bKH', mode: 'seq', go: 'leap', goPose: 'kgF9Go', poses: ['kgF9a', 'kgF9b'], winds: ['kgF9Go', 'kgF5W'] },
    '(in air) → → + I': { id: 'kgFall', mode: 'seq', go: 'air', air: 'drop', poses: ['kgF10', 'kgF10b'], winds: ['kgF10W', 'kgF10'] },
    '(in air) ← ← + K': { id: 'kgHeelWheel', mode: 'seq', go: 'air', air: 'flip', travel: 110, poses: ['kgF11'], winds: ['kgF11W'] },
  },
  supers: {
    'Punch + Kick': { id: 'kgLv1', go: 'step', poses: ['kgSup'], winds: ['kgSupW'] },
    '← ← + Punch + Kick': { id: 'kgLv2', go: 'dash', goPose: 'kgIai', poses: ['kgIaiCut', 'kgF3b', 'kgF7a', 'kgF3a', 'kgSup'], winds: ['kgIai', 'kgF3a', 'kgF7W', 'kgF3W', 'kgSupW'] },
    '(in air) ← ← + Punch + Kick': { id: 'kgLv2Air', go: 'air', air: 'dive', poses: ['kgAirI', 'kgF10', 'kgF10b', 'kgSup'], winds: ['kgAirIW', 'kgF10W', 'kgF10', 'kgSupW'] },
    '→ → + Punch + Kick': { id: 'kgLv3', go: 'dash', goPose: 'kgIai',
      poses: ['kgIaiCut', 'kgRK', 'kgK', 'kgU', 'kgF3a', 'kgF3b', 'kgF7a', 'kgJ', 'kgdI', 'kgF8', 'kgF7b', 'kgNoto'], winds: ['kgIai', 'kgI', 'kgKW', 'kgUW', 'kgF3W', 'kgF3a', 'kgF7W', 'kgJW', 'kgdIW', 'kgF8W', 'kgF7a', 'kgSup'],
      hitMoves: [{}, { adv: 14 }, { adv: -10 }, { adv: 16 }, { hop: 20 }, { adv: -14 }, { adv: 18 }, { adv: 10 }, { hop: 30 }, { adv: -12 }, { adv: 16 }, { adv: -20 }] },
    '(in air) → → + Punch + Kick': { id: 'kgLv3Air', go: 'air', air: 'float', poses: ['kgAirU', 'kgAirJ', 'kgAirI', 'kgAirK', 'kgAirU', 'kgAirJ', 'kgAirI', 'kgAirK', 'kgAirU', 'kgAirJ', 'kgAirI', 'kgF9b'] },
    '↓ + Punch + Kick': { id: 'kgTackle', tackle: true, go: 'dash', goPose: 'kgTkGo', noPage: true, poses: ['kgTk'], winds: ['kgTkGo'] },
  },
};
/* ---- Kagura's cuts hit several times ----
   The blade passes THROUGH them: one cut lands two to five times (the same name, the same pose, one swing), the damage of the cut shared out between its hits.
   KG_HITS: for each technique and super, how many times each of its cuts lands. KG_MULTI: the same for the normals, the jump attacks and the strings' second cuts (see new-style.js). */
const KG_HITS = { '→ → + U': [3], '→ → + I': [2, 3], '→ → + J': [4], '→ → + K': [5], '← ← + U': [1, 3], '← ← + I': [3, 3], '← ← + J': [3], '← ← + K': [2, 3], '← ← + Punch + Kick': [2, 2, 2, 2, 1] };
// in the air a blow's timing carries him (a dive, a somersault): those cuts keep their one frame of contact, and their other hits follow by themselves two frames apart (new-style.js: kgEcho)
const KG_ECHO = { 'Dripping Fire (dive)': 2, 'Tenth Form: Dripping Fire': 2, 'Spark Turn (wheel)': 3, 'Eleventh Form: Spark Turn': 3, 'Falling Lantern 1': 2, 'Falling Lantern 2': 2, 'Landing Lantern': 2 };
const KG_MULTI = { 'Tip Thrust': 2, 'Shin Reap': 2, 'Kesa Cut': 3, 'Body Reap': 3, 'Low Thrust': 2, 'Foot Cut': 2, 'Rising Wind': 2, 'Grass Reap': 3,
  'Air Thrust': 2, 'Air Reap': 2, 'Helm Splitter': 3, 'Air Sweep': 3, 'Rising Cut': 2, 'Through Cut': 3, 'Reverse Kesa': 3 };
const KG_GAP = 2; // (frames between two hits of one cut)
// the same for Mirai: her gadgets land several times (MR_HITS: techniques and supers · MR_ECHO: in the air · MR_MULTI: the normals, the jump attacks, the strings' second blows)
const MR_HITS = { '→ → + J': [3], '→ → + K': [3], '← ← + U': [1, 2], '← ← + J': [2], '← ← + K': [2, 3], '← ← + Punch + Kick': [2, 2, 2, 2, 1] };
const MR_ECHO = { 'Meteor Punch (dive)': 2, 'Meteor Punch': 2, 'Loop Boost (loop)': 3, 'Loop Boost': 3, 'Sky Beam 1': 2, 'Sky Beam 2': 2, 'Sky Beam 3': 2 };
const MR_MULTI = { 'Clockwork Punch': 2, 'Jet Heel': 2, 'Laser Baton': 2, 'Roller Kick': 3, 'Mini Drone': 2, 'Ankle Snap': 2, 'Heart Balloon': 2, 'Jet Slide': 3,
  'Air Baton': 2, 'Air Heel': 2, 'Jet Dive': 3, 'Rocket Stomp': 2, 'Clockwork Punch 2': 2, 'Updraft Burst': 2, 'Booster Finish': 2, 'Twin Blaster': 3 };
const MH_ECHO = { kagu: KG_ECHO, mirai: MR_ECHO }, MH_MULTI = { kagu: KG_MULTI, mirai: MR_MULTI };
function mhSplit(key, HITS) { const spread = (arr, map, sub) => arr ? map.map(([i, q]) => q && sub ? sub(i) : arr[i % arr.length]) : arr;
  for (const r of SPEC_DATA[key]) { const counts = HITS[r.c]; if (!counts) continue; const hits = [], map = [];
    r.hits.forEach((h, i) => { const n = counts[i] || 1, per = Math.round((h.dm || 0) / n);
      for (let q = 0; q < n; q++) { const last = q === n - 1, s = { ...h, su: q ? KG_GAP : h.su, ac: last ? h.ac : KG_GAP, dm: last ? (h.dm || 0) - per * (n - 1) : per };
        if (!last) { delete s.rc; delete s.g; delete s.ht; delete s.cx; } if (q) { delete s.tr; delete s.st; } hits.push(s); map.push([i, q]); } });
    r.hits = hits;
    const t = (SPEC_CFG[key].tech || {})[r.c] || (SPEC_CFG[key].supers || {})[r.c]; if (!t) continue;
    const off = t.mode === 'parry' ? 1 : 0, m = map.filter(([i]) => i >= off).map(([i, q]) => [i - off, q]), poses = t.poses; // (a parry's poses are its answer's: the stance has its own)
    t.winds = spread(t.winds, m, i => poses[i % poses.length]); t.poses = spread(poses, m); // (a later hit of the same cut: he is already in the cut's pose)
    if (t.hitMoves) t.hitMoves = m.map(([i, q]) => q ? {} : t.hitMoves[i] || {}); } }
mhSplit('kagu', KG_HITS);

SPEC_CFG.mirai = {
  idle: 'mrIdle', crouch: 'mrCrouch', aura: '88,224,255', power: ['FULL BOOST', 'フルブースト'],
  normals: { U: { pose: 'mrU', wind: 'mrUW' }, J: { pose: 'mrJ', wind: 'mrJW' }, I: { pose: 'mrI', wind: 'mrIW' }, K: { pose: 'mrK', wind: 'mrKW' },
    dU: { pose: 'mrdU', wind: 'mrCrouch' }, dJ: { pose: 'mrdJ', wind: 'mrCrouch' }, dI: { pose: 'mrdI', wind: 'mrdIW' }, dK: { pose: 'mrdK', wind: 'mrCrouch' } },
  air: { p0: { pose: 'mrAirU', poseA: 'mrAirU', wind: 'mrLoopW' }, k0: { pose: 'mrAirJ', poseA: 'mrAirJ', wind: 'mrLoopW' }, p1: { pose: 'mrAirI', poseA: 'mrAirI', wind: 'mrMeteorW' }, k1: { pose: 'mrAirK', poseA: 'mrAirK', wind: 'mrLoopW' } },
  strings: { 'U, I': ['mrS1'], 'J, K': ['mrS2'], 'U, U, U': ['mrS3', 'mrS4'] },
  stringPose: { mrS1: ['mrdIW', 'mrdI'], mrS2: ['mrKW', 'mrK'], mrS3: ['mrGunW', 'mrGunB'], mrS4: ['mrGunW', 'mrGunC'] },
  tech: {
    '← → + U': { id: 'mrMissile', slot: 'bf:lp', mode: 'shot' },
    '→ → + U': { id: 'mrJetKnuckle', slot: 'fP', mode: 'seq', go: 'dash', goPose: 'mrGunW', dsp: 14, poses: ['mrGunA'], winds: ['mrGunW'] }, // (the arm's jet drives her in: → → is a rush of jets, ← ← the gadgets)
    '→ → + I': { id: 'mrBarrage', slot: 'fPH', mode: 'seq', go: 'step', travel: 120, poses: ['mrGunA', 'mrGunB', 'mrGunC'], winds: ['mrGunW', 'mrGunA', 'mrGunB'] },
    '→ → + J': { id: 'mrJetKick', slot: 'fK', mode: 'seq', go: 'dash', goPose: 'mrJetLow', dsp: 17, poses: ['mrJetLow'], winds: ['mrJetW'] }, // (flat out: her hurt box is low enough for a high blow to pass over)
    '→ → + K': { id: 'mrUpper', slot: 'fKH', mode: 'seq', go: 'dash', goPose: 'mrUpperW', dsp: 9, poses: ['mrUpper'], winds: ['mrUpperW'] },
    '← ← + U': { id: 'mrParry', slot: 'bP', mode: 'parry', counter: 'mrCounter', base: 'pushParry', parryPose: 'mrParry', poses: ['mrParryShot'], winds: ['mrParry'] },
    '← ← + I': { id: 'mrTyphoon', slot: 'bPH', mode: 'shot' },
    '← ← + J': { id: 'mrDrone', slot: 'bK', mode: 'shot' },
    '← ← + K': { id: 'mrMill', slot: 'bKH', mode: 'seq', go: 'step', poses: ['mrSpinA', 'mrSpinB'], winds: ['mrSpinW', 'mrSpinA'] },
    '(in air) → → + I': { id: 'mrAirDash', mode: 'seq', go: 'air', air: 'drop', dropX: 0, dropV: 20, poses: ['mrMeteor', 'mrMeteor'], winds: ['mrMeteorW', 'mrMeteor'] },
    '(in air) ← ← + K': { id: 'mrFlip', mode: 'seq', go: 'air', air: 'stay', glide: 11, glideFrom: 3, glideN: 18, cross: true, settle: 60, poses: ['mrLoopM', 'mrLoop'], winds: ['mrLoopW', 'mrLoopM'] }, // (a somersault OVER them: first the heel from above, then she lands behind them and kicks back)
    '(in air) → → + U': { id: 'mrJetRush', mode: 'seq', go: 'air', air: 'stay', glide: 12, glideFrom: 0, glideN: 18, settle: 40, poses: ['mrRush', 'mrRush'], winds: ['mrRushW', 'mrRush'] }, // (a long flat rush on the arm jets that comes down to their height on the way)
    '(in air) → → + J': { id: 'mrHeelDive', mode: 'seq', go: 'air', air: 'drop', dropHome: 9, dropV: 16, poses: ['mrDive', 'mrDive'], winds: ['mrDiveW', 'mrDive'] }, // (a somersault, then straight down on the heel jet)
    '(in air) → → + K': { id: 'mrAirLift', mode: 'seq', go: 'air', air: 'stay', climb: 7, climbFrom: 8, climbN: 14, poses: ['mrLift'], winds: ['mrLiftW'] }, // (a kick thrown up while she climbs straight up on the jets)
    '(in air) ← ← + I': { id: 'mrAirTy', mode: 'seq', go: 'air', air: 'stay', poses: ['mrTy'], winds: ['mrTyW'] }, // (she stops in the air and fires ONE whirlwind down at an angle: see the update below)
    '(in air) ← ← + J': { id: 'mrBackJet', mode: 'seq', go: 'air', air: 'stay', glide: -12, glideFrom: 8, glideN: 20, poses: ['mrBack'], winds: ['mrBackW'] }, // (the heel first, then the jets throw her far back)
    '(in air) ← → + U': { id: 'mrFlare', mode: 'seq', go: 'air', air: 'stay', poses: ['mrVx'], winds: ['mrVxW'] }, // (Sky Flare: the air anti-air)
  },
  supers: {
    'Punch + Kick': { id: 'mrLv1', go: 'step', poses: ['mrSup3'], winds: ['mrSup1'] },
    '← ← + Punch + Kick': { id: 'mrLv2', go: 'step', poses: ['mrSup3', 'mrSup3', 'mrSup3', 'mrSup3', 'mrSup3'], winds: ['mrSup1', 'mrSup1', 'mrSup1', 'mrSup1', 'mrSup2'] },
    '(in air) ← ← + Punch + Kick': { id: 'mrLv2Air', go: 'air', air: 'dive', poses: ['mrSky', 'mrSky', 'mrSky', 'mrSup3'], winds: ['mrMeteorW', 'mrSky', 'mrSky', 'mrSup2'] },
    '→ → + Punch + Kick': { id: 'mrLv3', go: 'dash', goPose: 'mrTkGo',
      poses: ['mrU', 'mrGunB', 'mrU', 'mrGunA', 'mrGunB', 'mrGunC', 'mrRk', 'mrRk', 'mrRk', 'mrK', 'mrSpinB', 'mrUpper'], winds: ['mrUW', 'mrGunW', 'mrUW', 'mrIW', 'mrGunA', 'mrGunB', 'mrRkW', 'mrRkW', 'mrRkW', 'mrKW', 'mrSpinA', 'mrUpperW'],
      hitMoves: [{}, { adv: 8 }, { adv: 8 }, { adv: -14 }, {}, {}, { adv: -10 }, {}, {}, { adv: 30 }, { adv: 10 }, { hop: 30 }] },
    '(in air) → → + Punch + Kick': { id: 'mrLv3Air', go: 'air', air: 'float', poses: ['mrAirU', 'mrAirI', 'mrAirJ', 'mrAirK', 'mrAirU', 'mrAirI', 'mrAirJ', 'mrAirK', 'mrAirU', 'mrAirI', 'mrAirJ', 'mrUpper'] },
    '↓ + Punch + Kick': { id: 'mrTackle', tackle: true, go: 'dash', goPose: 'mrTkGo', noPage: true, poses: ['mrTk'], winds: ['mrTkGo'] },
  },
};

mhSplit('mirai', MR_HITS);

/* ---------------------------------------------------------------- sample combos and Japanese names ---------------------------------------------------------------- */
const NF_COMBOS = {
  kagu: [
    { type: 'Links', n: 'Thrust into rising cut', tier: 'Short · medium', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }] },
    { type: 'Cancels', n: 'Kesa into Drawn Fire', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '→ → + U', k: 'tcancel' }] },
    { type: 'Cancels', n: 'Kesa into Layered Flames', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '→ → + I', k: 'tcancel' }] },
    { type: 'Cancels', n: 'Kesa into Bonfire Moon', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '← ← + I', k: 'tcancel' }] },
    { type: 'Juggles', n: 'Rising Wind, Kesa', tier: 'Medium · strong', bars: '0', steps: [{ r: '↓ + I' }, { r: 'I', k: 'juggle' }] },
    { type: 'Cancels', n: 'Body Reap into Creeping Fire', tier: 'Short · strong', bars: '0', steps: [{ r: 'K' }, { r: '→ → + J', k: 'tcancel' }] },
    { type: 'Power-up', n: 'Flame Mantle, Fire Pillar, Spark Turn, Drawn Fire', tier: 'Long · strongest', bars: '0', awk: true, ax: 420, bx: 500, steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'I', k: 'juggle', land: true }, { r: '→ → + U', k: 'tcancel' }] },
    { type: 'Blade Ablaze', n: 'Blade Ablaze: Grass Reap, Rising Wind link', tier: 'Medium · strong', bars: '0', steps: [{ r: 'U' }, { r: 'U', k: 'link' }, { r: 'U', k: 'link' }, { r: 'U', k: 'link' }, { r: '↓ + K', k: 'link' }, { r: 'U', k: 'link' }, { r: 'I', k: 'link' }, { r: '→ → + U', k: 'tcancel' }] },
    { type: 'Blade Ablaze', n: 'Blade Ablaze: Body Reap, Grass Reap', tier: 'Medium · strong', bars: '0', steps: [{ r: 'U' }, { r: 'U', k: 'link' }, { r: 'U', k: 'link' }, { r: 'U', k: 'link' }, { r: 'K', k: 'link' }, { r: 'U', k: 'link' }, { r: '↓ + K', k: 'link' }] },
    { type: 'Blade Ablaze', n: 'Blade Ablaze: Body Reap, Rising Wind, Double Reap', tier: 'Long · strong', bars: '0', steps: [{ r: 'U' }, { r: 'U', k: 'link' }, { r: 'U', k: 'link' }, { r: 'U', k: 'link' }, { r: 'K', k: 'link' }, { r: '↓ + I', k: 'link' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'J, K', h: 0, k: 'juggle', land: true }, { r: 'J, K', h: 1, k: 'string' }] },
    { type: 'Juggles', n: 'Fire Pillar, Spark Turn, Rising Wind, Spark Turn, Kesa and Return', tier: 'Long · strongest', bars: '0', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'I, I', h: 0, k: 'juggle', land: true }, { r: 'I, I', h: 1, k: 'string' }] },
    { type: 'Juggles', n: 'Rising Wind, Spark Turn, Fire Pillar, Spark Turn, Drawn Fire', tier: 'Long · strongest', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'K', k: 'juggle', land: true }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'I', k: 'juggle', land: true }, { r: '→ → + U', k: 'tcancel' }] },
    { type: 'Juggles', n: 'Rising Cut, Spark Turn, Rising Wind, Spark Turn, Creeping Fire', tier: 'Long · strongest', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'K', k: 'juggle', land: true }, { r: '→ → + J', k: 'tcancel' }] },
    { type: 'Juggles', n: 'Fire Pillar, Spark Turn, Fire Pillar, Spark Turn, Bonfire Moon', tier: 'Long · strongest', bars: '0', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'K', k: 'juggle', land: true }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'I', k: 'juggle', land: true }, { r: '← ← + I', k: 'tcancel' }] },
    { type: 'Juggles', n: 'Rising Wind, Thrust, Reap, Spark Turn, Rising Wind, Spark Turn, Layered Flames', tier: 'Long · strongest', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) J', k: 'airchain' }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'I', k: 'juggle', land: true }, { r: '→ → + I', k: 'tcancel' }] },
    { type: 'Juggles', n: 'Fire Pillar, Spark Turn, Rising Wind, Spark Turn, Leaping Spark', tier: 'Long · strongest', bars: '0', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '← ← + K', k: 'juggle', land: true }] },
    { type: 'Juggles', n: 'Rising Wind, Spark Turn, Fire Pillar, Spark Turn, Lingering Ember', tier: 'Long · strongest', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'K', k: 'juggle', land: true }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '← ← + U', k: 'juggle', land: true }] },
    { type: 'Juggles', n: 'Rising Cut, Spark Turn, Rising Wind, Spark Turn, Lantern Return', tier: 'Long · strongest', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '← → + U', k: 'juggle', land: true }] },
    { type: 'Supers', n: 'Fire Pillar, Spark Turn, Rising Wind, Spark Turn, Thousand Lanterns', tier: 'Long · strongest', bars: '2', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'I', k: 'juggle', land: true }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
    { type: 'Supers', n: 'Rising Cut, Spark Turn, Rising Wind, Spark Turn, Twelve Lanterns', tier: 'Long · strongest', bars: '3', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'I', k: 'juggle', land: true }, { r: '→ → + Punch + Kick', k: 'scancel' }] },
  ],
  mirai: [
    { type: 'Links', n: 'Triple Clockwork', tier: 'Short · weak', bars: '0', steps: [{ r: 'U, U, U', h: 0 }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
    { type: 'Links', n: 'Clockwork into Updraft', tier: 'Short · medium', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }] },
    { type: 'Cancels', n: 'Baton into Jet Knuckle', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '→ → + U', k: 'tcancel' }] },
    { type: 'Cancels', n: 'Baton into Rocket Kick', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '→ → + J', k: 'tcancel' }] },
    { type: 'Cancels', n: 'Baton into Gatling Nail', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '→ → + I', k: 'tcancel' }] },
    { type: 'Links', n: 'Heel and Booster', tier: 'Short · medium', bars: '0', steps: [{ r: 'J, K', h: 0 }, { r: 'J, K', h: 1, k: 'string' }] },
    { type: 'Links', n: 'Pocket Rocket, Updraft Burst', tier: 'Short · medium', bars: '0', steps: [{ r: '← → + U' }, { r: 'U, I', h: 0, k: 'link' }, { r: 'U, I', h: 1, k: 'string' }] },
    { type: 'Juggles', n: 'Heart Balloon, Sky Lift', tier: 'Medium · strong', bars: '0', steps: [{ r: '↓ + I' }, { r: '→ → + K', k: 'juggle' }] },
    { type: 'Juggles', n: 'Heart Balloon, Jet Rush, Reverse Jet', tier: 'Medium · strong', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) → → + U', k: 'juggle', jump: true }, { r: '(in air) ← ← + J', k: 'aircancel' }] },
    { type: 'Juggles', n: 'Sky Lift, Sky Flare, Meteor Punch', tier: 'Medium · strong', bars: '0', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) ← → + U', k: 'juggle', jump: true }, { r: '(in air) → → + I', k: 'aircancel' }] },
    { type: 'Power-up', n: 'Full Boost Triple Clockwork', tier: 'Medium · strong', bars: '0', awk: true, ax: 420, bx: 500, steps: [{ r: 'U, U, U', h: 0 }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
    { type: 'Juggles', n: 'Updraft Burst, Loop Boost, Heart Balloon, Loop Boost, Triple Clockwork', tier: 'Long · strongest', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'U, U, U', h: 0, k: 'juggle', land: true }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
    { type: 'Juggles', n: 'Heart Balloon, Loop Boost, Updraft Burst, Loop Boost, Jet Knuckle', tier: 'Long · strongest', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'U, I', h: 0, k: 'juggle', land: true }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'I', k: 'juggle', land: true }, { r: '→ → + U', k: 'tcancel' }] },
    { type: 'Juggles', n: 'Sky Lift, Loop Boost, Heart Balloon, Loop Boost, Rocket Kick', tier: 'Long · strongest', bars: '0', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'I', k: 'juggle', land: true }, { r: '→ → + J', k: 'tcancel' }] },
    { type: 'Juggles', n: 'Sky Lift, Loop Boost, Heart Balloon, Loop Boost, Ankle Snap', tier: 'Long · strongest', bars: '0', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + K', k: 'juggle', land: true }] },
    { type: 'Juggles', n: 'Updraft Burst, Loop Boost, Heart Balloon, Loop Boost, Heel and Booster', tier: 'Long · strongest', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'J, K', h: 0, k: 'juggle', land: true }, { r: 'J, K', h: 1, k: 'string' }] },
    { type: 'Juggles', n: 'Heart Balloon, Loop Boost, Updraft Burst, Loop Boost, Leaping Heel', tier: 'Long · strongest', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'U, I', h: 0, k: 'juggle', land: true }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '← ← + K', k: 'juggle', land: true }] },
    { type: 'Juggles', n: 'Updraft Burst, Loop Boost, Heart Balloon, Loop Boost, Pocket Rocket', tier: 'Long · strongest', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '← → + U', k: 'juggle', land: true }] },
    { type: 'Juggles', n: 'Sky Lift, Loop Boost, Updraft Burst, Loop Boost, Typhoon Core', tier: 'Long · strongest', bars: '0', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'U, I', h: 0, k: 'juggle', land: true }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '← ← + I', k: 'juggle', land: true }] },
    { type: 'Juggles', n: 'Sky Lift, Loop Boost, Heart Balloon, Loop Boost, Reverse Thruster', tier: 'Long · strongest', bars: '0', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '← ← + J', k: 'juggle', land: true }] },
    { type: 'Juggles', n: 'Updraft Burst, Loop Boost, Heart Balloon, Loop Boost, Sky Flare', tier: 'Long · strongest', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '(in air) ← → + U', k: 'aircancel' }] },
    { type: 'Juggles', n: 'Sky Lift, Loop Boost, Heart Balloon, Loop Boost, Heel Dive', tier: 'Long · strongest', bars: '0', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '(in air) → → + J', k: 'aircancel' }] },
    { type: 'Juggles', n: 'Sky Lift, Loop Boost, Heart Balloon, Meteor Punch', tier: 'Long · strongest', bars: '0', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) → → + I', k: 'aircancel' }] },
    { type: 'Supers', n: 'Sky Lift, Loop Boost, Heart Balloon, Loop Boost, Magical Beam', tier: 'Long · strongest', bars: '2', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'I', k: 'juggle', land: true }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
    { type: 'Supers', n: 'Sky Lift, Loop Boost, Heart Balloon, Loop Boost, Gadget Full Course', tier: 'Long · strongest', bars: '3', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: 'I', k: 'juggle', land: true }, { r: '→ → + Punch + Kick', k: 'scancel' }] },
  ],
};
const NF_JA = { // move names (every hit's name too) and sample-combo names
  'Tip Thrust': '切先突き', 'Shin Reap': '脛薙ぎ', 'Kesa Cut': '袈裟斬り', 'Body Reap': '胴薙ぎ', 'Low Thrust': '下段突き', 'Foot Cut': '足元斬り', 'Rising Wind': '逆風', 'Grass Reap': '草薙ぎ',
  'Air Thrust': '空中突き', 'Air Reap': '空中薙ぎ', 'Helm Splitter': '兜割り', 'Air Sweep': '空中回し斬り', 'Thrust and Rising Cut': '突き・斬り上げ', 'Rising Cut': '斬り上げ', 'Double Reap': '二段薙ぎ', 'Through Cut': '抜き胴', 'Kesa and Return': '袈裟・逆袈裟', 'Reverse Kesa': '逆袈裟',
  'First Form: Running Bonfire': '壱ノ型 篝火走り', 'Second Form: Drawn Fire': '弐ノ型 抜き火', 'Third Form: Layered Flames': '参ノ型 焔重ね', 'Layered Flames 1': '焔重ね・一', 'Layered Flames 2': '焔重ね・二',
  'Fourth Form: Creeping Fire': '肆ノ型 地這い火', 'Fifth Form: Fire Pillar': '伍ノ型 立ち火柱', 'Sixth Form: Lantern Return': '陸ノ型 灯返し', 'Lantern Stance': '灯の構え',
  'Seventh Form: Bonfire Moon': '漆ノ型 篝月', 'Bonfire Moon 1': '篝月・一', 'Bonfire Moon 2': '篝月・二', 'Eighth Form: Lingering Ember': '捌ノ型 残り火', 'Ninth Form: Leaping Spark': '玖ノ型 飛び火', 'Leaping Spark 1': '飛び火・一', 'Leaping Spark 2': '飛び火・二',
  'Tenth Form: Dripping Fire': '拾ノ型 火垂れ', 'Dripping Fire (dive)': '火垂れ（降下）', 'Eleventh Form: Spark Turn': '拾壱ノ型 火の粉返し', 'Spark Turn (wheel)': '火の粉返し（回転）',
  'Lv2 Super: Final Form: Thousand Lanterns': 'Lv2超必殺技：終ノ型 千灯万華', 'Final Form: Thousand Lanterns': '終ノ型 千灯万華', 'Lantern Cut 1': '灯斬り・一', 'Lantern Cut 2': '灯斬り・二', 'Lantern Cut 3': '灯斬り・三', 'Lantern Cut 4': '灯斬り・四', 'Ten Thousand Blossoms': '万華',
  'Flame Mantle (power-up)': '焔纏い', 'Mantle Burst': '纏い火',
  'Hilt Ram': '柄当て', 'Lv2 Super: Final Form: Thousand Lanterns (air)': 'Lv2超必殺技：終ノ型 千灯万華（空中）', 'Final Form: Thousand Lanterns (air)': '終ノ型 千灯万華（空中）', 'Falling Lantern 1': '降り灯・一', 'Falling Lantern 2': '降り灯・二', 'Landing Lantern': '着地の灯', 'Blossom Landing': '万華落とし',
  'Lv3 Super: Secret Art: Twelve Lanterns': 'Lv3超必殺技：奥義 十二灯・緋天巡り', 'Secret Art: Twelve Lanterns': '奥義 十二灯・緋天巡り', 'Lv3 Super: Secret Art: Twelve Lanterns (air)': 'Lv3超必殺技：奥義 十二灯・緋天巡り（空中）', 'Secret Art: Twelve Lanterns (air)': '奥義 十二灯・緋天巡り（空中）', 'Scarlet Sky': '緋天',
  'Lantern 1': '灯・一', 'Lantern 2': '灯・二', 'Lantern 3': '灯・三', 'Lantern 4': '灯・四', 'Lantern 5': '灯・五', 'Lantern 6': '灯・六', 'Lantern 7': '灯・七', 'Lantern 8': '灯・八', 'Lantern 9': '灯・九', 'Lantern 10': '灯・十', 'Lantern 11': '灯・十一',
  'Spring Punch': 'バネパンチ', 'Spring Punch 2': 'バネパンチ二', 'Twin Blaster': 'ツインブラスター', 'Snap Boot': 'スナップブーツ', 'Point Blaster': 'ゼロ距離ブラスター', 'Booster Heel': 'ブースターヒール', 'Stun Rod': 'スタンロッド', 'Ankle Snap': '足元スナップ', 'Updraft Fan': 'アップドラフト', 'Jet Slide': 'ジェットスライド',
  'Air Spring Punch': '空中バネパンチ', 'Air Snap Boot': '空中スナップブーツ', 'Dive Blaster': 'ダイブブラスター', 'Rocket Stomp': 'ロケットストンプ', 'Spring and Updraft': 'バネ・アップドラフト', 'Updraft Burst': 'アップドラフト弾', 'Boot and Booster': 'ブーツ・ブースター', 'Booster Finish': 'ブースターフィニッシュ', 'Triple Spring': '三連バネ',
  'Pocket Rocket': 'ポケットロケット', 'Vortex Cannon': 'ボルテックス砲', 'Rapid Blaster': 'ラピッドブラスター', 'Rapid Shot 1': 'ラピッド弾一', 'Rapid Shot 2': 'ラピッド弾二', 'Rapid Shot 3': 'ラピッド弾三', 'Rocket Kick': 'ロケットキック', 'Cyclone Lift': 'サイクロンリフト',
  'Holo Shield': 'ホロシールド', 'Holo Shield (stance)': 'ホロシールド（構え）', 'Typhoon Core': 'タイフーンコア', 'Reverse Thruster': 'リバーススラスター', 'Propeller Kick': 'プロペラキック', 'Propeller Kick 1': 'プロペラキック一', 'Propeller Kick 2': 'プロペラキック二',
  'Meteor Punch': 'メテオパンチ', 'Meteor Punch (dive)': 'メテオパンチ（降下）', 'Loop Boost': 'ループブースト', 'Loop Boost (loop)': 'ループブースト（宙返り）', 'Lv2 Super: Hyper Typhoon Cannon': 'Lv2超必殺技：ハイパー台風キャノン', 'Hyper Typhoon Cannon': 'ハイパー台風キャノン',
  'Boost Tackle': 'ブーストタックル', 'Lv2 Super: Hyper Typhoon Cannon (air)': 'Lv2超必殺技：ハイパー台風キャノン（空中）', 'Hyper Typhoon Cannon (air)': 'ハイパー台風キャノン（空中）', 'Sky Cannon 1': '空中キャノン一', 'Sky Cannon 2': '空中キャノン二', 'Sky Cannon 3': '空中キャノン三', 'Sky Cannon Finish': '空中キャノン・フィニッシュ',
  'Lv3 Super: Gadget Full Course': 'Lv3超必殺技：ガジェット・フルコース', 'Gadget Full Course': 'ガジェット・フルコース', 'Lv3 Super: Gadget Full Course (air)': 'Lv3超必殺技：ガジェット・フルコース（空中）', 'Gadget Full Course (air)': 'ガジェット・フルコース（空中）', 'Grand Cyclone': '大竜巻',
  'Full Course 1': 'フルコース一', 'Full Course 2': 'フルコース二', 'Full Course 3': 'フルコース三', 'Full Course 4': 'フルコース四', 'Full Course 5': 'フルコース五', 'Full Course 6': 'フルコース六', 'Full Course 7': 'フルコース七', 'Full Course 8': 'フルコース八', 'Full Course 9': 'フルコース九', 'Full Course 10': 'フルコース十', 'Full Course 11': 'フルコース十一',
  'Cannon Shot 1': 'キャノン弾一', 'Cannon Shot 2': 'キャノン弾二', 'Cannon Shot 3': 'キャノン弾三', 'Cannon Shot 4': 'キャノン弾四', 'Full Boost (power-up)': 'フルブースト', 'Full Boost': 'フルブースト',
};
const NF_COMBO_JA = {
  'Rising Wind into Spark Turn': '逆風から火の粉返し', 'Fire Pillar into Spark Turn': '立ち火柱から火の粉返し', 'Rising Cut, Spark Turn, Kesa and Return': '斬り上げ・火の粉返し・袈裟返し',
  'Updraft into Loop Boost': 'アップドラフトからループブースト', 'Cyclone Lift into Loop Boost': 'サイクロンリフトからループブースト', 'Updraft Burst, Loop Boost, Triple Spring': 'アップドラフト・ループブースト・トリプルスプリング', 'Thrust into rising cut': '突きから斬り上げ', 'Kesa into Drawn Fire': '袈裟斬りから弐ノ型 抜き火', 'Kesa into Layered Flames': '袈裟斬りから参ノ型 焔重ね', 'Kesa into Bonfire Moon': '袈裟斬りから漆ノ型 篝月', 'Rising Wind, Kesa': '逆風から袈裟斬り', 'Body Reap into Creeping Fire': '胴薙ぎから肆ノ型 地這い火',
  'Kesa into Thousand Lanterns': '袈裟斬りから終ノ型 千灯万華', 'Kesa into Twelve Lanterns': '袈裟斬りから奥義 十二灯・緋天巡り', 'Blaster into Gadget Full Course': 'ブラスターからガジェット・フルコース', 'Flame Mantle string': '焔纏いの連携', 'Triple Spring': '三連バネ', 'Spring into Updraft': 'バネパンチからアップドラフト', 'Blaster into Vortex Cannon': 'ブラスターからボルテックス砲', 'Blaster into Rocket Kick': 'ブラスターからロケットキック',
  'Blaster into Rapid Blaster': 'ブラスターからラピッドブラスター', 'Updraft, Cyclone Lift': 'アップドラフトからサイクロンリフト', 'Blaster into Hyper Typhoon Cannon': 'ブラスターからハイパー台風キャノン', 'Full Boost Triple Spring': 'フルブースト中の三連バネ' };
Object.assign(NF_COMBO_JA, { 'Rising Wind, Helm Splitter, Spark Turn, Kesa and Return': '逆風・兜割り・火の粉返し・袈裟返し', 'Fire Pillar, Helm Splitter, Spark Turn, Kesa and Return': '立ち火柱・兜割り・火の粉返し・袈裟返し', 'Fire Pillar, Thrust, Reap, Spark Turn, Kesa and Return': '立ち火柱・空中突き・空中薙ぎ・火の粉返し・袈裟返し', 'Rising Cut, Thrust, Reap, Spark Turn, Kesa and Return': '斬り上げ・空中突き・空中薙ぎ・火の粉返し・袈裟返し', 'Fire Pillar, Spark Turn, Bonfire Moon': '立ち火柱・火の粉返し・篝月', 'Fire Pillar, Spark Turn, Thousand Lanterns': '立ち火柱・火の粉返し・千灯万華', 'Fire Pillar, Spark Turn, Twelve Lanterns': '立ち火柱・火の粉返し・十二灯', 'Heel and Booster': 'かかととブースター', 'Ankle Snap, Triple Clockwork': '足元スナップから三連ゼンマイ', 'Pocket Rocket, Updraft Burst': 'ポケットロケットからアップドラフト弾', 'Pocket Rocket, Updraft Burst, Air Heel, Jet Heel Dive': 'ポケットロケット・アップドラフト弾・エアヒール・ジェットヒールダイブ', 'Heart Balloon, Air Baton, Rocket Stomp, Sky Flare, Meteor Punch': 'ハートバルーン・エアバトン・ロケットストンプ・スカイフレア・メテオパンチ', 'Sky Lift, Air Heel, Rocket Stomp, Air Sky Lift, Meteor Punch': 'スカイリフト・エアヒール・ロケットストンプ・空中スカイリフト・メテオパンチ', 'Heart Balloon, Air Heel, Air Baton, Loop Boost, Heel and Booster': 'ハートバルーン・エアヒール・エアバトン・ループブースト・かかととブースター', 'Heart Balloon, Air Sky Lift, Rocket Stomp, Loop Boost, Triple Clockwork': 'ハートバルーン・空中スカイリフト・ロケットストンプ・ループブースト・三連ゼンマイ', 'Sky Lift, Rocket Stomp, Jet Rush, Loop Boost, Heel and Booster': 'スカイリフト・ロケットストンプ・ジェットラッシュ・ループブースト・かかととブースター', 'Sky Lift, Rocket Stomp, Air Sky Lift, Jet Dive, Loop Boost, Heel and Booster': 'スカイリフト・ロケットストンプ・空中スカイリフト・ジェットダイブ・ループブースト・かかととブースター', 'Updraft Burst, Air Heel, Reverse Jet, Loop Boost, Heel and Booster': 'アップドラフト弾・エアヒール・リバースジェット・ループブースト・かかととブースター', 'Updraft Burst, Air Baton, Air Heel, Loop Boost, Triple Clockwork': 'アップドラフト弾・エアバトン・エアヒール・ループブースト・三連ゼンマイ', 'Updraft Burst, Rocket Stomp, Jet Rush, Loop Boost, Heel and Booster': 'アップドラフト弾・ロケットストンプ・ジェットラッシュ・ループブースト・かかととブースター', 'Updraft Burst, Air Sky Lift, Sky Flare, Rocket Stomp, Loop Boost, Updraft': 'アップドラフト弾・空中スカイリフト・スカイフレア・ロケットストンプ・ループブースト・アップドラフト', 'Sky Lift, Jet Rush, Magical Beam (air)': 'スカイリフト・ジェットラッシュ・魔法少女ビーム（空中）', 'Sky Lift, Jet Rush, Gadget Full Course (air)': 'スカイリフト・ジェットラッシュ・ガジェット・フルコース（空中）', 'Sky Lift, Loop Boost, Magical Beam': 'スカイリフト・ループブースト・魔法少女ビーム', 'Sky Lift, Loop Boost, Gadget Full Course': 'スカイリフト・ループブースト・ガジェット・フルコース', 'Full Boost Updraft Burst, Air Chain and Loop Boost': 'フルブーストのアップドラフトから空中連携とループブースト' });
Object.assign(NF_COMBO_JA, { 'Heart Balloon, Sky Lift': 'ハートバルーンからスカイリフト', 'Heart Balloon, Jet Rush, Reverse Jet': 'ハートバルーン・ジェットラッシュ・リバースジェット' });
Object.assign(LABEL_JA, NF_JA);
Object.assign(LABEL_JA, { // Mirai's gadgets, by their new names
  'Clockwork Punch': 'ゼンマイパンチ', 'Clockwork Punch 2': 'ゼンマイパンチ二', 'Air Baton': 'エアバトン', 'Jet Heel': 'ジェットヒール', 'Air Heel': 'エアヒール', 'Laser Baton': 'レーザーバトン', 'Jet Dive': 'ジェットダイブ',
  'Mini Drone': 'ミニドローン', 'Heart Balloon': 'ハートバルーン', 'Roller Kick': 'ローラーキック', 'Heart Beam': 'ハートビーム', 'Jet Knuckle': 'ジェットナックル', 'Drone Launcher': 'ドローン射出', 'Jet Rush': 'ジェットラッシュ', 'Jet Rush 1': 'ジェットラッシュ一', 'Jet Rush 2': 'ジェットラッシュ二', 'Reverse Jet': 'リバースジェット', 'Jet Heel Dive': 'ジェットヒールダイブ', 'Air Sky Lift': '空中スカイリフト', 'Air Typhoon Core': '空中タイフーンコア', 'Air Typhoon Core 1': '空中タイフーンコア一', 'Air Typhoon Core 2': '空中タイフーンコア二', 'Air Typhoon Core 3': '空中タイフーンコア三', 'Sky Flare': 'スカイフレア', 'Gatling Nail': 'ガトリング・ネイル', 'Sky Lift': 'スカイリフト',
  'Gatling Nail 1': 'ガトリング弾一', 'Gatling Nail 2': 'ガトリング弾二', 'Gatling Nail 3': 'ガトリング弾三', 'Gatling Nail 4': 'ガトリング弾四', 'Gatling Nail 5': 'ガトリング弾五',
  'Clockwork and Updraft': 'ゼンマイ・アップドラフト', 'Heel and Booster': 'ヒール・ブースター', 'Triple Clockwork': '三連ゼンマイ',
  'Lv2 Super: Magical Beam': 'Lv2超必殺技：魔法少女ビーム', 'Magical Beam': '魔法少女ビーム', 'Lv2 Super: Magical Beam (air)': 'Lv2超必殺技：魔法少女ビーム（空中）', 'Magical Beam (air)': '魔法少女ビーム（空中）',
  'Magic Shot 1': 'マジック弾一', 'Magic Shot 2': 'マジック弾二', 'Magic Shot 3': 'マジック弾三', 'Magic Shot 4': 'マジック弾四', 'Sky Beam 1': '空中ビーム一', 'Sky Beam 2': '空中ビーム二', 'Sky Beam 3': '空中ビーム三', 'Sky Beam Finish': '空中ビーム・フィニッシュ',
  'Triple Clockwork ': '三連ゼンマイ' });
Object.assign(NF_COMBO_JA, { 'Triple Clockwork': '三連ゼンマイ', 'Clockwork into Updraft': 'ゼンマイからアップドラフト', 'Baton into Jet Knuckle': 'バトンからジェットナックル', 'Baton into Rocket Kick': 'バトンからロケットキック', 'Baton into Gatling Nail': 'バトンからガトリング・ネイル',
  'Balloon, Sky Lift': 'ハートバルーンからスカイリフト', 'Baton into Magical Beam': 'バトンから魔法少女ビーム', 'Baton into Gadget Full Course': 'バトンからガジェット・フルコース', 'Full Boost Triple Clockwork': 'フルブースト中の三連ゼンマイ',
  'Balloon into Loop Boost': 'ハートバルーンからループブースト', 'Balloon, Jet Rush, Reverse Jet': 'ハートバルーンからジェットラッシュ、リバースジェット', 'Sky Lift, Sky Flare, Meteor Punch': 'スカイリフトからスカイフレア、メテオパンチ', 'Sky Lift into Loop Boost': 'スカイリフトからループブースト', 'Updraft Burst, Loop Boost, Triple Clockwork': 'アップドラフト・ループブースト・三連ゼンマイ' });
Object.assign(NF_COMBO_JA, {"Thrust into rising cut": "突き・斬り上げ", "Kesa into Drawn Fire": "袈裟から抜き火", "Kesa into Layered Flames": "袈裟から焔重ね", "Kesa into Bonfire Moon": "袈裟から篝月", "Rising Wind, Kesa": "逆風・袈裟", "Body Reap into Creeping Fire": "胴薙ぎから地這い火", "Flame Mantle, Fire Pillar, Spark Turn, Drawn Fire": "焔纏い・立ち火柱・火の粉返し・抜き火", "Blade Ablaze: Grass Reap, Rising Wind link": "刃が燃える：草薙ぎ連続", "Blade Ablaze: Body Reap, Grass Reap": "刃が燃える：胴薙ぎ・草薙ぎ", "Blade Ablaze: Body Reap, Rising Wind, Double Reap": "刃が燃える：胴薙ぎ・逆風・二段薙ぎ", "Fire Pillar, Spark Turn, Rising Wind, Spark Turn, Kesa and Return": "立ち火柱・火の粉返し・逆風・火の粉返し・袈裟返し", "Rising Wind, Spark Turn, Fire Pillar, Spark Turn, Drawn Fire": "逆風・火の粉返し・立ち火柱・火の粉返し・抜き火", "Rising Cut, Spark Turn, Rising Wind, Spark Turn, Creeping Fire": "斬り上げ・火の粉返し・逆風・火の粉返し・地這い火", "Fire Pillar, Spark Turn, Fire Pillar, Spark Turn, Bonfire Moon": "立ち火柱・火の粉返し・立ち火柱・火の粉返し・篝月", "Rising Wind, Thrust, Reap, Spark Turn, Rising Wind, Spark Turn, Layered Flames": "逆風・空中突き・空中薙ぎ・火の粉返し・逆風・火の粉返し・焔重ね", "Fire Pillar, Spark Turn, Rising Wind, Spark Turn, Leaping Spark": "立ち火柱・火の粉返し・逆風・火の粉返し・飛び火", "Rising Wind, Spark Turn, Fire Pillar, Spark Turn, Lingering Ember": "逆風・火の粉返し・立ち火柱・火の粉返し・残り火", "Rising Cut, Spark Turn, Rising Wind, Spark Turn, Lantern Return": "斬り上げ・火の粉返し・逆風・火の粉返し・灯返し", "Fire Pillar, Spark Turn, Rising Wind, Spark Turn, Thousand Lanterns": "立ち火柱・火の粉返し・逆風・火の粉返し・千灯万華", "Rising Cut, Spark Turn, Rising Wind, Spark Turn, Twelve Lanterns": "斬り上げ・火の粉返し・逆風・火の粉返し・十二灯", "Triple Clockwork": "三連ゼンマイ", "Clockwork into Updraft": "ゼンマイからアップドラフト", "Baton into Jet Knuckle": "バトンからジェットナックル", "Baton into Rocket Kick": "バトンからロケットキック", "Baton into Gatling Nail": "バトンからガトリング・ネイル", "Heel and Booster": "かかととブースター", "Pocket Rocket, Updraft Burst": "ポケットロケットからアップドラフト弾", "Heart Balloon, Sky Lift": "ハートバルーンからスカイリフト", "Heart Balloon, Jet Rush, Reverse Jet": "ハートバルーン・ジェットラッシュ・リバースジェット", "Sky Lift, Sky Flare, Meteor Punch": "スカイリフト・スカイフレア・メテオパンチ", "Full Boost Triple Clockwork": "フルブースト三連ゼンマイ", "Updraft Burst, Loop Boost, Heart Balloon, Loop Boost, Triple Clockwork": "アップドラフト弾・ループブースト・ハートバルーン・ループブースト・三連ゼンマイ", "Heart Balloon, Loop Boost, Updraft Burst, Loop Boost, Jet Knuckle": "ハートバルーン・ループブースト・アップドラフト弾・ループブースト・ジェットナックル", "Sky Lift, Loop Boost, Heart Balloon, Loop Boost, Rocket Kick": "スカイリフト・ループブースト・ハートバルーン・ループブースト・ロケットキック", "Sky Lift, Loop Boost, Heart Balloon, Loop Boost, Ankle Snap": "スカイリフト・ループブースト・ハートバルーン・ループブースト・足元スナップ", "Updraft Burst, Loop Boost, Heart Balloon, Loop Boost, Heel and Booster": "アップドラフト弾・ループブースト・ハートバルーン・ループブースト・かかととブースター", "Heart Balloon, Loop Boost, Updraft Burst, Loop Boost, Leaping Heel": "ハートバルーン・ループブースト・アップドラフト弾・ループブースト・リープヒール", "Updraft Burst, Loop Boost, Heart Balloon, Loop Boost, Pocket Rocket": "アップドラフト弾・ループブースト・ハートバルーン・ループブースト・ポケットロケット", "Sky Lift, Loop Boost, Updraft Burst, Loop Boost, Typhoon Core": "スカイリフト・ループブースト・アップドラフト弾・ループブースト・タイフーンコア", "Sky Lift, Loop Boost, Heart Balloon, Loop Boost, Reverse Thruster": "スカイリフト・ループブースト・ハートバルーン・ループブースト・リバーススラスター", "Updraft Burst, Loop Boost, Heart Balloon, Loop Boost, Sky Flare": "アップドラフト弾・ループブースト・ハートバルーン・ループブースト・スカイフレア", "Sky Lift, Loop Boost, Heart Balloon, Loop Boost, Heel Dive": "スカイリフト・ループブースト・ハートバルーン・ループブースト・ヒールダイブ", "Sky Lift, Loop Boost, Heart Balloon, Meteor Punch": "スカイリフト・ループブースト・ハートバルーン・メテオパンチ", "Sky Lift, Loop Boost, Heart Balloon, Loop Boost, Magical Beam": "スカイリフト・ループブースト・ハートバルーン・ループブースト・魔法少女ビーム", "Sky Lift, Loop Boost, Heart Balloon, Loop Boost, Gadget Full Course": "スカイリフト・ループブースト・ハートバルーン・ループブースト・ガジェット・フルコース"});

/* ---------------------------------------------------------------- the four shots ---------------------------------------------------------------- */
// the numbers (発生, 硬直差, damage) are the table's: spec-engine.js sets them on the move; what a shot is — how fast, how big, what it does on a hit — is here
const NF_SHOT = {
  kgFlame:     { label: 'First Form: Running Bonfire', pose: 'kgF1', wind: 'kgF1W', type: 'kgwave',    y: 52,  vx: 11, r: 24, life: 36, hits: 3, kd: false, height: 'mid', sfx: 'slash' },
  mrMissile:   { label: 'Pocket Rocket', pose: 'mrRk', wind: 'mrRkW', type: 'mrmissile', y: 112, vx: 15, r: 11, life: 28, kd: false, height: 'mid', sfx: 'shot' },
  mrDrone:     { label: 'Drone Launcher', pose: 'mrGunA', wind: 'mrGunW', type: 'mrdrone', y: 78, vx: 9, r: 14, life: 46, hits: 2, kd: false, stun: 22, height: 'mid', sfx: 'shot' },
  mrTyphoon:   { label: 'Typhoon Core',  pose: 'mrTy', wind: 'mrTyW', type: 'mrtyphoon', y: 100, vx: 7,  r: 32, life: 52, hits: 3, kd: false, stun: 36, height: 'mid', sfx: 'orb' },
};
for (const t of ['kgwave', 'mrmissile', 'mrcannon', 'mrtyphoon', 'mrdrone']) PJ.add(t);
{ const base = specialMoveBase; specialMoveBase = function (id) {
  const S = NF_SHOT[id]; if (!S) return base.apply(this, arguments);
  return { id, label: S.label, height: S.height, startup: 14, active: 2, recovery: 10, fixedFrames: true, wind: S.wind, pose: S.pose, hitbox: null, aura: false,
    onFrame(f, o, mf) { f.vx *= 0.6; if (mf !== f.move.startup) return; const e = KT[id] || {}; sfx(S.sfx);
      spawnPJ(f, S.type, { x: f.x + f.facing * 64 * f.ch.scale, y: S.y, vx: f.facing * S.vx, life: S.life, r: S.r, hits: S.hits || 1, interval: 3,
        h: { dmg: Math.round((e.dmg || 30) / (S.hits || 1)), stun: S.stun || 18, bstun: 8, push: 2, gdrain: 8, kd: !!S.kd, kdVx: 9, kdVy: 6, height: S.height, label: e.label || S.label } });
      for (let i = 0; i < 6; i++) parts.push({ type: 'spark', x: f.x + f.facing * 60, y: GROUND - S.y + rnd(-8, 8), vx: f.facing * rnd(1, 4), vy: rnd(-2, 1), life: 10, max: 10, col: S.type === 'kgwave' ? '255,150,70' : '120,230,255' }); } };
}; }
{ const base = pjDraw; pjDraw = function (p) {
  if (p.type.slice(0, 2) !== 'kg' && p.type.slice(0, 2) !== 'mr') return base.apply(this, arguments);
  const x = p.x, y = GROUND - p.y, d = Math.sign(p.vx) || 1, t = p.t || 0, r = p.r || 20;
  ctx.save(); ctx.translate(x, y); ctx.scale(d, 1); ctx.globalCompositeOperation = 'lighter';
  if (p.type === 'kgwave') { // a low wave of fire running along the floor
    const g = ctx.createRadialGradient(-6, 0, 2, -6, 0, r * 1.7); g.addColorStop(0, 'rgba(255,240,190,.95)'); g.addColorStop(0.35, 'rgba(255,150,50,.8)'); g.addColorStop(1, 'rgba(220,60,20,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(-6, 0, r * 1.9, r * 1.1, 0, 0, Math.PI * 2); ctx.fill();
    for (let i = 0; i < 6; i++) { const ph = (t * 0.25 + i * 0.37) % 1, hx = -i * 11, hh = (10 + 12 * (1 - ph)) * (r / 24); ctx.fillStyle = `rgba(255,${120 + i * 14},40,${0.7 - i * 0.08})`; ctx.beginPath(); ctx.moveTo(hx + 6, 6); ctx.quadraticCurveTo(hx, -hh * 0.5, hx - 4 + Math.sin(t * 0.5 + i) * 3, -hh - 4); ctx.quadraticCurveTo(hx - 8, -hh * 0.3, hx - 10, 6); ctx.closePath(); ctx.fill(); } }
  else if (p.type === 'mrmissile') { // a little rocket with a bright trail
    ctx.strokeStyle = 'rgba(120,230,255,.45)'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-46, 0); ctx.lineTo(-6, 0); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(-4, 0); ctx.stroke();
    ctx.fillStyle = '#e8f7ff'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-4, -5); ctx.lineTo(-10, -5); ctx.lineTo(-10, 5); ctx.lineTo(-4, 5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffe066'; ctx.fillRect(-10, -3, 3, 6); }
  else if (p.type === 'mrdrone') { // a little drone with spinning rotors and a pink eye, a trail of sparks behind it
    ctx.strokeStyle = 'rgba(255,150,225,.4)'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-34, 4); ctx.lineTo(-6, 0); ctx.stroke();
    ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#cfd6e6'; ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#8e98b0'; ctx.beginPath(); ctx.arc(0, 2, 6, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ff5a8a'; ctx.beginPath(); ctx.arc(4, 1, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(120,225,255,.85)'; ctx.lineWidth = 2; for (const sx of [-1, 1]) { const c0 = Math.cos(t * 1.4) * 9; ctx.beginPath(); ctx.moveTo(sx * 7 - c0, -10); ctx.lineTo(sx * 7 + c0, -10); ctx.stroke(); } }
  else if (p.type === 'mrcannon') { // a ball of compressed air: rings that spin round it
    const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r * 1.6); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.4, 'rgba(100,225,255,.7)'); g.addColorStop(1, 'rgba(60,160,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.6, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(200,245,255,.8)'; ctx.lineWidth = 2.4; for (let i = 0; i < 3; i++) { const q = (t * 0.2 + i / 3) % 1; ctx.beginPath(); ctx.ellipse(-q * 40, 0, 5 + q * 10, 8 + q * 20, 0, 0, Math.PI * 2); ctx.globalAlpha = 1 - q; ctx.stroke(); } ctx.globalAlpha = 1; }
  else if (p.type === 'mrtyphoon') { // a small whirlwind: spirals of wind round a bright core
    const g = ctx.createRadialGradient(0, 0, 3, 0, 0, r * 1.5); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.5, 'rgba(120,235,255,.45)'); g.addColorStop(1, 'rgba(80,190,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(210,248,255,.85)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) { const a0 = t * 0.35 + i * Math.PI / 2; ctx.beginPath(); for (let s = 0; s <= 8; s++) { const a = a0 + s * 0.35, rr = 6 + s * (r / 9); const px = Math.cos(a) * rr, py = Math.sin(a) * rr * 0.9; if (s) ctx.lineTo(px, py); else ctx.moveTo(px, py); } ctx.stroke(); } }
  ctx.restore();
}; }

/* ---- what makes them play differently ---- */
// Mirai is frailer: she takes 1000/850 of the damage (the game's life bar is the same size for everyone, so "850 HP" is done as 17.6% more damage taken).
CHARS.mirai.takeMul = 1000 / 850;
// Kagura, powered up (P + K): every blow that lands sets them burning for 3 s (the same slow burn as Tanaka's devil: 1 HP every 0.3 s, it never kills).
// Mirai, in Full Boost: +10% damage.
{ const base = applyHit; applyHit = function (a, d, h) {
  if (d && d.ch && d.ch.takeMul && h && h.dmg) arguments[2] = h = { ...h, dmg: Math.round(h.dmg * d.ch.takeMul) };
  if (a && a.key === 'mirai' && isSpec(a) && a.kAwake > 0 && h && h.dmg) arguments[2] = h = { ...h, dmg: Math.round(h.dmg * 1.1) };
  const r = base.apply(this, arguments);
  if (r === 'hit' && a && d && a !== d && a.key === 'kagu' && isSpec(a) && a.kAwake > 0 && d.hp > 1) { if (!(d.taBurnT > 0)) popText(d.x, GROUND - d.y - 190, L('BURNING!', '炎上！'), '255,120,60'); d.taBurnT = TA_BURN.t; }
  return r; }; }
// Mirai's hearts: three, shown under her life bar. While she is ATTACKING IN THE AIR, a heart takes the next hit that would land on her (an anti-air, a shot): it breaks, she takes
// nothing and her attack goes on. Supers and grabs go through. One heart covers 12 frames (a multi-hit blow costs one heart, not three). They come back one by one,
// 6.5 s each (3.5 s in Full Boost), and only while she is not being attacked: a hit or a guard stops the clock for a second.
// In the air she steers with ← → at all times (no battery, no air dash). Full Boost (20 s): her jump runs ×1.35 as far and ×1.15 as high, and the hearts come back twice as fast.
// An air technique leaves her in the air: up to three in one jump (four in Full Boost), each one cancelling on hit into the next (→ → + I, → → + U, ← ← + J …).
const MR = { dmg: 1.1, heal: 720, healBoost: 390, hurtHold: 60, barT: 12, chain: 6, chainBoost: 8, jx: 1.35, jv: 1.15, jx0: CHARS.mirai.jumpX, jv0: CHARS.mirai.jumpV };
const MR_UP = new Set(['mrJetKnuckle', 'mrJetKick', 'mrBarrage', 'mrMill']);
const mrChainMax = f => f.kAwake > 0 ? MR.chainBoost : MR.chain;
{ const base = applyHit; applyHit = function (a, d, h) {
  if (d && d.key === 'mirai' && isSpec(d) && a && a !== d && h && game.phase === 'fight' && d.state === 'attack' && d.move && d.y > 0 && !d.move.super && !d.move.kTackle && !d.move.kGrab && !h.grab && !h.superHit && !(a.move && a.move.kGrab)) {
    if (d.mrBarT > 0) return null; // (inside the 12 frames of the heart that has just broken)
    if ((d.mrHeart == null ? 3 : d.mrHeart) >= 1) { d.mrHeart = (d.mrHeart == null ? 3 : d.mrHeart) - 1; d.mrBarT = MR.barT; d.mrHurtT = MR.hurtHold; d.mrBarX = a.x;
      popText(d.x, GROUND - d.y - 190, L('BARRIER!', 'バリア！'), '255,150,225'); sfx('orb'); game.freeze = Math.max(game.freeze, 3);
      for (let i = 0; i < 10; i++) parts.push({ type: 'spark', x: d.x + rnd(-24, 24), y: GROUND - d.y - rnd(30, 120), vx: rnd(-3, 3), vy: rnd(-3, 2), life: 16, max: 16, col: '255,150,225' });
      return null; }
  }
  if (a && a.key === 'mirai' && isSpec(a) && h && h.dmg && MR.dmg !== 1) arguments[2] = h = { ...h, dmg: Math.round(h.dmg * MR.dmg) }; // (her blows hit harder)
  const r = base.apply(this, arguments);
  if (d && d.key === 'mirai' && isSpec(d) && (r === 'hit' || r === 'block')) d.mrHurtT = MR.hurtHold;
  return r; }; }
{ const base = update; update = function (f, o, inp) {
  if (!(f && f.key === 'mirai' && isSpec(f))) return base.apply(this, arguments);
  const boost = f.kAwake > 0;
  f.ch.jumpX = MR.jx0 * (boost ? MR.jx : 1); f.ch.jumpV = MR.jv0 * (boost ? MR.jv : 1); // (Full Boost: faster and longer in the air)
  if (game.phase === 'fight') {
    if (f.mrHeart == null) f.mrHeart = 3;
    if (f.mrBarT > 0) f.mrBarT--; if (f.mrHurtT > 0) f.mrHurtT--;
    const hurt = ['hitstun', 'knock', 'blockstun', 'gbreak', 'down', 'getup'].includes(f.state) || f.mrHurtT > 0;
    if (!hurt && f.mrHeart < 3) f.mrHeart = Math.min(3, f.mrHeart + 1 / (boost ? MR.healBoost : MR.heal));
  }
  if (f.y <= 0) f.mrChain = 0;
  const mv = f.state === 'attack' && f.move;
  if (mv && mv.kAirTech && f.mrSer !== f.serial) { f.mrSer = f.serial; f.mrChain = (f.mrChain || 0) + 1; } // (counted once per move started)
  // Air Typhoon Core: she hangs still in the air, and when the blow comes out one whirlwind flies down at an angle
  // the small anti-gravity jet in her boots: every jump (forward, up, back) and the Reverse Jet hang a little longer
  if (f.key === 'mirai' && f.y > 4 && f.vy < 0 && (f.state === 'jump' || (mv && mv.id === 'mrBackJet'))) { f.vy += G * 0.24; if (f.mrJetT = ((f.mrJetT || 0) + 1) % 3, f.mrJetT === 0) parts.push({ type: 'spark', x: f.x - f.facing * 6, y: GROUND - f.y - 4, vx: rnd(-0.6, 0.6), vy: rnd(1, 2.5), life: 12, max: 12, col: '255,170,70' }); }
  if (mv && mv.id === 'mrAirTy') { f.vy = 0; f.vx = 0; if (!mv.mrFired && f.mf >= mv.startup + 1) { mv.mrFired = true; sfx('orb');
    for (const ang of [38]) { const r = ang * Math.PI / 180; spawnPJ(f, 'mrtyphoon', { x: f.x + f.facing * 46, y: f.y + 84, vx: f.facing * 7 * Math.cos(r), vy: -7 * Math.sin(r), g: 0.001, life: 60, r: 20, hits: 1, interval: 3,
      h: { dmg: Math.round(26 * (MR.dmg || 1)), stun: 34, bstun: 8, push: 2, gdrain: 8, kd: false, height: 'mid', label: 'Air Typhoon Core' } }); }
    for (let i = 0; i < 8; i++) parts.push({ type: 'spark', x: f.x + f.facing * 50, y: GROUND - f.y - 84 + rnd(-8, 8), vx: f.facing * rnd(1, 4), vy: rnd(-3, 1), life: 10, max: 10, col: '120,230,255' }); } }
  // the dives (Meteor Punch, Jet Heel Dive): on a hit, a guard or even a miss she springs back up into the air (and can go on), as long as the chain has room
  if (mv && (mv.id === 'mrAirDash' || mv.id === 'mrHeelDive') && !mv.mrReb && f.y < 90 && (f.mrChain || 0) < mrChainMax(f)
    && (f.hitConnected ? f.mf - (f.lastHitMf || 0) >= 3 && (f.lastResult === 'hit' || f.lastResult === 'block') : f.y < 30 && f.mf > mv.startup + 2)) {
    mv.mrReb = true; f.y = Math.max(f.y, 10); endMove(f); f.vy = 18; f.vx = -f.facing * 2.2; f.airAttacked = false; }
  // the ground rushes (Jet Knuckle, Rocket Kick, Gatling Nail, Propeller Kick): when the blow is over, hit, guarded or missed, she springs back up into the air, ready for an air technique
  if (mv && MR_UP.has(mv.id) && f.y <= 0 && !mv.mrReb && f.mf >= (mv.startup + mv.active) && (!f.hitConnected || f.mf - (f.lastHitMf || 0) >= 3)) {
    mv.mrReb = true; f.y = 10; endMove(f); f.vy = 18; f.vx = -f.facing * 1.8; f.airAttacked = false; f.mrChain = 0; }
  return base.apply(this, arguments);
}; }
// an air technique ends with her still in the air: a short hover, and she may attack again until the chain's limit
{ const base = endMove; endMove = function (f) { const mv = f && f.move, r = base.apply(this, arguments);
  if (f && f.key === 'mirai' && isSpec(f) && mv && mv.kAirTech && f.y > 0 && f.state === 'jump') { f.vx = 0; f.vy = f.y < 220 ? Math.max(f.vy, 8) : Math.max(f.vy, 1.5); // (and she climbs: each air technique ends higher than it began, up to about the top of a jump)
    f.airAttacked = (f.mrChain || 0) >= mrChainMax(f); }
  return r; }; }
// the hearts under her life bar (called from healthBar): filled pink, filling while one comes back, gold in Full Boost
function mrHeartRow(f, x, y, left) {
  const v = f.mrHeart == null ? 3 : f.mrHeart, boost = f.kAwake > 0, t = globalT;
  for (let i = 0; i < 3; i++) { const cx = left ? x - i * 21 : x + i * 21, k = Math.max(0, Math.min(1, v - i)), full = k >= 1;
    ctx.save(); nsHeart(cx, y + 1, 9, 1); ctx.fillStyle = 'rgba(0,0,0,.5)'; ctx.fill(); ctx.clip();
    if (k > 0) { ctx.fillStyle = boost ? '#ffd23f' : full ? '#ff6fc8' : 'rgba(255,111,200,.7)'; ctx.fillRect(cx - 10, y + 11 - 21 * k, 20, 21 * k); }
    if (f.mrBarT > 0 && f.mrBarT > MR.barT - 6 && Math.ceil(v) === i) { ctx.fillStyle = `rgba(255,255,255,${(f.mrBarT - (MR.barT - 6)) / 6})`; ctx.fillRect(cx - 10, y - 10, 20, 22); }
    ctx.restore(); nsHeart(cx, y + 1, 9, 1); ctx.strokeStyle = full ? (boost ? '#fff3b0' : '#ffd6f1') : 'rgba(255,255,255,.4)'; ctx.lineWidth = 1.4; ctx.stroke(); }
}
// a broken heart's bubble: round her while it lasts
function mrBarrierFX(f) { const q = f.mrBarT > 0 ? f.mrBarT / MR.barT : 0; if (q <= 0) return; const cx = f.x, cy = GROUND - f.y - 78 * (f.ch.scale || 1), r = 66 - 22 * q;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cx, cy, r * 0.4, cx, cy, r); g.addColorStop(0, 'rgba(255,150,225,0)'); g.addColorStop(0.8, `rgba(255,150,225,${0.3 * q})`); g.addColorStop(1, `rgba(255,235,250,${0.8 * q})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
  nsHeart(cx, cy - 6, 30 + 30 * (1 - q), 1); ctx.strokeStyle = `rgba(255,240,250,${0.9 * q})`; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.restore(); }

/* ---- the CPU: how Kagura and Mirai fight (called from CPU.decide in input-cpu.js; null = leave it to the usual plan) ---- */
// U = lp, I = hp, J = lk, K = hk. Both parry with ← ← + U against a blow that is just starting.
function nfCpu(f, o, dist, r) {
  const idle = !['attack', 'hitstun', 'knock', 'blockstun', 'down', 'getup'].includes(o.state), proj = projs.some(q => q.owner === o && !q.dead), threat = o.state === 'attack' && o.move && o.y <= 0;
  if (threat && dist < 150 && o.move.startup >= 10 && o.mf <= Math.max(2, o.move.startup - 6) && r < 0.28) return { btn: 'lp', bb: true }; // (a blow is starting: parry it)
  if (o.y > 40 && o.state !== 'knock' && dist < 150 && r < 0.4) return f.key === 'kagu' ? { btn: 'hp', down: true } : { btn: 'hk', ff: true }; // (they're coming down on us: Rising Slash / Rising Boot)
  // from afar, with nothing coming: the shot (Running Bonfire / Pocket Rocket; Mirai also the Vortex Cannon and the Typhoon Core). Everything else is the shared CPU's choice:
  // it knows each move's reach and how safe it is, plays the sample combos, guards and punishes (their tables are filled in new-style.js)
  if (dist > 300 && idle && !proj && r < (f.key === 'mirai' ? 0.4 : 0.22)) return f.key === 'kagu' ? { btn: 'lp', bf: true } : r < 0.1 ? { btn: 'lp', bf: true } : r < 0.17 ? { btn: 'lp', ff: true } : { btn: 'hp', bb: true };
  // Mirai: Jet Knuckle (→ → + U, fast and long) as a poke from mid range
  if (f.key === 'mirai' && idle && dist > 140 && dist < 320 && f.state !== 'attack' && r < 0.5) return { btn: 'lp', ff: true };
  return null;
}
// in the air, Mirai steers toward them, and out of a jump or a hit's end she goes on with an air technique (the chain), answering what they do:
// Sky Flare against someone coming at her from above, Reverse Jet away from a blow, Jet Rush / Meteor Punch to go in. true = she did
function nfAir(f, o, dist, fwd, out) {
  if (f.key !== 'mirai' || !isSpec(f)) return false;
  if (dist > 110) out.h = fwd; // (steer toward them)
  const free = !f.airAttacked && f.state === 'jump', R = Math.random(), above = o.y - f.y > 20 || (o.state === 'attack' && o.y > 40), grounded = o.y <= 40, boost = f.kAwake > 0 ? 1.5 : 1;
  if (!free || f.y < 50) return false;
  if (above && dist < 150 && R < 0.16) { out.btn = 'lp'; out.bf = true; return true; }                                         // (Sky Flare: they are above or coming down)
  if (o.y > f.y + 10 && o.y < f.y + 150 && dist < 110 && o.state === 'knock' && R < 0.3) { out.btn = 'hk'; out.ff = true; return true; } // (Air Sky Lift: someone in the air near and above: carry them up)
  if (grounded && o.state === 'attack' && dist < 120 && R < 0.12) { out.btn = 'lk'; out.bb = true; return true; }               // (Reverse Jet: out of the way of a blow)
  if (grounded && f.y > 90 && dist < 70 && R < 0.1 * boost) { out.btn = 'hk'; out.bb = true; return true; }                      // (Loop Boost: over their head, to the back)
  if (grounded && f.y > 100 && dist < 160 && R < 0.14 * boost) { out.btn = 'lk'; out.ff = true; return true; }                   // (Jet Heel Dive: straight down on them)
  if (grounded && f.y > 80 && dist > 90 && dist < 300 && R < 0.08 * boost) { out.btn = 'hp'; out.bb = true; return true; }       // (Air Typhoon Core: hang there and fan three whirlwinds down)
  if (f.y > 70 && dist > 120 && dist < 340 && o.y <= 40 && R < 0.07 * boost) { out.btn = ['lp', 'hp'][Math.random() * 2 | 0]; out.ff = true; out.h = fwd; return true; } // (Jet Rush / Meteor Punch: in)
  return false;
}
