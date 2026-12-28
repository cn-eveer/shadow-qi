'use strict';
/* ================= Kappa: the same treatment as Kuro, Tetsu, Mei, Lyra, Aldric and Jesse =================
   One designed set of frame data (KPN normals, KPS string hits, KPQ techniques below), a pose and footwork of his own for every blow (a claw jab from
   a skitter, an ankle rake from a crouch, an X of claws, a beak snap, a belly dive along the floor, a geyser lift, a shell slam, a whirlpool spin), water
   on every strike, and the inputs of the others: P + K the High Tide power-up (1 bar: the stage floods for 10 s), ↓ + P + K the Desperate Shell Charge
   (35% of the guard meter), ← ← + P + K the Rapids Rake (Lv2), → → + P + K the Torrent Fury (Lv3), U + I the Grab.
   He is a spec fighter (isSpec) with a stub table, like Aldric and Jesse: the game's rules for the three bars, combo scaling, chip, juggle limits and body push
   apply to him; his moves are built here. His throws (J, K, and the string's) are gone: the Grab is the only one. His claws still carry river venom
   (hits.js: four separate attacks poison them). The Shell Guard (← ← + J) keeps the game's own code. Loaded after spec-grab.js. */

// ---------- his poses: each blow its own (P: torso, front arm up/low, back arm up/low, front leg, back leg) ----------
const KP_ST = [70, -44, -4, -82];
Object.assign(POSES, {
  kpJabW: P(30, 24, 70, 62, 100, ...KP_ST), kpJab: P(42, 98, 92, 66, 100, 72, -46, -2, -84), // U: the claw drawn back, then jabbed out at head height
  kpLowW: P(58, 30, 100, 40, 100, ...CL), kpLow: P(68, 70, 26, 40, 100, ...CL), // J: crouched, the claw raked along the ankles
  kpRendW: P(8, 176, 178, 150, 170, 40, 0, -30, -24), kpRend: P(34, 74, 40, 112, 150, 54, -12, -20, -50), // I: both claws over his head, then crossed down in an X
  kpBeakW: P(-14, 40, 90, 30, 80, 40, -6, -30, -18), kpBeak: P(62, 30, -10, 20, -20, 64, -10, -30, -50), // K: the head drawn back, then the beak snapping out
  kpCrJabW: P(60, 40, 110, 40, 110, ...CL), kpCrJab: P(36, 100, 90, 60, 90, ...CL), // ↓ U: a quick claw out of the crouch
  kpDiveW: P(70, 40, 120, 30, 110, ...CL), kpDive: P(84, 100, 96, 96, 92, -78, -84, -88, -92), // ↓ J: flat, diving in head first
  kpRiseW: P(64, 30, 120, 30, 110, ...CL), kpRise: P(6, 170, 174, 140, 150, 80, -20, -20, -60), // ↓ I: the claws brought up from the floor, over his head
  kpSweepW: P(70, 30, 100, 30, 100, ...CL), kpSweep: P(76, 22, 118, 30, 110, 98, -8, -52, -90), // ↓ K: the shell and tail swept along the floor
  kpBackW: P(30, 120, 140, 62, 100, ...KP_ST), kpBack: P(40, 90, 70, 66, 100, 72, -46, -2, -84), // U, U: a backhand
  kpPeckW: P(-8, 60, 100, 40, 90, 40, -6, -30, -18), kpPeck: P(58, 36, 0, 30, 0, 64, -10, -30, -50), // U, U, U: the beak pecking down
  kpTailW: P(74, 30, 100, 30, 100, ...CL), kpTail: P(78, 24, 118, 30, 110, 98, -8, -52, -90), // U, U, U, U: the tail whipped round along the floor
  kpSpinW: P(50, 30, 160, 20, 150, ...CL), kpSpin: P(40, 120, 70, 120, 70, 50, -12, -20, -50), // U, U, U, U, K: the whirlpool, claws spread
  kpGeyserW: P(70, 30, 120, 30, 110, ...CL), kpGeyser: P(2, 172, 176, 160, 170, 60, -10, -30, -40), // U, I: the claws flung up with the water
  kpSlamW: P(10, 40, 160, 30, 150, 36, 4, -36, -18), kpSlam: P(64, 80, 50, 70, 60, 68, -10, -40, -44), // U, K: the shell thrown forward
  kpAnkle2: P(62, 60, 20, 40, 100, ...CL), // J, J: the second rake
  kpTripW: P(70, 30, 120, 30, 110, ...CL), kpTrip: P(80, 20, 100, 20, 100, 100, -10, -50, -90), // J, J, K / J, K: the belly trip
  kpUnderW: P(66, 30, 120, 30, 110, ...CL), kpUnder: P(52, 90, 20, 60, 90, 80, -14, -20, -60), // U, ↓ I: the claws up from under
  kpAirRake: P(24, 40, 15, 60, 80, 100, 15, 60, -35), kpAirClaw: P(10, 110, 60, 60, 80, 100, 15, 60, -35), kpAirW: P(0, 140, 160, 50, 84, 60, 12, 56, -30), // jump attacks
  kpAirX: P(30, 80, 30, 110, 140, 96, 14, 56, -34), kpAirBall: P(72, 30, 150, 20, 140, 74, 30, 40, 30), // the Shell Drop: tucked into the shell
   kpAirDrop: P(24, 40, 10, 40, 10, 90, 40, 50, -40),
  // techniques
  kpFrenzyW: P(40, 50, 100, 50, 100, ...KP_ST), kpFrenzy: P(34, 72, 40, 112, 150, 56, -12, -20, -50), // → → + U: the dash, then the wild X
  kpCannonW: P(12, 90, 90, 86, 88, 40, 6, -40, -18), kpCannon: P(18, 96, 92, 90, 90, 44, 6, -40, -18), // → → + I: both hands cupped at the beak
  kpSlideW: P(80, 95, 95, 90, 90, -80, -80, -90, -90), kpSlide: P(84, 100, 96, 96, 92, -78, -84, -88, -92), // → → + J: the belly slide
  kpLeapW: P(66, 104, 112, 98, 108, -36, -58, -66, -78), kpLeap: P(62, 110, 118, 100, 112, 50, -50, -40, -80), // → → + K: the leap, claws first
  kpThrowW: P(16, 104, 100, -30, 10, 42, 4, -42, -14), kpThrow: P(-2, 150, 80, -30, 10, 36, 4, -36, -14), // ← → + U: the plate flung
  kpBubbleW: P(-14, 170, 176, 166, 172, 30, 4, -30, -10), kpBubble: P(10, 120, 100, 110, 100, 36, 4, -36, -14), // ← → + I: the bubble lobbed
  kpParry: P(70, 30, 150, 20, 140, ...CL), kpParryW: P(60, 30, 120, 20, 120, ...CL), // ← ← + U: curled up behind the shell
  kpRipW: P(50, 30, 150, 20, 140, ...CL), kpRip: P(30, 96, 90, 70, 80, 60, -10, -30, -40), kpRipPose: P(70, 30, 150, 20, 140, ...CL), // ← ← + I: the tide riposte
  kpBump: P(60, 70, 80, 60, 80, 70, -8, -30, -40), // the shell bump counter
  kpGeyserCastW: P(30, 90, 120, 90, 120, 40, 6, -40, -18), kpGeyserCast: P(-6, 176, 178, 176, 178, 34, 4, -34, -10), // ← ← + K: the arms thrown up, the water answering
  kpTkSet: P(64, 40, 120, 30, 110, ...CL), kpTk: P(70, 30, 160, 20, 150, ...CL), // the shell charge: rolled up tight
  kpGrabReach: P(42, 96, 104, 84, 98, 62, 10, -34, -22), kpGrabHold: P(28, 120, 150, 110, 145, 40, 6, -20, -10), kpGrabThrow: P(-14, 165, 175, 155, 170, 14, 4, -12, 0), // the grab
  kpPowerSet: P(60, 40, 120, 30, 110, ...CL), kpPower: P(0, 176, 178, 172, 176, 22, 3, -22, -8), // the power-up: crouched, then both arms raised to call the tide
  // the Lv2 and Lv3
  kpRapA: P(30, 160, 170, 100, 130, 54, -12, -20, -50), kpRapB: P(40, 70, 30, 130, 160, 54, -12, -20, -50), kpRapC: P(44, 120, 60, 50, 20, 54, -12, -20, -50), kpRapD: P(38, 30, 150, 140, 90, 54, -12, -20, -50),
  kpRapF: P(2, 176, 178, 176, 178, 40, 4, -36, -14),
  kpFloodW: P(60, 40, 120, 30, 110, ...CL), kpFlood: P(0, 176, 178, 172, 176, 22, 3, -22, -8),
});

// ---------- his numbers, made final (like the others) ----------
Object.assign(CHARS.kappa, { dmgMul: 1, pDmg: 1, kDmg: 1, jugDmg: 1, jugHitMul: 1, reachMul: 1, slowTech: 0, normalPre: 0, stringDelay: 0, pushMul: 1, frameMod: null, recPlus: 0, techSpeed: {}, techDelay: {}, meterMax: 300, noJugSp: true, antiAir: 0, reachAdd: 0, sturdy: false, pReach: 1, kReach: 1 });
Object.assign(CHARS.kappa, { chipFn: specChip, dmgFn: specDmg });
SPEC.kappa = { key: 'kappa', cfg: {}, KN: {}, KA: {}, HT: {}, sup: { 2: 'kpRapids', 3: 'kpGreatFlood' }, airTech: { ffhp: 'kpClawPlunge', bbhk: 'kpShellDrop' }, ids: new Set(), trie: {}, tackle: 'kpTackle' };
CHARS.kappa.sup = 'kpTackle'; // (as the others: the one-bar slot holds the tackle)
const KP_GEYSER_H = 105; // (1.8.4: the water is drawn as high as it hits; it used to stand 260 px tall and pass through jumpers)
CHARS.kappa.sp = { fP: 'kpFrenzyRush', fPH: 'kpWaterCannon', fK: 'kpBellySlide', fKH: 'kpPounceLeap', bP: 'kpShellParry', bPH: 'kpShellSpinDash', bK: 'kpShell', bKH: 'kpGeyserRise' };
CHARS.kappa.spBF = { lp: 'kpDishThrow', hp: 'kpBubble' };
SPEC_CFG.kappa = { idle: 'kIdle', crouch: 'kCrouch', aura: '120,215,235', power: ['HIGH TIDE', '満ち潮'] };
SPEC_POWER.kappa = { t: 600 }; SPEC_POWER_POSE.kappa = 'kpPower';
STRINGS.kappa.$start.k = { lk: 'cl2', hk: 'clE' }; // (his J starts a string again: it was a throw)

// ---------- the frame data: 発生 su (the first frame it can hit), 持続 ac, 硬直 rc, 硬直差 on guard g / on hit ht, damage dm, height h, hit area a ----------
// a: [back, front, low, high] in px from where he stands (the box is real: he is small, so everything is short)
const KPN = { // normals (foot: his footwork; fx: the water or claws on the strike)
  U: { l: 'Claw Jab', h: 'high', su: 15, ac: 3, rc: 10, g: -3, ht: 4, dm: 29, a: [10, 92, 92, 128], pose: 'kpJab', wind: 'kpJabW', foot: ['skitter', 18], fx: 'claw', cx: 'tech' },
  J: { l: 'Ankle Claw', h: 'low', su: 16, ac: 3, rc: 12, g: -6, ht: 2, dm: 41, a: [10, 100, 0, 34], pose: 'kpLow', wind: 'kpLowW', foot: ['step', 14], fx: 'clawLow', cx: 'tech' },
  I: { l: 'Rending Claws', h: 'mid', su: 20, ac: 4, rc: 16, g: -10, ht: null, dm: 58, a: [10, 112, 36, 130], pose: 'kpRend', wind: 'kpRendW', foot: ['plant'], fx: 'clawX', cx: 'tech', set: { kd: true } },
  K: { l: 'Beak Snap', h: 'mid', su: 22, ac: 4, rc: 17, g: -12, ht: 1, dm: 66, a: [14, 118, 64, 124], pose: 'kpBeak', wind: 'kpBeakW', foot: ['lunge', 24], fx: 'peck', cx: 'tech' },
  dU: { l: 'Creek Jab', h: 'low', su: 14, ac: 3, rc: 9, g: -4, ht: 3, dm: 33, a: [10, 98, 24, 64], pose: 'kpCrJab', wind: 'kpCrJabW', foot: ['skitter', 12], fx: 'claw', cx: 'tech' },
  dJ: { l: 'Belly Dive', h: 'low', su: 15, ac: 4, rc: 12, g: -5, ht: 2, dm: 37, a: [10, 122, 0, 36], pose: 'kpDive', wind: 'kpDiveW', foot: ['dive', 26], fx: 'splashLow', cx: 'tech', set: { bodyHurt: true } },
  dI: { l: 'Surfacing Rake', h: 'low', su: 19, ac: 4, rc: 19, g: -16, ht: 'launch', dm: 80, a: [10, 112, 0, 100], pose: 'kpRise', wind: 'kpRiseW', foot: ['plant'], fx: 'geyserSmall', cx: 'tech' },
  dK: { l: 'Shell Sweep', h: 'low', su: 21, ac: 4, rc: 18, g: -13, ht: null, dm: 71, a: [-24, 128, 0, 32], pose: 'kpSweep', wind: 'kpSweepW', foot: ['step', 16], fx: 'splashLow', cx: 'tech', set: { kd: true } },
};
const KPS = { // string hits (the first hit is the normal itself)
  c2: { l: 'Backhand Claw', h: 'mid', su: 15, ac: 3, rc: 10, g: -4, dm: 13, a: [10, 96, 60, 124], pose: 'kpBack', wind: 'kpBackW', foot: ['skitter', 12], fx: 'claw' },
  c3: { l: 'Beak Peck', h: 'high', su: 16, ac: 3, rc: 10, g: -4, dm: 14, a: [14, 106, 84, 128], pose: 'kpPeck', wind: 'kpPeckW', foot: ['step', 10], fx: 'peck' },
  c4: { l: 'Tail Sweep', h: 'low', su: 17, ac: 4, rc: 12, g: -6, dm: 15, a: [-20, 124, 0, 32], pose: 'kpTail', wind: 'kpTailW', foot: ['plant'], fx: 'splashLow' },
  cF: { l: 'Whirlpool Spin', h: 'mid', su: 22, ac: 5, rc: 22, g: -18, dm: 80, a: [-30, 112, 10, 130], pose: 'kpSpin', wind: 'kpSpinW', foot: ['lunge', 20], fx: 'whirl', cx: 'super', set: { kd: true, kdVx: 8 } },
  cL: { l: 'Rising Geyser', h: 'low', su: 19, ac: 4, rc: 20, g: -14, ht: 'launch', dm: 75, a: [10, 104, 0, 110], pose: 'kpGeyser', wind: 'kpGeyserW', foot: ['plant'], fx: 'geyserSmall', cx: 'super' },
  cE: { l: 'Shell Slam', h: 'mid', su: 21, ac: 5, rc: 22, g: -18, dm: 80, a: [-10, 110, 20, 130], pose: 'kpSlam', wind: 'kpSlamW', foot: ['hop', 14, 14], fx: 'shell', cx: 'super', set: { kd: true, kdVx: 8 } },
  cl2: { l: 'Ankle Claw 2', h: 'low', su: 15, ac: 3, rc: 11, g: -6, dm: 14, a: [10, 100, 0, 34], pose: 'kpAnkle2', wind: 'kpLowW', foot: ['step', 10], fx: 'clawLow' },
  clE: { l: 'Belly Trip', h: 'low', su: 20, ac: 4, rc: 22, g: -16, dm: 80, a: [0, 124, 0, 34], pose: 'kpTrip', wind: 'kpTripW', foot: ['dive', 22], fx: 'splashLow', cx: 'super', set: { kd: true } },
  cUI: { l: 'Undertow Rake', h: 'low', su: 19, ac: 4, rc: 22, g: -16, ht: 'launch', dm: 80, a: [10, 126, 0, 72], pose: 'kpUnder', wind: 'kpUnderW', foot: ['step', 14], fx: 'geyserSmall', cx: 'super' },
  cUK: { l: 'Tail Trip', h: 'low', su: 19, ac: 4, rc: 20, g: -14, dm: 71, a: [-10, 130, 0, 34], pose: 'kpSweep', wind: 'kpSweepW', foot: ['step', 14], fx: 'splashLow', cx: 'super', set: { kd: true } },
};
// jump attacks: a blow each (0.5 x the ground damage)
const KPA = {
  p0: { l: 'Air Rake', pose: 'kpAirRake', wind: 'kpAirW', dm: 14, set: { hitbox: [10, 96, -40, 90] } },
  k0: { l: 'Air Claw Drop', pose: 'kpAirDrop', wind: 'kpAirW', dm: 16, set: { hitbox: [10, 100, -60, 60] } },
  p1: { l: 'Air Rending Claws', pose: 'kpAirX', wind: 'kpAirW', dm: 23, set: { hitbox: [10, 110, -50, 100] } },
  k1: { l: 'Water Drop', pose: 'kpAirClaw', wind: 'kpAirW', dm: 20, set: { hitbox: [0, 110, -70, 60] } },
};
// the pace: the light blows start up in 14-17 frames, the heavy ones in 18-23; a string's next jab comes only after the one before it has recovered (state.js chainRec)
CHARS.kappa.frames = {};
for (const [k, e] of Object.entries(KPN)) CHARS.kappa.frames[k] = { su: e.su, act: e.ac, rec: e.rc + 1, blk: e.g };
for (const [k, e] of Object.entries(KPS)) CHARS.kappa.frames['$' + k] = { su: e.su, act: e.ac, rec: e.rc + 1, blk: e.g };
for (const t of [KPN, KPS]) for (const e of Object.values(t)) SPEC.kappa.HT[e.l] = e.h;
for (const [id, e] of Object.entries(KPS)) if (STRINGS.kappa[id]) STRINGS.kappa[id].label = e.l; // (the string's name in the training list)
CHARS.kappa.chainRec = new Set(['c2', 'c3', 'c4', 'cl2']); // (the string ids of the next jab: U, U, U, U / J, J)
// the Shell Guard: the blow that the shell deflects is spent (the rest of its active frames can't hit him as he spins out)
{ const base = applyHit; applyHit = function (a, d, h) { const sh = d && d.key === 'kappa' && isSpec(d) && d.state === 'attack' && d.move && d.move.deflect && !d.deflected, r = base.apply(this, arguments);
  if (sh && d.deflected && a && a.state === 'attack' && a.move && !(h && h.proj)) { a.hitCount = Math.max(a.hitCount, a.move.multi || 1); a.move.active = Math.max(0, a.mf - a.move.startup); }
  return r; }; }
{ const base = applyHit; applyHit = function (a, d, h) { if (a && a.key === 'kappa' && isSpec(a) && d) d.venomT = 0;
  if (a && a.key === 'kappa' && isSpec(a) && d && d !== a && a.kAwake > 0 && game.flood && game.flood.tide && game.flood.owner === a && h && h.dmg) { if (!(d.kPoisonT > 0)) popText(d.x, GROUND - d.y - 190, L('POISONED!', '毒！'), '150,230,110'); d.kPoisonT = KP_POISON.t; } /* (during the tide his blows poison: it ticks while the tide lasts and never kills) */ /* (no river venom: the poison was damage nobody counted — see the move list) */ const r = base.apply(this, arguments), mv = a && a.key === 'kappa' && isSpec(a) && a.state === 'attack' && a.move;
  if (r === 'hit' && mv && a.chainQ) kpStringPlus(a, d); // (the next button was already pressed: see below)
  return r; }; }
// a string's next hit lands on them only once that next button is pressed (on a hit, and the opponent is still stunned by this blow); a lone hit leaves just its own small plus,
// so they can guard or hit back — before, every string-starting hit held them 21 frames whether he went on or not
function kpStringPlus(a, d) { const mv = a.state === 'attack' && a.move; if (!mv || !a.chainQ || !a.hitConnected || d.state !== 'hitstun' || a.kpPlusFor === a.serial + ':' + a.chainQ) return;
  a.kpPlusFor = a.serial + ':' + a.chainQ; const nx = KPS[a.chainQ], left = Math.max(0, mv.startup + mv.active + mv.recovery - a.mf); d.stun = Math.max(d.stun, left + (nx ? nx.su : 18) + 2); }
{ const base = update; update = function (f, o, inp) { if (f.key === 'kappa' && isSpec(f) && f.chainQ && f.state === 'attack' && f.hitConnected && o && o.state === 'hitstun') kpStringPlus(f, o); return base.apply(this, arguments); }; }

// ---------- hit boxes: the table's own (a claw's reach is a number, not a guess from the pose) ----------
{ const base = kappaParts; kappaParts = function (f, mv) { if (!isSpec(f)) return base.apply(this, arguments); if (mv.kSeq || mv.kpFixed) return [boxOf(f, mv.hitbox)]; return base.apply(this, arguments); }; }
// (the old throw-break and string-break rules went with the throws: his string hits are not breakable any more)
{ const base = throwBreak; throwBreak = function (a) { return a && a.key === 'kappa' && isSpec(a) ? false : base.apply(this, arguments); }; }

// ---------- footwork and the water of every strike ----------
const kpWater = (x, y, n, col) => { for (let i = 0; i < (n || 4); i++) parts.push({ type: 'aura', x: x + rnd(-14, 14), y: y + rnd(-10, 10), vx: rnd(-1.5, 1.5), vy: -rnd(1, 3), life: 14, max: 14, r: rnd(2, 4), col: col || '150,215,255' }); };
const kpRing = (x, y, r, col) => parts.push({ type: 'ring', x, y, r: r || 8, vr: 5, life: 12, max: 12, col: col || '150,215,255' });
function kpStrikeFx(f, mv, kind) { // where the blow is: the middle of its box
  const hb = mv.hitbox; if (!hb) return; const d = f.facing, x = f.x + d * Math.min(hb[1], 150) * 0.85, y = GROUND - f.y - (hb[2] + hb[3]) / 2;
  if (kind === 'claw') { clawSwipe(f, [Math.min(hb[1], 130) * 0.8, f.y + (hb[2] + hb[3]) / 2, 0.8, 46]); kpWater(x, y, 3); }
  else if (kind === 'clawLow') { clawSwipe(f, [Math.min(hb[1], 130) * 0.8, f.y + 22, 0.2, 44]); kpWater(x, GROUND - 14, 4); }
  else if (kind === 'clawX') { clawSwipe(f, [Math.min(hb[1], 130) * 0.8, f.y + 100, 0.9, 58]); clawSwipe(f, [Math.min(hb[1], 130) * 0.8, f.y + 90, -0.9, 58]); kpWater(x, y, 5); game.shake = Math.max(game.shake, 2); }
  else if (kind === 'peck') { kpRing(x, y); kpWater(x, y, 4, '255,225,140'); sfx('block'); }
  else if (kind === 'splashLow') { kpRing(x, GROUND - 10, 8); kpWater(x, GROUND - 10, 6); dustAt(f.x + d * 50, false); sfx('land'); }
  else if (kind === 'geyserSmall') { parts.push({ type: 'wcol', x: f.x + d * Math.min(hb[1], 110) * 0.8, w: 30, h: hb[3], life: 16, max: 16, col: '150,215,255' }); kpWater(x, y, 5); sfx('flame'); game.shake = Math.max(game.shake, 2); }
  else if (kind === 'shell') { kpRing(x, y, 10, '180,235,255'); kpWater(x, y, 6); dustAt(f.x + d * 40, true); sfx('hitH'); game.shake = Math.max(game.shake, 3); }
  else if (kind === 'whirl') { for (let k = 0; k < 2; k++) parts.push({ type: 'ering', x: f.x, y: GROUND - f.y - 60 - k * 20, r: 20, vr: 9, life: 16, max: 16, col: '170,225,255' }); kpWater(f.x, GROUND - 70, 6); sfx('flame'); game.shake = Math.max(game.shake, 3); }
}
function kpFoot(kind, a, b) { // the lead-up: from the start of the move through its startup (the strike frame is startup + 1)
  const fwd = kuroStep(a || 0);
  return (f, o, mf) => { const mv = f.move, S = mv.startup, half = Math.max(1, Math.floor(S / 2)), gap = Math.abs(o.x - f.x), room = Math.max(0, gap - 44);
    if (kind === 'step') return fwd(f, o, mf);
    if (kind === 'skitter') { fwd(f, o, mf); if (mf > half && mf <= S && mf % 3 === 0) parts.push({ type: 'aura', x: f.x - f.facing * rnd(4, 20), y: GROUND - rnd(2, 8), vx: -f.facing * rnd(0.4, 1.2), vy: -rnd(0.2, 0.8), r: rnd(2, 4), life: 12, max: 12, col: '170,225,255' }); return; }
    f.vx = 0;
    if (kind === 'plant') { if (mf === S) f.x = clamp(f.x + f.facing * Math.min(8, room) * 0.5, WALL_L, WALL_R); return; }
    if (kind === 'lunge' || kind === 'dive') { const from = Math.floor(S * (kind === 'dive' ? 0.35 : 0.6)); if (mf > from && mf <= S && f.y <= 0) f.x = clamp(f.x + f.facing * Math.min(a / Math.max(1, S - from), room), WALL_L, WALL_R);
      if (mf > from && mf <= S && mf % 2 === 0) parts.push({ type: 'aura', x: f.x - f.facing * rnd(8, 26), y: GROUND - rnd(2, 10), vx: -f.facing * rnd(0.5, 1.5), vy: -rnd(0.3, 1), r: rnd(3, 5), life: 14, max: 14, col: '170,225,255' }); return; }
    if (kind === 'hop') { f.y = a * Math.sin(Math.PI * Math.min(1, mf / S)); if (mf > half && mf <= S) f.x = clamp(f.x + f.facing * Math.min((b || 0) / Math.max(1, S - half), room), WALL_L, WALL_R); if (mf === 1) puffCol(f.x, 10, '170,225,255'); } };
}

// ---------- applying the table to his moves ----------
function kpPoseFn(f, mf) { // from where he was into the wind-up pose, then (by the end of the startup) the strike pose, held through the active frames
  const mv = f.move, S = mv.startup, end = S + mv.active; if (mf > end) return null;
  const P_ = POSES[mv.pose] || POSES.kClawDown, W_ = POSES[mv.wind] || P_, prev = f.prevPose || W_; if (mf >= S) return P_;
  const e = clamp(mf / Math.max(1, S), 0, 1);
  return e < 0.55 ? lerpPose(prev, W_, ease(e / 0.55)) : lerpPose(W_, P_, ease((e - 0.55) / 0.45));
}
const KP_LIGHT = new Set(['U', 'J', 'dU', 'dJ', 'c2', 'c3', 'c4', 'cl2']);
function kpDress(mv, e, key) {
  if (!mv || !e) return mv;
  const P0 = KUP[KP_LIGHT.has(key) ? 'light' : 'heavy'];
  mv.label = e.l; mv.dmg = e.dm; if (e.dm != null) delete mv.lastDmg;
  mv.pose = e.pose; mv.wind = e.wind || e.pose; mv.prePose = mv.wind; mv.poseFn = kpPoseFn; mv.hitFrom = null; mv.pre = 0;
  for (const k of ['grab', 'claw', 'lunge', 'kd', 'launch', 'jug', 'cpLaunch', 'hop', 'spin', 'bodyHurt', 'tail', 'kdVx', 'kdVy', 'launchVy', 'multi', 'interval', 'lastDmg', 'stun', 'wind0', 'step', 'noPush', 'lastPush', 'drawFX', 'speedFx', 'trail', 'burst', 'aura', 'longRange', 'jetLen']) delete mv[k];
  mv.stun = 16;
  if (e.set) Object.assign(mv, e.set);
  mv.push = P0.push; mv.bpush = P0.bpush; mv.guardPush = P0.bpush; mv.gdrain = KP_LIGHT.has(key) ? 4 : 14; mv.hitstop = KP_LIGHT.has(key) ? 6 : 10;
  if (e.g != null) mv.advBlock = mv.blockAdv = e.g;
  if (typeof e.ht === 'number') { mv.specHit = mv.advHit = mv.hitAdv = e.ht; } else if (e.ht === 'launch') { mv.launch = true; mv.kd = false; mv.launchVy = 13; }
  mv.kSpec = false; mv.kCx = e.cx || null; mv.antiDone = true; mv.fmDone = true; mv.selfMove = true; mv.stepIn = 0; mv.kpFixed = true;
  mv.low = e.h === 'low'; mv.high = e.h === 'high'; mv.crouch = mv.crouch && mv.stance === 'c';
  mv.startup = Math.max(2, e.su - 2); mv.hitbox = e.a.slice();
  mv.onFrame0 = null; const foot = e.foot ? kpFoot(e.foot[0], e.foot[1], e.foot[2]) : null, fx = e.fx;
  if (e.foot && e.foot[0] === 'hop') mv.manualY = true; else delete mv.manualY;
  mv.onFrame = (f, o, mf) => { if (foot) foot(f, o, mf); else f.vx = 0; if (mf === mv.startup + 1 && fx) kpStrikeFx(f, mv, fx); };
  return mv;
}
{ const base = normalMove; normalMove = function (ch, kind, str, stance) { const mv = base.apply(this, arguments); if (!mv || ch !== CHARS.kappa) return mv;
  if (stance === 'j') return kpAir(mv, kind + str);
  const key = (stance === 'c' ? 'd' : '') + NORMAL_KEY[kind + str], e = KPN[key]; if (!e) return mv;
  const chain = mv.chain; kpDress(mv, e, key); if (stance === 's' && str === 0) mv.chain = chain || STRINGS.kappa.$start[kind] || null; else mv.chain = null; return mv; }; }
{ const base = chainMove; chainMove = function (id, f) { const mv = base.apply(this, arguments); if (!mv || f.key !== 'kappa') return mv;
  const e = KPS[id]; if (e) { kpDress(mv, e, id); mv.framesDone = false; } return mv; }; }
function kpAir(mv, key) { const e = KPA[key]; if (!e) return mv; for (const k of ['claw', 'grab']) delete mv[k]; mv.label = e.l; mv.dmg = e.dm; mv.pose = e.pose; mv.wind = e.wind; mv.prePose = e.wind; Object.assign(mv, e.set); mv.kpFixed = true; mv.kCx = 'air'; mv.poseFn = kpPoseFn; mv.hitFrom = null; mv.antiDone = true;
  mv.stepIn = 0; mv.onFrame = (f, o, mf) => { if (mf === mv.startup + 1) { const hb = mv.hitbox; clawSwipe(f, [Math.min(hb[1], 100) * 0.8, f.y + (hb[2] + hb[3]) / 2, 0.8, 44]); if (key === 'k1') { kpRing(f.x + f.facing * 50, GROUND - f.y - 20, 8); kpWater(f.x + f.facing * 50, GROUND - f.y - 20, 4); } } }; return mv; }
// (a juggle's string hits keep the old claws and hops: his air normals in a juggle do half, as for the others)
{ const base = chainMove; chainMove = function (id, f) { const mv = base.apply(this, arguments); if (mv && f && f.key === 'kappa' && ['jPalm', 'jElbow', 'jUpper', 'jRise'].includes(id)) mv.kCx = 'air'; /* (he hops up into them: from the air he can go on into an air technique) */ if (mv && f && f.key === 'kappa' && id === 'jSpin') mv.kCx = 'super';
  if (mv && f && f.key === 'kappa' && ['aPalm', 'aElbow', 'aKunai', 'aSpin', 'aMeteor', 'airSmash'].includes(id)) { mv.dmg = Math.round((mv.dmg || 0) * 0.5); if (mv.lastDmg) mv.lastDmg = Math.round(mv.lastDmg * 0.5); } return mv; }; }

// ---------- his techniques: each one hit (a sequence built like Aldric's), with a pose, a footwork and the water of its own ----------
const KPQ = { // (the shots and the parries are listed too, for the move list and the CPU)
  kpFrenzyRush: { l: 'Claw Frenzy', h: 'mid', su: 22, ac: 6, rc: 18, g: -10, ht: 'hit:kd', a: [10, 116, 58, 132], dm: 67, tr: 280, go: 'dash', goPose: 'kpFrenzyW', wind: 'kpFrenzyW', pose: 'kpFrenzy', armor: 1 },
  kpWaterCannon: { l: 'Water Cannon', h: 'high', su: 24, ac: 4, rc: 22, g: -14, ht: 'hit:kd', a: [30, 410, 95, 135], dm: 80, tr: 0, go: 'none', wind: 'kpCannonW', pose: 'kpCannon' },
  kpBellySlide: { l: 'Belly Slide', h: 'low', su: 20, ac: 7, rc: 20, g: -13, ht: 'hit:launch', a: [10, 128, 0, 40], dm: 76, tr: 250, go: 'dash', goPose: 'kpSlideW', wind: 'kpSlideW', pose: 'kpSlide' },
  kpPounceLeap: { l: 'Pounce', h: 'mid', su: 28, ac: 6, rc: 24, g: -15, ht: 'hit:bounce', a: [-20, 124, 0, 120], dm: 83, tr: 300, go: 'leap', goPose: 'kpLeapW', wind: 'kpLeapW', pose: 'kpLeap' },
  kpShellSpinDash: { l: 'Shell Spin Dash', h: 'low', su: 40, backFrac: 0.3, backSpd: 4, dsp: 13.5, ac: 7, rc: 22, g: -13, ht: 'hit:kd', a: [10, 128, 0, 40], dm: 74, tr: 336, go: 'backstep', goPose: 'kpParry', wind: 'kpParry', pose: 'kpSlide', armor: 2 }, // ← ← + I (armored from the first frame of the spin through the blow): back into the shell, spinning, then a low dash at them — launches on a counter or a punish
  kpGeyserRise: { l: 'Geyser', h: 'low', su: 24, ac: 4, rc: 22, g: -15, ht: 'hit:launch', a: [60, 120, 0, 110], dm: 78, tr: 0, go: 'none', wind: 'kpGeyserCastW', pose: 'kpGeyserCast' },
};
const KPT_SHOT = { kpDishThrow: { l: 'Dish Throw', h: 'mid', su: 18, rc: 22, g: 5, ht: 16, dm: 32 }, kpBubble: { l: 'Water Bubble', h: 'mid', su: 22, rc: 24, g: null, ht: null, dm: 34 } };
const KPP = { // the counters: a parry from the 5th frame; the counter answers a blow from the front (unblockable)
  kpShellParry: { l: 'Shell Parry', su: 4, ac: 14, rc: 16, counter: 'kpShellBump', cl: 'Shell Bump', dm: 50, a: [0, 150, 10, 150], eff: 'hit:kd', pose: 'kpParry', wind: 'kpParryW', cwind: 'kpBump', cpose: 'kpBump' },
};
{ const hit = (l, h, su, ac, rc, g, ht, a, dm, o) => ({ l, h, su, ac, rc, g, ht, a, dm, ...(o || {}) });
  for (const [id, e] of Object.entries(KPQ)) { const d = specSeqDef({ nm: e.l, hits: [hit(e.l, e.h, e.su, e.ac, e.rc, e.g, e.ht, e.a, e.dm, { tr: e.tr, cx: e.ht === 'hit:kd' ? null : 'super' })] }, { go: e.go, goPose: e.goPose, winds: [e.wind], poses: [e.pose] }, { owner: 'kappa' });
    if (e.backFrac) { d.backFrac = e.backFrac; d.backSpd = e.backSpd; d.dsp = e.dsp; } // (a long spin back, then the dash at its own steady speed)
    if (e.armor) d.armor = [e.armor === 2 ? 1 : 4, e.su - 1 + e.ac]; KSEQ[id] = d; SPEC.kappa.ids.add(id); SPEC.kappa.HT[e.l] = e.h; }
  // the counters (a sequence each, unblockable; the one parried is stunned for 40 frames, as for the others)
  for (const [id, e] of Object.entries(KPP)) { const row = { nm: e.cl, hits: [hit(e.cl, 'mid', 8, 3, 20, null, e.eff, e.a, e.dm, {})] };
    KSEQ[e.counter] = specSeqDef(row, { go: 'none', winds: [e.cwind], poses: [e.cpose] }, { owner: 'kappa', unblockable: true, eff: e.eff.replace('hit:', ''), label: e.cl }); SPEC.kappa.ids.add(e.counter); SPEC.kappa.HT[e.cl] = 'mid'; SPEC.kappa.HT[e.l] = 'mid'; }
  for (const e of Object.values(KPT_SHOT)) { SPEC.kappa.HT[e.l] = e.h; if (e.g != null) SPEC_SHOT[e.l] = { ...(e.ht != null ? { hit: e.ht } : {}), blk: e.g, kd: false }; } // (the bubble lands long after he has recovered: it has no frame advantage, it is a trap: its own stun)
  // the air techniques: → → + I in the air the Claw Plunge (claws first, straight down on them), ← ← + K the Shell Drop (the shell dropped on them): 70 damage each
  const ah = (l, ht, a, su) => ({ l, h: 'mid', su, ac: 4, rc: 24, g: null, ht, a, dm: 70 });
  KSEQ.kpClawPlunge = specSeqDef({ nm: 'Claw Plunge', hits: [ah('Claw Plunge', 'hit:kd', [10, 130, 0, 200], 12)] }, { go: 'air', air: 'swoop', floor: true, winds: ['kpAirW'], poses: ['kpAirX'] }, { owner: 'kappa' });
  KSEQ.kpShellDrop = specSeqDef({ nm: 'Shell Drop', hits: [ah('Shell Drop', 'hit:bounce', [-10, 110, 0, 200], 12)] }, { go: 'air', air: 'dive', floor: true, winds: ['kpAirW'], poses: ['kpAirBall'] }, { owner: 'kappa' });
  for (const id of ['kpClawPlunge', 'kpShellDrop']) { SPEC.kappa.ids.add(id); } SPEC.kappa.HT['Claw Plunge'] = 'mid'; SPEC.kappa.HT['Shell Drop'] = 'mid';
  // the desperation tackle: the Shell Charge (35% of the guard meter, armored from the first frame through the hit)
  const tk = specSeqDef({ nm: 'Desperate Shell Charge', hits: [hit('Shell Charge', 'mid', 15, 5, 34, -22, 'hit:launch', [10, 100, 30, 170], 60, { tr: 330, cx: 'super' })] }, { go: 'dash', goPose: 'kpTkSet', winds: ['kpTkSet'], poses: ['kpTk'], tackle: true }, { owner: 'kappa', tackle: true });
  tk.armor = [1, tk.hits[0].su - 1 + tk.hits[0].act]; KSEQ.kpTackle = tk; SPEC.kappa.ids.add('kpTackle'); SPEC.kappa.HT['Shell Charge'] = 'mid';
  // Lv2 (2 bars): the Rapids Rake — he rushes in and rakes them five times with both claws, the last a whirlpool that knocks them down: 245 in all (the last counts double)
  const rk = [['Rapids Claw', [20, 160, 40, 170]], ['Rapids Claw', [20, 170, 30, 150]], ['Rapids Claw', [20, 170, 30, 150]], ['Rapids Claw', [20, 160, 40, 160]], ['Rapids Claw', [20, 170, 20, 150]]];
  const hs = rk.map(([l, a], i) => hit(l, 'mid', i ? 6 : 22, 3, 0, null, null, a, 35, i ? { adv: 14 } : { tr: 160 })); hs.push(hit('Whirlpool Finish', 'mid', 9, 4, 30, null, 'hit:kd', [-30, 150, 0, 200], 70, { adv: 8 }));
  const l2 = specSeqDef({ nm: 'Lv2 Super: Rapids Rake', hits: hs }, { go: 'dash', goPose: 'kpFrenzyW', winds: ['kpRapA', 'kpRapB', 'kpRapC', 'kpRapD', 'kpRapA', 'kpRapF'], poses: ['kpRapB', 'kpRapC', 'kpRapD', 'kpRapA', 'kpRapC', 'kpSpin'] }, { owner: 'kappa', sup: 2, name: 'RAPIDS RAKE', gap: -1 });
  KSEQ.kpRapids = l2; SPEC.kappa.ids.add('kpRapids'); SPEC.kappa.HT['Rapids Claw'] = 'mid'; SPEC.kappa.HT['Whirlpool Finish'] = 'mid';
  // Lv3 (3 bars): the Torrent Fury (the old Great Flood is gone: its water was too much like the power-up's) — he rushes in and rakes them twelve times, faster and faster, each rake harder than the last (10 up to 41), then a whirlpool slam that knocks them down: 395 in all (the finisher counts double, 90)
  const W3 = Array.from({ length: 12 }, (_, i) => 1 + 0.3 * i), WS = W3.reduce((x, y) => x + y, 0), RB = [[20, 160, 40, 170], [20, 170, 30, 150], [20, 170, 30, 150], [20, 160, 40, 160], [20, 170, 20, 150], [20, 165, 35, 165]];
  const ps = W3.map((w, i) => hit('Torrent Claw', 'mid', i ? 5 : 22, 3, 0, null, null, RB[i % 6], Math.round(305 * w / WS), i ? { adv: 14 } : { tr: 160 })); ps.push(hit('Torrent Finish', 'mid', 9, 4, 30, null, 'hit:kd', [-30, 160, 0, 210], 90, { adv: 8 }));
  const l3 = specSeqDef({ nm: 'Lv3 Super: Torrent Fury', hits: ps }, { go: 'dash', goPose: 'kpFrenzyW', winds: ['kpRapA', 'kpRapB', 'kpRapC', 'kpRapD', 'kpRapA', 'kpRapB', 'kpRapC', 'kpRapD', 'kpRapA', 'kpRapB', 'kpRapC', 'kpRapD', 'kpRapF'], poses: ['kpRapB', 'kpRapC', 'kpRapD', 'kpRapA', 'kpRapC', 'kpRapB', 'kpRapD', 'kpRapA', 'kpRapC', 'kpRapB', 'kpRapD', 'kpRapA', 'kpSpin'] }, { owner: 'kappa', sup: 3, name: 'TORRENT FURY', gap: -1 });
  KSEQ.kpGreatFlood = l3; SPEC.kappa.ids.add('kpGreatFlood'); SPEC.kappa.HT['Torrent Claw'] = 'mid'; SPEC.kappa.HT['Torrent Finish'] = 'mid';
  // the grab (U + I): the same as the others', with his own poses (spec-grab.js)
  if (typeof specGrabAdd === 'function') specGrabAdd('kappa', { reach: 'kpGrabReach', hold: 'kpGrabHold', throw: 'kpGrabThrow' });
}

// ---------- P + K and its relatives ----------
{ const base = kuroSuperId; kuroSuperId = function (f, inp) { if (f.key !== 'kappa') return base.apply(this, arguments);
  if (f.y > 0) return null; // (no air supers)
  if (inp.ff) return f.meter >= 300 ? 'kpGreatFlood' : null;
  if (inp.bb) return f.meter >= 200 ? 'kpRapids' : null;
  if (inp.down) return f.guard >= TACKLE_GUARD ? 'kpTackle' : null;
  return f.meter >= 100 && !(f.kAwake > 0) ? 'specPower' : null; }; }
// the power-up (P + K, 1 bar): High Tide. A long, unguarded gathering — a hit cancels it — then 10 s in which the stage floods (the Great Flood's water, rising round both of them):
// he swims fast (1.5x) and can swim up and down, his guard meter fills quickly, every blow does 1.25x damage (the shared rule); whoever he fights wades: walks and jumps slower and is
// 25% slower to start an attack (recovery is not touched, so he can still get away). The flood's old healing, drowning and reach across the stage belong to the Lv3 idea only: off here.
const KP_TIDE = { refill: 0.25, swim: 6.5, swimMax: 280 }, KP_POISON = { t: 300, every: 30, dmg: 3 }; // (swim: px per frame when he swims in to attack; the poison of the tide: 3 HP every half second while it lasts, never to the last HP)
{ const base = specPowerMove; specPowerMove = function () { const mv = base.apply(this, arguments), pf = mv.poseFn, of = mv.onFrame;
  mv.poseFn = (f, mf) => { if (f.key !== 'kappa') return pf(f, mf); const R = POSES.kIdle, C = POSES.kpPowerSet, P_ = POSES.kpPower; // (he sinks to the floor, then both arms go up to call the tide)
    return mf <= 18 ? lerpPose(f.prevPose || R, C, ease(Math.min(1, mf / 10))) : mf <= 48 ? lerpPose(C, P_, ease(Math.min(1, (mf - 18) / 14))) : lerpPose(P_, R, ease(Math.min(1, (mf - 48) / 18))); };
  mv.onFrame = (f, o, mf) => { of(f, o, mf); if (f.key !== 'kappa') return;
    if (mf > 4 && mf < 48 && mf % 2 === 0) { const an = rnd(0, Math.PI * 2); parts.push({ type: 'aura', x: f.x + Math.cos(an) * 80, y: GROUND - 6 - rnd(0, 24), vx: -Math.cos(an) * 2.6, vy: -rnd(0.8, 2.4), life: 24, max: 24, r: rnd(3, 5), col: '150,215,255' }); } // (water gathers in from the floor round him)
    if (mf === 18) { sfx('charge'); parts.push({ type: 'wcol', x: f.x, w: 40, life: 22, max: 22, col: '150,215,255' }); }
    if (mf === 48) { game.flood = { owner: f, t: FLOOD_T, tide: true }; for (const r of [10, 6]) parts.push({ type: 'ering', x: f.x, y: GROUND - 4, r, vr: 14 + r, life: 26, max: 26, col: '150,215,255' }); popText(W / 2, GROUND - 230, L('THE TIDE RISES!', '潮が満ちる！'), '150,215,255'); } };
  return mv; }; }
{ const base = update; update = function (f, o, inp) {
  if (f && f.key === 'kappa' && isSpec(f)) {
    // High Tide: attacking from afar, he swims in at a steady pace first (the blow comes out when he is near enough), the water not too fast for them to see it
    if (f.kAwake > 0 && game.flood && game.flood.tide && game.flood.owner === f && f.state === 'attack' && f.move && f.move.normal && !f.move.air && f.y <= 0 && o && o.y <= 0 && !f.hitConnected && f.mf >= 1 && f.mf < f.move.startup) {
      if (f.kSwumMv !== f.move) { f.kSwumMv = f.move; f.kSwum = 0; } const gap = (o.x - f.x) * f.facing;
      if (gap > 100 && f.kSwum < KP_TIDE.swimMax) { const st = Math.min(KP_TIDE.swim, gap - 90); f.x = clamp(f.x + f.facing * st, WALL_L, WALL_R); f.kSwum += st; f.mf = Math.min(f.mf, 2); /* (the blow waits for him to arrive) */ if (f.mf % 2 === 0) kpWater(f.x - f.facing * 20, GROUND - 14, 2); } }
    if (f.kAwake > 0 && game.flood && game.flood.tide && game.flood.owner === f) { if (!['blockstun', 'gbreak'].includes(f.state)) f.guard = Math.min(100, f.guard + KP_TIDE.refill); f.guardIdle = Math.max(f.guardIdle || 0, 46); } // (the water mends his guard)
    else if (!(f.kAwake > 0) && game.flood && game.flood.tide && game.flood.owner === f) game.flood = null; // (the power-up is over: the tide goes out)
  }
  return base.apply(this, arguments); }; }
{ const base = drawFighter; drawFighter = function (f) { const r = base.apply(this, arguments);
  if (f && f.key === 'kappa' && isSpec(f) && f.kAwake > 0 && !f.hidden) { const s = f.ch.scale, X = f.x + (f.animDX || 0), fade = Math.min(1, f.kAwake / 40), t = globalT; // a ring of water round his feet, and the dish brimming over
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 2; ctx.strokeStyle = `rgba(150,215,255,${0.55 * fade})`; ctx.beginPath(); ctx.ellipse(f.x, GROUND - f.y - 3, (52 + 4 * Math.sin(t * 0.1)) * s, 8 * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 6; ctx.strokeStyle = `rgba(150,215,255,${0.14 * fade})`; ctx.stroke(); ctx.restore(); }
  return r; }; }

// ---------- the shots: ← → + U the Dish Throw (the plate off his head, spinning out and back), ← → + I the Water Bubble (a bubble lobbed onto them: it bursts and leaves them dizzy) ----------
function kpShotPose(f, mf) { const mv = f.move, S = mv.startup, P_ = POSES[mv.pose], W_ = POSES[mv.wind], h = Math.max(1, S * 0.6); if (mf > S + 8) return null; if (mf >= S) return P_;
  return mf < h ? lerpPose(f.prevPose || W_, W_, ease(mf / h)) : lerpPose(W_, P_, ease(clamp((mf - h) / Math.max(1, S - h), 0, 1))); }
function kpShotMove(id) { const e = KPT_SHOT[id], plate = id === 'kpDishThrow';
  return { id, label: e.l, startup: e.su - 1, active: 1, recovery: e.rc, wind: plate ? 'kpThrowW' : 'kpBubbleW', pose: plate ? 'kpThrow' : 'kpBubble', prePose: plate ? 'kpThrowW' : 'kpBubbleW', hitbox: null, dmg: 0, selfMove: true, noGuardLag: true, antiDone: true, fmDone: true, framesDone: true, poseFn: kpShotPose,
    blockAdv: e.g != null ? e.g : undefined, advBlock: e.g != null ? e.g : undefined, proj: plate ? 'plate' : 'bubble', limit: 1,
    onFrame(f, o, mf) { f.vx = 0; const S = f.move.startup;
      if (mf === 2) sfx('draw');
      if (mf === S) { game.shake = Math.max(game.shake, 1);
        if (plate) { f.plateOut = true; sfx('throw'); spawnPJ(f, 'plate', { x: f.x + f.facing * 30, y: 96, vx: f.facing * 12, life: 110, r: 20, hits: 1, interval: 14, boomerang: 26, h: { dmg: e.dm, stun: 20, bstun: 10, push: 2, gdrain: 8, juggle: true, jugVy: 6, label: e.l, height: 'mid' } }); }
        else { sfx('orb'); const dx = clamp(Math.abs(o.x - f.x), 110, 430); spawnPJ(f, 'bubble', { x: f.x + f.facing * 30, y: 130, vx: f.facing * dx / 46, vy: 9, g: 0.5, life: 140, r: 16, explode: { r: 60, water: true, h: { dmg: e.dm, stun: 22, bstun: 12, push: 1, gdrain: 10, stunT: 56, stunKind: 'wet', label: e.l, height: 'mid' } } }); } } } }; }

// ---------- the counters: ← ← + U the Shell Parry (he curls into his shell: a blow from the front is caught and the shell bumps them away), ← ← + I the Tide Riposte (the same, answered with a wave that lifts them) ----------
function kpParryMove(id) { const e = KPP[id], mv = specialMove('pushParry');
  return Object.assign(mv, { id, label: e.l, startup: e.su, active: e.ac, recovery: e.rc, noProjParry: false, parryInto: e.counter, wind: e.wind, pose: e.pose, prePose: e.wind, kSpec: false, aura: false, frontOnly: true, antiDone: true, fmDone: true, framesDone: true }); }
{ const base = specialMove; specialMove = function (id) { if (id === 'kpDishThrow' || id === 'kpBubble') return kpShotMove(id); if (KPP[id]) return kpParryMove(id);
  const mv = base.apply(this, arguments); if (!mv) return mv;
  if (id === 'kpShell') Object.assign(mv, { label: 'Shell Guard' });
  if (id === 'kpShellSpin') Object.assign(mv, { label: 'Shell Spin', multi: 1, dmg: 56, lastDmg: undefined, interval: 1, push: 1.5, kd: true, kdVx: 9, kdVy: 7 }); // (one hit now)
  return mv; }; }
SPEC.kappa.HT['Shell Guard'] = 'mid'; SPEC.kappa.HT['Shell Spin'] = 'mid';

// ---------- the sequences' own look: the dash, the leap, the water of the supers ----------
const kpJet = f => { const mv = f.move, S0 = mv.kHits[0].su, k = f.mf - (S0 - 7); if (k < 0 || f.mf > mv.startup + mv.active + 6) return;
  const s = f.ch.scale, x0 = f.x + f.facing * 40 * s, y0 = GROUND - f.y - 128 * s, L_ = Math.min(mv.kHits[0].a[1], k * 90), a = f.mf > mv.startup + mv.active ? Math.max(0, 1 - (f.mf - mv.startup - mv.active) / 6) : 1;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a;
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(${i ? '170,225,255' : '230,248,255'},${0.55 - i * 0.12})`; ctx.lineWidth = 24 - i * 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); for (let q = 1; q <= 8; q++) ctx.lineTo(x0 + f.facing * L_ * q / 8, y0 + Math.sin(globalT * 0.6 + q + i) * 4); ctx.stroke(); }
  ctx.restore(); };
const kpFloodFx = f => { const mv = f.move, last = mv.startup + mv.active, k = clamp((f.mf - 6) / 22, 0, 1), fade = f.mf > last ? Math.max(0, 1 - (f.mf - last) / 10) : 1, surf = GROUND - 250 * ease(k), t = globalT;
  ctx.save(); ctx.globalAlpha = fade; const g = ctx.createLinearGradient(0, surf, 0, GROUND + 70); g.addColorStop(0, 'rgba(110,190,255,.30)'); g.addColorStop(1, 'rgba(20,70,150,.50)'); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(0, GROUND + 70); for (let x = 0; x <= W; x += 24) ctx.lineTo(x, surf + Math.sin(t * 0.14 + x * 0.025) * 7); ctx.lineTo(W, GROUND + 70); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(235,250,255,.7)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let x = 0; x <= W; x += 24) { const y = surf + Math.sin(t * 0.14 + x * 0.025) * 7; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
  ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const x0 = ((i * 190 + t * 0.8) % (W + 200)) - 100; ctx.fillStyle = 'rgba(200,235,255,.06)'; ctx.beginPath(); ctx.moveTo(x0, surf); ctx.lineTo(x0 + 40, surf); ctx.lineTo(x0 + 120, GROUND); ctx.lineTo(x0 + 60, GROUND); ctx.closePath(); ctx.fill(); }
  ctx.globalCompositeOperation = 'source-over'; for (let i = 0; i < 16; i++) { const x = (i * 63 + 30) % W, y = GROUND - ((t * (1.2 + (i % 4) * 0.4) + i * 53) % Math.max(1, GROUND - surf)); ctx.strokeStyle = 'rgba(220,245,255,.6)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(x + Math.sin(t * 0.05 + i) * 6, y, 2 + (i % 3), 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore(); };
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!f || f.key !== 'kappa') return mv;
  const H = mv.kHits, S0 = H[0].su, pf = mv.poseFn, of0 = mv.onFrame, e = KPQ[id];
  const of = mv.super ? of0 : (f2, o2, mf) => { of0(f2, o2, mf); if (mv.hitbox && o2.state === 'knock' && o2.juggle && o2.y - f2.y > 20) { const dy = clamp(o2.y - f2.y, 0, 170), hb = mv.hitbox.slice(); hb[2] += dy; hb[3] += dy; mv.hitbox = hb; } }; // (a technique in a juggle reaches up to them)
  mv.onFrame = of; mv.kpFixed = true;
  const trail = (f2, n, col) => { if (f2.y <= 0 && f2.mf % n === 0 && f2.mf < S0 - 1) { kpWater(f2.x - f2.facing * 18, GROUND - 10, 2, col); } };
  if (id === 'kpFrenzyRush') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); trail(f2, 2); if (mf === S0 - 1) { clawSwipe(f2, [f2.facing * 0 + 90, f2.y + 110, 0.9, 62]); clawSwipe(f2, [90, f2.y + 90, -0.9, 62]); kpWater(f2.x + f2.facing * 90, GROUND - 100, 8); sfx('hitH'); game.shake = Math.max(game.shake, 5); } };
  if (id === 'kpWaterCannon') { mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); f2.vx = 0; if (mf < S0 - 4 && mf % 2 === 0) parts.push({ type: 'aura', x: f2.x + f2.facing * (60 - mf), y: GROUND - f2.y - 120 + rnd(-8, 8), vx: f2.facing * 2, vy: 0, life: 10, max: 10, r: 3, col: '170,225,255' }); if (mf === S0 - 6) { sfx('flame'); game.shake = Math.max(game.shake, 3); } if (mf === S0 - 1) game.shake = Math.max(game.shake, 4); }; mv.drawFX = kpJet; }
  if (id === 'kpShellSpinDash') { const os0 = mv.onStart; mv.onStart = (f2, o2) => { if (os0) os0(f2, o2); f2.kSpinN = f2.kSpinCxT != null && game.frame - f2.kSpinCxT <= 3 ? (f2.kSpinN || 1) + 1 : 1; f2.kSpinCxT = null; if (f2.kSpinN >= 2) mv.kArm = null; /* (the second one has no armor) */ }; // (how many spin dashes in a row, by doing it again during the spin)
    mv.cpLaunch = true; mv.kSpinH = (f2, mf) => mv.kFeint ? 0 : mf < S0 - 1 ? mf * 0.62 : 0; // (cancelled: the spinning stops at once) // (spinning in the shell like a top — upright, turning about the vertical — back and then in; it launches on a counter or a punish)

    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf < S0 - 1 && mf % (mv.kFeint ? 2 : 3) === 0) kpWater(f2.x - f2.facing * 10, GROUND - 12, mv.kFeint ? 3 : 2); if (mv.kFeint && mf === mv.startup) { dustAt(f2.x + f2.facing * 24, true); kpWater(f2.x + f2.facing * 30, GROUND - 10, 4); sfx('block'); } /* (cancelled: a skid and a little spray where he stops) */ if (mf === 2) sfx('rise'); if (mf === S0 - 1 && !mv.kFeint) { kpRing(f2.x + f2.facing * 70, GROUND - 8, 10); kpWater(f2.x + f2.facing * 60, GROUND - 10, 6); dustAt(f2.x + f2.facing * 40, true); sfx('hitH'); } };
    const pf0 = mv.poseFn; mv.poseFn = (f2, mf) => mv.kFeint ? lerpPose(POSES.kpParry, POSES.kIdle, ease(clamp((mf - (mv.kFeintMf || mf)) / 6, 0, 1))) : (pf0 ? pf0(f2, mf) : null); /* (cancelled: he uncurls and stops spinning at once and glides in standing — no strike pose, no strike effect) */ }
  if (id === 'kpBellySlide') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); trail(f2, 2); if (mf === S0 - 1) { kpRing(f2.x + f2.facing * 60, GROUND - 8, 10); kpWater(f2.x + f2.facing * 60, GROUND - 10, 8); dustAt(f2.x + f2.facing * 40, true); sfx('hitH'); } };
  if (id === 'kpPounceLeap') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === 3) { sfx('rise'); kpWater(f2.x, GROUND - 10, 6); } if (mf === S0 - 1) { for (const dx of [-60, -20, 20, 60]) kpRing(f2.x + dx, GROUND - 10, 6); kpWater(f2.x + f2.facing * 50, GROUND - 20, 8); dustAt(f2.x, true); game.shake = Math.max(game.shake, 7); sfx('hitH'); } };
  if (id === 'kpGeyserRise') { mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); f2.vx = 0; const dir = f2.facing;
      if (mf === 6) { f2.kpGx = clamp(o2.x, f2.x - 430, f2.x + 430); parts.push({ type: 'ring', x: f2.kpGx, y: GROUND - 4, r: 34, vr: -1.4, life: 14, max: 14, col: '150,215,255' }); sfx('charge'); } // (the spot is marked where they stand: step out of it)
      if (f2.kpGx == null) return;
      if (mv.hitbox) { const dx = (f2.kpGx - f2.x) * dir, hb = mv.hitbox.slice(); hb[0] = dx - 30; hb[1] = dx + 30; mv.hitbox = hb; }
      if (mf === S0 - 1) { parts.push({ type: 'wcol', x: f2.kpGx, w: 46, h: KP_GEYSER_H, life: 24, max: 24, col: '150,215,255' }); kpWater(f2.kpGx, GROUND - 60, 10); sfx('flame'); game.shake = Math.max(game.shake, 5); } }; }
  if (id === 'kpShellDrop') { mv.kRot = (f2, mf) => mf < S0 + 2 ? -f2.facing * mf * 0.55 : 0; // (the shell spins as it drops, and sits still when it lands)
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf < S0 && mf % 2 === 0) parts.push({ type: 'ring', x: f2.x - f2.facing * 10, y: GROUND - f2.y - 36, r: 7, vr: 2.4, life: 9, max: 9, col: '150,215,255' });
      if (mf === S0 - 1) { const hb = mv.hitbox || [-10, 110, 0, 200], bx = f2.x + f2.facing * (hb[0] + hb[1]) / 2, by = GROUND - (hb[2] + hb[3]) / 2; /* (the effect is on the blow's own hit box — its middle, and the floor under it — not on them) */ game.shake = Math.max(game.shake, 5); sfx('hitH'); kpRing(bx, by, 14); kpRing(bx, by, 8); kpWater(bx, by, 8); kpRing(bx, GROUND - 6, 16); kpWater(bx, GROUND - 14, 5); } }; }
  if (id === 'kpClawPlunge') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === S0 - 1) { game.shake = Math.max(game.shake, 6); sfx('hitH'); const q = fxOn(f2, o2); kpRing(q.x, GROUND - q.y - 30, 10); kpWater(q.x, GROUND - q.y - 40, 8); clawSwipe(f2, [0, 0, 0.9, 60, null, 'tgt'], q); } };
  if (id === 'kpShellBump' || id === 'kpWaterRiposte') mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf === S0 - 1) { sfx('hitH'); game.shake = Math.max(game.shake, 4); kpRing(o2.x, GROUND - o2.y - 60, 10, '180,235,255'); kpWater(o2.x, GROUND - o2.y - 60, 8); if (id === 'kpWaterRiposte') parts.push({ type: 'wcol', x: o2.x, w: 36, life: 18, max: 18, col: '150,215,255' }); else dustAt(o2.x - f2.facing * 20, true); } };
  if (id === 'kpTackle') { // the shell charge: rolled up tight, a spray behind him
    mv.poseFn = (f2, mf) => { if (mf < S0 - 7) return mf <= 5 ? lerpPose(f2.prevPose || POSES.kpTkSet, POSES.kpTkSet, ease(mf / 5)) : lerpPose(POSES.kpTkSet, POSES.kpTk, ease(clamp((mf - 5) / Math.max(1, S0 - 12), 0, 1))); return pf(f2, mf); };
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf % 2 === 0 && mf < S0) kpWater(f2.x - f2.facing * 24, GROUND - 14, 3); }; }
  if (id === 'kpRapids' || id === 'kpGreatFlood') { mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); let k = -1; for (let i = 0; i < H.length; i++) if (mf === H[i].su - 1) k = i;
      if (mf < 12 && mf % 3 === 0) kpWater(f2.x, GROUND - rnd(20, 120), 2);
      if (k >= 0) { const p = fxOn(f2, o2), last = k === H.length - 1, x = p.x, y = GROUND - p.y - 80; clawSwipe(f2, [0, 0, (k % 2 ? -1 : 1) * 0.9, last ? 80 : 56, null, 'tgt'], p); kpWater(x, y, last ? 12 : 4); if (last) { for (let q = 0; q < 3; q++) parts.push({ type: 'ering', x, y: y + 10 - q * 16, r: 16, vr: 9, life: 18, max: 18, col: '170,225,255' }); } sfx(last ? 'hitH' : 'slash'); game.shake = Math.max(game.shake, last ? 8 : 2); } }; }
  return mv; }; }
JA_SUPER['RAPIDS RAKE'] = '急流の爪'; JA_SUPER['TORRENT FURY'] = '激流の乱舞'; JA_SUPER['HIGH TIDE'] = '満ち潮';

// ---------- his juggles keep his own moves (the strings from the ground, in a juggle): U the Rake Lift (and the Beak Peck, the Rising Rake), I the Geyser Hop, K the Shell Cannonball ----------
{ const base = tryAttack; tryAttack = function (f, o, inp, noLight) {
  if (f.key === 'kappa' && isSpec(f) && inp.btn && f.y <= 0 && !inp.down && inp.btn !== 'lk' && o.state === 'knock' && o.juggle && !resolveSpecial(f, o, inp)) {
    if (noLight && STR[inp.btn[0]] === 0) return false;
    const jm = chainMove(inp.btn === 'lp' ? 'jPalm' : inp.btn === 'hp' ? 'jRise' : 'jSpin', f); startMove(f, jm, jm.str); return true; }
  return base.apply(this, arguments); }; }

// ---------- his sample combos (they are also the CPU's combo routes) ----------
{ const sc = (key, when, inp) => S(key, when, inp), J1 = [sc('U', 'air', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' }), sc('K', 'chain', { btn: 'hk' })];
  const D = [
    { name: '1. Whirlpool string: five hits', cpu: { min: 0, max: 95 }, tail: 'backhand claw, beak peck, tail sweep, whirlpool spin', ax: 400, bx: 480,
      steps: [sc('U', 'start', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' }), sc('K', 'chain', { btn: 'hk' })] },
    { name: '2. Rising Geyser launcher', cpu: { min: 0, max: 95 }, tail: 'rake lift, beak peck, shell cannonball', ax: 400, bx: 480,
      steps: [sc('↓ + I', 'start', { btn: 'hp', down: true }), ...J1] },
    { name: '3. Undertow Rake launcher', cpu: { min: 0, max: 95 }, tail: 'rake lift, beak peck, shell cannonball', ax: 400, bx: 480,
      steps: [sc('U', 'start', { btn: 'lp' }), sc('↓ + I', 'chain', { btn: 'hp', down: true }), ...J1] },
    { name: '4. Shell Slam', cpu: { min: 0, max: 95 }, tail: '', ax: 400, bx: 480, steps: [sc('U', 'start', { btn: 'lp' }), sc('K', 'chain', { btn: 'hk' })] },
    { name: '5. Low string: Belly Trip', cpu: { min: 0, max: 95 }, tail: '', ax: 400, bx: 480, steps: [sc('J', 'start', { btn: 'lk' }), sc('J', 'chain', { btn: 'lk' }), sc('K', 'chain', { btn: 'hk' })] },
    { name: '6. Surfacing Rake juggle', cpu: { min: 0, max: 95 }, tail: 'rake lift, beak peck, shell cannonball', ax: 400, bx: 480, steps: [sc('↓ + I', 'start', { btn: 'hp', down: true }), ...J1] },
    { name: '7. Belly Slide launcher', cpu: { min: 140, max: 330 }, tail: 'rake lift, beak peck, shell cannonball', ax: 260, bx: 520, steps: [sc('→ → + J', 'start', { btn: 'lk', ff: true }), ...J1] },
    { name: '8. Pounce bounces', cpu: { min: 150, max: 330 }, tail: 'rake lift, beak peck, shell cannonball', ax: 260, bx: 520, steps: [sc('→ → + K', 'start', { btn: 'hk', ff: true }), ...J1] },
    { name: '9. Claw Frenzy', cpu: { min: 160, max: 330 }, tail: '', ax: 260, bx: 560, steps: [sc('→ → + U', 'start', { btn: 'lp', ff: true })] },
    { name: '10. Water Cannon', cpu: { min: 160, max: 400 }, tail: '', ax: 220, bx: 560, steps: [sc('→ → + I', 'start', { btn: 'hp', ff: true })] },
    { name: '11. Geyser launcher', cpu: { min: 120, max: 420 }, tail: 'rake lift, beak peck, shell cannonball', ax: 300, bx: 520, steps: [sc('← ← + K', 'start', { btn: 'hk', bb: true }), ...J1] },
    { name: '12. Beak Snap into Pounce', cpu: { min: 0, max: 105 }, tail: 'pounce bounce, rake lift, beak peck, shell cannonball', ax: 380, bx: 470, steps: [sc('K', 'start', { btn: 'hk' }), sc('→ → + K', 'cancel', { btn: 'hk', ff: true }), ...J1] },
    { name: '13. Rending Claws into Geyser', cpu: { min: 0, max: 100 }, tail: 'geyser, rake lift, beak peck, shell cannonball', ax: 380, bx: 470, steps: [sc('I', 'start', { btn: 'hp' }), sc('← ← + K', 'cancel', { btn: 'hk', bb: true }), ...J1] },
    { name: '14. Dish Throw', cpu: { min: 150, max: 420 }, tail: 'claw jab, backhand claw', ax: 420, bx: 500, steps: [sc('← → + U', 'start', { btn: 'lp', bf: true }), sc('U', 'link', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' })] },
    { name: '15. Water Bubble stun', cpu: { min: 160, max: 420 }, tail: 'stun, surfacing rake, rake lift, shell cannonball', ax: 300, bx: 520, steps: [sc('← → + I', 'start', { btn: 'hp', bf: true }), sc('↓ + I', 'stun', { btn: 'hp', down: true }), ...J1] },
    { name: '16. Shell Parry', cpu: { parry: true }, tail: 'shell bump', ax: 400, bx: 500, dummy: { at: 2, inp: { btn: 'hp' } }, steps: [sc('← ← + U', 'start', { btn: 'lp', bb: true })] },
    { name: '17. Shell Spin Dash', cpu: { parry: true }, tail: 'spin dash punish, rake lift, beak peck, shell cannonball', ax: 380, bx: 490, dummy: { at: 13, inp: { btn: 'hp' } }, steps: [sc('← ← + I', 'start', { btn: 'hp', bb: true }), ...J1] },
    { name: '18. Shell Guard', cpu: { parry: true }, tail: 'shell spin', ax: 430, bx: 500, dummy: { at: 12, inp: { btn: 'lk', down: true } }, steps: [sc('← ← + J', 'start', { btn: 'lk', bb: true })] },
    { name: '19. Shell Charge', cpu: { min: 0, max: 260 }, tail: 'rake lift, beak peck, shell cannonball', ax: 340, bx: 520, steps: [sc('↓ + P + K', 'start', { btn: 'hp', sup: true, down: true }), ...J1] },
    { name: '20. High Tide', cpu: { min: 0, max: 110, meter: true }, tail: 'beak snap, rapids rake', ax: 380, bx: 470, aMeter: 300,
      steps: [sc('P + K', 'start', { btn: 'hp', sup: true }), sc('K', 'start', { btn: 'hk' }), sc('← ← + P + K', 'cancel', { btn: 'hp', sup: true, bb: true })] },
    { name: '21. Rapids Rake (Lv2)', cpu: { min: 0, max: 110, meter: true }, tail: '', ax: 380, bx: 470, aMeter: 200, steps: [sc('K', 'start', { btn: 'hk' }), sc('← ← + P + K', 'cancel', { btn: 'hp', sup: true, bb: true })] },
    { name: '22. Torrent Fury (Lv3)', cpu: { min: 0, max: 220, meter: true }, tail: '', ax: 380, bx: 470, aMeter: 300, steps: [sc('→ → + P + K', 'start', { btn: 'hp', sup: true, ff: true })] },
    { name: '23. Belly Slide into Torrent Fury', cpu: { min: 140, max: 330, meter: true }, tail: 'belly slide, torrent fury', ax: 260, bx: 520, aMeter: 300, steps: [sc('→ → + J', 'start', { btn: 'lk', ff: true }), sc('→ → + P + K', 'cancel', { btn: 'hp', sup: true, ff: true })] },
    { name: '24. Grab', cpu: { min: 0, max: 200 }, tail: '', ax: 360, bx: 520, steps: [sc('U + I', 'start', { btn: 'lp', grab: true })] },
    { name: '25. Max combo: lift, lift, bounce', cpu: { min: 0, max: 95 }, tail: 'surfacing rake, rake lift, geyser hop, shell drop', ax: 400, bx: 480,
      steps: [sc('↓ + I', 'start', { btn: 'hp', down: true }), sc('U', 'air', { btn: 'lp' }), sc('I', 'chain', { btn: 'hp' }), sc('← ← + K', 'cancel', { btn: 'hk', bb: true })] },
    { name: '26. Max combo: bounce, lift', cpu: { min: 0, max: 100 }, tail: 'pounce bounce, rake lift, geyser hop, shell cannonball', ax: 330, bx: 520,
      steps: [sc('→ → + K', 'start', { btn: 'hk', ff: true }), sc('U', 'air', { btn: 'lp' }), sc('I', 'chain', { btn: 'hp' }), sc('K', 'chain', { btn: 'hk' })] },
    { name: '27. Claw Plunge from the air', cpu: { min: 0, max: 100 }, tail: 'surfacing rake, air rake, claw plunge', ax: 400, bx: 480,
      steps: [sc('↓ + I', 'start', { btn: 'hp', down: true }), sc('W', 'jump', { up: true }), sc('U', 'airHit', { btn: 'lp' }), sc('→ → + I', 'cancel', { btn: 'hp', ff: true })] },
    { name: '28. Shell Drop bounces', cpu: { min: 0, max: 100 }, tail: 'surfacing rake, air rake, shell drop, juggle', ax: 400, bx: 480,
      steps: [sc('↓ + I', 'start', { btn: 'hp', down: true }), sc('W', 'jump', { up: true }), sc('U', 'airHit', { btn: 'lp' }), sc('← ← + K', 'cancel', { btn: 'hk', bb: true }), ...J1] },
  ];
  const T = { // [English note, Japanese name, Japanese tail, Japanese note]
    '1. Whirlpool string: five hits': ['U, U, U, U, K: backhand claw, beak peck (a high), tail sweep (a low), then the Whirlpool Spin that knocks them down.', '1. 渦潮の5ヒット連携', '裏拳の爪、くちばし突き、尾払い、渦潮スピン', 'U、U、U、U、K：裏拳の爪、くちばし突き（上段）、尾払い（下段）、そして相手を倒す渦潮スピン。'],
    '2. Rising Geyser launcher': ['↓ + I: a column of water lifts them. Then the juggle: U, U, K (rake lift, beak peck, shell cannonball).', '2. 昇る間欠泉で打ち上げ', '爪の掬い上げ、くちばしつつき、甲羅砲弾', '↓＋I：水柱で相手を浮かせる。そのあと空中追撃：U、U、K（爪の掬い上げ、くちばしつつき、甲羅砲弾）。'],
    '3. Undertow Rake launcher': ['U, then ↓ + I: a low rake from under that lifts them. Then U, U, K. (↓ + K instead trips them.)', '3. 底流の爪で打ち上げ', '爪の掬い上げ、くちばしつつき、甲羅砲弾', 'U、続けて↓+I：下から掬う下段の爪で浮かせる。そのあとU、U、K。（↓+Kなら足を払って転ばせる。）'],
    '4. Shell Slam': ['U, K: the shell thrown into them, a knockdown.', '4. 甲羅突き', '', 'U、K：甲羅をぶつけて倒す。'],
    '5. Low string: Belly Trip': ['J, J, K: ankle claw, ankle claw, and the Belly Trip along the floor that knocks them down.', '5. 下段連携：腹ばい足払い', '', 'J、J、K：足元の爪、足元の爪、そして床を這う腹ばい足払いで倒す。'],
    '6. Surfacing Rake juggle': ['↓ + I: the claws come up from the floor and launch them. U, U, K.', '6. 浮上の爪で空中コンボ', '爪の掬い上げ、くちばしつつき、甲羅砲弾', '↓+I：床から爪を振り上げて打ち上げる。U、U、K。'],
    '7. Belly Slide launcher': ['→ → + J: he drops flat and slides in along the floor, a low that launches them. U, U, K.', '7. 腹ばいスライドで打ち上げ', '爪の掬い上げ、くちばしつつき、甲羅砲弾', '→→+J：腹ばいで床を滑り込む下段技で打ち上げる。U、U、K。'],
    '8. Pounce bounces': ['→ → + K: a leap like a wild animal, claws first. A bounce. U, U, K.', '8. 飛びかかりでバウンド', '爪の掬い上げ、くちばしつつき、甲羅砲弾', '→→+K：野獣のように爪を先に飛びかかる。バウンドさせる。U、U、K。'],
    '9. Claw Frenzy': ['→ → + U: he charges across the stage, armored, and rakes them down in a wild X.', '9. 爪の乱舞', '', '→→+U：アーマー付きで画面を駆け抜け、荒々しいX字の爪で叩き伏せる。'],
    '10. Water Cannon': ['→ → + I: a jet of water from his beak across two fifths of the stage; a knockdown.', '10. 水大砲', '', '→→+I：くちばしから放つ水流が画面の5分の2を貫く。ダウンさせる。'],
    '11. Geyser launcher': ['← ← + K: a marked spot where they stand, then a column of water bursts there. Step out of it, or jump. U, U, K.', '11. 間欠泉で打ち上げ', '爪の掬い上げ、くちばしつつき、甲羅砲弾', '←←+K：相手の足元に印がつき、そこに水柱が噴き上がる。動くか跳べばかわせる。U、U、K。'],
    '12. Beak Snap into Pounce': ['K: the beak snaps out. Cancel it into → → + K: the pounce bounces them. U, U, K.', '12. くちばし噛みつきから飛びかかり', '飛びかかりでバウンド、爪の掬い上げ、くちばしつつき、甲羅砲弾', 'K：くちばしで噛みつく。キャンセルして→→+K：飛びかかりでバウンドさせる。U、U、K。'],
    '13. Rending Claws into Geyser': ['I: both claws crossing. Cancel it into ← ← + K: the geyser. U, U, K.', '13. 引き裂く爪から間欠泉', '間欠泉、爪の掬い上げ、くちばしつつき、甲羅砲弾', 'I：両の爪で引き裂く。キャンセルして←←+K：間欠泉。U、U、K。'],
    '14. Dish Throw': ['← → + U: the plate flies out and back. It leaves him plus on a hit: follow in with U, U.', '14. 皿投げ', '爪突き、裏拳の爪', '←→+U：皿が飛んで戻ってくる。当たるとこちらが有利：U、Uで追撃。'],
    '15. Water Bubble stun': ['← → + I lobs a bubble; it bursts and leaves them dizzy and dripping. ↓ + I, then U, U, K.', '15. 水泡で気絶', '気絶、浮上の爪、爪の掬い上げ、甲羅砲弾', '←→+Iで水泡を投げる。弾けると濡れて目を回す。↓+I、そしてU、U、K。'],
    '16. Shell Parry': ['← ← + U: curl into the shell from the 5th frame; a blow from the front is caught and the shell bumps them away.', '16. 甲羅受け流し', '甲羅の体当たり', '←←+U：5フレ目から甲羅に丸まり、正面の攻撃を受けて甲羅で突き飛ばす。'],
    '17. Shell Spin Dash': ['← ← + I: back into the shell, spinning, then a low dash in. Landing on a blow that has just missed (or a counter), it launches: juggle.', '17. 甲羅スピンダッシュ', '空振り狩りで打ち上げ、爪の掬い上げ、くちばしつつき、甲羅砲弾', '←←+I：甲羅に入って回りながら後ろへ下がり、低く突っ込む。空振りやカウンターに当たると打ち上げ、追撃へ。'],
    '18. Shell Guard': ['← ← + J: he turns his back and pulls into the shell; if something hits it he spins out of it.', '18. 甲羅ガード', '甲羅スピン', '←←+J：背を向けて甲羅に引っ込み、当たると回転して飛び出す。'],
    '19. Shell Charge': ['↓ + P + K: the Desperate Shell Charge (35% of the guard meter, not MP). Armored from the first frame, it launches them. U, U, K.', '19. 捨て身甲羅突進', '爪の掬い上げ、くちばしつつき、甲羅砲弾', '↓+P+K：捨て身甲羅突進（MPではなくガードゲージの35%）。最初からアーマー付きで、打ち上げる。U、U、K。'],
    '20. High Tide': ['P + K (1 bar): a long gathering, then for 10 s the stage floods: he swims fast, his guard meter fills, every blow does 1.25× damage, and they wade, slow to move and slow to attack. Here: K, then the Lv2 super.', '20. 満ち潮', 'くちばし噛みつき、急流の爪', 'P+K（1ゲージ）：長い溜めのあと10秒間ステージが水没する：カッパは速く泳ぎ、ガードゲージが回復し、全ての攻撃が1.25倍のダメージ。相手は水に足を取られ、動きも攻撃の出も遅くなる。ここではK、そしてLv2超必殺技。'],
    '21. Rapids Rake (Lv2)': ['K, then ← ← + P + K (2 bars): he rushes in and rakes them five times, the last a whirlpool that knocks them down. 245 damage alone (the last hit counts double), about 112 in a combo.', '21. 急流の爪（Lv2）', '', 'K、続けて←←+P+K（2ゲージ）：駆け寄って5連の爪、最後は渦潮で倒す。単発で245ダメージ（最後のヒットは2倍）、コンボ中は約112。'],
    '22. Torrent Fury (Lv3)': ['→ → + P + K (3 bars): he rushes in and rakes them twelve times, faster and harder with every rake, then a whirlpool slam knocks them down. About 395 damage alone (the last hit counts double), 180 in a combo.', '22. 激流の乱舞（Lv3）', '', '→→+P+K（3ゲージ）：突進して12回爪で切り裂く。だんだん速く、重くなり、最後は渦潮の叩きつけでダウン。単発で約395ダメージ（最後のヒットは2倍）、コンボ中は約180。'],
    '23. Belly Slide into Torrent Fury': ['→ → + J (Belly Slide launches), then → → + P + K in the juggle: the Great Flood.', '23. 腹ばいスライドから大洪水', '腹ばいスライド、大洪水', '→→+J（腹ばいスライドで打ち上げ）、空中の相手に→→+P+K：大洪水。'],
    '24. Grab': ['U + I: he rushes in and seizes them. It cannot be guarded; a high, so ducking or jumping avoids it, and any hit on him as he rushes stops it. 150 damage.', '24. つかみ', '', 'U+I：駆け寄って掴む。ガード不能。上段なのでしゃがみやジャンプで避けられ、走り込む途中で一撃を当てれば止められる。150ダメージ。'],
    '25. Max combo: lift, lift, bounce': ['The most a combo allows: ↓ + I lifts them (1), U, I: the Geyser Hop lifts them again (2), ← ← + K in the air: the Shell Drop bounces them (3).', '25. 最大コンボ：打ち上げ・打ち上げ・バウンド', '浮上の爪、爪の掬い上げ、間欠泉ホップ、甲羅落とし', 'コンボの上限まで：↓+Iで打ち上げ（1）、U、I（間欠泉ホップ）で再び打ち上げ（2）、空中で←←+K（甲羅落とし）でバウンド（3）。'],
    '26. Max combo: bounce, lift': ['→ → + K bounces them (1), U, I: the Geyser Hop lifts them (2), and K finishes.', '26. 最大コンボ：バウンド・打ち上げ', '飛びかかりでバウンド、間欠泉ホップ、甲羅砲弾', '→→+Kでバウンド（1）、U、I（間欠泉ホップ）で打ち上げ（2）、Kで締め。'],
    '27. Claw Plunge from the air': ['↓ + I, jump after them, U, then → → + I in the air: the Claw Plunge, claws first, knocks them down.', '27. 空中から爪の急降下', '浮上の爪、空中の爪、爪の急降下', '↓+I、ジャンプで追って、U、空中で→→+I：爪を先に急降下して叩き落とす。'],
    '28. Shell Drop bounces': ['↓ + I, jump after them, U, then ← ← + K in the air: the Shell Drop bounces them; juggle.', '28. 甲羅落としでバウンド', '浮上の爪、空中の爪、甲羅落とし、追撃', '↓+I、ジャンプで追って、U、空中で←←+K：甲羅を落としてバウンドさせ、追撃。'],
  };
  KAPPA_DEMOS.length = 0; KAPPA_DEMOS.push(...D); DEMOS.kappa = KAPPA_DEMOS; COMBO_SET.kappa = D.filter(d => d.vs !== 'self'); PUNISH_SET.kappa = D.filter(d => d.vs === 'self');
  for (const d of KAPPA_DEMOS) { const t = T[d.name]; if (!t) continue; d.note = t[0]; JA_DEMO[d.name] = { n: t[1], tail: t[2], note: t[3] }; } }

// ---------- the CPU's Kappa: a wild little thing that answers first and darts in ----------
// parries when a blow is starting (the Shell Parry), the Shell Guard against a barrage of shots, the dish, the bubble and the water cannon from range, the claw frenzy, the
// belly slide, the pounce and the geyser to close in, and a jump now and then for the air techniques; the High Tide from far away
// (the rest — strings by frame advantage, cancels, the tackle, the grab and the supers — is the shared plan for the others)
function kappaCpu(f, o, dist, r) {
  const idle = !['attack', 'hitstun', 'knock', 'blockstun', 'down', 'getup'].includes(o.state), proj = projs.some(q => q.owner === o && !q.dead), threat = o.state === 'attack' && o.move && o.y <= 0;
  if (threat && dist < 150 && o.move.startup >= 10 && o.mf <= Math.max(2, o.move.startup - 6) && r < 0.3) return { btn: 'lp', bb: true }; // (a blow is starting: parry it)
  if (idle && o.y <= 0 && dist > 90 && dist < 260 && r < 0.12) return { btn: 'hp', bb: true }; // (the Shell Spin Dash: back, spinning, then in low)
  if (proj && dist > 120 && r < 0.2) return { btn: 'lk', bb: true }; // (the Shell Guard sends their shots back)
  if (f.meter >= 100 && f.meter < 200 && !(f.kAwake > 0) && dist > 240 && idle && !proj && r < 0.12) return { btn: 'hp', sup: true }; // (the tide, from far away with nothing coming)
  if (idle && o.y <= 0 && dist > 230 && dist < 480 && r < 0.3) return r < 0.08 ? { btn: 'lp', bf: true } : r < 0.16 ? { btn: 'hp', bf: true } : r < 0.24 ? { btn: 'hp', ff: true } : { btn: 'lp', ff: true }; // (the dish, the bubble, the cannon, the frenzy from range)
  if (idle && dist > 150 && dist < 420 && r < 0.5) return r < 0.12 ? { btn: 'lp', ff: true } : r < 0.24 ? { btn: 'lk', ff: true } : r < 0.36 ? { btn: 'hk', ff: true } : { btn: 'hk', bb: true }; // (closing in: the frenzy, the slide, the pounce, the geyser)
  if (f.y <= 0 && idle && dist > 160 && dist < 360 && r < 0.56) return { jump: 1 };
  return null;
}

// the tide's poison, on whoever carries it: a little every half second, only while the tide is up, and never the last HP; green motes rise from them
{ const base = update; update = function (f, o, inp) {
  if (f && f.kPoisonT > 0) { const tide = game.flood && game.flood.tide; if (!tide || game.phase !== 'fight' || f.ko) f.kPoisonT = 0; else { f.kPoisonT--; if (f.kPoisonT % KP_POISON.every === 0 && f.hp > 1) { f.hp = Math.max(1, f.hp - KP_POISON.dmg); f.flash = Math.max(f.flash || 0, 3); }
      if (globalT % 8 === 0) parts.push({ type: 'aura', x: f.x + rnd(-18, 18), y: GROUND - f.y - rnd(10, 130), vx: 0, vy: -rnd(0.6, 1.4), life: 18, max: 18, r: rnd(2, 4), col: '150,230,110' }); } }
  return base.apply(this, arguments); }; }

// the Shell Spin Dash is cancelled by ↓ (pressed while it is going, before the blow comes out): he still spins back and goes forward, but nothing strikes, and he is
// back in neutral a moment after. Buttons pressed during it do nothing: it is one move.
{ const base = update; update = function (f, o, inp) {
  const mv = f && f.key === 'kappa' && isSpec(f) && f.state === 'attack' && f.move;
  if (mv && mv.id === 'kpShellSpinDash') { f.recBuf = null; const c = f.ctrl;
    if (!mv.kFeint && f.mf >= 1 && f.mf <= mv.startup + (mv.active || 0) && !f.hitConnected && inp && inp.down) { mv.kFeint = true; mv.kFeintMf = f.mf; mv.startup = Math.min(mv.startup, f.mf + 8); mv.active = 0; mv.recovery = 4; mv.hitbox = null; sfx('draw'); /* (a cancel ends the move a few frames later: little recovery) */ } // (↓ pressed any time while it is going, until it has actually hit)
    // ← ← + I again while it is spinning (before the blow): a new spin dash, but only twice in a row
    const freshBB = !!(inp && inp.bb) && (c && c.ffT !== undefined ? c.ffT > (f.moveT || 0) : true);
    if (inp && inp.btn === 'hp' && freshBB && !inp.sup && !inp.down && f.mf >= 3 && f.mf < mv.startup && !f.hitConnected && (f.kSpinN || 1) < 2) { f.kSpinCxT = game.frame; f.move = null; setState(f, 'stand'); f.mf = 0; f.hitCount = 0; f.hitConnected = false; sfx('draw'); }
    else if (inp && (inp.btn || inp.bb || inp.ff || inp.bf || inp.sup || inp.grab) && f.mf <= mv.startup + (mv.active || 0)) arguments[2] = inp = { ...inp, btn: null, bb: false, ff: false, bf: false, sup: false, grab: false }; }
  const r = base.apply(this, arguments); if (mv && mv.id === 'kpShellSpinDash' && mv.kFeint) mv.hitbox = null; return r; }; }

// Kappa's in-air ← ← + K (Shell Drop) always bounces whoever it hits in the air: it is the finisher of an air combo, so neither the bounce limit (two bounces in a combo)
// nor a juggle that has run out of attacks can turn it into a plain hit that does not bounce them (the bounces already in the combo stay counted, up to the limit)
{ const base = applyHit; applyHit = function (a, d, h) {
  if (a && a.key === 'kappa' && h && h.label === 'Shell Drop' && d && d.state === 'knock' && d.hp > 0) { d.jugSpent = false; d.juggle = true; const r = d.rises || ''; if ((r.split('B').length - 1) >= BOUNCE_MAX) d.rises = r.replace('B', ''); }
  return base.apply(this, arguments); }; }
