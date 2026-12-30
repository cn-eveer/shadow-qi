'use strict';
/* Fighting styles (on request): every hit of Tetsu and Kuro has its own pose, and their specials move differently.
   Tetsu fights 八極拳 (Bajiquan): a low, wide, rooted stance; short explosive palms, elbows and the shoulder (鉄山靠), knees up into stamping kicks,
   an axe kick and a floor sweep; he slides in with the 八極 step and stamps as he strikes. Kuro fights 忍術: light, low and fast — a bent-double
   sprint with after-images, kunai, flips and kicks. Each striking hand, elbow or foot is posed onto its hit area (fitted with a two-joint solve).
   Loaded after spec-fighters.js, before spec-engine.js: it replaces poses in PAGE_POSES and SPEC_CFG. */
Object.assign(POSES, {
  tsStance: {t:10,a1u:80,a1l:100,a2u:-20,a2l:80,l1u:55,l1l:-5,l2u:-15,l2l:-55},
  tsCrouch: {t:20,a1u:80,a1l:105,a2u:-15,a2l:85,l1u:85,l1l:-15,l2u:20,l2l:-90},
  tsGath: {t:-4,a1u:20,a1l:100,a2u:-10,a2l:90,l1u:36,l1l:-14,l2u:0,l2l:-36},
  tsGathL: {t:14,a1u:40,a1l:120,a2u:10,a2l:110,l1u:30,l1l:-20,l2u:-30,l2l:-60},
  tsChamberK: {t:-10,a1u:60,a1l:140,a2u:20,a2l:120,l1u:115,l1l:10,l2u:-6,l2l:-4},
  tsSlide: {t:22,a1u:80,a1l:120,a2u:30,a2l:115,l1u:70,l1l:-10,l2u:-35,l2l:-60},
  tsU: {t:20,a1u:97,a1l:93,a2u:-55,a2l:-85,l1u:64,l1l:4,l2u:-54,l2l:-16}, // the Qi Jab: a long, level straight punch, the body thrown into it
  tsUW: {t:-16,a1u:-38,a1l:28,a2u:82,a2l:104,l1u:58,l1l:0,l2u:-38,l2l:-12}, // its wind-up: the fist pulled right back to the hip, the other hand up as a guard, leaning back
  tsJ: {t:-18,a1u:70,a1l:140,a2u:25,a2l:120,l1u:125,l1l:95,l2u:-2,l2l:-6},
  tsI: {t:26,a1u:94.6,a1l:111,a2u:-40,a2l:40,l1u:70,l1l:8,l2u:-40,l2l:-62},
  tsK: {t:-20,a1u:120,a1l:165,a2u:-45,a2l:-20,l1u:128,l1l:118,l2u:-2,l2l:-6},
  tsdU: {t:48,a1u:21.1,a1l:37.5,a2u:40,a2l:120,l1u:100,l1l:-10,l2u:20,l2l:-100},
  tsdJ: {t:8,a1u:70,a1l:140,a2u:30,a2l:125,l1u:91.4,l1l:49.9,l2u:20,l2l:-95},
  tsdI: {t:12,a1u:70.9,a1l:158,a2u:-30,a2l:30,l1u:50,l1l:10,l2u:-40,l2l:-40},
  tsdK: {t:40,a1u:120,a1l:170,a2u:0,a2l:5,l1u:86.1,l1l:50.1,l2u:25,l2l:-95},
  tsUp: {t:2,a1u:84.2,a1l:100.6,a2u:-30,a2l:40,l1u:40,l1l:-10,l2u:-30,l2l:-40},
  tsHeel: {t:4,a1u:40,a1l:120,a2u:-50,a2l:10,l1u:105,l1l:40,l2u:-4,l2l:-6},
  tsJab2: {t:24,a1u:30,a1l:120,a2u:58.5,a2l:122.3,l1u:58,l1l:4,l2u:-28,l2l:-52},
  tsStamp: {t:-28,a1u:70,a1l:140,a2u:-20,a2l:100,l1u:111.7,l1l:63.3,l2u:-6,l2l:-14},
  tsBurst: {t:30,a1u:96.6,a1l:116.2,a2u:-30,a2l:60,l1u:70,l1l:8,l2u:-40,l2l:-62},
  tsElbow: {t:30,a1u:102.3,a1l:200,a2u:20,a2l:130,l1u:70,l1l:8,l2u:-40,l2l:-62},
  tsMeteor1: {t:34,a1u:66.2,a1l:168.2,a2u:-40,a2l:60,l1u:70,l1l:8,l2u:-40,l2l:-62},
  tsMeteor2: {t:0,a1u:82.9,a1l:99.3,a2u:-30,a2l:20,l1u:120,l1l:20,l2u:8,l2l:4},
  tsDrive: {t:38,a1u:107.5,a1l:123.9,a2u:-50,a2l:30,l1u:80,l1l:15,l2u:-48,l2l:-66},
  tsShoulder: {t:62,a1u:68.8,a1l:200,a2u:30,a2l:150,l1u:74,l1l:0,l2u:-35,l2l:-60},
  tsLariat: {t:-6,a1u:75.5,a1l:91.9,a2u:-70,a2l:-55,l1u:42,l1l:-8,l2u:9,l2l:-41},
  tsLariat2: {t:-10,a1u:-70,a1l:-55,a2u:76.2,a2l:92.6,l1u:42,l1l:-8,l2u:9,l2l:-41},
  tsCPalm: {t:24,a1u:81.7,a1l:98.1,a2u:-40,a2l:40,l1u:58,l1l:4,l2u:-28,l2l:-52},
  tsCElbow: {t:30,a1u:99.5,a1l:200,a2u:30,a2l:130,l1u:70,l1l:8,l2u:-40,l2l:-62},
  tsCThrow: {t:22,a1u:83,a1l:99.4,a2u:73,a2l:99.4,l1u:58,l1l:4,l2u:-28,l2l:-52},
  tsTackle: {t:58,a1u:111,a1l:200,a2u:35,a2l:150,l1u:80,l1l:10,l2u:-50,l2l:-66},
  tsHammer: {t:30,a1u:10.3,a1l:26.7,a2u:14,a2l:32,l1u:50,l1l:-30,l2u:-30,l2l:-80},
  tsHammerW: {t:-10,a1u:175,a1l:185,a2u:165,a2l:180,l1u:100,l1l:-10,l2u:60,l2l:-60},
  tsCyclone: {t:-24,a1u:120,a1l:140,a2u:-50,a2l:-25,l1u:67,l1l:52.3,l2u:20,l2l:-40},
  tsCycloneW: {t:10,a1u:60,a1l:150,a2u:20,a2l:130,l1u:120,l1l:0,l2u:80,l2l:-60},
  tsB1: {t:26,a1u:84.3,a1l:100.7,a2u:-40,a2l:40,l1u:58,l1l:4,l2u:-28,l2l:-52},
  tsB2: {t:-12,a1u:60,a1l:150,a2u:30,a2l:130,l1u:90.4,l1l:75.7,l2u:-6,l2l:-4},
  tsB3: {t:34,a1u:98.6,a1l:200,a2u:30,a2l:130,l1u:70,l1l:8,l2u:-40,l2l:-62},
  tsB4: {t:-30,a1u:70,a1l:140,a2u:-20,a2l:100,l1u:102,l1l:87.3,l2u:-6,l2l:-12},
  tsB5: {t:18,a1u:93.7,a1l:110.1,a2u:85.7,a2l:110.1,l1u:70,l1l:8,l2u:-40,l2l:-62},
  tsC1: {t:14,a1u:85.8,a1l:102.2,a2u:35,a2l:120,l1u:58,l1l:4,l2u:-28,l2l:-52},
  tsC2: {t:26,a1u:30,a1l:120,a2u:84.3,a2l:100.7,l1u:58,l1l:4,l2u:-28,l2l:-52},
  tsC3: {t:-8,a1u:70,a1l:140,a2u:25,a2l:125,l1u:91.9,l1l:77.2,l2u:-6,l2l:-4},
  tsC4: {t:44,a1u:83.6,a1l:200,a2u:30,a2l:130,l1u:100,l1l:0,l2u:15,l2l:-90},
  tsC5: {t:-24,a1u:110,a1l:160,a2u:-45,a2l:-20,l1u:111.6,l1l:96.9,l2u:-4,l2l:-8},
  tsC6: {t:30,a1u:88.2,a1l:104.6,a2u:-40,a2l:40,l1u:70,l1l:8,l2u:-40,l2l:-62},
  tsC7: {t:-16,a1u:70,a1l:140,a2u:25,a2l:120,l1u:114.7,l1l:100,l2u:-6,l2l:-4},
  tsC8: {t:-30,a1u:120,a1l:160,a2u:-45,a2l:-20,l1u:127,l1l:112.3,l2u:-4,l2l:-10},
  tsC9: {t:-6,a1u:83.1,a1l:99.5,a2u:-40,a2l:20,l1u:30,l1l:-15,l2u:-30,l2l:-50},
  tsC10: {t:-55,a1u:20,a1l:60,a2u:-80,a2l:-60,l1u:104.4,l1l:89.7,l2u:-6,l2l:-10},
  tsC11: {t:4,a1u:82.9,a1l:99.3,a2u:-30,a2l:30,l1u:120,l1l:20,l2u:8,l2l:4},
  tsC12: {t:28,a1u:72.7,a1l:157.6,a2u:66.7,a2l:161.6,l1u:80,l1l:15,l2u:-48,l2l:-66},
  tsA1: {t:30,a1u:60,a1l:140,a2u:20,a2l:120,l1u:91.6,l1l:61.7,l2u:20,l2l:-40},
  tsA2: {t:-20,a1u:60,a1l:140,a2u:20,a2l:120,l1u:108.6,l1l:93.9,l2u:-20,l2l:-70},
  tsA3: {t:30,a1u:42.2,a1l:58.5,a2u:-30,a2l:40,l1u:70,l1l:-20,l2u:-20,l2l:-70},
  tsA4: {t:2,a1u:64.7,a1l:81.1,a2u:-30,a2l:30,l1u:70,l1l:-20,l2u:-20,l2l:-70},
  tsAC1: {t:20,a1u:86,a1l:102.4,a2u:20,a2l:120,l1u:70,l1l:-20,l2u:-20,l2l:-70},
  tsAC2: {t:-18,a1u:60,a1l:140,a2u:20,a2l:120,l1u:119.9,l1l:105.2,l2u:-20,l2l:-70},
  tsAC3: {t:20,a1u:60,a1l:140,a2u:82.4,a2l:98.8,l1u:70,l1l:-20,l2u:-20,l2l:-70},
  tsAC4: {t:-18,a1u:60,a1l:140,a2u:20,a2l:120,l1u:136,l1l:121.3,l2u:-20,l2l:-70},
  tsAC5: {t:20,a1u:85.6,a1l:200,a2u:20,a2l:120,l1u:70,l1l:-20,l2u:-20,l2l:-70},
  tsAC6: {t:-18,a1u:60,a1l:140,a2u:20,a2l:120,l1u:109.4,l1l:94.7,l2u:-20,l2l:-70},
  tsAC7: {t:20,a1u:92.9,a1l:109.3,a2u:20,a2l:120,l1u:70,l1l:-20,l2u:-20,l2l:-70},
  tsAC8: {t:-18,a1u:60,a1l:140,a2u:20,a2l:120,l1u:104.8,l1l:90.1,l2u:-20,l2l:-70},
  tsAC9: {t:-18,a1u:60,a1l:140,a2u:20,a2l:120,l1u:128.7,l1l:114,l2u:-20,l2l:-70},
  tsAC10: {t:20,a1u:60,a1l:140,a2u:87.7,a2l:104.1,l1u:70,l1l:-20,l2u:-20,l2l:-70},
  tsAC11: {t:-18,a1u:60,a1l:140,a2u:20,a2l:120,l1u:114,l1l:99.3,l2u:-20,l2l:-70},
  tsAC12: {t:20,a1u:68.8,a1l:144.4,a2u:84,a2l:94,l1u:60,l1l:-20,l2u:-30,l2l:-70},
  kuSprint: {t:42,a1u:-40,a1l:-10,a2u:-60,a2l:-30,l1u:80,l1l:-30,l2u:-50,l2l:-100},
  kuB1: {t:24,a1u:84.1,a1l:100.4,a2u:-40,a2l:-10,l1u:50,l1l:-10,l2u:-30,l2l:-60},
  kuB2: {t:-30,a1u:60,a1l:140,a2u:-40,a2l:-10,l1u:122.7,l1l:108,l2u:-4,l2l:-10},
  kuB3: {t:40,a1u:120,a1l:200,a2u:-40,a2l:-10,l1u:106,l1l:91.4,l2u:20,l2l:-80},
  kuB4: {t:30,a1u:58.3,a1l:74.7,a2u:-40,a2l:-10,l1u:50,l1l:-10,l2u:-30,l2l:-60},
  kuB5: {t:-36,a1u:60,a1l:140,a2u:-40,a2l:-10,l1u:130.5,l1l:115.8,l2u:-6,l2l:-14},
  kuSwoop2: {t:58,a1u:5.2,a1l:21.5,a2u:-70,a2l:-30,l1u:10,l1l:-80,l2u:-60,l2l:-130},
  kuSwoopW2: {t:-6,a1u:170,a1l:200,a2u:60,a2l:110,l1u:110,l1l:-10,l2u:70,l2l:-60},
  tsWaveC: {t:14,a1u:40,a1l:150,a2u:30,a2l:150,l1u:70,l1l:8,l2u:-40,l2l:-62},
  tsWave: {t:24,a1u:80,a1l:95,a2u:75,a2l:100,l1u:70,l1l:8,l2u:-40,l2l:-62},
});
{ const PB = PAGE_POSES.brawler = PAGE_POSES.brawler || {}, C = SPEC_CFG.brawler;
  C.idle = 'tsStance'; C.crouch = 'tsCrouch';
  Object.assign(PB, { U: [['tsUW', 'tsU']], J: [['tsChamberK', 'tsJ']], I: [['tsGath', 'tsI']], K: [['tsChamberK', 'tsK']],
    '↓ + U': [['tsCrouch', 'tsdU']], '↓ + J': [['tsCrouch', 'tsdJ']], '↓ + I': [['tsCrouch', 'tsdI']], '↓ + K': [['tsCrouch', 'tsdK']],
    'U, I': [['tsGathL', 'tsU'], ['tsCrouch', 'tsUp']], 'K, K': [['tsChamberK', 'tsK'], ['tsChamberK', 'tsHeel']],
    '→ → + U': [['tsSlide', 'tsMeteor1'], ['tsCrouch', 'tsMeteor2']], '→ → + I': [['tsSlide', 'tsDrive']], '→ → + K': [['tsSlide', 'tsShoulder'], ['tsShoulder', 'tsBurst']],
    '← ← + K': [['tsGath', 'tsLariat'], ['tsLariat', 'tsLariat2']], '← ← + U': [['tsGath', 'tsStance'], ['tsGath', 'tsCPalm'], ['tsCPalm', 'tsCElbow'], ['tsCElbow', 'tsCThrow']],
    '← ← + Punch + Kick': [["tsSlide","tsB1"],["tsB1","tsB2"],["tsB2","tsB3"],["tsB3","tsB4"],["tsB4","tsB5"]],
    '→ → + Punch + Kick': [["tsSlide","tsC1"],["tsC1","tsC2"],["tsC2","tsC3"],["tsC3","tsC4"],["tsC4","tsC5"],["tsC5","tsC6"],["tsC6","tsC7"],["tsC7","tsC8"],["tsC8","tsC9"],["tsC9","tsC10"],["tsC10","tsC11"],["tsC11","tsC12"]],
    '(in air) ← ← + Punch + Kick': [["tsHammerW","tsA1"],["tsA1","tsA2"],["tsA2","tsA3"],["tsA3","tsA4"]],
    '(in air) → → + Punch + Kick': [["tsCycloneW","tsAC1"],["tsAC1","tsAC2"],["tsAC2","tsAC3"],["tsAC3","tsAC4"],["tsAC4","tsAC5"],["tsAC5","tsAC6"],["tsAC6","tsAC7"],["tsAC7","tsAC8"],["tsAC8","tsAC9"],["tsAC9","tsAC10"],["tsAC10","tsAC11"],["tsAC11","tsAC12"]] });
  Object.assign(C.stringPose, { tJab2: ['tsGathL', 'tsJab2'], tStamp: ['tsChamberK', 'tsStamp'], tKickPalm: ['tsGath', 'tsBurst'], tElbow: ['tsGath', 'tsElbow'] });
  if (C.tech['→ → + I']) C.tech['→ → + I'].goPose = 'tsSlide';
  for (const c of ['← ← + Punch + Kick', '→ → + Punch + Kick']) if (C.supers[c]) C.supers[c].goPose = 'tsSlide';
  Object.assign(C.supers['↓ + Punch + Kick'], { goPose: 'tsSlide', poses: ['tsTackle'], winds: ['tsSlide'] });
  // his air techniques, made useful: one blow each, diving at them (→ → + I: a double-fist hammer) or whirling down on them (← ← + K: a roundhouse)
  C.tech['(in air) → → + I'] = { id: 'tFallHammer', mode: 'seq', go: 'air', air: 'swoop', noPage: true, boxes: [[0, 80, -50, 60]], poses: ['tsHammer'], winds: ['tsHammerW'], plainMid: true };
  C.tech['(in air) ← ← + K'] = { id: 'tCycloneAir', mode: 'seq', go: 'air', air: 'whirl', travel: 110, noPage: true, boxes: [[5, 88, -40, 55]], poses: ['tsCyclone'], winds: ['tsCycloneW'] };
  for (const [c, set] of [['(in air) → → + I', { su: 9, ac: 18, rc: 10 }], ['(in air) ← ← + K', { su: 10, ac: 18 }]]) { const r = SPEC_DATA.brawler.find(x => x.c === c); if (r && r.hits.length > 1) { const H = r.hits, last = H[H.length - 1];
    r.hits = [{ ...H[0], l: r.nm, rc: last.rc, g: last.g, ht: last.ht, cx: last.cx, dm: Math.round(H.reduce((s, h) => s + (h.dm || 0), 0) * 0.75 / 5) * 5, ...set }]; } }
}
{ const PN = PAGE_POSES.ninja = PAGE_POSES.ninja || {}, C = SPEC_CFG.ninja;
  { const fang = (PN['→ → + U'] || [['pk_upperW', 'pk_upper_r16_0']])[0]; Object.assign(C.supers['↓ + Punch + Kick'], { goPose: 'kuSprint', winds: [fang[0]], poses: [fang[1]] }); } // (his tackle: a dark shadow dash into the rising fang, like → → + U)
  PN['← ← + Punch + Kick'] = [["kuSprint","kuB1"],["kuB1","kuB2"],["kuB2","kuB3"],["kuB3","kuB4"],["kuB4","kuB5"]];
  for (const c of ['→ → + U', '→ → + J']) if (C.tech[c]) C.tech[c].goPose = 'kuSprint';
  for (const c of ['← ← + Punch + Kick', '→ → + Punch + Kick']) if (C.supers[c]) C.supers[c].goPose = 'kuSprint';
  Object.assign(C.tech['(in air) → → + I'], { poses: ['kuSwoop2'], winds: ['kuSwoopW2'] });
}
// ---------------- Mei: the staff only, and never from where she stands ----------------
// every technique and every super hit has its own footwork (a step in, a step back, a hop, a slide) and its own strike (thrust, rising swing,
// overhead smash, floor sweep, spinning swing), aimed at its own spot; her P + K is a running staff ram; → → + J is a sliding staff sweep (no kick)
{ const C = SPEC_CFG.staff, PM = PAGE_POSES.staff = PAGE_POSES.staff || {}, D = SPEC_DATA.staff;
  { const r = D.find(x => x.c === '↓ + Punch + Kick'); if (r) r.hits[0].a = [30, 150, 70, 110]; } // (the staff ram: its hit area is the staff's reach, not her body)
  Object.assign(C.supers['↓ + Punch + Kick'], { goPose: 'tkDash', poses: ['thrust'], winds: ['thrustW'] });
  if (!D.some(x => x.c === '→ → + J')) D.push({ c: '→ → + J', nm: 'Sliding Staff Sweep', hits: [{ l: 'Sliding Staff Sweep', h: 'low', su: 18, ac: 6, rc: 20, g: -10, ht: 'hit:kd', a: [20, 150, 0, 40], dm: 70, tr: 220, cx: 'super' }] });
  C.tech['→ → + J'] = { id: 'mSlideSweep', slot: 'fK', mode: 'seq', go: 'dash', goPose: 'staffSweep', noPage: true, poses: ['staffSweep'], winds: ['staffLowW'] };
  Object.assign(C.tech['← ← + K'], { go: 'backstep', goPose: 'crouch', backFrac: 0.36, backSpd: 7, dsp: 14, travel: 400 }); // (a long hop back (about 100 px), then in about 300+ px (net 400 px from where it began) to the rising upper; → → + U is the cloud dash)
  { const r = SPEC_DATA.staff.find(x => x.c === '← ← + K'); if (r && r.hits[0]) r.hits[0].su = 40; } // (the longer run takes longer: it comes out on frame 40)
  const TH = ['thrustW', 'thrust'], RS = ['staffLowW', 'staffSwingUp'], OH = ['slamW', 'staffSlam'], SW = ['staffLowW', 'staffSweep'], SP = ['staffWhirl', 'airStaffWhirl'], RI = ['staffWhirl', 'staffRise'],
    JB = ['staffJabW', 'staffJab'], SG = ['staffSwingW', 'staffSwing'], UP = ['staffSwingUp', 'staffUp'], SA = ['slamWAir', 'staffSlamAir'];
  const B = { thrust: [40, 160, 85, 115], rise: [20, 130, 60, 150], smash: [40, 150, 20, 80], sweep: [30, 160, 0, 40], spin: [20, 150, 40, 130], high: [50, 170, 100, 130], swing: [20, 120, 50, 110], low: [40, 160, 30, 60], fin: [15, 140, 95, 150] };
  const L2 = [[TH, B.thrust, { adv: 16 }], [RS, B.rise, { adv: -16 }], [OH, B.smash, { hop: 40 }], [SW, B.sweep, { adv: 24 }], [RI, B.fin, { hop: 30, adv: 10 }]];
  const L3 = [[JB, B.thrust, {}], [SW, B.sweep, { adv: 20 }], [RS, B.rise, { adv: -16 }], [OH, B.smash, { hop: 40 }], [TH, B.high, { adv: 20 }], [SG, B.swing, { adv: -20 }],
    [JB, B.low, { adv: 16 }], [SP, B.spin, { hop: 24 }], [SA, B.smash, { hop: 50, adv: 20 }], [UP, B.rise, { adv: -16 }], [SW, B.sweep, { adv: 24 }], [RI, B.fin, { hop: 30 }]];
  for (const [c, L] of [['← ← + Punch + Kick', L2], ['→ → + Punch + Kick', L3]]) { PM[c] = L.map(x => x[0]); Object.assign(C.supers[c], { boxes: L.map(x => x[1]), hitMoves: L.map(x => x[2]) }); }
}
// ---------------- the director's pose corrections (Kuro's and Mei's page poses) ----------------
{ const fix = (n, o) => { if (POSES[n]) Object.assign(POSES[n], o); };
  fix('pk_akun_r32_9', { a1u: 110, a1l: 150 }); fix('pk_cslash_r32_10', { t: 40, a1u: 60, a1l: 100 }); // (Kuro's Lv3 tail: elbows bent the right way)
  for (const n of ['pk_akun_r33_0', 'pk_akun_r31_0']) if (POSES[n]) POSES[n].a1l = Math.max(POSES[n].a1l, POSES[n].a1u + 20);
  fix('pk_sweep_r32_5', { t: 35, l1u: 85, l1l: 80, l2u: 100, l2l: -40 }); // (Lv3 hit 7: a real sweep)
  fix('pk_hk_r1_0', { l1u: 115, l1l: 105 }); fix('pk_cresc_r3_0', { l1u: 130, l1l: 118 }); // (J and K: kicks that extend, not knees to the chin)
  fix('pk_upper_r6_0', { t: 4, a1u: 115, a1l: 160 }); fix('pk_cpunch_r4_0', { t: 38, a1u: 65, a1l: 80 }); // (↓ + I rises; ↓ + U jabs forward)
  for (const n of ['pm_hk', 'pm_cresc', 'pm_axe', 'pm_slash', 'pm_rslash']) fix(n, { l1u: 58, l1l: 2 }); // (Mei: both feet on the floor)
  fix('pm_akun', { l1u: 60, l1l: 0, l2u: -40, l2l: -30 });
}
// ---------------- the designer's corrections to Mei's page poses (elbows and knees bending the natural way, hands kept on the staff) ----------------
{ const set = (n, o) => { if (POSES[n]) POSES[n] = { ...POSES[n], ...o }; };
  set('pm_cslash', { t: 55, a1u: 21, a1l: 61, a2u: 20.5, a2l: 45.5, l1u: 80, l1l: 0, l2u: 60, l2l: -30 }); set('meCrDown', POSES.pm_cslash);
  set('pm_dive', { t: 30, a1u: 46, a1l: 81, a2u: 45.5, a2l: 70.5, l1u: 50, l1l: 40, l2u: -30, l2l: -40 }); set('meDive', POSES.pm_dive);
  set('pm_akun', { t: 30, a1u: 16, a1l: 51, a2u: 15.5, a2l: 40.5, l1u: 110, l1l: 20, l2u: 40, l2l: -40 }); set('meDrop', POSES.pm_akun);
  for (const n of ['pm_cresc', 'pm_axe', 'meSw']) set(n, { t: 20, a1u: 80, a1l: 95, a2u: 90, a2l: 85, l1u: 80, l1l: 0, l2u: -36, l2l: -36 });
  set('meAirD', { t: 36, a1u: 45, a1l: 60, a2u: 45, a2l: 45, l1u: 110, l1l: 20, l2u: 40, l2l: -40 });
  for (const p of Object.keys(POSES).filter(n => /^pm_|^me/.test(n)).map(n => POSES[n])) if (p && p.l2l > p.l2u + 2 && p.l2u < 0) [p.l2u, p.l2l] = [p.l2l, p.l2u]; // (her rear knee bends forward)
}
// ---------------- Tetsu's supers: each hit its own footwork too (a stamp in, a hop for the roundhouse and the rising fist, a step back for the hook) ----------------
{ const C = SPEC_CFG.brawler;
  C.supers['→ → + Punch + Kick'].hitMoves = [{}, { adv: 6 }, { adv: 4 }, {}, { adv: 8 }, { adv: 10 }, { adv: 6 }, { hop: 30 }, { adv: -14 }, { adv: 16 }, { hop: 36 }, { adv: 18 }];
  C.supers['← ← + Punch + Kick'].hitMoves = [{}, { adv: 6 }, { adv: 8 }, { adv: 10 }, { hop: 24, adv: 6 }];
}
// ---------------- review round 2 (director + designer) ----------------
{ const set = (n, o) => { if (POSES[n]) POSES[n] = { ...POSES[n], ...o }; };
  // Kuro: the copies the first pass missed (air Lv3, ↓ + J, ↓ + K, the dives, the slide, the sheathe), and his ↓ + I
  set('pk_akun_r33_9', { t: 35, a1u: 110, a1l: 150, a2u: 30, a2l: 160, l1u: 105, l1l: 15, l2u: 55, l2l: -35 });
  set('pk_cslash_r33_10', { t: 40, a1u: 60, a1l: 100, a2u: 30, a2l: 160, l1u: 80, l1l: 0, l2u: 60, l2l: -30 });
  for (const n of ['pk_sweep_r33_5', 'pk_sweep_r7_0']) set(n, { t: 35, a1u: 60, a1l: 135, a2u: 30, a2l: 155, l1u: 85, l1l: 80, l2u: 100, l2l: -40 });
  set('pk_ckick_r5_0', { t: 20, a1u: 60, a1l: 135, a2u: 30, a2l: 155, l1u: 95, l1l: 60, l2u: 110, l2l: -30 });
  for (const n of ['pk_dive_r32_11', 'pk_dive_r33_11']) set(n, { t: -15, a1u: 20, a1l: 40, a2u: -10, a2l: 10, l1u: 147.5, l1l: 147.3, l2u: -30, l2l: -40 });
  set('pk_dive_r23_0', { t: -12, a1u: 20, a1l: 40, a2u: -10, a2l: 10, l1u: 137.8, l1l: 136, l2u: -30, l2l: -40 });
  set('pk_dive_r19_0', { t: -12, a1u: 20, a1l: 40, a2u: -10, a2l: 10, l1u: 136.3, l1l: 60.3, l2u: -30, l2l: -40 });
  set('pk_hk_r31_2', { t: -18, a1u: 50, a1l: 150, a2u: 20, a2l: 160, l1u: 126.5, l1l: 56.3, l2u: 0, l2l: -20 });
  set('pk_slide_r22_0', { t: -40, a1u: 70, a1l: 100, a2u: -40, a2l: -20, l1u: 85, l1l: 80, l2u: 20, l2l: -70 }); // (a baseball slide)
  set('pk_sheathe_r27_1', { t: 25.5, a1u: 89, a1l: 97.3, a2u: 40, a2l: 70, l1u: 42, l1l: 6, l2u: 8, l2l: -35 });
  set('pk_upper_r6_0', { t: 8, a1u: 115, a1l: 160, l1u: 50, l1l: 10 });
  set('kuB3', { t: 40, a1u: 120, a1l: 200, a2u: -40, a2l: -10, l1u: 91.4, l1l: 87, l2u: 20, l2l: -80 });
  // Tetsu: the rising fist straight up (set, not solved), the knee strike reaching in, Earth Stomp a real 震脚
  set('tsdI', { t: 12, a1u: 130, a1l: 165 }); set('tsC11', { t: 10, l1u: 105, l1l: 60 });
  POSES.tsStompW = { t: 6, a1u: 60, a1l: 140, a2u: 20, a2l: 120, l1u: 120, l1l: 20, l2u: -6, l2l: -4 }; // (knee up…)
  POSES.tsStomp = { t: 20, a1u: 20, a1l: 60, a2u: -30, a2l: 30, l1u: 70, l1l: 8, l2u: -40, l2l: -62 }; // (…stamped down, palm pressing the floor)
  // Mei: both feet on the floor, elbows the natural way, no knee lifts in staff strikes
  for (const n of ['pm_cresc', 'pm_axe', 'meSw']) set(n, { t: 20, a1u: 80, a1l: 95, a2u: 85, a2l: 90, l1u: 58, l1l: 2, l2u: -36, l2l: -36 });
  set('pm_butt', { t: -14, a1u: 80, a1l: 100, a2u: 85, a2l: 95, l1u: 40, l1l: -4, l2u: -28, l2l: -78 });
  set('pm_buttK', { t: -20, a1u: 70, a1l: 110, a2u: 80, a2l: 100, l1u: 50, l1l: -8, l2u: -22, l2l: -84 });
  set('pm_akun', { l1u: 60, l1l: 0, l2u: -40, l2l: -30 }); set('pm_rslash', { l1u: 58, l1l: 2 });
  const MS = { staffJab: { t: 16, a1u: 94, a1l: 96, a2u: 62, a2l: 90, l1u: 40, l1l: 6, l2u: -18, l2l: -36 }, staffSwing: { t: 24, a1u: 72, a1l: 104, a2u: 60, a2l: 74, l1u: 50, l1l: 6, l2u: -26, l2l: -44 },
    staffSwingUp: { t: -4, a1u: 120, a1l: 150, a2u: 100, a2l: 120, l1u: 40, l1l: 4, l2u: -16, l2l: -36 }, staffSlam: { t: 30, a1u: 50, a1l: 80, a2u: 40, a2l: 62, l1u: 55, l1l: 8, l2u: -40, l2l: -45 },
    staffSlamAir: { t: 34, a1u: 52, a1l: 82, a2u: 42, a2l: 64, l1u: 90, l1l: 20, l2u: 40, l2l: -40 }, staffWhirl: { t: 4, a1u: 92, a1l: 92, a2u: -92, a2l: -92, l1u: 40, l1l: 8, l2u: -14, l2l: -40 },
    staffUp: { t: 4, a1u: 132, a1l: 142, a2u: 104, a2l: 132, l1u: 38, l1l: 2, l2u: -14, l2l: -34 }, staffJabW: { t: 4, a1u: 45, a1l: 70, a2u: 10, a2l: 60, l1u: 34, l1l: 4, l2u: -14, l2l: -30 },
    staffLowW: { t: 10, a1u: 40, a1l: 60, a2u: 10, a2l: 50, l1u: 34, l1l: 4, l2u: -14, l2l: -30 }, thrustW: { t: 0, a1u: 30, a1l: 60, a2u: 0, a2l: 50, l1u: 30, l1l: 6, l2u: -12, l2l: -30 },
    slamW: { t: -10, a1u: 170, a1l: 176, a2u: 158, a2l: 170, l1u: 30, l1l: 6, l2u: -12, l2l: -30 }, staffSwingW: { t: -6, a1u: -40, a1l: 60, a2u: -62, a2l: 30, l1u: 30, l1l: 6, l2u: -12, l2l: -30 } };
  for (const [n, p] of Object.entries(MS)) if (POSES[n]) POSES[n] = { ...POSES[n], ...p };
}

// Mei's air techniques, made useful like Kuro's and Tetsu's: one blow each, the staff reaching down and ahead — → → + I dives in with an overhead slam,
// ← ← + K whirls down on them with the staff spinning
{ const C = SPEC_CFG.staff;
  C.tech['(in air) → → + I'] = { id: 'mVault', mode: 'seq', go: 'air', air: 'swoop', noPage: true, boxes: [[0, 140, -50, 60]], poses: ['staffSlamAir'], winds: ['slamWAir'], plainMid: true };
  C.tech['(in air) ← ← + K'] = { id: 'mCloudHop', mode: 'seq', go: 'air', air: 'whirl', travel: 110, noPage: true, boxes: [[5, 150, -40, 60]], poses: ['airStaffWhirl'], winds: ['staffWhirl'] };
  for (const [c, set] of [['(in air) → → + I', { su: 9, ac: 18, rc: 10 }], ['(in air) ← ← + K', { su: 10, ac: 18 }]]) { const r = SPEC_DATA.staff.find(x => x.c === c); if (r && r.hits.length > 1) { const H = r.hits, last = H[H.length - 1];
    r.hits = [{ ...H[0], l: r.nm, rc: last.rc, g: last.g, ht: last.ht, cx: last.cx, dm: Math.round(H.reduce((t, h) => t + (h.dm || 0), 0) * 0.75 / 5) * 5, ...set }]; } }
}
// Mei's three new air commands: ← ← + I (Cloud Kick Dive, a diagonal dive), ← → + U (Cloud Spin Sweep, head-high, catches jumpers), → → + K (Cloud Rising Thrust, a rising launcher)
{ const C = SPEC_CFG.staff, add = (c, nm, hit, cfg) => { if (!SPEC_DATA.staff.some(r => r.c === c)) SPEC_DATA.staff.push({ c, nm, hits: [hit] }); C.tech[c] = cfg; };
  add('(in air) ← ← + I', 'Cloud Kick Dive', { l: 'Cloud Kick Dive', h: 'mid', su: 12, ac: 14, rc: 10, g: -10, ht: 'hit:down', a: [20, 95, 20, 100], dm: 55, cx: 'air' },
    { id: 'mCloudKick', mode: 'seq', go: 'air', air: 'swoop', noPage: true, boxes: [[0, 120, -40, 80]], poses: ['meDrop'], winds: ['meDropW'] });
  add('(in air) ← → + U', 'Cloud Spin Sweep', { l: 'Cloud Spin Sweep', h: 'high', su: 9, ac: 8, rc: 8, g: -6, ht: 'hit:launch', a: [10, 115, 40, 175], dm: 40, cx: 'air' },
    { id: 'mCloudSpin', mode: 'seq', go: 'air', air: 'stay', noPage: true, poses: ['airStaffWhirl'], winds: ['staffWhirl'] });
  add('(in air) → → + K', 'Cloud Rising Thrust', { l: 'Cloud Rising Thrust', h: 'high', su: 11, ac: 10, rc: 10, g: -14, ht: 'hit:launch', a: [10, 100, 50, 210], dm: 50, cx: 'air' },
    { id: 'mCloudRise', mode: 'seq', go: 'air', air: 'stay', climb: 7, climbFrom: 6, climbN: 12, noPage: true, poses: ['staffUp'], winds: ['staffSwingUp'] });
}
// Mei's rushes spring her up into the air after the blow: Staff Lunge on a hit or a guard, Cloud Rush on a guard only (so a hit can still cancel into the combo), Cloud Dive on a hit only. 15 frames of recovery after it (hit or guarded) —
// she cannot act, so a guarded blow leaves her at a minus and a hit still leaves them some stun
const MEI_SPRING = { mLunge: 'both', mCloudRush: 'block', mCloudDive: 'hit' }, MEI_SPRING_F = 15;
{ const base = update; update = function (f, o, inp) {
  if (!(f && f.key === 'staff' && f.ch === CHARS.staff)) return base.apply(this, arguments);
  const mv = f.state === 'attack' && f.move, mode = mv && MEI_SPRING[mv.id];
  if (mode && f.y <= 0 && !mv.meHop && !ptStay(f) && f.hitConnected && f.mf >= (mv.startup + mv.active) && f.mf - (f.lastHitMf || 0) >= 3 && ((mode !== 'block' && f.lastResult === 'hit') || (mode !== 'hit' && f.lastResult === 'block'))) {
    mv.meHop = true; f.y = 10; endMove(f); f.state = 'jump'; f.vy = 15; f.vx = -f.facing * 1.8; f.airAttacked = false; f.meLockT = MEI_SPRING_F; }
  if (f.meLockT > 0) { f.meLockT--; if (f.y <= 0 || f.state !== 'jump') f.meLockT = 0; else if (inp && inp.btn) arguments[2] = inp = { ...inp, btn: null, ff: false, bb: false, sup: false, fuse: false }; }
  return base.apply(this, arguments);
}; }
// in-air → → + I and ← ← + K hit harder (on request): 1.5× the damage, for Kuro, Tetsu and Mei
for (const k of ['ninja', 'brawler', 'staff']) for (const c of ['(in air) → → + I', '(in air) ← ← + K']) { const r = SPEC_DATA[k].find(x => x.c === c); if (r) for (const h of r.hits) if (h.dm) h.dm = Math.round(h.dm * 1.5 / 5) * 5; }
