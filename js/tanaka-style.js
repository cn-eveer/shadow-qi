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
  k1: { l: 'Air Heel Kick', pose: 'taAirHeel', wind: 'taAirW', dm: 20, set: { hitbox: [0, 120, 0, 100] } },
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
  const key = (stance === 'c' ? 'd' : '') + NORMAL_KEY[kind + str], e = TAN[key]; return e ? taDress(mv, e, key) : mv; }; }
{ const base = chainMove; chainMove = function (id, f) { const mv = base.apply(this, arguments); if (!mv || f.key !== 'salary' || !isSpec(f)) return mv;
  const e = TAS[id]; if (e) { taDress(mv, e, id); mv.framesDone = false; } return mv; }; }
function taAir(mv, key, form) { const e = (form && TAA_F[form] && TAA_F[form][key]) || TAA[key]; if (!e) return mv; mv.label = e.l; mv.dmg = e.dm; mv.pose = e.pose; mv.wind = e.wind; mv.prePose = e.wind; Object.assign(mv, e.set); mv.poseFn = taPoseFn; mv.hitFrom = null; mv.antiDone = true; mv.taFixed = true; mv.lunge = null; mv.burst = null; mv.trail = null; mv.proj = null; mv.onFrame = null; return mv; }

// ---------- his techniques: each one hit (a sequence built like Aldric's), with a pose, a footwork and an effect of its own ----------
const TAQ = { // (the shots and the parries are listed too, for the move list and the CPU)
  taPaperCut: { l: 'Paper Cut Dash', h: 'high', su: 22, ac: 5, rc: 18, g: -10, ht: 'hit:kd', a: [10, 115, 60, 150], dm: 67, tr: 280, go: 'dash', goPose: 'taCutW', wind: 'taCutW', pose: 'taCut' },
  taSmash: { l: 'Briefcase Smash', h: 'mid', su: 28, ac: 5, rc: 22, g: -14, ht: 'hit:launch', a: [20, 150, 0, 200], dm: 85, tr: 220, go: 'leap', goPose: 'taSmashW', wind: 'taSmashW', pose: 'taSmash' },
  taSlide: { l: 'Wet Floor Slide', h: 'low', su: 24, ac: 8, rc: 22, g: -13, ht: 'hit:bounce', a: [0, 130, 0, 50], dm: 81, tr: 300, go: 'dash', goPose: 'taSlideW', wind: 'taSlideW', pose: 'taSlide' },
  taRushKick: { l: 'Rush Hour Kick', h: 'mid', su: 26, ac: 6, rc: 22, g: -15, ht: 'hit:kd', a: [20, 150, 20, 130], dm: 85, tr: 300, go: 'leap', goPose: 'taRunW', wind: 'taRunW', pose: 'taFlyKick' },
  taDogeza: { l: 'Dogeza Uppercut', h: 'mid', su: 22, ac: 6, rc: 22, g: -14, ht: 'hit:launch', a: [10, 115, 40, 200], dm: 85, tr: 220, go: 'dash', goPose: 'sDogeza', wind: 'sDogeza', pose: 'taDoge' },
};
const TAP = { // the parries (← ← + U / I / J): the parry's stance, and the answer to a blow caught from the front
  taBowParry: { l: 'Bow Parry', stance: 'taBowP', ans: 'taApology', al: 'Rising Apology', ah: 'mid', dm: 46, ht: 'hit:launch', a: [10, 130, 30, 210], pose: 'taApo', wind: 'taBowP', eff: 'launch' },
  taAngelWard: { l: "Angel's Ward", stance: 'taWard', ans: 'taHaloSmite', al: 'Halo Smite', ah: 'mid', dm: 60, ht: 'hit:kd', a: [10, 150, 60, 170], pose: 'taHalo', wind: 'taWard', eff: 'kd' },
  taDevilTrap: { l: "Devil's Trap", stance: 'taTrapP', ans: 'taTailTrip', al: 'Tail Trip', ah: 'low', dm: 46, ht: 'hit:launch', a: [0, 150, 0, 50], pose: 'taTail', wind: 'taTrapP', eff: 'launch', low: true },
};
const TA_SHOT = { taCard: { l: 'Business Card', h: 'mid', su: 16, rc: 18, g: 6, ht: 10, dm: 32 }, taStapler: { l: 'Stapler Toss', h: 'mid', su: 22, rc: 22, g: 8, ht: 12, dm: 46 } };
{ const hit = (l, h, su, ac, rc, g, ht, a, dm, o) => ({ l, h, su, ac, rc, g, ht, a, dm, ...(o || {}) });
  for (const [id, e] of Object.entries(TAQ)) { const d = specSeqDef({ nm: e.l, hits: [hit(e.l, e.h, e.su, e.ac, e.rc, e.g, e.ht, e.a, e.dm, { tr: e.tr, cx: e.ht === 'hit:kd' ? null : 'super' })] }, { go: e.go, goPose: e.goPose, winds: [e.wind], poses: [e.pose] }, { owner: 'salary' });
    KSEQ[id] = d; SPEC.salary.ids.add(id); SPEC.salary.HT[e.l] = e.h; }
  // the parries' answers: unblockable one-hit moves (a blow caught from the front stops, he strikes)
  for (const e of Object.values(TAP)) { const d = specSeqDef({ nm: e.al, hits: [hit(e.al, e.ah, 4, 5, 18, null, e.ht, e.a, e.dm, {})] }, { go: 'none', winds: [e.wind], poses: [e.pose] }, { owner: 'salary', unblockable: true, eff: e.eff, label: e.al });
    KSEQ[e.ans] = d; SPEC.salary.ids.add(e.ans); SPEC.salary.HT[e.al] = e.ah; SPEC.salary.HT[e.l] = 'mid'; }
  // the air techniques: → → + I in the air the Briefcase Meteor (the case driven down on them: knockdown), ← ← + K the Express Dive (a diving kick: bounces them): 70 damage each
  const ah = (l, ht, a, su) => ({ l, h: 'mid', su, ac: 4, rc: 24, g: null, ht, a, dm: 70 });
  KSEQ.taMeteor = specSeqDef({ nm: 'Briefcase Meteor', hits: [ah('Briefcase Meteor', 'hit:kd', [10, 130, 0, 200], 12)] }, { go: 'air', air: 'swoop', floor: true, winds: ['taAirW'], poses: ['taAirMeteor'] }, { owner: 'salary' });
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
  const ps = []; for (let i = 0; i < 8; i++) ps.push(hit('Express Carriage', 'mid', i ? 6 : 34, 3, 0, null, null, [-90, 330, 0, 240], i < 4 ? 40 : 39, {})); ps.push(hit('Express Impact', 'mid', 8, 4, 32, null, 'hit:kd', [-110, 360, 0, 260], 79, {}));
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
// fast, each guarded hit costs him half as much, a blow that lands heals a few points) and the devil drives every blow (his moves are 2 frames less punishable on guard, and — as for the others — 1.25 x damage)
const TA_OT = { refill: 0.25, cost: 0.5, adv: 2, heal: 4 };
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
{ const base = drawFighter; drawFighter = function (f) { const r = base.apply(this, arguments);
  if (f && f.key === 'salary' && isSpec(f) && f.kAwake > 0 && !f.hidden) { const s = f.ch.scale, X = f.x + (f.animDX || 0), Y = GROUND - f.y - 205 * s, fade = Math.min(1, f.kAwake / 40), t = globalT; // a halo over his head, and a flicker of hellfire on the floor
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,225,120,${0.85 * fade})`; ctx.beginPath(); ctx.ellipse(X, Y, 22 * s, 6 * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 7; ctx.strokeStyle = `rgba(255,215,110,${0.18 * fade})`; ctx.stroke();
    for (let i = -2; i <= 2; i++) { const h = (14 + 9 * Math.abs(Math.sin(t * 0.2 + i * 1.7))) * s; ctx.fillStyle = `rgba(255,${90 + 20 * Math.abs(i)},50,${0.4 * fade})`; ctx.beginPath(); ctx.moveTo(f.x + i * 14 * s - 6, GROUND - f.y); ctx.lineTo(f.x + i * 14 * s, GROUND - f.y - h); ctx.lineTo(f.x + i * 14 * s + 6, GROUND - f.y); ctx.closePath(); ctx.fill(); }
    ctx.restore(); }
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
  if (id === 'taMeteor' || id === 'taDive') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === S0 - 1) { game.shake = Math.max(game.shake, 6); sfx('hitH'); taPaper(o2.x, GROUND - o2.y - 60, 8); parts.push({ type: 'ring', x: o2.x, y: GROUND - o2.y - 40, r: 8, vr: 7, life: 12, max: 12, col: '240,235,220' }); } };
  if (id === 'taTackle') { // the shoulder charge: low behind the shoulder, afterimages down the charge (the shared look does the rest)
    const pf = mv.poseFn; mv.poseFn = (f2, mf) => { if (mf < S0 - 7) return mf <= 5 ? lerpPose(f2.prevPose || POSES.taRamSet, POSES.taRamSet, ease(mf / 5)) : lerpPose(POSES.taRamSet, POSES.taRam, ease(clamp((mf - 5) / Math.max(1, S0 - 12), 0, 1))); return pf(f2, mf); };
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === 2) popText(f2.x, GROUND - 190, L('EXCUSE ME—!', 'すみません通ります！'), '255,210,120'); trail(f2, 3); }; }
  if (id === 'taPaper') { mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); let k = -1; for (let i = 0; i < H.length; i++) if (mf === H[i].su - 1) k = i;
      if (mf < 14 && mf % 3 === 0) taPaper(f2.x + f2.facing * rnd(0, 40), GROUND - 150 - rnd(0, 60), 2); // (the stack goes up)
      if (mf === 2) popText(f2.x, GROUND - 200, L('PAPERWORK!', '書類が山のように！'), '240,240,240');
      if (k >= 0) { const last = k === H.length - 1, x = o2.x, y = GROUND - o2.y - 80; parts.push({ type: 'slashx', x, y, r: last ? 56 : 36, life: 12, max: 12, col: '245,245,250', rot: last ? 0 : (k % 2 ? -1 : 1) * Math.PI / 4 }); taPaper(x, y, last ? 14 : 5); if (last) { parts.push({ type: 'ering', x, y: GROUND - 6, r: 14, vr: 12, life: 18, max: 18, col: '240,235,220' }); dustAt(x, true); } sfx(last ? 'hitH' : 'slash'); game.shake = Math.max(game.shake, last ? 8 : 2); } }; }
  if (id === 'taExpress') { Object.assign(mv, { wings: false, bpush: 0.4, guardPush: 0.4, push: 0.05 });
    mv.poseFn = (f2, mf) => mf <= 18 ? lerpPose(f2.prevPose || POSES.taTrainW, POSES.taTrainW, ease(clamp(mf / 6, 0, 1))) : mf <= S0 - 1 ? lerpPose(POSES.taTrainW, POSES.taTrain, ease(clamp((mf - 18) / Math.max(1, S0 - 19), 0, 1))) : POSES.taTrain;
    mv.drawFX = (f2, o2) => { if (f2.mf <= 44) possessFX(f2, 'devil'); taTrainFX(f2, o2, mv); }; // (the devil rises off his shoulder, grows behind him and steps into him, as the old Devil Possession did)
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); f2.vx = 0; if (mf === 3) { sfx('flame'); popText(f2.x, GROUND - 210, L('DEVIL POSSESSION!', '悪魔憑依！'), '255,90,70'); game.shake = Math.max(game.shake, 4); }
      if (mf > 6 && mf < S0 && mf % 3 === 0) parts.push({ type: 'smoke', x: f2.x + rnd(-24, 24), y: GROUND - f2.y - rnd(120, 190), vx: 0, vy: -1.4, r: rnd(5, 8), vr: 0.4, life: 18, max: 18, col: '200,60,50' });
      if (mf === 20) { sfx('ko'); cracks(f2.x + f2.facing * 30); } // (the platform shakes: a horn in the distance)
      if (mf >= 14 && mf < S0) game.shake = Math.max(game.shake, 2 + (mf - 14) * 0.15);
      let k = -1; for (let i = 0; i < H.length; i++) if (mf === H[i].su - 1) k = i;
      if (k >= 0) { const last = k === H.length - 1; sfx(last ? 'hitH' : 'orb'); game.shake = Math.max(game.shake, last ? 10 : 4); taPaper(o2.x, GROUND - o2.y - 80, last ? 16 : 3); parts.push({ type: 'ering', x: o2.x, y: GROUND - 6, r: 20, vr: last ? 16 : 11, life: last ? 20 : 12, max: last ? 20 : 12, col: '255,200,150' }); } }; }
  return mv; }; }
function taTrainFX(f, o, mv) { // the Rush Hour Express: a train of full carriages crossing the whole stage, from behind him to past them
  const H = mv.kHits, S0 = H[0].su, last = H[H.length - 1].su + H[H.length - 1].act, d = f.kDir || f.facing, mf = f.mf; if (mf < S0 - 18 || mf > last + 12) return;
  const k = clamp((mf - (S0 - 18)) / (last - (S0 - 18)), 0, 1), fade = mf > last ? Math.max(0, 1 - (mf - last) / 12) : 1, y = GROUND - 8, n = 5, CW = 230, GAP = 12;
  const head = f.x - d * 700 + d * k * 1700; // (the first carriage's front)
  ctx.save(); ctx.globalAlpha = fade;
  if (mf < S0) { const a = clamp((mf - (S0 - 18)) / 14, 0, 1); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(f.x - d * 420, y - 90, 10, f.x - d * 420, y - 90, 220); g.addColorStop(0, `rgba(255,240,190,${0.6 * a})`); g.addColorStop(1, 'rgba(255,240,190,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x - d * 420, y - 90, 220, 0, Math.PI * 2); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; } // (a headlamp growing down the tracks)
  for (let i = 0; i < n; i++) { const x1 = head - d * i * (CW + GAP), x0 = x1 - d * CW, xa = Math.min(x0, x1), w = CW;
    ctx.fillStyle = i % 2 ? '#c9ccd3' : '#d8dbe2'; ctx.fillRect(xa, y - 160, w, 150); ctx.fillStyle = '#4a7bb5'; ctx.fillRect(xa, y - 110, w, 14); ctx.fillStyle = '#2b2f3a'; ctx.fillRect(xa, y - 160, w, 10); ctx.fillRect(xa, y - 14, w, 10); // the body, the stripe, the roof and the skirt
    for (let j = 0; j < 5; j++) { const wx = xa + 14 + j * 44; ctx.fillStyle = '#fff3c8'; ctx.fillRect(wx, y - 146, 34, 30); ctx.fillStyle = 'rgba(30,30,40,.75)'; for (let m = 0; m < 3; m++) { ctx.beginPath(); ctx.arc(wx + 7 + m * 10, y - 130 + (m % 2) * 2, 4, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(wx + 3 + m * 10, y - 126 + (m % 2) * 2, 8, 10); } } // windows full of salarymen, packed in
    ctx.fillStyle = '#16181f'; for (const wx of [xa + 28, xa + w - 52]) { ctx.beginPath(); ctx.arc(wx + 12, y - 4, 10, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(wx + 36, y - 4, 10, 0, Math.PI * 2); ctx.fill(); } }
  ctx.globalCompositeOperation = 'lighter'; const lx = head + d * 4, g2 = ctx.createRadialGradient(lx, y - 90, 4, lx, y - 90, 90); g2.addColorStop(0, 'rgba(255,250,210,.9)'); g2.addColorStop(1, 'rgba(255,230,140,0)'); ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(lx, y - 90, 90, 0, Math.PI * 2); ctx.fill();
  if (mf % 2 === 0) for (let i = 0; i < 2; i++) parts.push({ type: 'spark', x: head - d * rnd(0, 800), y: GROUND - rnd(2, 12), vx: -d * rnd(2, 6), vy: -rnd(1, 4), life: 10, max: 10, col: '255,220,150' }); // sparks off the rails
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
{ const base = setDummyForm; setDummyForm = function (f, form) { if (f && f.key === 'salary' && isSpec(f)) return; return base.apply(this, arguments); }; }

// ---------- his sample combos (they are also the CPU's combo routes) ----------
const TANAKA_COMBOS = [
  { name: '1. Five-hit paperwork string', cpu: { min: 0, max: 95 }, tail: 'necktie flick, briefcase bump, hip check, panic shove', ax: 400, bx: 480,
    note: 'U, U, U, U, K: a business card jab, a necktie flick, the briefcase pushed out, a clumsy hip check and the Panic Shove that knocks them down.',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '2. Promotion launcher', cpu: { min: 0, max: 95 }, tail: 'briefcase lift, necktie whip, paperwork storm', ax: 400, bx: 480,
    note: 'U, U, I: the Promotion Uppercut launches them. Then the juggle: U, U, K (briefcase lift, necktie whip, the Paperwork Storm).',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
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
    note: '← ← + I (1 bar): he calls the angel for 10 s: his guard meter refills, guarding costs half, every blow that lands heals, and he takes 15% less (and deals 10% less). Here (the call is the first, hidden step): → → + U.',
    steps: [S('W', 'start', { btn: 'hp', bb: true }), S('→ → + U', 'start', { btn: 'lp', ff: true })] },
  { name: '17. Devil Possession', cpu: { min: 0, max: 100, meter: true }, tail: 'the form’s own technique', ax: 380, bx: 470, aMeter: 200,
    note: '← ← + K (1 bar): he calls the devil for 10 s: every blow does 30% more and is 2 frames safer on guard, but he takes 15% more. Here (the call is the first, hidden step): → → + U.',
    steps: [S('W', 'start', { btn: 'hk', bb: true }), S('→ → + U', 'start', { btn: 'lp', ff: true })] },
  { name: '18. Rush Hour Charge', cpu: { min: 0, max: 260 }, tail: 'briefcase lift, necktie whip, paperwork storm', ax: 340, bx: 520,
    note: '↓ + P + K: the Rush Hour Charge (35% of the guard meter, not MP). Armored from the first frame, it launches them. U, U, K.',
    steps: [S('↓ + P + K', 'start', { btn: 'hp', sup: true, down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '19. Overtime', cpu: { min: 0, max: 110, meter: true }, tail: 'Rush Shove, Paperwork Avalanche', ax: 380, bx: 470, aMeter: 300,
    note: 'P + K (1 bar): a long gathering — a can of coffee, a hit cancels it. For 10 s the angel mends him (guard meter refills fast, guarding costs half, every blow that lands heals) and the devil drives every blow: 2 frames safer on guard, 1.25× damage. Here: K, then the Lv2 super.',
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
  { name: '24. Max combo: lift, lift, bounce', cpu: { min: 0, max: 95 }, tail: 'Overtime Uppercut, briefcase lift, elevator uppercut, Wet Floor Slide, paperwork storm', ax: 400, bx: 480,
    note: 'The most a combo allows: ↓ + I lifts them (1), U, I: the Elevator Uppercut lifts them again (2), → → + J: the Wet Floor Slide bounces them (3), K.',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('→ → + J', 'cancel', { btn: 'lk', ff: true }), S('K', 'air', { btn: 'hk' })] },
  { name: '25. Max combo: bounce, lift', cpu: { min: 0, max: 100 }, tail: 'slide bounce, briefcase lift, elevator uppercut, paperwork storm', ax: 330, bx: 520,
    note: '→ → + J bounces them (1), U, I: the Elevator Uppercut lifts them (2), and K finishes.',
    steps: [S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
];
SALARY_DEMOS.length = 0; SALARY_DEMOS.push(...TANAKA_COMBOS);
DEMOS.salary = SALARY_DEMOS; COMBO_SET.salary = SALARY_DEMOS.filter(d => d.vs !== 'self'); PUNISH_SET.salary = [];

// ---------- the CPU's Tanaka: a nervous office worker who answers first, flings paper from range and rushes in when he has to ----------
// parries when a blow is starting (the Angel's Ward), and the angel or the devil called from afar, the card and the stapler from range, the paper cut, the smash,
// the slide or the kick to close in, and a jump now and then for the air techniques
// (the rest — strings by frame advantage, cancels, the power-up, the tackle, the grab and the supers — is the shared plan for Kuro, Tetsu, Mei, Lyra and Aldric)
function tanakaCpu(f, o, dist, r) {
  const idle = !['attack', 'hitstun', 'knock', 'blockstun', 'down', 'getup'].includes(o.state), threat = o.state === 'attack' && o.move && o.y <= 0;
  if (threat && dist < 150 && o.move.startup >= 10 && o.mf <= Math.max(2, o.move.startup - 6) && r < 0.3) return { btn: 'lp', bb: true }; // (a blow is starting: the Bow Parry)
  if (idle && !f.taMode && f.meter >= 100 && dist > 200 && r < 0.1) return r < 0.05 ? { btn: 'hp', bb: true } : { btn: 'hk', bb: true }; // (calling the angel or the devil, from afar)
  if (idle && o.y <= 0 && dist > 230 && dist < 520 && r < 0.3) return r < 0.13 ? { btn: 'lp', bf: true } : r < 0.22 ? { btn: 'hp', bf: true } : { btn: 'lp', ff: true }; // (the card, the stapler, the paper cut from range)
  if (idle && dist > 150 && dist < 420 && r < 0.5) return r < 0.14 ? { btn: 'lp', ff: true } : r < 0.28 ? { btn: 'hp', ff: true } : r < 0.38 ? { btn: 'lk', ff: true } : r < 0.46 ? { btn: 'hk', ff: true } : { btn: 'hk', bf: true }; // (closing in: the cut, the smash, the slide, the kick, the dogeza)
  if (f.y <= 0 && idle && dist > 160 && dist < 360 && r < 0.56) return { jump: 1 };
  return null;
}
Object.assign(JA_DEMO, {
  '1. Five-hit paperwork string': { n: '1. 5ヒット書類連携', tail: 'ネクタイ払い、カバン押し、ヒップチェック、慌てた突き飛ばし', note: 'U、U、U、U、K：名刺ジャブ、ネクタイ払い、カバンを押し出し、ぎこちないヒップチェック、そして相手を倒す「慌てた突き飛ばし」。' },
  '2. Promotion launcher': { n: '2. 昇進アッパーで打ち上げ', tail: 'カバン持ち上げ、ネクタイ打ち、書類の嵐', note: 'U、U、I：昇進アッパーで打ち上げる。そのあと空中追撃：U、U、K（カバン持ち上げ、ネクタイ打ち、書類の嵐）。' },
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
  '15. Angel Possession': { n: '15. 天使憑依', tail: '憑依中の技', note: '←←+I（1ゲージ）：10秒間天使を呼ぶ。ガードゲージが回復し、ガードの消耗は半分、当てるたびに回復し、受けるダメージは15%減（与えるダメージは10%減）。そのあと（呼び出しは最初の隠しステップ）→→+U。' },
  '15. Bow Parry': { n: '15. お辞儀受け流し', tail: '申し訳アッパー、カバン持ち上げ、ネクタイ打ち、書類の嵐', note: '←←+U：深くお辞儀をして、5フレ目から正面の攻撃を受け流し、アッパーで打ち上げる。U、U、K。' },
  '17. Devil Possession': { n: '17. 悪魔憑依', tail: '憑依中の技', note: '←←+K（1ゲージ）：10秒間悪魔を呼ぶ。攻撃のダメージが30%増え、ガードされても2フレ有利になるが、受けるダメージは15%増。そのあと（呼び出しは最初の隠しステップ）→→+U。' },
  "17. Devil's Trap": { n: '17. 悪魔の罠', tail: 'しっぽ払い、カバン持ち上げ、ネクタイ打ち、書類の嵐', note: '←←+J：肩の悪魔が下段の罠を仕掛ける。正面の下段攻撃を受け止め、しっぽで跳ね上げる。U、U、K。' },
  '18. Rush Hour Charge': { n: '18. 満員電車タックル', tail: 'カバン持ち上げ、ネクタイ打ち、書類の嵐', note: '↓+P+K：満員電車タックル（MPではなくガードゲージの35%）。最初からアーマーが付き、打ち上げる。U、U、K。' },
  '19. Overtime': { n: '19. 残業', tail: '体当たり、Lv2超必殺技', note: 'P+K（1ゲージ）：長い溜め（缶コーヒーをあおる。当てられると中断）のあと10秒間、天使が彼を癒し（ガードゲージが素早く回復、ガードの消耗は半分、当てるたびに回復）、悪魔が全ての攻撃を後押しする：技はガードされても2フレーム軽くなり、ダメージ1.25倍。ここではK、そしてLv2超必殺技。' },
  '20. Paperwork Avalanche (Lv2)': { n: '20. 書類雪崩（Lv2）', tail: '', note: 'K、続けて←←+P+K（2ゲージ）：書類の山を放り上げ、五連の紙の刃、最後に机を叩きつける。単発で245ダメージ（最後のヒットは2倍）、コンボ中は約112。' },
  '21. Rush Hour Express (Lv3)': { n: '21. ラッシュアワー急行（Lv3）', tail: '', note: '→→+P+K（3ゲージ）：悪魔憑依。悪魔が乗り移り、ホームが揺れ、満員の急行が駆け抜ける：8両、そして最後の一撃。単発で約395ダメージ（最後のヒットは2倍）、コンボ中は約180。' },
  '22. Briefcase Smash into Express': { n: '22. カバン叩きから急行', tail: '', note: 'K、→→+I（カバン叩きで打ち上げ）、空中の相手に→→+P+K：ラッシュアワー急行。' },
  '23. Grab': { n: '23. つかみ', tail: '', note: 'U+I：カバンを放り出して駆け寄り、掴む。ガード不能。上段なのでしゃがみやジャンプで避けられ、走り込む途中で一撃を当てれば止められる。150ダメージ。' },
  '24. Max combo: lift, lift, bounce': { n: '24. 最大コンボ：打ち上げ・打ち上げ・バウンド', tail: '残業アッパー、カバン持ち上げ、エレベーターアッパー、濡れた床スライド、書類の嵐', note: 'コンボの上限まで：↓+Iで打ち上げ（1）、U、I（エレベーターアッパー）で再び打ち上げ（2）、→→+J（濡れた床スライド）でバウンド（3）、K。' },
  '25. Max combo: bounce, lift': { n: '25. 最大コンボ：バウンド・打ち上げ', tail: 'スライドでバウンド、カバン持ち上げ、エレベーターアッパー、書類の嵐', note: '→→+Jでバウンド（1）、U、I（エレベーターアッパー）で打ち上げ（2）、Kで締め。' },
});

// ---------- the angel and the devil: ← ← + U calls the angel, ← ← + J the devil (1 bar each, 10 s, one at a time) ----------
// Angel: his guard meter refills (0.3 a frame), guarding costs him half, every blow that lands heals 3 HP, he takes 15% less and deals 10% less.
// Devil: every blow does 30% more and is 2 frames less punishable on guard, but he takes 15% more.
const TA_MODE = { t: 600, cost: 100, aRefill: 0.3, aGuard: 0.5, aHeal: 3, aDealt: 0.9, aTaken: 0.85, dDealt: 1.3, dTaken: 1.15, dAdv: 2 };
// (the call is the old possession itself: the little spirit rises off his shoulder, grows behind him into its full form and steps into him — the moves 'smAngel' and 'smDevil'; when it
//  merges, startPossession is intercepted below: instead of the old angel / devil form, he stays himself with this mode's rules and the possessed look)
const TA_LOOK = {};
// the possessed forms' own techniques, built like his others (a pose, a dash of constant speed, a start, a recovery and a guard advantage worth the damage)
const TAF = { // the angel fights like Tetsu (a holy qi brawler: short, heavy, armored strikes that drive them back); the devil like Kappa (a clawed stalker: frenzy, pounce, slide, geyser, cannon) with hellfire that burns
  taAJab: { l: 'Divine Jab', h: 'high', su: 22, ac: 4, rc: 16, g: -8, ht: 'hit:kd', a: [10, 118, 70, 150], dm: 62, tr: 240, go: 'dash', wind: 'taCardW', pose: 'straight' },
  taAFist: { l: 'Halo Fist', h: 'mid', su: 28, ac: 5, rc: 22, g: -14, ht: 'hit:launch', a: [10, 130, 60, 170], dm: 88, tr: 260, go: 'dash', wind: 'palmW', pose: 'palm', armor: 1 },
  taAGlide: { l: 'Angel Glide', h: 'low', su: 24, ac: 8, rc: 22, g: -13, ht: 'hit:bounce', a: [0, 130, 0, 60], dm: 75, tr: 320, go: 'dash', wind: 'taSlideW', pose: 'taSlide' },
  taAAscend: { l: 'Holy Ascension', h: 'mid', su: 24, ac: 6, rc: 23, g: -14, ht: 'hit:launch', a: [0, 110, 40, 230], dm: 84, tr: 200, go: 'dash', wind: 'taPromoW', pose: 'uppercut', armor: 1 },
  taARay: { l: 'Heaven’s Gaze', h: 'mid', su: 28, ac: 6, rc: 22, g: -14, ht: 'hit:kd', a: [30, 420, 60, 170], dm: 70, go: 'none', wind: 'saPray', pose: 'saPray' },
  taDLunge: { l: 'Beast Lunge', h: 'mid', su: 22, ac: 6, rc: 18, g: -10, ht: 'hit:kd', a: [10, 120, 20, 150], dm: 67, tr: 280, go: 'dash', wind: 'kpFrenzyW', pose: 'kpFrenzy', armor: 1 },
  taDMaul: { l: 'Savage Maul', h: 'mid', su: 28, ac: 6, rc: 24, g: -15, ht: 'hit:bounce', a: [-20, 124, 0, 120], dm: 83, tr: 300, go: 'leap', wind: 'kpLeapW', pose: 'kpLeap' },
  taDLash: { l: 'Tail Lash', h: 'low', su: 20, ac: 7, rc: 20, g: -13, ht: 'hit:launch', a: [10, 128, 0, 40], dm: 76, tr: 250, go: 'dash', wind: 'kpSlideW', pose: 'kpSlide' },
  taDHook: { l: 'Hellfire Geyser', h: 'mid', su: 24, ac: 4, rc: 22, g: -15, ht: 'hit:launch', a: [60, 120, 0, 170], dm: 78, go: 'none', wind: 'kpGeyserCastW', pose: 'kpGeyserCast' },
  taDWhip: { l: 'Tail Whip', h: 'mid', su: 24, ac: 4, rc: 22, g: -14, ht: 'hit:kd', a: [30, 410, 72, 140], dm: 80, go: 'none', wind: 'kpCannonW', pose: 'kpCannon' },
};
for (const [id, e] of Object.entries(TAF)) { const d = specSeqDef({ nm: e.l, hits: [{ l: e.l, h: e.h, su: e.su, ac: e.ac, rc: e.rc, g: e.g, ht: e.ht, a: e.a, dm: e.dm, tr: e.tr, cx: e.ht === 'hit:kd' ? null : 'super' }] }, { go: e.go, goPose: e.wind, winds: [e.wind], poses: [e.pose] }, { owner: 'salary' });
  if (e.armor) d.armor = [1, e.su - 1 + e.ac]; KSEQ[id] = d; SPEC.salary.ids.add(id); SPEC.salary.HT[e.l] = e.h; }
// the devil's hellfire: a blow that lands sets them burning for 3 s (1 HP every 0.3 s; it never kills) — his answer to Kappa's poison
const TA_BURN = { t: 180, every: 18 };
{ const base = applyHit; applyHit = function (a, d) { const r = base.apply(this, arguments);
  if (r === 'hit' && a && d && a !== d && a.key === 'salary' && a.taMode === 'devil' && d.hp > 1) { if (!(d.taBurnT > 0)) popText(d.x, GROUND - d.y - 190, L('BURNING!', '炎上！'), '255,120,60'); d.taBurnT = TA_BURN.t; }
  return r; }; }
{ const base = update; update = function (f) { if (f && f.taBurnT > 0) { if (game.phase !== 'fight' || f.ko) f.taBurnT = 0; else { f.taBurnT--; if (f.taBurnT % TA_BURN.every === 0 && f.hp > 1) f.hp = Math.max(1, f.hp - 1);
      if (globalT % 5 === 0) parts.push({ type: 'aura', x: f.x + rnd(-16, 16), y: GROUND - f.y - rnd(10, 150), vx: 0, vy: -rnd(0.6, 1.4), life: 18, max: 18, r: rnd(2, 3.5), col: '255,110,50' }); } }
  return base.apply(this, arguments); }; }
const TA_FORM_SP = { angel: { fP: 'taAJab', fPH: 'taAFist', fK: 'taAGlide', fKH: 'taAAscend', bP: 'saBless', bPH: 'taAngelCall', bK: 'taARay', bKH: 'taDevilCall' },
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
function taStartMode(f, kind) { if (f.meter >= TA_MODE.cost) f.meter -= TA_MODE.cost; f.taMode = kind; f.taModeT = TA_MODE.t; f.ch = taLookCh(kind);
  popText(f.x, GROUND - f.y - 200, kind === 'angel' ? L('ANGEL POSSESSION!', '天使憑依！') : L('DEVIL POSSESSION!', '悪魔憑依！'), kind === 'angel' ? '255,230,150' : '255,90,70');
  for (let i = 0; i < 16; i++) { const an = i * Math.PI / 8; parts.push({ type: 'spark', x: f.x, y: GROUND - f.y - 110, vx: Math.cos(an) * 6, vy: Math.sin(an) * 6, life: 18, max: 18, col: kind === 'angel' ? '255,240,190' : '255,90,60' }); }
  parts.push({ type: 'ring', x: f.x, y: GROUND - f.y - 110, r: 10, vr: 8, life: 18, max: 18, col: kind === 'angel' ? '255,230,150' : '255,90,70' }); sfx(kind === 'angel' ? 'super' : 'ko'); }
{ const base = startPossession; startPossession = function (f, kind) { if (f && f.key === 'salary' && isSpec(f) && (kind === 'angel' || kind === 'devil')) return taStartMode(f, kind); return base.apply(this, arguments); }; }
{ const base = specialMove; specialMove = function (id) { if (id === 'taAngelCall' || id === 'taDevilCall') { const mv = base.call(this, id === 'taAngelCall' ? 'smAngel' : 'smDevil'); if (mv) { const os = mv.onStart; mv.onStart = function (f) { if (os) os.apply(this, arguments); if (f.move) f.move.toDouble = false; }; /* (no double possession: the other spirit replaces this one) */ mv.id = id; mv.label = id === 'taAngelCall' ? 'Angel Possession' : 'Devil Possession'; } return mv; } const mv = base.apply(this, arguments); const SU = { saBless: 18, sdBeckon: 18, sdDrain: 22, sdChainB: 20 }; if (mv && SU[id] && mv.startup < SU[id]) mv.startup = SU[id]; /* (the form's utility moves are no longer instant) */ return mv; }; }
{ const base = update; update = function (f, o, inp) {
  if (f && f.key === 'salary' && isSpec(f)) {
    // a call needs the MP, and a mode already on is not called again
    // (the calls: ← ← + U the angel, ← ← + J the devil; once possessed, the other one is called by the form's own command — ← ← + K in the angel, ← ← + I in the devil)
    if (inp && inp.bb && !inp.sup && f.state !== 'attack' && f.meter < TA_MODE.cost && (inp.btn === 'hp' || inp.btn === 'hk')) arguments[2] = inp = { ...inp, btn: null, bb: false };
    if (f.taModeT > 0) { f.taModeT--; if (f.ko || game.phase !== 'fight') { f.taModeT = 0; }
      if (f.taModeT <= 0) { f.taMode = null; f.ch = CHARS.salary; popText(f.x, GROUND - f.y - 190, L('POSSESSION ENDS', '憑依終了'), '200,200,210'); }
      else { if (f.taMode === 'angel' && !['blockstun', 'gbreak'].includes(f.state)) { f.guard = Math.min(100, f.guard + TA_MODE.aRefill); f.guardIdle = Math.max(f.guardIdle || 0, 46); }
        if (globalT % 7 === 0) parts.push({ type: 'aura', x: f.x + rnd(-20, 20), y: GROUND - f.y - rnd(0, 150), vx: 0, vy: f.taMode === 'angel' ? -rnd(0.5, 1.2) : rnd(0.3, 0.9), life: 20, max: 20, r: rnd(2, 3.5), col: f.taMode === 'angel' ? '255,240,190' : '255,90,60' }); } } }
  return base.apply(this, arguments); }; }
{ const base = guardCost; guardCost = function (a, d, h, big) { const r = base.apply(this, arguments); return d && d.key === 'salary' && d.taMode === 'angel' ? r * TA_MODE.aGuard : r; }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  if (h && h.dmg) { let k = 1; if (a && a.key === 'salary' && a.taMode) k *= a.taMode === 'angel' ? TA_MODE.aDealt : TA_MODE.dDealt; if (d && d.key === 'salary' && d.taMode) k *= d.taMode === 'angel' ? TA_MODE.aTaken : TA_MODE.dTaken;
    if (k !== 1) arguments[2] = h = { ...h, dmg: Math.max(1, Math.round(h.dmg * k)) }; }
  const mv = a && a.key === 'salary' && a.taMode && a.state === 'attack' && a.move;
  if (mv && a.taMode === 'devil' && !mv.taDev && mv.blockAdv != null && mv.blockAdv < 0) { mv.taDev = true; mv.blockAdv = mv.advBlock = Math.min(0, mv.blockAdv + TA_MODE.dAdv); }
  const r = base.apply(this, arguments);
  if (mv && a.taMode === 'angel' && r === 'hit' && !mv.super && a.hp > 0 && a.hp < 1000 && !(h && h.noDmg)) { a.hp = Math.min(1000, a.hp + TA_MODE.aHeal); a.healT = 40; }
  return r; }; }
