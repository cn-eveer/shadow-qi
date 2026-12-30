'use strict';
/* ================= Tanaka: the same treatment as Kuro, Tetsu, Mei, Lyra, Aldric and Jesse =================
   One designed set of frame data (TAN normals, TAS string hits, TAQ techniques below), a pose and footwork of his own for every blow (a business card
   jab behind a scurrying step, a shin kick, the briefcase swung, a rush shove, a pen stab from a crouch, a stapler smack, an uppercut for a promotion...),
   paper, dust and the sound of an office on every strike, and the inputs of the others: P + K the Overtime power-up (1 bar), ↓ + P + K the Rush Hour
   Charge (35% of the guard meter), ← ← + P + K Paperwork Avalanche (Lv2), → → + P + K Devil Possession: Rush Hour Express (Lv3), U + I the Grab.
   He is a spec fighter (isSpec) with a stub table, like Aldric: the game's rules for the three bars, combo scaling, chip, juggle limits and body push
   apply to him; his moves are built here. His fist, foot, briefcase or tie are drawn as before, and each blow's hit box is measured from the pose it
   is struck in (taGeom). Loaded after spec-grab.js.
   The old possession system (the angel, the devil and both at once, taking him over for 15 s, or for the round) is gone as a form: its two spirits are now
   what they always were, the two on his shoulders. The angel answers on ← ← + I (Angel's Ward, a parry) and the devil on ← ← + J (Devil's Trap, a low parry);
   Overtime is the contract with both (the angel mends and wards him, the devil makes every blow hurt 1.25x), and the Lv3 is the Devil Possession that
   calls the Rush Hour Express. The training dummy's form picker and the pre-round "all round" possession are switched off for him (see the end of this file). */

// ---------- his poses: each blow its own (P: torso, front arm up/low, back arm up/low, front leg, back leg) ----------
const TA_ST = [34, 4, -34, -12];
Object.assign(POSES, {
  taCardW: P(0, 22, 128, 10, 20, ...TA_ST), taCard: P(14, 84, 86, 10, 20, 42, 4, -40, -14), // U: the card drawn to his chest, then held out at their face
  taShinW: P(4, 24, 70, 10, 20, 56, -20, -30, -10), taShin: P(16, 24, 60, 10, 20, 74, 40, -48, -44), // J: the knee drawn up, then a kick at the shin
  taCaseW: P(-10, 150, 172, 10, 20, ...TA_ST), taCase: P(30, 104, 78, 10, 20, 54, 8, -46, -24), // I: the briefcase over his shoulder, then swung down through them
  taShoveW: P(8, 36, 112, 50, 118, ...TA_ST), taShove: P(34, 86, 88, 90, 92, 56, 6, -46, -28), // K: both hands drawn back, then driven into them
  taPenW: P(30, 36, 122, 10, 20, ...CL), taPen: P(38, 80, 84, 10, 20, ...CL), // ↓ + U: a pen stabbed out from a crouch
  taStapW: P(34, 28, 98, 10, 20, ...CL), taStap: P(46, 46, 40, 10, 20, 90, -10, 24, -86), // ↓ + J: the stapler smacked at the shin
  taOverW: P(32, 14, 36, 10, 20, ...CL), taOver: P(26, 112, 132, 10, 20, 52, 4, -30, -40), // ↓ + I: a fist from the floor for a promotion
  taTripW: P(40, 130, 150, 10, 20, ...CL), taTrip: P(54, 70, 50, 30, 50, 88, -12, 22, -88), // ↓ + K: the case swept along the floor at their feet
  taTieW: P(2, 60, 150, 10, 20, ...TA_ST), taTie: P(8, 124, 96, 10, 20, 38, 4, -36, -12), // U, U: a flick of the necktie
  taBumpW: P(12, 40, 100, 10, 20, ...TA_ST), taBump: P(26, 84, 64, 10, 20, 54, 6, -46, -24), // U, U, U: the briefcase pushed out
  taHipW: P(-4, 28, 44, 10, 20, ...TA_ST), taHip: P(40, -40, -10, -30, 0, 56, 6, -48, -30), // U, U, U, U: a clumsy hip check
  taPanicW: P(20, 30, 120, 44, 122, ...TA_ST), taPanic: P(40, 88, 90, 92, 94, 62, 10, -52, -34), // ... K: a panicked shove with both hands
  taPromoW: P(40, 24, 44, 10, 20, 70, 20, -30, -60), taPromo: P(24, 118, 140, 10, 20, 50, 2, -30, -40), // U, I: the promotion uppercut
  taDeadW: P(38, 44, 104, 74, 112, 76, 10, -44, -70), taDead: P(46, 88, 92, 80, 88, 74, 12, -60, -42), // U, K: the deadline dash
  taHeelW: P(2, 20, 60, 10, 20, 62, -40, -30, -10), taHeel: P(20, 24, 60, 10, 20, 64, 22, -40, -30), // J, J: a heel stamped on the toes
  taSweepW: P(40, 140, 160, 10, 20, ...CL), taSweep: P(56, 64, 40, 20, 40, 90, -8, 24, -84), // J, K: the briefcase swept along the floor
  taAirCard: P(12, 84, 84, 40, 60, 100, 15, 60, -35), taAirKnee: P(16, 30, 100, 40, 90, 120, 90, 30, -30), // air U (a card flicked down) / air J (a knee)
  taAirCase: P(22, 104, 78, 40, 70, 96, 12, 50, -40), taAirHeel: P(14, 40, 100, 40, 90, 118, 40, 40, -30), taAirW: P(-6, 140, 160, 50, 84, 56, -6, 24, -36), // air I (the case dropped) / air K (a heel)
  taAirMeteor: P(40, 60, 30, 40, 50, 100, 10, 60, -30), taAirDive: P(-10, 40, 100, 40, 90, 118, 60, 36, -34), // air → → + I (the case driven down) / air ← ← + K (a diving kick)
  // techniques
  taCutW: P(32, -20, 40, 10, 20, 60, 10, -50, -60), taCut: P(36, 92, 90, 10, 20, 70, 16, -60, -52), // → → + U: a crouched run, a sheet of paper held out like a blade
  taSmashW: P(-8, 172, 176, 10, 20, 56, 6, -26, -40), taSmash: P(32, 104, 70, 40, 70, 62, 10, -50, -30), // → → + I: the leap's gather / the case brought down
  taSlideW: P(54, 30, 30, 20, 40, ...CL), taSlide: P(-52, -30, -10, -40, -20, 75, 92, 70, -100), // → → + J: a crouched run / sliding in feet first
  taRunW: P(30, -50, -40, -60, -50, 80, 10, -40, -70), taFlyKick: P(-12, 40, 130, -20, 60, 90, 90, 36, -36), // → → + K: the sprint / the flying kick
  taDoge: P(-14, 176, 178, 40, 60, 20, 2, -20, -30), // ← ← + K: springing up out of the bow
  taBowP: P(64, 18, 10, 14, 6, 10, 4, -10, -6), taApo: P(-10, 172, 176, 30, 50, 40, 2, -30, -40), // ← ← + U: the deep bow / the rising answer
  taWard: P(-2, 110, 160, 110, 160, 20, -4, -20, -14), taHalo: P(18, 112, 100, 100, 100, 40, 4, -40, -14), // ← ← + I: hands up, the angel's ward / the halo palm
  taTrapP: P(48, 24, 44, 30, 60, ...CL), taTail: P(58, 60, 40, 50, 30, 92, -10, 28, -88), // ← ← + J: crouched, the devil's trap / the tail sweep
  taCardThrowW: P(6, 24, 130, 10, 20, ...TA_ST), taCardThrow: P(16, 98, 102, 10, 20, 44, 4, -42, -14), // ← → + U: the business card flung
  taLobW: P(-6, 140, 170, 10, 20, ...TA_ST), taLob: P(24, 112, 70, 10, 20, 54, 8, -46, -24), // ← → + I: the stapler lobbed overhand
  taRamSet: P(48, -10, 10, 30, 60, 82, -18, -40, -90), taRam: P(52, 26, 50, 100, 104, 70, 0, -62, -42), // the tackle: sunk low, then shoulder first
  taGrabReach: P(42, 96, 104, 84, 98, 62, 10, -34, -22), taGrabHold: P(28, 120, 150, 110, 145, 40, 6, -20, -10), taGrabThrow: P(-14, 165, 175, 155, 170, 14, 4, -12, 0), // the grab: both hands out, the briefcase dropped
  taPowerSet: P(18, 70, 172, 10, 20, ...TA_ST), taPower: P(-8, 176, 178, 172, 176, 22, 3, -22, -8), // the power-up: a can of coffee at his lips, then both fists to the sky
  taPaperA: P(-8, 150, 172, 150, 172, ...TA_ST), taPaperB: P(22, 100, 100, 96, 96, 52, 6, -44, -22), taPaperC: P(30, 80, 70, 90, 70, 56, 6, -46, -26), taDesk: P(46, 140, 70, 140, 70, 62, 8, -54, -30), // Lv2: the stack heaved up, the flurry, the desk slam
  taTrainW: P(-28, 150, 172, 150, 172, 22, -26, -22, -40), taTrain: P(-6, 120, 176, 120, 176, 30, 2, -30, -10), // Lv3: arched as the devil takes him, then both arms up to call the train
});

// ---------- his numbers, made final (like the others) ----------
Object.assign(CHARS.salary, { dmgMul: 1, pDmg: 1, kDmg: 1, jugDmg: 1, jugHitMul: 1, reachMul: 1, slowTech: 0, normalPre: 0, stringDelay: 0, pushMul: 1, frameMod: null, recPlus: 0, techSpeed: {}, techDelay: {}, meterMax: 300, noJugSp: true, antiAir: 0, reachAdd: 0, sturdy: false });
Object.assign(CHARS.salary, { chipFn: specChip, dmgFn: specDmg });
CHARS.salary.normalLook = {}; CHARS.salary.spLow = null; CHARS.salary.spUp = null; CHARS.salary.spFwd = null; CHARS.salary.spAuto = null; // (the old pens, mug and possessed looks are gone)
SPEC.salary = { key: 'salary', cfg: {}, KN: {}, KA: {}, HT: {}, sup: { 2: 'taPaper', 3: 'taExpress' }, airTech: { ffhp: 'taMeteor', bbhk: 'taDive' }, ids: new Set(), trie: {}, tackle: 'taTackle' };
CHARS.salary.sup = 'taTackle'; // (as the others: the one-bar slot holds the tackle)
CHARS.salary.sp = { fP: 'taPaperCut', fPH: 'taSmash', fK: 'taSlide', fKH: 'taRushKick', bP: 'taBowParry', bPH: 'taAngelCall', bK: 'taDevilTrap', bKH: 'taDevilCall' };
CHARS.salary.spBF = { lp: 'taCard', hp: 'taStapler', hk: 'taDogeza' };
SPEC_CFG.salary = { idle: 'sIdle', crouch: 'crouch', aura: '255,215,150', power: ['OVERTIME', '残業'] };
SPEC_POWER.salary = { t: 600 }; SPEC_POWER_POSE.salary = 'taPower';

// ---------- the frame data: 発生 su (the first frame it can hit), 持続 ac, 硬直 rc, 硬直差 on guard g / on hit ht, damage dm, height h ----------
// lim: what hits — 'fist', 'foot', 'case' (the briefcase in his front hand), 'both' (both palms); the box in the table is measured from the strike pose (or typed: box)
const TAN = { // normals (foot: his footwork; fx: what the blow leaves behind)
  U: { l: 'Business Card Jab', h: 'high', su: 15, ac: 3, rc: 11, g: -3, ht: 4, dm: 29, pose: 'taCard', wind: 'taCardW', lim: 'fist', foot: ['scurry', 20], fx: 'paper', cx: 'tech' },
  J: { l: 'Shin Kick', h: 'low', su: 16, ac: 3, rc: 14, g: -6, ht: 2, dm: 41, pose: 'taShin', wind: 'taShinW', lim: 'foot', foot: ['step', 14], fx: 'kick', cx: 'tech' },
  I: { l: 'Briefcase Swing', h: 'mid', su: 20, ac: 5, rc: 17, g: -10, ht: null, dm: 58, pose: 'taCase', wind: 'taCaseW', lim: 'case', foot: ['plant'], fx: 'case', cx: 'tech', set: { kd: true } },
  K: { l: 'Rush Shove', h: 'mid', su: 21, ac: 4, rc: 16, g: -12, ht: 1, dm: 66, pose: 'taShove', wind: 'taShoveW', lim: 'both', foot: ['lunge', 26], fx: 'bump', cx: 'tech' },
  dU: { l: 'Pen Stab', h: 'mid', su: 14, ac: 3, rc: 10, g: -2, ht: 4, dm: 24, pose: 'taPen', wind: 'taPenW', lim: 'fist', foot: ['step', 12], fx: 'spark', cx: 'tech' },
  dJ: { l: 'Stapler Smack', h: 'low', su: 15, ac: 3, rc: 12, g: -5, ht: 3, dm: 37, pose: 'taStap', wind: 'taStapW', lim: 'fist', foot: ['step', 12], fx: 'paper', cx: 'tech' },
  dI: { l: 'Overtime Uppercut', h: 'mid', su: 19, ac: 4, rc: 19, g: -16, ht: 'launch', dm: 80, pose: 'taOver', wind: 'taOverW', lim: 'fist', foot: ['step', 16], fx: 'rise', cx: 'tech' },
  dK: { l: 'Briefcase Trip', h: 'low', su: 20, ac: 4, rc: 18, g: -13, ht: null, dm: 71, pose: 'taTrip', wind: 'taTripW', lim: 'case', foot: ['step', 16], fx: 'dust', cx: 'tech', set: { kd: true } },
};
const TAS = { // string hits (the first hit is the normal itself)
  s2: { l: 'Necktie Flick', h: 'mid', su: 15, ac: 3, rc: 10, g: -4, dm: 13, pose: 'taTie', wind: 'taTieW', box: [25, 125, 85, 150], foot: ['step', 10], fx: 'tie' },
  s3: { l: 'Briefcase Bump', h: 'mid', su: 16, ac: 4, rc: 11, g: -4, dm: 14, pose: 'taBump', wind: 'taBumpW', lim: 'case', foot: ['scurry', 10], fx: 'case' },
  s4: { l: 'Hip Check', h: 'mid', su: 16, ac: 4, rc: 12, g: -6, dm: 15, pose: 'taHip', wind: 'taHipW', box: [0, 85, 30, 115], foot: ['plant'], fx: 'bump' },
  sF: { l: 'Panic Shove', h: 'mid', su: 20, ac: 5, rc: 22, g: -18, dm: 80, pose: 'taPanic', wind: 'taPanicW', lim: 'both', foot: ['lunge', 30], fx: 'bump', cx: 'super', set: { kd: true, kdVx: 12 } },
  sL: { l: 'Promotion Uppercut', h: 'mid', su: 19, ac: 4, rc: 22, g: -14, ht: 'launch', dm: 75, pose: 'taPromo', wind: 'taPromoW', lim: 'fist', foot: ['step', 16], fx: 'rise', cx: 'super' },
  sE: { l: 'Deadline Dash', h: 'mid', su: 22, ac: 5, rc: 22, g: -18, dm: 80, pose: 'taDead', wind: 'taDeadW', lim: 'both', foot: ['lunge', 34], fx: 'paper', cx: 'super', set: { kd: true, kdVx: 10 } },
  sl2: { l: 'Heel Stomp', h: 'low', su: 14, ac: 4, rc: 11, g: -6, dm: 14, pose: 'taHeel', wind: 'taHeelW', lim: 'foot', foot: ['step', 10], fx: 'dust' },
  slE: { l: 'Briefcase Sweep', h: 'low', su: 20, ac: 4, rc: 22, g: -16, dm: 80, pose: 'taSweep', wind: 'taSweepW', lim: 'case', foot: ['lunge', 24], fx: 'dust', cx: 'super', set: { kd: true } },
};
// jump attacks: a blow each from a sensible distance (0.5 x the ground damage)
const TAA = {
  p0: { l: 'Air Card Flick', pose: 'taAirCard', wind: 'taAirW', dm: 14, set: { hitbox: [10, 100, 30, 120] } },
  k0: { l: 'Air Knee', pose: 'taAirKnee', wind: 'taAirW', dm: 16, set: { hitbox: [10, 90, 10, 90] } },
  p1: { l: 'Air Briefcase Drop', pose: 'taAirCase', wind: 'taAirW', dm: 23, set: { hitbox: [10, 140, 0, 130] } },
  k1: { l: 'Air Heel Kick', pose: 'taAirHeel', wind: 'taAirW', dm: 20, set: { hitbox: [10, 120, -30, 90] } },
};
const TAA_F = { // the possessed forms' own jump attacks
  angel: { p0: { l: 'Air Feather', pose: 'blast', wind: 'taAirW', dm: 15, set: { hitbox: [10, 110, 30, 120] } }, k0: { l: 'Air Halo Kick', pose: 'highKick', wind: 'taAirW', dm: 18, set: { hitbox: [10, 100, 10, 100] } },
    p1: { l: 'Wing Smash', pose: 'palm', wind: 'taAirW', dm: 26, set: { hitbox: [10, 140, 0, 130] } }, k1: { l: 'Holy Heel', pose: 'highKick', wind: 'taAirW', dm: 22, set: { hitbox: [0, 120, 0, 100] } } },
  devil: { p0: { l: 'Air Hellclaw', pose: 'kAirClaw', wind: 'taAirW', dm: 16, set: { hitbox: [10, 110, 20, 120] } }, k0: { l: 'Tail Flick', pose: 'taAirKnee', wind: 'taAirW', dm: 17, set: { hitbox: [10, 100, 10, 100] } },
    p1: { l: 'Claw Plunge', pose: 'kAirClaw', wind: 'taAirW', dm: 27, set: { hitbox: [10, 140, 0, 130] } }, k1: { l: 'Demon Heel', pose: 'taAirHeel', wind: 'taAirW', dm: 22, set: { hitbox: [0, 120, 0, 100] } } } };
CHARS.salary.frames = {};
for (const [k, e] of Object.entries(TAN)) CHARS.salary.frames[k] = { su: e.su, act: e.ac, rec: e.rc + 1, blk: e.g };
for (const [k, e] of Object.entries(TAS)) CHARS.salary.frames['$' + k] = { su: e.su, act: e.ac, rec: e.rc + 1, blk: e.g };
for (const t of [TAN, TAS]) for (const e of Object.values(t)) SPEC.salary.HT[e.l] = e.h;

// ---------- hit boxes: his fist, foot, case or palms as drawn, measured at the strike pose (for the table and the CPU); the box of a blow is fixed ----------
const TA_GEO = {};
function taGeom(pn, lim) { // [x0, x1, y0, y1] in px from where he stands, at his scale
  const k = pn + '|' + lim; if (TA_GEO[k]) return TA_GEO[k];
  const P_ = POSES[pn], J = solve(P_), hu = hipFor(P_), s = CHARS.salary.scale, pts = [], ext = (h, e, n) => { const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1; return [h[0] + dx / L * n, h[1] + dy / L * n]; };
  if (lim === 'foot') pts.push(J.k1, ext(J.f1, J.k1, 12)); else if (lim === 'case') pts.push(J.h1, ext(J.h1, J.e1, 26)); else if (lim === 'both') pts.push(J.e1, ext(J.h1, J.e1, 8), J.e2, ext(J.h2, J.e2, 8)); else pts.push(J.e1, ext(J.h1, J.e1, 10));
  const r = 13, xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  return TA_GEO[k] = [Math.max(0, Math.round((Math.min(...xs) - r) * s)), Math.round((Math.max(...xs) + r) * s), Math.max(0, Math.round((Math.min(...ys) - r + hu) * s)), Math.round((Math.max(...ys) + r + hu) * s)];
}
{ const base = tanakaParts; tanakaParts = function (f, mv) { return isSpec(f) ? null : base.apply(this, arguments); }; } // (a spec Tanaka's blows keep the table's box, measured from the pose: no separate limb sweep)

// ---------- footwork and what every strike leaves behind ----------
const taPaper = (x, y, n) => { for (let i = 0; i < n; i++) parts.push({ type: 'paper', x: x + rnd(-14, 14), y: y + rnd(-12, 12), vx: rnd(-4, 4), vy: rnd(-5, 0), rot: rnd(0, 6), vr: rnd(-0.3, 0.3), life: 34, max: 34, col: '245,245,240' }); };
function taStrikeFx(f, mv, kind) { // where the blow is: the middle of its box
  const hb = mv.hitbox; if (!hb) return; const d = f.facing, x = f.x + d * Math.min(hb[1], 170) * 0.85, y = GROUND - f.y - (hb[2] + hb[3]) / 2;
  const sp = n => { for (let i = 0; i < n; i++) parts.push({ type: 'spark', x: x + rnd(-12, 12), y: y + rnd(-12, 12), vx: d * rnd(1, 4), vy: rnd(-2, 2), life: 12, max: 12, col: '250,250,255' }); };
  if (kind === 'paper') { taPaper(x, y, 4); sp(2); sfx('palm'); }
  else if (kind === 'kick') { parts.push({ type: 'ring', x, y, r: 5, vr: 4, life: 10, max: 10, col: '230,230,240' }); sp(3); sfx('swing'); }
  else if (kind === 'case') { parts.push({ type: 'ring', x, y, r: 7, vr: 5, life: 12, max: 12, col: '235,225,200' }); taPaper(x, y, 5); game.shake = Math.max(game.shake, 2); sfx('hitH'); }
  else if (kind === 'bump') { for (let i = 0; i < 3; i++) parts.push({ type: 'smoke', x: x - d * 10, y: y + rnd(-8, 8), vx: -d * rnd(0.4, 1), vy: -0.4, r: rnd(4, 7), vr: 0.3, life: 14, max: 14, col: '220,215,205' }); sp(2); sfx('palm'); game.shake = Math.max(game.shake, 2); }
  else if (kind === 'spark') { sp(5); sfx('swing'); }
  else if (kind === 'tie') { parts.push({ type: 'slashx', x, y, r: 30, life: 8, max: 8, col: '215,70,60', rot: -Math.PI / 5 }); sfx('swing'); }
  else if (kind === 'rise') { parts.push({ type: 'lbeam', x: f.x + d * 50, w: 22, life: 10, max: 10 }); taPaper(x, y, 3); sfx('rise'); }
  else if (kind === 'dust') { dustAt(f.x + d * 60, true); sfx('land'); sp(2); }
}
function taFoot(kind, a, b) { // the lead-up: from the start of the move through its startup (the strike frame is startup + 1)
  const fwd = kuroStep(a || 0);
  return (f, o, mf) => { const mv = f.move, S = mv.startup, half = Math.max(1, Math.floor(S / 2)), gap = Math.abs(o.x - f.x), room = Math.max(0, gap - 44);
    if (kind === 'step') return fwd(f, o, mf);
    if (kind === 'scurry') { fwd(f, o, mf); if (mf > half && mf <= S && mf % 3 === 0) parts.push({ type: 'paper', x: f.x - f.facing * rnd(0, 16), y: GROUND - rnd(40, 100), vx: -f.facing * rnd(0.5, 2), vy: -rnd(0, 2), rot: rnd(0, 6), vr: rnd(-0.3, 0.3), life: 22, max: 22, col: '245,245,240' }); return; }
    f.vx = 0;
    if (kind === 'plant') { if (mf === S) { f.x = clamp(f.x + f.facing * Math.min(8, room) * 0.5, WALL_L, WALL_R); } return; }
    if (kind === 'lunge') { const from = Math.floor(S * 0.6); if (mf > from && mf <= S && f.y <= 0) f.x = clamp(f.x + f.facing * Math.min(a / Math.max(1, S - from), room), WALL_L, WALL_R); if (mf > from && mf <= S && mf % 2 === 0) parts.push({ type: 'smoke', x: f.x - f.facing * rnd(8, 26), y: GROUND - rnd(2, 10), vx: -f.facing * rnd(0.5, 1.5), vy: -rnd(0.1, 0.4), r: rnd(4, 7), vr: 0.3, life: 14, max: 14, col: '210,205,195' }); return; } };
}

// ---------- applying the table to his moves ----------
function taPoseFn(f, mf) { // from where he was into the wind-up pose, then (by the end of the startup) the strike pose, held through the active frames
  const mv = f.move, S = mv.startup, end = S + mv.active; if (mf > end) return null;
  const P_ = POSES[mv.pose] || POSES.jab, W_ = POSES[mv.wind] || P_, prev = f.prevPose || W_; if (mf >= S) return P_;
  const e = clamp(mf / Math.max(1, S), 0, 1);
  return e < 0.55 ? lerpPose(prev, W_, ease(e / 0.55)) : lerpPose(W_, P_, ease((e - 0.55) / 0.45)); // (gather for the first half of the startup, then the strike)
}
const TA_LIGHT = new Set(['U', 'J', 'dU', 'dJ', 's2', 's3', 's4', 'sl2']);
function taDress(mv, e, key) {
  if (!mv || !e) return mv;
  const P0 = KUP[TA_LIGHT.has(key) ? 'light' : 'heavy'];
  mv.label = e.l; mv.dmg = e.dm; mv.pose = e.pose; mv.wind = e.wind || e.pose; mv.prePose = mv.wind; mv.poseFn = taPoseFn; mv.hitFrom = null; mv.pre = 0;
  mv.lunge = null; mv.drawFX = null; mv.burst = null; mv.trail = null; mv.claw = null; mv.tail = null; mv.kd = false; mv.launch = false; mv.midHit = false; mv.stun = mv.stun || 14; mv.proj = null;
  if (e.set) Object.assign(mv, e.set);
  mv.push = P0.push; mv.bpush = P0.bpush; mv.guardPush = P0.bpush;
  mv.advBlock = mv.blockAdv = e.g; delete mv.hitAdv; mv.specHit = null;
  if (typeof e.ht === 'number') { mv.specHit = mv.advHit = mv.hitAdv = e.ht; } else if (e.ht === 'launch') { mv.launch = true; mv.kd = false; mv.launchVy = 13; }
  mv.kSpec = false; mv.kCx = e.cx || null; mv.antiDone = true; mv.fmDone = true; mv.selfMove = true; mv.stepIn = 0; mv.taFixed = true;
  mv.low = e.h === 'low'; mv.high = e.h === 'high'; mv.height = e.h;
  mv.startup = Math.max(2, e.su - 2); mv.active = e.ac; mv.recovery = e.rc + 1; mv.hitbox = e.box ? e.box.slice() : taGeom(e.pose, e.lim);
  const foot = e.foot ? taFoot(e.foot[0], e.foot[1], e.foot[2]) : null, fx = e.fx;
  mv.onFrame = (f, o, mf) => { if (foot) foot(f, o, mf); else f.vx = 0; if (mf === mv.startup + 1 && fx) taStrikeFx(f, mv, fx); };
  return mv;
}
{ const base = normalMove; normalMove = function (ch, kind, str, stance) { const mv = base.apply(this, arguments); if (!mv || (ch !== CHARS.salary && ch.__base !== CHARS.salary)) return mv; // (a possessed Tanaka keeps his designed normals)
  if (stance === 'j') return taAir(mv, kind + str, ch.possess);
  const key = (stance === 'c' ? 'd' : '') + NORMAL_KEY[kind + str], e = (ch.possess && TAN_F[ch.possess] && TAN_F[ch.possess][key]) || TAN[key]; return e ? taDress(mv, e, key) : mv; }; }
{ const base = chainMove; chainMove = function (id, f) { const mv = base.apply(this, arguments); if (!mv || f.key !== 'salary' || !isSpec(f)) return mv;
  const e = (f.ch.possess && TAS_F[f.ch.possess] && TAS_F[f.ch.possess][id]) || TAS[id]; if (e) { taDress(mv, e, id); mv.framesDone = false; } return mv; }; }
function taAir(mv, key, form) { const e = (form && TAA_F[form] && TAA_F[form][key]) || TAA[key]; if (!e) return mv; mv.label = e.l; mv.dmg = e.dm; mv.pose = e.pose; mv.wind = e.wind; mv.prePose = e.wind; Object.assign(mv, e.set); mv.poseFn = taPoseFn; mv.hitFrom = null; mv.antiDone = true; mv.taFixed = true; mv.lunge = null; mv.burst = null; mv.trail = null; mv.proj = null; mv.onFrame = null; return mv; }

// ---------- his techniques: each one hit (a sequence built like Aldric's), with a pose, a footwork and an effect of its own ----------
const TAQ = { // (the shots and the parries are listed too, for the move list and the CPU)
  taPaperCut: { l: 'Paper Cut Dash', h: 'high', su: 14, ac: 10, rc: 11, g: -1, ht: 'hit:kd', a: [10, 100, 60, 150], dm: 67, tr: 280, go: 'dash', goPose: 'taCutW', wind: 'taCutW', pose: 'taCut' },
  taSmash: { l: 'Briefcase Smash', h: 'mid', su: 18, ac: 10, rc: 15, g: -5, ht: 'hit:launch', a: [20, 115, 0, 200], dm: 85, tr: 220, go: 'leap', goPose: 'taSmashW', wind: 'taSmashW', pose: 'taSmash' },
  taSlide: { l: 'Wet Floor Slide', h: 'low', su: 14, ac: 10, rc: 15, g: -6, ht: 'hit:bounce', a: [0, 130, 0, 50], dm: 81, tr: 300, go: 'dash', goPose: 'taSlideW', wind: 'taSlideW', pose: 'taSlide' },
  taRushKick: { l: 'Rush Hour Kick', h: 'mid', su: 16, ac: 10, rc: 15, g: -7, ht: 'hit:kd', a: [20, 85, 20, 130], dm: 85, tr: 300, go: 'leap', goPose: 'taRunW', wind: 'taRunW', pose: 'taFlyKick' },
  taDogeza: { l: 'Dogeza Uppercut', h: 'mid', su: 14, ac: 10, rc: 15, g: -6, ht: 'hit:launch', a: [10, 115, 40, 200], dm: 85, tr: 220, go: 'dash', goPose: 'sDogeza', wind: 'sDogeza', pose: 'taDoge' },
};
const TAP = { // the parries (← ← + U / I / J): the parry's stance, and the answer to a blow caught from the front
  taBowParry: { l: 'Bow Parry', stance: 'taBowP', ans: 'taApology', al: 'Rising Apology', ah: 'mid', dm: 46, ht: 'hit:launch', a: [10, 130, 30, 210], pose: 'taApo', wind: 'taBowP', eff: 'launch' },
  taAngelWard: { l: "Angel's Ward", stance: 'taWard', ans: 'taHaloSmite', al: 'Halo Smite', ah: 'mid', dm: 60, ht: 'hit:kd', a: [10, 150, 60, 170], pose: 'taHalo', wind: 'taWard', eff: 'kd' },
  // (1.7.16, owner: ← ← + J like Kagura's Chasing Ember: a dashing counter, +12 on hit, not against lows; the angel's own version replaces Heaven's Gaze. See js/tanaka-chase.js)
  taDevilTrap: { l: 'Rebuttal Rush', stance: 'taCutW', ans: 'taRebuttal', al: 'Rebuttal Strike', ah: 'mid', dm: 52, ht: null, a: [30, 110, 70, 125], pose: 'taCut', wind: 'taCutW', eff: 'hit' },
  taAngelRush: { l: 'Halo Rush', stance: 'taWard', ans: 'taHaloRush', al: 'Halo Rush Strike', ah: 'mid', dm: 52, ht: null, a: [30, 110, 70, 125], pose: 'taHalo', wind: 'taWard', eff: 'hit' },
};
const TA_SHOT = { taCard: { l: 'Business Card', h: 'mid', su: 12, rc: 16, g: 6, ht: 10, dm: 32 }, taStapler: { l: 'Stapler Toss', h: 'mid', su: 16, rc: 20, g: 8, ht: 12, dm: 46 } };
{ const hit = (l, h, su, ac, rc, g, ht, a, dm, o) => ({ l, h, su, ac, rc, g, ht, a, dm, ...(o || {}) });
  for (const [id, e] of Object.entries(TAQ)) { const d = specSeqDef({ nm: e.l, hits: [hit(e.l, e.h, e.su, e.ac, e.rc, e.g, e.ht, e.a, e.dm, { tr: e.tr, cx: e.ht === 'hit:kd' ? null : 'super' })] }, { go: e.go, goPose: e.goPose, winds: [e.wind], poses: [e.pose] }, { owner: 'salary' });
    KSEQ[id] = d; SPEC.salary.ids.add(id); SPEC.salary.HT[e.l] = e.h; }
  // the parries' answers: unblockable one-hit moves (a blow caught from the front stops, he strikes)
  for (const e of Object.values(TAP)) { const d = specSeqDef({ nm: e.al, hits: [hit(e.al, e.ah, 4, 5, 18, null, e.ht, e.a, e.dm, {})] }, { go: 'none', winds: [e.wind], poses: [e.pose] }, { owner: 'salary', unblockable: true, eff: e.eff, label: e.al });
    KSEQ[e.ans] = d; SPEC.salary.ids.add(e.ans); SPEC.salary.HT[e.al] = e.ah; SPEC.salary.HT[e.l] = 'mid'; }
  // the air techniques: → → + I in the air the Briefcase Meteor (the case driven down on them: knockdown), ← ← + K the Express Dive (a diving kick: bounces them): 70 damage each
  const ah = (l, ht, a, su) => ({ l, h: 'mid', su, ac: 4, rc: 24, g: null, ht, a, dm: 70 });
  KSEQ.taMeteor = specSeqDef({ nm: 'Briefcase Meteor', hits: [ah('Briefcase Meteor', 'hit:kd', [10, 155, 0, 200], 12)] }, { go: 'air', air: 'swoop', floor: true, winds: ['taAirW'], poses: ['taAirMeteor'] }, { owner: 'salary' });
  KSEQ.taDive = specSeqDef({ nm: 'Express Dive', hits: [ah('Express Dive', 'hit:bounce', [-10, 110, 0, 200], 12)] }, { go: 'air', air: 'dive', floor: true, winds: ['taAirW'], poses: ['taAirDive'] }, { owner: 'salary' });
  SPEC.salary.ids.add('taMeteor'); SPEC.salary.ids.add('taDive'); SPEC.salary.HT['Briefcase Meteor'] = 'mid'; SPEC.salary.HT['Express Dive'] = 'mid';
  // the desperation tackle: the Rush Hour Charge (35% of the guard meter, armored from the first frame through the hit)
  const tk = specSeqDef({ nm: 'Rush Hour Charge', hits: [hit('Shoulder Charge', 'mid', 15, 5, 34, -22, 'hit:launch', [10, 100, 30, 170], 60, { tr: 330, cx: 'super' })] }, { go: 'dash', goPose: 'taRamSet', winds: ['taRamSet'], poses: ['taRam'], tackle: true }, { owner: 'salary', tackle: true });
  tk.armor = [1, tk.hits[0].su - 1 + tk.hits[0].act]; KSEQ.taTackle = tk; SPEC.salary.ids.add('taTackle'); SPEC.salary.HT['Shoulder Charge'] = 'mid';
  // Lv2 (2 bars): Paperwork Avalanche — he heaves a stack of paper up, five flurries cut through them, then the desk comes down: 245 in all (the last counts double)
  const cuts = [['Paper Flurry', [20, 170, 30, 190]], ['Paper Flurry', [20, 175, 20, 180]], ['Paper Flurry', [20, 175, 30, 190]], ['Paper Flurry', [20, 170, 20, 180]], ['Paper Flurry', [20, 180, 30, 190]]];
  const hs = cuts.map(([l, a], i) => hit(l, 'mid', i ? 6 : 22, 3, 0, null, null, a, 35, i ? { adv: 12 } : { tr: 160 })); hs.push(hit('Desk Slam', 'mid', 9, 4, 30, null, 'hit:kd', [10, 190, 0, 220], 70, { adv: 10 }));
  const l2 = specSeqDef({ nm: 'Lv2 Super: Paperwork Avalanche', hits: hs }, { go: 'dash', goPose: 'taPaperA', winds: ['taPaperA', 'taPaperB', 'taPaperC', 'taPaperB', 'taPaperC', 'taPaperA'], poses: ['taPaperB', 'taPaperC', 'taPaperB', 'taPaperC', 'taPaperB', 'taDesk'] }, { owner: 'salary', sup: 2, name: 'PAPERWORK AVALANCHE', gap: -1 });
  KSEQ.taPaper = l2; SPEC.salary.ids.add('taPaper'); SPEC.salary.HT['Paper Flurry'] = 'mid'; SPEC.salary.HT['Desk Slam'] = 'mid';
  // Lv3 (3 bars): Devil Possession — the devil takes him (the horns, the tail, the red eyes), the platform shakes and the Rush Hour Express thunders through: eight carriages, then the last: 395 in all (the last counts double)
  const ps = []; for (let i = 0; i < 8; i++) ps.push(hit('Express Carriage', 'mid', i ? 6 : 34, 3, 0, null, null, [-90, 520, 0, 240], i < 4 ? 40 : 39, {})); ps.push(hit('Express Impact', 'mid', 8, 4, 32, null, 'hit:kd', [-110, 360, 0, 260], 79, {}));
  const l3 = specSeqDef({ nm: 'Lv3 Super: Rush Hour Express', hits: ps }, { go: 'none', winds: ['taTrainW'], poses: ['taTrain'] }, { owner: 'salary', sup: 3, name: 'DEVIL POSSESSION: RUSH HOUR EXPRESS', gap: -1 });
  KSEQ.taExpress = l3; SPEC.salary.ids.add('taExpress'); SPEC.salary.HT['Express Carriage'] = 'mid'; SPEC.salary.HT['Express Impact'] = 'mid';
  // the grab (U + I): the same as the others', with his own poses (spec-grab.js)
  if (typeof specGrabAdd === 'function') specGrabAdd('salary', { reach: 'taGrabReach', hold: 'taGrabHold', throw: 'taGrabThrow' });
}

// ---------- P + K and its relatives ----------
{ const base = kuroSuperId; kuroSuperId = function (f, inp) { if (f.key !== 'salary') return base.apply(this, arguments);
  if (f.y > 0) return null; // (no air supers)
  if (inp.ff) return f.meter >= 300 ? 'taExpress' : null;
  if (inp.bb) return f.meter >= 200 ? 'taPaper' : null;
  if (inp.down) return f.guard >= TACKLE_GUARD ? 'taTackle' : null;
  return f.meter >= 100 && !(f.kAwake > 0) ? 'specPower' : null; }; }
// the power-up (P + K, 1 bar): Overtime. A long, unguarded gathering — a hit cancels it — then 10 s of a contract with both of them: the angel mends him (his guard meter refills
// fast, each guarded hit costs him half as much, the last blow's damage flows back) and the devil drives every blow (his moves are 2 frames less punishable on guard, and — as for the others — 1.25 x damage)
const TA_OT = { refill: 0.25, cost: 0.5, adv: 2, heal: 0 }; // (the healing is the recoverable damage below)
{ const base = specPowerMove; specPowerMove = function () { const mv = base.apply(this, arguments), pf = mv.poseFn, of = mv.onFrame;
  mv.poseFn = (f, mf) => { if (f.key !== 'salary') return pf(f, mf); const R = POSES.sIdle, C = POSES.taPowerSet, P_ = POSES.taPower; // (a can of coffee at his lips, then both fists to the sky)
    return mf <= 18 ? lerpPose(f.prevPose || R, C, ease(Math.min(1, mf / 10))) : mf <= 48 ? lerpPose(C, P_, ease(Math.min(1, (mf - 18) / 12))) : lerpPose(P_, R, ease(Math.min(1, (mf - 48) / 18))); };
  mv.onFrame = (f, o, mf) => { of(f, o, mf); if (f.key !== 'salary') return;
    if (mf === 6 || mf === 14) { sfx('draw'); popText(f.x, GROUND - 200, L(mf === 6 ? 'GULP...' : 'GULP GULP!', mf === 6 ? 'ゴクッ…' : 'ゴクゴク！'), '200,150,90'); }
    if (mf > 4 && mf < 48 && mf % 3 === 0) { const c = mf % 6 === 0; parts.push({ type: 'aura', x: f.x + (c ? 1 : -1) * rnd(18, 36), y: GROUND - 170 - rnd(0, 30), vx: 0, vy: c ? -1.2 : -0.6, life: 26, max: 26, r: rnd(2, 4), col: c ? '255,240,190' : '255,90,60' }); } // (the angel's light and the devil's fire rise off his shoulders)
    if (mf === 48) { for (const r of [10, 6]) parts.push({ type: 'ering', x: f.x, y: GROUND - 4, r, vr: 14 + r, life: 26, max: 26, col: r > 8 ? '255,235,170' : '255,100,70' }); taPaper(f.x, GROUND - 120, 10); } };
  return mv; }; }
{ const base = update; update = function (f, o, inp) {
  if (f && f.key === 'salary' && isSpec(f) && f.kAwake > 0) { if (!['blockstun', 'gbreak'].includes(f.state)) f.guard = Math.min(100, f.guard + TA_OT.refill); f.guardIdle = Math.max(f.guardIdle || 0, 46); }
  return base.apply(this, arguments); }; }
{ const base = guardCost; guardCost = function (a, d, h, big) { const r = base.apply(this, arguments); return d && d.key === 'salary' && isSpec(d) && d.kAwake > 0 ? r * TA_OT.cost : r; }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  const mv = a && a.key === 'salary' && isSpec(a) && a.kAwake > 0 && a.state === 'attack' && a.move;
  if (mv && !mv.taOT && mv.blockAdv != null && mv.blockAdv < 0) { mv.taOT = true; mv.blockAdv = mv.advBlock = Math.min(0, mv.blockAdv + TA_OT.adv); } // (less punishable on guard while the contract lasts)
  const r = base.apply(this, arguments);
  if (mv && r === 'hit' && !mv.super && a.hp > 0 && a.hp < 1000 && !(h && h.noDmg)) { a.hp = Math.min(1000, a.hp + TA_OT.heal); a.healT = 40; } // (the angel mends him with every blow that lands)
  return r; }; }

// ---------- the shots: ← → + U the Business Card (flung, flat and fast), ← → + I the Stapler Toss (lobbed overhand in an arc) ----------
for (const e of Object.values(TA_SHOT)) { SPEC.salary.HT[e.l] = e.h; SPEC_SHOT[e.l] = { hit: e.ht, blk: e.g, kd: false }; }
function taShotPose(f, mf) { const mv = f.move, S = mv.startup, P_ = POSES[mv.pose], W_ = POSES[mv.wind], h = Math.max(1, S * 0.6); if (mf > S + 8) return null; if (mf >= S) return P_;
  return mf < h ? lerpPose(f.prevPose || W_, W_, ease(mf / h)) : lerpPose(W_, P_, ease(clamp((mf - h) / Math.max(1, S - h), 0, 1))); }
function taShotMove(id) { const e = TA_SHOT[id], card = id === 'taCard';
  return { id, label: e.l, startup: e.su - 1, active: 1, recovery: e.rc, wind: card ? 'taCardThrowW' : 'taLobW', pose: card ? 'taCardThrow' : 'taLob', prePose: card ? 'taCardThrowW' : 'taLobW', wrist: 0.25, hitbox: null, dmg: 0, selfMove: true, noGuardLag: true, antiDone: true, fmDone: true, framesDone: true, poseFn: taShotPose,
    blockAdv: e.g, advBlock: e.g,
    onFrame(f, o, mf) { f.vx = 0; const S = f.move.startup;
      if (mf === 2) sfx('draw');
      if (mf === S) { sfx('throw'); game.shake = Math.max(game.shake, 1);
        if (card) spawnPJ(f, 'card', { x: f.x + f.facing * 56, y: 118, vx: f.facing * 15, life: 44, r: 12, h: { dmg: e.dm, stun: 24, bstun: 14, push: 1.2, gdrain: 6, chip: true, label: e.l } });
        else spawnPJ(f, 'stapler', { x: f.x + f.facing * 40, y: 140, vx: f.facing * 10, vy: 4, g: 0.4, life: 80, r: 14, h: { dmg: e.dm, stun: 28, bstun: 18, push: 1.5, gdrain: 10, chip: true, label: e.l } });
        taPaper(f.x + f.facing * 50, GROUND - 120, 3); } } };
}

// ---------- the parries and their answers, and the look of the sequences ----------
{ const base = specialMove; specialMove = function (id) { if (id === 'taCard' || id === 'taStapler') return taShotMove(id);
  const P_ = TAP[id];
  if (P_) { const mv = base.call(this, P_.low ? 'plPray' : 'plParryRise'); if (!mv) return mv;
    Object.assign(mv, { id, label: P_.l, wind: P_.stance, pose: P_.stance, prePose: P_.stance, parryInto: P_.ans, kSpec: false, projStun: false, fx: 'ward' }); if (P_.low) mv.startup = 7; return mv; }
  return base.apply(this, arguments); }; }
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!f || f.key !== 'salary') return mv;
  const e = TAQ[id], H = mv.kHits, S0 = H[0].su, of0 = mv.onFrame, d = f.facing;
  const of = mv.super ? of0 : (f2, o2, mf) => { of0(f2, o2, mf); if (mv.hitbox && o2.state === 'knock' && o2.juggle && o2.y - f2.y > 20) { const dy = clamp(o2.y - f2.y, 0, 170), hb = mv.hitbox.slice(); hb[2] += dy; hb[3] += dy; mv.hitbox = hb; } }; // (a technique in a juggle reaches up to them)
  mv.onFrame = of; if (e) mv.speedFx = id !== 'taSmash' && id !== 'taRushKick';
  const trail = (f2, n) => { if (f2.y <= 0 && f2.mf % n === 0 && f2.mf < S0 - 1) { dustAt(f2.x - f2.facing * 18, false); taPaper(f2.x - f2.facing * 20, GROUND - rnd(30, 90), 1); } };
  if (id === 'taPaperCut') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); trail(f2, 3); if (mf === S0 - 1) { sfx('slash'); parts.push({ type: 'slashx', x: f2.x + f2.facing * 90, y: GROUND - 105, r: 40, life: 10, max: 10, col: '245,245,250', rot: -Math.PI / 5 }); taPaper(f2.x + f2.facing * 80, GROUND - 105, 6); } };
  if (id === 'taSmash') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === 3) { sfx('rise'); dustAt(f2.x, true); popText(f2.x, GROUND - 200, L('OVERTIME!', '残業だ！'), '255,210,120'); }
    if (mf === S0 - 1) { for (const dx of [-60, -20, 20, 60]) parts.push({ type: 'ring', x: f2.x + f2.facing * 100 + dx, y: GROUND - 10, r: 6, vr: 6, life: 14, max: 14, col: '240,235,220' }); taPaper(f2.x + f2.facing * 100, GROUND - 60, 10); dustAt(f2.x + f2.facing * 100, true); cracks(f2.x + f2.facing * 90); game.shake = Math.max(game.shake, 8); sfx('hitH'); } };
  if (id === 'taSlide') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === 2) popText(f2.x, GROUND - 190, L('CAUTION: WET FLOOR', '足元注意'), '255,215,60'); if (mf >= 3 && mf < S0 && mf % 2 === 0) parts.push({ type: 'aura', x: f2.x - f2.facing * 18, y: GROUND - 6, vx: -f2.facing * vrnd(1, 3), vy: -vrnd(1.5, 4), life: 14, max: 14, r: vrnd(2, 3.5), col: '150,210,255' });
    if (mf === S0 - 1) { sfx('swing'); parts.push({ type: 'ring', x: f2.x + f2.facing * 60, y: GROUND - 8, r: 8, vr: 6, life: 14, max: 14, col: '150,210,255' }); } };
  if (id === 'taRushKick') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === 2) popText(f2.x, GROUND - 190, L("I'M LATE!", '遅刻だ！'), '255,210,120'); if (mf < S0 && mf % 3 === 0) dustAt(f2.x - f2.facing * 10, false);
    if (mf === S0 - 1) { for (const dx of [-40, 0, 40]) parts.push({ type: 'ring', x: f2.x + f2.facing * 70 + dx, y: GROUND - 90, r: 6, vr: 6, life: 12, max: 12, col: '255,210,120' }); game.shake = Math.max(game.shake, 7); sfx('hitH'); } };
  if (id === 'taDogeza') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === 2) popText(f2.x, GROUND - 170, L("I'M SO SORRY!", '申し訳ございません！'), '230,230,240'); trail(f2, 3);
    if (mf === S0 - 1) { sfx('rise'); popText(f2.x, GROUND - 210, L('...JUST KIDDING!', '…なんてね！'), '255,200,120'); parts.push({ type: 'lbeam', x: f2.x + f2.facing * 60, w: 22, life: 10, max: 10 }); } };
  if (id === 'taApology' || id === 'taHaloSmite' || id === 'taTailTrip') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === 2) { popText(f2.x, GROUND - 190, id === 'taApology' ? L('...JUST KIDDING!', '…なんてね！') : id === 'taHaloSmite' ? L('BLESS YOU!', '成敗！') : L('GOTCHA!', 'ひっかかったな！'), id === 'taHaloSmite' ? '255,235,160' : id === 'taTailTrip' ? '255,110,80' : '255,200,120'); }
    if (mf === S0 - 1) { if (id === 'taHaloSmite') parts.push({ type: 'ring', x: f2.x + f2.facing * 100, y: GROUND - 110, r: 8, vr: 7, life: 14, max: 14, col: '255,225,130' }); else if (id === 'taTailTrip') { parts.push({ type: 'ering', x: f2.x + f2.facing * 90, y: GROUND - 6, r: 10, vr: 9, life: 14, max: 14, col: '255,100,50' }); dustAt(f2.x + f2.facing * 80, true); } else taPaper(f2.x + f2.facing * 60, GROUND - 120, 5); sfx(id === 'taTailTrip' ? 'hitH' : 'palm'); } };
  if (id === 'taMeteor' || id === 'taDive') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === S0 - 1) { game.shake = Math.max(game.shake, 6); sfx('hitH'); const q = fxOn(f2, o2); taPaper(q.x, GROUND - q.y - 60, 8); parts.push({ type: 'ring', x: q.x, y: GROUND - q.y - 40, r: 8, vr: 7, life: 12, max: 12, col: '240,235,220' }); } };
  if (id === 'taTackle') { // the shoulder charge: low behind the shoulder, afterimages down the charge (the shared look does the rest)
    const pf = mv.poseFn; mv.poseFn = (f2, mf) => { if (mf < S0 - 7) return mf <= 5 ? lerpPose(f2.prevPose || POSES.taRamSet, POSES.taRamSet, ease(mf / 5)) : lerpPose(POSES.taRamSet, POSES.taRam, ease(clamp((mf - 5) / Math.max(1, S0 - 12), 0, 1))); return pf(f2, mf); };
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === 2) popText(f2.x, GROUND - 190, L('EXCUSE ME—!', 'すみません通ります！'), '255,210,120'); trail(f2, 3); }; }
  if (id === 'taPaper') { mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); let k = -1; for (let i = 0; i < H.length; i++) if (mf === H[i].su - 1) k = i;
      if (mf < 14 && mf % 3 === 0) taPaper(f2.x + f2.facing * rnd(0, 40), GROUND - 150 - rnd(0, 60), 2); // (the stack goes up)
      if (mf === 2) popText(f2.x, GROUND - 200, L('PAPERWORK!', '書類が山のように！'), '240,240,240');
      if (k >= 0) { const q = fxOn(f2, o2), last = k === H.length - 1, x = q.x, y = GROUND - q.y - 80; parts.push({ type: 'slashx', x, y, r: last ? 56 : 36, life: 12, max: 12, col: '245,245,250', rot: last ? 0 : (k % 2 ? -1 : 1) * Math.PI / 4 }); taPaper(x, y, last ? 14 : 5); if (last) { parts.push({ type: 'ering', x, y: GROUND - 6, r: 14, vr: 12, life: 18, max: 18, col: '240,235,220' }); dustAt(x, true); } sfx(last ? 'hitH' : 'slash'); game.shake = Math.max(game.shake, last ? 8 : 2); } }; }
  if (id === 'taExpress') { Object.assign(mv, { longRange: true, wings: false, bpush: 0.4, guardPush: 0.4, push: 0.05 });
    mv.poseFn = (f2, mf) => mf <= 18 ? lerpPose(f2.prevPose || POSES.taTrainW, POSES.taTrainW, ease(clamp(mf / 6, 0, 1))) : mf <= S0 - 1 ? lerpPose(POSES.taTrainW, POSES.taTrain, ease(clamp((mf - 18) / Math.max(1, S0 - 19), 0, 1))) : POSES.taTrain;
    mv.drawFX = (f2, o2) => { if (f2.mf <= 44) possessFX(f2, 'devil'); taTrainFX(f2, o2, mv); }; // (the devil rises off his shoulder, grows behind him and steps into him, as the old Devil Possession did)
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); f2.vx = 0; if (mf === 3) { sfx('flame'); popText(f2.x, GROUND - 210, L('DEVIL POSSESSION!', '悪魔憑依！'), '255,90,70'); game.shake = Math.max(game.shake, 4); }
      if (mf > 6 && mf < S0 && mf % 3 === 0) parts.push({ type: 'smoke', x: f2.x + rnd(-24, 24), y: GROUND - f2.y - rnd(120, 190), vx: 0, vy: -1.4, r: rnd(5, 8), vr: 0.4, life: 18, max: 18, col: '200,60,50' });
      if (mf === 20) { sfx('ko'); cracks(f2.x + f2.facing * 30); } // (the platform shakes: a horn in the distance)
      if (mf >= 14 && mf < S0) game.shake = Math.max(game.shake, 2 + (mf - 14) * 0.15);
      let k = -1; for (let i = 0; i < H.length; i++) if (mf === H[i].su - 1) k = i;
      if (k >= 0) { const last = k === H.length - 1; sfx(last ? 'hitH' : 'orb'); game.shake = Math.max(game.shake, last ? 10 : 4); const px = rlX(f2, o2, RL_SUPER); taPaper(px, GROUND - o2.y - 80, last ? 16 : 3); parts.push({ type: 'ering', x: px, y: GROUND - 6, r: 20, vr: last ? 16 : 11, life: last ? 20 : 12, max: last ? 20 : 12, col: '255,200,150' }); } }; }
  return mv; }; }
function taTrainFX(f, o, mv) { // the Rush Hour Express: a train of full carriages crossing the whole stage, from behind him to past them
  const H = mv.kHits, S0 = H[0].su, last = H[H.length - 1].su + H[H.length - 1].act, d = f.kDir || f.facing, mf = f.mf; if (mf < S0 - 18 || mf > last + 12) return;
  const k = clamp((mf - (S0 - 18)) / (last - (S0 - 18)), 0, 1), fade = mf > last ? Math.max(0, 1 - (mf - last) / 12) : 1, y = GROUND - 8, n = 5, CW = 230, GAP = 12;
  if (mf <= S0 - 18 || mv.trainAt == null) mv.trainAt = o ? o.x : f.x + d * 200;
  if (mf < S0 && o) mv.trainAt = rlX(f, o, RL_SUPER); // (1.7.23, owner: the blows landed while the train was still off to the side: the engine now REACHES them on the frame of the first blow)
  const k0 = clamp((mf - (S0 - 18)) / 18, 0, 1), k1 = clamp((mf - S0) / Math.max(1, last - S0), 0, 1), from = f.x - d * 620, at = mv.trainAt + d * 10;
  const head = mf < S0 ? from + (at - from) * k0 : at + d * k1 * 1000; // (the first carriage's front: it arrives at them, then the whole train runs over them)
  const end = f.x + d * RL_SUPER; ctx.save(); ctx.globalAlpha = fade; ctx.beginPath(); ctx.rect(d > 0 ? end - 4000 : end, -2000, 4000, 4000); ctx.clip(); // (1.8.4: it runs into a gate of light where its reach ends)
  if (head * d > end * d - 40) { const g = ctx.createLinearGradient(end - d * 60, 0, end, 0); g.addColorStop(0, 'rgba(255,90,70,0)'); g.addColorStop(1, 'rgba(255,200,150,.9)'); mv.trainGate = g; }
  if (mf < S0) { const a = clamp((mf - (S0 - 18)) / 14, 0, 1); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(f.x - d * 420, y - 90, 10, f.x - d * 420, y - 90, 220); g.addColorStop(0, `rgba(255,240,190,${0.6 * a})`); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x - d * 420, y - 90, 220, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; } // (a headlamp growing down the tracks)
  for (let i = 0; i < n; i++) { const x1 = head - d * i * (CW + GAP), x0 = x1 - d * CW, xa = Math.min(x0, x1), w = CW;
    ctx.fillStyle = i % 2 ? '#c9ccd3' : '#d8dbe2'; ctx.fillRect(xa, y - 160, w, 150); ctx.fillStyle = '#4a7bb5'; ctx.fillRect(xa, y - 110, w, 14); ctx.fillStyle = '#2b2f3a'; ctx.fillRect(xa, y - 160, w, 10); ctx.fillRect(xa, y - 14, w, 10); // the body, the stripe, the roof and the skirt
    for (let j = 0; j < 5; j++) { const wx = xa + 14 + j * 44; ctx.fillStyle = '#fff3c8'; ctx.fillRect(wx, y - 146, 34, 30); ctx.fillStyle = 'rgba(30,30,40,.75)'; for (let m = 0; m < 3; m++) { ctx.beginPath(); ctx.arc(wx + 7 + m * 10, y - 130 + (m % 2) * 2, 4, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(wx + 3 + m * 10, y - 126 + (m % 2) * 2, 8, 10); } } // windows full of salarymen, packed in
    ctx.fillStyle = '#16181f'; for (const wx of [xa + 28, xa + w - 52]) { ctx.beginPath(); ctx.arc(wx + 12, y - 4, 10, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(wx + 36, y - 4, 10, 0, Math.PI * 2); ctx.fill(); } }
  ctx.globalCompositeOperation = 'lighter'; const lx = head + d * 4, g2 = ctx.createRadialGradient(lx, y - 90, 4, lx, y - 90, 90); g2.addColorStop(0, 'rgba(255,250,210,.9)'); g2.addColorStop(1, 'rgba(255,230,140,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(lx, y - 90, 90, 0, Math.PI * 2); ctx.fill();
  if (mv.trainGate) { ctx.fillStyle = mv.trainGate; ctx.fillRect(Math.min(end - d * 60, end), y - 175, 60, 175); }
  if (mf % 2 === 0) for (let i = 0; i < 2; i++) parts.push({ type: 'spark', x: (d > 0 ? Math.min(head, end) : Math.max(head, end)) - d * rnd(0, 800), y: GROUND - rnd(2, 12), vx: -d * rnd(2, 6), vy: -rnd(1, 4), life: 10, max: 10, col: '255,220,150' }); // sparks off the rails
  ctx.restore();
}
JA_SUPER['PAPERWORK AVALANCHE'] = '書類雪崩'; JA_SUPER['DEVIL POSSESSION: RUSH HOUR EXPRESS'] = '悪魔憑依・ラッシュアワー急行'; JA_SUPER['OVERTIME'] = '残業';

// ---------- his juggles keep his own moves (the strings from the ground, in a juggle) ----------
{ const base = tryAttack; tryAttack = function (f, o, inp, noLight) {
  if (f.key === 'salary' && isSpec(f) && inp.btn && f.y <= 0 && !inp.down && inp.btn !== 'lk' && o.state === 'knock' && o.juggle && !resolveSpecial(f, o, inp)) {
    if (noLight && STR[inp.btn[0]] === 0) return false;
    const jm = chainMove(inp.btn === 'lp' ? 'jPalm' : inp.btn === 'hp' ? 'jRise' : 'jSpin', f); startMove(f, jm, jm.str); return true; }
  return base.apply(this, arguments); }; }
// (air normals in a juggle: 0.5 x, as for the others)
{ const base = chainMove; chainMove = function (id, f) { const mv = base.apply(this, arguments); if (mv && f && f.key === 'salary' && ['jPalm', 'jElbow', 'jUpper', 'jRise'].includes(id)) mv.kCx = 'tech'; if (mv && f && f.key === 'salary' && id === 'jSpin') mv.kCx = 'super';
  if (mv && f && f.key === 'salary' && ['aPalm', 'aElbow', 'aKunai', 'aSpin', 'aMeteor', 'airSmash'].includes(id)) { mv.dmg = Math.round((mv.dmg || 0) * 0.5); if (mv.lastDmg) mv.lastDmg = Math.round(mv.lastDmg * 0.5); } return mv; }; }

// Like Lyra and Jesse: a string's next jab comes only once the hit before it has recovered (state.js, chainRec). So that a string still comes together on a hit, the hit-stun of a normal
// that has a next hit is kept long enough for it: the rest of the recovery, the next hit's start-up and a couple of frames more.
CHARS.salary.chainRec = new Set(['s2', 's3', 's4', 'sl2']); // (the string ids of the next jab: U, U, U, U / J, J)
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments), mv = a && a.key === 'salary' && isSpec(a) && a.state === 'attack' && a.move;
  if (r === 'hit' && mv && mv.chain && mv.normal && !mv.air && d.state === 'hitstun') { const jab = Object.values(mv.chain).some(id => a.ch.chainRec.has(id)), left = jab ? Math.max(0, mv.startup + mv.active + mv.recovery - a.mf) : 0, next = jab ? 21 : 32; d.stun = Math.max(d.stun, left + next); }
  return r; }; }

// ---------- no more possession as a form: nothing calls the angel or the devil any more (the pre-round call, the training dummy's form picker) ----------
{ const base = prePossessTick; prePossessTick = function (f, t) { if (f && f.key === 'salary' && isSpec(f)) return; return base.apply(this, arguments); }; }
{ const base = setDummyForm; setDummyForm = function (f, form) { if (f && f.key === 'salary' && isSpec(f)) { /* (1.8.4: the angel's and the devil's moves are in the training list, so the dummy takes the form of the chosen one) */ if (form) { if (f.taMode !== form) taStartMode(f, form); f.taModeT = TA_MODE.t; } else if (f.taMode) { f.taMode = null; f.taModeT = 0; f.ch = CHARS.salary; } return; } return base.apply(this, arguments); }; }

// ---------- his sample combos (they are also the CPU's combo routes) ----------
const TANAKA_COMBOS = [
  { name: '1. Five-hit paperwork string', cpu: { min: 0, max: 95 }, tail: 'necktie flick, briefcase bump, hip check, panic shove', ax: 400, bx: 480,
    note: 'U, U, U, U, K: a business card jab, a necktie flick, the briefcase pushed out, a clumsy hip check and the Panic Shove that knocks them down.',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '2. Promotion launcher', cpu: { min: 0, max: 95 }, tail: 'briefcase lift, necktie whip, paperwork storm', ax: 400, bx: 480,
    note: '↓ + I: the Overtime Uppercut launches them. Then the juggle: U, U, K (briefcase lift, necktie whip, the Paperwork Storm).',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '3. Overtime Uppercut juggle', cpu: { min: 0, max: 95 }, tail: 'briefcase lift, necktie whip, paperwork storm', ax: 400, bx: 480,
    note: '↓ + I: a fist from the floor launches them. U, U, K.',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '4. Deadline Dash', cpu: { min: 0, max: 95 }, tail: '', ax: 400, bx: 480,
    note: 'U, K: the deadline is today! A sprinting shove that knocks them down, papers flying.',
    steps: [S('U', 'start', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '5. Shin, heel and sweep', cpu: { min: 0, max: 95 }, tail: '', ax: 400, bx: 480,
    note: 'J, J, K: a shin kick, a heel on the toes, and the Briefcase Sweep along the floor that knocks them down.',
    steps: [S('J', 'start', { btn: 'lk' }), S('J', 'chain', { btn: 'lk' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '6. Paper Cut Dash', cpu: { min: 140, max: 330 }, tail: '', ax: 260, bx: 560,
    note: '→ → + U: a crouched run across the stage, a sheet of paper held out like a blade. A high that knocks them down.',
    steps: [S('→ → + U', 'start', { btn: 'lp', ff: true })] },
  { name: '7. Briefcase Smash', cpu: { min: 150, max: 330 }, tail: 'briefcase lift, necktie whip, paperwork storm', ax: 260, bx: 520,
    note: '→ → + I: a desperate leap, the briefcase over his head, brought down on them. A launcher. U, U, K.',
    steps: [S('→ → + I', 'start', { btn: 'hp', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '8. Wet Floor Slide', cpu: { min: 120, max: 300 }, tail: 'slide bounce, briefcase lift, necktie whip, paperwork storm', ax: 300, bx: 520,
    note: '→ → + J: he sets down a sign and slips past it, feet first along the floor. A low that bounces them. U, U, K.',
    steps: [S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '9. Rush Hour Kick', cpu: { min: 150, max: 330 }, tail: '', ax: 260, bx: 520,
    note: '→ → + K: "I\'m late!" A sprint, a flying kick through the crowd. Knocks them down.',
    steps: [S('→ → + K', 'start', { btn: 'hk', ff: true })] },
  { name: '10. Dogeza Uppercut', cpu: { min: 120, max: 300 }, tail: 'briefcase lift, necktie whip, paperwork storm', ax: 300, bx: 520,
    note: '← → + K: he dashes in bowed low in a full apology... and springs up with an uppercut. A launcher. U, U, K.',
    steps: [S('← → + K', 'start', { btn: 'hk', bf: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '11. Briefcase Swing into Briefcase Smash', cpu: { min: 0, max: 105 }, tail: 'briefcase smash, briefcase lift, necktie whip, paperwork storm', ax: 380, bx: 470,
    note: 'I: the briefcase comes down. Cancel it (even guarded) into → → + I. Then U, U, K.',
    steps: [S('I', 'start', { btn: 'hp' }), S('→ → + I', 'cancel', { btn: 'hp', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '12. Rush Shove into Dogeza Uppercut', cpu: { min: 0, max: 110 }, tail: 'dogeza uppercut, briefcase lift, necktie whip, paperwork storm', ax: 380, bx: 470,
    note: 'K: the shove. Cancel it into ← → + K: the Dogeza Uppercut launches them. U, U, K.',
    steps: [S('K', 'start', { btn: 'hk' }), S('← → + K', 'cancel', { btn: 'hk', bf: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '13. Business Card', cpu: { min: 150, max: 420 }, tail: 'card jab, necktie flick', ax: 420, bx: 500,
    note: '← → + U: a business card flung across the stage. It leaves him plus on a hit: follow in with U, U.',
    steps: [S('← → + U', 'start', { btn: 'lp', bf: true }), S('U', 'link', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' })] },
  { name: '14. Stapler Toss', cpu: { min: 150, max: 420 }, tail: 'card jab, necktie flick', ax: 420, bx: 500,
    note: '← → + I: the office stapler lobbed in an arc. Follow in with U, U.',
    steps: [S('← → + I', 'start', { btn: 'hp', bf: true }), S('U', 'link', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' })] },
  { name: '15. Angel Possession', cpu: { min: 0, max: 100, meter: true }, tail: 'the form’s own technique', ax: 380, bx: 470, aMeter: 200,
    note: '← ← + I (no bar): he calls the angel for 10 s: his guard meter refills, guarding costs half, the damage of the last blow that hit him flows back, and he takes 15% less (damage dealt: normal). Here (the call is the first, hidden step): → → + U.',
    steps: [S('W', 'start', { btn: 'hp', bb: true }), S('→ → + U', 'start', { btn: 'lp', ff: true })] },
  { name: '17. Devil Possession', cpu: { min: 0, max: 100, meter: true }, tail: 'the form’s own technique', ax: 380, bx: 470, aMeter: 200,
    note: '← ← + K (no bar): he calls the devil for 10 s: every blow does 20% more and is 2 frames safer on guard, but he takes 15% more. Here (the call is the first, hidden step): → → + U.',
    steps: [S('W', 'start', { btn: 'hk', bb: true }), S('→ → + U', 'start', { btn: 'lp', ff: true })] },
  { name: '18. Rush Hour Charge', cpu: { min: 0, max: 260 }, tail: 'briefcase lift, necktie whip, paperwork storm', ax: 340, bx: 520,
    note: '↓ + P + K: the Rush Hour Charge (35% of the guard meter, not MP). Armored from the first frame, it launches them. U, U, K.',
    steps: [S('↓ + P + K', 'start', { btn: 'hp', sup: true, down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '19. Overtime', cpu: { min: 0, max: 110, meter: true }, tail: 'Rush Shove, Paperwork Avalanche', ax: 380, bx: 470, aMeter: 300,
    note: 'P + K (1 bar): a long gathering — a can of coffee, a hit cancels it. For 10 s the angel mends him (guard meter refills fast, guarding costs half, the damage of the last blow that hit him flows back) and the devil drives every blow: 2 frames safer on guard, 1.25× damage. He is his normal self again, wearing the halo, wings, horns and tail of both. Here: K, then the Lv2 super.',
    steps: [S('P + K', 'start', { btn: 'hp', sup: true }), S('K', 'start', { btn: 'hk' }), S('← ← + P + K', 'cancel', { btn: 'hp', sup: true, bb: true })] },
  { name: '20. Paperwork Avalanche (Lv2)', cpu: { min: 0, max: 110, meter: true }, tail: '', ax: 380, bx: 470, aMeter: 200,
    note: 'K, then ← ← + P + K (2 bars): he heaves a stack of paper up, five flurries, then the desk comes down. 245 damage alone (the last hit counts double), about 112 in a combo.',
    steps: [S('K', 'start', { btn: 'hk' }), S('← ← + P + K', 'cancel', { btn: 'hp', sup: true, bb: true })] },
  { name: '21. Rush Hour Express (Lv3)', cpu: { min: 0, max: 220, meter: true }, tail: '', ax: 380, bx: 470, aMeter: 300,
    note: '→ → + P + K (3 bars): Devil Possession. The devil takes him, the platform shakes, and the Rush Hour Express thunders through: eight carriages, then the last one. About 395 damage alone (the last hit counts double), 180 in a combo.',
    steps: [S('→ → + P + K', 'start', { btn: 'hp', sup: true, ff: true })] },
  { name: '22. Briefcase Smash into Express', cpu: { min: 0, max: 105, meter: true }, tail: '', ax: 380, bx: 470, aMeter: 300,
    note: 'K, → → + I (the Briefcase Smash launches), then → → + P + K in the juggle: the Rush Hour Express.',
    steps: [S('K', 'start', { btn: 'hk' }), S('→ → + I', 'cancel', { btn: 'hp', ff: true }), S('→ → + P + K', 'cancel', { btn: 'hp', sup: true, ff: true })] },
  { name: '23. Grab', cpu: { min: 0, max: 200 }, tail: '', ax: 360, bx: 520,
    note: 'U + I: he rushes in, drops the briefcase and seizes them. It cannot be guarded; a high, so ducking or jumping avoids it, and any hit on him as he rushes stops it. 150 damage.',
    steps: [S('U + I', 'start', { btn: 'lp', grab: true })] },
];
SALARY_DEMOS.length = 0; SALARY_DEMOS.push(...TANAKA_COMBOS);
DEMOS.salary = SALARY_DEMOS; COMBO_SET.salary = SALARY_DEMOS.filter(d => d.vs !== 'self'); PUNISH_SET.salary = [];

// ---------- the possession samples: seven in each of the normal, the angel and the devil, and four that change form in the middle of the combo (found by search: every step lands) ----------
{ const MORE = [
  { name: "3. Briefcase Smash", cpu: { min: 0, max: 100 }, tail: '', ax: 400, bx: 480,
    note: "→→+I, ↓+K, →→+J, ↓+K, →→+I: Briefcase Smash starts it. One lift and one bounce (his limit in each form).",
    steps: [S("→ → + I", 'start', { btn: "hp", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "4. Overtime Uppercut", cpu: { min: 0, max: 100 }, tail: '', ax: 400, bx: 480,
    note: "↓+I, ↓+K, →→+J, ↓+K, →→+I: Overtime Uppercut starts it. One lift and one bounce (his limit in each form).",
    steps: [S("↓ + I", 'start', { btn: "hp", down: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "5. Wet Floor Slide", cpu: { min: 0, max: 100 }, tail: '', ax: 400, bx: 480,
    note: "→→+J, ↓+I, ↓+K, →→+I: the Wet Floor Slide starts it. One lift and one bounce (his limit in each form).",
    steps: [S("↓ + K", 'start', { btn: "hk", down: true }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("↓ + I", 'air', { btn: "hp", down: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "6. Briefcase Swing", cpu: { min: 0, max: 100 }, tail: '', ax: 400, bx: 480,
    note: "I, →→+J, ↓+I, ↓+K, →→+I: Briefcase Swing starts it. One lift and one bounce (his limit in each form).",
    steps: [S("I", 'start', { btn: "hp" }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("↓ + I", 'air', { btn: "hp", down: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "8. Angel: Halo Fist", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Angel Possession (the call is the first, hidden step; no bar), then →→+I, ↓+I, →→+J, ↓+K, →→+I. The angel’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hp", bb: true }), S("→ → + I", 'start', { btn: "hp", ff: true }), S("↓ + I", 'linkBuf', { btn: "hp", down: true }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "9. Angel: Dogeza Uppercut", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Angel Possession (the call is the first, hidden step; no bar), then ←→+K, ↓+I, →→+J, ↓+K, →→+I. The angel’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hp", bb: true }), S("← → + K", 'start', { btn: "hk", bf: true }), S("↓ + I", 'linkBuf', { btn: "hp", down: true }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "10. Angel: Holy Ascension", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Angel Possession (the call is the first, hidden step; no bar), then →→+K, ↓+I, →→+J, ↓+K, →→+I. The angel’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hp", bb: true }), S("→ → + K", 'start', { btn: "hk", ff: true }), S("↓ + I", 'linkBuf', { btn: "hp", down: true }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "11. Angel: Rising Halo", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Angel Possession (the call is the first, hidden step; no bar), then ↓+I, ↓+I, →→+J, ↓+K, →→+I. The angel’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hp", bb: true }), S("↓ + I", 'start', { btn: "hp", down: true }), S("↓ + I", 'linkBuf', { btn: "hp", down: true }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "12. Angel: Wing Sweep", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Angel Possession (the call is the first, hidden step; no bar), then ↓+K, →→+J, ↓+I, ↓+K, →→+I. The angel’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hp", bb: true }), S("↓ + K", 'start', { btn: "hk", down: true }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("↓ + I", 'air', { btn: "hp", down: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "13. Angel: Halo Swing", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Angel Possession (the call is the first, hidden step; no bar), then I, →→+J, ↓+I, ↓+K, →→+I. The angel’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hp", bb: true }), S("I", 'start', { btn: "hp" }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("↓ + I", 'air', { btn: "hp", down: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "14. Angel: Angel Glide", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Angel Possession (the call is the first, hidden step; no bar), then →→+J, ↓+I, ↓+K, →→+I. The angel’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hp", bb: true }), S("→ → + J", 'start', { btn: "lk", ff: true }), S("↓ + I", 'air', { btn: "hp", down: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "15. Devil: Horn Charge", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Devil Possession (the call is the first, hidden step; no bar), then K, →→+J, ↓+K, →→+I, ↓+K, →→+J. The devil’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hk", bb: true }), S("K", 'start', { btn: "hk" }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + J", 'cancel', { btn: "lk", ff: true })] },
  { name: "16. Devil: Pitchfork Rise", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Devil Possession (the call is the first, hidden step; no bar), then ↓+I, ↓+K, →→+I, ↓+K, →→+I. The devil’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hk", bb: true }), S("↓ + I", 'start', { btn: "hp", down: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "17. Devil: Dogeza Uppercut", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Devil Possession (the call is the first, hidden step; no bar), then ←→+K, ↓+K, →→+I, ↓+K, →→+I. The devil’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hk", bb: true }), S("← → + K", 'start', { btn: "hk", bf: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "18. Devil: Tail Sweep", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Devil Possession (the call is the first, hidden step; no bar), then ↓+K, →→+I, ↓+I, ↓+K, →→+I. The devil’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hk", bb: true }), S("↓ + K", 'start', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true }), S("↓ + I", 'linkBuf', { btn: "hp", down: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "19. Devil: Hellfire Geyser", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Devil Possession (the call is the first, hidden step; no bar), then →→+K, ↓+K, →→+I, ↓+K, →→+I. The devil’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hk", bb: true }), S("→ → + K", 'start', { btn: "hk", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "20. Devil: Tail Lash", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Devil Possession (the call is the first, hidden step; no bar), then →→+J, ↓+K, →→+I, ↓+K, →→+I. The devil’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hk", bb: true }), S("→ → + J", 'start', { btn: "lk", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "21. Devil: Hell Hook", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "Devil Possession (the call is the first, hidden step; no bar), then I, →→+I, ↓+I, ↓+K, →→+I. The devil’s own normals and techniques.",
    steps: [S("W", 'start', { btn: "hk", bb: true }), S("I", 'start', { btn: "hp" }), S("→ → + I", 'cancel', { btn: "hp", ff: true }), S("↓ + I", 'linkBuf', { btn: "hp", down: true }), S("↓ + K", 'air', { btn: "hk", down: true }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  { name: "22. Mid-combo: Normal → Angel", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "U, U, I, →→+J, ←←+I, I, →→+J, ↓+I. Each change of form (←←+I the angel, ←←+K the devil) starts the lift and bounce count again, so this combo makes 2 lifts and 2 bounces (one of each in every form).",
    steps: [S("U", 'start', { btn: "lp" }), S("U", 'chain', { btn: "lp" }), S("I", 'chain', { btn: "hp" }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("← ← + I", 'cancel', { btn: "hp", bb: true }), S("I", 'air', { btn: "hp" }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("↓ + I", 'air', { btn: "hp", down: true })] },
  { name: "23. Mid-combo: Normal → Devil", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "U, U, I, →→+J, ←←+K, I, →→+I, ↓+I. Each change of form (←←+I the angel, ←←+K the devil) starts the lift and bounce count again, so this combo makes 2 lifts and 2 bounces (one of each in every form).",
    steps: [S("U", 'start', { btn: "lp" }), S("U", 'chain', { btn: "lp" }), S("I", 'chain', { btn: "hp" }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("← ← + K", 'cancel', { btn: "hk", bb: true }), S("I", 'air', { btn: "hp" }), S("→ → + I", 'cancel', { btn: "hp", ff: true }), S("↓ + I", 'air', { btn: "hp", down: true })] },
  { name: "24. Mid-combo: Angel → Devil", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "U, U, I, →→+J, ←←+K, I, →→+I, ↓+I. Each change of form (←←+I the angel, ←←+K the devil) starts the lift and bounce count again, so this combo makes 2 lifts and 2 bounces (one of each in every form).",
    steps: [S("W", 'start', { btn: "hp", bb: true }), S("U", 'start', { btn: "lp" }), S("U", 'chain', { btn: "lp" }), S("I", 'chain', { btn: "hp" }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("← ← + K", 'cancel', { btn: "hk", bb: true }), S("I", 'air', { btn: "hp" }), S("→ → + I", 'cancel', { btn: "hp", ff: true }), S("↓ + I", 'air', { btn: "hp", down: true })] },
  { name: "25. Mid-combo: Normal → Angel → Devil", cpu: { min: 0, max: 100, meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300,
    note: "U, U, I, →→+J, ←←+I, I, →→+J, ←←+K, I, →→+I. Each change of form (←←+I the angel, ←←+K the devil) starts the lift and bounce count again, so this combo makes 3 lifts and 3 bounces (one of each in every form).",
    steps: [S("U", 'start', { btn: "lp" }), S("U", 'chain', { btn: "lp" }), S("I", 'chain', { btn: "hp" }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("← ← + I", 'cancel', { btn: "hp", bb: true }), S("I", 'air', { btn: "hp" }), S("→ → + J", 'cancel', { btn: "lk", ff: true }), S("← ← + K", 'cancel', { btn: "hk", bb: true }), S("I", 'air', { btn: "hp" }), S("→ → + I", 'cancel', { btn: "hp", ff: true })] },
  ];
  SALARY_DEMOS.push(...MORE);
  COMBO_SET.salary = SALARY_DEMOS.filter(d => d.vs !== 'self');
  Object.assign(JA_DEMO, {
    "3. Briefcase Smash": { n: "3. カバン叩き", tail: '', note: "→→+I, ↓+K, →→+J, ↓+K, →→+I：カバン叩きから。打ち上げ1回・バウンド1回（田中は形態ごとの上限）。" },
    "4. Overtime Uppercut": { n: "4. 残業アッパー", tail: '', note: "↓+I, ↓+K, →→+J, ↓+K, →→+I：残業アッパーから。打ち上げ1回・バウンド1回（田中は形態ごとの上限）。" },
    "5. Wet Floor Slide": { n: "5. 濡れた床スライド", tail: '', note: "→→+J, ↓+I, ↓+K, →→+I：濡れた床スライドから。打ち上げ1回・バウンド1回（田中は形態ごとの上限）。" },
    "6. Briefcase Swing": { n: "6. カバン振り", tail: '', note: "I, →→+J, ↓+I, ↓+K, →→+I：カバン振りから。打ち上げ1回・バウンド1回（田中は形態ごとの上限）。" },
    "8. Angel: Halo Fist": { n: "8. 天使憑依：光輪拳", tail: '', note: "天使憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと →→+I, ↓+I, →→+J, ↓+K, →→+I。天使専用の技。" },
    "9. Angel: Dogeza Uppercut": { n: "9. 天使憑依：土下座アッパー", tail: '', note: "天使憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと ←→+K, ↓+I, →→+J, ↓+K, →→+I。天使専用の技。" },
    "10. Angel: Holy Ascension": { n: "10. 天使憑依：聖なる上昇", tail: '', note: "天使憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと →→+K, ↓+I, →→+J, ↓+K, →→+I。天使専用の技。" },
    "11. Angel: Rising Halo": { n: "11. 天使憑依：昇る光輪", tail: '', note: "天使憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと ↓+I, ↓+I, →→+J, ↓+K, →→+I。天使専用の技。" },
    "12. Angel: Wing Sweep": { n: "12. 天使憑依：翼の足払い", tail: '', note: "天使憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと ↓+K, →→+J, ↓+I, ↓+K, →→+I。天使専用の技。" },
    "13. Angel: Halo Swing": { n: "13. 天使憑依：光輪ぶん回し", tail: '', note: "天使憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと I, →→+J, ↓+I, ↓+K, →→+I。天使専用の技。" },
    "14. Angel: Angel Glide": { n: "14. 天使憑依：天使の滑空", tail: '', note: "天使憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと →→+J, ↓+I, ↓+K, →→+I。天使専用の技。" },
    "15. Devil: Horn Charge": { n: "15. 悪魔憑依：角の突進", tail: '', note: "悪魔憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと K, →→+J, ↓+K, →→+I, ↓+K, →→+J。悪魔専用の技。" },
    "16. Devil: Pitchfork Rise": { n: "16. 悪魔憑依：三叉槍の突き上げ", tail: '', note: "悪魔憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと ↓+I, ↓+K, →→+I, ↓+K, →→+I。悪魔専用の技。" },
    "17. Devil: Dogeza Uppercut": { n: "17. 悪魔憑依：土下座アッパー", tail: '', note: "悪魔憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと ←→+K, ↓+K, →→+I, ↓+K, →→+I。悪魔専用の技。" },
    "18. Devil: Tail Sweep": { n: "18. 悪魔憑依：尾の薙ぎ払い", tail: '', note: "悪魔憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと ↓+K, →→+I, ↓+I, ↓+K, →→+I。悪魔専用の技。" },
    "19. Devil: Hellfire Geyser": { n: "19. 悪魔憑依：地獄の間欠泉", tail: '', note: "悪魔憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと →→+K, ↓+K, →→+I, ↓+K, →→+I。悪魔専用の技。" },
    "20. Devil: Tail Lash": { n: "20. 悪魔憑依：尾の連打", tail: '', note: "悪魔憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと →→+J, ↓+K, →→+I, ↓+K, →→+I。悪魔専用の技。" },
    "21. Devil: Hell Hook": { n: "21. 悪魔憑依：地獄フック", tail: '', note: "悪魔憑依（呼び出しは最初の隠しステップ、ゲージ不要）のあと I, →→+I, ↓+I, ↓+K, →→+I。悪魔専用の技。" },
    "22. Mid-combo: Normal → Angel": { n: "22. コンボ中に切り替え：通常 → 天使", tail: '', note: "U, U, I, →→+J, ←←+I, I, →→+J, ↓+I。形態を切り替えるたび（←←+Iで天使、←←+Kで悪魔）に打ち上げ・バウンドの数が0に戻るので、このコンボは打ち上げ2回・バウンド2回（各形態で1回ずつ）。" },
    "23. Mid-combo: Normal → Devil": { n: "23. コンボ中に切り替え：通常 → 悪魔", tail: '', note: "U, U, I, →→+J, ←←+K, I, →→+I, ↓+I。形態を切り替えるたび（←←+Iで天使、←←+Kで悪魔）に打ち上げ・バウンドの数が0に戻るので、このコンボは打ち上げ2回・バウンド2回（各形態で1回ずつ）。" },
    "24. Mid-combo: Angel → Devil": { n: "24. コンボ中に切り替え：天使 → 悪魔", tail: '', note: "U, U, I, →→+J, ←←+K, I, →→+I, ↓+I。形態を切り替えるたび（←←+Iで天使、←←+Kで悪魔）に打ち上げ・バウンドの数が0に戻るので、このコンボは打ち上げ2回・バウンド2回（各形態で1回ずつ）。" },
    "25. Mid-combo: Normal → Angel → Devil": { n: "25. コンボ中に切り替え：通常 → 天使 → 悪魔", tail: '', note: "U, U, I, →→+J, ←←+I, I, →→+J, ←←+K, I, →→+I。形態を切り替えるたび（←←+Iで天使、←←+Kで悪魔）に打ち上げ・バウンドの数が0に戻るので、このコンボは打ち上げ3回・バウンド3回（各形態で1回ずつ）。" },
  }); }

// 1.7.1: the possession samples checked again against the new frame data (found by search: every step lands). ↓ + K is a fast low blow now, so those steps wait until they have fallen to its height;
// a light normal no longer links into ↓ + I, so the samples carry on with the strings and cancels that do connect
{ const FIX = {
    "3. Briefcase Smash": [["→ → + I", 'start', { btn: "hp", ff: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 100 }], ["→ → + U", 'cancel', { btn: "lp", ff: true }], ["↓ + K", 'cancel', { btn: "hk", down: true }]],
    "4. Overtime Uppercut": [["↓ + I", 'start', { btn: "hp", down: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 100 }], ["→ → + U", 'cancel', { btn: "lp", ff: true }], ["↓ + K", 'cancel', { btn: "hk", down: true }]],
    "5. Wet Floor Slide": [["→ → + J", 'start', { btn: "lk", ff: true }], ["↓ + I", 'air', { btn: "hp", down: true }], ["U", 'air', { btn: "lp" }], ["U", 'air', { btn: "lp" }]],
    "6. Briefcase Swing": [["I", 'start', { btn: "hp" }], ["→ → + J", 'cancel', { btn: "lk", ff: true }], ["↓ + I", 'air', { btn: "hp", down: true }], ["U", 'air', { btn: "lp" }], ["U", 'air', { btn: "lp" }]],
    "8. Angel: Halo Fist": [["W", 'start', { btn: "hp", bb: true }], ["→ → + I", 'start', { btn: "hp", ff: true }], ["↓ + I", 'linkBuf', { btn: "hp", down: true }], ["→ → + J", 'cancel', { btn: "lk", ff: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 70 }], ["J", 'cancel', { btn: "lk" }]],
    "9. Angel: Dogeza Uppercut": [["W", 'start', { btn: "hp", bb: true }], ["← → + K", 'start', { btn: "hk", bf: true }], ["↓ + I", 'linkBuf', { btn: "hp", down: true }], ["→ → + J", 'cancel', { btn: "lk", ff: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 70 }], ["J", 'cancel', { btn: "lk" }]],
    "10. Angel: Holy Ascension": [["W", 'start', { btn: "hp", bb: true }], ["→ → + K", 'start', { btn: "hk", ff: true }], ["↓ + I", 'linkBuf', { btn: "hp", down: true }], ["→ → + J", 'cancel', { btn: "lk", ff: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 70 }], ["J", 'cancel', { btn: "lk" }]],
    "11. Angel: Rising Halo": [["W", 'start', { btn: "hp", bb: true }], ["↓ + I", 'start', { btn: "hp", down: true }], ["↓ + I", 'linkBuf', { btn: "hp", down: true }], ["→ → + J", 'cancel', { btn: "lk", ff: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 70 }], ["J", 'cancel', { btn: "lk" }]],
    "12. Angel: Wing Sweep": [["W", 'start', { btn: "hp", bb: true }], ["↓ + K", 'start', { btn: "hk", down: true }], ["→ → + J", 'cancel', { btn: "lk", ff: true }], ["↓ + I", 'air', { btn: "hp", down: true }], ["U", 'air', { btn: "lp" }], ["U", 'air', { btn: "lp" }]],
    "13. Angel: Halo Swing": [["W", 'start', { btn: "hp", bb: true }], ["I", 'start', { btn: "hp" }], ["→ → + J", 'cancel', { btn: "lk", ff: true }], ["↓ + I", 'air', { btn: "hp", down: true }], ["U", 'air', { btn: "lp" }], ["U", 'air', { btn: "lp" }]],
    "14. Angel: Angel Glide": [["W", 'start', { btn: "hp", bb: true }], ["→ → + J", 'start', { btn: "lk", ff: true }], ["↓ + I", 'air', { btn: "hp", down: true }], ["U", 'air', { btn: "lp" }], ["U", 'air', { btn: "lp" }]],
    "15. Devil: Horn Charge": [["W", 'start', { btn: "hk", bb: true }], ["K", 'start', { btn: "hk" }], ["→ → + J", 'cancel', { btn: "lk", ff: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 110 }], ["→ → + I", 'air', { btn: "hp", ff: true }], ["↓ + I", 'start', { btn: "hp", down: true }], ["→ → + J", 'cancel', { btn: "lk", ff: true }]],
    "16. Devil: Pitchfork Rise": [["W", 'start', { btn: "hk", bb: true }], ["↓ + I", 'start', { btn: "hp", down: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 110 }], ["→ → + I", 'cancel', { btn: "hp", ff: true }]],
    "17. Devil: Dogeza Uppercut": [["W", 'start', { btn: "hk", bb: true }], ["← → + K", 'start', { btn: "hk", bf: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 110 }], ["→ → + I", 'cancel', { btn: "hp", ff: true }]],
    "18. Devil: Tail Sweep": [["W", 'start', { btn: "hk", bb: true }], ["↓ + K", 'start', { btn: "hk", down: true }], ["→ → + I", 'cancel', { btn: "hp", ff: true }], ["↓ + I", 'linkBuf', { btn: "hp", down: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 110 }], ["→ → + I", 'start', { btn: "hp", ff: true }]],
    "19. Devil: Hellfire Geyser": [["W", 'start', { btn: "hk", bb: true }], ["→ → + K", 'start', { btn: "hk", ff: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 110 }], ["→ → + I", 'cancel', { btn: "hp", ff: true }]],
    "20. Devil: Tail Lash": [["W", 'start', { btn: "hk", bb: true }], ["→ → + J", 'start', { btn: "lk", ff: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 110 }], ["→ → + I", 'cancel', { btn: "hp", ff: true }]],
    "21. Devil: Hell Hook": [["W", 'start', { btn: "hk", bb: true }], ["I", 'start', { btn: "hp" }], ["→ → + I", 'cancel', { btn: "hp", ff: true }], ["↓ + I", 'linkBuf', { btn: "hp", down: true }], ["↓ + K", 'air', { btn: "hk", down: true, yMax: 110 }], ["→ → + I", 'start', { btn: "hp", ff: true }]],
  };
  const tok = s => s.key.replace(/ /g, ''), seq = st => st.filter(s => s.key !== 'W').map(tok).join(', ');
  for (const [nm, arr] of Object.entries(FIX)) { const d = SALARY_DEMOS.find(x => x.name === nm); if (!d) continue;
    d.steps = arr.map(a => S(a[0], a[1], a[2])); const q = seq(d.steps), ja = JA_DEMO[nm];
    if (/ then /.test(d.note)) d.note = d.note.replace(/ then [^.]+\./, ' then ' + q + '.'); else d.note = d.note.replace(/^[^:]+: /, q + ': ');
    if (ja && /のあと /.test(ja.note)) ja.note = ja.note.replace(/のあと [^。]+。/, 'のあと ' + q + '。'); else if (ja) ja.note = ja.note.replace(/^[^：]+：/, q + '：'); }
}

// ---------- the CPU's Tanaka: a nervous office worker who answers first, flings paper from range and rushes in when he has to ----------
// parries when a blow is starting (the Angel's Ward), and the angel or the devil called from afar, the card and the stapler from range, the paper cut, the smash,
// the slide or the kick to close in, and a jump now and then for the air techniques
// (the rest — strings by frame advantage, cancels, the power-up, the tackle, the grab and the supers — is the shared plan for Kuro, Tetsu, Mei, Lyra and Aldric)
function tanakaCpu(f, o, dist, r) {
  const idle = !['attack', 'hitstun', 'knock', 'blockstun', 'down', 'getup'].includes(o.state), threat = o.state === 'attack' && o.move && o.y <= 0;
  if (threat && dist < 150 && o.move.startup >= 10 && o.mf <= Math.max(2, o.move.startup - 6) && r < 0.3) return { btn: 'lp', bb: true }; // (a blow is starting: the Bow Parry)
  if (idle && !f.taMode && !(f.taCD > 0) && dist > 200 && r < 0.1) return r < 0.05 ? { btn: 'hp', bb: true } : { btn: 'hk', bb: true }; // (calling the angel or the devil, from afar)
  if (idle && o.y <= 0 && dist > 230 && dist < 520 && r < 0.3) return r < 0.13 ? { btn: 'lp', bf: true } : r < 0.22 ? { btn: 'hp', bf: true } : { btn: 'lp', ff: true }; // (the card, the stapler, the paper cut from range)
  if (idle && dist > 150 && dist < 420 && r < 0.5) return r < 0.14 ? { btn: 'lp', ff: true } : r < 0.28 ? { btn: 'hp', ff: true } : r < 0.38 ? { btn: 'lk', ff: true } : r < 0.46 ? { btn: 'hk', ff: true } : { btn: 'hk', bf: true }; // (closing in: the cut, the smash, the slide, the kick, the dogeza)
  if (f.y <= 0 && idle && dist > 160 && dist < 360 && r < 0.56) return { jump: 1 };
  return null;
}
Object.assign(JA_DEMO, {
  '1. Five-hit paperwork string': { n: '1. 5ヒット書類連携', tail: 'ネクタイ払い、カバン押し、ヒップチェック、慌てた突き飛ばし', note: 'U、U、U、U、K：名刺ジャブ、ネクタイ払い、カバンを押し出し、ぎこちないヒップチェック、そして相手を倒す「慌てた突き飛ばし」。' },
  '2. Promotion launcher': { n: '2. 昇進アッパーで打ち上げ', tail: 'カバン持ち上げ、ネクタイ打ち、書類の嵐', note: '↓＋I：残業アッパーで打ち上げる。そのあと空中追撃：U、U、K（カバン持ち上げ、ネクタイ打ち、書類の嵐）。' },
  '3. Overtime Uppercut juggle': { n: '3. 残業アッパーの空中コンボ', tail: 'カバン持ち上げ、ネクタイ打ち、書類の嵐', note: '↓+I：床から拳を振り上げて打ち上げる。U、U、K。' },
  '4. Deadline Dash': { n: '4. 締め切りダッシュ', tail: '', note: 'U、K：締め切りは今日だ！全力疾走の突き飛ばしで、書類が舞い、相手を倒す。' },
  '5. Shin, heel and sweep': { n: '5. 下段連携', tail: '', note: 'J、J、K：すね蹴り、つま先へのかかと落とし、そして床を払うカバン足払いで倒す。' },
  '6. Paper Cut Dash': { n: '6. ペーパーカットダッシュ', tail: '', note: '→→+U：低く構えて画面を駆け抜け、紙を刃のように突き出す。上段で、相手を倒す。' },
  '7. Briefcase Smash': { n: '7. カバン叩き', tail: 'カバン持ち上げ、ネクタイ打ち、書類の嵐', note: '→→+I：必死の跳躍で、頭上のカバンを叩きつけて打ち上げる。U、U、K。' },
  '8. Wet Floor Slide': { n: '8. 濡れた床スライド', tail: 'スライドでバウンド、カバン持ち上げ、ネクタイ打ち、書類の嵐', note: '→→+J：看板を置いて、そのまま足から滑り込む。バウンドさせる下段技。U、U、K。' },
  '9. Rush Hour Kick': { n: '9. ラッシュアワーキック', tail: '', note: '→→+K：「遅刻だ！」全力で走り、飛び蹴りで人混みを抜ける。相手を倒す。' },
  '10. Dogeza Uppercut': { n: '10. 土下座アッパー', tail: 'カバン持ち上げ、ネクタイ打ち、書類の嵐', note: '←＋→＋K：深々と頭を下げたまま駆け寄り…跳ね起きてアッパー。打ち上げる。U、U、K。' },
  '11. Briefcase Swing into Briefcase Smash': { n: '11. カバン振りからカバン叩き', tail: 'カバン叩き、カバン持ち上げ、ネクタイ打ち、書類の嵐', note: 'I：カバンを振り下ろす。ガードされてもキャンセルして→→+I。そのあとU、U、K。' },
  '12. Rush Shove into Dogeza Uppercut': { n: '12. 体当たりから土下座アッパー', tail: '土下座アッパー、カバン持ち上げ、ネクタイ打ち、書類の嵐', note: 'K：突き飛ばし。キャンセルして←←+K：土下座アッパーで打ち上げる。U、U、K。' },
  '13. Business Card': { n: '13. 名刺投げ', tail: '名刺ジャブ、ネクタイ払い', note: '←→+U：名刺が画面を飛ぶ。当たるとこちらが有利：U、Uで追撃。' },
  '14. Stapler Toss': { n: '14. ホッチキス投げ', tail: '名刺ジャブ、ネクタイ払い', note: '←→+I：オフィスのホッチキスを山なりに投げる。そのままU、Uで追撃。' },
  '15. Angel Possession': { n: '15. 天使憑依', tail: '憑依中の技', note: '←←+I（ゲージ不要）：10秒間天使を呼ぶ。ガードゲージが回復し、ガードの消耗は半分、当てるたびに回復し、受けるダメージは15%減（与えるダメージは通常）。そのあと（呼び出しは最初の隠しステップ）→→+U。' },
  '15. Bow Parry': { n: '15. お辞儀受け流し', tail: '申し訳アッパー、カバン持ち上げ、ネクタイ打ち、書類の嵐', note: '←←+U：深くお辞儀をして、5フレ目から正面の攻撃を受け流し、アッパーで打ち上げる。U、U、K。' },
  '17. Devil Possession': { n: '17. 悪魔憑依', tail: '憑依中の技', note: '←←+K（ゲージ不要）：10秒間悪魔を呼ぶ。攻撃のダメージが20%増え、ガードされても2フレ有利になるが、受けるダメージは15%増。そのあと（呼び出しは最初の隠しステップ）→→+U。' },
  "17. Devil's Trap": { n: '17. 悪魔の罠', tail: 'しっぽ払い、カバン持ち上げ、ネクタイ打ち、書類の嵐', note: '←←+J：肩の悪魔が下段の罠を仕掛ける。正面の下段攻撃を受け止め、しっぽで跳ね上げる。U、U、K。' },
  '18. Rush Hour Charge': { n: '18. 満員電車タックル', tail: 'カバン持ち上げ、ネクタイ打ち、書類の嵐', note: '↓+P+K：満員電車タックル（MPではなくガードゲージの35%）。最初からアーマーが付き、打ち上げる。U、U、K。' },
  '19. Overtime': { n: '19. 残業', tail: '体当たり、Lv2超必殺技', note: 'P+K（1ゲージ）：長い溜め（缶コーヒーをあおる。当てられると中断）のあと10秒間、天使が彼を癒し（ガードゲージが素早く回復、ガードの消耗は半分、最後に受けた攻撃のダメージが戻る）、悪魔が全ての攻撃を後押しする：技はガードされても2フレーム軽くなり、ダメージ1.25倍。ここではK、そしてLv2超必殺技。' },
  '20. Paperwork Avalanche (Lv2)': { n: '20. 書類雪崩（Lv2）', tail: '', note: 'K、続けて←←+P+K（2ゲージ）：書類の山を放り上げ、五連の紙の刃、最後に机を叩きつける。単発で245ダメージ（最後のヒットは2倍）、コンボ中は約112。' },
  '21. Rush Hour Express (Lv3)': { n: '21. ラッシュアワー急行（Lv3）', tail: '', note: '→→+P+K（3ゲージ）：悪魔憑依。悪魔が乗り移り、ホームが揺れ、満員の急行が駆け抜ける：8両、そして最後の一撃。単発で約395ダメージ（最後のヒットは2倍）、コンボ中は約180。' },
  '22. Briefcase Smash into Express': { n: '22. カバン叩きから急行', tail: '', note: 'K、→→+I（カバン叩きで打ち上げ）、空中の相手に→→+P+K：ラッシュアワー急行。' },
  '23. Grab': { n: '23. つかみ', tail: '', note: 'U+I：カバンを放り出して駆け寄り、掴む。ガード不能。上段なのでしゃがみやジャンプで避けられ、走り込む途中で一撃を当てれば止められる。150ダメージ。' },
});

// ---------- the angel and the devil: ← ← + U calls the angel, ← ← + J the devil (1 bar each, 10 s, one at a time) ----------
// Angel: his guard meter refills (0.3 a frame), guarding costs him half, the damage of the last blow that hit him flows back (recoverable damage, below), he takes 15% less (damage dealt: normal).
// Devil: every blow does 20% more and is 2 frames less punishable on guard, but he takes 15% more.
const TA_MODE = { t: 600, cost: 100, aRefill: 0.3, aGuard: 0.5, aHealHit: 18, aHealGuard: 6, aDealt: 1, aTaken: 0.85, dDealt: 1.2, dTaken: 1.15, dAdv: 2, nDealt: 0.8 }; // (1.7.2: his own form deals 80%, the angel normal damage, the devil 120%)
// (the call is the old possession itself: the little spirit rises off his shoulder, grows behind him into its full form and steps into him — the moves 'smAngel' and 'smDevil'; when it
//  merges, startPossession is intercepted below: instead of the old angel / devil form, he stays himself with this mode's rules and the possessed look)
const TA_LOOK = {};
// the possessed forms' own techniques, built like his others (a pose, a dash of constant speed, a start, a recovery and a guard advantage worth the damage)
const TAF = { // the angel fights like Tetsu (a holy qi brawler: short, heavy, armored strikes that drive them back); the devil like Kappa (a clawed stalker: frenzy, pounce, slide, geyser, cannon) with hellfire that burns
  taAJab: { l: 'Divine Jab', h: 'high', su: 12, ac: 10, rc: 11, g: 0, ht: 'hit:kd', a: [10, 90, 70, 150], dm: 62, tr: 240, go: 'dash', wind: 'taCardW', pose: 'straight' },
  taAFist: { l: 'Halo Fist', h: 'mid', su: 16, ac: 10, rc: 15, g: -5, ht: 'hit:launch', a: [10, 90, 60, 170], dm: 88, tr: 260, go: 'dash', wind: 'palmW', pose: 'palm', armor: 1 },
  taAGlide: { l: 'Angel Glide', h: 'low', su: 16, ac: 10, rc: 15, g: -5, ht: 'hit:bounce', a: [0, 80, 0, 60], dm: 75, tr: 320, go: 'dash', wind: 'taSlideW', pose: 'taSlide' },
  taAAscend: { l: 'Holy Ascension', h: 'mid', su: 16, ac: 10, rc: 17, g: -6, ht: 'hit:launch', a: [0, 110, 40, 230], dm: 84, tr: 200, go: 'dash', wind: 'taPromoW', pose: 'taRiseMid', armor: 1 },
  taARay: { l: 'Heaven’s Gaze', h: 'mid', su: 16, ac: 10, rc: 15, g: -6, ht: 'hit:kd', a: [30, 420, 60, 170], dm: 70, go: 'none', wind: 'saPray', pose: 'saPray' },
  taDLunge: { l: 'Beast Lunge', h: 'mid', su: 12, ac: 10, rc: 13, g: -4, ht: 'hit:kd', a: [10, 85, 20, 150], dm: 67, tr: 280, go: 'dash', wind: 'kpFrenzyW', pose: 'kpFrenzy', armor: 1 },
  taDMaul: { l: 'Savage Maul', h: 'mid', su: 12, ac: 10, rc: 17, g: -8, ht: 'hit:bounce', a: [-20, 110, 0, 120], dm: 83, tr: 300, go: 'leap', wind: 'kpLeapW', pose: 'kpLeap' },
  taDLash: { l: 'Tail Lash', h: 'low', su: 12, ac: 10, rc: 13, g: -7, ht: 'hit:launch', a: [10, 128, 0, 40], dm: 76, tr: 250, go: 'dash', wind: 'kpSlideW', pose: 'kpSlide' },
  taDHook: { l: 'Hellfire Geyser', h: 'mid', su: 14, ac: 10, rc: 15, g: -6, ht: 'hit:launch', a: [60, 120, 0, 170], dm: 78, go: 'none', wind: 'kpGeyserCastW', pose: 'kpGeyserCast' },
  taDWhip: { l: 'Tail Whip', h: 'mid', su: 16, ac: 10, rc: 15, g: -6, ht: 'hit:kd', a: [30, 410, 72, 140], dm: 80, go: 'none', wind: 'kpCannonW', pose: 'kpCannon' },
};
for (const [id, e] of Object.entries(TAF)) { const d = specSeqDef({ nm: e.l, hits: [{ l: e.l, h: e.h, su: e.su, ac: e.ac, rc: e.rc, g: e.g, ht: e.ht, a: e.a, dm: e.dm, tr: e.tr, cx: e.ht === 'hit:kd' ? null : 'super' }] }, { go: e.go, goPose: e.wind, winds: [e.wind], poses: [e.pose] }, { owner: 'salary' });
  if (e.armor) d.armor = [1, e.su - 1 + e.ac]; KSEQ[id] = d; SPEC.salary.ids.add(id); SPEC.salary.HT[e.l] = e.h; }
// the devil's hellfire: a blow that lands sets them burning for 3 s (1 HP every 0.3 s; it never kills) — his answer to Kappa's poison
const TA_BURN = { t: 180, every: 18 };
{ const base = applyHit; applyHit = function (a, d) { const r = base.apply(this, arguments);
  if (r === 'hit' && a && d && a !== d && a.key === 'salary' && a.taMode === 'devil' && d.hp > 1) { if (!(d.taBurnT > 0)) popText(d.x, GROUND - d.y - 190, L('BURNING!', '炎上！'), '255,120,60'); d.taBurnT = TA_BURN.t; }
  return r; }; }
{ const base = update; update = function (f) { if (f && f.taBurnT > 0) { if (game.phase !== 'fight' || f.ko) f.taBurnT = 0; else { f.taBurnT--; if (f.taBurnT % TA_BURN.every === 0 && f.hp > 1 && !(typeof cbRoom === 'function' && ['hitstun', 'knock', 'down'].includes(f.state) && cbRoom(f) <= 0)) f.hp = Math.max(1, f.hp - 1);
      if (globalT % 5 === 0) parts.push({ type: 'aura', x: f.x + rnd(-16, 16), y: GROUND - f.y - rnd(10, 150), vx: 0, vy: -rnd(0.6, 1.4), life: 18, max: 18, r: rnd(2, 3.5), col: '255,110,50' }); } }
  return base.apply(this, arguments); }; }
const TA_FORM_SP = { angel: { fP: 'taAJab', fPH: 'taAFist', fK: 'taAGlide', fKH: 'taAAscend', bP: 'saBless', bPH: 'taAngelCall', bK: 'taAngelRush', bKH: 'taDevilCall' },
  devil: { fP: 'taDLunge', fPH: 'taDMaul', fK: 'taDLash', fKH: 'taDHook', bP: 'sdBeckon', bPH: 'taAngelCall', bK: 'sdChainB', bKH: 'taDevilCall' } };
function taLookCh(kind) { if (TA_LOOK[kind] && TA_LOOK[kind].__base === CHARS.salary) return TA_LOOK[kind]; const src = kind === 'angel' ? ANGEL_CH : DEVIL_CH;
  return TA_LOOK[kind] = { ...CHARS.salary, __base: CHARS.salary, possess: src.possess, idle: src.idle, crouchPose: src.crouchPose, auraCol: src.auraCol, fxCol: src.fxCol, hitFx: src.hitFx, meterCol: src.meterCol,
    sp: TA_FORM_SP[kind] }; } // (possessed: his normals stay his designed ones; the techniques are the form's own)
// the possessed forms' air techniques: → → + I and ← ← + K in the air
{ const ah = (l, ht, a, su) => ({ l, h: 'mid', su, ac: 4, rc: 24, g: null, ht, a, dm: 70 });
  KSEQ.taAHalo = specSeqDef({ nm: 'Halo Smash', hits: [ah('Halo Smash', 'hit:kd', [10, 130, 0, 200], 12)] }, { go: 'air', air: 'swoop', floor: true, winds: ['taAirW'], poses: ['palm'] }, { owner: 'salary' });
  KSEQ.taAWing = specSeqDef({ nm: 'Wing Dive', hits: [ah('Wing Dive', 'hit:bounce', [-10, 110, 0, 200], 12)] }, { go: 'air', air: 'dive', floor: true, winds: ['taAirW'], poses: ['highKick'] }, { owner: 'salary' });
  KSEQ.taDPounce = specSeqDef({ nm: 'Claw Plunge', hits: [ah('Claw Plunge', 'hit:kd', [10, 130, 0, 200], 12)] }, { go: 'air', air: 'swoop', floor: true, winds: ['taAirW'], poses: ['kAirClaw'] }, { owner: 'salary' });
  KSEQ.taDDive = specSeqDef({ nm: 'Hellfire Dive', hits: [ah('Hellfire Dive', 'hit:bounce', [-10, 110, 0, 200], 12)] }, { go: 'air', air: 'dive', floor: true, winds: ['taAirW'], poses: ['highKick'] }, { owner: 'salary' });
  for (const id of ['taAHalo', 'taAWing', 'taDPounce', 'taDDive']) { SPEC.salary.ids.add(id); SPEC.salary.HT[KSEQ[id].label || id] = 'mid'; }
  for (const l of ['Halo Smash', 'Wing Dive', 'Claw Plunge', 'Hellfire Dive']) SPEC.salary.HT[l] = 'mid'; }
{ const base = kuroAirTechId; kuroAirTechId = function (f, inp) { if (f.key === 'salary' && f.taMode && !inp.sup) { const A = f.taMode === 'angel';
    if (inp.ff && inp.btn === 'hp') return A ? 'taAHalo' : 'taDPounce'; if (inp.bb && inp.btn === 'hk') return A ? 'taAWing' : 'taDDive'; }
  return base.apply(this, arguments); }; }
// the animation of a possessed blow: the angel's light and feathers, the devil's claw marks and hellfire — at the strike, and a trail through the run-up
function taFormFx(f, mv) { const d = f.facing, hb = mv.hitbox; if (!hb) return; const x = f.x + d * Math.min(hb[1], 170) * 0.8, y = GROUND - f.y - (hb[2] + hb[3]) / 2, A = f.taMode === 'angel';
  if (A) { parts.push({ type: 'ring', x, y, r: 8, vr: 6, life: 14, max: 14, col: '255,235,160' }); for (let i = 0; i < 7; i++) parts.push({ type: 'spark', x: x + rnd(-14, 14), y: y + rnd(-14, 14), vx: d * rnd(0, 4) + rnd(-2, 2), vy: rnd(-3, 1), life: 18, max: 18, col: '255,244,190' }); if (/Ascension/.test(mv.label || '')) parts.push({ type: 'lbeam', x: f.x + d * 60, w: 26, life: 12, max: 12 }); sfx('rise'); }
  else { for (const r of [-0.5, 0, 0.5]) parts.push({ type: 'slashx', x, y: y + r * 22, r: 34, life: 9, max: 9, col: '255,80,50', rot: -0.7 + r * 0.4 }); for (let i = 0; i < 8; i++) parts.push({ type: 'spark', x: x + rnd(-14, 14), y: y + rnd(-12, 12), vx: d * rnd(0, 4), vy: -rnd(0, 3), life: 16, max: 16, col: '255,130,60' }); sfx('flame'); }
  game.shake = Math.max(game.shake, 2); }
{ const base = update; update = function (f) { const r = base.apply(this, arguments);
  if (f && f.key === 'salary' && f.taMode && f.state === 'attack' && f.move && !f.move.super) { const mv = f.move;
    if (mv.hitbox && !mv.taFormFx && f.mf >= (mv.startup || 0)) { mv.taFormFx = true; taFormFx(f, mv); }
    else if (!mv.taFormFx && f.mf > 2 && f.mf % 3 === 0 && f.mf < (mv.startup || 0)) parts.push({ type: 'aura', x: f.x - f.facing * rnd(6, 26), y: GROUND - f.y - rnd(20, 150), vx: -f.facing * rnd(0.5, 1.5), vy: f.taMode === 'angel' ? -rnd(0.4, 1) : rnd(-0.6, 0.2), life: 16, max: 16, r: rnd(2, 3.5), col: f.taMode === 'angel' ? '255,240,190' : '255,100,50' }); }
  return r; }; }
function taStartMode(f, kind) { f.taMode = kind; f.taModeT = TA_MODE.t; f.ch = taLookCh(kind);
  popText(f.x, GROUND - f.y - 200, kind === 'angel' ? L('ANGEL POSSESSION!', '天使憑依！') : L('DEVIL POSSESSION!', '悪魔憑依！'), kind === 'angel' ? '255,230,150' : '255,90,70');
  for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8; parts.push({ type: 'spark', x: f.x, y: GROUND - f.y - 110, vx: Math.cos(an) * 6, vy: Math.sin(an) * 6, life: 18, max: 18, col: kind === 'angel' ? '255,240,190' : '255,90,60' }); }
  parts.push({ type: 'ring', x: f.x, y: GROUND - f.y - 110, r: 10, vr: 8, life: 18, max: 18, col: kind === 'angel' ? '255,230,150' : '255,90,70' }); sfx(kind === 'angel' ? 'super' : 'ko'); }
{ const base = startPossession; startPossession = function (f, kind) { if (f && f.key === 'salary' && isSpec(f) && (kind === 'angel' || kind === 'devil')) return taStartMode(f, kind); return base.apply(this, arguments); }; }
{ const base = specialMove; specialMove = function (id) { if (id === 'taAngelCall' || id === 'taDevilCall') { const mv = base.call(this, id === 'taAngelCall' ? 'smAngel' : 'smDevil'); if (mv) { const os = mv.onStart; mv.onStart = function (f) { if (os) os.apply(this, arguments); if (f.move) f.move.toDouble = false; }; /* (no double possession: the other spirit replaces this one) */ mv.id = id; mv.label = id === 'taAngelCall' ? 'Angel Possession' : 'Devil Possession'; } return mv; } const mv = base.apply(this, arguments); const SU = { saBless: 18, sdBeckon: 18, sdDrain: 22, sdChainB: 20 }; if (mv && SU[id] && mv.startup < SU[id]) mv.startup = SU[id]; /* (the form's utility moves are no longer instant) */ return mv; }; }
{ const base = update; update = function (f, o, inp) {
  if (f && f.key === 'salary' && isSpec(f)) {
    // a call needs no MP (only the cooldown), and a mode already on is not called again
    // (the calls: ← ← + U the angel, ← ← + J the devil; once possessed, the other one is called by the form's own command — ← ← + K in the angel, ← ← + I in the devil)
    if (f.taModeT > 0) { f.taModeT--; if (f.ko || game.phase !== 'fight') { f.taModeT = 0; }
      if (f.taModeT <= 0) { f.taMode = null; f.ch = CHARS.salary; popText(f.x, GROUND - f.y - 190, L('POSSESSION ENDS', '憑依終了'), '200,200,210'); }
      else { if (f.taMode === 'angel' && !['blockstun', 'gbreak'].includes(f.state)) { f.guard = Math.min(100, f.guard + TA_MODE.aRefill); f.guardIdle = Math.max(f.guardIdle || 0, 46); }
        if (globalT % 7 === 0) parts.push({ type: 'aura', x: f.x + rnd(-20, 20), y: GROUND - f.y - rnd(0, 150), vx: 0, vy: f.taMode === 'angel' ? -rnd(0.5, 1.2) : rnd(0.3, 0.9), life: 20, max: 20, r: rnd(2, 3.5), col: f.taMode === 'angel' ? '255,240,190' : '255,90,60' }); } } }
  return base.apply(this, arguments); }; }
{ const base = guardCost; guardCost = function (a, d, h, big) { const r = base.apply(this, arguments); return d && d.key === 'salary' && d.taMode === 'angel' ? r * TA_MODE.aGuard : r; }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  if (h && h.dmg) { let k = 1; if (a && a.key === 'salary' && a.taMode) k *= a.taMode === 'angel' ? TA_MODE.aDealt : TA_MODE.dDealt; else if (a && a.key === 'salary' && isSpec(a) && !(a.kAwake > 0) && !h.superHit && !(a.move && a.move.super)) k *= TA_MODE.nDealt; if (d && d.key === 'salary' && d.taMode) k *= d.taMode === 'angel' ? TA_MODE.aTaken : TA_MODE.dTaken;
    if (k !== 1) arguments[2] = h = { ...h, dmg: Math.max(1, Math.round(h.dmg * k)) }; }
  const mv = a && a.key === 'salary' && a.taMode && a.state === 'attack' && a.move;
  if (mv && a.taMode === 'devil' && !mv.taDev && mv.blockAdv != null && mv.blockAdv < 0) { mv.taDev = true; mv.blockAdv = mv.advBlock = Math.min(0, mv.blockAdv + TA_MODE.dAdv); }
  const r = base.apply(this, arguments);
  if (mv && a.taMode === 'angel' && (r === 'hit' || r === 'block') && !mv.super && a.hp > 0 && a.hp < 1000 && !(h && h.noDmg)) { a.hp = Math.min(1000, a.hp + (r === 'hit' ? TA_MODE.aHealHit : TA_MODE.aHealGuard)); a.healT = 40; popText(a.x, GROUND - a.y - 210, '+' + (r === 'hit' ? TA_MODE.aHealHit : TA_MODE.aHealGuard), '170,255,190'); } // (1.7.16, owner: the angel mends him with every blow: a small heal on a guard, a larger one on a hit)
  return r; }; }

// ---------- possession, remade: instant, one spirit at a time, a cooldown, and the combo's lift and bounce count starting again ----------
// The call takes almost no time (3 frames to start, 3 to recover) and can cancel out of a blow's recovery, so a combo goes straight on after it.
// Only one spirit at a time: calling the other one replaces it. After a possession ends (and a few seconds after each call) he must wait TA_MODE.cd frames to call again.
// A possession during a combo starts the lift and bounce count again (see taStartMode below): his limit is one lift and one bounce for each form.
TA_MODE.cd = 0; // (owner: no cooldowns)
const TA_CALLS = 2;
function taLetGo(f) { f.move = null; f.pre = 0; f.atkCD = 0; f.recBuf = null; setState(f, f.y > 0 ? 'jump' : 'stand');
  const q = other(f); if (q && q.state === 'blockstun') q.stun = Math.min(q.stun, q.st + 1); } // (out of a guarded blow both are free at the same time, or he could press on for ever)
function taCallMove(id) { const angel = id === 'taAngelCall', kind = angel ? 'angel' : 'devil';
  return { id, label: angel ? 'Angel Possession' : 'Devil Possession', startup: 3, active: 1, recovery: 3, wind: angel ? 'saPray' : 'sdIdle', pose: 'sArch', aura: true, selfMove: true, noGuardLag: true, framesDone: true, antiDone: true, fmDone: true, taCall: true, hitbox: null, dmg: 0,
    onFrame(f, o, mf) { f.vx = 0; if (mf === 1) { f.taFree = true; if (f.taMode === kind) popText(f.x, GROUND - f.y - 200, L('ALREADY POSSESSED', 'すでに憑依中'), '200,200,210');
        else if (f.taCD > 0 && !(f.taMode && o && o.hp > 0 && ['hitstun', 'knock', 'stunned', 'blockstun'].includes(o.state) && (o.combo || 0) >= 1)) popText(f.x, GROUND - f.y - 200, L('COOLDOWN', 'クールダウン中'), '200,200,210');
        else { startPossession(f, kind); f.taCD = Math.max(f.taCD || 0, TA_MODE.cd); } } } }; }
{ const base = specialMove; specialMove = function (id) { if (id === 'taAngelCall' || id === 'taDevilCall') return taCallMove(id); return base.apply(this, arguments); }; }
// 1.8.4 (owner: 'no lag after possession'): the call is over the moment the spirit is in him (it held him 12 frames and lost a button pressed in the first ones)
{ const base = update; update = function (f, o, inp) {
  if (f && f.key === 'salary') { // (a button pressed during the call comes out as soon as he is free)
    if (f.state === 'attack' && f.move && f.move.taCall) { if (inp && inp.btn) f.taNext = { ...inp }; }
    else if (f.taNext) { if (f.state === 'stand' && !(inp && inp.btn)) arguments[2] = inp = { ...inp, ...f.taNext, h: inp ? inp.h : 0 }; f.taNext = null; } }
  const r = base.apply(this, arguments);
  if (f && f.taFree) { f.taFree = false; if (f.state === 'attack' && f.move && f.move.taCall) taLetGo(f); }
  return r; }; }
{ const base = taStartMode; taStartMode = function (f, kind) { const r = base.apply(this, arguments), o = other(f);
    if (o && o !== f && o.hp > 0 && ['hitstun', 'knock', 'stunned', 'down', 'blockstun'].includes(o.state) && (o.combo || 0) >= 1 && (o.taCalls = (o.taCalls || 0) + 1) <= TA_CALLS) { // a change of form in the combo: the lift and bounce count starts again (1.8.4: twice in one combo at most, or it never ended)
      o.rises = ''; o.ups = 0; o.bounces = 0; o.extendBonus = 0; o.jugSpent = false; o.airT = 0; o.loopGuard = 0; o.mBounced = false; o.relaunched = false; o.relaunchN = 0; o.kRelaunch = false; o.jug = 0; o.jugMoves = 0; o.kAllowUp = false; o.kRose = false; o.liftT = globalT;
      if (o.state === 'knock' && (o.juggle || !o.abDown)) o.juggle = true; popText(o.x, GROUND - o.y - 215, L('COUNT RESET!', '上限リセット！'), '255,235,170'); }
    return r; }; }
// Tanaka's combos allow one lift and one bounce at a time (liftMax / bounceMax in state.js); rAll keeps the whole combo's lifts and bounces for the sample check
{ const base = applyHit; applyHit = function (a, d) { if (a && d && a !== d && a.key === 'salary' && isSpec(a)) { d.taCapOn = true; if (['stand', 'walk', 'crouch', 'guard', 'jump', 'dash', 'attack', 'blockstun'].includes(d.state)) d.taCalls = 0; } return base.apply(this, arguments); }; }
{ const base = registerRise; registerRise = function (d, kind) { const n0 = (d.rises || '').length, r = base.apply(this, arguments); if (!r && (d.rises || '').length > n0) d.rAll = (d.rAll || '') + kind; return r; }; }
{ const base = update; update = function (f, o, inp) {
  if (f && f.key === 'salary' && isSpec(f)) {
    if (f.taCD > 0 && !f.taMode) f.taCD--; /* (the cooldown only runs while no spirit is in him: it starts when the possession ends) */
    if (f.taModeT === 1) f.taCD = Math.max(f.taCD || 0, TA_MODE.cd); // (the possession is about to end: the cooldown starts now)
    // the call cancels out of a blow's recovery (or right after it hits): the combo goes on
    const id = inp && inp.bb && !inp.sup && !(f.kAwake > 0) ? (inp.btn === 'hp' ? 'taAngelCall' : inp.btn === 'hk' ? 'taDevilCall' : null) : null;
    if (id && f.state === 'attack' && f.move && f.move.startup < 900 && !f.move.taCall && !f.move.kTackle && !f.move.super && !f.taCallNow && !ptPaid(f) && (f.mf > f.move.startup + (f.move.active || 0) || (f.hitConnected && f.mf > f.move.startup))) {
      f.taCallNow = true; const kd = id === 'taAngelCall' ? 'angel' : 'devil'; f.serial = ++serial; const chg = f.taMode !== kd, q = other(f); taLetGo(f); if (chg) startPossession(f, kd); if (chg && f.y > 0 && q && (q.combo || 0) >= 1 && (q.taCalls || 0) <= TA_CALLS) f.airAttacked = false; /* (in the air he may strike once more) */ arguments[2] = inp = { ...inp, btn: null, bb: false }; } // (1.8.4, owner: no start-up and no recovery in a combo: he changes on the spot and is free on that very frame)
    if (!inp || !inp.bb) f.taCallNow = false; }
  return base.apply(this, arguments); }; }

// ---------- heights and anti-airs (the same rules as the other fighters: 上段 is ducked, 頭上段 beats a crouch guard, 対空 has armour against a jump-in) ----------
Object.assign(SPEC.salary.HT, { 'Heaven’s Gaze': 'ovh' }); // (1.7.7: the angel's overhead)
Object.assign(SPEC.salary.HT, { 'Overtime Uppercut': 'high', 'Necktie Flick': 'high', 'Business Card Jab': 'high', 'Briefcase Smash': 'ovh', 'Savage Maul': 'ovh', 'Hellfire Geyser': 'mid', 'Tail Whip': 'high' });

// a new demo or round starts with no cooldown (the fighters are reused between demos)
{ const base = setupDemo; setupDemo = function () { const r = base.apply(this, arguments); for (const f of fighters) if (f) { f.taCD = 0; f.rAll = ''; f.taCapOn = false; f.taRecLeft = 0; f.mBounced = false; f.relaunched = false; f.kRelaunch = false; f.kJug = false; f.kSkipLandB = false; f.bounceOnLand = false; f.jug = 0; f.jugMoves = 0; f.kJugN = 0; } return r; }; }
{ const base = resetPositions; resetPositions = function () { const r = base.apply(this, arguments); for (const f of fighters) if (f && f.key === 'salary') { f.taCD = 0; if (f.taMode && isSpec(f)) f.ch = CHARS.salary; f.taMode = null; f.taModeT = 0; f.taRecLeft = 0; } return r; }; } // (1.7.16, owner: R in training resets his possession cooldown (and any form) too)
{ const base = startRound; startRound = function () { const r = base.apply(this, arguments); for (const f of fighters) if (f) { f.taCD = 0; f.rAll = ''; f.taCapOn = false; f.taRecLeft = 0; } return r; }; }

// ---------- the angel's and the devil's own normals and strings (the possessed forms no longer borrow the office worker's) ----------
// angel: light, quick and long; clean tags and safe pokes, a halo for a launcher. devil: heavy and close; claws, tail and horns, every one it lands hurts more
const TAN_F = {
  angel: {
    U: { l: 'Feather Flick', h: 'high', su: 12, ac: 3, rc: 10, g: -1, ht: 5, dm: 26, pose: 'straight', wind: 'taCardW', box: [20, 91, 86, 120], foot: ['scurry', 16], fx: 'spark', cx: 'tech' },
    I: { l: 'Halo Swing', h: 'mid', su: 19, ac: 6, rc: 18, g: -9, ht: null, dm: 58, pose: 'palm', wind: 'palmW', box: [15, 90, 70, 150], foot: ['plant'], fx: 'rise', cx: 'tech', set: { kd: true } },
    J: { l: 'Pilgrim Step', h: 'low', su: 15, ac: 3, rc: 12, g: -4, ht: 3, dm: 36, pose: 'taShin', wind: 'taShinW', box: [15, 74, 0, 45], foot: ['step', 16], fx: 'kick', cx: 'tech' },
    K: { l: 'Wing Gust', h: 'mid', su: 22, ac: 5, rc: 17, g: -10, ht: 1, dm: 62, pose: 'blast', wind: 'taShoveW', box: [20, 88, 60, 130], foot: ['lunge', 22], fx: 'bump', cx: 'tech' },
    dU: { l: 'Quill Prick', h: 'mid', su: 13, ac: 3, rc: 10, g: -2, ht: 4, dm: 22, pose: 'taPen', wind: 'taPenW', box: [15, 105, 50, 80], foot: ['step', 12], fx: 'spark', cx: 'tech' },
    dI: { l: 'Rising Halo', h: 'high', su: 18, ac: 4, rc: 19, g: -15, ht: 'launch', dm: 78, pose: 'taRiseHi', wind: 'taPromoW', box: [10, 62, 70, 195], foot: ['step', 16], fx: 'rise', cx: 'tech' },
    dJ: { l: 'Sandal Sweep', h: 'low', su: 14, ac: 3, rc: 12, g: -5, ht: 3, dm: 34, pose: 'taSlide', wind: 'taSlideW', box: [10, 79, 0, 40], foot: ['step', 12], fx: 'dust', cx: 'tech' },
    dK: { l: 'Wing Sweep', h: 'low', su: 19, ac: 4, rc: 18, g: -12, ht: null, dm: 68, pose: 'taSweep', wind: 'taSweepW', box: [10, 102, 0, 45], foot: ['step', 16], fx: 'dust', cx: 'tech', set: { kd: true } },
  },
  devil: {
    U: { l: 'Claw Swipe', h: 'high', su: 14, ac: 3, rc: 12, g: -3, ht: 3, dm: 34, pose: 'hook', wind: 'hookW', box: [15, 91, 80, 125], foot: ['step', 14], fx: 'paper', cx: 'tech' },
    I: { l: 'Hell Hook', h: 'mid', su: 21, ac: 5, rc: 20, g: -12, ht: null, dm: 72, pose: 'hook', wind: 'hookW', box: [15, 91, 75, 125], foot: ['plant'], fx: 'case', cx: 'tech', set: { kd: true } },
    J: { l: 'Tail Trip', h: 'low', su: 17, ac: 3, rc: 15, g: -7, ht: 1, dm: 46, pose: 'lowKick', wind: 'kickW', box: [15, 75, 0, 40], foot: ['step', 14], fx: 'kick', cx: 'tech' },
    K: { l: 'Horn Charge', h: 'mid', su: 20, ac: 4, rc: 17, g: -9, ht: 1, dm: 76, pose: 'kpFrenzy', wind: 'kpFrenzyW', box: [0, 86, 55, 125], foot: ['lunge', 26], fx: 'bump', cx: 'tech' },
    dU: { l: 'Fork Jab', h: 'mid', su: 14, ac: 3, rc: 10, g: -1, ht: 4, dm: 28, pose: 'taPen', wind: 'taPenW', box: [15, 100, 50, 80], foot: ['step', 12], fx: 'spark', cx: 'tech' },
    dI: { l: 'Pitchfork Rise', h: 'high', su: 20, ac: 4, rc: 22, g: -17, ht: 'launch', dm: 88, pose: 'taRiseHi', wind: 'taPromoW', box: [10, 60, 70, 200], foot: ['step', 16], fx: 'rise', cx: 'tech' },
    dJ: { l: 'Cloven Stomp', h: 'low', su: 16, ac: 3, rc: 14, g: -6, ht: 3, dm: 42, pose: 'taHeel', wind: 'taHeelW', box: [10, 66, 0, 40], foot: ['step', 12], fx: 'dust', cx: 'tech' },
    dK: { l: 'Tail Sweep', h: 'low', su: 21, ac: 4, rc: 20, g: -14, ht: null, dm: 78, pose: 'taSweep', wind: 'taSweepW', box: [10, 97, 0, 45], foot: ['step', 16], fx: 'dust', cx: 'tech', set: { kd: true } },
  } };
const TAS_F = {
  angel: { s2: { ...TAS.s2, l: 'Wing Brush', dm: 12, h: 'high' }, s3: { ...TAS.s3, l: 'Halo Tap', dm: 13 }, s4: { ...TAS.s4, l: 'Blessed Nudge', dm: 14 }, sF: { ...TAS.sF, l: 'Heaven’s Push', dm: 74 }, sL: { ...TAS.sL, l: 'Ascension Uppercut', dm: 72 }, sE: { ...TAS.sE, l: 'Seraph Dash', dm: 76 }, sl2: { ...TAS.sl2, l: 'Sandal Stomp', dm: 13 }, slE: { ...TAS.slE, l: 'Wing Sweep Finish', dm: 76 } },
  devil: { s2: { ...TAS.s2, l: 'Claw Rake', dm: 16, h: 'high' }, s3: { ...TAS.s3, l: 'Horn Bump', dm: 17 }, s4: { ...TAS.s4, l: 'Tail Slap', dm: 18 }, sF: { ...TAS.sF, l: 'Hell’s Shove', dm: 92 }, sL: { ...TAS.sL, l: 'Pitchfork Uppercut', dm: 86 }, sE: { ...TAS.sE, l: 'Inferno Dash', dm: 92 }, sl2: { ...TAS.sl2, l: 'Hoof Stomp', dm: 17 }, slE: { ...TAS.slE, l: 'Tail Sweep Finish', dm: 92 } } };
for (const t of [TAN_F.angel, TAN_F.devil, TAS_F.angel, TAS_F.devil]) for (const e of Object.values(t)) SPEC.salary.HT[e.l] = e.h;

// ---------- the angel's mending: recoverable damage (angel possession and Overtime) ----------
// Every blow that lands on him while the angel is in him (or while Overtime lasts) is damage he can win back: a moment after it, it flows back into him — but only the LATEST blow's
// damage: the next hit replaces what was left to recover. (A guarded blow costs nothing, so there is nothing to recover.)
const TA_REC = { delay: 26, frames: 90 };
const taHealing = f => !!(f && f.key === 'salary' && isSpec(f) && (f.taMode === 'angel' || f.kAwake > 0));
{ const base = applyHit; applyHit = function (a, d) { const hp0 = d ? d.hp : 0, r = base.apply(this, arguments);
    if (d && a && a !== d && taHealing(d) && d.hp > 0 && d.hp < hp0) { d.taRec = hp0 - d.hp; d.taRecLeft = d.taRec; d.taRecT = TA_REC.delay; }
    return r; }; }
{ const base = update; update = function (f) {
    if (f && f.key === 'salary' && isSpec(f)) {
      if (f.kAwake > 0 && f.taMode) { f.taMode = null; f.taModeT = 0; f.ch = CHARS.salary; } // (Overtime: he is himself again, with both of them)
      if (!taHealing(f) || f.ko || game.phase !== 'fight') f.taRecLeft = 0;
      else if (f.taRecLeft > 0) { const hurt = ['hitstun', 'knock', 'stunned', 'down', 'getup', 'dizzy', 'slashed'].includes(f.state);
        if (f.taRecT > 0) f.taRecT--; else if (!hurt) { const h = Math.min(f.taRecLeft, f.taRec / TA_REC.frames); f.hp = Math.min(1000, f.hp + h); f.taRecLeft -= h;
          if (globalT % 4 === 0) parts.push({ type: 'spark', x: f.x + rnd(-18, 18), y: GROUND - f.y - rnd(20, 160), vx: 0, vy: -rnd(0.8, 1.8), life: 22, max: 22, col: '170,255,190' });
          if (f.taRecLeft <= 0.01) { f.taRecLeft = 0; popText(f.x, GROUND - f.y - 200, '+' + Math.round(f.taRec) + L(' RECOVERED', ' 回復'), '170,255,190'); } } } }
    return base.apply(this, arguments); }; }

// ---------- the look of the forms: the angel's halo and wings, the devil's horns, tail and bat wings; Overtime wears all of them ----------
function taDrawWing(X, Y, d, s, kind, flap, big, rot) { // local +x points backwards, +y down
  ctx.save(); ctx.translate(X, Y); ctx.scale(-d * s * big, s * big); ctx.rotate(rot || 0);
  if (kind === 'angel') { for (let i = 0; i < 7; i++) { const ang = (-0.95 + i * 0.2) + flap * (0.2 + i * 0.03), len = 62 - Math.abs(i - 2) * 5; ctx.save(); ctx.rotate(ang); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(len * 0.5, -11, len, 0); ctx.quadraticCurveTo(len * 0.5, 11, 0, 0); ctx.fillStyle = 'rgba(255,255,248,.92)'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(235,200,110,.9)'; ctx.stroke(); ctx.restore(); } }
  else { const a = flap * 0.35; ctx.rotate(a); const pts = [[0, 4], [30, -42], [82, -34], [68, -16], [80, -2], [60, 6], [64, 24], [34, 18], [0, 12]]; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = 'rgba(96,14,30,.94)'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = 'rgba(40,6,14,1)'; ctx.stroke();
    ctx.beginPath(); for (const p of [[82, -34], [80, -2], [64, 24]]) { ctx.moveTo(30, -42); ctx.lineTo(p[0], p[1]); } ctx.stroke(); }
  ctx.restore(); }
function taDrawBody(f, look) { // look: 'angel', 'devil' or 'both'
  const s = f.ch.scale || 1, d = f.facing, X = f.x + (f.animDX || 0), B = GROUND - f.y, cr = f.state === 'crouch' || (f.taMode === 'devil' && f.kAwake <= 0 && f.state !== 'attack' && f.state !== 'jump') ? 0.74 : 1, flap = Math.sin(globalT * 0.16), fade = look === 'both' ? Math.min(1, (f.kAwake || 0) / 40) : 1, sh = B - 104 * s * cr;
  ctx.save(); ctx.globalAlpha = fade;
  // (a possessed Tanaka is already drawn with the angel's light wings and halo, or the devil's tail and horns, by drawSalary: only the devil's bat wings are added here.
  //  Overtime has none of it, so it draws everything: the halo and an angel wing swept up, the horns, the tail and a bat wing swept down — never on top of each other)
  const both = look === 'both';
  if (look === 'angel') { ctx.restore(); return; }
  if (both) taDrawWing(X - d * 5 * s, sh - 6 * s, d, s, 'angel', flap, 0.95, -0.32);
  taDrawWing(X - d * 5 * s, sh + (both ? 10 : 0) * s, d, s, 'devil', -flap, both ? 0.72 : 0.9, both ? 0.5 : 0);
  if (both) { // the tail: from the hip, out behind and low, with a spade
    const hx = X - d * 8 * s, hy = B - 62 * s * cr, sw = Math.sin(globalT * 0.12) * 9 * s; ctx.lineWidth = 4 * s; ctx.strokeStyle = 'rgba(120,16,30,1)'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.bezierCurveTo(hx - d * 30 * s, hy + 18 * s, hx - d * 56 * s, hy + 8 * s + sw, hx - d * 64 * s, hy - 24 * s + sw); ctx.stroke();
    const tx = hx - d * 64 * s, ty = hy - 24 * s + sw; ctx.fillStyle = 'rgba(150,20,36,1)'; ctx.beginPath(); ctx.moveTo(tx, ty - 12 * s); ctx.lineTo(tx - 8 * s, ty + 4 * s); ctx.lineTo(tx + 8 * s, ty + 4 * s); ctx.closePath(); ctx.fill();
    const hy2 = B - 130 * s * cr; ctx.fillStyle = 'rgba(150,20,36,1)'; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(X + sx * 6 * s, hy2); ctx.quadraticCurveTo(X + sx * 14 * s, hy2 - 8 * s, X + sx * 11 * s, hy2 - 24 * s); ctx.quadraticCurveTo(X + sx * 5 * s, hy2 - 10 * s, X + sx * 1 * s, hy2 - 2 * s); ctx.closePath(); ctx.fill(); }
    const Y = B - 152 * s * cr; ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,225,120,.9)'; ctx.beginPath(); ctx.ellipse(X, Y, 22 * s, 6 * s, 0, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(255,215,110,.2)'; ctx.stroke(); }
  ctx.restore(); }
{ const base = drawFighter; drawFighter = function (f) { const r = base.apply(this, arguments);
    if (f && f.key === 'salary' && isSpec(f) && !f.hidden && !f.ko) { const look = f.kAwake > 0 ? 'both' : f.taMode; if (look) taDrawBody(f, look); }
    return r; }; }

// ---------- the forms' own jump attacks: poses of their own (the angel spread and light, the devil hunched and clawing) ----------
Object.assign(POSES, {
  taAnP0: P(-8, 150, 120, 150, 120, 50, 20, 50, 10), taAnK0: P(-12, 120, 150, 100, 140, 110, 10, 30, -20), taAnP1: P(10, 100, 100, 160, 160, 40, 10, 20, -10), taAnK1: P(20, 150, 160, 120, 150, 120, 60, 10, -30),
  taDvP0: P(30, 80, 70, 70, 60, 60, 20, 30, -30), taDvK0: P(24, 60, 40, 90, 100, 90, 0, 40, -40), taDvP1: P(40, 150, 120, 140, 110, 40, 0, 30, -20), taDvK1: P(30, 30, 20, 40, 30, 130, 40, 20, -30) });
Object.assign(TAA_F.angel.p0, { pose: 'taAnP0' }); Object.assign(TAA_F.angel.k0, { pose: 'taAnK0' }); Object.assign(TAA_F.angel.p1, { pose: 'taAnP1' }); Object.assign(TAA_F.angel.k1, { pose: 'taAnK1' });
Object.assign(TAA_F.devil.p0, { pose: 'taDvP0' }); Object.assign(TAA_F.devil.k0, { pose: 'taDvK0' }); Object.assign(TAA_F.devil.p1, { pose: 'taDvP1' }); Object.assign(TAA_F.devil.k1, { pose: 'taDvK1' });
// and a trail through every blow of a form: the angel's golden light and feathers, the devil's red claw marks and sparks, from the strike's first frame to its last
{ const base = update; update = function (f) { const r = base.apply(this, arguments);
    if (f && f.key === 'salary' && isSpec(f) && f.taMode && f.state === 'attack' && f.move && f.move.hitbox && !f.move.super && f.mf >= (f.move.startup || 0) - 1 && f.mf <= (f.move.startup || 0) + (f.move.active || 0) + 3) {
      const hb = f.move.hitbox, d = f.facing, A = f.taMode === 'angel', x = f.x + d * (hb[0] + hb[1]) / 2, y = GROUND - f.y - (hb[2] + hb[3]) / 2;
      if (A) { parts.push({ type: 'aura', x: x + rnd(-12, 12), y: y + rnd(-12, 12), vx: -d * rnd(0.5, 1.5), vy: -rnd(0.4, 1.2), life: 20, max: 20, r: rnd(3, 5), col: '255,235,150' }); if (f.mf % 3 === 0) parts.push({ type: 'spark', x, y, vx: -d * rnd(1, 3), vy: rnd(-2, 1), life: 22, max: 22, col: '255,255,235' }); }
      else { parts.push({ type: 'aura', x: x + rnd(-12, 12), y: y + rnd(-10, 10), vx: -d * rnd(0.5, 1.5), vy: rnd(-1.4, 0.4), life: 16, max: 16, r: rnd(3, 5), col: '255,80,40' }); if (f.mf % 2 === 0) parts.push({ type: 'slashx', x: x + rnd(-10, 10), y: y + rnd(-14, 14), r: 24, life: 6, max: 6, col: '255,60,40', rot: -0.7 + rnd(-0.3, 0.3) }); } }
    return r; }; }

// ---------- the possession gauge: what is on, how long is left, and when he can call again ----------
// under his MP bars, on the side away from his name: a form's time left while it lasts (gold for the angel, red for the devil); then the cooldown filling up; then "READY" once it is over
// (no MP needed); Overtime shows the same rule: the call is shut while it lasts.
{ const base = meterBar; meterBar = function (f, x, y, w, h, left) { const r = base.apply(this, arguments);
    if (!f || f.key !== 'salary' || !isSpec(f) || f.ko || game.phase === 'menu') return r;
    let txt, frac, col;
    if (f.kAwake > 0) { txt = L('OVERTIME: no calls', '残業中：憑依不可'); frac = f.kAwake / (f.kAwakeMax || 600); col = '255,235,170'; }
    else if (f.taMode) { const s = Math.ceil((f.taModeT || 0) / 60); txt = (f.taMode === 'angel' ? L('ANGEL ', '天使 ') : L('DEVIL ', '悪魔 ')) + s + L('s · swap in combos only', '秒 ・切替はコンボ中のみ'); frac = (f.taModeT || 0) / TA_MODE.t; col = f.taMode === 'angel' ? '255,230,150' : '255,90,70'; }
    else if (f.taCD > 0) { txt = L('POSSESS ', '憑依 ') + L('cooldown ', 'クールダウン ') + (f.taCD / 60).toFixed(1) + 's'; frac = 1 - f.taCD / TA_MODE.cd; col = '180,190,210'; }
    else { txt = L('POSSESS READY', '憑依 OK'); frac = 1; col = '150,255,170'; }
    const bw = 96, off = 56, bx = left ? x + w - bw - off : x + off, by = y + h + 9; // (off: clear of the round-win dots at the inner edge)
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(bx - 1, by - 1, bw + 2, 5); ctx.fillStyle = `rgba(${col},.9)`; const fw = bw * Math.max(0, Math.min(1, frac)); ctx.fillRect(left ? bx + bw - fw : bx, by, fw, 3);
    ctx.font = `10px ${HUD}`; ctx.textBaseline = 'top'; ctx.textAlign = left ? 'right' : 'left'; ctx.fillStyle = `rgb(${col})`; ctx.fillText(txt, left ? bx + bw : bx, by + 6); ctx.restore();
    return r; }; }

// ---------- the Hell Chain (devil ← ← + J): the chain is drawn and boxed as the same length, and out only when the blow is live ----------
// (It was drawn full length from frame 15 although it only becomes active at frame 21, and drawn in stage pixels while its box was scaled by his size: the box fell about 90 px short of the chain's tip.)
{ const base = specialMove; specialMove = function (id) { const mv = base.apply(this, arguments);
    if (id === 'saRay' && mv && !mv.taFixedRay) { mv.taFixedRay = true; mv.longRange = true; mv.hitbox = [30, 420, 88, 134]; mv.pre = 0; mv.startup = 10; mv.hitFrom = 9; mv.active = 10; mv.recovery = 13; mv.blockAdv = -10; mv.noGuardLag = true; /* (1.7.16: Heaven's Gaze comes out in 10F: it was 30F, -33 on guard) */ } // (Heaven's Gaze: the beam is drawn 420 long; the box was cut to the short-range cap and so fell about 100 px short of it)
    if (id === 'sdChainB' && mv && !mv.taFixedChain) { mv.taFixedChain = true; const s = CHARS.salary.scale || 1; mv.hitbox = [20, 312 / s, 70, 94]; mv.longRange = true; // (the whole chain, thin, at the height it is drawn: 82 px up)
      mv.drawFX = function (f, o) { const S = mv.startup, t = f.mf - (S - 5); if (t < 0 || f.mf > S + (mv.active || 6) + 10) return; const s0 = f.ch.scale, x0 = f.x + f.facing * 20 * s0, y0 = GROUND - f.y - 82 * s0;
        const held = o && (mv.pulled || (mv.grabT != null && !mv.broken)), len = Math.min(290, (t + 1) * 58), tip = held ? o.x : f.x + f.facing * len, ty = held ? GROUND - o.y - 80 : y0;
        ctx.save(); ctx.strokeStyle = '#3a1a1a'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.setLineDash([]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(tip, ty); ctx.stroke();
        ctx.strokeStyle = '#ff6a3a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(tip, ty); ctx.stroke(); ctx.fillStyle = '#8a1414'; ctx.beginPath(); ctx.moveTo(tip + f.facing * 22, ty); ctx.lineTo(tip, ty - 14); ctx.lineTo(tip, ty + 14); ctx.closePath(); ctx.fill(); ctx.restore(); }; }
    return mv; }; }

// ---------- Overtime: ← ← + I and ← ← + K are attacks, not possession calls ----------
// While Overtime lasts the angel and the devil are both in him already, so the two call commands become the two spirits' blows: ← ← + I the angel's Halo Burst (launches),
// ← ← + K the devil's Hell Claw (knocks down). They cancel and combo like his other techniques.
{ const mk = (id, e) => { KSEQ[id] = specSeqDef({ nm: e.l, hits: [{ l: e.l, h: e.h, su: e.su, ac: e.ac, rc: e.rc, g: e.g, ht: e.ht, a: e.a, dm: e.dm, tr: e.tr, cx: e.ht === 'hit:kd' ? null : 'super' }] }, { go: e.go, goPose: e.wind, winds: [e.wind], poses: [e.pose] }, { owner: 'salary' });
    if (e.armor) KSEQ[id].armor = [1, e.su - 1 + e.ac]; SPEC.salary.ids.add(id); SPEC.salary.HT[e.l] = e.h; };
  mk('taOtAngel', { l: 'Halo Burst', h: 'mid', su: 24, ac: 5, rc: 22, g: -14, ht: 'hit:launch', a: [10, 105, 60, 190], dm: 88, tr: 240, go: 'dash', wind: 'palmW', pose: 'palm', armor: 1 });
  mk('taOtDevil', { l: 'Hell Claw', h: 'mid', su: 22, ac: 5, rc: 20, g: -12, ht: 'hit:kd', a: [10, 100, 20, 150], dm: 80, tr: 260, go: 'dash', wind: 'kpFrenzyW', pose: 'kpFrenzy' }); }
{ const base = resolveSpecial; resolveSpecial = function (f, o, inp) { const sid = base.apply(this, arguments);
    if (f && f.key === 'salary' && isSpec(f) && f.kAwake > 0) { if (sid === 'taAngelCall') return 'taOtAngel'; if (sid === 'taDevilCall') return 'taOtDevil'; }
    return sid; }; }
