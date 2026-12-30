'use strict';
/* ================= Lyra: the same treatment as Kuro, Tetsu and Mei =================
   One designed set of frame data (LYN normals, LYS string hits, LYT techniques below), a pose of her own for every blow, her own footwork for each
   (a hover-glide, a float back and a cast, a blink, a hop), the staff aimed at the magic it casts (the tip points at the glyph or crystal, and
   the hit box IS that glyph or crystal: see lyraParts in hits.js), and the inputs of the others: P + K the Gravity Field power-up (1 bar),
   ↓ + P + K the Desperate Staff Ram (35% of the guard meter), ← ← + P + K the Prism Barrage (Lv2), → → + P + K Crystal Storm (Lv3).
   She is a spec fighter (isSpec) with a stub table: the game's rules for the three (3 bars, combo scaling, chip, juggle limits, no ducking
   her techniques, body push) apply to her; her moves are built here, not from spec-data.js. Loaded after spec-fx.js. */

// ---------- her poses: each blow its own (P: torso, front arm up/low, back arm up/low, front leg, back leg) ----------
const LY_HOV = [12, 2, -12, -6], LY_CRO = [30, -12, -26, -20];
Object.assign(POSES, {
  lyFlickW: P(-2, 40, 10, 30, 60, 14, 2, -14, -6), lyFlick: P(-8, 130, 100, -40, -20, 14, 2, -14, -6), // U: the wrist cocked low, the tip flicks up and out
  lyTapW: P(-4, 110, 160, 60, 90, 14, 2, -14, -6), lyTap: P(22, 62, 40, 100, 120, 40, 10, -30, -25), // U, U: the staff raised, then tapped down onto them
  lyNeedleW: P(8, 30, 40, 40, 60, 30, -4, -20, -12), lyNeedle: P(30, 58, 142, 40, 130, 50, 0, -36, -28), // U, U, U: a one-handed stab, up and out
  lyLowW: P(-4, 10, -70, 20, 60, 14, 2, -14, -6), lySweep: P(10, 82, 90, -30, -10, 26, 2, -30, -16), // J: the staff drawn back low, then swept out along the floor
  lyRuneW: P(10, 50, 10, 40, 20, ...LY_HOV), lyRune: P(40, 52, 22, 62, 30, 56, 0, -40, -34), // U, U, U, U: a low arc down
  lyOverW: P(-10, 172, 176, 160, 170, ...LY_HOV), lySlam: P(28, 150, 78, 140, 72, 30, 4, -24, -12), // I: both hands over her head, then the staff slammed down
  lyPlungeW: P(-9, 150, 170, 130, 160, ...LY_HOV), lyPlunge: P(38, 70, 4, 60, 8, 50, 0, -38, -30), // K: the staff driven straight down into the floor
  lyCrW: P(14, 70, 150, 20, 60, 40, -14, -30, -26), lyCrTap: P(30, 36, 8, 10, 40, 50, -20, -30, -34), // ↓ J: a low tap at their feet
  lyPlantW: P(14, 30, 0, 20, 40, ...LY_CRO), lyLift: P(2, 118, 150, 100, 140, 24, -4, -20, -12), // ↓ I: the staff planted, then heaved up
  lyHookW: P(30, 30, -50, 30, 10, 50, -16, -34, -28), lyHook: P(34, 96, 128, 70, 110, 56, -6, -34, -30), // ↓ K: a low hook along the floor
  lyStarW: P(-6, 160, 165, 150, 160, ...LY_HOV), lyStar: P(2, 170, 172, 168, 170, 14, 2, -14, -6), // U, I: the staff whirled up
  lyAscW: P(20, 60, -40, 40, 10, 28, -8, -24, -14), lyAsc: P(-4, 110, 150, 90, 130, ...LY_HOV), // Ascension: scooped from low to high
  lyConW: P(0, 140, 160, 140, 160, ...LY_HOV), lyCon: P(0, 100, 160, 100, -140, ...LY_HOV), // Constellation: both arms spread
  lyThrustW: P(-3, 30, 60, 40, 60, ...LY_HOV), lyThrust: P(12, 92, 92, 88, 90, 22, 2, -20, -8), // Crystal Shard: a two-handed level thrust
  lyCallW: P(-4, 130, 160, 90, 100, ...LY_HOV), lyCall: P(2, 160, 172, 95, 95, ...LY_HOV), // Falling Star: the staff held high, the other hand points
  lyScoopW: P(22, 50, -30, 30, 20, ...LY_CRO), lyScoop: P(-4, 130, 155, 90, 100, 20, 0, -16, -8), // Psychic Lift: a deep scoop from the floor
  lyPalmW: P(-6, 20, 175, 30, 60, ...LY_HOV), lyPalm: P(14, 20, 175, 92, 92, 24, 2, -22, -10), // Spirit Fist: the staff upright, the other palm thrust out
  lyOrbW: P(0, 60, 120, 60, -120, 14, 2, -14, -6), lyOrb: P(-6, 150, 170, 150, -170, 14, 2, -14, -6), // Orb Burst: the arms flung wide
  lyRayW: P(-8, 40, 80, 50, 90, 14, 2, -14, -6), lyRay: P(34, 86, 88, 84, 90, 58, 6, -44, -36), // Triple Ray: the staff levelled, the other hand fanned
  lySummonW: P(-2, 100, 150, 20, 100, ...LY_HOV), lySummon: P(-4, 168, 176, 20, 100, ...LY_HOV), // the orbs: the staff raised high, one hand
  lyAirTap: P(10, 84, 70, 20, 100, 50, -10, 20, -40), lyAirDown: P(20, 60, 5, 30, 60, 40, -20, 10, -50), // jump: a tap ahead / the staff straight down below
  lyAirSlam: P(22, 100, 50, 92, 45, 60, -10, 20, -40), lyAirSwing: P(6, 92, 92, 70, 80, 60, -10, 20, -40), // overhead slam / a level swing
  lyAirDive: P(40, 40, 5, 30, 10, 70, -15, 25, -50), lyAirW: P(-6, 140, 160, 100, 150, 50, -10, 20, -40),
  lyRamSet: P(22, 50, 60, 40, 60, ...LY_CRO), lyRam: P(32, 92, 90, 90, 88, 50, 4, -40, -20), // the staff ram: the staff levelled like a lance
  lyBack: P(-10, 22, 112, 96, 80, 14, 2, -14, -6), lyBackW: P(6, 10, -30, 40, 40, 14, 2, -14, -6), // U, U: a back-handed flick, elbow tucked, the other hand forward
  lyChop: P(26, 142, 48, 110, 40, 44, 2, -32, -22), // U,U,U,U: the staff brought over the top and chopped down
  lyHeave: P(2, 150, 150, 130, 140, 24, -4, -20, -12), // J, K: whirled, then heaved up
  lyTrapG: P(22, 56, 6, 30, 50, 24, 4, -22, -10), lyTrapA: P(-6, 166, 174, 40, 120, 14, 2, -14, -6), // the traps: the staff driven into the floor / raised to cast a net
  lyPowerSet: P(8, 60, 120, 24, 128, ...LY_CRO), lyPower: P(0, 172, 180, 160, 176, ...LY_HOV), // the power-up: the staff raised high
});

// ---------- her numbers, made final (like the three) ----------
Object.assign(CHARS.psychic, { dmgMul: 1, pDmg: 1, kDmg: 1, jugDmg: 1, jugHitMul: 1, reachMul: 1, slowTech: 0, normalPre: 0, stringDelay: 0, pushMul: 1, frameMod: null, recPlus: 0, techSpeed: {}, techDelay: {}, meterMax: 300, noJugSp: false, spBF: {}, antiAir: 0, reachAdd: 0 });
Object.assign(CHARS.psychic, { chipFn: specChip, dmgFn: specDmg });
SPEC.psychic = { key: 'psychic', cfg: {}, KN: {}, KA: {}, HT: {}, sup: { 2: 'lyraPrism', 3: 'thousandFists' }, airTech: { ffhp: 'lyraCrystalSmash', bbhk: 'lyraShardSmash' }, ids: new Set(), trie: {}, tackle: 'lyraTackle' };
CHARS.psychic.sp = { ...CHARS.psychic.sp, bK: 'lyraGroundTrap', bKH: 'lyraAirTrap' }; // (← ← + J the ground trap, ← ← + K the air trap: the orb summons are gone — her orbs come with the power-up)
SPEC_CFG.psychic = { idle: 'idleL', crouch: 'crouchL', aura: '205,160,255', power: ['GRAVITY FIELD', '重力領域'] };
SPEC_POWER.psychic = { t: 600 }; SPEC_POWER_POSE.psychic = 'lyPower';
const LY_FIELD = 300, LY_FIELD_SLOW = 0.8; // (1.8.7: 410 / 0.5 made her power-up worth twice the others')

// ---------- the frame data: 発生 su (from the nearest hit to the furthest: suFar), 持続 act, 硬直 rc, 硬直差 on guard g / on hit ht, damage dm, height h ----------
const LY_SHRINK = 0.8; // (every spell lands 20% closer and its circle is 20% smaller)
const LY_FAR = 330; // (I and K land this far in front of her, wherever they stand; U and J are short, and knock them back to here)
const LY_NEAR_U = 187, LY_NEAR_J = 202, LY_NEAR_DJ = 222; // (U, J, ↓J: the magic lands on them when they are closer than this, and no further out than this — the farthest hit stays 260/260/280)
const LY_NORM_REACH_U = 225, LY_NORM_REACH_J = 230; // (set below: longer, owner)
const LYN = { // normals; fx: where the magic lands (a psyFist [forward, height, size], a floorGlyph, a groundBurst); foot: her footwork
  U: { l: 'Ripple', h: 'high', su: 11, ac: 5, rc: 10, g: -3, ht: 4, dm: 29, pose: 'lyFlick', wind: 'lyFlickW', set: { psyFist: [LY_NORM_REACH_U, 112, 0.6], noCrystal: true }, max: LY_NEAR_U, min: 80, near: 1, am: 12, cx: 'tech' },
  J: { l: 'Floor Glyph', h: 'low', su: 13, ac: 6, rc: 12, g: -6, ht: 2, dm: 41, pose: 'lySweep', wind: 'lyLowW', set: { floorGlyph: LY_NORM_REACH_J }, max: LY_NEAR_J, min: 110, near: 1, am: 10, cx: 'tech' },
  I: { l: 'Glyph Burst', h: 'mid', su: 16, suFar: 26, ac: 8, rc: 15, g: -9, ht: 2, dm: 54, pose: 'lySlam', wind: 'lyOverW', set: { psyFist: [LY_FAR, 118, 1.3], push: 8 }, max: 900, min: 120, fix: 1, foot: ['hop', 22, 18], cx: 'tech' },
  K: { l: 'Gravity Well', h: 'mid', su: 17, suFar: 28, ac: 6, rc: 17, g: -12, ht: 0, dm: 66, pose: 'lyPlunge', wind: 'lyPlungeW', set: { psyFist: [LY_FAR, 82, 1.4, 1] }, max: 900, min: 110, fix: 1, foot: ['drift', 20, 30], cx: 'tech' },
  dJ: { l: 'Crouch Floor Glyph', h: 'low', su: 12, ac: 5, rc: 11, g: -5, ht: 3, dm: 37, pose: 'lyCrTap', wind: 'lyCrW', set: { floorGlyph: 255 }, max: LY_NEAR_DJ, min: 45, near: 1, am: 8, cx: 'tech' },
  dI: { l: 'Ground Burst', h: 'high', su: 17, suFar: 27, ac: 12, rc: 16, g: -14, ht: null, dm: 20, last: 35, pose: 'lyLift', wind: 'lyPlantW', set: { groundBurst: LY_FAR + 75, groundHigh: true }, max: 900, min: 115, cx: 'tech' },
  dK: { l: 'Glyph Trip', h: 'low', su: 17, suFar: 27, ac: 5, rc: 19, g: -13, ht: 'launch', dm: 71, pose: 'lyHook', wind: 'lyHookW', set: { floorGlyph: LY_FAR + 50 }, max: 900, min: 160, foot: ['glide', 30], am: 8, cx: 'tech' },
};
const LYS = { // string hits (the first hit is the normal itself)
  y2: { l: 'Glyph Spark', h: 'high', su: 11, ac: 4, rc: 10, g: -4, fix: 1, dm: 13, pose: 'lyBack', wind: 'lyBackW', set: { psyFist: [100, 112, 0.6], noCrystal: true }, foot: ['glide', 10], am: 12 },
  y3: { l: 'Crystal Needle', h: 'high', su: 12, ac: 4, rc: 10, g: -4, fix: 1, dm: 14, pose: 'lyNeedle', wind: 'lyNeedleW', set: { psyFist: [120, 140, 0.6, -0.5] }, foot: ['drift', 8, 14], aim: 0 },
  y4: { l: 'Floor Rune', h: 'low', su: 13, ac: 4, rc: 12, g: -6, fix: 1, dm: 15, pose: 'lyChop', wind: 'lyStarW', set: { floorGlyph: 140 }, foot: ['glide', 12], am: 10 },
  yF: { l: 'Starburst', h: 'mid', su: 18, ac: 5, rc: 22, g: -18, dm: 80, pose: 'lyStar', wind: 'lyStarW', set: { psyFist: [140, 105, 1.05] }, foot: ['hop', 16, 10], aim: 0, spin: 1 },
  yL: { l: 'Crystal Ascension', h: 'low', su: 18, ac: 3, rc: 22, g: -14, pose: 'lyAsc', wind: 'lyAscW', foot: ['glide', 14] },
  yE: { l: 'Constellation Burst', h: 'low', su: 20, ac: 3, rc: 22, g: -14, pose: 'lyCon', wind: 'lyConW', foot: ['hop', 14, 0] },
  yl2: { l: 'Floor Glyph 2', h: 'low', su: 11, ac: 4, rc: 11, g: -6, fix: 1, dm: 14, pose: 'lyRune', wind: 'lyRuneW', set: { floorGlyph: 140 }, foot: ['glide', 12], am: 10 },
  ylE: { l: 'Glyph Trip', h: 'low', su: 17, ac: 4, rc: 22, g: -16, dm: 80, pose: 'lyHeave', wind: 'lyAscW', set: { floorGlyph: 160 }, foot: ['glide', 24], aim: 0, spin: 1 },
};
// the caster's pace: every normal and string hit has a visible wind-up — 3 frames more start-up than before (and 3 more recovery on the light ones), so her magic is
// never instant. The guard and hit advantages stay as designed (they are set on the move, not by its recovery).
for (const e of [...Object.values(LYN), ...Object.values(LYS)]) { if (e === LYN.U || e === LYN.J) continue; /* (U and J keep their quick frames) */ const light = e.rc <= 15; e.su += light ? 9 : 5; /* (the light hits 9 more, the heavy ones and the finishers 5: a longer wait would break the juggles) */ if (e.suFar) e.suFar += 5; if (light && e.rc <= 12) e.rc += 3; if (e.max && !e.near) e.max = Math.round(e.max * 0.55); /* (a shorter reach: about half of what it was) */ }
const LYT = { // techniques (the shots and summons keep the game's own spawn code; this is their pose, footwork and numbers)
  phantomFist: { l: 'Crystal Shard', h: 'mid', su: 16, rc: 22, g: -8, pose: 'lyThrust', wind: 'lyThrustW', foot: ['drift', 0, 0], aim: 1 },
  crushFist: { l: 'Falling Star', h: 'mid', su: 22, rc: 16, g: -16, pose: 'lyCall', wind: 'lyCallW', foot: ['rise', 34], aim: 1 },
  psyLift: { l: 'Psychic Lift', h: 'mid', su: 20, rc: 16, g: -14, pose: 'lyScoop', wind: 'lyScoopW', foot: ['glide', 0], aim: 0 },
  forceWave: { l: 'Spirit Fist', h: 'mid', dm: 50, last: 22, su: 14, rc: 20, g: -16, pose: 'lyPalm', wind: 'lyPalmW', foot: ['blink', 56], aim: 0 },
  orbBurst: { l: 'Orb Burst', h: 'mid', su: 22, rc: 18, g: -10, pose: 'lyOrb', wind: 'lyOrbW', foot: ['rise', 22], spin: 1 },
  tripleRay: { l: 'Triple Ray', h: 'high', su: 14, rc: 22, g: -14, pose: 'lyRay', wind: 'lyRayW', foot: ['backhop', 60], aim: 1 },
  lyraGroundTrap: { l: 'Rune Seal', h: null, su: 2, rc: 12, pose: 'lyTrapG', wind: 'lyPlantW', foot: ['drift', 24, 0], aim: 0, trap: 1 },
  lyraAirTrap: { l: 'Far Rune Seal', h: null, su: 4, rc: 12, pose: 'lyTrapA', wind: 'lySummonW', foot: ['rise', 26], aim: 0, trap: 1, spin: 1 },
};
for (const e of Object.values(LYT)) { e.su += 10; e.rc += 10; } // (every technique of hers: 10 frames more start-up and 10 more recovery — the guard and hit advantages stay as designed)
CHARS.psychic.frames = {};
for (const [k, e] of Object.entries(LYN)) CHARS.psychic.frames[k] = { su: e.su, suFar: e.suFar, act: e.ac, rec: e.rc + 1, blk: e.g };
for (const [k, e] of Object.entries(LYS)) CHARS.psychic.frames['$' + k] = { su: e.su, act: e.ac, rec: e.rc + 1, blk: e.g };
for (const [k, e] of Object.entries(LYT)) CHARS.psychic.frames[k] = { su: e.su, rec: e.rc + 1, blk: e.g };
for (const k of ['phantomFist', 'crushFist', 'psyLift', 'forceWave', 'orbBurst', 'tripleRay', 'lyraGroundTrap', 'lyraAirTrap']) delete CHARS.psychic.frames[k].rec; // (their own recovery stays: the spawn code times it)
for (const t of [LYN, LYS, LYT]) for (const e of Object.values(t)) if (e.l && e.h) SPEC.psychic.HT[e.l] = e.h;

// ---------- footwork ----------
const lyEase = k => k * k * (3 - 2 * k);
function lyFootStep(f, o) { // every frame of the lead-up: from the start of the move through its startup (the gathering included)
  const mv = f.move, F = mv && mv.lyFoot; if (!F || f.y > 0 && !mv.manualY) return;
  if (f.lyEl == null || f.lyEl.s !== f.serial) f.lyEl = { s: f.serial, n: 0, x0: f.x };
  const E = f.lyEl, T = Math.max(2, (mv.preTotal || 0) + mv.startup); E.n++; const k = Math.min(1, E.n / T), k0 = Math.min(1, (E.n - 1) / T), dir = f.facing, gap = Math.abs(o.x - f.x) * (Math.sign(o.x - f.x) === dir ? 1 : -1);
  const mvx = d => { const dx = d * dir; if (dx * dir > 0 && gap + (-dx * dir) < 50 && gap < 62) return; f.x = clamp(f.x + dx, WALL_L, WALL_R); };
  const [st, a, b] = F;
  if (st === 'glide') { if (E.n <= T) mvx(a * (lyEase(k) - lyEase(k0))); }
  else if (st === 'drift') { const h = 0.45; if (k <= h) { f.x = clamp(f.x - dir * a * (lyEase(k / h) - lyEase(k0 / h)) * 1, WALL_L, WALL_R); } else mvx((a + b) * (lyEase((k - h) / (1 - h)) - lyEase(Math.max(0, k0 - h) / (1 - h)))); }
  else if (st === 'hop') { f.y = a * Math.sin(Math.PI * k); if (k > 0.4) mvx(b * (k - Math.max(0.4, k0)) / 0.6); }
  else if (st === 'rise') { f.y = a * Math.sin(Math.PI * Math.min(1, k * 0.85)); }
  else if (st === 'backhop') { f.y = 16 * Math.sin(Math.PI * k); f.x = clamp(f.x - dir * a * (lyEase(k) - lyEase(k0)), WALL_L, WALL_R); }
  else if (st === 'blink') { // she vanishes in a ring of light and steps out a (px, forward or back) away
    const h0 = 0.3, h1 = 0.55; if (E.n === Math.round(T * h0)) { puffCol(f.x, 70, '215,170,255'); sfx('vanish'); f.hidden = true; f.lyTr = []; }
    if (E.n === Math.round(T * h1)) { f.x = clamp(f.x + dir * a, WALL_L, WALL_R); f.hidden = false; puffCol(f.x, 70, '215,170,255'); }
    if (E.n > T) f.hidden = false; }
  if (E.n >= T) { if (st === 'hop' || st === 'rise' || st === 'backhop') f.y = 0; f.hidden = false; }
  if (st !== 'hop' && st !== 'rise' && st !== 'backhop') f.y = Math.max(0, f.y);
  if (E.n <= T && !f.hidden && (Math.abs(f.x - (E.px == null ? f.x : E.px)) > 0.8 || Math.abs(f.y - (E.py == null ? f.y : E.py)) > 0.8)) (f.lyTr = f.lyTr || []).push({ x: f.x, y: f.y, pose: { ...f.pose }, face: f.facing, life: 9 });
  E.px = f.x; E.py = f.y;
}
{ const base = update; update = function (f, o, inp) {
  if (f && f.key === 'psychic' && isSpec(f) && f.state === 'jump' && inp && inp.btn && !f.airAttacked && !(inp.sup || inp.ff || inp.bb) && inAir(o) && Math.abs(o.x - f.x) < 130 && o.state === 'knock' && o.juggle) { // (her air string in a juggle: U the air rune, I the barrage, K the orbit burst, ↓ + K the meteor)
    f.airAttacked = true; const am = chainMove(inp.btn === 'lp' ? 'aPalm' : inp.btn === 'hp' ? 'aKunai' : inp.down ? 'aMeteor' : 'airSmash', f); startMove(f, am, am.str); arguments[2] = { ...inp, btn: null }; }
  const r = base.apply(this, arguments);
  if (f && f.key === 'psychic' && isSpec(f)) {
    if (f.state === 'attack' && f.move) { lyFootStep(f, o); if (f.move.lySpin) f.lySpin = f.mf <= f.move.startup + f.move.active + 4 ? globalT * 0.5 : null; } else { f.lySpin = null; if (f.lyEl) f.lyEl = null; }
    if (f.lyTr) { for (const t of f.lyTr) t.life--; f.lyTr = f.lyTr.filter(t => t.life > 0); }
    // the staff's aim: how much of it is on this frame (up through the startup, full while the magic is out, off over eight frames)
    const mv = f.state === 'attack' && f.move, S0 = f.lAim, end = mv ? mv.startup + mv.active : 0;
    if (mv && mv.lyAim && f.mf <= end + 8) { const w = f.mf <= mv.startup ? Math.max(0.2, f.mf / Math.max(1, mv.startup)) : f.mf <= end ? 1 : 1 - (f.mf - end) / 8; f.lAim = { mv, w, warm: S0 && S0.mv === mv ? S0.warm : null }; }
    else if (S0) { S0.w -= 1 / 6; if (S0.w <= 0) f.lAim = null; } }
  return r; }; }

// ---------- the staff points at its magic ----------
const LY_ARM = ['a1u', 'a1l'];
function lyTarget(f, mv, o) { // where the staff points, in pose space (from the hip): the glyph or crystal, or the box's far end, or them
  const s = f.ch.scale || 1, hov = f.ch.hover ? hoverOf(f) : 0;
  let px = null, py = null; // (the effects are drawn at height py above the floor; the staff at the hover height)
  if (mv.psyFist) { px = mv.psyFist[0]; py = mv.psyFist[1]; } else if (mv.giantFist) { px = mv.giantFist[0]; py = mv.giantFist[1]; }
  else if (mv.floorGlyph) { px = mv.floorGlyph; py = 14; } else if (mv.groundBurst) { px = mv.groundBurst; py = 50; }
  else if (mv.lyAimBox && mv.hitbox) { px = mv.hitbox[1] - 6; py = (mv.hitbox[2] + mv.hitbox[3]) / 2; }
  else if (mv.lyAim && o) { px = Math.max(60, (o.x - f.x) * f.facing / s); py = o.y + 75; }
  if (px == null) return null;
  return [px, py - hov / s];
}
function lyFit(base, T, warm, mx) { // a small turn of the front arm (the back hand with it, if it holds the staff too) so the staff points through T
  const two = Math.abs(base.a2u - base.a1u) < 30 && Math.abs(base.a2l - base.a1l) < 30;
  const mk = (p, d) => { const q = { ...p }; for (const k of LY_ARM) q[k] = base[k] + d[k]; if (two) { q.a2u = base.a2u + d.a1u; q.a2l = base.a2l + d.a1l; } return q; };
  const cost = d => { const p = mk(base, d), J = solve(p); let ux = J.h1[0] - J.e1[0], uy = J.h1[1] - J.e1[1] + 9; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L; const dx = T[0] - J.h1[0], dy = T[1] - J.h1[1], q = dx * ux + dy * uy;
    return Math.abs(dx * uy - dy * ux) + (q < 4 ? (4 - q) * 2 : 0) + (Math.abs(d.a1u) + Math.abs(d.a1l)) * 0.3; };
  const search = (start, step0) => { let best = start, bc = cost(best);
    for (let step = step0; step >= 1; step /= 2) for (let it = 0; it < 20; it++) { let imp = false;
      for (const k of LY_ARM) for (const dd of [step, -step]) { const c0 = { ...best, [k]: best[k] + dd }, c = cost(c0); if (c < bc) { best = c0; bc = c; imp = true; } } if (!imp) break; }
    return [best, bc]; };
  let [best, bc] = search({ a1u: 0, a1l: 0 }, 32); if (warm) { const [b2, c2] = search({ ...warm }, 8); if (c2 < bc) best = b2; }
  mx = mx || 32; best = { a1u: clamp(best.a1u, -mx, mx), a1l: clamp(best.a1l, -mx, mx) }; // (a small turn only: the pose keeps its own silhouette)
  return { pose: mk(base, best), d: best };
}
function lyAimPose(f, pose, hipPose) { // the pose with the staff turned onto its magic, and how far it stretches (null: not aimed)
  const A = f.lAim, mv = f.state === 'attack' && f.move; if (!A || !(A.w > 0) || !mv || mv !== A.mv) return null;
  const T = lyTarget(f, mv, other(f)); if (!T) return null;
  const hip = hipFor(hipPose || pose), T2 = [T[0], T[1] - hip], fit = lyFit(pose, T2, A.warm, mv.lyAimMax); A.warm = fit.d;
  const J = solve(fit.pose); let ux = J.h1[0] - J.e1[0], uy = J.h1[1] - J.e1[1] + 9; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
  const reach = (T2[0] - J.h1[0]) * ux + (T2[1] - J.h1[1]) * uy;
  const pw = (a, b) => { const q = { ...a }; for (const k of Object.keys(b)) q[k] = a[k] + (b[k] - a[k]) * A.w; return q; };
  return { pose: pw(pose, fit.pose), ext: clamp(reach - 113 - LY_STAFF_PLUS, -34 - LY_STAFF_PLUS, 70) * A.w };
}
const LY_STAFF_PLUS = 50; // (owner: her staff is longer; the crystal at its tip is where the spells come out)
let LYRA_EXT = 0, LYRA_SPIN = null;
{ const base = lyraTip; lyraTip = function (f) {
  const mv = f.state === 'attack' && f.move; if (!(mv && f.lAim && POSES[mv.pose])) return base.apply(this, arguments);
  const strike = POSES[mv.pose], a = lyAimPose(f, strike, strike); if (!a) return base.apply(this, arguments);
  const J = solve(a.pose), s = f.ch.scale, hip = hipFor(strike); let ux = J.h1[0] - J.e1[0], uy = J.h1[1] - J.e1[1] + 9; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L;
  return [f.x + (f.animDX || 0) + f.facing * s * (J.h1[0] + ux * (113 + LY_STAFF_PLUS + a.ext)), GROUND - f.y - (f.ch.hover ? hoverOf(f) : 0) - s * (J.h1[1] + uy * (113 + LY_STAFF_PLUS + a.ext) + hip)];
}; }
{ const base = drawFighter; drawFighter = function (f) {
  if (!f || f.key !== 'psychic' || !isSpec(f)) return base.apply(this, arguments);
  lyDrawTrail(f); if (f.kAwake > 0) lyDrawField(f);
  const A = lyAimPose(f, f.pose), p0 = f.pose; LYRA_EXT = 0; LYRA_SPIN = f.lySpin != null ? f.lySpin : null;
  if (A) { f.pose = A.pose; LYRA_EXT = A.ext; }
  try { return base.apply(this, arguments); } finally { f.pose = p0; LYRA_EXT = 0; LYRA_SPIN = null; }
}; }
function lyDrawTrail(f) { if (!f.lyTr) return; for (const t of f.lyTr) drawBody('psychic', t.pose, t.x, GROUND - t.y - 5, t.face, 0, { tint: '#c9a0ff', alpha: 0.5 * t.life / 9, scale: f.ch.scale }); }
function lyDrawField(f) { // the Gravity Field: a slow lilac ring of runes on the floor, motes sinking through it
  const t = globalT, k = Math.min(1, (SPEC_POWER.psychic.t - f.kAwake) / 14), fade = Math.min(1, f.kAwake / 30), R = LY_FIELD * k, cx = f.x, cy = GROUND + 2;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 2;
  const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, R); g.addColorStop(0, 'rgba(190,150,255,0)'); g.addColorStop(0.8, `rgba(190,150,255,${0.1 * fade})`); g.addColorStop(1, `rgba(220,190,255,${0.22 * fade})`);
  ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.16, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(225,195,255,${0.7 * fade})`; ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.16, 0, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 14; i++) { const an = t * 0.015 + i * Math.PI * 2 / 14; ctx.fillStyle = `rgba(235,210,255,${0.55 * fade})`; ctx.beginPath(); ctx.arc(cx + Math.cos(an) * R, cy + Math.sin(an) * R * 0.16, 2.6, 0, Math.PI * 2); ctx.fill(); }
  for (let i = 0; i < 12; i++) { const an = i * 2.4 + t * 0.01, r = R * (0.25 + 0.7 * ((i * 0.37 + t * 0.004) % 1)), y = cy - 90 * (1 - ((t * 0.02 + i * 0.31) % 1)); ctx.fillStyle = `rgba(225,200,255,${0.4 * fade})`; ctx.fillRect(cx + Math.cos(an) * r, y, 2, 6); }
  ctx.restore();
}
// the Gravity Field: whoever is inside it moves at 55% speed on his own feet (walking, dashing, jumping), and not at all faster out of a hit
{ const base = update; update = function (f, o, inp) {
  const L = o && f !== o && o.key === 'psychic' && isSpec(o) && o.kAwake > 0 && Math.abs(f.x - o.x) < LY_FIELD, x0 = f.x;
  const r = base.apply(this, arguments);
  if (L && ['walk', 'dash', 'jump', 'backdash', 'stand', 'crouch'].includes(f.state) && Math.abs(f.x - x0) < 40) { f.x = x0 + (f.x - x0) * LY_FIELD_SLOW; if (f.state === 'jump' || f.state === 'dash') f.vx *= 0.9; if (globalT % 6 === 0) parts.push({ type: 'aura', x: f.x + rnd(-14, 14), y: GROUND - f.y - rnd(0, 100), vx: 0, vy: 1.4, life: 14, max: 14, r: 3, col: '215,170,255' }); }
  return r; }; }

// ---------- applying the table to her moves ----------
function lyDress(mv, e, kind) {
  if (!mv || !e) return mv;
  if (e.l) mv.label = e.l; if (e.dm != null) { mv.dmg = e.dm; if (e.last != null) mv.lastDmg = e.last; }
  if (e.pose) { mv.pose = e.pose; mv.wind = e.wind || e.pose; mv.prePose = mv.wind; delete mv.poseFn; }
  if (e.set) Object.assign(mv, e.set);
  if (LY_SHRINK !== 1 && e.set) { // 1.7.14 (owner: shorter spells, so a dash can leave them): the magic lands closer to her and is smaller, the drawing follows (it reads the same numbers)
    if (mv.psyFist) mv.psyFist = [mv.psyFist[0] * LY_SHRINK, mv.psyFist[1], (mv.psyFist[2] || 1) * LY_SHRINK, ...mv.psyFist.slice(3)];
    if (mv.floorGlyph) mv.floorGlyph *= LY_SHRINK; if (mv.groundBurst) mv.groundBurst *= LY_SHRINK; }
  if (e.g != null) { mv.advBlock = mv.blockAdv = e.g; }
  if (e.ht != null && typeof e.ht === 'number') { mv.specHit = mv.advHit = mv.hitAdv = e.ht; } else if (e.ht === 'launch') { mv.launch = true; mv.kd = false; }
  mv.kSpec = false; mv.kCx = e.cx || null; mv.antiDone = true; mv.fmDone = true; mv.lyAim = e.aim != null ? e.aim : !!(e.set || kind === 'n'); mv.lySpin = !!e.spin; mv.lyAimMax = e.am || 32; mv.lyFix = !!e.fix; mv.lyNear = !!e.near;
  if (e.foot) { mv.lyFoot = e.foot; mv.selfMove = true; if (e.foot[0] === 'hop' || e.foot[0] === 'rise' || e.foot[0] === 'backhop') mv.manualY = true; }
  if (e.max) { const own = mv.onFrame, S = e.max, M = e.min, fix = !!e.fix; mv.onFrame = (f, o, mf) => { if (own) own(f, o, mf); if (mf <= mv.startup && (mv.psyFist || mv.floorGlyph || mv.groundBurst) && (!fix || o.state === 'knock')) lyraReach(f, o, S, M); }; } // (U, J, I and K don't home: they land where they land; only on someone in a juggle or bounce do they find them)
  return mv;
}
{ const base = normalMove; normalMove = function (ch, kind, str, stance) { const mv = base.apply(this, arguments); if (!mv || ch !== CHARS.psychic) return mv;
  if (stance === 'j') return lyAir(mv, kind + str);
  const e = LYN[(stance === 'c' ? 'd' : '') + NORMAL_KEY[kind + str]]; return e ? lyDress(mv, e, 'n') : mv; }; }
{ const base = chainMove; chainMove = function (id, f) { const mv = base.apply(this, arguments); if (!mv || f.key !== 'psychic') return mv;
  const e = LYS[id]; if (e) { lyDress(mv, e, 's'); mv.framesDone = false; } return mv; }; }
{ const base = specialMove; specialMove = function (id) { let mv = base.apply(this, arguments); if (!mv && (id === 'lyraGroundTrap' || id === 'lyraAirTrap')) mv = lyTrapMove(id); if (!mv) return mv; const e = LYT[id]; if (e && CHARS.psychic.sp && Object.values(CHARS.psychic.sp).includes(id)) { lyDress(mv, e, 't'); mv.kInv = null; { const own = mv.onFrame; mv.onFrame = function (f, o, mf) { f.vx = 0; /* (owner: no sliding on the dash that started the command; her footwork moves her by position) */ return own ? own.apply(this, arguments) : undefined; }; } } return mv; }; }
// jump attacks: a staff action each, from a sensible distance
const LYA = {
  p0: { l: 'Air Tap', pose: 'lyAirTap', wind: 'lyAirW', dm: 14, set: { psyFist: [96, -30, 0.7], hitbox: [10, 100, 0, 110] } },
  k0: { l: 'Air Glyph Drop', pose: 'lyAirDown', wind: 'lyAirW', dm: 16, set: { psyFist: [64, 12, 0.8, 1] } },
  p1: { l: 'Falling Glyph', pose: 'lyAirSlam', wind: 'lyAirW', dm: 23, set: { psyFist: [96, 38, 1.0, 0.5] } },
  k1: { l: 'Air Glyph Spin', pose: 'lyAirSwing', wind: 'lyAirW', dm: 20, set: { psyFist: [70, 80, 1.0, 0.5] } },
};
function lyAir(mv, key) { const e = LYA[key]; if (!e) return mv; mv.label = e.l; mv.dmg = e.dm; mv.pose = e.pose; mv.wind = e.wind; mv.prePose = e.wind; Object.assign(mv, e.set); mv.lyAim = 1; mv.antiDone = true; return mv; }

// ---------- P + K and its relatives ----------
{ const base = kuroSuperId; kuroSuperId = function (f, inp) { if (f.key !== 'psychic') return base.apply(this, arguments);
  if (f.y > 0) return null; // (no air supers)
  if (inp.ff) return f.meter >= 300 ? 'thousandFists' : null;
  if (inp.bb) return f.meter >= 200 ? 'lyraPrism' : null;
  if (inp.down) return f.guard >= TACKLE_GUARD ? 'lyraTackle' : null;
  return f.meter >= 100 && !(f.kAwake > 0) ? 'specPower' : null; }; }
// the power-up (P + K, 1 bar): the Gravity Field. A long, unguarded gathering — a hit cancels it — then 10 s in which whoever is within 330 px moves at 55% speed.
{ const base = specPowerMove; specPowerMove = function () { const mv = base.apply(this, arguments), pf = mv.poseFn, of = mv.onFrame;
  mv.poseFn = (f, mf) => { if (f.key !== 'psychic') return pf(f, mf); const R = POSES.idleL, C = POSES.lyPowerSet, P = POSES.lyPower; // (she sinks, then the staff goes up and whirls over her head)
    return mf <= 18 ? lerpPose(f.prevPose || R, C, ease(Math.min(1, mf / 10))) : mf <= 48 ? lerpPose(C, P, ease(Math.min(1, (mf - 18) / 14))) : lerpPose(P, R, ease(Math.min(1, (mf - 48) / 18))); };
  mv.onFrame = (f, o, mf) => { of(f, o, mf); if (f.key !== 'psychic') return;
    f.lySpin = mf > 20 && mf < 56 ? globalT * 0.5 : null; f.y = 0; mv.manualY = true; /* (1.8.7: she no longer floats up 14 px: every dash went under her while she gathered) */
    if (mf > 4 && mf < 48 && mf % 3 === 0) for (let i = 0; i < 2; i++) { const an = rnd(0, Math.PI * 2); parts.push({ type: 'aura', x: f.x + Math.cos(an) * 90, y: GROUND - 8 - rnd(0, 20), vx: -Math.cos(an) * 2.4, vy: -0.4, life: 22, max: 22, r: 4, col: '215,170,255' }); } // (the field gathers inward from the floor)
    if (mf === 48) { for (const r of [10, 6]) parts.push({ type: 'ering', x: f.x, y: GROUND - 4, r, vr: 14 + r, life: 26, max: 26, col: '215,170,255' }); } };
  return mv; }; }

// ---------- the tackle and the Lv2 super: built like Mei's (spec-engine's sequences) with their own poses ----------
{ const hit = (l, h, su, ac, rc, g, ht, a, dm, o) => ({ l, h, su, ac, rc, g, ht, a, dm, ...(o || {}) });
  const tk = specSeqDef({ nm: 'Desperate Staff Ram', hits: [hit('Staff Ram', 'mid', 15, 5, 34, -22, 'hit:launch', [25, 190, 55, 115], 60, { tr: 330 })] },
    { go: 'dash', goPose: 'lyRamSet', winds: ['lyRamSet'], poses: ['lyRam'], tackle: true }, { owner: 'psychic', tackle: true });
  tk.armor = [1, tk.hits[0].su - 1 + tk.hits[0].act]; KSEQ.lyraTackle = tk; SPEC.psychic.ids.add('lyraTackle');
  const hs = [hit('Prism Shard', 'mid', 20, 3, 0, null, null, [0, 10, 0, 10], 16)];
  for (let i = 1; i < 11; i++) hs.push(hit('Prism Shard', 'mid', 5, 3, 0, null, null, [0, 10, 0, 10], 16));
  hs.push(hit('Prism Burst', 'mid', 8, 4, 30, null, 'hit:kd', [0, 10, 0, 10], 70)); // (250 in all, the last hit counting twice)
  const pr = specSeqDef({ nm: 'Lv2 Super: Prism Barrage', hits: hs }, { go: 'none', winds: ['lyOverW', 'lyOrbW', 'lyStarW'], poses: ['lyOrb', 'lyStar', 'lyCon', 'lyCall', 'lyAsc', 'lyOrb'] }, { owner: 'psychic', sup: 2, name: 'PRISM BARRAGE', gap: -1 });
  pr.hits.forEach((h, i) => { const q = i === pr.hits.length - 1 ? 5 : i % 5; h.pose = ['lyOrb', 'lyStar', 'lyCon', 'lyCall', 'lyAsc', 'lyPower'][q]; h.wind = ['lyOverW', 'lyStarW', 'lyOrbW', 'lyStarW', 'lyAscW', 'lyCon'][q]; });
  KSEQ.lyraPrism = pr; SPEC.psychic.ids.add('lyraPrism'); SPEC.psychic.sup[2] = 'lyraPrism'; }
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!f || f.key !== 'psychic') return mv;
  if (id === 'lyraTackle') { // a ram with the staff: the staff levelled like a lance, a glowing ring at its tip, afterimages along the charge
    mv.lyAim = 1; mv.lyAimBox = true; mv.lyFoot = null; mv.label = 'Desperate Staff Ram';
    const of0 = mv.onFrame, of = (f2, o2, mf) => { f2.key = 'staff'; try { of0(f2, o2, mf); } finally { f2.key = 'psychic'; } }, pf = mv.poseFn; // (the dash stops a staff's length away, as Mei's does)
    mv.poseFn = (f2, mf) => { const S0 = mv.kHits[0].su - 1; if (mf < S0 - 6) return mf <= 5 ? lerpPose(f2.prevPose || POSES.lyRamSet, POSES.lyRamSet, ease(mf / 5)) : lerpPose(POSES.lyRamSet, POSES.lyRam, ease(clamp((mf - 5) / Math.max(1, S0 - 12), 0, 1))); return pf(f2, mf); };
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (mf % 2 === 0 && mf < mv.startup + mv.active) (f2.lyTr = f2.lyTr || []).push({ x: f2.x, y: f2.y, pose: { ...f2.pose }, face: f2.facing, life: 8 });
      if (f2.lAim == null || f2.lAim.mv !== mv) f2.lAim = { mv, w: 1, warm: null }; }; }
  if (id === 'lyraPrism') { mv.label = 'Prism Barrage'; // the staff raised: a crystal falls on them at every hit, struck where they are (in the air too)
    const of = mv.onFrame, H = mv.kHits; mv.lyAim = 1; mv.lyFoot = null; mv.lySpin = true; mv.hitbox = null;
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); let k = -1; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 1 && mf <= H[i].su - 2 + H[i].act) k = i;
      f2.lySpin = mf >= 10 && mf < H[0].su + 8 ? globalT * 0.5 : null;
      if (mf < 14 && mf % 3 === 0) parts.push({ type: 'aura', x: f2.x + rnd(-24, 24), y: GROUND - f2.y - rnd(20, 130), vx: 0, vy: -1.2, life: 16, max: 16, r: 4, col: '205,160,255' });
      if (k >= 0 && mv.hitbox) { const dx = clamp((o2.x - f2.x) * f2.facing, 40, 420), last = k === H.length - 1, off = [-34, 26, -12, 34, 0][k % 5] || 0;
        mv.psyFist = [dx + off, clamp(o2.y + (last ? 85 : [105, 70, 118, 82, 60][k % 5]), 30, 260) - f2.y, last ? 1.5 : 0.8, last ? 1 : 0];
        if (mf === H[k].su - 1) { puffCol(f2.x + f2.facing * (dx + off), GROUND - o2.y - 80, last ? '255,200,250' : '205,170,255'); sfx(last ? 'hitH' : 'zap'); game.shake = Math.max(game.shake, last ? 8 : 2); } }
      else mv.psyFist = null; }; }
  return mv; }; }
// the Prism Barrage and the Staff Ram: the crystal drawn above (draw-fighters draws mv.psyFist); nothing else to add

// ---------- the Lv3: Crystal Storm, three bars, invincible through the gathering and the storm, the staff whirling overhead ----------
{ const base = specialMove; specialMove = function (id) { const mv = base.apply(this, arguments); if (!mv || id !== 'thousandFists') return mv;
  Object.assign(mv, { pose: 'lyPower', wind: 'lyPowerSet', prePose: 'lyPowerSet', noInvul: true, kSupMin: 0.7, lyAim: 0, super: true });
  const of = mv.onFrame; mv.onFrame = (f, o, mf) => { f.invul = Math.max(f.invul || 0, 2); f.lySpin = mf <= 92 ? globalT * 0.55 : null; of(f, o, mf); }; return mv; }; }

// ---------- her juggles keep her own moves (the rising versions of her techniques, and the juggle strings from the ground) ----------
{ const base = resolveSpecial; resolveSpecial = function (f, o, inp) { const r = base.apply(this, arguments);
  if (f.key === 'psychic' && r && JUGGLE_SP[r] && f.y <= 0 && o && (inp.down || inAir(o))) return JUGGLE_SP[r];
  return r; }; }
{ const base = tryAttack; tryAttack = function (f, o, inp, noLight) {
  if (f.key === 'psychic' && isSpec(f) && inp.btn && f.y <= 0 && !inp.down && inp.btn !== 'lk' && o.state === 'knock' && o.juggle && !resolveSpecial(f, o, inp)) {
    if (noLight && STR[inp.btn[0]] === 0) return false;
    const jm = chainMove(inp.btn === 'lp' ? 'jPalm' : inp.btn === 'hp' ? 'jRise' : 'jSpin', f); startMove(f, jm, jm.str); return true; }
  return base.apply(this, arguments); }; }
// (her juggle hits hold them in the air a moment, as her crystals always have: the three's "no hang" rule would drop them before her string is done)
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments);
  if (a && a.key === 'psychic' && isSpec(a) && r === 'hit' && d.state === 'knock' && d.juggle && h && !h.launch && !h.relaunch && !h.bounce && !h.kd && !h.fixedLift && !(a.move && a.move.super))
    d.floatT = (d.rises || '').length >= 2 ? Math.max(d.floatT || 0, Math.max(6, 14 - 2 * (d.jugMoves || 0))) : Math.max(d.floatT || 0, Math.max(0, JUG_FLOAT - 3 * (d.jugMoves || 0)));
  return r; }; }
// (a second Falling Star in a combo still bounces them: the first one's spike flagged them "already bounced"; the combo's bounce limit decides, as for the three)
{ const base = applyHit; applyHit = function (a, d, h) { if (a && a.key === 'psychic' && isSpec(a) && h && h.meteor && d.state === 'knock' && ((d.rises || '').split('B').length - 1) < BOUNCE_MAX) d.mBounced = false; return base.apply(this, arguments); }; }

JA_SUPER['PRISM BARRAGE'] = 'プリズムバラージ'; // (the banner)
const LY_SHARD_END = 325; // px from her where the shard ends: its farthest hit is K's (400)
// Crystal Shard: when they are closer than the tip of her staff, the shard forms just in front of them instead of flying out past them
{ const base = spawnPFist; spawnPFist = function (f, p) { if (f && f.key === 'psychic' && isSpec(f) && f.move && f.move.id === 'phantomFist' && p && !p.superHit) { const o = other(f), dx = (o.x - p.x) * f.facing; if (dx < 24) p.x = o.x - f.facing * 36; p.life = Math.max(1, Math.round((LY_SHARD_END - (p.x - f.x) * f.facing) / Math.abs(p.vx || 7))); { const wall = f.facing > 0 ? WALL_R - p.x : p.x - WALL_L; p.life = Math.min(p.life, Math.max(1, Math.round(wall / Math.abs(p.vx || 7)))); } /* (never past the wall) */ /* (owner: the shard flies no further than K reaches) */ } return base.apply(this, arguments); }; }
/* (the second-launch workaround is gone: state.js lets a launch within its limit rise) */

// ---------- ← ← + J the rune seal (an obstacle on the floor), ← ← + K the crystal circle (high in the air) ----------
// Both form halfway between them over 12 frames (the tell), then hold about 5 s, one of each at a time, and end if she is hit.
// J: a standing rune seal. Someone on the floor can't walk or dash through it; when they reach it, crystals burst up out of the ground under them (60, launches, can't be guarded)
// and the seal is spent. A jump goes over it.
// K: a circle high in the air (about the top of a jump). Someone who jumps up into it has a crystal fall on them from above (60, knocks them down, can't be guarded) and it is spent.
const LY_TRAP_GROW = 20; // (the seal's reach: +20 px like every melee hit box)
const LY_TRAP = { g: { r: 46 * LY_BOX + LY_TRAP_GROW, y: 0 }, f: { r: 46 * LY_BOX + LY_TRAP_GROW, y: 0 }, a: { r: 105, y: 205 } }, LY_TRAP_FORM = 12, LY_TRAP_LIFE = 312;
function lyTrapMove(id) { const G = id === 'lyraGroundTrap', k = G ? 'g' : 'f'; // ← ← + J: a rune seal close in front of her; ← ← + K: the same seal, far out — both quick to set
  return { id, label: G ? 'Rune Seal' : 'Far Rune Seal', startup: G ? 12 : 14, active: 2, recovery: 22, wind: G ? 'lyPlantW' : 'lySummonW', pose: G ? 'lyTrapG' : 'lyTrapA', selfMove: true, noGuardLag: true, hitbox: null, dmg: 0,
    onFrame(f, o, mf) { if (mf === 2) { f.lyTrap = {}; /* (one seal at a time: setting a new one removes the other) */ const d = (G ? 130 : LY_FAR * LY_SHRINK) + 46 * (1 - LY_BOX); /* (the seal is 60% smaller; its far edge stays where it was) */ /* (the far seal always lands where K lands: fixed, whatever the gap) */ f.lyTrap[k] = { x: clamp(f.x + f.facing * d, WALL_L + 30, WALL_R - 30), t: 0 }; sfx('charge'); }
      const T = f.lyTrap && f.lyTrap[k]; if (T && mf % 2 === 0 && mf < 18) parts.push({ type: 'aura', x: T.x + rnd(-LY_TRAP[k].r, LY_TRAP[k].r), y: GROUND - LY_TRAP[k].y - rnd(0, 40), vx: 0, vy: -1.2, life: 14, max: 14, r: 3, col: '215,170,255' }); } }; }
const lyTrapOf = (L, k) => L && L.key === 'psychic' && isSpec(L) && L.lyTrap && L.lyTrap[k] && L.lyTrap[k].t >= LY_TRAP_FORM ? L.lyTrap[k] : null;
{ const base = update; update = function (f, o, inp) {
  if (f && f.key === 'psychic' && isSpec(f)) { // (her own traps: they count their time, and end when she is hit or the round restarts)
    if (f.lyTrap) for (const k of Object.keys(f.lyTrap)) { const T = f.lyTrap[k]; T.t++; if (T.t > LY_TRAP_LIFE || game.phase !== 'fight' || ['hitstun', 'knock', 'down', 'stunned', 'ko', 'getup'].includes(f.state)) delete f.lyTrap[k]; }
    // (the power-up's three orbs: they orbit her for as long as it lasts)
    if (f.kAwake > 0) { f.sorbs = f.sorbs || []; while (f.sorbs.length < 3) f.sorbs.push({ kind: 'long', life: 999, cd: 0 }); for (const q of f.sorbs) q.life = 999; } else if (f.sorbs && f.sorbs.length) f.sorbs = [];
    return base.apply(this, arguments); }
  const L = o && f !== o ? o : null, SEALS = ['g', 'f'].map(k => ({ k, T: lyTrapOf(L, k) })).filter(q => q.T); if (!SEALS.length) return base.apply(this, arguments);
  const x0 = f.x, FL = ['stand', 'crouch', 'guard', 'dash', 'bdash', 'walk'], onFloor = f.y <= 0 && FL.includes(f.state), R = LY_TRAP.g.r;
  if (onFloor && inp && SEALS.some(q => Math.abs(x0 - q.T.x) < R)) arguments[2] = inp = { ...inp, dashTap: 0 };
  const r = base.apply(this, arguments);
  for (const q of SEALS) { const T = q.T;
    if (f.y <= 0 && FL.includes(f.state) && (Math.abs(x0 - T.x) < R || Math.abs(f.x - T.x) < R)) { f.x = x0; f.vx = 0; if (f.state === 'dash' || f.state === 'bdash') setState(f, 'stand'); lyTrigger(L, q.k, f); break; }
    else if (f.y <= 0 && f.state === 'attack' && f.move && (f.move.parry || f.move.deflect) && !(f.invul > 0) && Math.abs(f.x - T.x) < R) { lyTrigger(L, q.k, f); break; } // (1.8.4: a stance no longer makes the seal wait: live, it breaks the seal; in its start-up or recovery it is hit)
    else if (f.state === 'attack' && f.move && !erArmored(f, f.move) && Math.abs(f.x - x0) > 0.01) { // a technique that carries them sideways (a dash, a vanish, a leap, a grab) without armor can't get through the seal: it stops at its edge, whatever it does in between
      const lo = T.x - R, hi = T.x + R, a0 = Math.min(x0, f.x), b0 = Math.max(x0, f.x);
      if (b0 > lo && a0 < hi) { f.x = x0 <= lo ? lo : x0 >= hi ? hi : x0; f.vx = 0; if (!(f.invul > 0 || f.hidden)) lyTrigger(L, q.k, f); break; } } } // (an invincible or vanished one is held at the edge, and the seal waits until it can be hit)
  return r; }; }
// the trap goes off: crystals out of the ground under them (J) or falling on them from above (K)
const LY_TRAP_HIT = { f: null, g: { dmg: 60, stun: 34, bstun: 20, push: 2, type: 'mid', hitstop: 8, proj: true, str: 1, gdrain: 6, launch: true, launchVy: 10, juggle: true, jugVy: 4, label: 'Rune Eruption', height: 'low' },
  a: { dmg: 60, stun: 34, bstun: 20, push: 2, type: 'mid', hitstop: 8, proj: true, str: 1, gdrain: 6, kd: true, kdVx: 2, kdVy: 6, label: 'Crystal Fall', height: 'mid' } };
LY_TRAP_HIT.f = LY_TRAP_HIT.g;
function lyTrigger(L, k, v) { if (!L.lyTrap || !L.lyTrap[k]) return; delete L.lyTrap[k]; L.lyFX = L.lyFX || []; L.lyFX.push({ k, x: v.x, y: v.y, t: 0 }); sfx('hitH'); game.shake = Math.max(game.shake, 6);
  const hu = hurtbox(v, true); if (hu) applyHit(L, v, { ...LY_TRAP_HIT[k] }, Math.sign(v.x - L.x) || L.facing, hu, hu); }
function lyShard(x, y, w, h, a, up) { const g = ctx.createLinearGradient(x, y, x, y + (up ? -h : h)); g.addColorStop(0, `rgba(150,170,255,${a})`); g.addColorStop(1, `rgba(255,235,255,${a})`); ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x, y + (up ? -h : h)); ctx.lineTo(x + w / 2, y); ctx.closePath(); ctx.fill(); }
function lyDrawTraps(f) { const t = globalT;
  if (f.lyTrap) for (const k of Object.keys(f.lyTrap)) { const T = f.lyTrap[k], R = LY_TRAP[k].r, form = Math.min(1, T.t / LY_TRAP_FORM), fade = Math.min(1, (LY_TRAP_LIFE - T.t) / 30) * (T.t >= LY_TRAP_FORM ? 1 : 0.6), cx = T.x;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineWidth = 2;
    if (k === 'g' || k === 'f') { // an upright seal standing on the floor, with crystals at its foot
      const cy = GROUND - 62, ry = 62 * form, rx = R; const g = ctx.createRadialGradient(cx, cy, 3, cx, cy, ry); g.addColorStop(0, `rgba(190,150,255,${0.1 * fade})`); g.addColorStop(1, `rgba(225,190,255,${0.32 * fade})`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = `rgba(230,200,255,${0.9 * fade})`;
      for (const m of [1, 0.66, 0.33]) { ctx.beginPath(); ctx.ellipse(cx, cy, rx * m, ry * m, 0, 0, Math.PI * 2); ctx.stroke(); }
      for (let i = 0; i < 6; i++) { const an = t * 0.03 + i * Math.PI / 3; ctx.fillStyle = `rgba(240,220,255,${0.8 * fade})`; ctx.fillRect(cx + Math.cos(an) * rx * 0.6 - 2, cy + Math.sin(an) * ry * 0.7 - 2, 4, 4); }
      for (const dx of [-30, -14, 14, 30]) lyShard(cx + dx, GROUND, 8, 22 * form, 0.8 * fade, true); }
    else { // a circle high in the air, crystals hanging from it
      const cy = GROUND - LY_TRAP.a.y, rr = R * form, tilt = 0.3; const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, rr); g.addColorStop(0, `rgba(190,150,255,${0.05 * fade})`); g.addColorStop(1, `rgba(225,190,255,${0.28 * fade})`);
      ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, rr, rr * tilt, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = `rgba(230,200,255,${0.85 * fade})`;
      for (const m of [1, 0.66, 0.33]) { ctx.beginPath(); ctx.ellipse(cx, cy, rr * m, rr * m * tilt, 0, 0, Math.PI * 2); ctx.stroke(); }
      for (let i = 0; i < 8; i++) { const an = -t * 0.03 + i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(cx + Math.cos(an) * rr * 0.33, cy + Math.sin(an) * rr * 0.33 * tilt); ctx.lineTo(cx + Math.cos(an) * rr, cy + Math.sin(an) * rr * tilt); ctx.stroke(); }
      for (let i = 0; i < 6; i++) { const an = i * Math.PI / 3 + t * 0.03; lyShard(cx + Math.cos(an) * rr * 0.8, cy + Math.sin(an) * rr * 0.8 * tilt, 9, 22 * form, 0.8 * fade, false); } }
    ctx.restore(); }
  if (f.lyFX) { f.lyFX = f.lyFX.filter(e => ++e.t < 26); for (const e of f.lyFX) { const a = 1 - e.t / 26; ctx.save(); ctx.globalCompositeOperation = 'lighter';
    if (e.k === 'g' || e.k === 'f') for (let i = -3; i <= 3; i++) lyShard(e.x + i * 13, GROUND - e.y, 12, (70 - Math.abs(i) * 9) * Math.min(1, e.t / 4), a, true);
    else for (let i = -2; i <= 2; i++) { const yy = GROUND - e.y - 90 - (1 - Math.min(1, e.t / 5)) * 260; lyShard(e.x + i * 14, yy, 12, -(60 - Math.abs(i) * 8), a, true); }
    ctx.restore(); } } }
{ const base = drawFighter; drawFighter = function (f) { if (f && f.key === 'psychic' && isSpec(f)) lyDrawTraps(f); return base.apply(this, arguments); }; }

// ---------- Orb Burst: a ray from each of her three orbs while the power-up lasts, from the staff tip alone otherwise ----------
const LY_U_MAX = 320 + 16; // (← ← + U ray: no further than K's farthest hit)
function lyCap(f, x, y, tx, ty) { const dx = tx - x; return Math.abs(tx - f.x) > LY_U_MAX ? [f.x + Math.sign(dx || f.facing) * LY_U_MAX, ty] : [tx, ty]; }
function lyOrbRay(f, o, i, n) { const [x, y] = sorbPos(f, i, n), [tx, ty] = lyCap(f, x, y, o.x, GROUND - (jumpedOver(o) ? 0 : o.y) - 80 * o.ch.scale), hu = hurtbox(o, true);
  parts.push({ type: 'ray', x, y, x1: tx, y1: ty, life: 12, max: 12, col: '150,200,255' }); sfx('zap'); const q = f.sorbs[i]; if (q) q.cd = 40;
  const hb = hu && rayBoxes(x, y, tx, ty, LY_BOX).find(b => overlap(b, hu)); if (!hb || jumpedOver(o)) return;
  applyHit(f, o, { dmg: 16, stun: 16, bstun: 8, push: 1, type: 'mid', chip: true, hitstop: 4, proj: true, str: 1, gdrain: 4, juggle: true, jugVy: 5, label: 'Orb Burst' }, Math.sign(o.x - f.x) || f.facing, hb, hu); }
{ const base = specialMove; specialMove = function (id) { const mv = base.apply(this, arguments); if (!mv || id !== 'orbBurst') return mv;
  mv.onFrame = (f, o, mf) => { const n = f.sorbs ? f.sorbs.length : 0; if (n) { if (mf >= 12 && (mf - 12) % 3 === 0 && (mf - 12) / 3 < n) lyOrbRay(f, o, (mf - 12) / 3, n); } else if (mf === 12) burstRay(f, o, 0, 1); }; return mv; }; }
// (the orbs of her power-up join every attack that lands or is guarded with a ray each — draw-fighters.js orbAssist, one volley per attack — and fire all at once in her Orb Burst)

// ---------- in the air: → → + I Crystal Smash, ← ← + K Shard Smash (a crystal smashed down on them with the staff, aimed at them wherever they are) ----------
{ const hit = (l, ht, dm, su = 14) => ({ l, h: 'mid', su, ac: 4, rc: 24, g: null, ht, a: [0, 10, 0, 10], dm });
  const cs = specSeqDef({ nm: 'Crystal Smash', hits: [hit('Crystal Smash', 'hit:kd', 70)] }, { go: 'air', air: 'float', winds: ['lyAirW'], poses: ['lyAirSlam'] }, { owner: 'psychic' });
  const ss = specSeqDef({ nm: 'Shard Smash', hits: [hit('Shard Smash', 'hit:bounce', 70, 30)] }, { go: 'air', air: 'float', winds: ['lyAirW'], poses: ['lyAirDive'] }, { owner: 'psychic' });
  KSEQ.lyraCrystalSmash = cs; KSEQ.lyraShardSmash = ss; SPEC.psychic.ids.add('lyraCrystalSmash'); SPEC.psychic.ids.add('lyraShardSmash'); }
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!f || f.key !== 'psychic' || (id !== 'lyraCrystalSmash' && id !== 'lyraShardSmash')) return mv;
  const crystal = id === 'lyraCrystalSmash', of = mv.onFrame, H = mv.kHits[0]; mv.lyAim = 0; mv.lySmash = crystal ? 'c' : 's'; mv.lySpin = !crystal; mv.hitbox = null; mv.noGuardLag = true;
  mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); const SU = lySu(f2, H); if (mf < SU - 1 && !crystal && mf > 3) f2.lySpin = globalT * 0.5; if (mf >= SU - 1) f2.lySpin = null;
    if (mv.hitbox) { const dx = Math.max(30, (rlX(f2, o2, RL_TECH) - f2.x) * f2.facing); mv.psyFist = [dx, o2.y + 75 - f2.y, crystal ? 1.5 : 1.05, crystal ? 0 : 1]; } else mv.psyFist = null;
    if (mf === SU - 1) { game.shake = Math.max(game.shake, crystal ? 9 : 6); sfx('hitH'); puffCol(rlX(f2, o2, RL_TECH), o2.y + 40, crystal ? '255,200,250' : '170,220,255'); } };
  mv.drawFX = (f2, o2) => lySmashFX(f2, o2, mv, H); return mv; }; }
const c0 = mv => mv.lySmash === 'c';
const lySu = (f, H) => (f && f.move && f.move.kHits && f.move.kHits[0] ? f.move.kHits[0].su : H.su); // (the running move's own hit row: the frame rules re-time it after this file built its copy)
function lySmashFX(f, o, mv, H) { const SU = lySu(f, H), k = f.mf - (SU - 1); const FL = Math.max(6, Math.min(c0(mv) ? 10 : 26, SU - 1)); /* (the fall fits the real start-up: the hit lands as the shards arrive) */ if (k < -FL || k > 8) return; const tx = rlX(f, o, RL_TECH), ty = GROUND - o.y - 8, c = mv.lySmash === 'c', fall = clamp((k + FL) / FL, 0, 1), e = fall * fall, fade = k > 2 ? Math.max(0, 1 - (k - 2) / 6) : 1;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  const shard = (x, y, w, h, a) => { const g = ctx.createLinearGradient(x, y - h, x, y + h * 0.4); g.addColorStop(0, `rgba(255,235,255,${a})`); g.addColorStop(1, `rgba(150,170,255,${a})`); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, y + h * 0.4); ctx.lineTo(x + w, y - h * 0.3); ctx.lineTo(x + w * 0.4, y - h); ctx.lineTo(x - w * 0.4, y - h); ctx.lineTo(x - w, y - h * 0.3); ctx.closePath(); ctx.fill(); };
  if (c) { const y = ty - 300 * (1 - e); shard(tx, y, 34, 120, 0.9 * fade); ctx.strokeStyle = `rgba(255,220,255,${0.8 * fade})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(tx, y - 120); ctx.lineTo(tx, y - 360); ctx.stroke(); }
  else for (let i = 0; i < 5; i++) { const ox = (i - 2) * 22, d = clamp((k + FL - i * 1.8) / FL, 0, 1), y = ty - 520 * (1 - d * d) - Math.abs(i - 2) * 6; shard(tx + ox, y, 10, 44, 0.9 * fade); }
  if (k >= 0) { ctx.strokeStyle = `rgba(255,230,255,${0.9 * fade})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(tx, GROUND - 4, (c ? 40 : 30) + k * 10, (c ? 10 : 8) + k * 2, 0, 0, Math.PI * 2); ctx.stroke(); }
  ctx.restore(); }

// the Staff Ram: its "desperation tackle" name text isn't shown for her
{ const base = popText; popText = function (x, y, text) { if (/DESPERATION TACKLE|捨て身タックル/.test(text) && fighters.some(f => f && f.key === 'psychic' && f.state === 'attack' && f.move && f.move.kTackle && Math.abs(f.x - x) < 8)) return; return base.apply(this, arguments); }; }

// the CPU's Lyra: a trap at mid range (the ground lattice for walkers, the air net for jumpers), Orb Burst while the power-up's orbs orbit her, a jump now and then for the air smashes
function lyraCpu(f, o, dist) { const G = f.lyTrap && f.lyTrap.g, A = f.lyTrap && f.lyTrap.f, r = Math.random(), idle = !['attack', 'hitstun', 'knock'].includes(o.state);
  if (f.kAwake > 0 && f.sorbs && f.sorbs.length && dist < 460 && r < 0.3) return { btn: 'lp', bb: true };
  if (o.state === 'jump' && !A && dist > 120 && dist < 500 && r < 0.3) return { btn: 'hk', bb: true };
  if (!G && idle && dist > 220 && dist < 520 && r < 0.14) return { btn: 'lk', bb: true };
  if (!A && idle && dist > 220 && dist < 520 && r < 0.2) return { btn: 'hk', bb: true };
  if (f.y <= 0 && dist > 140 && dist < 420 && r < 0.07) return { jump: 1 };
  return null; }

// ---------- damage (the shared rules: a hit's damage follows how punishable the move is on guard) ----------
// Normals D(g) = 16 + 4.2 x (-g) in [14, 80]; techniques about 1.15 x that in [45, 85]; shots and setup moves 0.55-0.6 x their old damage; air normals 0.5 x;
// string hits before the last 0.55 x; Crystal Smash / Shard Smash 70; the Staff Ram 60; Prism Barrage 250 in all and Crystal Storm about 400 (the last hit counting twice).
// The numbers above are in the tables; the magic spawned by her old code (columns, rays, crystals) is mapped here by its label.
const LY_ABS = { 'Rune Eruption': 60, 'Crystal Fall': 60, 'Crystal Ascension': 75, 'Constellation Burst': 75, 'Falling Star': 85, 'Psychic Lift': 28, 'Crystal Shard': 22, 'Orb Ray': 17 };
const LY_MUL = { 'Triple Ray': 0.55, 'Levitate': 0.55, 'Rune Burst': 0.55, 'Rune Chain': 0.55, 'Twin Runes': 0.55, 'Trinity Burst': 0.55, 'Crystal Meteor': 0.55, 'Spirit Fist Burst': 0.55, 'Orb Burst': 0.55 };
{ const base = applyHit; applyHit = function (a, d, h) {
  if (a && a.key === 'psychic' && isSpec(a) && h && h.dmg && h.label && !h.superHit && !(a.move && a.move.super)) {
    if (LY_ABS[h.label] != null) arguments[2] = h = { ...h, dmg: LY_ABS[h.label] }; else if (LY_MUL[h.label]) arguments[2] = h = { ...h, dmg: Math.max(1, Math.round(h.dmg * LY_MUL[h.label])) }; }
  return base.apply(this, arguments); }; }
{ const base = chainMove; chainMove = function (id, f) { const mv = base.apply(this, arguments); if (mv && f && f.key === 'psychic' && ['aPalm', 'aElbow', 'aKunai', 'aSpin', 'aMeteor', 'airSmash'].includes(id)) { mv.dmg = Math.round((mv.dmg || 0) * 0.5); if (mv.lastDmg) mv.lastDmg = Math.round(mv.lastDmg * 0.5); } return mv; }; } // (air normals 0.5 x)

delete SUPER_EQ.thousandFists; // (Crystal Storm's own numbers are final: the old evening-out factor would add 30% to the 400 total)

for (const id of ['orbBurst', 'tripleRay']) { const fr = CHARS.psychic.frames[id]; if (fr && fr.blk != null && !fr.lyAdj) { fr.blk += 1; fr.lyAdj = true; } } // (the rays land a frame after the table's contact: +1 puts the measured guard advantage on the table's number)

// Lyra and Jesse: a string's next hit comes only once the hit before it has recovered (state.js, chainRec). So that a string still comes together on a hit, the hit-stun of a normal that has a
// next hit is kept long enough for it: the rest of the recovery, the next hit's start-up and a couple of frames more.
CHARS.psychic.chainRec = new Set(['y2', 'y3', 'y4', 'yl2']); CHARS.gunman.chainRec = new Set(['g2', 'g3', 'g4', 'gl2']); // (the string ids of the next jab: U, U, U / J, J)
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments), mv = a && a.state === 'attack' && a.move;
  if (r === 'hit' && mv && a.key !== 'kappa' && a.ch.chainRec && mv.chain && mv.normal && !mv.air && d.state === 'hitstun') { const jab = Object.values(mv.chain).some(id => a.ch.chainRec.has(id)), left = jab ? Math.max(0, mv.startup + mv.active + mv.recovery - a.mf) : 0, next = jab ? 21 : 32; d.stun = Math.max(d.stun, left + next); } // (a string's next hit — a jab after the recovery, a finisher at once — lands on them)
  return r; }; }

// Lyra's normals and strings are for the ground: they hit someone standing, crouching or lying there, and never someone in the air (a jump-in, or one who has been launched);
// her juggle attacks (mv.jug) are the other way round: they hit only someone in the air, never one on the ground. And she has no jump attacks of her own — only her two air techniques.
{ const base = update; update = function (f, o, inp) { if (f && f.key === 'psychic' && isSpec(f) && f.state === 'jump' && inp && inp.btn && !inp.ff && !inp.bb && !inp.sup && !inp.grab) arguments[2] = inp = { ...inp, btn: null }; return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) { const mv = a && a.key === 'psychic' && isSpec(a) && a.state === 'attack' && a.move;
  if (mv && mv.normal && !mv.air && d && !(h && h.grab) && !(typeof lyHome === 'function' && lyHome(a, d))) { const airborne = d.y > 25 || (d.state === 'knock' && d.y > 0); if (mv.jug ? !airborne : (airborne && (d.state === 'knock' || !mv.lyFix && !(FX_FIT && mv.label === 'Ground Burst')))) return null; } // (her ground normals U, J, I, K now also catch someone in the air who is not juggled — a jump attack, a dive: they are her anti-airs)
  return base.apply(this, arguments); }; }
