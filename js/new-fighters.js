'use strict';
/* ================= Kagutsuchi (カグヅチ) and Mirai (ミライ) =================
   Two new fighters built on the frame-data engine (spec-engine.js) like Kuro, Tetsu and Mei: every number is in a SPEC_DATA row, every animation in SPEC_CFG.
   This file is loaded just before spec-engine.js, which then builds both of them with the others. Their drawing is in new-draw.js.
   Kagutsuchi: a plain, formal wandering swordsman (rurouni). The katana stays sheathed until a blade move; fire runs along it.
     P + K  迦具土降ろし (1 bar, 10 s): the blade burns — every blow adds a burn; the flame follows each cut.
   Mirai: a kid otaku girl in a cat-ear hoodie, with gadget gauntlets and jet boots. Wind. She steers in the air (like Mei) and has a battery that fuels jets.
     P + K  フルブースト (1 bar, 10 s): the boots stay lit and every move comes out faster.                                                               */
const NF = {
  shade: (hex, d) => { const v = parseInt(hex.slice(1), 16), c = x => Math.max(0, Math.min(255, x)); return '#' + ((1 << 24) | (c((v >> 16) + d) << 16) | (c(((v >> 8) & 255) + d) << 8) | c((v & 255) + d)).toString(16).slice(1); },
  hexA: (hex, a) => { const v = parseInt(hex.slice(1), 16); return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`; },
};
// a hit of a row: [name, height, 発生 su, 持続 ac, 硬直 rc, 硬直差 on guard g, 硬直差 on hit ht, area [near, far, bottom, top], damage dm, extras (st step-in, cx cancel, tr travel, ...)]
const NH = (l, h, su, ac, rc, g, ht, a, dm, x) => ({ l, h, su, ac, rc, g, ht, a, dm, ...(x || {}) });
// a later hit of a sequence (su counted from the previous hit): no 硬直 until the last
const NS = (l, h, su, ac, a, dm, x) => ({ l, h, su, ac, a, dm, ...(x || {}) });

/* ---------------------------------------------------------------- poses ---------------------------------------------------------------- */
Object.assign(POSES, {
  // ---- Kagutsuchi: the hand rests on the sheathed sword's hilt; blade moves draw it ----
  kgIdle: P(3, 32,118, 14,112, 12,2, -14,-6),
  kgCrouch: P(40, 60,140, 40,130, ...CL),
  kgU: P(18, 90,92, 14,112, 26,6, -30,-12), kgUW: P(8, 20,125, 14,112, 18,4, -22,-10),
  kgI: P(32, 75,78, 60,72, 44,10, -34,-16), kgIW: P(-10, 150,168, 125,150, 14,2, -26,-14),
  kgJ: P(10, 40,125, 15,115, 80,76, -8,-4), kgJW: P(-5, 40,125, 15,115, 75,-30, -8,-4),
  kgK: P(-15, 40,120, 10,110, 92,90, -8,-4), kgKW: P(-5, 40,125, 15,115, 75,-30, -8,-4),
  kgdU: P(40, 80,100, 40,130, ...CL), kgdI: P(10, 160,172, 125,150, ...CL), kgdJ: P(30, 60,140, 40,130, 60,95, 20,-90), kgdK: P(45, 20,10, 40,20, 65,92, 0,-90),
  kgIai: P(24, 42,112, 20,105, 62,14, -38,-16), kgIaiCut: P(30, 90,92, 30,102, 66,16, -42,-18), kgIaiEnd: P(14, 70,96, 22,104, 40,10, -30,-14),
  kgRiseW: P(40, 20,90, 20,100, 85,25, -20,-40), kgRise: P(-8, 168,172, 120,150, 70,8, -14,-10),
  kgDrop: P(36, 70,72, 62,70, 48,8, -30,-50), kgDropW: P(-6, 165,172, 125,150, 60,10, 30,-25),
  kgAirI: P(36, 70,72, 62,70, 48,8, -30,-50), kgAirK: P(-15, 40,120, 10,110, 95,92, -8,-4),
  kgSpinW: P(10, 30,120, -30,60, 30,10, -35,-20), kgSpin: P(28, 88,90, 70,88, 38,8, -34,-14),
  kgParry: P(0, 62,82, 40,78, 22,5, -26,-12), kgParryCut: P(30, 100,100, 30,102, 66,16, -42,-18),
  kgSup1: P(14, 40,112, 20,106, 40,8, -34,-14), kgSup2: P(-6, 170,176, 150,170, 20,0, -30,-10), kgSup3: P(40, 70,70, 62,70, 50,10, -34,-10),
  kgPower: P(-6, 172,178, 150,170, 20,0, -30,-10), kgWin: P(6, 60,100, 20,106, 14,2, -14,-6),
  // ---- Mirai: gauntlets out, boots jetting ----
  mrIdle: P(6, 40,125, 24,112, 14,4, -22,-8), mrCrouch: P(40, 60,140, 40,130, ...CL),
  mrU: P(16, 90,90, 24,112, 26,6, -30,-12), mrUW: P(10, 30,128, 24,112, 18,4, -26,-10),
  mrI: P(24, 90,92, 86,90, 34,8, -36,-16), mrIW: P(-4, 20,150, 20,150, 22,4, -28,-12),
  mrJ: P(5, 40,125, 15,115, 90,60, -8,-4), mrJW: P(-5, 40,125, 15,115, 75,-30, -8,-4),
  mrK: P(-15, 40,120, 10,110, 95,92, -8,-4), mrKW: P(-5, 40,125, 15,115, 75,-30, -8,-4),
  mrdU: P(40, 80,100, 40,130, ...CL), mrdI: P(8, 150,170, 30,120, ...CL), mrdJ: P(30, 60,140, 40,130, 60,95, 20,-90), mrdK: P(45, 20,10, 40,20, 65,92, 0,-90),
  mrCannon: P(18, 88,90, 84,88, 26,6, -30,-12), mrCannonW: P(0, 30,140, 30,138, 18,4, -28,-12),
  mrJet: P(-60, 130,120, 120,110, 104,100, 80,70), mrJetW: P(-6, 110,110, 100,100, 30,20, -10,-30),
  mrUpper: P(-8, 168,172, 120,150, 70,8, -14,-10), mrUpperW: P(40, 20,90, 20,100, 85,25, -20,-40),
  mrSpinW: P(10, 30,120, -30,60, 30,10, -35,-20), mrSpin: P(-32, -45,10, 65,100, 106,96, -16,-6),
  mrParry: P(2, 70,70, 60,64, 20,4, -28,-12), mrParryShot: P(30, 88,90, 80,86, 40,14, -36,-16),
  mrAirP: P(30, 88,90, 80,86, 40,14, -36,-16), mrAirK: P(-15, 40,120, 10,110, 95,92, -8,-4),
  mrSup1: P(0, 120,150, 120,150, 14,2, -22,-8), mrSup2: P(-8, 172,176, 170,174, 14,2, -22,-8), mrSup3: P(26, 88,90, 86,90, 36,10, -36,-16),
  mrPower: P(-8, 172,176, 170,174, 14,2, -22,-8), mrWin: P(4, 168,172, 30,120, 14,4, -22,-8),
});

/* ---------------------------------------------------------------- the fighters ---------------------------------------------------------------- */
CHARS.kagu = {
  name: 'KAGUTSUCHI', title: 'Wandering Samurai', nameJa: 'カグヅチ', titleJa: '流浪の侍', dmgMul: 1, scale: 1.02, walk: 2.9, back: 2.3, jumpX: 3.8, jumpV: 18, jugDmg: 1,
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

/* ---------------------------------------------------------------- Kagutsuchi: the move table ---------------------------------------------------------------- */
SPEC_DATA.kagu = [
  // normals (the 1.7.1 numbers: U 17 · I 35 · J 22 · K 42)
  { c: 'U', nm: 'Pommel Strike', hits: [NH('Pommel Strike', 'high', 8, 2, 6, 0, 2, [46, 78, 92, 112], 17, { st: 12, cx: 'tech' })] },
  { c: 'J', nm: 'Shin Kick', hits: [NH('Shin Kick', 'mid', 7, 3, 7, -1, 2, [42, 84, 40, 76], 22, { st: 8, cx: 'tech' })] },
  { c: 'I', nm: 'Drawing Slash', hits: [NH('Drawing Slash', 'mid', 11, 4, 14, -7, 3, [55, 135, 86, 122], 35, { st: 10, cx: 'tech' })] },
  { c: 'K', nm: 'Front Kick', hits: [NH('Front Kick', 'mid', 9, 4, 13, -3, 4, [44, 100, 50, 100], 42, { st: 14, cx: 'tech' })] },
  { c: '↓ + U', nm: 'Low Pommel', hits: [NH('Low Pommel', 'low', 9, 2, 7, -5, 3, [50, 78, 10, 28], 15, { st: 10, cx: 'tech' })] },
  { c: '↓ + J', nm: 'Low Cut', hits: [NH('Low Cut', 'low', 10, 3, 9, -7, 3, [45, 95, 6, 24], 20, { st: 12, cx: 'tech' })] },
  { c: '↓ + I', nm: 'Rising Slash', hits: [NH('Rising Slash', 'high', 13, 6, 18, -11, 'hit:launch', [28, 70, 90, 160], 40, { st: 12, cx: 'super' })] },
  { c: '↓ + K', nm: 'Ankle Sweep', hits: [NH('Ankle Sweep', 'low', 9, 4, 14, -11, 5, [50, 110, 0, 22], 30, { st: 14 })] },
  // jump attacks
  { c: '(in air) U', nm: 'Air Pommel', hits: [NH('Air Pommel', 'mid', 8, 10, 4, 2, 10, [40, 75, 59, 75], 15, { aa: [40, 75, 42, 58], st: 0, cx: 'air', air: 36, ar: 6 })] },
  { c: '(in air) J', nm: 'Air Kick', hits: [NH('Air Kick', 'mid', 8, 12, 4, 2, 10, [30, 64, 56, 72], 15, { aa: [30, 64, 42, 58], st: 0, cx: 'air', air: 50, ar: 7 })] },
  { c: '(in air) I', nm: 'Air Slash', hits: [NH('Air Slash', 'mid', 11, 8, 4, 5, 12, [33, 105, 52, 70], 28, { aa: [33, 105, 41, 59], st: 0, cx: 'air', air: 34, ar: 10 })] },
  { c: '(in air) K', nm: 'Air Heel Drop', hits: [NH('Air Heel Drop', 'mid', 12, 8, 4, 6, 14, [28, 85, 54, 70], 30, { aa: [28, 85, 42, 58], st: 0, cx: 'air', air: 30, ar: 12 })] },
  // strings
  { c: 'U, I', nm: 'Pommel and Rising Cut', hits: [NH('Pommel Strike', 'high', 8, 2, null, null, null, [46, 78, 92, 112], 12, { st: 12, cx: 'tech' }), NH('Rising Cut', 'high', 15, 5, 24, -10, 'hit:launch', [30, 75, 95, 150], 38, { st: 8 })] },
  { c: 'J, K', nm: 'Kick Combination', hits: [NH('Shin Kick', 'mid', 7, 3, null, null, null, [42, 84, 40, 76], 12, { st: 8, cx: 'tech' }), NH('Front Kick', 'mid', 14, 4, 20, -12, 'hit:kd', [44, 100, 50, 100], 36, { st: 12 })] },
  { c: 'I, I', nm: 'Double Slash', hits: [NH('Drawing Slash', 'mid', 11, 4, null, null, null, [55, 135, 86, 122], 22, { st: 10, cx: 'tech' }), NH('Return Slash', 'mid', 15, 5, 20, -12, 'hit:kd', [55, 140, 70, 122], 40, { st: 6 })] },
  // techniques
  { c: '← → + U', nm: 'Flame Runner', hits: [NH('Flame Runner', 'mid', 22, 3, 21, 2, 6, null, 33, { p: 380 })] },
  { c: '→ → + U', nm: 'Spark Draw', hits: [NH('Spark Draw', 'mid', 22, 6, 26, -14, 'hit:kd', [20, 130, 70, 120], 55, { tr: 260 })] },
  { c: '→ → + I', nm: 'Blaze Combo', hits: [NS('Blaze Cut 1', 'mid', 16, 3, [40, 120, 80, 120], 22, { tr: 120 }), NH('Blaze Cut 2', 'mid', 10, 4, 22, -12, 'hit:kd', [40, 125, 60, 125], 38)] },
  { c: '→ → + J', nm: 'Sliding Cut', hits: [NH('Sliding Cut', 'low', 18, 8, 22, -14, 'hit:kd', [20, 110, 0, 30], 46, { tr: 220 })] },
  { c: '→ → + K', nm: 'Rising Flame', hits: [NH('Rising Flame', 'high', 14, 9, 28, -22, 'hit:launch', [25, 95, 60, 190], 60, { tr: 60 })] },
  { c: '← ← + U', nm: 'Return Flame', hits: [NH('Return Stance', null, 6, 24, 26, null, null, null, 0), NS('Return Flame', 'mid', 5, 5, [30, 110, 70, 125], 40, { })] },
  { c: '← ← + I', nm: 'Flame Wheel', hits: [NS('Flame Wheel 1', 'mid', 14, 4, [10, 120, 70, 125], 24, { tr: 40 }), NH('Flame Wheel 2', 'mid', 8, 5, 24, -14, 'hit:kd', [10, 125, 70, 125], 36)] },
  { c: '← ← + J', nm: 'Back Heel Flame', hits: [NH('Back Heel Flame', 'mid', 16, 5, 20, -10, 'hit:kd', [20, 100, 40, 100], 44, { tr: 100 })] },
  { c: '← ← + K', nm: 'Moon Leap Cut', hits: [NS('Moon Leap', 'mid', 22, 8, [25, 85, 50, 120], 26, { tr: 110 }), NH('Moon Cut', 'high', 10, 7, 26, -16, 'hit:launch', [25, 95, 50, 150], 46)] },
  { c: '(in air) → → + I', nm: 'Falling Flame', hits: [NS('Falling Flame (drop)', 'mid', 11, 14, [30, 90, 40, 80], 30, { air: 110, tr: 60 }), NH('Falling Flame', 'mid', 6, 9, 12, -8, 'hit:down', [30, 95, 40, 90], 40)] },
  { c: '(in air) ← ← + K', nm: 'Heel Wheel', hits: [NS('Heel Wheel (arc)', 'mid', 15, 11, [20, 80, 40, 100], 28, { air: 120, tr: 100 }), NH('Heel Wheel', 'mid', 4, 11, 15, -5, 'hit:bounce', [30, 85, 40, 80], 35, { cx: 'airsuper' })] },
  // supers: Lv2 (← ← + P + K, two bars)
  { c: '← ← + Punch + Kick', nm: 'Lv2 Super: Fire of Kagutsuchi', hits: [NS('Flame Cut 1', null, 7, 7, [40, 120, 40, 125], 41, { tr: 200 }), NS('Flame Cut 2', null, 12, 7, [40, 125, 40, 125], 41), NS('Flame Cut 3', null, 12, 7, [40, 125, 40, 125], 41), NS('Flame Cut 4', null, 12, 7, [40, 130, 40, 125], 41), NH('Kagutsuchi, Descending', null, 12, 7, 30, -20, 'hit:down', [40, 135, 40, 125], 82)] },
  { c: 'Punch + Kick', nm: 'Descent of Kagutsuchi (power-up)', hits: [NH('Burning Blade', null, 10, 8, 31, -24, 'hit:down · power-up', [50, 110, 80, 120], 40)] },
];

/* ---------------------------------------------------------------- Mirai: the move table ---------------------------------------------------------------- */
SPEC_DATA.mirai = [
  { c: 'U', nm: 'Gauntlet Jab', hits: [NH('Gauntlet Jab', 'high', 6, 2, 6, 0, 2, [46, 80, 92, 112], 17, { st: 12, cx: 'tech' })] },
  { c: 'J', nm: 'Quick Boot', hits: [NH('Quick Boot', 'mid', 5, 3, 6, -1, 2, [42, 82, 40, 76], 22, { st: 8, cx: 'tech' })] },
  { c: 'I', nm: 'Charge Shot', hits: [NH('Charge Shot', 'mid', 9, 4, 13, -7, 3, [50, 135, 84, 120], 35, { st: 8, cx: 'tech' })] },
  { c: 'K', nm: 'Jet Boot', hits: [NH('Jet Boot', 'mid', 7, 4, 12, -3, 4, [44, 100, 50, 100], 42, { st: 14, cx: 'tech' })] },
  { c: '↓ + U', nm: 'Low Jab', hits: [NH('Low Jab', 'low', 7, 2, 6, -5, 3, [50, 80, 10, 28], 15, { st: 10, cx: 'tech' })] },
  { c: '↓ + J', nm: 'Low Boot', hits: [NH('Low Boot', 'low', 8, 3, 8, -7, 3, [45, 92, 6, 24], 20, { st: 12, cx: 'tech' })] },
  { c: '↓ + I', nm: 'Upward Blast', hits: [NH('Upward Blast', 'high', 11, 6, 16, -11, 'hit:launch', [26, 66, 90, 165], 40, { st: 10, cx: 'super' })] },
  { c: '↓ + K', nm: 'Slide Boot', hits: [NH('Slide Boot', 'low', 7, 4, 13, -11, 5, [50, 110, 0, 22], 30, { st: 14 })] },
  { c: '(in air) U', nm: 'Air Jab', hits: [NH('Air Jab', 'mid', 6, 10, 4, 2, 10, [40, 75, 59, 75], 15, { aa: [40, 75, 42, 58], st: 0, cx: 'air', air: 36, ar: 6 })] },
  { c: '(in air) J', nm: 'Air Boot', hits: [NH('Air Boot', 'mid', 6, 12, 4, 2, 10, [30, 64, 56, 72], 15, { aa: [30, 64, 42, 58], st: 0, cx: 'air', air: 50, ar: 7 })] },
  { c: '(in air) I', nm: 'Air Charge', hits: [NH('Air Charge', 'mid', 9, 8, 4, 5, 12, [33, 105, 52, 70], 28, { aa: [33, 105, 41, 59], st: 0, cx: 'air', air: 34, ar: 10 })] },
  { c: '(in air) K', nm: 'Air Jet Boot', hits: [NH('Air Jet Boot', 'mid', 10, 8, 4, 6, 14, [28, 85, 54, 70], 30, { aa: [28, 85, 42, 58], st: 0, cx: 'air', air: 30, ar: 12 })] },
  { c: 'U, I', nm: 'Jab and Upward Blast', hits: [NH('Gauntlet Jab', 'high', 6, 2, null, null, null, [46, 80, 92, 112], 12, { st: 12, cx: 'tech' }), NH('Upward Blast', 'high', 13, 5, 24, -10, 'hit:launch', [30, 70, 95, 150], 38, { st: 8 })] },
  { c: 'J, K', nm: 'Boot Combination', hits: [NH('Quick Boot', 'mid', 5, 3, null, null, null, [42, 82, 40, 76], 12, { st: 8, cx: 'tech' }), NH('Jet Boot', 'mid', 12, 4, 20, -12, 'hit:kd', [44, 100, 50, 100], 36, { st: 12 })] },
  { c: 'U, U, U', nm: 'Triple Jab', hits: [NH('Gauntlet Jab', 'high', 6, 2, null, null, null, [46, 80, 92, 112], 10, { st: 12, cx: 'tech' }), NH('Gauntlet Jab 2', 'high', 8, 2, null, null, null, [46, 80, 92, 112], 10, { st: 8 }), NH('Gauntlet Burst', 'high', 10, 3, 22, -9, 'hit:kd', [46, 110, 90, 118], 32, { st: 8 })] },
  { c: '← → + U', nm: 'Micro Missile', hits: [NH('Micro Missile', 'mid', 18, 3, 19, 2, 6, null, 33, { p: 400 })] },
  { c: '→ → + U', nm: 'Air Cannon', hits: [NH('Air Cannon', 'mid', 14, 3, 21, -4, 'hit:kd', null, 48, { p: 420 })] },
  { c: '→ → + I', nm: 'Gadget Barrage', hits: [NS('Gadget Shot 1', 'mid', 12, 3, [40, 125, 80, 120], 14, { tr: 60 }), NS('Gadget Shot 2', 'mid', 7, 3, [40, 125, 80, 120], 14), NH('Gadget Shot 3', 'mid', 7, 4, 22, -12, 'hit:kd', [40, 130, 80, 120], 24)] },
  { c: '→ → + J', nm: 'Jet Kick', hits: [NH('Jet Kick', 'mid', 14, 6, 22, -12, 'hit:kd', [10, 120, 20, 100], 50, { tr: 340 })] },
  { c: '→ → + K', nm: 'Tornado Upper', hits: [NH('Tornado Upper', 'high', 12, 9, 28, -22, 'hit:launch', [25, 95, 60, 190], 58, { tr: 60 })] },
  { c: '← ← + U', nm: 'Wind Wall', hits: [NH('Wind Wall Stance', null, 6, 24, 26, null, null, null, 0), NS('Wind Burst', 'mid', 5, 5, [20, 110, 50, 140], 38, { })] },
  { c: '← ← + I', nm: 'Typhoon Ball', hits: [NH('Typhoon Ball', 'mid', 26, 8, 22, 6, 'hit:stun', null, 70, { p: 350 })] },
  { c: '← ← + J', nm: 'Backstep Boost', hits: [NH('Backstep Boost', 'mid', 16, 6, 20, -10, 'hit:kd', [20, 100, 40, 100], 42, { tr: 140 })] },
  { c: '← ← + K', nm: 'Windmill Kick', hits: [NS('Windmill Kick 1', 'mid', 16, 6, [20, 90, 40, 110], 24, { tr: 30 }), NH('Windmill Kick 2', 'mid', 8, 7, 26, -16, 'hit:launch', [20, 95, 40, 140], 42)] },
  { c: '(in air) → → + I', nm: 'Air Dash Punch', hits: [NS('Air Dash Punch (dash)', 'mid', 9, 14, [30, 90, 40, 80], 30, { air: 110, tr: 90 }), NH('Air Dash Punch', 'mid', 6, 9, 12, -8, 'hit:down', [30, 100, 40, 90], 38)] },
  { c: '(in air) ← ← + K', nm: 'Jet Flip Kick', hits: [NS('Jet Flip Kick (arc)', 'mid', 15, 11, [20, 80, 40, 100], 28, { air: 120, tr: 100 }), NH('Jet Flip Kick', 'mid', 4, 11, 15, -5, 'hit:bounce', [30, 85, 40, 80], 35, { cx: 'airsuper' })] },
  { c: '← ← + Punch + Kick', nm: 'Lv2 Super: Hyper Typhoon Cannon', hits: [NS('Typhoon Shot 1', null, 7, 7, [40, 140, 40, 125], 40, { tr: 160 }), NS('Typhoon Shot 2', null, 12, 7, [40, 150, 40, 125], 40), NS('Typhoon Shot 3', null, 12, 7, [40, 160, 40, 125], 40), NS('Typhoon Shot 4', null, 12, 7, [40, 170, 40, 125], 40), NH('Hyper Typhoon Cannon', null, 12, 7, 30, -20, 'hit:down', [40, 190, 30, 130], 80)] },
  { c: 'Punch + Kick', nm: 'Full Boost (power-up)', hits: [NH('Full Boost', null, 10, 8, 31, -24, 'hit:down · power-up', [50, 110, 80, 120], 40)] },
];

/* ---------------------------------------------------------------- how each is played ---------------------------------------------------------------- */
SPEC_CFG.kagu = {
  idle: 'kgIdle', crouch: 'kgCrouch', aura: '255,130,50', power: ['KAGUTSUCHI DESCENDS', '迦具土降ろし'],
  normals: { U: { pose: 'kgU', wind: 'kgUW' }, J: { pose: 'kgJ', wind: 'kgJW' }, I: { pose: 'kgI', wind: 'kgIW' }, K: { pose: 'kgK', wind: 'kgKW' },
    dU: { pose: 'kgdU', wind: 'cPunchW' }, dJ: { pose: 'kgdJ', wind: 'crouch' }, dI: { pose: 'kgdI', wind: 'kgRiseW' }, dK: { pose: 'kgdK', wind: 'crouch' } },
  air: { p0: { pose: 'jPunch', poseA: 'jPunch', wind: 'jump' }, k0: { pose: 'jKick', poseA: 'jKick', wind: 'jump' }, p1: { pose: 'kgAirI', poseA: 'kgAirI', wind: 'kgDropW' }, k1: { pose: 'kgAirK', poseA: 'kgAirK', wind: 'jump' } },
  strings: { 'U, I': ['kgS1'], 'J, K': ['kgS2'], 'I, I': ['kgS3'] },
  stringPose: { kgS1: ['kgRiseW', 'kgRise'], kgS2: ['kgKW', 'kgK'], kgS3: ['kgIW', 'kgI'] },
  tech: {
    '← → + U': { id: 'kgFlame', slot: 'bf:lp', mode: 'shot' },
    '→ → + U': { id: 'kgSpark', slot: 'fP', mode: 'seq', go: 'dash', goPose: 'kgIai', dsp: 14, poses: ['kgIaiCut'], winds: ['kgIai'] },
    '→ → + I': { id: 'kgBlaze', slot: 'fPH', mode: 'seq', go: 'step', poses: ['kgI', 'kgSpin'], winds: ['kgIW', 'kgSpinW'] },
    '→ → + J': { id: 'kgSlide', slot: 'fK', mode: 'seq', go: 'dash', goPose: 'kgdK', dsp: 14, poses: ['kgdK'], winds: ['crouch'] },
    '→ → + K': { id: 'kgRise', slot: 'fKH', mode: 'seq', go: 'dash', goPose: 'kgRiseW', dsp: 9, poses: ['kgRise'], winds: ['kgRiseW'] },
    '← ← + U': { id: 'kgParry', slot: 'bP', mode: 'parry', counter: 'kgCounter', base: 'pushParry', parryPose: 'kgParry', poses: ['kgParryCut'], winds: ['kgParry'] },
    '← ← + I': { id: 'kgWheel', slot: 'bPH', mode: 'seq', go: 'step', poses: ['kgSpin', 'kgI'], winds: ['kgSpinW', 'kgIW'] },
    '← ← + J': { id: 'kgHeel', slot: 'bK', mode: 'seq', go: 'backstep', poses: ['kgK'], winds: ['kgKW'] },
    '← ← + K': { id: 'kgMoon', slot: 'bKH', mode: 'seq', go: 'leap', goPose: 'jump', poses: ['kgDrop', 'kgRise'], winds: ['kgDropW', 'kgRiseW'] },
    '(in air) → → + I': { id: 'kgFall', mode: 'seq', go: 'air', air: 'drop', poses: ['kgDrop', 'kgDrop'], winds: ['kgDropW', 'kgDropW'] },
    '(in air) ← ← + K': { id: 'kgHeelWheel', mode: 'seq', go: 'air', air: 'flip', travel: 110, poses: ['kgAirK'], winds: ['tuck'] },
  },
  supers: {
    'Punch + Kick': { id: 'kgLv1', go: 'step', poses: ['kgSup3'], winds: ['kgSup1'] },
    '← ← + Punch + Kick': { id: 'kgLv2', go: 'dash', goPose: 'kgIai', poses: ['kgIaiCut', 'kgSpin', 'kgI', 'kgSpin', 'kgSup3'], winds: ['kgIai', 'kgSpinW', 'kgIW', 'kgSpinW', 'kgSup2'] },
  },
};
SPEC_CFG.mirai = {
  idle: 'mrIdle', crouch: 'mrCrouch', aura: '88,224,255', power: ['FULL BOOST', 'フルブースト'],
  normals: { U: { pose: 'mrU', wind: 'mrUW' }, J: { pose: 'mrJ', wind: 'mrJW' }, I: { pose: 'mrI', wind: 'mrIW' }, K: { pose: 'mrK', wind: 'mrKW' },
    dU: { pose: 'mrdU', wind: 'cPunchW' }, dJ: { pose: 'mrdJ', wind: 'crouch' }, dI: { pose: 'mrdI', wind: 'mrUpperW' }, dK: { pose: 'mrdK', wind: 'crouch' } },
  air: { p0: { pose: 'jPunch', poseA: 'jPunch', wind: 'jump' }, k0: { pose: 'jKick', poseA: 'jKick', wind: 'jump' }, p1: { pose: 'mrAirP', poseA: 'mrAirP', wind: 'mrCannonW' }, k1: { pose: 'mrAirK', poseA: 'mrAirK', wind: 'jump' } },
  strings: { 'U, I': ['mrS1'], 'J, K': ['mrS2'], 'U, U, U': ['mrS3', 'mrS4'] },
  stringPose: { mrS1: ['mrUpperW', 'mrUpper'], mrS2: ['mrKW', 'mrK'], mrS3: ['mrUW', 'mrU'], mrS4: ['mrIW', 'mrI'] },
  tech: {
    '← → + U': { id: 'mrMissile', slot: 'bf:lp', mode: 'shot' },
    '→ → + U': { id: 'mrAirCannon', slot: 'fP', mode: 'shot' },
    '→ → + I': { id: 'mrBarrage', slot: 'fPH', mode: 'seq', go: 'step', poses: ['mrCannon', 'mrCannon', 'mrCannon'], winds: ['mrCannonW', 'mrCannonW', 'mrCannonW'] },
    '→ → + J': { id: 'mrJetKick', slot: 'fK', mode: 'seq', go: 'dash', goPose: 'mrJet', dsp: 17, poses: ['mrJet'], winds: ['mrJetW'] },
    '→ → + K': { id: 'mrUpper', slot: 'fKH', mode: 'seq', go: 'dash', goPose: 'mrUpperW', dsp: 9, poses: ['mrUpper'], winds: ['mrUpperW'] },
    '← ← + U': { id: 'mrParry', slot: 'bP', mode: 'parry', counter: 'mrCounter', base: 'pushParry', parryPose: 'mrParry', poses: ['mrParryShot'], winds: ['mrParry'] },
    '← ← + I': { id: 'mrTyphoon', slot: 'bPH', mode: 'shot' },
    '← ← + J': { id: 'mrBack', slot: 'bK', mode: 'seq', go: 'backstep', poses: ['mrK'], winds: ['mrKW'] },
    '← ← + K': { id: 'mrMill', slot: 'bKH', mode: 'seq', go: 'step', poses: ['mrSpin', 'mrSpin'], winds: ['mrSpinW', 'mrSpinW'] },
    '(in air) → → + I': { id: 'mrAirDash', mode: 'seq', go: 'air', air: 'drop', poses: ['mrAirP', 'mrAirP'], winds: ['mrCannonW', 'mrCannonW'] },
    '(in air) ← ← + K': { id: 'mrFlip', mode: 'seq', go: 'air', air: 'flip', travel: 110, poses: ['mrAirK'], winds: ['tuck'] },
  },
  supers: {
    'Punch + Kick': { id: 'mrLv1', go: 'step', poses: ['mrSup3'], winds: ['mrSup1'] },
    '← ← + Punch + Kick': { id: 'mrLv2', go: 'step', poses: ['mrSup3', 'mrSup3', 'mrSup3', 'mrSup3', 'mrSup3'], winds: ['mrSup1', 'mrSup1', 'mrSup1', 'mrSup1', 'mrSup2'] },
  },
};

/* ---------------------------------------------------------------- sample combos and Japanese names ---------------------------------------------------------------- */
const NF_COMBOS = {
  kagu: [
    { type: 'Links', n: 'Pommel into rising cut', tier: 'Short · medium', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }] },
    { type: 'Cancels', n: 'Slash into Spark Draw', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '→ → + U', k: 'tcancel' }] },
    { type: 'Cancels', n: 'Slash into Blaze Combo', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '→ → + I', k: 'tcancel' }] },
    { type: 'Cancels', n: 'Slash into Flame Wheel', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '← ← + I', k: 'tcancel' }] },
    { type: 'Juggles', n: 'Rising slash, Spark Draw', tier: 'Medium · strong', bars: '0', steps: [{ r: '↓ + I' }, { r: 'I', k: 'juggle' }] },
    { type: 'Cancels', n: 'Kick string into Rising Flame', tier: 'Short · strong', bars: '0', steps: [{ r: 'J, K', h: 0 }, { r: '→ → + K', k: 'tcancel' }] },
    { type: 'Supers', n: 'Slash into Fire of Kagutsuchi', tier: 'Long · strong', bars: '2', steps: [{ r: 'I' }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
    { type: 'Power-up', n: 'Burning blade string', tier: 'Medium · strong', bars: '0', awk: true, ax: 420, bx: 500, steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }] },
  ],
  mirai: [
    { type: 'Links', n: 'Triple jab', tier: 'Short · weak', bars: '0', steps: [{ r: 'U, U, U', h: 0 }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
    { type: 'Links', n: 'Jab into upward blast', tier: 'Short · medium', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }] },
    { type: 'Cancels', n: 'Charge Shot into Air Cannon', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '→ → + U', k: 'tcancel' }] },
    { type: 'Cancels', n: 'Charge Shot into Jet Kick', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '→ → + J', k: 'tcancel' }] },
    { type: 'Cancels', n: 'Charge Shot into Gadget Barrage', tier: 'Short · medium', bars: '0', steps: [{ r: 'I' }, { r: '→ → + I', k: 'tcancel' }] },
    { type: 'Juggles', n: 'Upward blast, Tornado Upper', tier: 'Medium · strong', bars: '0', steps: [{ r: '↓ + I' }, { r: '→ → + K', k: 'juggle' }] },
    { type: 'Supers', n: 'Charge Shot into Hyper Typhoon Cannon', tier: 'Long · strong', bars: '2', steps: [{ r: 'I' }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
    { type: 'Power-up', n: 'Boosted triple jab', tier: 'Medium · strong', bars: '0', awk: true, ax: 420, bx: 500, steps: [{ r: 'U, U, U', h: 0 }, { r: 'U, U, U', h: 1, k: 'string' }, { r: 'U, U, U', h: 2, k: 'string' }] },
  ],
};
const NF_JA = { // move names (every hit's name too) and sample-combo names
  'Pommel Strike': '柄打ち', 'Shin Kick': 'すね蹴り', 'Drawing Slash': '抜刀の大振り', 'Front Kick': '蹴り', 'Low Pommel': '下段柄打ち', 'Low Cut': '下段斬り', 'Rising Slash': '斬り上げ', 'Ankle Sweep': '足払い',
  'Air Pommel': '空中柄打ち', 'Air Kick': '空中蹴り', 'Air Slash': '空中斬り', 'Air Heel Drop': '空中かかと落とし', 'Pommel and Rising Cut': '柄打ち・昇り斬り', 'Rising Cut': '昇り斬り', 'Kick Combination': '蹴り連携', 'Double Slash': '二連斬り', 'Return Slash': '返し斬り',
  'Flame Runner': '火走り', 'Spark Draw': '火花（居合）', 'Blaze Combo': '烈火の連斬', 'Blaze Cut 1': '烈火斬り一', 'Blaze Cut 2': '烈火斬り二', 'Sliding Cut': '滑り斬り', 'Rising Flame': '昇り火', 'Return Flame': '返し火', 'Return Stance': '返しの構え',
  'Flame Wheel': '火炎車', 'Flame Wheel 1': '火炎車一', 'Flame Wheel 2': '火炎車二', 'Back Heel Flame': '後ろ火かかと', 'Moon Leap Cut': '月跳び斬り', 'Moon Leap': '月跳び', 'Moon Cut': '月斬り', 'Falling Flame': '降り火', 'Falling Flame (drop)': '降り火（落下）',
  'Heel Wheel': '輪かかと', 'Heel Wheel (arc)': '輪かかと（弧）', 'Lv2 Super: Fire of Kagutsuchi': 'Lv2超必殺技：火之迦具土', 'Fire of Kagutsuchi': '火之迦具土', 'Flame Cut 1': '火斬り一', 'Flame Cut 2': '火斬り二', 'Flame Cut 3': '火斬り三', 'Flame Cut 4': '火斬り四', 'Kagutsuchi, Descending': '迦具土降臨',
  'Descent of Kagutsuchi (power-up)': '迦具土降ろし', 'Burning Blade': '燃える刃',
  'Gauntlet Jab': 'ガントレット', 'Gauntlet Jab 2': 'ガントレット二', 'Gauntlet Burst': 'ガントレット連射', 'Quick Boot': 'すばやいブーツ', 'Charge Shot': 'チャージ弾', 'Jet Boot': 'ジェットブーツ', 'Low Jab': '下段ジャブ', 'Low Boot': '下段ブーツ', 'Upward Blast': '突き上げ弾', 'Slide Boot': 'スライディング',
  'Air Jab': '空中ジャブ', 'Air Boot': '空中ブーツ', 'Air Charge': '空中チャージ', 'Air Jet Boot': '空中ジェットブーツ', 'Jab and Upward Blast': 'ジャブ・突き上げ弾', 'Boot Combination': 'ブーツ連携', 'Triple Jab': '三連ジャブ',
  'Micro Missile': 'マイクロミサイル', 'Air Cannon': 'エアキャノン', 'Gadget Barrage': 'ガジェット連射', 'Gadget Shot 1': 'ガジェット弾一', 'Gadget Shot 2': 'ガジェット弾二', 'Gadget Shot 3': 'ガジェット弾三', 'Jet Kick': 'ジェットキック', 'Tornado Upper': '竜巻アッパー',
  'Wind Wall': '風の壁', 'Wind Wall Stance': '風の壁の構え', 'Wind Burst': '風の反撃', 'Typhoon Ball': '台風弾', 'Backstep Boost': 'バックブースト', 'Windmill Kick': '風車キック', 'Windmill Kick 1': '風車キック一', 'Windmill Kick 2': '風車キック二',
  'Air Dash Punch': '空中ダッシュパンチ', 'Air Dash Punch (dash)': '空中ダッシュパンチ（ダッシュ）', 'Jet Flip Kick': 'ジェット宙返り蹴り', 'Jet Flip Kick (arc)': 'ジェット宙返り蹴り（弧）', 'Lv2 Super: Hyper Typhoon Cannon': 'Lv2超必殺技：ハイパー台風キャノン', 'Hyper Typhoon Cannon': 'ハイパー台風キャノン',
  'Typhoon Shot 1': '台風弾一', 'Typhoon Shot 2': '台風弾二', 'Typhoon Shot 3': '台風弾三', 'Typhoon Shot 4': '台風弾四', 'Full Boost (power-up)': 'フルブースト', 'Full Boost': 'フルブースト',
};
const NF_COMBO_JA = { 'Pommel into rising cut': '柄打ちから昇り斬り', 'Slash into Spark Draw': '抜刀から火花', 'Slash into Blaze Combo': '抜刀から烈火の連斬', 'Slash into Flame Wheel': '抜刀から火炎車', 'Rising slash, Spark Draw': '斬り上げから火花', 'Kick string into Rising Flame': '蹴り連携から昇り火',
  'Slash into Fire of Kagutsuchi': '抜刀から火之迦具土', 'Burning blade string': '燃える刃の連携', 'Triple jab': '三連ジャブ', 'Jab into upward blast': 'ジャブから突き上げ弾', 'Charge Shot into Air Cannon': 'チャージ弾からエアキャノン', 'Charge Shot into Jet Kick': 'チャージ弾からジェットキック',
  'Charge Shot into Gadget Barrage': 'チャージ弾からガジェット連射', 'Upward blast, Tornado Upper': '突き上げ弾から竜巻アッパー', 'Charge Shot into Hyper Typhoon Cannon': 'チャージ弾からハイパー台風キャノン', 'Boosted triple jab': 'ブースト中の三連ジャブ' };
Object.assign(LABEL_JA, NF_JA);

/* ---------------------------------------------------------------- the four shots ---------------------------------------------------------------- */
// the numbers (発生, 硬直差, damage) are the table's: spec-engine.js sets them on the move; what a shot is — how fast, how big, what it does on a hit — is here
const NF_SHOT = {
  kgFlame:     { label: 'Flame Runner',  pose: 'kgIaiCut', wind: 'kgIai', type: 'kgwave',    y: 52,  vx: 11, r: 24, life: 36, kd: false, height: 'mid', sfx: 'slash' },
  mrMissile:   { label: 'Micro Missile', pose: 'mrCannon', wind: 'mrCannonW', type: 'mrmissile', y: 112, vx: 15, r: 11, life: 28, kd: false, height: 'mid', sfx: 'shot' },
  mrAirCannon: { label: 'Air Cannon',    pose: 'mrCannon', wind: 'mrCannonW', type: 'mrcannon',  y: 114, vx: 17, r: 18, life: 26, kd: true,  height: 'mid', sfx: 'shot' },
  mrTyphoon:   { label: 'Typhoon Ball',  pose: 'mrCannon', wind: 'mrCannonW', type: 'mrtyphoon', y: 100, vx: 7,  r: 32, life: 52, kd: false, stun: 36, height: 'mid', sfx: 'orb' },
};
for (const t of ['kgwave', 'mrmissile', 'mrcannon', 'mrtyphoon']) PJ.add(t);
{ const base = specialMoveBase; specialMoveBase = function (id) {
  const S = NF_SHOT[id]; if (!S) return base.apply(this, arguments);
  return { id, label: S.label, height: S.height, startup: 14, active: 2, recovery: 10, fixedFrames: true, wind: S.wind, pose: S.pose, hitbox: null, aura: false,
    onFrame(f, o, mf) { f.vx *= 0.6; if (mf !== f.move.startup) return; const e = KT[id] || {}; sfx(S.sfx);
      spawnPJ(f, S.type, { x: f.x + f.facing * 64 * f.ch.scale, y: S.y, vx: f.facing * S.vx, life: S.life, r: S.r,
        h: { dmg: e.dmg || 30, stun: S.stun || 18, bstun: 8, push: 2, gdrain: 8, kd: !!S.kd, kdVx: 9, kdVy: 6, height: S.height, label: e.label || S.label } });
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
// Kagutsuchi, powered up (P + K): every blow that lands sets them burning for 3 s (the same slow burn as Tanaka's devil: 1 HP every 0.3 s, it never kills).
// Mirai, in Full Boost: +10% damage.
{ const base = applyHit; applyHit = function (a, d, h) {
  if (d && d.ch && d.ch.takeMul && h && h.dmg) arguments[2] = h = { ...h, dmg: Math.round(h.dmg * d.ch.takeMul) };
  if (a && a.key === 'mirai' && isSpec(a) && a.kAwake > 0 && h && h.dmg) arguments[2] = h = { ...h, dmg: Math.round(h.dmg * 1.1) };
  const r = base.apply(this, arguments);
  if (r === 'hit' && a && d && a !== d && a.key === 'kagu' && isSpec(a) && a.kAwake > 0 && d.hp > 1) { if (!(d.taBurnT > 0)) popText(d.x, GROUND - d.y - 190, L('BURNING!', '炎上！'), '255,120,60'); d.taBurnT = TA_BURN.t; }
  if (r === 'hit' && a && a.key === 'mirai' && isSpec(a)) a.mBat = Math.min(100, (a.mBat == null ? 100 : a.mBat) + 4); // (a hit tops the battery up)
  return r; }; }
// Mirai's battery (0–100, shown on the pack on her back and under her feet): steering in the air drains it, an air dash costs 25, standing on the floor charges it.
// With it flat she can't steer. Double-tap → → (or ← ←) in the air, with no button, for an air dash: a short, flat, fast burst, once per jump (Full Boost: no limit, no cost).
const MR = { drain: 0.25, charge: 0.6, dashCost: 25, dashV: 10.5, dashT: 13 };
{ const base = update; update = function (f, o, inp) {
  if (!(f && f.key === 'mirai' && isSpec(f) && game.phase === 'fight')) return base.apply(this, arguments);
  if (f.mBat == null) f.mBat = 100;
  const boost = f.kAwake > 0, h = (inp && inp.h) || 0, air = f.y > 0 && f.state === 'jump', free = air || (f.y > 0 && f.state === 'attack' && f.move && f.move.air && f.move.normal);
  // the game's own double tap (inp.dashTap: 1 = toward them, -1 = away) starts the air dash
  const tap = air && !(f.mDash > 0) && inp && inp.dashTap ? inp.dashTap * (f.facing || 1) : 0;
  if (tap && (boost || (!f.mDashed && f.mBat >= MR.dashCost)) && !(f.grabLock > 0)) {
    f.mDash = MR.dashT; f.mDashD = tap; f.mDashed = !boost; if (!boost) f.mBat -= MR.dashCost; f.vx = tap * MR.dashV;
    sfx('swing'); for (let i = 0; i < 8; i++) parts.push({ type: 'spark', x: f.x - tap * 20, y: GROUND - f.y - rnd(20, 90), vx: -tap * rnd(2, 6), vy: rnd(-1, 1), life: 12, max: 12, col: '150,235,255' });
    popText(f.x, GROUND - f.y - 150, L('AIR DASH!', 'エアダッシュ！'), '140,230,255');
  }
  if (f.y <= 0) { f.mDashed = false; f.mDash = 0; f.mBat = Math.min(100, f.mBat + (boost ? 1.5 : MR.charge)); }
  else if (free && h && !boost && !(f.mDash > 0)) f.mBat = Math.max(0, f.mBat - MR.drain);
  if (free && f.mBat <= 0 && !boost && inp && inp.h) arguments[2] = inp = { ...inp, h: 0 }; // flat battery: no steering (the momentum of the jump stays)
  if (f.mDash > 0 && (f.state === 'jump' || f.state === 'attack') && f.y > 0) {
    const y0 = f.y; f.mDash--; const r = base.apply(this, arguments);
    if (f.y > 0 && f.state !== 'hitstun' && f.state !== 'knock') { f.y = y0; f.vy = 0; f.vx = f.mDashD * MR.dashV * (0.55 + 0.45 * f.mDash / MR.dashT); }
    else f.mDash = 0;
    if (globalT % 2 === 0) parts.push({ type: 'spark', x: f.x - f.mDashD * 26, y: GROUND - f.y - rnd(20, 90), vx: -f.mDashD * rnd(1, 3), vy: rnd(-1, 1), life: 10, max: 10, col: '150,235,255' });
    return r;
  }
  f.mDash = 0;
  return base.apply(this, arguments);
}; }
// (a small battery bar under her feet)
{ const base = drawFighter; drawFighter = function (f) {
  const r = base.apply(this, arguments);
  if (f && f.key === 'mirai' && isSpec(f) && game.phase !== 'menu' && !f.ko) { const w = 46, v = f.kAwake > 0 ? 1 : Math.max(0, Math.min(1, (f.mBat == null ? 100 : f.mBat) / 100)), x = f.x - w / 2, y = GROUND + 12;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x - 1, y - 1, w + 2, 6); ctx.fillStyle = f.kAwake > 0 ? '#ffe066' : v > 0.25 ? '#6ee7ff' : '#ff6a6a'; ctx.fillRect(x, y, w * v, 4); ctx.restore(); }
  return r; }; }

/* ---- the CPU: how Kagutsuchi and Mirai fight (called from CPU.decide in input-cpu.js; null = leave it to the usual plan) ---- */
// U = lp, I = hp, J = lk, K = hk. Both parry with ← ← + U against a blow that is just starting.
function nfCpu(f, o, dist, r) {
  const idle = !['attack', 'hitstun', 'knock', 'blockstun', 'down', 'getup'].includes(o.state), proj = projs.some(q => q.owner === o && !q.dead), threat = o.state === 'attack' && o.move && o.y <= 0;
  if (threat && dist < 150 && o.move.startup >= 10 && o.mf <= Math.max(2, o.move.startup - 6) && r < 0.28) return { btn: 'lp', bb: true }; // (a blow is starting: parry it)
  if (o.y > 40 && o.state !== 'knock' && dist < 150 && r < 0.4) return f.key === 'kagu' ? { btn: 'hp', down: true } : { btn: 'hk', ff: true }; // (they're coming down on us: Rising Slash / Rising Boot)
  if (f.key === 'kagu') {
    if (dist > 360) return idle && r < 0.4 ? { btn: 'lp', bf: true } : r < 0.6 ? { dash: 1 } : r < 0.7 ? { jump: 1 } : { walk: 1 }; // (the fire wave from afar, or close in)
    if (dist > 230) return r < 0.2 ? { btn: 'lp', ff: true } : r < 0.34 ? { btn: 'lk', ff: true } : r < 0.46 ? { btn: 'hp', ff: true } : r < 0.55 && idle ? { btn: 'lp', bf: true } : r < 0.62 ? { jump: 1 } : { walk: 1 };
    if (dist > 140) return r < 0.14 ? { btn: 'hk', bb: true } : r < 0.26 ? { btn: 'hp', bb: true } : r < 0.38 ? { btn: 'lk', ff: true } : r < 0.5 ? { btn: 'hp' } : r < 0.56 ? { btn: 'lk', bb: true } : { walk: 1 }; // (the wheel, the leap, the draw: out to the blade's reach)
    if (r < 0.2) return { btn: 'lp' }; if (r < 0.34) return { btn: 'lk' }; if (r < 0.44) return { btn: 'hp' }; if (r < 0.54) return { btn: 'lk', dir: 'd' };
    if (r < 0.62) return { btn: 'hk' }; if (r < 0.7) return { btn: 'lp', dir: 'd' }; if (r < 0.76) return { btn: 'hp', dir: 'd' };
    return r < 0.88 ? {} : { walk: -1 };
  }
  // Mirai: shots and jets from a distance, in and out with the air dash; up close she is quick but frail, so she backs off or jumps away
  if (dist > 380) return idle && r < 0.26 ? { btn: 'lp', bf: true } : r < 0.4 ? { btn: 'hp', bb: true } : r < 0.52 ? { btn: 'lp', ff: true } : r < 0.66 ? { jump: 1 } : r < 0.74 ? { dash: 1 } : { walk: 1 };
  if (dist > 220) return r < 0.2 ? { btn: 'lk', ff: true } : r < 0.32 ? { btn: 'lp', ff: true } : r < 0.42 && idle ? { btn: 'lp', bf: true } : r < 0.55 ? { jump: 1 } : r < 0.62 ? { btn: 'hp', bb: true } : { walk: 1 };
  if (dist > 120) return r < 0.2 ? { btn: 'hp', ff: true } : r < 0.34 ? { btn: 'lk', ff: true } : r < 0.46 ? { btn: 'hp' } : r < 0.54 ? { btn: 'lk', bb: true } : r < 0.62 ? { jump: -1 } : r < 0.7 ? { walk: -1 } : { walk: 1 };
  if (r < 0.2) return { btn: 'lp' }; if (r < 0.32) return { btn: 'lk' }; if (r < 0.4) return { btn: 'hp' }; if (r < 0.48) return { btn: 'hk', ff: true };
  if (r < 0.55) return { btn: 'hk', bb: true }; if (r < 0.62) return { btn: 'lk', dir: 'd' }; if (r < 0.68) return { btn: 'lp', dir: 'd' };
  return r < 0.78 ? { jump: -1 } : r < 0.88 ? { walk: -1 } : {};
}
// in the air, Mirai air-dashes toward them (or away from a danger) when the battery has it; true = she did
function nfAir(f, o, dist, fwd, out) {
  if (f.key !== 'mirai' || !isSpec(f)) return false;
  const boost = f.kAwake > 0, can = !(f.mDash > 0) && (boost || (!f.mDashed && (f.mBat == null ? 100 : f.mBat) >= 25));
  if (dist > 110) out.h = fwd; // (steer toward them)
  if (can && f.y > 70 && dist > 170 && Math.random() < (boost ? 0.14 : 0.07)) { out.dashTap = 1; out.h = fwd; return true; }
  if (can && f.y > 70 && dist < 90 && o.state === 'attack' && Math.random() < 0.08) { out.dashTap = -1; out.h = -fwd; return true; } // (away from a blow)
  return false;
}
