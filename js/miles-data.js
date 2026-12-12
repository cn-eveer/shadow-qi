'use strict';
/* ================= Miles (マイル, key: miles, 1.7.13): the fighter, his poses, his move table ================= */
// A runner. Quick to start, slow to finish: every attack comes out sooner than the others' and takes longer to recover from.
// His dashes are straight lines: he cannot steer, he runs THROUGH the opponent and stops behind them, and for most of the run the body is only a streak of light.
// → → moves run forward through them; ← ← moves run away, kick the wall (or the air) and come back. U-moves of both are plain movement with a short invincible window.
// Everything here is data; what the runs do (the path, the fade, the streak) is in miles-style.js, how he is drawn in miles-draw.js.
CHARS.miles = {
  name: 'MILES', title: 'Line Runner', nameJa: 'マイル', titleJa: '直線の疾走者', dmgMul: 1, scale: 0.95, walk: 4.6, back: 3.8, jumpX: 5.0, jumpV: 19, jugDmg: 1,
  pDmg: 1, kDmg: 1, pReach: 1, kReach: 1, chargeRate: 0.7, auraCol: '120,225,255', fxCol: '170,238,255',
  sp: {}, spBF: {}, sup: null,
  colors: { top: '#f4fbff', bottom: '#38b4ff', hair: '#ffcf4a', shoe: '#ffffff', accent: '#2fe6ff', stripe: '#ff8a2a', skin: '#f0c9a4', glove: '#ffffff' },
  meterCol: ['#2fb7e8', '#e4f8ff'], bannerCol: 'rgba(40,150,210,.9)', idle: 'mlIdle', chargePose: 'mlPower', winPose: 'mlWin', atkCD: 7, recoverT: 8, hitFx: 'star',
};
Object.assign(CHARS.miles, { altColors: { ...CHARS.miles.colors, top: '#26304d', bottom: '#ff7a3a', hair: '#3a2a24', accent: '#ffd84a', stripe: '#ffffff', glove: '#26304d', shoe: '#e8eefc' } });
CHARS.miles.key = 'miles';
CHARS.miles.takeMul = 1000 / 850; // (about 85% HP: he takes about 18% more damage)
GHOST_TINT.miles = new Proxy({}, { get: () => '#bfeaff' });
DEMO_VS.miles = 'ninja';

/* ---- poses: a sprinter's body, long strides, everything leaning forward ---- */
{ const P = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l }), CL = [85, -15, 20, -90];
  Object.assign(POSES, {
    mlIdle: P(22, 62, 150, -48, 10, 32, -8, -40, -80), mlHit: P(-28, -34, 30, -60, 10, 16, 14, -26, -50), mlCrouch: P(42, 70, 138, 40, 120, ...CL),
    // normals: quick and light — a jab, a front kick, a palm strike, a high roundhouse
    mlUW: P(12, -30, 40, 40, 100, 70, -50, -28, -16), mlU: P(14, -36, 40, 40, 96, 104, 98, -32, -22),
    mlJW: P(8, 50, 118, 30, 108, 46, -34, -28, -16), mlJ: P(16, 62, 112, 30, 100, 88, 72, -30, -20),
    mlIW: P(-14, -30, 40, 40, 96, 162, 150, -28, -16), mlI: P(30, -36, 30, 50, 90, 62, 52, -42, -26),
    mlKW: P(12, 40, 100, -20, 60, 22, -64, -26, -14), mlK: P(-12, 40, 100, -50, 10, 102, 98, -32, -18),
    mldUW: P(44, 40, 100, 40, 100, ...CL), mldU: P(52, 30, 80, 22, 60, 88, 82, ...CL.slice(2)), mldJW: P(42, 60, 100, 30, 90, ...CL), mldJ: P(50, 52, 82, 40, 70, 98, 92, 20, -90),
    mldIW: P(46, 40, 90, 30, 80, ...CL), mldI: P(-16, 30, 90, 10, 70, 142, 150, -22, -20), mldKW: P(46, 50, 90, 40, 80, ...CL), mldK: P(58, 60, 90, 40, 80, 92, 88, 40, -84),
    mlAirU: P(18, -30, 40, 30, 90, 100, 92, -10, -60), mlAirJ: P(12, 50, 100, 20, 90, 72, 40, -20, -60), mlAirI: P(34, -30, 40, 50, 90, 62, 40, -20, -70), mlAirK: P(-6, 60, 110, 20, 90, 102, 98, -30, -70),
    mlAirIW: P(-8, 150, 130, 20, 90, 40, -40, -20, -60),
    // runs: the sprinter's set, the stride, the chop thrown on the run, the slide, the dive along the line, the skid
    mlSet: P(60, 10, 40, -50, -20, 78, -8, -50, -80), mlRun: P(54, -40, 40, 50, 100, 72, 30, -52, -72), mlBack: P(-8, 44, 100, 22, 92, -34, -44, 30, -30),
    mlChop: P(54, -30, 40, 40, 100, 106, 90, -52, -72), mlRise: P(-12, 40, 90, -20, 60, 160, 150, -20, -40), mlDrop: P(-20, 60, 110, 20, 90, 18, 8, 40, 30), mlCharge: P(78, 10, 40, -50, -20, 96, -50, -60, -90), mlLow: P(82, 64, 84, 20, 52, 102, 96, 60, -90), mlLine: P(84, -50, -30, -40, -20, 96, 94, -58, -62),
    mlBrake: P(-22, 60, 92, 22, 62, 72, 34, 22, -40), mlKickPass: P(40, 62, 100, -30, 40, 112, 106, -50, -70),
    mlFlickW: P(26, 40, 100, 20, 90, 30, -10, -30, -14), mlFlick: P(38, 72, 112, 50, 100, 60, 10, -40, -30),
    mlWallKick: P(26, 70, 100, 40, 90, -70, -80, -22, -22), mlTurn: P(30, 90, 120, 60, 100, 30, -10, -34, -20),
    mlSkyW: P(40, 20, 60, -10, 30, 84, -12, -30, -70), mlSky: P(8, 150, 160, 130, 150, 44, -50, -10, -80),
    mlAirRun: P(44, -30, 40, 40, 90, 98, 90, -40, -60), mlAirSide: P(22, 60, 100, 30, 90, 104, 98, -20, -60), mlAirLineK: P(52, -30, 40, 60, 100, 102, 98, 70, 60),
    mlAirBackK: P(-20, 80, 110, 20, 100, 20, -30, -102, -98), mlAirFlip: P(-50, 70, 110, 50, 100, 62, -40, 110, 100), mlAirDive: P(52, 60, 62, 50, 56, 30, -50, -30, -80),
    mlAirFlickW: P(30, 50, 100, 30, 90, 40, -30, -20, -60),
    // supers, tackle, grab, power-up, win, guard, jump
    mlSup: P(50, 54, 58, 40, 46, 74, -30, -24, -84), mlSupW: P(-18, 70, 100, 30, 80, 30, 10, -40, 0),
    mlTkGo: P(50, 14, 62, -6, 42, 58, -10, -46, -30), mlTk: P(36, 76, 100, 14, 44, 62, 0, -50, -34),
    mlGrabReach: P(48, 30, 80, -30, 60, 100, 70, -34, -22), mlGrabThrow: P(-30, 40, 70, 30, 80, 150, 150, -12, 0),
    mlPower: P(8, 152, 100, 40, 94, 20, -8, -28, -16), mlWin: P(-8, 142, 172, 128, 176, 14, -4, -26, -40),
    mlGuard: P(-4, 76, 128, 52, 116, 26, 4, -28, -14), mlCGuard: P(18, 66, 122, 44, 110, ...CL),
    mlJump: P(12, 30, 66, -8, 40, 64, -44, 24, -76), mlLand: P(30, 24, 62, 0, 38, 60, -30, -26, -66),
  }); }

/* ---- the move table ---- */

// 1.7.13: every run has a FIXED length (px), whatever the gap to the opponent: from too far away it simply falls short. out = the run away (to the wall, or at most this far), run = the pass, max/behind = the Flicker (lands `behind` px past them if they are within `max`, else stops at `max`)
const ML_D = { mlCutting: { run: 320 }, mlLowPass: { run: 300 }, mlStraight: { run: 360 }, mlFlicker: { max: 300, behind: 70 }, mlWallDash: { out: 240, run: 360 }, mlCharge: { run: 340 },
  mlAirFlick: { max: 300, behind: 70, drop: 30 }, mlAirSlash: { run: 300 }, mlAirSide: { run: 300 }, mlAirLineK: { run: 300, drop: 220 }, mlAirKickoff: { out: 200, run: 300 }, mlAirRebSlash: { out: 200, run: 320 }, mlAirFlip: { out: 90, run: 300 }, mlAirBackK: { out: 120, run: 300 } };
{ const mv = (nm, h, su, ac, rc, g, ht, a, dm, x) => NH(nm, h, su, ac, rc, g, ht, a, dm, x);
  const move = (nm, su, ac, rc) => NH(nm, null, su, ac, rc, null, null, [0, 1, 0, 1], 0, { mlMove: true }); // (movement only: no hit, no guard numbers)
  SPEC_DATA.miles = [
    // normals: 2 frames sooner than the others', 3 frames longer to recover
    { c: 'U', nm: 'Rush Snap Kick', hits: [mv('Rush Snap Kick', 'high', 4, 2, 9, -3, 2, [46, 84, 92, 114], 16, { st: 12, cx: 'tech' })] },
    { c: 'J', nm: 'Quick Kick', hits: [mv('Quick Kick', 'mid', 3, 3, 9, -4, 2, [42, 82, 40, 76], 20, { st: 8, cx: 'tech' })] },
    { c: 'I', nm: 'Sprint Axe Heel', hits: [mv('Sprint Axe Heel', 'ovh', 7, 5, 11, -8, 5, [38, 108, 40, 140], 34, { st: 8, cx: 'tech' })] },
    { c: 'K', nm: 'Flash Roundhouse', hits: [mv('Flash Roundhouse', 'mid', 5, 4, 15, -6, 4, [44, 100, 50, 100], 40, { st: 12, cx: 'tech' })] },
    { c: '↓ + U', nm: 'Low Shin Kick', hits: [mv('Low Shin Kick', 'low', 5, 2, 9, -8, 3, [50, 80, 10, 28], 14, { st: 10, cx: 'tech' })] },
    { c: '↓ + J', nm: 'Ankle Flick', hits: [mv('Ankle Flick', 'low', 6, 3, 11, -10, 3, [45, 92, 6, 24], 19, { st: 12, cx: 'tech' })] },
    { c: '↓ + I', nm: 'Rising Heel', hits: [mv('Rising Heel', 'high', 9, 6, 19, -14, 'hit:launch', [26, 66, 90, 165], 48, { st: 10, cx: 'super' })] },
    { c: '↓ + K', nm: 'Slide Sweep', hits: [mv('Slide Sweep', 'low', 5, 4, 16, -14, 5, [50, 110, 0, 22], 38, { st: 14 })] },
    // jump attacks
    { c: '(in air) U', nm: 'Air Snap Kick', hits: [mv('Air Snap Kick', 'mid', 4, 10, 6, 2, 10, [40, 75, 59, 75], 15, { aa: [40, 75, 42, 58], st: 0, cx: 'air', air: 36, ar: 6 })] },
    { c: '(in air) J', nm: 'Air Flick', hits: [mv('Air Flick', 'mid', 4, 12, 6, 2, 10, [30, 64, 56, 72], 15, { aa: [30, 64, 42, 58], st: 0, cx: 'air', air: 50, ar: 7 })] },
    { c: '(in air) I', nm: 'Air Drop Heel', hits: [mv('Air Drop Heel', 'mid', 7, 8, 6, 5, 12, [33, 105, 52, 70], 28, { aa: [33, 105, 41, 59], st: 0, cx: 'air', air: 34, ar: 10 })] },
    { c: '(in air) K', nm: 'Air Heel', hits: [mv('Air Heel', 'mid', 8, 8, 6, 6, 14, [28, 85, 54, 70], 30, { aa: [28, 85, 42, 58], st: 0, cx: 'air', air: 30, ar: 12 })] },
    { c: '(in air) ↓ + K', nm: 'Air Dive', hits: [mv('Air Dive', 'mid', 9, 6, 20, -14, 'hit:down', [20, 80, -40, 70], 36, { cx: 'air' })] },
    // strings
    { c: 'U, I', nm: 'Snap and Rising Kick', hits: [mv('Rush Snap Kick', 'high', 4, 2, null, null, null, [46, 80, 92, 112], 11, { st: 12, cx: 'tech' }), mv('Rising Kick', 'high', 11, 5, 22, -12, 'hit:launch', [30, 70, 95, 150], 44, { st: 32 })] },
    { c: 'J, K', nm: 'Kick and Roundhouse', hits: [mv('Quick Kick', 'mid', 3, 3, null, null, null, [42, 82, 40, 76], 12, { st: 8, cx: 'tech' }), mv('Finishing Roundhouse', 'mid', 10, 4, 19, -12, 'hit:kd', [44, 100, 50, 100], 46, { st: 12 })] },
    // → →: the runs forward, THROUGH them (they end behind the opponent)
    { c: '→ → + U', nm: 'Flicker Step', hits: [move('Flicker Step', 6, 2, 4)] },
    { c: '→ → + I', nm: 'Cutting Line', hits: [mv('Cutting Line', 'mid', 12, 8, 30, -24, 'hit:launch', [-20, 95, 70, 130], 62)] },
    { c: '→ → + J', nm: 'Low Pass', hits: [mv('Low Pass', 'low', 12, 8, 24, -18, 8, [-20, 95, 0, 24], 46)] },
    { c: '→ → + K', nm: 'Straight Line', hits: [mv('Straight Line', 'mid', 10, 8, 24, -18, 8, [-20, 95, 50, 125], 54)] },
    // ← ←: the runs away, the kick off the wall, and back through them
    { c: '← ← + U', nm: 'Wall Kick Dash', hits: [move('Wall Kick Dash', 10, 6, 12)] },
    { c: '← ← + I', nm: 'Vertical Liner', hits: [NH('Rising Liner', 'mid', 12, 6, null, null, null, [20, 85, -10, 125], 30, { cx: null }), NH('Vertical Liner', 'ovh', 19, 6, 28, -24, 'hit:kd', [0, 150, -10, 110], 54, { cx: null })] },
    { c: '← ← + J', nm: 'Sky Run', hits: [move('Sky Run', 8, 4, 10)] },
    { c: '← ← + K', nm: 'Charge Dash', hits: [mv('Charge Dash', 'mid', 26, 11, 30, -22, 'hit:launch', [-20, 100, 40, 125], 66)] },
    // air techniques
    { c: '(in air) → → + U', nm: 'Air Flicker', hits: [move('Air Flicker', 6, 2, 4)] },
    { c: '(in air) → → + I', nm: 'Air Cut Kick', hits: [mv('Air Cut Kick', 'mid', 9, 8, 22, -16, 6, [-20, 100, -20, 90], 34, { cx: 'air' })] },
    { c: '(in air) → → + J', nm: 'Air Side Pass', hits: [mv('Air Side Pass', 'mid', 9, 8, 22, -16, 6, [-20, 100, -20, 90], 30, { cx: 'air' })] },
    { c: '(in air) → → + K', nm: 'Air Line Kick', hits: [mv('Air Line Kick', 'mid', 9, 8, 22, -20, 'hit:bounce', [-20, 100, -40, 80], 42, { cx: 'air' })] },
    { c: '(in air) ← ← + U', nm: 'Air Kick-off', hits: [move('Air Kick-off', 9, 6, 12)] },
    { c: '(in air) ← ← + I', nm: 'Air Rebound Kick', hits: [mv('Air Rebound Kick', 'mid', 10, 8, 24, -20, 6, [-20, 100, -20, 90], 36, { cx: 'air' })] },
    { c: '(in air) ← ← + J', nm: 'Air Back-flip Kick', hits: [mv('Air Back-flip Kick', 'mid', 10, 8, 22, -18, 'hit:launch', [-30, 100, -30, 110], 32, { cx: 'air' })] },
    { c: '(in air) ← ← + K', nm: 'Air Back Kick', hits: [mv('Air Back Kick', 'mid', 10, 8, 26, -22, 'hit:bounce', [-20, 100, -30, 90], 40, { cx: 'air' })] },
    // supers
    { c: '← ← + Punch + Kick', nm: 'Lv2 Super: Crossing Lines', hits: [NS('Crossing Line 1', null, 7, 7, [-20, 95, 40, 125], 34, { tr: 160 }), NS('Crossing Line 2', null, 12, 7, [-20, 95, 40, 125], 34), NS('Crossing Line 3', null, 12, 7, [-20, 95, 40, 125], 34), NS('Crossing Line 4', null, 12, 7, [-20, 95, 40, 125], 34), NH('Crossing Lines', null, 12, 7, 30, -20, 'hit:down', [-20, 100, 30, 130], 72)] },
    { c: '(in air) ← ← + Punch + Kick', nm: 'Lv2 Super: Crossing Lines (air)', hits: [NS('Sky Line 1', null, 7, 11, [20, 130, 40, 90], 44, { air: 60 }), NS('Sky Line 2', null, 12, 9, [20, 130, 40, 90], 44, { air: 60 }), NS('Sky Line 3', null, 12, 6, [20, 130, 40, 90], 44), NH('Sky Line Finish', null, 12, 'until landing', 22, -18, 'hit:down', [20, 130, 40, 90], 90)] },
    { c: '→ → + Punch + Kick', nm: 'Lv3 Super: Hundred Lines', hits: [NS('Hundred Lines 1', null, 8, 6, [-20, 100, 40, 125], 26, { tr: 220 }), ...Array.from({ length: 10 }, (_, i) => NS('Hundred Lines ' + (i + 2), null, 11, 6, [-20, 100, 40, 125], 26)), NH('Hundred Lines', null, 11, 6, 40, -40, 'hit:launch', [-20, 105, 40, 130], 60)] },
    { c: '(in air) → → + Punch + Kick', nm: 'Lv3 Super: Hundred Lines (air)', hits: [NS('Air Hundred Lines 1', null, 8, 6, [30, 135, 50, 125], 26, { air: 60 }), ...Array.from({ length: 10 }, (_, i) => NS('Air Hundred Lines ' + (i + 2), null, 11, 6, [30, 135, 50, 125], 26)), NH('Air Hundred Lines', null, 11, 6, 40, -40, 'hit:launch', [30, 135, 50, 125], 60)] },
    { c: '↓ + ← ← + U', nm: 'Heel Counter', hits: [NH('Heel Parry stance', 'mid', 5, 29, 8, null, null, null, 0, { cx: null }), NH('Heel Counter', 'mid', 6, 4, null, null, null, [20, 110, 40, 100], 45, { cx: null }), NH('Back Heel Counter', 'mid', 5, 4, null, null, null, [20, 110, 40, 100], 35, { cx: null }), NH('Heel Toss', 'mid', 5, 4, 22, null, 'hit:kd', [20, 110, 40, 100], 45, { cx: null })] },
    { c: '↓ + Punch + Kick', nm: 'Shoulder Rush', hits: [NH('Shoulder Rush', 'mid', 16, 6, 26, -14, 'hit:launch', [30, 115, 60, 110], 60, { tr: 150, cx: null })] },
    { c: 'Punch + Kick', nm: 'Top Pace (power-up)', hits: [NH('Pace Burst', null, 10, 8, 31, -24, 'hit:down · power-up', [50, 110, 80, 120], 40)] },
  ];
  for (const r of SPEC_DATA.miles) if (/in air.*Punch \+ Kick/.test(r.c)) for (const h of r.hits) h.a = [h.a[0], h.a[1], -170, 90]; // (the air zigzag reaches down to the ground: it hits a grounded opponent from its height)
  const MLN = { 'Flicker Step': 'mlFlicker', 'Cutting Line': 'mlCutting', 'Low Pass': 'mlLowPass', 'Straight Line': 'mlStraight', 'Wall Kick Dash': 'mlWallDash', 'Vertical Liner': 'mlVert', 'Charge Dash': 'mlCharge', 'Air Flicker': 'mlAirFlick', 'Air Cut Kick': 'mlAirSlash', 'Air Side Pass': 'mlAirSide', 'Air Line Kick': 'mlAirLineK', 'Air Kick-off': 'mlAirKickoff', 'Air Rebound Slash': 'mlAirRebSlash', 'Air Back-flip Kick': 'mlAirFlip', 'Air Back Kick': 'mlAirBackK' };
  for (const r of SPEC_DATA.miles) { const D = ML_D[MLN[r.nm]]; if (D) r.hits[0].tr = D.run || D.max; } // (the reach shown is the fixed one)
}

/* ---- how each move is played ---- */
const ML_L3 = ['mlChop', 'mlKickPass', 'mlChop', 'mlLow', 'mlKickPass', 'mlChop', 'mlLine', 'mlKickPass', 'mlChop', 'mlLow', 'mlKickPass', 'mlSup'];
const ML_L2 = ['mlChop', 'mlKickPass', 'mlLine', 'mlChop', 'mlSup'];
SPEC_CFG.miles = {
  idle: 'mlIdle', crouch: 'mlCrouch', aura: '170,230,255', power: ['TOP PACE', 'トップペース'],
  normals: { U: { pose: 'mlU', wind: 'mlUW' }, J: { pose: 'mlJ', wind: 'mlJW' }, I: { pose: 'mlI', wind: 'mlIW' }, K: { pose: 'mlK', wind: 'mlKW' },
    dU: { pose: 'mldU', wind: 'mldUW' }, dJ: { pose: 'mldJ', wind: 'mldJW' }, dI: { pose: 'mldI', wind: 'mldIW' }, dK: { pose: 'mldK', wind: 'mldKW' } },
  air: { p0: { pose: 'mlAirU', poseA: 'mlAirU', wind: 'mlAirIW' }, k0: { pose: 'mlAirJ', poseA: 'mlAirJ', wind: 'mlAirIW' }, p1: { pose: 'mlAirI', poseA: 'mlAirI', wind: 'mlAirIW' }, k1: { pose: 'mlAirK', poseA: 'mlAirK', wind: 'mlAirIW' } },
  strings: { 'U, I': ['mlS1'], 'J, K': ['mlS2'] },
  stringPose: { mlS1: ['mldIW', 'mldI'], mlS2: ['mlKW', 'mlK'] },
  tech: {
    '→ → + U': { id: 'mlFlicker', slot: 'fP', mode: 'seq', go: 'dash', goPose: 'mlSet', inv: [1, 14], poses: ['mlFlick'], winds: ['mlSet'] },
    '→ → + I': { id: 'mlCutting', slot: 'fPH', mode: 'seq', go: 'dash', goPose: 'mlSet', poses: ['mlChop'], winds: ['mlSet'] },
    '→ → + J': { id: 'mlLowPass', slot: 'fK', mode: 'seq', go: 'dash', goPose: 'mlSet', poses: ['mlLow'], winds: ['mlSet'] },
    '→ → + K': { id: 'mlStraight', slot: 'fKH', mode: 'seq', go: 'dash', goPose: 'mlSet', poses: ['mlLine'], winds: ['mlSet'] },
    '← ← + U': { id: 'mlWallDash', slot: 'bP', mode: 'seq', go: 'dash', goPose: 'mlBack', inv: [1, 24], poses: ['mlRun'], winds: ['mlBack'] },
    '← ← + I': { id: 'mlVert', slot: 'bPH', mode: 'seq', go: 'none', goPose: 'mlCharge', poses: ['mlRise', 'mlDrop'], winds: ['mlCharge', 'mlRise'] },
    '← ← + J': { id: 'mlSkyRun', slot: 'bK', mode: 'seq', go: 'dash', goPose: 'mlSkyW', inv: [1, 12], poses: ['mlSky'], winds: ['mlSkyW'] },
    '← ← + K': { id: 'mlCharge', slot: 'bKH', mode: 'seq', go: 'dash', goPose: 'mlCharge', poses: ['mlKickPass'], winds: ['mlCharge'] },
    '↓ + ← ← + U': { id: 'mlParry', mode: 'parry', counter: 'mlCounter', base: 'pushParry', parryPose: 'mlGuard', poses: ['mlK', 'mlU', 'mldI'], winds: ['mlKW', 'mlUW', 'mldIW'] },
    '(in air) → → + U': { id: 'mlAirFlick', mode: 'seq', go: 'air', air: 'stay', inv: [1, 12], poses: ['mlAirRun'], winds: ['mlAirFlickW'] },
    '(in air) → → + I': { id: 'mlAirSlash', mode: 'seq', go: 'air', air: 'stay', poses: ['mlAirRun'], winds: ['mlAirFlickW'] },
    '(in air) → → + J': { id: 'mlAirSide', mode: 'seq', go: 'air', air: 'stay', poses: ['mlAirSide'], winds: ['mlAirFlickW'] },
    '(in air) → → + K': { id: 'mlAirLineK', mode: 'seq', go: 'air', air: 'stay', poses: ['mlAirLineK'], winds: ['mlAirFlickW'] },
    '(in air) ← ← + U': { id: 'mlAirKickoff', mode: 'seq', go: 'air', air: 'stay', inv: [1, 18], poses: ['mlAirBackK'], winds: ['mlAirFlickW'] },
    '(in air) ← ← + I': { id: 'mlAirRebSlash', mode: 'seq', go: 'air', air: 'stay', poses: ['mlAirRun'], winds: ['mlAirFlickW'] },
    '(in air) ← ← + J': { id: 'mlAirFlip', mode: 'seq', go: 'air', air: 'stay', poses: ['mlAirFlip'], winds: ['mlAirFlickW'] },
    '(in air) ← ← + K': { id: 'mlAirBackK', mode: 'seq', go: 'air', air: 'stay', poses: ['mlAirBackK'], winds: ['mlAirFlickW'] },
  },
  supers: {
    'Punch + Kick': { id: 'mlLv1', go: 'step', poses: ['mlSup'], winds: ['mlPower'] },
    '← ← + Punch + Kick': { id: 'mlLv2', go: 'dash', goPose: 'mlSet', poses: ML_L2, winds: ML_L2.map(() => 'mlSet') },
    '(in air) ← ← + Punch + Kick': { id: 'mlLv2Air', go: 'air', air: 'dive', poses: ['mlAirDive', 'mlAirDive', 'mlAirDive', 'mlSup'], winds: ['mlAirFlickW', 'mlAirDive', 'mlAirDive', 'mlSupW'] },
    '→ → + Punch + Kick': { id: 'mlLv3', go: 'dash', goPose: 'mlSet', poses: ML_L3, winds: ML_L3.map(() => 'mlSet'), hitMoves: ML_L3.map((x, i) => i ? { adv: i === ML_L3.length - 1 ? 8 : 0 } : {}) },
    '(in air) → → + Punch + Kick': { id: 'mlLv3Air', go: 'air', air: 'float', poses: ['mlAirU', 'mlAirI', 'mlAirJ', 'mlAirK', 'mlAirU', 'mlAirI', 'mlAirJ', 'mlAirK', 'mlAirU', 'mlAirI', 'mlAirJ', 'mlAirLineK'] },
    '↓ + Punch + Kick': { id: 'mlTackle', tackle: true, go: 'dash', goPose: 'mlTkGo', noPage: true, poses: ['mlTk'], winds: ['mlTkGo'] },
  },
};

Object.assign(LABEL_JA, {
  'Rush Snap Kick': '疾走スナップ蹴り', 'Quick Kick': '速蹴り', 'Sprint Axe Heel': '疾走かかと落とし', 'Flash Roundhouse': '閃光の回し蹴り', 'Low Shin Kick': '下段すね蹴り', 'Ankle Flick': '足払い', 'Rising Heel': '跳ね上げ蹴り', 'Slide Sweep': 'スライド足払い',
  'Air Snap Kick': '空中スナップ蹴り', 'Air Flick': '空中速蹴り', 'Air Drop Heel': '空中落とし蹴り', 'Air Heel': '空中かかと', 'Air Dive': '空中ダイブ', 'Snap and Rising Kick': 'スナップと突き上げ蹴り', 'Rising Kick': '突き上げ蹴り', 'Kick and Roundhouse': '蹴りと回し蹴り', 'Finishing Roundhouse': '仕上げの回し蹴り',
  'Flicker Step': '瞬身', 'Cutting Line': '切り裂く直線', 'Low Pass': '低い疾走', 'Straight Line': '一直線', 'Wall Kick Dash': '壁蹴りダッシュ', 'Sky Run': '空駆け', 'Charge Dash': 'チャージダッシュ', 'Rising Liner': '上昇の直線', 'Vertical Liner': '垂直の直線',
  'Air Flicker': '空中瞬身', 'Air Cut Kick': '空中切り裂き蹴り', 'Air Side Pass': '空中すれ違い', 'Air Line Kick': '空中直線蹴り', 'Air Kick-off': '空中蹴り出し', 'Air Rebound Kick': '空中跳ね返り蹴り', 'Air Back-flip Kick': '空中バク転蹴り', 'Air Back Kick': '空中後ろ蹴り',
  'Lv2 Super: Crossing Lines': 'Lv2超必殺技：交差する直線', 'Crossing Lines': '交差する直線', 'Lv2 Super: Crossing Lines (air)': 'Lv2超必殺技：交差する直線（空中）', 'Crossing Lines (air)': '交差する直線（空中）', 'Sky Line Finish': '空の直線・フィニッシュ',
  'Lv3 Super: Hundred Lines': 'Lv3超必殺技：百の直線', 'Hundred Lines': '百の直線', 'Lv3 Super: Hundred Lines (air)': 'Lv3超必殺技：百の直線（空中）', 'Air Hundred Lines': '空の百の直線',
  'Shoulder Rush': '肩当てダッシュ', 'Heel Counter': 'かかと返し', 'Heel Parry stance': 'かかと受け', 'Back Heel Counter': '後ろかかと返し', 'Heel Toss': 'かかと投げ', 'Top Pace (power-up)': 'トップペース', 'Pace Burst': 'ペースバースト',
});
for (let i = 1; i <= 12; i++) { LABEL_JA['Crossing Line ' + i] = '交差する直線・' + i; LABEL_JA['Sky Line ' + i] = '空の直線・' + i; LABEL_JA['Hundred Lines ' + i] = '百の直線・' + i; LABEL_JA['Air Hundred Lines ' + i] = '空の百の直線・' + i; }

NF_COMBOS.miles = [
  { type: 'Juggles', n: 'X0', tier: 'Short', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }] },
  { type: 'Juggles', n: 'X1', tier: 'Short', bars: '0', steps: [{ r: 'K' }, { r: '→ → + K', k: 'tcancel' }] },
  { type: 'Juggles', n: 'X2', tier: 'Short', bars: '0', steps: [{ r: 'I' }, { r: '← ← + I', k: 'tcancel' }] },
  { type: 'Juggles', n: 'X3', tier: 'Short', bars: '0', steps: [{ r: 'J' }, { r: '→ → + J', k: 'tcancel' }] },
  { type: 'Juggles', n: 'X4', tier: 'Medium', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }] },
  { type: 'Juggles', n: 'X5', tier: 'Medium', bars: '0', steps: [{ r: '→ → + I' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) → → + K', k: 'aircancel' }] },
  { type: 'Juggles', n: 'X6', tier: 'Medium', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }] },
  { type: 'Juggles', n: 'X7', tier: 'Long · strong', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '→ → + K', k: 'juggle', land: true }] },
  { type: 'Juggles', n: 'X8', tier: 'Long · strong', bars: '0', steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '→ → + J', k: 'juggle', land: true }] },
  { type: 'Juggles', n: 'X9', tier: 'Long · strong', bars: '0', steps: [{ r: '→ → + I' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) → → + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '→ → + K', k: 'juggle', land: true }] },
  { type: 'Juggles', n: 'X10', tier: 'Medium', bars: '0', awk: true, ax: 380, bx: 470, steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }] },
  { type: 'Juggles', n: 'X11', tier: 'Medium', bars: '0', awk: true, ax: 380, bx: 470, steps: [{ r: '→ → + I' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) → → + K', k: 'aircancel' }] },
  { type: 'Juggles', n: 'X12', tier: 'Long · strong', bars: '0', awk: true, ax: 380, bx: 470, steps: [{ r: 'U, I', h: 0 }, { r: 'U, I', h: 1, k: 'string' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '→ → + K', k: 'juggle', land: true }] },
  { type: 'Juggles', n: 'T1', tier: 'Medium', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '← ← + K', k: 'juggle', land: true }] },
  { type: 'Juggles', n: 'T2', tier: 'Medium', bars: '0', steps: [{ r: '→ → + I' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) → → + K', k: 'aircancel' }, { r: '← ← + K', k: 'juggle', land: true }] },
  { type: 'Juggles', n: 'T3', tier: 'Medium', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '← ← + K', k: 'juggle', land: true }] },
  { type: 'Juggles', n: 'F3', tier: 'Medium', bars: '0', steps: [{ r: '↓ + I' }, { r: '← ← + J', k: 'juggle', jump: true }, { r: '(in air) K', k: 'juggle' }] },
  { type: 'Juggles', n: 'H1', tier: 'Long', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '→ → + U', k: 'juggle', land: true }, { r: '↓ + I', k: 'juggle' }] },
  { type: 'Juggles', n: 'H2', tier: 'Long', bars: '0', steps: [{ r: '↓ + I' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '→ → + U', k: 'juggle', land: true }, { r: 'K', k: 'juggle' }] },
  { type: 'Juggles', n: 'H3', tier: 'Long', bars: '0', steps: [{ r: '→ → + I' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) → → + K', k: 'aircancel' }, { r: '→ → + U', k: 'juggle', land: true }, { r: '↓ + I', k: 'juggle' }] },
  { type: 'Supers', n: 'X13', tier: 'Long', bars: '2', steps: [{ r: 'K' }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
  { type: 'Supers', n: 'X14', tier: 'Long', bars: '2', steps: [{ r: '↓ + I' }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) ← ← + Punch + Kick', k: 'scancel' }] },
  { type: 'Supers', n: 'X15', tier: 'Long · strongest', bars: '2', steps: [{ r: '↓ + I' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '← ← + Punch + Kick', k: 'scancel' }] },
  { type: 'Supers', n: 'X16', tier: 'Long', bars: '3', steps: [{ r: 'K' }, { r: '→ → + Punch + Kick', k: 'scancel' }] },
  { type: 'Supers', n: 'X17', tier: 'Long · strongest', bars: '3', steps: [{ r: '↓ + I' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) → → + Punch + Kick', k: 'scancel' }] },
];
{ const rowOf = r => SPEC_DATA.miles.find(x => x.c === r), nm = (st, M) => { const air = st.r.startsWith('(in air) '), r = air ? st.r.slice(9) : st.r, row = rowOf(st.r) || rowOf(r) || SPEC_DATA.miles.find(x => x.c === st.r); if (!row) return r; const n = row.c.includes(',') ? row.hits[st.h || 0].l : row.nm.replace(/^Lv\d Super: /, ''); return M ? (LABEL_JA[n] || n) : n; };
  const names = (d, ja) => { const o = []; for (const st of d.steps) { const n = nm(st, ja); if (st.k === 'string' || n === o[o.length - 1]) continue; o.push(n); } return o.join(ja ? '、' : ', '); };
  NF_COMBOS.miles.forEach((d, i) => { const pre = d.awk ? 'Top Pace: ' : ''; d.n = 'Speed Chain ' + (i + 1) + ': ' + pre + names(d, false); NF_COMBO_JA[d.n] = '疾走の連携' + (i + 1) + '：' + (d.awk ? 'トップペース中・' : '') + names(d, true); }); }
