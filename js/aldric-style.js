'use strict';
/* ================= Aldric: the same treatment as Kuro, Tetsu, Mei and Lyra =================
   One designed set of frame data (ALN normals, ALS string hits, ALQ techniques below), a pose and footwork of his own for every blow (a shield
   jab behind a step, a low cut from a crouch, a pommel-and-cleave, a planted thrust, a charge behind the shield, a leap that comes down sword
   first), holy light on every strike, and the inputs of the others: P + K the Oath of Light power-up (1 bar), ↓ + P + K the Desperate Shield
   Charge (35% of the guard meter), ← ← + P + K the Cross of Judgement (Lv2), → → + P + K the Sanctuary (Lv3), U + I the Grab.
   He is a spec fighter (isSpec) with a stub table, like Lyra: the game's rules for the three bars, combo scaling, chip, juggle limits and body
   push apply to him; his moves are built here. His sword and shield are still his hit boxes (aldricParts in hits.js reads the pose drawn).
   The Aegis (← ← + J) and the three parries keep the game's own code. Loaded after spec-grab.js. */

// ---------- his poses: each blow its own (P: torso, front arm = sword, back arm = shield, front leg, back leg) ----------
const AL_ST = [30, 4, -28, -12], AL_LUNGE = [56, 4, -46, -30], AL_CR = [85, -15, 20, -90];
Object.assign(POSES, {
  alJabW: P(-6, 40, 170, 30, 84, ...AL_ST), alJab: P(18, 24, 176, 104, 104, 46, 4, -40, -22), // U: the shield drawn to the chest, then driven out at head height
  alLowW: P(14, 120, 150, 56, 90, 44, 4, -36, -14), // J: the sword drawn high behind (the strike is pLowCut)
  alRiseCut: P(10, 120, 70, 60, 80, 66, 8, -30, -24), // ↓ I (上段): the blade carried up from low to shoulder and head height, level, through them
  alJLow: P(64, 44, 6, 62, 92, 85, -15, 20, -90), // J: bent low, the blade carried along the shin
  alHeavyW: P(-14, 176, 178, 54, 84, 26, 6, -26, -10), alHeavy: P(20, 122, 96, 50, 64, 62, 8, -48, -42), // I: the greatsword over his head, then brought down through them
  alThrustW: P(4, 36, 76, 56, 86, 30, 6, -30, -12), alThrust: P(24, 92, 90, 56, 82, 66, 10, -54, -74), // K: the sword drawn to the hip, then a planted thrust
  alCrJabW: P(30, -14, 150, 36, 66, ...AL_CR), alCrJab: P(40, -26, 160, 98, 70, ...AL_CR), // ↓ U: crouched, the shield jabbed out low
  alPokeW: P(44, 40, 62, 58, 80, ...AL_CR), alPoke: P(52, 70, 50, 58, 66, ...AL_CR), // ↓ J: a poke at the ankles from behind the shield
  alRiseW: P(40, 20, 30, 50, -20, 84, -18, -14, -76), alRise: P(-6, 30, 50, 120, 152, 34, 2, -12, -40), // ↓ I: the blade swung up from low
  alTripW: P(44, 30, 70, 60, 20, 84, -14, 20, -88), alTrip: P(50, 40, 60, 108, 54, 90, -12, 24, -92), // ↓ K: the shield hooked along the floor
  alBashW: P(-10, 40, 82, 18, 46, ...AL_ST), alBash: P(26, 26, 62, 98, 98, 58, 6, -46, -32), // U, U: the shield bash (the sword held back)
  alUpW: P(8, 40, 20, 50, 70, 40, 4, -34, -16), alUp: P(4, 70, 128, 66, 92, 40, 2, -20, -42), // U, U, U: a rising slash, the blade up through them
  alChopW: P(-6, 176, 180, 40, 70, ...AL_ST), alChop: P(34, 96, 30, 60, 80, 60, 6, -42, -34), // U, U, U, U: an overhead chop
  alHolyW: P(2, 50, 80, 64, 92, 32, 6, -30, -12), alHoly: P(26, 100, 98, 40, 60, 70, 8, -56, -78), // U, U, U, U, K: the holy thrust, the sword out at arm's length
  alAscW: P(6, 36, 30, 50, -10, 40, 0, -26, -40), alAsc: P(-8, 40, 60, 112, 160, 34, 2, -14, -40), // U, I: the shield heaved up under their chin
  alBreakW: P(-8, 150, 172, 70, 100, 30, 6, -30, -12), alBreak: P(30, 100, 46, 100, 100, 58, 6, -44, -34), // U, K: shield smash, then the cleave behind it
  alLowBW: P(20, 110, 150, 56, 90, 70, 0, -30, -60), alLowB: P(54, 52, 12, 56, 80, 78, -10, -24, -82), // J, J: the back-cut
  alSweepW: P(38, 40, 60, 40, 10, 82, -14, 10, -84), alSweep: P(48, 60, 70, 94, 18, 92, -12, 26, -94), // J, J, K: the shield swept along the floor
  alLowUpW: P(44, 50, 40, 60, 80, 88, -16, 14, -90), alLowUp: P(40, 130, 100, 60, 70, 84, -12, 22, -90), // U, ↓ I: a low cleave that lifts them
  alHookW: P(46, 30, 50, 90, 30, 84, -14, 16, -88), alHook: P(52, 50, 60, 104, 40, 94, -12, 28, -94), // U, ↓ K: the shield hooks their ankles
  alAirPommel: P(10, 80, 60, 40, 80, 100, 15, 60, -35), alAirCut: P(14, 110, 84, 60, 84, 96, 14, 56, -34), // air U (the pommel) / air I (an air cleave)
  alAirKnee: P(16, 30, 100, 40, 90, 120, 90, 30, -30), alAirDrop: P(22, 60, 20, 100, 70, 96, 12, 50, -40), // air J (the knee) / air K (the shield dropped on them)
  alAirW: P(-6, 140, 160, 50, 84, 56, -6, 24, -36),
  alAirSmite: P(40, 60, 8, 40, 60, 60, 10, -30, -50), alAirBash: P(26, 30, 70, 108, 60, 80, 20, 10, -60), // air → → + I (the sword driven down) / air ← ← + K (the shield dropped)
  // techniques
  alRampW: P(30, -30, 164, 70, 90, 48, 4, -44, -30), alRamp: P(34, -34, 166, 100, 100, 56, 6, -46, -34), // → → + U: low behind the shield, the sword high behind
  alJudgeW: P(2, 30, 70, 56, 84, 30, 6, -30, -12), alJudge: P(28, 96, 98, 52, 80, 70, 8, -56, -80), // → → + I: a lunging thrust
  alSlashW: P(34, 120, 130, 56, 80, 70, 0, -34, -60), alSlash: P(46, 80, 38, 56, 70, 88, -14, 20, -90), // → → + J: a crouched run, the blade low
  alFloorW: P(-14, -34, 166, 128, 176, 96, 6, -20, -46), alFloor: P(40, -40, 160, 44, 10, 94, -8, 6, -92), // ← ← + K: the shield hauled up, one knee lifted / kneeling, its edge in the floor
  alLeapW: P(-6, 172, 180, 56, 86, 40, 14, -26, -50), alLeap: P(30, 72, 30, 52, 68, 66, 10, -50, -50), // → → + K: the leap's gather / the crash down sword first
  alWaveW: P(-12, 170, 120, 60, 86, ...AL_ST), alWave: P(30, 80, 78, 56, 76, 64, 8, -50, -60), // ← → + U: the sword swept across, light flying off it
  alThrowW: P(8, 40, 80, 150, 160, ...AL_ST), alThrow: P(26, 40, 70, 96, 100, 60, 6, -46, -34), // ← → + I: the shield flung out
  alParry: P(4, 36, 76, 92, 124, 36, 0, -40, -10), // ← ← + U: the shield up before him
  alRiposteW: P(6, 36, 76, 92, 124, 36, 0, -40, -10), alRiposte: P(24, 94, 94, 80, 110, 64, 8, -52, -72), // ← ← + I: the quick riposte thrust over the shield
  alShove: P(22, -20, 150, 100, 100, 54, 6, -42, -26), // the shield shove after a Bulwark Parry
  alPower: P(0, 176, 178, 150, 172, 22, 3, -22, -8), alPowerSet: P(22, 40, -20, 50, 80, 60, -10, -30, -50), // the power-up: kneeling to the planted sword, then the sword and shield raised to the sky
  alTkSet: P(34, -26, 160, 70, 80, 60, 4, -46, -40), alTk: P(38, -34, 166, 100, 100, 62, 6, -50, -40), // the shield charge: low behind the shield
  alGrabReach: P(30, 90, 60, 96, 90, 64, 6, -50, -50), alGrabHold: P(10, 120, 150, 120, 150, 36, 4, -30, -12), alGrabThrow: P(-14, 165, 175, 155, 170, 20, 4, -14, 0), // the grab: both gauntlets out / clutching / heaving
  // the Lv2 and Lv3
  alOathA: P(2, 150, 176, 70, 96, 30, 6, -30, -12), alOathB: P(30, 100, 40, 56, 72, 62, 8, -46, -40), alOathC: P(34, 70, 30, 56, 70, 74, 0, -40, -50), alOathD: P(18, 98, 96, 60, 84, 66, 10, -50, -70),
  alOathE: P(-6, 176, 180, 80, 96, 30, 6, -30, -12), alOathF: P(36, 100, 24, 56, 72, 62, 8, -46, -40),
  alSancW: P(26, 40, -20, 50, 80, 60, -10, -30, -50), alSanc: P(0, 176, 178, 150, 172, 22, 3, -22, -8),
});

// ---------- his numbers, made final (like the others) ----------
Object.assign(CHARS.paladin, { dmgMul: 1, pDmg: 1, kDmg: 1, jugDmg: 1, jugHitMul: 1, reachMul: 1, slowTech: 0, normalPre: 0, stringDelay: 0, pushMul: 1, frameMod: null, recPlus: 0, techSpeed: {}, techDelay: {}, meterMax: 300, noJugSp: true, antiAir: 0, reachAdd: 0, sturdy: false });
Object.assign(CHARS.paladin, { chipFn: specChip, dmgFn: specDmg });
SPEC.paladin = { key: 'paladin', cfg: {}, KN: {}, KA: {}, HT: {}, sup: { 2: 'alOath', 3: 'alSanctuary' }, airTech: { ffhp: 'alSmite', bbhk: 'alShieldDrop' }, ids: new Set(), trie: {}, tackle: 'alTackle' };
CHARS.paladin.sp = { fP: 'alRampart', fPH: 'alJudge', fK: 'alCrouchSlash', fKH: 'alLeap', bP: 'plParryRise', bPH: 'plParryStun', bK: 'plAegis', bKH: 'alFloor' }; // (1.8.4, owner: the low parry on ← ← + K became a low attack)
CHARS.paladin.spBF = { lp: 'alLightWave', hp: 'alShieldThrow' };
SPEC_CFG.paladin = { idle: 'idleP', crouch: 'crouchP', aura: '190,225,255', power: ['OATH OF LIGHT', '光の誓い'] };
SPEC_POWER.paladin = { t: 600 }; SPEC_POWER_POSE.paladin = 'alPower';

// ---------- the frame data: 発生 su (the first frame it can hit), 持続 ac, 硬直 rc, 硬直差 on guard g / on hit ht, damage dm, height h ----------
// box: what hits — 'sword' (the blade, from the pommel to the tip), 'shield' (the shield on his back arm) or 'both'; the box in the table's pose is measured, not typed
const ALN = { // normals (foot: his footwork; fx: the holy light on the strike; wr: the wrist; ext: a blade of light past the tip)
  U: { l: 'Shield Jab', h: 'high', su: 11, ac: 3, rc: 10, g: -3, ht: 4, dm: 29, pose: 'alJab', wind: 'alJabW', box: 'shield', foot: ['shuffle', 22], fx: 'ring', cx: 'tech' },
  J: { l: 'Low Cut', h: 'low', su: 13, ac: 4, rc: 12, g: -6, ht: 2, dm: 41, pose: 'alJLow', wind: 'alLowW', box: 'sword', foot: ['step', 14], fx: 'slashLow', cx: 'tech' },
  I: { l: 'Heavy Cleave', h: 'high', su: 17, ac: 5, rc: 17, g: -10, ht: null, dm: 58, pose: 'alHeavy', wind: 'alHeavyW', box: 'sword', foot: ['plant'], fx: 'cross', cx: 'tech', set: { kd: true } },
  K: { l: 'Heavy Thrust', h: 'mid', su: 18, ac: 4, rc: 16, g: -12, ht: 1, dm: 66, pose: 'alThrust', wind: 'alThrustW', box: 'sword', foot: ['lunge', 26], fx: 'spark', ext: 20, cx: 'tech' },
  dU: { l: 'Crouch Shield Jab', h: 'low', su: 11, ac: 3, rc: 9, g: -4, ht: 3, dm: 33, pose: 'alCrJab', wind: 'alCrJabW', box: 'shield', foot: ['shuffle', 14], fx: 'ring', cx: 'tech' },
  dJ: { l: 'Crouch Sword Poke', h: 'low', su: 12, ac: 4, rc: 12, g: -5, ht: 2, dm: 37, pose: 'alPoke', wind: 'alPokeW', box: 'sword', foot: ['step', 12], fx: 'spark', cx: 'tech' },
  dI: { l: 'Rising Blade', h: 'high', su: 15, ac: 4, rc: 19, g: -16, ht: 'launch', dm: 80, pose: 'alRiseCut', wind: 'alRiseBack', box: 'sword', foot: ['plant'], fx: 'slashUp', cx: 'tech' },
  dK: { l: 'Shield Trip', h: 'low', su: 16, ac: 4, rc: 18, g: -13, ht: null, dm: 71, pose: 'alTrip', wind: 'alTripW', box: 'shield', foot: ['step', 16], fx: 'dust', cx: 'tech', set: { kd: true } },
};
const ALS = { // string hits (the first hit is the normal itself)
  p2: { l: 'Shield Bash', h: 'mid', su: 11, ac: 3, rc: 10, g: -4, dm: 13, pose: 'alBash', wind: 'alBashW', box: 'shield', foot: ['shuffle', 12], fx: 'ring' },
  p3: { l: 'Rising Slash', h: 'mid', su: 12, ac: 4, rc: 10, g: -4, dm: 14, pose: 'alUp', wind: 'alUpW', box: 'sword', foot: ['step', 10], fx: 'slashUp' },
  p4: { l: 'Overhead Cleave', h: 'mid', su: 13, ac: 4, rc: 12, g: -6, dm: 15, pose: 'alChop', wind: 'alChopW', box: 'sword', foot: ['plant'], fx: 'slash' },
  pF: { l: 'Holy Thrust', h: 'mid', su: 18, ac: 5, rc: 22, g: -18, dm: 80, pose: 'alHoly', wind: 'alHolyW', box: 'sword', foot: ['lunge', 30], fx: 'spark', ext: 50, cx: 'super', set: { kd: true, kdVx: 8 } },
  pL: { l: "Heaven's Rise", h: 'mid', su: 17, ac: 4, rc: 20, g: -14, ht: 'launch', dm: 75, pose: 'alAsc', wind: 'alAscW', box: 'shield', foot: ['plant'], fx: 'beam', cx: 'super' },
  pE: { l: 'Bulwark Breaker', h: 'mid', su: 18, ac: 5, rc: 22, g: -18, dm: 80, pose: 'alBreak', wind: 'alBreakW', box: 'both', foot: ['hop', 16, 14], fx: 'cross', cx: 'super', set: { kd: true, kdVx: 8, multi: 1, lastDmg: null } },
  pl2: { l: 'Low Cut 2', h: 'low', su: 11, ac: 4, rc: 11, g: -6, dm: 14, pose: 'alLowB', wind: 'alLowBW', box: 'sword', foot: ['step', 10], fx: 'slashLow' },
  plE: { l: 'Shield Sweep', h: 'low', su: 17, ac: 4, rc: 22, g: -16, dm: 80, pose: 'alSweep', wind: 'alSweepW', box: 'shield', foot: ['lunge', 22], fx: 'dust', cx: 'super', set: { kd: true } },
  pUI: { l: 'Low Cleave', h: 'low', su: 18, ac: 4, rc: 22, g: -16, ht: 'launch', dm: 80, pose: 'alLowUp', wind: 'alLowUpW', box: 'sword', foot: ['step', 14], fx: 'slashLow', cx: 'super' },
  pUK: { l: 'Tripping Shield', h: 'low', su: 17, ac: 4, rc: 20, g: -14, dm: 71, pose: 'alHook', wind: 'alHookW', box: 'shield', foot: ['step', 14], fx: 'dust', cx: 'super', set: { kd: true } },
};
// jump attacks: a blow each from a sensible distance (0.5 x the ground damage)
const ALA = {
  p0: { l: 'Air Pommel', pose: 'alAirPommel', wind: 'alAirW', dm: 14, set: { hitbox: [10, 100, 30, 120] } },
  k0: { l: 'Air Knee', pose: 'alAirKnee', wind: 'alAirW', dm: 16, set: { hitbox: [10, 90, 10, 90] } },
  p1: { l: 'Air Cleave', pose: 'alAirCut', wind: 'alAirW', dm: 23, set: { hitbox: [10, 140, 0, 130] } },
  k1: { l: 'Air Shield Drop', pose: 'alAirDrop', wind: 'alAirW', dm: 20, set: { hitbox: [0, 120, 0, 100] } },
};
CHARS.paladin.frames = {};
for (const [k, e] of Object.entries(ALN)) CHARS.paladin.frames[k] = { su: e.su, act: e.ac, rec: e.rc + 1, blk: e.g };
for (const [k, e] of Object.entries(ALS)) CHARS.paladin.frames['$' + k] = { su: e.su, act: e.ac, rec: e.rc + 1, blk: e.g };
for (const t of [ALN, ALS]) for (const e of Object.values(t)) SPEC.paladin.HT[e.l] = e.h;

// ---------- hit boxes: the sword or the shield, as drawn (aldricParts in hits.js), measured at the strike pose for the table and the CPU ----------
const AL_GEO = {};
function alGeom(pn, wr, ext, mode) { // [x0, x1, y0, y1] in px from where he stands, at his scale
  const k = [pn, wr, ext, mode].join('|'); if (AL_GEO[k]) return AL_GEO[k];
  const P_ = POSES[pn], J = solve(P_), hu = hipFor(P_), s = CHARS.paladin.scale, xs = [], ys = [];
  if (mode !== 'shield') { const [ux, uy] = swordDir(J, wr, null), len = 104 + (ext || 0); for (const t of [-16, 12 + len]) { xs.push(J.h1[0] + ux * t); ys.push(J.h1[1] + uy * t); } }
  if (mode !== 'sword') { const c = [J.h2[0] + 6, J.h2[1] - 6]; xs.push(c[0] - 20, c[0] + 20); ys.push(c[1] - 40, c[1] + 30); }
  return AL_GEO[k] = [Math.max(0, Math.round(Math.min(...xs) * s)), Math.round(Math.max(...xs) * s), Math.max(0, Math.round((Math.min(...ys) + hu) * s)), Math.round((Math.max(...ys) + hu) * s)];
}
function alParts(f, mv, mode) { // his blow's boxes this frame: the blade swept since the last frame, and/or the shield
  const J = solve(livePose(f)), s = f.ch.scale, d = f.facing, hu = f.hipUp || 0, W_ = p => lbRot(f, [f.x + (f.animDX || 0) + d * s * p[0], f.y + s * (p[1] + hu)]), r = 12 * s;
  const sq = (p, hw, hh) => ({ x0: p[0] - hw, x1: p[0] + hw, y0: Math.max(0, p[1] - hh), y1: p[1] + hh }), out = [];
  if (mode !== 'shield') {
    const [ux, uy] = swordDir(J, mv.wrist != null ? mv.wrist : 0.25, null), len = 104 + staffExtAt(f, mv), seg = [W_([J.h1[0] - ux * 16, J.h1[1] - uy * 16]), W_([J.h1[0] + ux * (12 + len), J.h1[1] + uy * (12 + len)])];
    const prev = mv.swSeg && mv.swSegMf === f.mf - 1 ? mv.swSeg : null; mv.swSeg = seg; mv.swSegMf = f.mf;
    const Lp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], segs = prev ? [0.34, 0.67, 1].map(t => [Lp(prev[0], seg[0], t), Lp(prev[1], seg[1], t)]) : [seg];
    for (const [a, b] of segs) for (let i = 0; i <= 6; i++) out.push(sq(Lp(a, b, i / 6), r, r)); }
  if (mode !== 'sword') { const c = W_([J.h2[0] + 6, J.h2[1] - 6]); out.push({ x0: c[0] - 20 * s, x1: c[0] + 20 * s, y0: Math.max(0, c[1] - 40 * s), y1: c[1] + 30 * s }); }
  return out;
}
{ const base = aldricParts; aldricParts = function (f, mv) {
  if (!isSpec(f)) return base.apply(this, arguments);
  if (mv.kAirTech && (mv.id === 'alSmite' || mv.id === 'alShieldDrop')) return alParts(f, mv, mv.id === 'alSmite' ? 'sword' : 'shield'); // (his air techniques: the blade of the Smiting Dive, the shield of the Shield Drop — as drawn)
  if (mv.kSeq || mv.alFixed || !mv.alBox) return [boxOf(f, mv.hitbox)]; // (a technique, a shot, a parry's answer: the table's own box)
  return alParts(f, mv, mv.alBox); }; }

// ---------- footwork and the light of every strike ----------
const alHoly = (x, y, col) => parts.push({ type: 'ring', x, y, r: 6, vr: 5, life: 12, max: 12, col: col || '190,225,255' });
function alStrikeFx(f, mv, kind) { // where the blow is: the middle of its box
  const hb = mv.hitbox; if (!hb) return; const d = f.facing, x = f.x + d * Math.min(hb[1], 170) * 0.85, y = GROUND - f.y - (hb[2] + hb[3]) / 2, col = '190,225,255';
  const sp = n => { for (let i = 0; i < n; i++) parts.push({ type: 'spark', x: x + rnd(-14, 14), y: y + rnd(-14, 14), vx: d * rnd(1, 4), vy: rnd(-2, 2), life: 14, max: 14, col: '235,245,255' }); };
  if (kind === 'ring') { alHoly(x, y); sp(3); sfx('palm'); }
  else if (kind === 'slash' || kind === 'slashUp' || kind === 'slashLow') { parts.push({ type: 'slashx', x, y: kind === 'slashLow' ? GROUND - 24 : y, r: 44, life: 12, max: 12, col, rot: kind === 'slashUp' ? -Math.PI / 4 : Math.PI / 4 }); sfx('slash'); sp(2); }
  else if (kind === 'cross') { for (const rot of [0, Math.PI / 2]) parts.push({ type: 'slashx', x, y, r: 50, life: 14, max: 14, col, rot }); sfx('slash'); game.shake = Math.max(game.shake, 2); }
  else if (kind === 'beam') { parts.push({ type: 'lbeam', x: f.x + d * 70, w: 30, life: 14, max: 14 }); sp(5); sfx('orb'); }
  else if (kind === 'dust') { dustAt(f.x + d * 50, true); sfx('land'); game.shake = Math.max(game.shake, 2); sp(2); }
  else if (kind === 'spark') { sp(6); alHoly(x, y, '235,245,255'); sfx('slash'); }
}
function alFoot(kind, a, b) { // the lead-up: from the start of the move through its startup (the strike frame is startup + 1)
  const fwd = kuroStep(a || 0);
  return (f, o, mf) => { const mv = f.move, S = mv.startup, half = Math.max(1, Math.floor(S / 2)), gap = Math.abs(o.x - f.x), room = Math.max(0, gap - 44);
    if (kind === 'step') return fwd(f, o, mf);
    if (kind === 'shuffle') { fwd(f, o, mf); if (mf > half && mf <= S && mf % 4 === 0) parts.push({ type: 'smoke', x: f.x - f.facing * rnd(4, 20), y: GROUND - rnd(2, 8), vx: -f.facing * rnd(0.4, 1.2), vy: -rnd(0.1, 0.4), r: rnd(3, 6), vr: 0.3, life: 12, max: 12, col: '200,210,225' }); return; }
    f.vx = 0;
    if (kind === 'plant') { if (mf === S) { f.x = clamp(f.x + f.facing * Math.min(8, room) * 0.5, WALL_L, WALL_R); } return; }
    if (kind === 'lunge') { const from = Math.floor(S * 0.6); if (mf > from && mf <= S && f.y <= 0) f.x = clamp(f.x + f.facing * Math.min(a / Math.max(1, S - from), room), WALL_L, WALL_R); if (mf > from && mf <= S && mf % 2 === 0) parts.push({ type: 'smoke', x: f.x - f.facing * rnd(8, 26), y: GROUND - rnd(2, 10), vx: -f.facing * rnd(0.5, 1.5), vy: -rnd(0.1, 0.4), r: rnd(4, 7), vr: 0.3, life: 14, max: 14, col: '200,210,225' }); return; }
    if (kind === 'hop') { f.y = mf <= S ? a * Math.sin(Math.PI * Math.min(1, mf / S)) : 0; if (mf > half && mf <= S) f.x = clamp(f.x + f.facing * Math.min((b || 0) / Math.max(1, S - half), room), WALL_L, WALL_R); if (mf === 1) puffCol(f.x, 10, '200,210,225'); } };
}

// ---------- applying the table to his moves ----------
function alPoseFn(f, mf) { // from where he was into the wind-up pose, then (by the end of the startup) the strike pose, held through the active frames
  const mv = f.move, S = mv.startup, end = S + mv.active; if (mf > end) return null;
  const P_ = POSES[mv.pose] || POSES.jab, W_ = POSES[mv.wind] || P_, prev = f.prevPose || W_; if (mf >= S) return P_;
  const e = clamp(mf / Math.max(1, S), 0, 1);
  return e < 0.55 ? lerpPose(prev, W_, ease(e / 0.55)) : lerpPose(W_, P_, ease((e - 0.55) / 0.45)); // (gather for the first half of the startup, then the strike)
}
const AL_LIGHT = new Set(['U', 'J', 'dU', 'dJ', 'p2', 'p3', 'p4', 'pl2']);
function alDress(mv, e, key) {
  if (!mv || !e) return mv;
  const P0 = KUP[AL_LIGHT.has(key) ? 'light' : 'heavy'];
  if (e.l) mv.label = e.l; if (e.dm != null) mv.dmg = e.dm;
  mv.pose = e.pose; mv.wind = e.wind || e.pose; mv.prePose = mv.wind; mv.poseFn = alPoseFn; mv.hitFrom = null; mv.pre = 0;
  mv.wrist = e.wr != null ? e.wr : 0.25; mv.staffExt = e.ext || 0; mv.extFrom = null; mv.spinStaff = null; mv.spinWind = null; mv.drawFX = null; mv.lunge = null;
  if (e.set) Object.assign(mv, e.set);
  mv.push = P0.push; mv.bpush = P0.bpush; mv.guardPush = P0.bpush;
  if (e.g != null) mv.advBlock = mv.blockAdv = e.g;
  if (typeof e.ht === 'number') { mv.specHit = mv.advHit = mv.hitAdv = e.ht; } else if (e.ht === 'launch') { mv.launch = true; mv.kd = false; mv.launchVy = mv.launchVy || 13; }
  mv.kSpec = false; mv.kCx = e.cx || null; mv.antiDone = true; mv.fmDone = true; mv.selfMove = true; mv.stepIn = 0; mv.alBox = e.box; mv.alFixed = false;
  mv.low = e.h === 'low'; mv.high = e.h === 'high';
  mv.startup = Math.max(2, e.su - 2); mv.hitbox = alGeom(e.pose, mv.wrist, mv.staffExt, e.box);
  const foot = e.foot ? alFoot(e.foot[0], e.foot[1], e.foot[2]) : null, fx = e.fx;
  if (e.foot && e.foot[0] === 'hop') mv.manualY = true;
  mv.onFrame = (f, o, mf) => { if (foot) foot(f, o, mf); else f.vx = 0; if (mf === mv.startup + 1 && fx) alStrikeFx(f, mv, fx); };
  return mv;
}
{ const base = normalMove; normalMove = function (ch, kind, str, stance) { const mv = base.apply(this, arguments); if (!mv || ch !== CHARS.paladin) return mv;
  if (stance === 'j') return alAir(mv, kind + str);
  const key = (stance === 'c' ? 'd' : '') + NORMAL_KEY[kind + str], e = ALN[key]; return e ? alDress(mv, e, key) : mv; }; }
{ const base = chainMove; chainMove = function (id, f) { const mv = base.apply(this, arguments); if (!mv || f.key !== 'paladin') return mv;
  const e = ALS[id]; if (e) { alDress(mv, e, id); mv.framesDone = false; } return mv; }; }
function alAir(mv, key) { const e = ALA[key]; if (!e) return mv; mv.label = e.l; mv.dmg = e.dm; mv.pose = e.pose; mv.wind = e.wind; mv.prePose = e.wind; Object.assign(mv, e.set); mv.alBox = key[0] === 'p' ? 'sword' : 'shield'; if (key === 'k0') mv.alBox = 'shield'; mv.wrist = 0.25; mv.poseFn = alPoseFn; mv.hitFrom = null; mv.antiDone = true; return mv; }

// ---------- his techniques: each one hit (a sequence built like Mei's), with a pose, a footwork and a light of its own ----------
const ALQ = { // (the shots and the parries are listed too, for the move list and the CPU)
  alRampart: { l: 'Rampart Charge', h: 'mid', su: 22, ac: 6, rc: 18, g: -10, ht: 'hit:kd', a: [10, 135, 20, 170], dm: 67, tr: 255, go: 'dash', goPose: 'alRamp', wind: 'alRampW', pose: 'alRamp', armor: 1, wr: 0 },
  alJudge: { l: 'Judgement Thrust', h: 'mid', su: 20, ac: 5, rc: 22, g: -14, ht: 'hit:launch', a: [30, 190, 80, 140], dm: 85, tr: 200, go: 'dash', goPose: 'alJudgeW', wind: 'alJudgeW', pose: 'alJudge', ext: 60, wr: 0 },
  alCrouchSlash: { l: 'Crouching Slash', h: 'low', su: 24, ac: 8, rc: 22, g: -13, ht: 'hit:bounce', a: [20, 150, 0, 60], dm: 81, tr: 260, go: 'dash', goPose: 'alSlashW', wind: 'alSlashW', pose: 'alSlash' },
  alLeap: { l: 'Crusader Leap', h: 'mid', su: 30, ac: 5, rc: 24, g: -15, ht: 'hit:bounce', a: [-30, 140, 0, 120], dm: 85, tr: 320, go: 'leap', goPose: 'alLeapW', wind: 'alLeapW', pose: 'alLeap' },
  alFloor: { l: 'Floor Breaker', h: 'low', su: 20, ac: 8, rc: 18, g: -14, ht: 'hit:launch', a: [10, 190, 0, 44], dm: 70, tr: 0, go: 'none', wind: 'alFloorW', pose: 'alFloor', wr: 0 }, // ← ← + K: down on one knee, the shield's edge driven into the floor; a crack of light runs along it
};
{ const hit = (l, h, su, ac, rc, g, ht, a, dm, o) => ({ l, h, su, ac, rc, g, ht, a, dm, ...(o || {}) });
  for (const [id, e] of Object.entries(ALQ)) { const d = specSeqDef({ nm: e.l, hits: [hit(e.l, e.h, e.su, e.ac, e.rc, e.g, e.ht, e.a, e.dm, { tr: e.tr, cx: e.ht === 'hit:kd' ? null : 'super' })] }, { go: e.go, goPose: e.goPose, winds: [e.wind], poses: [e.pose] }, { owner: 'paladin' });
    if (e.armor) d.armor = [4, e.su - 1 + e.ac]; KSEQ[id] = d; SPEC.paladin.ids.add(id); SPEC.paladin.HT[e.l] = e.h; }
  // the air techniques: → → + I in the air the Smiting Dive (the sword driven down on them), ← ← + K the Shield Drop (the shield dropped on them): 70 damage each
  const ah = (l, ht, a, su) => ({ l, h: 'mid', su, ac: 4, rc: 24, g: null, ht, a, dm: 70 });
  const sm = specSeqDef({ nm: 'Smiting Dive', hits: [ah('Smiting Dive', 'hit:kd', [10, 130, 0, 200], 12)] }, { go: 'air', air: 'swoop', floor: true, winds: ['alAirW'], poses: ['alAirSmite'] }, { owner: 'paladin' });
  const sd = specSeqDef({ nm: 'Shield Drop', hits: [ah('Shield Drop', 'hit:bounce', [-10, 110, 0, 200], 12)] }, { go: 'air', air: 'dive', floor: true, winds: ['alAirW'], poses: ['alAirBash'] }, { owner: 'paladin' });
  KSEQ.alSmite = sm; KSEQ.alShieldDrop = sd; SPEC.paladin.ids.add('alSmite'); SPEC.paladin.ids.add('alShieldDrop'); SPEC.paladin.HT['Smiting Dive'] = 'mid'; SPEC.paladin.HT['Shield Drop'] = 'mid';
  // the desperation tackle: the Shield Charge (35% of the guard meter, armored from the first frame through the hit)
  const tk = specSeqDef({ nm: 'Desperate Shield Charge', hits: [hit('Shield Charge', 'mid', 15, 5, 34, -22, 'hit:launch', [10, 100, 30, 170], 60, { tr: 330, cx: 'super' })] }, { go: 'dash', goPose: 'alTkSet', winds: ['alTkSet'], poses: ['alTk'], tackle: true }, { owner: 'paladin', tackle: true });
  tk.armor = [1, tk.hits[0].su - 1 + tk.hits[0].act]; KSEQ.alTackle = tk; SPEC.paladin.ids.add('alTackle'); SPEC.paladin.HT['Shield Charge'] = 'mid';
  // Lv2 (2 bars): the Cross of Judgement — six cuts, the last a cross of light that knocks them down: 245 in all (the last counts double)
  const cuts = [['Rising Oath Cut', [20, 160, 40, 170]], ['Left Oath Cut', [20, 170, 30, 150]], ['Right Oath Cut', [20, 170, 30, 150]], ['Shield Oath Bash', [20, 120, 50, 150]], ['Oath Thrust', [20, 200, 80, 140]]];
  const hs = cuts.map(([l, a], i) => hit(l, 'mid', i ? 6 : 22, 3, 0, null, null, a, 35, i ? { adv: 14 } : { tr: 160 })); hs.push(hit('Cross of Judgement', 'mid', 9, 4, 30, null, 'hit:kd', [10, 190, 0, 220], 70, { adv: 10 }));
  const l2 = specSeqDef({ nm: 'Lv2 Super: Cross of Judgement', hits: hs }, { go: 'dash', goPose: 'alOathA', winds: ['alOathA', 'alOathA', 'alOathA', 'alBashW', 'alJudgeW', 'alOathE'], poses: ['alUp', 'alOathB', 'alOathC', 'alBash', 'alOathD', 'alOathF'] }, { owner: 'paladin', sup: 2, name: 'CROSS OF JUDGEMENT', gap: -1 });
  KSEQ.alOath = l2; SPEC.paladin.ids.add('alOath'); for (const h of hs) SPEC.paladin.HT[h.l] = 'mid';
  // Lv3 (3 bars): the Sanctuary — he plants the sword, wings of light open and a dome swells; eight pulses burn everything inside, then it bursts: 395 in all (the last counts double)
  const ps = []; for (let i = 0; i < 8; i++) ps.push(hit('Sanctuary Pulse', 'mid', i ? 6 : 20, 3, 0, null, null, [-215, 215, 0, 230], i < 4 ? 40 : 39, {})); ps.push(hit('Sanctuary Burst', 'mid', 8, 4, 32, null, 'hit:kd', [-225, 225, 0, 250], 79, {}));
  const l3 = specSeqDef({ nm: 'Lv3 Super: Sanctuary', hits: ps }, { go: 'none', winds: ['alSancW'], poses: ['alSanc'] }, { owner: 'paladin', sup: 3, name: 'SANCTUARY', gap: -1 });
  KSEQ.alSanctuary = l3; SPEC.paladin.ids.add('alSanctuary'); SPEC.paladin.HT['Sanctuary Pulse'] = 'mid'; SPEC.paladin.HT['Sanctuary Burst'] = 'mid';
  // the grab (U + I): the same as the others', with his own poses (spec-grab.js)
  if (typeof specGrabAdd === 'function') specGrabAdd('paladin', { reach: 'alGrabReach', hold: 'alGrabHold', throw: 'alGrabThrow' });
}

// ---------- the shield has a price: the parries cost guard meter, and with the meter empty there are no parries and no Aegis ----------
// (the Bulwark, Riposte and Rising Parries take 15% of the guard meter each; while it is empty — 15 s for him — neither they nor the Aegis can be used)
const AL_PARRY_COST = 0, /* (owner, 1.7.14: a parry no longer uses the guard meter, and works with the meter empty) */ AL_PARRY_IDS = new Set(['plParryRise', 'plParryStun', 'plPray']);
{ const base = resolveSpecial; resolveSpecial = function (f, o, inp) { const r = base.apply(this, arguments);
  if (f && f.key === 'paladin' && r) { if (r === 'plAegis' && f.guardOutT > 0) return null; }
  return r; }; }
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  if (f && f.key === 'paladin' && f.state === 'attack' && f.move && AL_PARRY_IDS.has(f.move.id) && !f.move.alPaid) { f.move.alPaid = true; if (AL_PARRY_COST > 0) { f.guard = Math.max(0, f.guard - AL_PARRY_COST); f.guardIdle = 0; popText(f.x, GROUND - f.y - 150, '-' + AL_PARRY_COST + '%', '190,225,255'); } }
  return r; }; }

// ---------- P + K and its relatives ----------
{ const base = kuroSuperId; kuroSuperId = function (f, inp) { if (f.key !== 'paladin') return base.apply(this, arguments);
  if (f.y > 0) return null; // (no air supers)
  if (inp.ff) return f.meter >= 300 ? 'alSanctuary' : null;
  if (inp.bb) return f.meter >= 200 ? 'alOath' : null;
  if (inp.down) return f.guard >= TACKLE_GUARD ? 'alTackle' : null;
  return f.meter >= 100 && !(f.kAwake > 0) ? 'specPower' : null; }; }
// the power-up (P + K, 1 bar): the Oath of Light. A long, unguarded gathering — a hit cancels it — then 10 s in which a halo of light wards him:
// his guard meter refills fast and each guarded hit costs him half as much, his moves are 3 frames less punishable on guard, and (as for the others) every blow does 1.25 x damage
const AL_OATH = { refill: 0.3, cost: 0.5, adv: 3, take: 0.8 }; // (take, 1.8.7: he loses a fifth less health while the oath lasts)
{ const base = specPowerMove; specPowerMove = function () { const mv = base.apply(this, arguments), pf = mv.poseFn, of = mv.onFrame;
  mv.poseFn = (f, mf) => { if (f.key !== 'paladin') return pf(f, mf); const R = POSES.idleP, C = POSES.alPowerSet, P_ = POSES.alPower; // (he kneels to the planted sword, then sword and shield go up to the sky)
    return mf <= 18 ? lerpPose(f.prevPose || R, C, ease(Math.min(1, mf / 10))) : mf <= 48 ? lerpPose(C, P_, ease(Math.min(1, (mf - 18) / 14))) : lerpPose(P_, R, ease(Math.min(1, (mf - 48) / 18))); };
  mv.onFrame = (f, o, mf) => { of(f, o, mf); if (f.key !== 'paladin') return; mv.wrist = 0;
    if (mf === 18) { parts.push({ type: 'lbeam', x: f.x, w: 34, life: 40, max: 40 }); sfx('orb'); }
    if (mf > 4 && mf < 48 && mf % 2 === 0) parts.push({ type: 'aura', x: f.x + rnd(-40, 40), y: GROUND - 260, vx: 0, vy: 3.2, life: 28, max: 28, r: rnd(2, 4), col: '255,240,190' }); // (light falls onto him from above)
    if (mf === 48) { for (const r of [10, 6]) parts.push({ type: 'ering', x: f.x, y: GROUND - 4, r, vr: 14 + r, life: 26, max: 26, col: '255,235,170' }); } };
  return mv; }; }
{ const base = update; update = function (f, o, inp) {
  if (f && f.key === 'paladin' && isSpec(f)) {
    if (f.kAwake > 0) { if (!['blockstun', 'gbreak'].includes(f.state) && !(f.aegisT > 0)) f.guard = Math.min(100, f.guard + AL_OATH.refill); /* (not while the Aegis is up: it has to pay for itself) */ f.guardIdle = Math.max(f.guardIdle || 0, 46); }
    if (f.shieldOut && !projs.some(p => p.owner === f && p.type === 'alshield' && !p.dead)) f.shieldOut = false; // (the thrown shield is back on his arm)
  }
  return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) { if (d && d.key === 'paladin' && isSpec(d) && d.kAwake > 0 && h && h.dmg) arguments[2] = { ...h, dmg: Math.max(1, Math.round(h.dmg * AL_OATH.take)) }; return base.apply(this, arguments); }; }
{ const base = guardCost; guardCost = function (a, d, h, big) { const r = base.apply(this, arguments); return d && d.key === 'paladin' && isSpec(d) && d.kAwake > 0 ? r * AL_OATH.cost : r; }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  const mv = a && a.key === 'paladin' && isSpec(a) && a.kAwake > 0 && a.state === 'attack' && a.move;
  if (mv && !mv.alOath && mv.blockAdv != null && mv.blockAdv < 0) { mv.alOath = true; mv.blockAdv = mv.advBlock = Math.min(0, mv.blockAdv + AL_OATH.adv); } // (less punishable on guard while the oath lasts)
  return base.apply(this, arguments); }; }
{ const base = drawFighter; drawFighter = function (f) { const r = base.apply(this, arguments);
  if (f && f.key === 'paladin' && isSpec(f) && f.kAwake > 0 && !f.hidden) { const s = f.ch.scale, X = f.x + (f.animDX || 0), Y = GROUND - f.y - 205 * s, fade = Math.min(1, f.kAwake / 40), t = globalT; // a halo over his helm, and a faint ring of light on the floor
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 3; ctx.strokeStyle = `rgba(255,235,170,${0.85 * fade})`; ctx.beginPath(); ctx.ellipse(X, Y, 24 * s, 7 * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 7; ctx.strokeStyle = `rgba(255,225,140,${0.18 * fade})`; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = `rgba(255,240,200,${0.5 * fade})`; ctx.beginPath(); ctx.ellipse(f.x, GROUND - f.y - 3, (56 + 4 * Math.sin(t * 0.1)) * s, 9 * s, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
  return r; }; }

// ---------- the shots: ← → + U the Light Wave (a crescent of light), ← → + I the Shield Throw (the shield flung out, spinning) ----------
const ALT_SHOT = { alLightWave: { l: 'Light Wave', h: 'mid', su: 18, rc: 20, g: 6, ht: 10, dm: 32 }, alShieldThrow: { l: 'Shield Throw', h: 'mid', su: 22, rc: 22, g: 8, ht: 12, dm: 46 } };
for (const e of Object.values(ALT_SHOT)) { SPEC.paladin.HT[e.l] = e.h; SPEC_SHOT[e.l] = { hit: e.ht, blk: e.g, kd: false }; }
function alShotPose(f, mf) { const mv = f.move, S = mv.startup, P_ = POSES[mv.pose], W_ = POSES[mv.wind], h = Math.max(1, S * 0.6); if (mf > S + 8) return null; if (mf >= S) return P_;
  return mf < h ? lerpPose(f.prevPose || W_, W_, ease(mf / h)) : lerpPose(W_, P_, ease(clamp((mf - h) / Math.max(1, S - h), 0, 1))); }
function alShotMove(id) { const e = ALT_SHOT[id], wave = id === 'alLightWave';
  return { id, label: e.l, startup: e.su - 1, active: 1, recovery: e.rc, wind: wave ? 'alWaveW' : 'alThrowW', pose: wave ? 'alWave' : 'alThrow', prePose: wave ? 'alWaveW' : 'alThrowW', wrist: wave ? 0.1 : 0.25, hitbox: null, dmg: 0, selfMove: true, noGuardLag: true, antiDone: true, fmDone: true, framesDone: true, poseFn: alShotPose,
    blockAdv: e.g, advBlock: e.g,
    onFrame(f, o, mf) { f.vx = 0; const S = f.move.startup;
      if (mf === 2) sfx('draw');
      if (mf === S) { sfx(wave ? 'slash' : 'throw'); game.shake = Math.max(game.shake, 2);
        if (wave) spawnPJ(f, 'alwave', { x: f.x + f.facing * 56, y: 98, vx: f.facing * 11, life: 50, r: 28, label: e.l, dmg: e.dm, stun: 24, bstun: 14, push: 1.2, hitstop: 7, chip: true, height: 'mid', gdrain: 6 });
        else { f.shieldOut = true; spawnPJ(f, 'alshield', { x: f.x + f.facing * 50, y: 100, vx: f.facing * 14, life: 36, r: 30, label: e.l, dmg: e.dm, stun: 28, bstun: 18, push: 1.5, hitstop: 8, chip: true, height: 'mid', gdrain: 10, stunT: 52, stunKind: 'holy' }); } } } };
}
{ const base = drawProjBase; drawProjBase = function (p) {
  if (p.type === 'alshield') return base.call(this, { ...p, type: 'aegis' }); // (the thrown shield, spinning edge over edge)
  if (p.type === 'alwave') { const x = p.x, y = GROUND - p.y, d = p.dir || 1, fade = Math.min(1, p.life / 8);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.scale(d, 1);
    for (const [w, a, c] of [[16, 0.22, '150,205,255'], [8, 0.55, '200,230,255'], [3, 0.95, '255,255,255']]) { ctx.lineWidth = w; ctx.strokeStyle = `rgba(${c},${a * fade})`; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-34, 0, 46, -1.0, 1.0); ctx.stroke(); }
    if (p.t % 2 === 0) parts.push({ type: 'spark', x: x - d * 20, y: y + rnd(-26, 26), vx: -d * rnd(1, 3), vy: rnd(-1, 1), life: 10, max: 10, col: '235,245,255' });
    ctx.restore(); return; }
  return base.apply(this, arguments); }; }
{ const base = specialMove; specialMove = function (id) { if (id === 'alLightWave' || id === 'alShieldThrow') return alShotMove(id);
  const mv = base.apply(this, arguments); if (!mv) return mv;
  if (id === 'plParryRise') Object.assign(mv, { wind: 'alParry', pose: 'alParry', label: 'Bulwark Parry' });
  if (id === 'plParryStun') Object.assign(mv, { wind: 'alParry', pose: 'alParry', label: 'Riposte Parry' });
  if (id === 'plShove') Object.assign(mv, { wind: 'alShove', pose: 'alShove', label: 'Shield Shove' });
  if (id === 'plRiposte') Object.assign(mv, { wind: 'alRiposteW', pose: 'alRiposte', dmg: 60, label: 'Riposte' });
  if (id === 'plRiseStrike') Object.assign(mv, { dmg: 46 });
  return mv; }; }

// ---------- the sequences' own look: the dash, the leap, the supers ----------
const AL_CRACK = [[44, 4], [66, 15], [84, 6], [108, 24], [128, 9], [150, 20], [168, 5], [190, 12]]; // (px in front of him, spike height: ends where the blow ends)
function alCrack(f, s0) { const t = f.mf - s0, n = f.move.active || 8; if (t < 0 || t > n + 12) return; const L = 190, a = t <= n ? 1 : 1 - (t - n) / 12, d = f.facing; // (picture = box: full length on the first live frame, gone after the active frames)
  ctx.save(); ctx.translate(f.x, GROUND); ctx.scale(d, 1); ctx.globalAlpha = Math.max(0, a); ctx.lineJoin = 'miter';
  const line = (w, c) => { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(40, 0); AL_CRACK.forEach(([x], i) => { if (x <= L) ctx.lineTo(x, i % 2 ? 5 : -4); }); ctx.stroke(); }; line(8, 'rgba(120,170,255,.55)'); line(3, '#fff');
  if (t <= n) for (const [x, h] of AL_CRACK) if (x <= L) { const H = h * 1.7 * (1 - 0.35 * t / n); ctx.fillStyle = 'rgba(190,225,255,.75)'; ctx.beginPath(); ctx.moveTo(x - 9, 2); ctx.lineTo(x + 4, -H); ctx.lineTo(x + 9, 2); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x - 3, 2); ctx.lineTo(x + 3, -H * 0.7); ctx.lineTo(x + 4, 2); ctx.closePath(); ctx.fill(); } // (slabs of light standing up out of the crack)
  ctx.restore(); }
const alDome = f => { const mv = f.move, last = mv.startup + mv.active, k = Math.min(1, Math.max(0, (f.mf - 10) / 14)), R = 215 * k, fade = f.mf > last ? Math.max(0, 1 - (f.mf - last) / 8) : 1, y = GROUND;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(f.x, y, R * 0.2, f.x, y, Math.max(1, R)); g.addColorStop(0, `rgba(170,215,255,${0.08 * fade})`); g.addColorStop(0.85, `rgba(170,215,255,${0.22 * fade})`); g.addColorStop(1, 'rgba(170,215,255,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(f.x, y, R, R * 0.92, 0, Math.PI, 2 * Math.PI); ctx.fill();
  ctx.strokeStyle = `rgba(225,242,255,${0.8 * fade})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(f.x, y, R, R * 0.92, 0, Math.PI, 2 * Math.PI); ctx.stroke();
  for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.ellipse(f.x, y, R * i / 4, R * 0.92, 0, Math.PI, 2 * Math.PI); ctx.strokeStyle = `rgba(200,230,255,${0.22 * fade})`; ctx.stroke(); }
  ctx.restore(); };
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!f || f.key !== 'paladin') return mv;
  const e = ALQ[id], H = mv.kHits, S0 = H[0].su, pf = mv.poseFn, d = f.facing, of0 = mv.onFrame;
  const of = mv.super ? of0 : (f2, o2, mf) => { of0(f2, o2, mf); if (mv.hitbox && o2.state === 'knock' && o2.juggle && o2.y - f2.y > 20) { const dy = clamp(o2.y - f2.y, 0, 170), hb = mv.hitbox.slice(); hb[2] += dy; hb[3] += dy; mv.hitbox = hb; } }; // (a technique in a juggle reaches up to them)
  mv.onFrame = of;
  const trail = (f2, n) => { if (f2.y <= 0 && f2.mf % n === 0 && f2.mf < S0 - 1) { dustAt(f2.x - f2.facing * 18, false); parts.push({ type: 'spark', x: f2.x + f2.facing * 40, y: GROUND - rnd(30, 140), vx: -f2.facing * rnd(2, 5), vy: rnd(-1, 1), life: 10, max: 10, col: '255,235,200' }); } };
  if (e) { mv.wrist = e.wr != null ? e.wr : 0.25; mv.staffExt = e.ext || 0; mv.extFrom = S0 - 3; mv.speedFx = id !== 'alLeap'; }
  if (id === 'alRampart') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); trail(f2, 3); if (mf === S0 - 1) { alHoly(f2.x + f2.facing * 80, GROUND - 100, '255,200,150'); sfx('hitH'); game.shake = Math.max(game.shake, 5); } };
  if (id === 'alJudge') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); trail(f2, 4); if (mf === S0 - 1) { sfx('slash'); parts.push({ type: 'slashx', x: f2.x + f2.facing * 170, y: GROUND - 110, r: 34, life: 10, max: 10, col: '190,225,255', rot: Math.PI / 4 }); parts.push({ type: 'lbeam', x: f2.x + f2.facing * 120, w: 22, life: 10, max: 10 }); } };
  if (id === 'alCrouchSlash') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); trail(f2, 3); if (mf === S0 - 1) { sfx('slash'); parts.push({ type: 'slashx', x: f2.x + f2.facing * 110, y: GROUND - 26, r: 44, life: 12, max: 12, col: '190,225,255', rot: Math.PI / 4 }); dustAt(f2.x + f2.facing * 60, true); } };
  if (id === 'alFloor') { mv.speedFx = false; mv.noSmear = true; mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); f2.vx = 0; if (mf === 3) sfx('charge'); if (mf === S0 - 1) { sfx('hitH'); dustAt(f2.x + f2.facing * 44, true); game.shake = Math.max(game.shake, 7); } };
    mv.drawFX = f2 => alCrack(f2, S0 - 1); }
  if (id === 'alLeap') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === 3) { sfx('rise'); dustAt(f2.x, true); }
    if (mf === S0 - 1) { for (const dx of [-90, -40, 40, 90]) parts.push({ type: 'ring', x: f2.x + dx, y: GROUND - 10, r: 6, vr: 6, life: 14, max: 14, col: '190,225,255' }); parts.push({ type: 'lbeam', x: f2.x + f2.facing * 30, w: 30, life: 10, max: 10 }); dustAt(f2.x, true); game.shake = Math.max(game.shake, 9); sfx('hitH'); } };
  if (id === 'alSmite' || id === 'alShieldDrop') { mv.wrist = id === 'alSmite' ? 0 : 0.25; mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === S0 - 1) { game.shake = Math.max(game.shake, 6); sfx('hitH'); const q = fxOn(f2, o2); parts.push({ type: 'lbeam', x: q.x, w: 24, life: 12, max: 12 }); alHoly(q.x, GROUND - q.y - 30); } }; }
  if (id === 'alTackle') { // the shield charge: low behind the shield, afterimages down the charge (the shared look does the rest)
    mv.wrist = 0; mv.poseFn = (f2, mf) => { if (mf < S0 - 7) return mf <= 5 ? lerpPose(f2.prevPose || POSES.alTkSet, POSES.alTkSet, ease(mf / 5)) : lerpPose(POSES.alTkSet, POSES.alTk, ease(clamp((mf - 5) / Math.max(1, S0 - 12), 0, 1))); return pf(f2, mf); }; }
  if (id === 'alOath') { mv.wrist = 0.25; mv.staffExt = 0;
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); let k = -1; for (let i = 0; i < H.length; i++) if (mf === H[i].su - 1) k = i;
      if (mf < 12 && mf % 3 === 0) parts.push({ type: 'aura', x: f2.x + rnd(-24, 24), y: GROUND - rnd(20, 160), vx: 0, vy: -1.5, life: 14, max: 14, r: 3, col: '255,240,190' });
      if (k >= 0) { const q = fxOn(f2, o2), last = k === H.length - 1, x = q.x, y = GROUND - q.y - 80; parts.push({ type: 'slashx', x, y, r: last ? 56 : 34, life: 12, max: 12, col: '190,225,255', rot: last ? 0 : (k % 2 ? -1 : 1) * Math.PI / 4 }); if (last) parts.push({ type: 'slashx', x, y, r: 56, life: 14, max: 14, col: '190,225,255', rot: Math.PI / 2 }); sfx(last ? 'hitH' : 'slash'); game.shake = Math.max(game.shake, last ? 8 : 2); } }; }
  if (id === 'alSanctuary') { Object.assign(mv, { wings: true, bpush: 0.4, guardPush: 0.4, push: 0.05 }); mv.poseFn = (f2, mf) => mf <= 14 ? lerpPose(f2.prevPose || POSES.alSancW, POSES.alSancW, ease(clamp(mf / 5, 0, 1))) : mf <= S0 - 1 ? lerpPose(POSES.alSancW, POSES.alSanc, ease(clamp((mf - 14) / Math.max(1, S0 - 15), 0, 1))) : POSES.alSanc;
    mv.drawFX = (f2) => { if (f2.mf > 10) alDome(f2); };
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); f2.vx = 0; if (mf === 3) sfx('charge');
      if (mf === S0 - 1) { sfx('super'); cracks(f2.x + f2.facing * 30); game.shake = Math.max(game.shake, 6); }
      f2.guard = Math.min(100, f2.guard + 1.5); // (the light mends his guard; each pulse that lands mends his wounds: AL_SANC_HEAL below)
      let k = -1; for (let i = 0; i < H.length; i++) if (mf === H[i].su - 1) k = i;
      if (k >= 0) { const last = k === H.length - 1; sfx(last ? 'hitH' : 'orb'); parts.push({ type: 'ering', x: f2.x, y: GROUND - 6, r: 20, vr: last ? 16 : 11, life: last ? 20 : 14, max: last ? 20 : 14, col: '190,225,255' }); if (last) game.shake = Math.max(game.shake, 9); } }; }
  return mv; }; }
JA_SUPER['CROSS OF JUDGEMENT'] = '裁きの十字'; JA_SUPER['OATH OF LIGHT'] = '光の誓い';

// ---------- his juggles keep his own moves (the strings from the ground, in a juggle) ----------
{ const base = tryAttack; tryAttack = function (f, o, inp, noLight) {
  if (f.key === 'paladin' && isSpec(f) && inp.btn && f.y <= 0 && !inp.down && inp.btn !== 'lk' && o.state === 'knock' && o.juggle && !resolveSpecial(f, o, inp)) {
    if (noLight && STR[inp.btn[0]] === 0) return false;
    const jm = chainMove(inp.btn === 'lp' ? 'jPalm' : inp.btn === 'hp' ? 'jRise' : 'jSpin', f); startMove(f, jm, jm.str); return true; }
  return base.apply(this, arguments); }; }
// (air normals in a juggle: 0.5 x, as for the others)
{ const base = chainMove; chainMove = function (id, f) { const mv = base.apply(this, arguments); if (mv && f && f.key === 'paladin' && ['jPalm', 'jElbow', 'jUpper', 'jRise'].includes(id)) mv.kCx = 'tech'; if (mv && f && f.key === 'paladin' && id === 'jSpin') mv.kCx = 'super';
  if (mv && f && f.key === 'paladin' && ['aPalm', 'aElbow', 'aKunai', 'aSpin', 'aMeteor', 'airSmash'].includes(id)) { mv.dmg = Math.round((mv.dmg || 0) * 0.5); if (mv.lastDmg) mv.lastDmg = Math.round(mv.lastDmg * 0.5); } return mv; }; }

// ---------- his sample combos (they are also the CPU's combo routes) ----------
const ALDRIC_COMBOS = [
  { name: '1. Five-hit string', cpu: { min: 0, max: 95 }, tail: 'shield bash, rising slash, overhead cleave, holy thrust', ax: 400, bx: 480,
    note: 'U, U, U, U, K: shield bash, rising slash, overhead cleave, and the Holy Thrust that knocks them down.',
    steps: [S('U', 'start', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '2. Heaven’s Rise launcher', cpu: { min: 0, max: 95 }, tail: 'blade lift, sword lift, Cross of Judgement', ax: 400, bx: 480,
    note: '↓ + I: the shield heaves them up. Then the juggle: U, U, K (blade lift, sword lift, Cross of Judgement).',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '3. Low Cleave launcher', cpu: { min: 0, max: 95 }, tail: 'blade lift, sword lift, Cross of Judgement', ax: 400, bx: 480,
    note: 'U, then ↓ + I: a low cleave that lifts them. Then U, U, K. (↓ + K instead trips them.)',
    steps: [S('U', 'start', { btn: 'lp' }), S('↓ + I', 'chain', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '4. Bulwark Breaker', cpu: { min: 0, max: 95 }, tail: '', ax: 400, bx: 480,
    note: 'U, K: the shield smash, then the cleave that leaves a cross of light and knocks them down.',
    steps: [S('U', 'start', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '5. Low string', cpu: { min: 0, max: 95 }, tail: '', ax: 400, bx: 480,
    note: 'J, J, K: low cut, low cut, and the Shield Sweep along the floor that knocks them down.',
    steps: [S('J', 'start', { btn: 'lk' }), S('J', 'chain', { btn: 'lk' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '6. Rising Blade juggle', cpu: { min: 0, max: 95 }, tail: 'blade lift, sword lift, Cross of Judgement', ax: 400, bx: 480,
    note: '↓ + I: the shield comes up from the floor and launches them. U, U, K.',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '7. Judgement Thrust', cpu: { min: 140, max: 320 }, tail: 'blade lift, sword lift, Cross of Judgement', ax: 260, bx: 520,
    note: '→ → + I: a lunging thrust across a third of the stage that launches them. U, U, K.',
    steps: [S('→ → + I', 'start', { btn: 'hp', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '8. Crouching Slash', cpu: { min: 120, max: 300 }, tail: 'Crouching Slash bounce, blade lift, sword lift, Cross of Judgement', ax: 300, bx: 520,
    note: '→ → + J: he drops low and runs in, slashing at their legs. A low that bounces them. U, U, K.',
    steps: [S('→ → + J', 'start', { btn: 'lk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '9. Crusader Leap', cpu: { min: 150, max: 330 }, tail: 'leap bounce, blade lift, sword lift, Cross of Judgement', ax: 260, bx: 520,
    note: '→ → + K: a heavy leap, then he crashes down on them sword first. A bounce. U, U, K.',
    steps: [S('→ → + K', 'start', { btn: 'hk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '10. Rampart Charge', cpu: { min: 160, max: 330 }, tail: '', ax: 260, bx: 560,
    note: '→ → + U: he lowers the shield and charges across the stage, armored, and slams them flat.',
    steps: [S('→ → + U', 'start', { btn: 'lp', ff: true })] },
  { name: '11. Counter-hit Cleave into Judgement Thrust', cpu: { min: 0, max: 105 }, tail: 'Judgement Thrust, blade lift, sword lift, Cross of Judgement', ax: 380, bx: 470, vs: 'kappa', dummy: { inp: { btn: 'hp', bf: true } },
    note: 'Counter hit: I: the greatsword comes down. Cancel it into → → + I. Then U, U, K.',
    steps: [S('I', 'counter', { btn: 'hp' }), S('→ → + I', 'cancel', { btn: 'hp', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '12. Heavy Thrust into Crusader Leap', cpu: { min: 0, max: 110 }, tail: 'leap bounce, blade lift, sword lift, Cross of Judgement', ax: 380, bx: 470,
    note: 'K: the planted thrust. Cancel it into → → + K: the leap bounces them. U, U, K.',
    steps: [S('K', 'start', { btn: 'hk' }), S('→ → + K', 'cancel', { btn: 'hk', ff: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '13. Light Wave', cpu: { min: 150, max: 420 }, tail: 'shield jab, shield bash', ax: 420, bx: 500,
    note: '← → + U: a crescent of light flies across the stage. It leaves him plus on a hit: follow in with U, U.',
    steps: [S('← → + U', 'start', { btn: 'lp', bf: true }), S('U', 'link', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' })] },
  { name: '14. Shield Throw', cpu: { min: 150, max: 420 }, tail: 'shield jab, shield bash', ax: 420, bx: 500,
    note: '← → + I: the shield is flung out spinning. Follow in with U, U.',
    steps: [S('← → + I', 'start', { btn: 'hp', bf: true }), S('U', 'link', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' })] },
  { name: '15. Floor Breaker', cpu: { min: 0, max: 150 }, tail: 'floor breaker, blade lift, sword lift, Cross of Judgement', ax: 400, bx: 500,
    note: '← ← + K: down on one knee, the shield into the floor: a low that launches. U, U, K.',
    steps: [S('← ← + K', 'start', { btn: 'hk', bb: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '16. Riposte Parry', cpu: { parry: true }, tail: 'riposte', ax: 400, bx: 500, dummy: { at: 0, inp: { btn: 'hp' } },
    note: '← ← + I: parry from the 5th frame and answer with a riposte that hurts and knocks them away.',
    steps: [S('← ← + I', 'start', { btn: 'hp', bb: true })] },
  { name: '17. Bulwark Parry', cpu: { parry: true }, tail: 'shield shove, Cross of Judgement', ax: 400, bx: 500, aMeter: 200, dummy: { at: 0, inp: { btn: 'hp' } },
    note: '← ← + U: the Bulwark Parry — from the 5th frame, a blow from the front is caught on the shield and he shoves them away, unhurt. He is free first: dash in and punish with the Lv2 super.',
    steps: [S('← ← + U', 'start', { btn: 'lp', bb: true }), S('← ← + P + K', 'punish', { btn: 'hp', sup: true, bb: true, reach: 80 })] },
  { name: '18. Aegis', tail: 'Cross of Judgement', ax: 400, bx: 500, aMeter: 200, dummy: { at: 14, inp: { btn: 'hp' } },
    note: '← ← + J: after a short cast (it can be countered), a dome of light stops everything from any side for four seconds, and he moves and attacks freely inside it. It uses 40% of his guard meter; each hit wears it down.',
    steps: [S('← ← + J', 'start', { btn: 'lk', bb: true }), S('← ← + P + K', 'start', { btn: 'hp', sup: true, bb: true })] },
  { name: '19. Shield Charge', cpu: { min: 0, max: 260 }, tail: 'blade lift, sword lift, Cross of Judgement', ax: 340, bx: 520,
    note: '↓ + P + K: the Desperate Shield Charge (35% of the guard meter, not MP). Armored from the first frame, it launches them. U, U, K.',
    steps: [S('↓ + P + K', 'start', { btn: 'hp', sup: true, down: true }), S('U', 'air', { btn: 'lp' }), S('U', 'chain', { btn: 'lp' }), S('K', 'chain', { btn: 'hk' })] },
  { name: '20. Oath of Light', cpu: { min: 0, max: 110, meter: true }, tail: 'Heavy Thrust, Cross of Judgement', ax: 380, bx: 470, aMeter: 300,
    note: 'P + K (1 bar): a long gathering of light — a hit cancels it. For 10 s his guard meter refills fast, guarding costs him half, his moves are 3 frames safer on guard, and every blow does 1.25× damage. Here: K, then the Lv2 super.',
    steps: [S('P + K', 'start', { btn: 'hp', sup: true }), S('K', 'start', { btn: 'hk' }), S('← ← + P + K', 'cancel', { btn: 'hp', sup: true, bb: true })] },
  { name: '21. Cross of Judgement (Lv2)', cpu: { min: 0, max: 110, meter: true }, tail: '', ax: 380, bx: 470, aMeter: 200,
    note: 'K, then ← ← + P + K (2 bars): six cuts, the last a cross of light that knocks them down. 245 damage alone (the last hit counts double), about 112 in a combo.',
    steps: [S('K', 'start', { btn: 'hk' }), S('← ← + P + K', 'cancel', { btn: 'hp', sup: true, bb: true })] },
  { name: '22. Sanctuary (Lv3)', cpu: { min: 0, max: 220, meter: true }, tail: '', ax: 380, bx: 470, aMeter: 300,
    note: '→ → + P + K (3 bars): he plants the sword, wings of light open and a dome swells; eight pulses burn everything inside, then it bursts. About 395 damage alone (the last hit counts double), 180 in a combo.',
    steps: [S('→ → + P + K', 'start', { btn: 'hp', sup: true, ff: true })] },
  { name: '23. Heavy Cleave into Sanctuary', cpu: { min: 0, max: 105, meter: true }, tail: '', ax: 380, bx: 470, aMeter: 300,
    note: 'K, → → + I (Judgement Thrust launches), then → → + P + K in the juggle: the Sanctuary.',
    steps: [S('K', 'start', { btn: 'hk' }), S('→ → + I', 'cancel', { btn: 'hp', ff: true }), S('→ → + P + K', 'cancel', { btn: 'hp', sup: true, ff: true })] },
  { name: '24. Grab', cpu: { min: 0, max: 200 }, tail: '', ax: 360, bx: 520,
    note: 'U + I: he rushes in and seizes them. It cannot be guarded; a high, so ducking or jumping avoids it, and any hit on him as he rushes stops it. 150 damage.',
    steps: [S('U + I', 'start', { btn: 'lp', grab: true })] },
  { name: '25. Max combo: lift, lift, bounce', cpu: { min: 0, max: 95 }, tail: 'Rising Blade, blade lift, Ascension, Crouching Slash, Cross of Judgement', ax: 400, bx: 480,
    note: 'The most a combo allows: ↓ + I lifts them (1), U, I: Ascension lifts them again (2), → → + J: Crouching Slash bounces them (3), K.',
    steps: [S('↓ + I', 'start', { btn: 'hp', down: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('→ → + J', 'cancel', { btn: 'lk', ff: true }), S('K', 'air', { btn: 'hk' })] },
  { name: '26. Max combo: bounce, lift', cpu: { min: 0, max: 100 }, tail: 'leap bounce, blade lift, Ascension, Cross of Judgement', ax: 330, bx: 520,
    note: '→ → + K bounces them (1), U, I: Ascension lifts them (2), and K finishes.',
    steps: [S('→ → + K', 'start', { btn: 'hk', ff: true }), S('U', 'air', { btn: 'lp' }), S('I', 'chain', { btn: 'hp' }), S('K', 'chain', { btn: 'hk' })] },
];
ALDRIC_DEMOS.length = 0; ALDRIC_DEMOS.push(...ALDRIC_COMBOS);
DEMOS.paladin = ALDRIC_DEMOS; COMBO_SET.paladin = ALDRIC_DEMOS.filter(d => d.vs !== 'self'); PUNISH_SET.paladin = [];

// ---------- the CPU's Aldric: a knight who answers first and closes in behind his shield ----------
// parries when a blow is starting (Bulwark Parry or Riposte), the Aegis against a barrage or a rush, the Light Wave and the Shield Throw
// from range, the Rampart Charge, the Judgement Thrust, the Crouching Slash or the Crusader Leap to close in, and a jump now and then for the air techniques
// (the rest — strings by frame advantage, cancels, the power-up, the tackle, the grab and the supers — is the shared plan for Kuro, Tetsu, Mei and Lyra)
function aldricCpu(f, o, dist, r) {
  const idle = !['attack', 'hitstun', 'knock', 'blockstun', 'down', 'getup'].includes(o.state), proj = projs.some(q => q.owner === o && !q.dead), threat = o.state === 'attack' && o.move && o.y <= 0;
  if (threat && dist < 150 && o.move.startup >= 10 && o.mf <= Math.max(2, o.move.startup - 6) && r < 0.3 && f.guard >= AL_PARRY_COST + 5 && !(f.guardOutT > 0)) return { btn: r < 0.14 ? 'hp' : 'lp', bb: true }; // (a blow is starting: parry it)
  if (!(f.aegisT > 0) && f.guard >= 75 && (proj || (threat && dist < 260)) && r < 0.2) return { btn: 'lk', bb: true }; // (the Aegis against a barrage or a rush)
  if (idle && o.y <= 0 && dist > 230 && dist < 520 && r < 0.3) return r < 0.14 ? { btn: 'lp', bf: true } : r < 0.22 ? { btn: 'hp', bf: true } : { btn: 'lp', ff: true }; // (the wave, the shield, the charge from range)
  if (idle && dist > 150 && dist < 420 && r < 0.5) return r < 0.14 ? { btn: 'lp', ff: true } : r < 0.28 ? { btn: 'hp', ff: true } : r < 0.38 ? { btn: 'lk', ff: true } : { btn: 'hk', ff: true }; // (closing in: the charge, the thrust, the slash, the leap)
  if (f.y <= 0 && idle && dist > 160 && dist < 360 && r < 0.56) return { jump: 1 };
  return null;
}
Object.assign(JA_DEMO, {
  '1. Five-hit string': { n: '1. 5ヒット連携', tail: '盾殴り、昇り斬り、振り下ろし大斬り、聖なる突き', note: 'U、U、U、U、K：盾殴り、昇り斬り、振り下ろし大斬り、そして相手を倒す聖なる突き。' },
  '2. Heaven’s Rise launcher': { n: '2. 天への昇りで打ち上げ', tail: '剣上げ、剣上げ、裁きの十字', note: '↓＋I：盾で突き上げて浮かせる。そのあと空中追撃：U、U、K（剣上げ、剣上げ、裁きの十字）。' },
  '3. Low Cleave launcher': { n: '3. 下段大斬りで打ち上げ', tail: '剣上げ、剣上げ、裁きの十字', note: 'U、続けて↓+I：浮かせる下段の大斬り。そのあとU、U、K。（↓+Kなら足を払って転ばせる。）' },
  '4. Bulwark Breaker': { n: '4. 城壁崩し', tail: '', note: 'U、K：盾で砕き、光の十字を残す大斬りで倒す。' },
  '5. Low string': { n: '5. 下段連携', tail: '', note: 'J、J、K：下段斬り、下段斬り、そして床を這う盾払いで倒す。' },
  '6. Rising Blade juggle': { n: '6. 剣上げの空中コンボ', tail: '剣上げ、剣上げ、裁きの十字', note: '↓+I：剣を低い位置から斬り上げて打ち上げる。U、U、K。' },
  '7. Judgement Thrust': { n: '7. 裁きの突き', tail: '剣上げ、剣上げ、裁きの十字', note: '→→+I：画面の三分の一を突き抜ける突きで打ち上げる。U、U、K。' },
  '8. Crouching Slash': { n: '8. しゃがみ斬り', tail: 'しゃがみ斬りでバウンド、剣上げ、剣上げ、裁きの十字', note: '→→+J：低く構えて突進し、足元を斬る下段技でバウンドさせる。U、U、K。' },
  '9. Crusader Leap': { n: '9. 聖戦の跳躍', tail: '跳躍でバウンド、剣上げ、剣上げ、裁きの十字', note: '→→+K：重い跳躍から剣ごと落下してバウンドさせる。U、U、K。' },
  '10. Rampart Charge': { n: '10. 城壁突撃', tail: '', note: '→→+U：盾を構えて画面を駆け抜け、アーマー付きで相手を叩き伏せる。' },
  '11. Counter-hit Cleave into Judgement Thrust': { n: '11. カウンター大斬りから裁きの突き', tail: '裁きの突き、剣上げ、剣上げ、裁きの十字', note: 'カウンター：I：大剣を振り下ろす。キャンセルして→→+I。そのあとU、U、K。' },
  '12. Heavy Thrust into Crusader Leap': { n: '12. 大突きから聖戦の跳躍', tail: '跳躍でバウンド、剣上げ、剣上げ、裁きの十字', note: 'K：踏み込みの突き。キャンセルして→→+K：跳躍でバウンドさせる。U、U、K。' },
  '13. Light Wave': { n: '13. 光波', tail: '盾突き、盾殴り', note: '←→+U：光の三日月が画面を飛ぶ。当たるとこちらが有利：U、Uで追撃。' },
  '14. Shield Throw': { n: '14. 盾投げ', tail: '盾突き、盾殴り', note: '←→+I：盾を回転させて投げる。そのままU、Uで追撃。' },
  '15. Floor Breaker': { n: '15. 床割り盾', tail: '床割り盾、剣上げ、剣上げ、裁きの十字', note: '←←+K：片膝をついて盾を床へ突き立てる下段技で打ち上げる。U、U、K。' },
  '16. Riposte Parry': { n: '16. リポスト受け流し', tail: 'リポスト', note: '←←+I：5フレ目から受け流し、リポストでダメージを与えて吹き飛ばす。' },
  '17. Bulwark Parry': { n: '17. 盾受け流し', tail: '盾の押し返し、裁きの十字', note: '←←+U：5フレ目から正面の攻撃を盾で受け、ダメージなしで突き放す。先に動けるので、ダッシュで追ってLv2超必殺技。' },
  '18. Aegis': { n: '18. イージス', tail: '裁きの十字', note: '←←+J：短い詠唱（ここを攻撃されるとカウンター）のあと、光の球が4秒間あらゆる方向からの攻撃を止め、その中で自由に動き攻撃できる。ガードゲージの4割を使い、攻撃を受けるたびに削られる。' },
  '19. Shield Charge': { n: '19. 捨て身盾突進', tail: '剣上げ、剣上げ、裁きの十字', note: '↓+P+K：捨て身盾突進（MPではなくガードゲージの35%）。最初からアーマーが付き、打ち上げる。U、U、K。' },
  '20. Oath of Light': { n: '20. 光の誓い', tail: '大突き、裁きの十字', note: 'P+K（1ゲージ）：長い溜め（当てられると中断）のあと10秒間、ガードゲージが素早く回復し、ガードの消耗は半分、技はガードされても3フレーム軽くなり、全ての攻撃が1.25倍のダメージ。ここではK、そしてLv2超必殺技。' },
  '21. Cross of Judgement (Lv2)': { n: '21. 裁きの十字（Lv2）', tail: '', note: 'K、続けて←←+P+K（2ゲージ）：六連斬り、最後は光の十字で倒す。単発で245ダメージ（最後のヒットは2倍）、コンボ中は約112。' },
  '22. Sanctuary (Lv3)': { n: '22. 聖域（Lv3）', tail: '', note: '→→+P+K（3ゲージ）：剣を突き立てると光の翼が開き、ドームが広がる。中の相手を8回の波動が焼き、最後に爆裂。単発で約395ダメージ（最後のヒットは2倍）、コンボ中は約180。' },
  '23. Heavy Cleave into Sanctuary': { n: '23. 大突きから聖域', tail: '', note: 'K、→→+I（裁きの突きで打ち上げ）、空中の相手に→→+P+K：聖域。' },
  '24. Grab': { n: '24. つかみ', tail: '', note: 'U+I：駆け寄って掴む。ガード不能。上段なのでしゃがみやジャンプで避けられ、走り込む途中で一撃を当てれば止められる。150ダメージ。' },
  '25. Max combo: lift, lift, bounce': { n: '25. 最大コンボ：打ち上げ・打ち上げ・バウンド', tail: '剣上げ、昇天、しゃがみ斬り、裁きの十字', note: 'コンボの上限まで：↓+Iで打ち上げ（1）、U、I（昇天）で再び打ち上げ（2）、→→+J（しゃがみ斬り）でバウンド（3）、K。' },
  '26. Max combo: bounce, lift': { n: '26. 最大コンボ：バウンド・打ち上げ', tail: '跳躍でバウンド、剣上げ、昇天、裁きの十字', note: '→→+Kでバウンド（1）、U、I（昇天）で打ち上げ（2）、Kで締め。' },
});

// the Aegis ends when Aldric lands a hit of his own (a blow that is guarded doesn't count): he can't fight from inside it
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments);
  if (r === 'hit' && a && a.key === 'paladin' && isSpec(a) && a.aegisT > 0 && !(h && h.orbRay)) { a.aegisT = 0; aegisSpent(a); popText(a.x, GROUND - a.y - 190, L('AEGIS ENDS', 'イージス解除'), '190,225,255'); }
  return r; }; }

// ---------- Sanctuary heals properly (1.7.16, owner): every pulse that lands gives back a share of the damage it did (the old +4 only counted when the previous pulse had hit: about 32 in all) ----------
const AL_SANC_HEAL = { hit: 0.35, block: 0.12 }; // (of the damage dealt: a full 9-pulse hit mends about 110, a guarded one a little)
{ const base = applyHit; applyHit = function (a, d, h) {
  const mv = a && a.key === 'paladin' && a.state === 'attack' && a.move, san = !!(mv && mv.super && /Sanctuary/.test(mv.label || '')), hp0 = d ? d.hp : 0;
  const r = base.apply(this, arguments);
  if (san && d && (r === 'hit' || r === 'block') && a.hp > 0) { const dealt = hp0 - d.hp, k = AL_SANC_HEAL[r]; if (dealt > 0 && k) { a.hp = Math.min(1000, a.hp + dealt * k); a.healT = 40; } }
  return r; }; }
