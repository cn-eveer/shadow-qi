'use strict';
/* ================= Uru, the Beast Tamer (1.7.9): the fighter, her poses, her move table ================= */
// An Ice Age boy with a stone-tipped spear. Three friends answer his calls: an eagle (Sora), a sabre-toothed cat (Garu) and a mammoth (Don).
// His body is a normal fighter's body: every blow is the SPEAR (a thrust, never a swing); a friend's blow is one of his own moves that shows the friend arriving and
// striking where the move's box is. Friends are drawn (tamer-draw.js); nothing here touches another fighter.
CHARS.tamer = {
  name: 'URU', title: 'Beast Tamer', nameJa: 'ウル', titleJa: '獣使いの少年', dmgMul: 1, scale: 0.84, walk: 3.0, back: 2.4, jumpX: 3.8, jumpV: 19.4, jugDmg: 1,
  pDmg: 1, kDmg: 1, pReach: 1, kReach: 1, chargeRate: 0.66, auraCol: '120,200,240', fxCol: '150,215,245',
  sp: {}, spBF: {}, sup: null,
  colors: { fur: '#6b4a32', furB: '#4a3222', cloth: '#d9c8a0', skin: '#c98b5e', hair: '#1c1410', paint: '#d9533a', ice: '#8fc8e8', bone: '#efe6cf', stone: '#8d8a82', shaft: '#6a4a2a', shoe: '#3a281a' },
  meterCol: ['#3aa0d8', '#cfeeff'], bannerCol: 'rgba(40,130,190,.9)', idle: 'urIdle', chargePose: 'urPower', winPose: 'urWin', atkCD: 8, recoverT: 9, hitFx: 'star',
};
Object.assign(CHARS.tamer, { altColors: { ...CHARS.tamer.colors, fur: '#e6e8ee', furB: '#b4b9c6', cloth: '#3a3a46', paint: '#2a6bd8', bone: '#cfd6e6', ice: '#f2d36b', shaft: '#4a4a56', stone: '#3a3a44', animal: 'alt' } });   // the mirror: a silver-furred boy; Don is a grey elephant, Garu an orange tiger, Sora a falcon (tamer-draw.js reads `animal`)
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
    urdUW: P(36, 40, 70, 28, 62, ...CL), urdJW: P(34, 104, 124, 84, 104, ...CL),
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

    // riding poses: he sits on Don's back; the mammoth's and the tiger's moves are answered by what a rider does (lean on the neck, hold the fur, couch the spear)
    // while Don attacks the rider does nothing: he holds the spear upright in one hand, the other on the fur, and only leans with the motion
    urRLeanW: P(-8, 118, 150, 46, 86, 34, -14, -34, -30), urRLean: P(26, 118, 150, 46, 86, 50, -8, -40, -30),
    urRRear: P(-24, 118, 150, 46, 86, 30, -10, -36, -20), urRSlam: P(36, 118, 150, 46, 86, 56, -6, -44, -30),
    urRUpW: P(30, 118, 150, 46, 86, 44, -12, -38, -28), urRUp: P(-18, 118, 150, 46, 86, 30, -10, -34, -20),
    urRChargeW: P(36, 118, 150, 46, 86, 52, -10, -40, -30), urRCharge: P(46, 118, 150, 46, 86, 60, -6, -46, -34),
    urRGuard: P(-6, 118, 150, 46, 86, 28, 2, -30, -12), urRSweepW: P(18, 118, 150, 46, 86, 44, -10, -36, -26), urRSweep: P(-6, 118, 150, 46, 86, 34, -6, -34, -20),
    // the tiger's blows: he leans over the side and points down at the target
    urRKW: P(4, 118, 150, 46, 86, 34, -10, -34, -24), urRK: P(8, 118, 150, 46, 86, 58, -6, -44, -34), urRdK: P(10, 118, 150, 46, 86, 62, -6, -46, -34),
    // on foot (1.7.19): he calls and points the spear where the animal must strike (the animal does the blow, not him)
    urCmdW: P(2, 150, 160, 40, 70, 30, -8, -30, -16), urCmd: P(18, 86, 88, 30, 70, 44, -10, -36, -26), urCmdL: P(40, 70, 52, 30, 70, 85, -15, 20, -90),
    urSkyW: P(-4, 60, 120, 40, 100, 30, -10, -30, -16), urSky: P(-14, 172, 176, 150, 168, 36, -8, -34, -22),
    urSicW: P(-10, -30, 30, -50, 20, 26, -10, -30, -14), urSic: P(48, 70, 64, 50, 56, 72, -6, -54, -40),
    urBiteW: P(20, 120, 130, 90, 110, 60, -40, -10, -60), urBite: P(56, 40, 40, 26, 34, 95, -60, -20, -70),
    urRPullW: P(30, 118, 150, 46, 86, 50, -8, -40, -30), urRPull: P(-30, 118, 150, 46, 86, 24, -12, -32, -18),
    urDashP: P(40, -8, 40, -30, -6, 62, -12, -52, -34), urBDash: P(-12, 60, 118, 42, 108, -6, -30, -40, -6),
  }); }

/* ---- the spear: its own angle (sp, degrees above forward; 180 = butt end first) and slide (sl, px) for every pose, so each blow shows a different line ---- */
{ for (const k of Object.keys(POSES)) { if (!/^ur/.test(k)) continue; const p = POSES[k]; if (p.sp !== undefined) continue; const J = solve(p), dx = J.h1[0] - J.h2[0], dy = J.h1[1] - J.h2[1]; p.sp = Math.hypot(dx, dy) < 6 ? 0 : Math.round(Math.atan2(dy, dx) * 180 / Math.PI); p.sl = 0; }
  const SP = (n, sp, sl) => { if (POSES[n]) { POSES[n].sp = sp; POSES[n].sl = sl || 0; } else console.warn('SP: no pose', n); };
  // the boy's own blows
  SP('urUW', 24, -26); SP('urU', 3, 30);                 // short thrust: pulled in, then straight out at the chest
  SP('urJW', 112, -4); SP('urJ', 176, 8);                // butt jab: spear flipped up behind, the butt end driven forward
  SP('urdUW', 6, -16); SP('urdU', -40, 24); SP('urdJW', 96, 0); SP('urdJ', 142, 6);   // low thrust angled down; shin jab with the butt, low
  SP('urAirU', 14, 26); SP('urAirJ', 170, 8); SP('urAirI', -72, 22); SP('urAirK', -18, 12); SP('urAirIW', 104, -10);   // air: thrust / butt / plunging / sweep
  SP('urSkyW', 20, 0); SP('urSky', 90, -10); SP('urSicW', -40, 0); SP('urSic', -6, -10); SP('urBiteW', 30, 0); SP('urBite', -40, -10); SP('urCmdW', 80, 0); SP('urCmd', 12, -10); SP('urCmdL', -30, -10); SP('urDive', -58, 20); SP('urFlip', 62, 6); SP('urHowl', 70, 0); SP('urSup', -20, 8); }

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
    set('→ → + K', 'Garu: Sabre Pounce', ['Sabre Pounce']), set('← ← + U', 'Spear Counter', ['Counter Stance', 'Spear Counter']), set('← ← + I', 'Sora: Sky Talon', ['Sky Talon']), set('← ← + J', 'Back Thrust', ['Back Thrust']),
    set('← ← + K', 'Sora: Eagle Drop', ['Eagle Drop']), set('(in air) → → + I', 'Hawk Dive', ['Hawk Dive (dive)', 'Hawk Dive']), set('(in air) ← ← + K', 'Spin Thrust', ['Spin Thrust (wheel)', 'Spin Thrust']));
  const R = c => T.find(x => x.c === c);
  Object.assign(R('→ → + U').hits[0], { a: [40, 140, 70, 100], dm: 70 }); Object.assign(R('→ → + J').hits[0], { a: [40, 128, 0, 26] });
  // Sora, the eagle: stoops from above and behind, its claws reach high and far (a high blow, a launch)
  Object.assign(R('→ → + I').hits[0], { h: 'high', a: [50, 150, 40, 175], ht: 'hit:launch', su: 22 });
  // Garu: the pounce is slow to start and heavy: a launch
  Object.assign(R('→ → + K').hits[0], { h: 'mid', su: 26, ac: 6, a: [20, 156, 6, 112], ht: 'hit:launch', dm: 88 });
  // Sora's Sky Talon (1.7.14, owner: an anti-air with the bird, not the mammoth): he rises from behind and strikes up and forward; two hits, the second launches; armor against jump attacks and overheads (AA_IDS in anti-air.js)
  { const r = R('← ← + I'); r.hits = r.hits.slice(0, 2); delete r.hits[0].tr; delete r.hits[0].ht; Object.assign(r.hits[0], { h: 'mid', su: 14, ac: 8, a: [10, 150, 60, 240], dm: 40 }); Object.assign(r.hits[1], { h: 'mid', su: 2, ac: 4, dm: 34, ht: 'hit:launch', rc: 24, g: -18, a: [10, 150, 60, 240] }); }
  // supers: Kagura's measured chains under his names
  const sup = (c, nm, base, labels) => { const r = row(c); r.nm = nm; r.hits.forEach((h, i) => { h.l = i === r.hits.length - 1 ? labels : base + ' ' + (i + 1); }); return r; };
  T.push(sup('Punch + Kick', 'Herd Bond (power-up)', 'Bond Call', 'Bond Call'), sup('← ← + Punch + Kick', 'Lv2 Super: Glacier Hunt', 'Hunt Strike', 'Glacier Hunt'), sup('(in air) ← ← + Punch + Kick', 'Lv2 Super: Glacier Hunt (air)', 'Falling Hunt', 'Glacier Hunt (air)'),
    sup('→ → + Punch + Kick', 'Lv3 Super: Wrath of the Earth', 'Stampede', 'Wrath of the Earth'), sup('(in air) → → + Punch + Kick', 'Lv3 Super: Wrath of the Earth (air)', 'Sky Stampede', 'Wrath of the Earth (air)'), sup('↓ + Punch + Kick', 'Shoulder Charge', 'Shoulder Charge', 'Shoulder Charge'));
  for (const r of T) for (const h of r.hits) if (h.l && /Lantern|Blossom|Scarlet|Ten Thousand/.test(h.l)) h.l = h.l.replace(/Ten Thousand Blossoms|Scarlet Sky|Blossom Landing|Landing Lantern|Falling Lantern|Lantern Cut|Lantern/, 'Stampede');

  // ---- the friends' blows: each blow's box is where its friend strikes (the mammoth's head and tusks, the tiger's pounce), his own spear's boxes sit at the seat (he is carried 45 px up) ----
  const REN = (c, nm, labs) => { const r = R(c); r.nm = nm; r.hits.forEach((h, i) => { h.l = labs[Math.min(i, labs.length - 1)] + (labs.length === 1 && r.hits.length > 1 ? ' ' + (i + 1) : ''); }); };
  const A = (c, a, i) => { const r = R(c); (i === undefined ? r.hits : [r.hits[i]]).forEach(h => { if (h) h.a = a; }); };
  REN('I', 'Don: Tusk Thrust', ['Don: Tusk Thrust']); REN('K', 'Garu: Claw Swipe', ['Garu: Claw Swipe']); REN('↓ + I', 'Don: Tusk Uppercut', ['Don: Tusk Uppercut']); REN('↓ + K', 'Garu: Low Bite', ['Garu: Low Bite']);
  REN('U, I', 'Thrust and Gore', ['Short Thrust', 'Don: Gore']); REN('J, K', 'Butt and Claw', ['Butt Jab', 'Garu: Claw Rake']); REN('I, I', 'Don: Double Gore', ['Don: Gore', 'Don: Return Gore']);
  REN('→ → + U', 'Don: Mammoth Charge', ['Mammoth Charge']); REN('→ → + J', 'Garu: Low Dash Bite', ['Low Dash Bite']); REN('← ← + U', 'Don: Wall Counter', ['Counter Stance', 'Wall Counter']); REN('← ← + J', 'Don: Stomp', ['Stomp']);
  REN('↓ + Punch + Kick', 'Don: Mammoth Tackle', ['Mammoth Tackle']);
  // 1.7.19 (owner): the pack's techniques, one blow each, playable on their own and chained in the combos (the 'ideal routes'); animals appear from behind Uru on the start frame (uru-pack.js)
  const ONE = (c, nm, h) => { const r = R(c); r.nm = nm; r.hits = [h]; };
  ONE('→ → + J', 'Garu: Bounding Bite', { l: 'Bounding Bite', h: 'low', su: 18, ac: 15, rc: 18, g: -12, ht: 'hit:launch', dm: 45, tr: 220, a: [40, 215, 0, 40] });
  ONE('→ → + I', 'Sora: Orbit Dive', { l: 'Orbit Dive', h: 'ovh', su: 20, ac: 15, rc: 18, g: -12, ht: 'hit:bounce', dm: 50, tr: 120, a: [60, 270, 40, 175] });
  ONE('← ← + J', 'Don: Trunk Seize', { l: 'Trunk Seize', h: 'mid', su: 20, ac: 15, rc: 22, g: -14, ht: 'hit:kd', dm: 60, a: [20, 150, 0, 118] });
  ONE('→ → + U', 'Don: Stampede Carry', { l: 'Stampede Carry', h: 'mid', su: 22, ac: 15, rc: 20, g: -14, ht: 'hit:kd', dm: 55, tr: 260, a: [20, 136, 0, 118] });
  ONE('→ → + K', 'Garu: Wall Pounce', { l: 'Wall Pounce', h: 'mid', su: 18, ac: 15, rc: 18, g: -14, ht: 'hit:launch', dm: 45, tr: 60, a: [20, 210, 0, 75] });
  R('(in air) → → + I').hits[1].ht = 'hit:bounce';   // (the dive spikes them down onto the floor: a bounce)
  // reach: Uru and Don the same (x to 132), Garu longer (to ~175–215, set where he stands: tamer-draw.js UR_TG), Sora the longest (to ~270)
  A('U', [52, 132, 112, 136]); A('J', [44, 112, 92, 116]); A('I', [40, 132, 8, 112]); A('K', [48, 175, 0, 62]); A('↓ + U', [48, 130, 22, 56]); A('↓ + J', [44, 112, 14, 46]); A('↓ + I', [28, 128, 20, 150]); A('↓ + K', [50, 190, 0, 26]);
  A('U, I', [46, 132, 108, 132], 0); A('U, I', [40, 132, 8, 120], 1); A('J, K', [44, 112, 92, 116], 0); A('J, K', [48, 175, 0, 64], 1); A('I, I', [40, 132, 8, 112], 0); A('I, I', [40, 134, 8, 120], 1);
  A('→ → + U', [20, 136, 0, 118]); A('← ← + U', [30, 132, 0, 118]); A('← ← + I', [10, 150, 60, 240]); A('← ← + J', [20, 150, 0, 118]); A('↓ + Punch + Kick', [10, 136, 0, 118]); Object.assign(R('→ → + K').hits[0], { a: [20, 210, 0, 75] });
  A('→ → + J', [40, 215, 0, 40]); A('→ → + I', [60, 270, 40, 175]); A('← ← + K', [60, 265, 40, 150]); A('(in air) → → + I', [30, 260, 20, 100]); A('(in air) ← ← + K', [20, 200, 30, 110]);
  A('(in air) U', [40, 150, 59, 75]); A('(in air) J', [30, 130, 56, 72]); A('(in air) I', [33, 140, 10, 72]); A('(in air) K', [28, 150, 54, 70]);
  for (const r of T) if (/Super|power-up/.test(r.nm) && !/power-up/.test(r.nm)) for (const h of r.hits) if (h.a && h.a[2] >= 40) h.a = [Math.min(h.a[0], 20), h.a[1] + 6, 0, Math.max(h.a[3], 120)];
  // ---- the supers: many more, smaller blows (each friend strikes properly, again and again); the total damage stays exactly as it was ----
  const EXP = (c, n, su, ac, su0) => { const r = R(c), last = r.hits[r.hits.length - 1], tm = r.hits[Math.min(1, r.hits.length - 2)] || r.hits[0], tot = r.hits.reduce((a, h) => a + (h.dm || 0), 0), rest = tot - last.dm, m = n - 1, b = Math.floor(rest / m);
    let ex = rest - b * m; const base = String(tm.l).replace(/ \d+$/, ''), hs = [];
    for (let i = 0; i < m; i++) { const h = JSON.parse(JSON.stringify(tm)); h.l = base + ' ' + (i + 1); h.su = i === 0 ? su0 : su; h.ac = ac; delete h.g; delete h.ht; h.dm = b + (i < ex ? 1 : 0); hs.push(h); }
    last.su = su + 2; r.hits = hs.concat([last]); };
  EXP('← ← + Punch + Kick', 16, 8, 4, 12); EXP('(in air) ← ← + Punch + Kick', 8, 9, 3, 9); EXP('→ → + Punch + Kick', 20, 8, 4, 12); EXP('(in air) → → + Punch + Kick', 18, 7, 3, 9);
  SPEC_DATA.tamer = T; }

/* ---- how each move is played: which pose winds up, which strikes ---- */
const UR_WIND = { urRCharge: 'urRChargeW', urRLean: 'urRLeanW', urRSlam: 'urRRear', urRK: 'urRKW', urRdK: 'urRKW', urCall: 'urCallW', urHowl: 'urHowlW', urRUp: 'urRUpW', urRSweep: 'urRSweepW', urSup: 'urSupW', urPower: 'urSupW', urAirI: 'urAirIW', urAirU: 'urAirIW', urAirJ: 'urAirIW', urAirK: 'urAirIW', urDive: 'urDive' };
const UR_L2 = ['urRCharge', 'urRK', 'urRdK', 'urRK', 'urRdK', 'urCall', 'urHowl', 'urCall', 'urHowl', 'urRSlam', 'urRLean', 'urRUp', 'urRSweep', 'urRSlam', 'urRLean', 'urSup'];
const UR_L3 = ['urRCharge', 'urRLean', 'urRSlam', 'urRK', 'urCall', 'urRUp', 'urRdK', 'urHowl', 'urRSweep', 'urRLean', 'urRK', 'urCall', 'urRSlam', 'urRUp', 'urRdK', 'urHowl', 'urRSweep', 'urRCharge', 'urRSlam', 'urPower'];
const UR_L2A = ['urAirI', 'urDive', 'urAirU', 'urDive', 'urAirK', 'urDive', 'urAirJ', 'urSup'];
const UR_L3A = ['urAirU', 'urDive', 'urAirJ', 'urAirK', 'urDive', 'urAirI', 'urAirU', 'urDive', 'urAirJ', 'urAirK', 'urDive', 'urAirI', 'urAirU', 'urDive', 'urAirJ', 'urAirK', 'urDive', 'urHowl'];
SPEC_CFG.tamer = {
  idle: 'urIdle', crouch: 'urCrouch', aura: '120,200,240', power: ['HERD BOND', '群れの絆'],
  normals: { U: { pose: 'urU', wind: 'urUW' }, J: { pose: 'urJ', wind: 'urJW' }, I: { pose: 'urRLean', wind: 'urRLeanW' }, K: { pose: 'urCmd', wind: 'urCmdW' },
    dU: { pose: 'urdU', wind: 'urdUW' }, dJ: { pose: 'urdJ', wind: 'urdJW' }, dI: { pose: 'urRUp', wind: 'urRUpW' }, dK: { pose: 'urCmdL', wind: 'urCmdW' } },
  air: { p0: { pose: 'urAirU', poseA: 'urAirU', wind: 'urAirIW' }, k0: { pose: 'urAirJ', poseA: 'urAirJ', wind: 'urAirIW' }, p1: { pose: 'urAirI', poseA: 'urAirI', wind: 'urAirIW' }, k1: { pose: 'urAirK', poseA: 'urAirK', wind: 'urAirIW' } },
  strings: { 'U, I': ['urS1'], 'J, K': ['urS2'], 'I, I': ['urS3'] },
  stringPose: { urS1: ['urRLeanW', 'urRLean'], urS2: ['urCmdW', 'urCmd'], urS3: ['urRLeanW', 'urRSlam'] },
  tech: {
    '← → + U': { id: 'urThrow', slot: 'bf:lp', mode: 'shot' },
    '→ → + U': { id: 'urCharge', slot: 'fP', mode: 'seq', go: 'dash', goPose: 'urRChargeW', dsp: 14, poses: ['urRCharge'], winds: ['urRChargeW'] },
    '→ → + I': { id: 'urEagle', slot: 'fPH', mode: 'seq', go: 'none', poses: ['urSky'], winds: ['urSkyW'] },
    '→ → + J': { id: 'urLow', slot: 'fK', mode: 'seq', go: 'none', poses: ['urBite'], winds: ['urBiteW'] },
    '→ → + K': { id: 'urSaber', slot: 'fKH', mode: 'seq', go: 'none', poses: ['urSic'], winds: ['urSicW'] },
    '← ← + U': { id: 'urParry', slot: 'bP', mode: 'parry', counter: 'urCounter', base: 'pushParry', parryPose: 'urRGuard', poses: ['urRLean'], winds: ['urRGuard'] },
    '← ← + I': { id: 'urTalon', slot: 'bPH', mode: 'seq', go: 'none', poses: ['urCall'], winds: ['urCallW'] },
    '← ← + J': { id: 'urBackThrust', slot: 'bK', mode: 'seq', go: 'none', poses: ['urRPull'], winds: ['urRPullW'] },   /* 1.7.19: Don: Trunk Seize (a throw) */
    '← ← + K': { id: 'urDrop', slot: 'bKH', mode: 'seq', go: 'leap', goPose: 'urBackW', poses: ['urHowl', 'urHowl'], winds: ['urHowlW', 'urHowl'] },
    '(in air) → → + I': { id: 'urHawk', mode: 'seq', go: 'air', air: 'drop', poses: ['urDive', 'urDive'], winds: ['urAirIW', 'urDive'] },
    '(in air) ← ← + K': { id: 'urSpin', mode: 'seq', go: 'air', air: 'flip', travel: 110, poses: ['urFlip'], winds: ['urAirIW'] },
  },
  supers: {
    'Punch + Kick': { id: 'urLv1', go: 'step', poses: ['urSup'], winds: ['urPower'] },
    '← ← + Punch + Kick': { id: 'urLv2', go: 'dash', goPose: 'urDashW', poses: UR_L2, winds: UR_L2.map(x => UR_WIND[x]) },
    '(in air) ← ← + Punch + Kick': { id: 'urLv2Air', go: 'air', air: 'dive', poses: UR_L2A, winds: UR_L2A.map(x => UR_WIND[x]) },
    '→ → + Punch + Kick': { id: 'urLv3', go: 'dash', goPose: 'urDashW', poses: UR_L3, winds: UR_L3.map(x => UR_WIND[x]),
      hitMoves: UR_L3.map((x, i) => !i ? {} : i === UR_L3.length - 1 ? { adv: -20 } : i % 8 === 4 ? { hop: 20 } : { adv: [10, -8, 12, -12, 14, 6, -10, 12, -14][i % 9] }) },
    '(in air) → → + Punch + Kick': { id: 'urLv3Air', go: 'air', air: 'float', poses: UR_L3A, winds: UR_L3A.map(x => UR_WIND[x]) },
    '↓ + Punch + Kick': { id: 'urTackle', tackle: true, go: 'dash', goPose: 'urRChargeW', noPage: true, poses: ['urRCharge'], winds: ['urRChargeW'] },
  },
};
Object.assign(LABEL_JA, { // names
  'Short Thrust': '短突き', 'Butt Jab': '石突き打ち', 'Long Thrust': '長突き', 'Butt Sweep': '石突き払い', 'Low Thrust': '下段突き', 'Shin Jab': 'すね突き', 'Rising Thrust': '突き上げ', 'Haft Sweep': '柄払い',
  'Air Thrust': '空中突き', 'Air Butt': '空中石突き', 'Plunging Thrust': '落とし突き', 'Air Sweep': '空中払い', 'Thrust and Lift': '突きと突き上げ', 'Lifting Thrust': '突き上げ', 'Butt and Sweep': '石突きと払い', 'Wide Sweep': '大払い', 'Double Thrust': '二連突き', 'Return Thrust': '返し突き',
  'Spear Throw': '投げ槍', 'Charging Thrust': '突進突き', 'Sora: Eagle Strike': 'ソラ：大鷲の襲撃', 'Eagle Strike': '大鷲の襲撃', 'Low Charge': '低い突進', 'Garu: Sabre Pounce': 'ガル：剣歯虎の飛びかかり', 'Sabre Pounce': '剣歯虎の飛びかかり',
  'Spear Counter': '槍の返し', 'Counter Stance': '受けの構え', 'Sora: Sky Talon': 'ソラ：天空の爪', 'Sky Talon': '天空の爪', 'Sky Talon 1': '天空の爪・一', 'Sky Talon 2': '天空の爪・二', 'Don: Tusk Sweep': 'ドン：牙の薙ぎ払い', 'Tusk Sweep': '牙の薙ぎ払い', 'Back Thrust': '後ろ突き', 'Sora: Eagle Drop': 'ソラ：大鷲の急落下', 'Eagle Drop': '大鷲の急落下', 'Eagle Drop 1': '大鷲の急落下・一', 'Eagle Drop 2': '大鷲の急落下・二',
  'Hawk Dive': '鷲の急降下', 'Hawk Dive (dive)': '鷲の急降下（降下）', 'Spin Thrust': '回転突き', 'Spin Thrust (wheel)': '回転突き（宙返り）',
  'Herd Bond (power-up)': '群れの絆', 'Bond Call': '絆の呼び声', 'Lv2 Super: Glacier Hunt': 'Lv2超必殺技：氷河の狩り', 'Glacier Hunt': '氷河の狩り', 'Lv2 Super: Glacier Hunt (air)': 'Lv2超必殺技：氷河の狩り（空中）', 'Glacier Hunt (air)': '氷河の狩り（空中）',
  'Lv3 Super: Wrath of the Earth': 'Lv3超必殺技：大地の怒り', 'Wrath of the Earth': '大地の怒り', 'Lv3 Super: Wrath of the Earth (air)': 'Lv3超必殺技：大地の怒り（空中）', 'Wrath of the Earth (air)': '大地の怒り（空中）', 'Shoulder Charge': '肩当たり',
});
Object.assign(LABEL_JA, {
  'Don: Tusk Thrust': 'ドン：牙の突き', 'Garu: Claw Swipe': 'ガル：爪の一撃', 'Don: Tusk Uppercut': 'ドン：牙の突き上げ', 'Garu: Low Bite': 'ガル：足元への噛みつき', 'Thrust and Gore': '突きと串刺し', 'Don: Gore': 'ドン：串刺し', 'Butt and Claw': '石突きと爪', 'Garu: Claw Rake': 'ガル：爪の引き裂き',
  'Don: Double Gore': 'ドン：二連串刺し', 'Don: Return Gore': 'ドン：戻り串刺し', 'Don: Mammoth Charge': 'ドン：マンモスの突進', 'Mammoth Charge': 'マンモスの突進', 'Garu: Low Dash Bite': 'ガル：低い突進噛み', 'Low Dash Bite': '低い突進噛み', 'Don: Wall Counter': 'ドン：壁の返し', 'Wall Counter': '壁の返し',
  'Don: Stomp': 'ドン：踏みつけ', 'Garu: Bounding Bite': 'ガル：跳ね噛み', 'Bounding Bite': '跳ね噛み', 'Sora: Orbit Dive': 'ソラ：旋回急降下', 'Orbit Dive': '旋回急降下', 'Don: Trunk Seize': 'ドン：鼻つかみ', 'Trunk Seize': '鼻つかみ', 'Don: Stampede Carry': 'ドン：怒涛の運び', 'Stampede Carry': '怒涛の運び', 'Garu: Wall Pounce': 'ガル：壁際の飛びかかり', 'Wall Pounce': '壁際の飛びかかり', 'Stomp': '踏みつけ', 'Don: Mammoth Tackle': 'ドン：マンモスの体当たり', 'Mammoth Tackle': 'マンモスの体当たり',
}); for (const n of ['Mammoth Charge', 'Low Dash Bite', 'Stomp', 'Mammoth Tackle', 'Don: Tusk Thrust']) for (let i = 1; i <= 4; i++) LABEL_JA[n + ' ' + i] = (LABEL_JA[n] || n) + '・' + i;
for (let i = 1; i <= 20; i++) { LABEL_JA['Hunt Strike ' + i] = '狩りの一撃・' + i; LABEL_JA['Falling Hunt ' + i] = '降る狩り・' + i; LABEL_JA['Stampede ' + i] = '暴走・' + i; LABEL_JA['Sky Stampede ' + i] = '空の暴走・' + i; }
LABEL_JA['Stampede'] = '暴走'; LABEL_JA['Bond Call'] = '絆の呼び声';

/* ---- sample combos: the engine's measured routes for a long-reach fighter (Kagura's), under his own move names; ones that do not complete are dropped by combo-set.js's check ---- */
NF_COMBOS.tamer = [
  { type: 'Juggles', n: 'X0', tier: 'Long · strong', bars: '0', steps: [{"r": "↓ + I"}, {"r": "(in air) K", "k": "juggle", "jump": true}, {"r": "(in air) ← ← + K", "k": "aircancel"}, {"r": "↓ + I", "k": "juggle", "land": true}, {"r": "(in air) U", "k": "juggle", "jump": true}, {"r": "(in air) ← ← + K", "k": "aircancel"}, {"r": "→ → + U", "k": "juggle", "land": true}] },
  { type: 'Juggles', n: 'X1', tier: 'Long · strong', bars: '0', steps: [{"r": "↓ + I"}, {"r": "(in air) I", "k": "juggle", "jump": true}, {"r": "(in air) ← ← + K", "k": "aircancel"}, {"r": "↓ + I", "k": "juggle", "land": true}, {"r": "(in air) J", "k": "juggle", "jump": true}, {"r": "(in air) ← ← + K", "k": "aircancel"}, {"r": "→ → + U", "k": "juggle", "land": true}] },
  { type: 'Juggles', n: 'X2', tier: 'Long · strong', bars: '0', steps: [{"r": "U, I", "h": 0}, {"r": "U, I", "h": 1, "k": "string"}, {"r": "(in air) K", "k": "juggle", "jump": true}, {"r": "(in air) ← ← + K", "k": "aircancel"}, {"r": "↓ + I", "k": "juggle", "land": true}, {"r": "(in air) U", "k": "juggle", "jump": true}, {"r": "(in air) ← ← + K", "k": "aircancel"}, {"r": "→ → + U", "k": "juggle", "land": true}] },
  { type: 'Juggles', n: 'X3', tier: 'Long · strong', bars: '0', steps: [{"r": "U, I", "h": 0}, {"r": "U, I", "h": 1, "k": "string"}, {"r": "(in air) I", "k": "juggle", "jump": true}, {"r": "(in air) ← ← + K", "k": "aircancel"}, {"r": "↓ + I", "k": "juggle", "land": true}, {"r": "(in air) J", "k": "juggle", "jump": true}, {"r": "(in air) ← ← + K", "k": "aircancel"}, {"r": "→ → + U", "k": "juggle", "land": true}] },
  { type: 'Juggles', n: 'X4', tier: 'Medium', bars: '0', steps: [{"r": "↓ + I"}, {"r": "(in air) U", "k": "juggle", "jump": true}, {"r": "(in air) ← ← + K", "k": "aircancel"}, {"r": "↓ + I", "k": "juggle", "land": true}, {"r": "(in air) I", "k": "juggle", "jump": true}, {"r": "(in air) ← ← + K", "k": "aircancel"}, {"r": "↓ + I", "k": "juggle", "land": true}] },
  { type: 'Juggles', n: 'X5', tier: 'Short', bars: '0', steps: [{"r": "K"}, {"r": "→ → + U", "k": "tcancel"}] },
  { type: 'Juggles', n: 'X6', tier: 'Short', bars: '0', steps: [{"r": "I"}, {"r": "→ → + U", "k": "tcancel"}] },
  { type: 'Juggles', n: 'X7', tier: 'Short', bars: '0', steps: [{"r": "I, I", "h": 0}, {"r": "I, I", "h": 1, "k": "string"}] }
];
{ const EN = { '↓ + U': 'Low Thrust', U: 'Short Thrust', J: 'Butt Jab', I: 'Don: Tusk Thrust', K: 'Garu: Claw Swipe', '↓ + I': 'Don: Uppercut', '↓ + K': 'Garu: Low Bite', '→ → + U': 'Don: Charge', '→ → + K': 'Garu: Pounce', '(in air) U': 'Sora: Air Thrust', '(in air) J': 'Sora: Air Butt', '(in air) I': 'Sora: Plunge', '(in air) K': 'Sora: Air Sweep', '(in air) ← ← + K': 'Sora: Spin', 'U, I': 'Thrust and Gore', 'J, K': 'Butt and Claw', 'I, I': 'Double Gore', '← → + U': 'Spear Throw', '← ← + Punch + Kick': 'Glacier Hunt', '→ → + Punch + Kick': 'Wrath of the Earth' },
    JA = { '↓ + U': '下段突き', U: '短突き', J: '石突き打ち', I: 'ドン：牙の突き', K: 'ガル：爪の一撃', '↓ + I': 'ドン：牙の突き上げ', '↓ + K': 'ガル：低い噛みつき', '→ → + U': 'ドン：突進', '→ → + K': 'ガル：飛びかかり', '(in air) U': 'ソラ：空中突き', '(in air) J': 'ソラ：空中石突き', '(in air) I': 'ソラ：落とし突き', '(in air) K': 'ソラ：空中払い', '(in air) ← ← + K': 'ソラ：旋回', 'U, I': '突きと牙', 'J, K': '石突きと爪', 'I, I': 'ドン：二連の牙', '← → + U': '投げ槍', '← ← + Punch + Kick': '氷河の狩り', '→ → + Punch + Kick': '大地の怒り' };
  const names = (d, M) => { const o = []; for (const st of d.steps) { const nm = M[st.r] || st.r; if (st.k === 'string' || nm === o[o.length - 1]) continue; o.push(nm); } return o.join(M === EN ? ', ' : '、'); };
  NF_COMBOS.tamer.forEach((d, i) => { d.n = 'Hunt Chain ' + (i + 1) + ': ' + names(d, EN); NF_COMBO_JA[d.n] = '狩りの連携' + (i + 1) + '：' + names(d, JA); }); }
/* 1.7.19 (owner): the concept page's ideal routes, played with the new pack techniques (no meter) */
{ const RT = [
    ['Pack Relay', '群れ連携', { steps: [{ r: 'K' }, { r: '→ → + J', k: 'tcancel' }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) → → + I', k: 'aircancel' }] }],
    ['Sky Hunt', '空狩り', { steps: [{ r: '← ← + I' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) → → + I', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) K', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }] }],
    ['Stampede Wall Crush', '怒涛の壁潰し', { wall: true, steps: [{ r: 'I' }, { r: '→ → + U', k: 'tcancel' }, { r: '→ → + K', k: 'link' }, { r: '← ← + I', k: 'juggle', land: true }] }],
    ['Crossfire (overhead)', '崩し（中段）', { steps: [{ r: '→ → + I' }, { r: '↓ + I', k: 'juggle' }, { r: '(in air) J', k: 'juggle', jump: true }, { r: '(in air) → → + I', k: 'aircancel' }, { r: '→ → + U', k: 'juggle', land: true }] }],
    ['Crossfire (low)', '崩し（下段）', { steps: [{ r: '→ → + J' }, { r: '(in air) U', k: 'juggle', jump: true }, { r: '(in air) ← ← + K', k: 'aircancel' }, { r: '↓ + I', k: 'juggle', land: true }, { r: '(in air) I', k: 'juggle', jump: true }, { r: '(in air) → → + I', k: 'aircancel' }] }],
  ];
  for (const [en, ja, d] of RT) { const n = 'Pack Route: ' + en; NF_COMBOS.tamer.push({ type: 'Juggles', n, tier: 'Long · strong', bars: '0', ...d }); NF_COMBO_JA[n] = '群れの型：' + ja; } }
