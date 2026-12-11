'use strict';
/* ================= Uru, the Beast Tamer (1.7.9): the fighter, her poses, her move table ================= */
// An Ice Age boy with a stone-tipped spear. Three friends answer his calls: an eagle (Sora), a sabre-toothed cat (Garu) and a mammoth (Don).
// His body is a normal fighter's body: every blow is the SPEAR (a thrust, never a swing); a friend's blow is one of his own moves that shows the friend arriving and
// striking where the move's box is. Friends are drawn (tamer-draw.js); nothing here touches another fighter.
CHARS.tamer = {
  name: 'URU', title: 'Beast Tamer', nameJa: 'ウル', titleJa: '獣使いの少年', dmgMul: 1, scale: 0.84, walk: 3.0, back: 2.4, jumpX: 3.8, jumpV: 18, jugDmg: 1,
  pDmg: 1, kDmg: 1, pReach: 1, kReach: 1, chargeRate: 0.66, auraCol: '120,200,240', fxCol: '150,215,245',
  sp: {}, spBF: {}, sup: null,
  colors: { fur: '#6b4a32', furB: '#4a3222', cloth: '#d9c8a0', skin: '#c98b5e', hair: '#1c1410', paint: '#d9533a', ice: '#8fc8e8', bone: '#efe6cf', stone: '#8d8a82', shaft: '#6a4a2a', shoe: '#3a281a' },
  meterCol: ['#3aa0d8', '#cfeeff'], bannerCol: 'rgba(40,130,190,.9)', idle: 'urIdle', chargePose: 'urPower', winPose: 'urWin', atkCD: 8, recoverT: 9, hitFx: 'star',
};
Object.assign(CHARS.tamer, { altColors: { ...CHARS.tamer.colors, fur: '#e6e8ee', furB: '#b4b9c6', cloth: '#3a3a46', paint: '#2a6bd8', bone: '#cfd6e6', ice: '#f2d36b', shaft: '#4a4a56', stone: '#3a3a44' } });
CHARS.tamer.key = 'tamer';
GHOST_TINT.tamer = new Proxy({}, { get: () => '#a8d8f0' });
DEMO_VS.tamer = 'ninja';

/* ---- poses: a hunter's crouch, both hands on the shaft; every thrust is the hands driven out along the spear ---- */
{ const P = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l }), CL = [85, -15, 20, -90];
  Object.assign(POSES, {
    urIdle: P(22, 50, 85, 20, 70, 34, -22, -28, -36), urCrouch: P(40, 52, 88, 30, 80, ...CL),
    // normals: the spear's four lengths (short jab, long thrust, butt jab, butt sweep)
    urUW: P(12, 30, 70, 16, 62, 36, -20, -28, -34), urU: P(26, 92, 92, 76, 80, 44, -14, -34, -30),
    urIW: P(8, 36, 104, 28, 94, 32, -10, -34, -22), urI: P(42, 98, 94, 92, 90, 64, -4, -48, -34),
    urJW: P(8, 40, 76, 26, 64, 30, -16, -26, -26), urJ: P(18, 66, 78, 56, 72, 30, -2, -30, -26),
    urKW: P(-6, -16, 40, -36, 30, 22, -4, -30, -10), urK: P(34, 62, 84, 44, 64, 70, -4, -46, -30),
    urdU: P(44, 84, 90, 72, 84, ...CL), urdJ: P(48, 70, 88, 60, 80, ...CL), urdIW: P(14, 130, 140, 120, 130, 34, -16, -14, -30), urdI: P(-12, 164, 170, 150, 160, 34, -16, -14, -30), urdK: P(52, 40, 64, 30, 52, ...CL),
    urAirU: P(18, 90, 90, 70, 76, 28, -24, -8, -56), urAirJ: P(14, 68, 78, 56, 70, 30, -30, -10, -60), urAirI: P(40, 62, 64, 54, 58, 50, 0, -20, -60), urAirK: P(26, 44, 70, 38, 60, 40, -20, -10, -50), urAirIW: P(24, 60, 100, 50, 90, 40, -20, -10, -50),
    // techniques
    urDashW: P(40, 8, 56, 2, 40, 58, -10, -46, -30), urDash2: P(40, 100, 98, 92, 94, 66, -4, -52, -36),
    urThrowW: P(-14, 176, 140, 80, 100, 24, 0, -34, -22), urThrow: P(30, 102, 96, 40, 60, 42, 0, -38, -22),
    urCallW: P(-4, 168, 160, 20, 60, 22, 0, -28, -10), urCall: P(12, 124, 120, 86, 88, 24, 0, -30, -14),
    urSaberW: P(10, 100, 112, 24, 52, 30, -4, -30, -14), urSaber: P(34, 96, 94, 88, 90, 54, -6, -44, -30),
    urPlantW: P(-6, 90, 150, 70, 130, 30, -4, -30, -10), urPlant: P(18, 72, 100, 60, 90, 48, -6, -40, -26),
    urBackW: P(-10, 40, 70, 20, 60, 26, 4, -34, -10), urBack: P(16, 96, 92, 76, 82, 30, -2, -34, -24),
    urHowlW: P(-12, 172, 168, 168, 160, 24, 0, -30, -8), urHowl: P(30, 110, 112, 100, 100, 50, -20, -10, -70),
    urParry: P(-10, 100, 140, 80, 120, 26, 6, -34, -4), urParryCut: P(36, 86, 88, 70, 80, 40, -12, -44, -36),
    urDive: P(50, 60, 62, 50, 56, 30, -50, -30, -80), urFlip: P(40, 70, 90, 56, 76, 60, -40, 20, -90),
    // supers, tackle, power-up, win
    urSup: P(46, 52, 58, 44, 50, 74, -30, -24, -84), urSupW: P(-20, 176, 150, 168, 140, 30, 10, -40, 0),
    urTkGo: P(44, 10, 60, 0, 40, 56, -10, -46, -30), urTk: P(34, 70, 100, 10, 40, 60, 0, -50, -34),
    urPower: P(-4, 120, 170, 104, 160, 14, 0, -20, -10), urWin: P(4, 150, 150, 40, 60, 12, 0, -16, -8),
    // guard, jump, landing, dash
    urGuard: P(-8, 70, 126, 46, 112, 22, 4, -26, -12), urCGuard: P(16, 62, 120, 42, 108, ...CL),
    urJump: P(10, 24, 62, -6, 38, 62, -44, 24, -76), urLand: P(28, 20, 58, 0, 36, 58, -30, -26, -66),
    urDashP: P(40, -8, 40, -30, -6, 62, -12, -52, -34), urBDash: P(-12, 60, 118, 42, 108, -6, -30, -40, -6),
  }); }

/* ---- the move table: Kagura's measured numbers (the engine's norm for a long-reach fighter), with a spear's boxes and the friends' moves ---- */
{ const K = SPEC_DATA.kagu, row = c => JSON.parse(JSON.stringify(K.find(r => r.c === c)));
  const NMS = {}, set = (c, nm, labels) => { const r = row(c); r.nm = nm; r.hits.forEach((h, i) => { h.l = labels[Math.min(i, labels.length - 1)] + (labels.length === 1 && r.hits.length > 1 ? ' ' + (i + 1) : ''); }); return r; };
  const T = [];
  // normals and jump attacks
  const norm = [['U', 'Short Thrust'], ['J', 'Butt Jab'], ['I', 'Long Thrust'], ['K', 'Butt Sweep'], ['↓ + U', 'Low Thrust'], ['↓ + J', 'Shin Jab'], ['↓ + I', 'Rising Thrust'], ['↓ + K', 'Haft Sweep'],
    ['(in air) U', 'Air Thrust'], ['(in air) J', 'Air Butt'], ['(in air) I', 'Plunging Thrust'], ['(in air) K', 'Air Sweep']];
  for (const [c, n] of norm) T.push(set(c, n, [n]));
  // spear reach: the thrusts are longer and narrower than a katana's cut
  const box = (c, a) => { const r = T.find(x => x.c === c); r.hits[0].a = a; };
  box('U', [50, 104, 76, 98]); box('I', [56, 142, 78, 100]); box('J', [42, 88, 44, 72]); box('K', [46, 104, 4, 28]);
  box('↓ + U', [52, 100, 10, 30]); box('↓ + J', [46, 92, 6, 26]); box('↓ + K', [52, 114, 0, 22]);
  // strings
  T.push(set('U, I', 'Thrust and Lift', ['Short Thrust', 'Lifting Thrust']), set('J, K', 'Butt and Sweep', ['Butt Jab', 'Wide Sweep']), set('I, I', 'Double Thrust', ['Long Thrust', 'Return Thrust']));
  // techniques: his own spear (→ → + U, J, ← ← + J), the throw (← → + U), the parry (← ← + U), and the friends' calls (→ → + I, → → + K, ← ← + I, ← ← + K)
  T.push(set('← → + U', 'Spear Throw', ['Spear Throw']), set('→ → + U', 'Charging Thrust', ['Charging Thrust']), set('→ → + I', 'Sora: Eagle Strike', ['Eagle Strike']), set('→ → + J', 'Low Charge', ['Low Charge']),
    set('→ → + K', 'Garu: Sabre Pounce', ['Sabre Pounce']), set('← ← + U', 'Spear Counter', ['Counter Stance', 'Spear Counter']), set('← ← + I', 'Don: Tusk Sweep', ['Tusk Sweep']), set('← ← + J', 'Back Thrust', ['Back Thrust']),
    set('← ← + K', 'Sora: Eagle Drop', ['Eagle Drop']), set('(in air) → → + I', 'Hawk Dive', ['Hawk Dive (dive)', 'Hawk Dive']), set('(in air) ← ← + K', 'Spin Thrust', ['Spin Thrust (wheel)', 'Spin Thrust']));
  const R = c => T.find(x => x.c === c);
  Object.assign(R('→ → + U').hits[0], { a: [40, 140, 70, 100], dm: 70 }); Object.assign(R('→ → + J').hits[0], { a: [40, 128, 0, 26] });
  // Sora, the eagle: stoops from above and behind, its claws reach high and far (a high blow, a launch)
  Object.assign(R('→ → + I').hits[0], { h: 'high', a: [50, 150, 40, 175], ht: 'hit:launch', su: 22 });
  // Garu: the pounce is slow to start and heavy: a launch
  Object.assign(R('→ → + K').hits[0], { h: 'mid', su: 26, ac: 6, a: [20, 156, 6, 112], ht: 'hit:launch', dm: 88 });
  // Don: a tusk sweep that covers the whole front, knocks down (and it takes the first blow of the round's projectiles: the box is big)
  Object.assign(R('← ← + I').hits[0], { h: 'mid', su: 26, ac: 8, a: [10, 170, 0, 160], ht: 'hit:kd', dm: 80, tr: 30 });
  // supers: Kagura's measured chains under his names
  const sup = (c, nm, base, labels) => { const r = row(c); r.nm = nm; r.hits.forEach((h, i) => { h.l = i === r.hits.length - 1 ? labels : base + ' ' + (i + 1); }); return r; };
  T.push(sup('Punch + Kick', 'Herd Bond (power-up)', 'Bond Call', 'Bond Call'), sup('← ← + Punch + Kick', 'Lv2 Super: Glacier Hunt', 'Hunt Strike', 'Glacier Hunt'), sup('(in air) ← ← + Punch + Kick', 'Lv2 Super: Glacier Hunt (air)', 'Falling Hunt', 'Glacier Hunt (air)'),
    sup('→ → + Punch + Kick', 'Lv3 Super: Wrath of the Earth', 'Stampede', 'Wrath of the Earth'), sup('(in air) → → + Punch + Kick', 'Lv3 Super: Wrath of the Earth (air)', 'Sky Stampede', 'Wrath of the Earth (air)'), sup('↓ + Punch + Kick', 'Shoulder Charge', 'Shoulder Charge', 'Shoulder Charge'));
  for (const r of T) for (const h of r.hits) if (h.l && /Lantern|Blossom|Scarlet|Ten Thousand/.test(h.l)) h.l = h.l.replace(/Ten Thousand Blossoms|Scarlet Sky|Blossom Landing|Landing Lantern|Falling Lantern|Lantern Cut|Lantern/, 'Stampede');
  SPEC_DATA.tamer = T; }

/* ---- how each move is played: which pose winds up, which strikes ---- */
SPEC_CFG.tamer = {
  idle: 'urIdle', crouch: 'urCrouch', aura: '120,200,240', power: ['HERD BOND', '群れの絆'],
  normals: { U: { pose: 'urU', wind: 'urUW' }, J: { pose: 'urJ', wind: 'urJW' }, I: { pose: 'urI', wind: 'urIW' }, K: { pose: 'urK', wind: 'urKW' },
    dU: { pose: 'urdU', wind: 'urCrouch' }, dJ: { pose: 'urdJ', wind: 'urCrouch' }, dI: { pose: 'urdI', wind: 'urdIW' }, dK: { pose: 'urdK', wind: 'urCrouch' } },
  air: { p0: { pose: 'urAirU', poseA: 'urAirU', wind: 'urAirIW' }, k0: { pose: 'urAirJ', poseA: 'urAirJ', wind: 'urAirIW' }, p1: { pose: 'urAirI', poseA: 'urAirI', wind: 'urAirIW' }, k1: { pose: 'urAirK', poseA: 'urAirK', wind: 'urAirIW' } },
  strings: { 'U, I': ['urS1'], 'J, K': ['urS2'], 'I, I': ['urS3'] },
  stringPose: { urS1: ['urdIW', 'urdI'], urS2: ['urKW', 'urK'], urS3: ['urI', 'urBack'] },
  tech: {
    '← → + U': { id: 'urThrow', slot: 'bf:lp', mode: 'shot' },
    '→ → + U': { id: 'urCharge', slot: 'fP', mode: 'seq', go: 'dash', goPose: 'urDashW', dsp: 14, poses: ['urDash2'], winds: ['urDashW'] },
    '→ → + I': { id: 'urEagle', slot: 'fPH', mode: 'seq', go: 'step', poses: ['urCall'], winds: ['urCallW'] },
    '→ → + J': { id: 'urLow', slot: 'fK', mode: 'seq', go: 'dash', goPose: 'urDashW', dsp: 14, poses: ['urdU'], winds: ['urDashW'] },
    '→ → + K': { id: 'urSaber', slot: 'fKH', mode: 'seq', go: 'step', poses: ['urSaber'], winds: ['urSaberW'] },
    '← ← + U': { id: 'urParry', slot: 'bP', mode: 'parry', counter: 'urCounter', base: 'pushParry', parryPose: 'urParry', poses: ['urParryCut'], winds: ['urParry'] },
    '← ← + I': { id: 'urMammoth', slot: 'bPH', mode: 'seq', go: 'step', poses: ['urPlant'], winds: ['urPlantW'] },
    '← ← + J': { id: 'urBackThrust', slot: 'bK', mode: 'seq', go: 'backstep', poses: ['urBack'], winds: ['urBackW'] },
    '← ← + K': { id: 'urDrop', slot: 'bKH', mode: 'seq', go: 'leap', goPose: 'urBackW', poses: ['urHowl', 'urHowl'], winds: ['urHowlW', 'urHowl'] },
    '(in air) → → + I': { id: 'urHawk', mode: 'seq', go: 'air', air: 'drop', poses: ['urDive', 'urDive'], winds: ['urAirIW', 'urDive'] },
    '(in air) ← ← + K': { id: 'urSpin', mode: 'seq', go: 'air', air: 'flip', travel: 110, poses: ['urFlip'], winds: ['urAirIW'] },
  },
  supers: {
    'Punch + Kick': { id: 'urLv1', go: 'step', poses: ['urSup'], winds: ['urPower'] },
    '← ← + Punch + Kick': { id: 'urLv2', go: 'dash', goPose: 'urDashW', poses: ['urDash2', 'urSaber', 'urI', 'urCall', 'urSup'], winds: ['urDashW', 'urSaberW', 'urIW', 'urCallW', 'urSupW'] },
    '(in air) ← ← + Punch + Kick': { id: 'urLv2Air', go: 'air', air: 'dive', poses: ['urAirI', 'urDive', 'urDive', 'urSup'], winds: ['urAirIW', 'urDive', 'urDive', 'urSupW'] },
    '→ → + Punch + Kick': { id: 'urLv3', go: 'dash', goPose: 'urDashW',
      poses: ['urDash2', 'urI', 'urK', 'urU', 'urSaber', 'urCall', 'urPlant', 'urJ', 'urdI', 'urBack', 'urHowl', 'urPower'], winds: ['urDashW', 'urIW', 'urKW', 'urUW', 'urSaberW', 'urCallW', 'urPlantW', 'urJW', 'urdIW', 'urBackW', 'urHowlW', 'urSupW'],
      hitMoves: [{}, { adv: 14 }, { adv: -10 }, { adv: 16 }, { hop: 20 }, { adv: -14 }, { adv: 18 }, { adv: 10 }, { hop: 30 }, { adv: -12 }, { adv: 16 }, { adv: -20 }] },
    '(in air) → → + Punch + Kick': { id: 'urLv3Air', go: 'air', air: 'float', poses: ['urAirU', 'urAirJ', 'urAirI', 'urAirK', 'urAirU', 'urAirJ', 'urAirI', 'urAirK', 'urAirU', 'urAirJ', 'urAirI', 'urHowl'] },
    '↓ + Punch + Kick': { id: 'urTackle', tackle: true, go: 'dash', goPose: 'urTkGo', noPage: true, poses: ['urTk'], winds: ['urTkGo'] },
  },
};
Object.assign(LABEL_JA, { // names
  'Short Thrust': '短突き', 'Butt Jab': '石突き打ち', 'Long Thrust': '長突き', 'Butt Sweep': '石突き払い', 'Low Thrust': '下段突き', 'Shin Jab': 'すね突き', 'Rising Thrust': '突き上げ', 'Haft Sweep': '柄払い',
  'Air Thrust': '空中突き', 'Air Butt': '空中石突き', 'Plunging Thrust': '落とし突き', 'Air Sweep': '空中払い', 'Thrust and Lift': '突きと突き上げ', 'Lifting Thrust': '突き上げ', 'Butt and Sweep': '石突きと払い', 'Wide Sweep': '大払い', 'Double Thrust': '二連突き', 'Return Thrust': '返し突き',
  'Spear Throw': '投げ槍', 'Charging Thrust': '突進突き', 'Sora: Eagle Strike': 'ソラ：大鷲の襲撃', 'Eagle Strike': '大鷲の襲撃', 'Low Charge': '低い突進', 'Garu: Sabre Pounce': 'ガル：剣歯虎の飛びかかり', 'Sabre Pounce': '剣歯虎の飛びかかり',
  'Spear Counter': '槍の返し', 'Counter Stance': '受けの構え', 'Don: Tusk Sweep': 'ドン：牙の薙ぎ払い', 'Tusk Sweep': '牙の薙ぎ払い', 'Back Thrust': '後ろ突き', 'Sora: Eagle Drop': 'ソラ：大鷲の急落下', 'Eagle Drop': '大鷲の急落下', 'Eagle Drop 1': '大鷲の急落下・一', 'Eagle Drop 2': '大鷲の急落下・二',
  'Hawk Dive': '鷲の急降下', 'Hawk Dive (dive)': '鷲の急降下（降下）', 'Spin Thrust': '回転突き', 'Spin Thrust (wheel)': '回転突き（宙返り）',
  'Herd Bond (power-up)': '群れの絆', 'Bond Call': '絆の呼び声', 'Lv2 Super: Glacier Hunt': 'Lv2超必殺技：氷河の狩り', 'Glacier Hunt': '氷河の狩り', 'Lv2 Super: Glacier Hunt (air)': 'Lv2超必殺技：氷河の狩り（空中）', 'Glacier Hunt (air)': '氷河の狩り（空中）',
  'Lv3 Super: Wrath of the Earth': 'Lv3超必殺技：大地の怒り', 'Wrath of the Earth': '大地の怒り', 'Lv3 Super: Wrath of the Earth (air)': 'Lv3超必殺技：大地の怒り（空中）', 'Wrath of the Earth (air)': '大地の怒り（空中）', 'Shoulder Charge': '肩当たり',
});
for (let i = 1; i <= 12; i++) { LABEL_JA['Hunt Strike ' + i] = '狩りの一撃・' + i; LABEL_JA['Falling Hunt ' + i] = '降る狩り・' + i; LABEL_JA['Stampede ' + i] = '暴走・' + i; LABEL_JA['Sky Stampede ' + i] = '空の暴走・' + i; }
LABEL_JA['Stampede'] = '暴走'; LABEL_JA['Bond Call'] = '絆の呼び声';

/* ---- sample combos: the engine's measured routes for a long-reach fighter (Kagura's), under his own move names; ones that do not complete are dropped by combo-set.js's check ---- */
NF_COMBOS.tamer = NF_COMBOS.kagu.filter((d, i) => i !== 1 && i !== 4).map((d, i) => ({ ...JSON.parse(JSON.stringify(d)), type: d.type === 'Blade Ablaze' ? 'Juggles' : d.type, n: 'Hunt Chain ' + (i + 1) + (d.type === 'Supers' ? ' (super)' : '') }));
NF_COMBOS.tamer.forEach((d, i) => { NF_COMBO_JA[d.n] = '狩りの連携' + (i + 1) + (d.type === 'Supers' ? '（超必殺）' : ''); });
