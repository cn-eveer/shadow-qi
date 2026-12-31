'use strict';
/* ================= Jesse: the same treatment as Kuro, Tetsu, Mei and Lyra =================
   One designed set of frame data (JN normals, JS string hits, JT techniques below), a pose of his own for every blow, his own footwork for each
   (a back-step as he draws, a slide in, a hop, a flip), and the inputs of the others: P + K the Dead-Eye power-up (1 bar), ↓ + P + K the Pistol-Whip
   Charge (35% of the guard meter), ← ← + P + K Bullet Hail (Lv2), → → + P + K High Noon (Lv3), U + I the grab.
   He is a spec fighter (isSpec) with a stub table: the game's rules for the three (3 bars, combo scaling, chip, juggle limits, no ducking his techniques,
   body push) apply to him; his moves are built here, on top of his old gunplay (shoot / aimShot). Loaded after spec-grab.js.
   Bullets are real projectiles with a real startup (the frame the bullet leaves) and recovery: the guard and hit advantage of every shot is counted from
   when he can act again (SPEC_SHOT), so a shot is safe or punishable like any blow. The old ammo limit (15 bullets, 4 s reload) is gone: it fought the
   frame data (a "click" on an empty chamber is a move with no number) and the 3-bar meter is the resource now. Dead-Eye replaces the old charged shot. */

// ---------- his poses: each blow its own (P: torso, front arm up/low, back arm up/low, front leg, back leg) ----------
const JE_LG = [34, 4, -34, -12];
Object.assign(POSES, {
  jeHipW: P(3, 22, 18, 8, 14, ...JE_LG), jeHip: P(10, 74, 90, 6, 16, 38, 4, -36, -12), // U: the hand drops to the holster, the gun fires from the hip
  jeLowW: P(20, 46, 40, 16, 24, 50, -8, -34, -26), jeLow: P(30, 52, 26, 24, 30, 62, -14, -44, -38), // J: leaning forward, the gun pointing at the shin
  jeTwinW: P(4, 130, 138, 126, 136, ...JE_LG), jeTwin: P(12, 92, 94, 86, 90, 48, 4, -46, -14), // I: both guns up and crossed, then both level
  jeCockW: P(-4, 60, 70, 14, 20, 30, 4, -30, -12), jeHeavy: P(-8, 104, 112, 60, 72, 44, 6, -42, -16), // K: the hammer thumbed back, one great shot
  jeSnapW: P(28, 36, 34, 26, 30, ...CL), jeSnap: P(30, 76, 80, 26, 30, ...CL), // ↓ + U: a crouching snap shot
  jeCrLowW: P(34, 50, 40, 34, 34, ...CL), jeCrLow: P(38, 64, 44, 36, 34, ...CL), // ↓ + J: a crouching shot at the shin
  jeSkyW: P(30, 34, 18, 28, 22, ...CL), jeSky: P(34, 30, 6, 40, 16, ...CL), // ↓ + I: the muzzle at the floor in front
  jeGrndW: P(36, 56, 36, 40, 30, ...CL), jeGrnd: P(42, 46, 14, 44, 18, ...CL), // ↓ + K: flat on the heels, the gun on the floor
  jeSecond: P(8, 92, 94, 20, 30, ...JE_LG), // U, U: the other gun
  jeCross: P(8, 86, 94, 104, 102, 36, 4, -36, -12), // U, U, U: arms crossed
  jeSpinS: P(12, 100, 100, 60, 66, 40, 4, -40, -14), // U, U, U, U: a spin on the heel, the shot low
  jeBlast: P(16, 106, 110, 98, 102, 54, 4, -44, -22), // the point-blank blast: lunging in, both hands on the grip
  jeRico: P(26, 30, 10, 38, 24, 52, -8, -34, -28), // the ricochet launcher: the gun at the floor
  jeFanW: P(6, 70, 74, 124, 40, ...JE_LG), jeFan: P(8, 96, 98, 150, 60, 38, 4, -38, -14), jeFanR: P(8, 120, 126, 100, 52, 38, 4, -38, -14), // the hammer fanned with the other hand
  jeLow2: P(32, 62, 34, 48, 34, 56, -12, -40, -36), // J, J
  jeDrawW: P(2, 14, 10, 8, 10, ...JE_LG), jeDraw: P(14, 94, 96, 12, 18, 40, 4, -40, -12), // → → + I: a hand at the holster, then the draw
  jeRollUp: P(8, 90, 90, 84, 86, ...JE_LG), // → → + J: springing up out of the slide
  jeJumpS: P(16, 62, 28, 44, 20, 104, 10, 54, -34), // → → + K: leaping, the guns down
  jeLobW: P(12, 18, 10, 60, 38, 32, 4, -30, -12), jeLob: P(-10, 22, 14, 150, 166, 34, 4, -30, -12), // ← ← + U: the stick lobbed overhand
  jeDanceW: P(18, 64, 56, 66, 60, 44, -6, -38, -26), jeDance: P(22, 60, 48, 74, 64, 44, -6, -38, -26), jeDanceR: P(16, 70, 62, 60, 54, 44, -6, -38, -26), // ← ← + I: both guns at the boots
  jeFlip: P(-18, 84, 60, 70, 50, 112, 22, 70, -42), // ← ← + J: the flip
  jeShow: P(5, 14, 20, 18, 24, ...JE_LG), // ← ← + K: hands over the holsters, hat tipped
  jeDbl: P(2, 116, 126, 114, 122, 40, 4, -40, -14), // ← → + I: both guns raised
  jeBankW: P(24, 44, 30, 36, 22, 50, -6, -32, -26), jeBank: P(28, 34, 12, 40, 18, 54, -10, -34, -28), // ← → + U: the muzzle at the floor, a bank shot
  jeRamSet: P(34, 30, 100, 10, 90, 62, -58, -18, -96), jeRam: P(52, 120, 40, 40, 90, 70, -6, -62, -30), // the tackle: sunk low, then shoulder first with the gun butt swung round
  jePowerSet: P(16, 40, 40, 30, 30, ...CL), jePower: P(-2, 104, 104, 170, 172, ...JE_LG), // the power-up: one gun at the target, the other raised to the sky
  jeGrabReach: P(42, 96, 104, 84, 98, 62, 10, -34, -22), jeGrabHold: P(28, 120, 150, 110, 145, 40, 6, -20, -10), jeGrabThrow: P(-14, 165, 175, 155, 170, 14, 4, -12, 0), // the grab: both guns holstered, both hands out
  jeBarA: P(8, 98, 100, 92, 94, 40, 4, -40, -14), jeBarB: P(10, 92, 98, 104, 106, 42, 4, -42, -14), jeBarC: P(12, 110, 116, 90, 92, 46, 4, -44, -16), // Bullet Hail: guns fanned side to side
  jeNoonW: P(6, 100, 104, 100, 104, 36, 4, -36, -14), jeNoonA: P(10, 66, 52, 62, 48, 46, -4, -36, -20), jeNoonB: P(14, 60, 44, 66, 54, 48, -4, -38, -22), jeNoonF: P(20, 120, 126, 118, 124, 56, 4, -44, -22), // High Noon: guns at the boots, then the great last shot
  jeAirHip: P(10, 58, 44, 40, 30, 100, 15, 60, -35), jeAirShot: P(10, 52, 36, 44, 30, 104, 14, 58, -36), jeAirTwin: P(12, 50, 36, 56, 42, 100, 12, 62, -34), jeAirDouble: P(8, 46, 30, 58, 38, 106, 16, 56, -38), // jump shots: the guns pointing down at them
  jeAirRain: P(30, 20, 0, 24, 6, 100, 10, 60, -30), jeAirRico: P(-14, 70, 50, 64, 44, 112, 22, 70, -42), jeAirW: P(6, 70, 80, 66, 76, 90, 12, 56, -30), // the air techniques
});

// ---------- his numbers, made final (like the four) ----------
Object.assign(CHARS.gunman, { ammo: 0, dmgMul: 1, pDmg: 1, kDmg: 1, jugDmg: 1, jugHitMul: 1, reachMul: 1, slowTech: 0, normalPre: 0, stringDelay: 0, pushMul: 1, frameMod: null, recPlus: 0, recRefund: false, techSpeed: {}, techDelay: {}, meterMax: 300, noJugSp: false, spBF: { lp: 'gnBank', hp: 'gnDouble' }, antiAir: 0, reachAdd: 0 });
Object.assign(CHARS.gunman, { chipFn: (a, h) => { const mv = a.state === 'attack' && a.move; return specChip(a, mv && (mv.normal || mv.inString) && h.proj ? { ...h, proj: false } : h); },
  dmgFn: (a, d, h, dm) => { const mv = a.state === 'attack' && a.move; return specDmg(a, d, mv && (mv.normal || mv.inString) && h.proj && !h.superHit ? { ...h, proj: false } : h, dm); } }); // (his normals' bullets scale in a combo like any normal, not like a technique)
SPEC.gunman = { key: 'gunman', cfg: {}, KN: {}, KA: {}, HT: {}, sup: { 2: 'jeBarrage', 3: 'jeNoon' }, airTech: { ffhp: 'jeRain', bbhk: 'jeRicoDive' }, ids: new Set(), trie: {}, tackle: 'jeTackle' };
CHARS.gunman.sup = 'jeTackle'; // (as the others: the one-bar slot holds the tackle)
CHARS.gunman.sp = { fP: 'gnFan', fPH: 'gnQuick', fK: 'gnRoll', fKH: 'gnJumpShot', bP: 'gnDyna', bPH: 'gnDance', bK: 'gnBackflip', bKH: 'gnShowdown' };
SPEC_CFG.gunman = { idle: 'gHolster', crouch: 'gLow', aura: '255,205,110', power: ['DEAD-EYE', 'デッドアイ'] };
SPEC_POWER.gunman = { t: 600 }; SPEC_POWER_POSE.gunman = 'jePower';
const JE_FAST = 3, JE_SPEED = 1.35; // (Dead-Eye: every draw is 3 frames quicker, every bullet flies 35% faster)
delete SUPER_EQ.gnHighNoon; // (his supers' numbers are final)

// ---------- the frame data: 発生 su (the frame the bullet leaves), 持続 ac, 硬直 rc, 硬直差 on guard g / on hit ht, damage dm, height h ----------
// shot fields: t frame after the first, y height of the bullet, rg range, dm damage, low / kd / launch / big, vx vy speed, bn ricochets, x start ahead of him
const STG = Math.round((WALL_R - WALL_L) * 0.6);
const JN = { // normals
  U: { l: 'Hip Shot', h: 'high', su: 11, ac: 3, rc: 10, g: -3, ht: 4, pose: 'jeHip', wind: 'jeHipW', foot: ['back', 8], cx: 'tech', shots: [{ y: 118, rg: 330, dm: 29 }] },
  J: { l: 'Shin Shot', h: 'low', su: 12, ac: 3, rc: 12, g: -6, ht: 2, pose: 'jeLow', wind: 'jeLowW', foot: ['slide', 16], cx: 'tech', fx: 'dust', shots: [{ y: 40, rg: 300, low: 1, dm: 41 }] },
  I: { l: 'Twin Shot', h: 'mid', su: 16, ac: 4, rc: 16, g: -10, ht: 1, pose: 'jeTwin', wind: 'jeTwinW', foot: ['slide', 20], cx: 'tech', fx: 'twin', shots: [{ y: 82, rg: 340, dm: 30 }, { t: 2, y: 72, rg: 340, dm: 30 }] },
  K: { l: 'Heavy Shot', h: 'high', su: 20, ac: 3, rc: 21, g: -16, ht: null, pose: 'jeHeavy', wind: 'jeCockW', foot: ['back', 10], cx: 'tech', fx: 'heavy', shots: [{ y: 118, rg: 320, dm: 80, big: 1, kd: 1 }] },
  dU: { l: 'Snap Shot', h: 'low', su: 9, ac: 3, rc: 9, g: -2, ht: 4, pose: 'jeSnap', wind: 'jeSnapW', cx: 'tech', shots: [{ y: 50, rg: 240, low: 1, dm: 24 }] },
  dJ: { l: 'Crouch Shot', h: 'low', su: 12, ac: 3, rc: 12, g: -5, ht: 3, pose: 'jeCrLow', wind: 'jeCrLowW', foot: ['slide', 10], cx: 'tech', fx: 'dust', shots: [{ y: 40, rg: 290, low: 1, dm: 37 }] },
  dI: { l: 'Sky Shot', h: 'low', su: 17, ac: 3, rc: 20, g: -14, ht: null, pose: 'jeSky', wind: 'jeSkyW', cx: 'tech', fx: 'floor', shots: [{ x: 34, y: 84, vx: 16, vy: -7, bn: 1, rg: 204, launch: 1, lv: 12, jv: 11, dm: 75 }] },
  dK: { l: 'Ground Shot', h: 'low', su: 15, ac: 3, rc: 20, g: -12, ht: null, pose: 'jeGrnd', wind: 'jeGrndW', foot: ['slide', 20], cx: 'tech', fx: 'dust', shots: [{ y: 46, rg: 310, low: 1, kd: 1, big: 1, dm: 66 }] },
};
const JS = { // string hits (the first hit is the normal itself)
  g2: { l: 'Second Shot', h: 'high', su: 11, ac: 3, rc: 10, g: -4, ht: 3, pose: 'jeSecond', wind: 'jeHipW', shots: [{ y: 120, rg: 330, dm: 13 }] },
  g3: { l: 'Cross Draw', h: 'mid', su: 12, ac: 3, rc: 10, g: -4, ht: 3, pose: 'jeCross', wind: 'jeSecond', fx: 'twin', shots: [{ y: 96, rg: 320, dm: 7 }, { t: 1, y: 76, rg: 320, dm: 7 }] },
  g4: { l: 'Spin Shot', h: 'low', su: 13, ac: 3, rc: 12, g: -6, ht: 2, pose: 'jeSpinS', wind: 'jeCross', fx: 'ring', shots: [{ y: 40, rg: 300, low: 1, dm: 15 }] },
  gF: { l: 'Point-Blank Blast', h: 'mid', su: 18, ac: 3, rc: 22, g: -18, ht: null, pose: 'jeBlast', wind: 'jeSpinS', fx: 'blast', shots: [{ y: 84, vx: 26, rg: 230, dm: 80, big: 1, kd: 1 }] },
  gL: { l: 'Ricochet Launcher', h: 'low', su: 18, ac: 3, rc: 22, g: -14, ht: null, pose: 'jeRico', wind: 'jeSkyW', fx: 'floor', shots: [{ y: 46, vx: 18, vy: -7, bn: 1, rg: 300, launch: 1, lv: 13, jv: 12, dm: 60 }] },
  gE: { l: 'Hammer Fan Finale', h: 'mid', su: 20, ac: 6, rc: 22, g: -16, ht: null, pose: 'jeFan', wind: 'jeFanW', shots: [{ y: 96, rg: 320, vx: 26, dm: 16 }, { t: 2, y: 94, rg: 320, vx: 26, dm: 20 }, { t: 4, y: 92, rg: 320, vx: 26, dm: 44, big: 1, kd: 1 }] },
  gl2: { l: 'Low Shot 2', h: 'low', su: 12, ac: 3, rc: 11, g: -6, ht: 2, pose: 'jeLow2', wind: 'jeLowW', shots: [{ y: 36, rg: 290, low: 1, dm: 14 }] },
  glE: { l: 'Gutter Shot', h: 'low', su: 17, ac: 3, rc: 22, g: -16, ht: null, pose: 'jeGrnd', wind: 'jeLow2', fx: 'dust', shots: [{ y: 30, rg: 310, low: 1, kd: 1, big: 1, dm: 80 }] },
};
// the gunslinger's pace: every normal and string hit has a visible draw — 3 frames more start-up than before (and 3 more recovery on the light ones). The guard and hit
// advantages stay as designed (they are set on the move, not by its recovery).
for (const e of [...Object.values(JN), ...Object.values(JS)]) { const light = e.rc <= 15; e.su += light ? 9 : 5; /* (the light hits 9 more, the heavy ones and the finishers 5: a longer wait would break the juggles) */ if (light && e.rc <= 12) e.rc += 3; for (const s of e.shots || []) if (s.rg && !s.launch) s.rg = Math.round(s.rg * 0.6); /* (a shorter reach: the bullets fly 60% as far) */ }
// techniques: id → label, height, frames, damage (one hit each; the shot or the blast is the hit)
const JT = {
  gnFan: { cx: 'super', l: 'Fan the Hammer', h: 'mid', su: 17, rc: 21, g: -10, ht: 3, dm: 67 },
  gnQuick: { cx: 'super', l: 'Quick Draw', h: 'high', su: 11, rc: 15, g: -5, ht: 5, dm: 42 },
  gnRoll: { cx: 'super', l: 'Roll Shot', h: 'mid', su: 19, rc: 18, g: -12, ht: 2, dm: 70 },
  gnJumpShot: { l: 'Jump Shot', h: 'high', su: 17, rc: 12, g: -12, ht: 2, dm: 76 },
  gnDyna: { l: 'Dynamite', h: 'low', su: 15, rc: 21, g: null, ht: null, dm: 65 }, // (the stick lands long after he has recovered: it has no frame disadvantage on guard — it is a trap, not a pressure move)
  gnDance: { l: "Make 'em Dance", h: 'low', su: 18, rc: 22, g: -14, ht: null, dm: 30 },
  gnBackflip: { l: 'Backflip Shot', h: 'high', su: 16, rc: 10, g: -6, ht: 2, dm: 40 },
  gnShowdown: { l: 'Showdown', h: null, su: 5, rc: 22, g: null, ht: null, dm: 0 },
  gnDouble: { cx: 'super', l: 'Double Heavy Shot', h: 'high', su: 23, rc: 30, g: -20, ht: null, dm: 85 },
  gnBank: { cx: 'super', l: 'Bank Shot', h: 'mid', su: 13, rc: 17, g: -8, ht: 2, dm: 57 },
};
const JE_DRAW = { l: 'Draw!', h: 'mid', dm: 60 };
CHARS.gunman.frames = {};
for (const [k, e] of Object.entries(JN)) CHARS.gunman.frames[k] = { su: e.su, act: e.ac, rec: e.rc + 1, blk: e.g };
for (const [k, e] of Object.entries(JS)) CHARS.gunman.frames['$' + k] = { su: e.su, act: e.ac, rec: e.rc + 1, blk: e.g };
for (const [k, e] of Object.entries(JT)) CHARS.gunman.frames[k] = { su: e.su, rec: e.rc + 1, blk: e.g != null ? e.g : 17 };
for (const t of [JN, JS, JT]) for (const e of Object.values(t)) if (e.l && e.h) SPEC.gunman.HT[e.l] = e.h;
SPEC.gunman.HT[JE_DRAW.l] = 'mid';
for (const t of [JN, JS, JT]) for (const e of Object.values(t)) if (e.l && e.h && e.g != null && (e.shots || e.dm)) SPEC_SHOT[e.l] = { ...(typeof e.ht === 'number' ? { hit: e.ht } : {}), blk: e.g }; // (a shot: the page's numbers on a hit and on a guard, counted from when he can act)
delete SPEC_SHOT.Dynamite; delete SPEC_SHOT["Make 'em Dance"]; // (the explosion and the dance land after his recovery: their own stun)

// ---------- firing ----------
const jeEase = k => k * k * (3 - 2 * k);
// ← ← + J and → → + K leap high (Backflip Shot 290, Jump Shot 230 — a jump is about 240) and fire down on them from the top of the arc; either can be followed by an air attack (see the cancel at the end)
const JE_FLIP_A = 290, JE_JUMP_A = 230; // (1.7.14, owner: the Backflip jumps higher — 190 → 290, above the Jump Shot and a normal jump)
function jeAimDown(f, o, y0, extra) { const gap = (o.state === 'knock' && o.juggle) ? Math.abs(o.x - f.x) : 200 - (extra.lost || 0), /* (no homing: a free opponent does not change where the shot comes down — only someone in a juggle is aimed at) */ vx0 = clamp(gap / 6, 10, 22), need = Math.max(3, Math.ceil(f.y / 36), Math.round((gap - 36) / vx0)), vx = clamp((gap - 36) / need, 6, 22); jeFire(f, { x: 36, y: y0, yAdd: 1, vx, vy: -f.y / need, life: need + 14, ...extra }); } // (aimed: it comes down on them from where he is in the air, at any range)
function jeFire(f, s) { // one of the move's bullets
  const mv = f.move, o2 = { y: s.y, vx: s.vx || 22, vy: s.vy, range: s.rg, life: s.life, dmg: s.dm, stun: s.st, bstun: s.bs, push: s.ps, gdrain: s.gd, low: !!s.low, kd: !!s.kd, launch: !!s.launch, launchVy: s.lv, jugVy: s.jv, big: !!s.big, lvl: s.lvl, bounce: s.bn, stunT: s.stT, stunKind: s.stK };
  if (s.x != null) o2.x = f.x + f.facing * s.x; if (s.yAdd) o2.y += f.y;
  { const tg = other(f); if (mv && (mv.normal || mv.inString) && f.y <= 0 && !mv.air && tg && tg.y > 12 && tg.state === 'knock' && tg.juggle && !s.low && s.vy == null) { let gap = Math.abs(tg.x - f.x), fr = 6; for (let k = 0; k < 3; k++) { fr = Math.max(6, Math.round((gap - 36) / (s.vx || 22))); gap = Math.abs(tg.x + (tg.vx || 0) * fr - f.x); } const ty = tg.y + tg.vy * fr - 0.5 * G * 0.62 * fr * fr; o2.vx = clamp((gap - 36) / fr, 7, s.vx || 22); o2.vy = clamp((ty + 70 - o2.y) / fr, -3, 11); o2.life = Math.max(o2.life || 0, fr + 10); } } // (against someone in the air — a jump attack, a dive: the shot is aimed at where they will be, slower when they are close, so her normals work as anti-airs)
  shoot(f, o2); const p = projs[projs.length - 1]; if (p && p.owner === f) { { const ci = clashInfo(mv); if (ci && p.h) { p.cl = ci; p.h.clW = ci.w; p.h.clSu = ci.su; } } /* (a normal's shot can be negated by a normal: clash.js) */ if (s.r) p.r = s.r; if (s.hh) Object.assign(p.h, s.hh); }
  if (mv && mv.jFx) jeFx(f, mv.jFx);
}
function jeFx(f, kind) { // each blow its own effect on top of the muzzle flash
  const x = f.x + f.facing * 60, y = GROUND - f.y - 100, F = f.facing;
  if (kind === 'dust') dustAt(f.x + F * 24, false);
  else if (kind === 'twin') { parts.push({ type: 'star', x: x - F * 16, y: y + 16, r: 12, vr: 1, life: 6, max: 6, col: '255,230,160', rot: 0.6 }); parts.push({ type: 'star', x: x - F * 6, y: y - 12, r: 12, vr: 1, life: 6, max: 6, col: '255,230,160', rot: 0.1 }); }
  else if (kind === 'heavy') { game.shake = Math.max(game.shake, 3); parts.push({ type: 'ring', x: x, y: y, r: 8, vr: 5, life: 10, max: 10, col: '255,220,150' }); for (let i = 0; i < 4; i++) parts.push({ type: 'smoke', x: x + F * rnd(0, 30), y: y + rnd(-10, 10), vx: F * 0.6, vy: -0.5, r: rnd(5, 9), vr: 0.3, life: 22, max: 22, col: '215,205,190' }); }
  else if (kind === 'ring') parts.push({ type: 'ring', x: f.x, y: GROUND - f.y - 60, r: 14, vr: 7, life: 10, max: 10, col: '255,230,170' });
  else if (kind === 'blast') { game.shake = Math.max(game.shake, 5); parts.push({ type: 'ering', x: x, y: y - 14, r: 10, vr: 9, life: 12, max: 12, col: '255,210,140' }); }
  else if (kind === 'floor') { dustAt(f.x + F * 70, false); for (let i = 0; i < 6; i++) parts.push({ type: 'spark', x: f.x + F * 70, y: GROUND - 4, vx: F * rnd(1, 4), vy: -rnd(2, 5), life: 12, max: 12, col: '255,225,140' }); }
}
function jeFoot(f, o, mv, mf) { // the footwork of the lead-up, from the start of the move to the shot
  const F = mv.jFoot; f.vx *= 0.5; if (!F || (f.y > 0 && !mv.manualY)) return;
  const T = Math.max(2, mv.startup); if (mf > T) return;
  const k = Math.min(1, mf / T), k0 = Math.min(1, (mf - 1) / T), dk = jeEase(k) - jeEase(k0), dir = f.facing, gap = (o.x - f.x) * dir;
  if (F[0] === 'back') f.x = clamp(f.x - dir * F[1] * dk, WALL_L, WALL_R);
  else if (F[0] === 'slide') { if (gap > 52) f.x = clamp(f.x + dir * Math.min(F[1] * dk, gap - 52), WALL_L, WALL_R); if (mf % 3 === 0) parts.push({ type: 'smoke', x: f.x - dir * 14, y: GROUND - 4, vx: -dir * 0.8, vy: -0.3, r: 4, vr: 0.3, life: 12, max: 12, col: '200,180,150' }); }
  else if (F[0] === 'hop') { f.y = F[1] * Math.sin(Math.PI * k); if (gap > 52) f.x = clamp(f.x + dir * Math.min(F[2] * dk, gap - 52), WALL_L, WALL_R); if (mf >= T) f.y = 0; }
}
function jeFrame(f, o, mf) { const mv = f.move; if (!mv || !mv.shots) return; jeFoot(f, o, mv, mf); for (const s of mv.shots) if (mf === mv.startup + (s.t || 0)) jeFire(f, s); }
function jeDress(mv, e) { // the table's numbers on a normal or a string hit
  mv.label = e.l; mv.height = e.h; mv.low = e.h === 'low'; mv.high = e.h === 'high'; mv.midHit = e.h === 'mid';
  mv.pose = e.pose; mv.wind = e.wind; mv.prePose = e.wind; delete mv.poseFn; mv.hitbox = null; delete mv.spin; delete mv.step; delete mv.stepIn;
  mv.startup = e.su - 1; mv.active = e.ac; mv.recovery = e.rc + 1; mv.blockAdv = mv.advBlock = e.g; mv.advByStun = true; mv.noGuardLag = true; mv.guardStalled = true;
  if (typeof e.ht === 'number') mv.specHit = mv.advHit = mv.hitAdv = e.ht; else { mv.specHit = null; delete mv.hitAdv; }
  mv.kd = e.shots.some(s => s.kd); mv.launch = e.shots.some(s => s.launch); mv.kSpec = false; mv.kCx = e.cx || null; mv.antiDone = mv.fmDone = mv.framesDone = true;
  mv.selfMove = true; mv.jFoot = e.foot || null; mv.jFx = e.fx || null; mv.shots = e.shots; mv.onFrame = jeFrame; mv.dmg = e.shots.reduce((s, q) => s + q.dm, 0);
  return mv;
}
{ const base = normalMove; normalMove = function (ch, kind, str, stance) { const mv = base.apply(this, arguments); if (!mv || ch !== CHARS.gunman) return mv; if (stance === 'j') return jeAir(mv, kind + str, ch); // (only his own jump attacks fire bullets)
  const e = JN[(stance === 'c' ? 'd' : '') + NORMAL_KEY[kind + str]]; return e ? jeDress(mv, e) : mv; }; }
{ const base = chainMove; chainMove = function (id, f) { const mv = base.apply(this, arguments); if (!mv || f.key !== 'gunman' || !isSpec(f)) return mv;
  const e = JS[id]; if (e) { jeDress(mv, e); delete mv.chainDepthDone; } if (JE_AIRSTR[id]) jeAirStr(mv, id); return mv; }; }

// jump attacks: a shot each, aimed down; air normals do half (the shared rule), the air string likewise
const JA = {
  p0: { l: 'Air Hip Shot', pose: 'jeAirHip', wind: 'jeAirW', dm: 15 }, k0: { l: 'Air Shot', pose: 'jeAirShot', wind: 'jeAirW', dm: 18 },
  p1: { l: 'Air Twin Shot', pose: 'jeAirTwin', wind: 'jeAirW', dm: 12, two: 1 }, k1: { l: 'Air Double Shot', pose: 'jeAirDouble', wind: 'jeAirW', dm: 11, two: 1 },
};
function jeAir(mv, key, ch) { const e = JA[key]; if (!e || !mv.air) return mv;
  mv.label = e.l; mv.pose = e.pose; mv.wind = e.wind; mv.prePose = e.wind; mv.antiDone = true; mv.hitbox = null; delete mv.poseFn; mv.kCx = 'air';
  const seq = key === 'k1', gapMf = 7; // (air K: two shots one after the other, the second following the first a moment later; air I: both at once)
  mv.onFrame = (f, o, mf) => { if (mf !== mv.startup && !(seq && mf === mv.startup + gapMf)) return; // aimed: the bullet comes down on them (on the ground or in the air) from where he is, reaching further than her ground shots (230 px) and flying more out in front than down
    const y0 = key === 'p0' ? 80 : 70, ahead = Math.sign(o.x - f.x) === f.facing, reach = 230, real = ahead ? Math.max(0, Math.abs(o.x - f.x) - 40) : 260, gap = Math.min(real, reach), vx = clamp((gap + 40) / 5 / 1.4, 8, 16), n = Math.max(2, Math.round(gap / (vx * 1.4))), ty = ahead && real <= reach ? o.y + 80 : 0,
      q = { x: 40, vx, life: n + 10, rg: 270, dm: e.dm, yAdd: 1, y: y0, vy: -clamp((f.y + y0 - ty) / n / 1.4, 1.5, vx * clamp(2.6 - real / 110, 0.8, 2.6)) }; /* (steep only when they are right under her; further out a shallower angle: the bullet flies out in front of her, only slowly falling) */ jeFire(f, q); if (e.two && !seq) jeFire(f, { ...q, y: q.y - 12, vy: q.vy - 3, vx: Math.max(8, q.vx - 3) }); };
  return mv; }
const JE_AIRSTR = { aPalm: 1, aElbow: 1, aKunai: 1, aSpin: 1, aMeteor: 1, airSmash: 1 };
function jeAirStr(mv, id) { if (id === 'aPalm' || id === 'aElbow') mv.kCx = 'air'; mv.dmg = Math.round((mv.dmg || 0) * 0.5); if (mv.lastDmg) mv.lastDmg = Math.round(mv.lastDmg * 0.5); } // (air normals 0.5 x)

// ---------- the techniques (built on his old ones: the same motion, new numbers) ----------
function jeSet(mv, id) { const e = JT[id]; mv.label = e.l; mv.height = e.h; mv.low = e.h === 'low'; mv.kSpec = false; mv.antiDone = mv.fmDone = mv.framesDone = true; mv.noGuardLag = true; mv.guardStalled = true; mv.advByStun = true;
  if (e.g != null) mv.blockAdv = mv.advBlock = e.g; if (typeof e.ht === 'number') mv.specHit = mv.advHit = mv.hitAdv = e.ht; mv.startup = e.su - 1; mv.recovery = e.rc + 1; mv.kCx = e.cx || null; mv.shot = null; return mv; }
{ const base = specialMove; specialMove = function (id) {
  if (id === 'gnBank') { const m = base.call(this, 'gnRicochet'); if (m) m.id = 'gnBank'; var mv = m; } else var mv = base.apply(this, arguments);
  if (!mv || !JT[id]) return mv; const e = JT[id], S = e.su - 1; jeSet(mv, id);
  switch (id) {
    case 'gnFan': Object.assign(mv, { active: 3, wind: 'jeFanW', pose: 'jeFan', prePose: 'jeFanW', jFoot: ['back', 14],
      poseFn: (f, mf) => mf > S && mf <= S + 8 ? POSES[(mf - S) % 4 < 2 ? 'jeFanR' : 'jeFan'] : null,
      onFrame(f, o, mf) { jeFoot(f, o, mv, mf); if (mf === S) { jeFire(f, { y: 80, rg: 340, dm: e.dm, r: 22 }); for (let i = -1; i <= 1; i++) parts.push({ type: 'ray', x: f.x + f.facing * 64, y: GROUND - 82, x1: f.x + f.facing * 330, y1: GROUND - 82 + i * 30, life: 7, max: 7, col: '255,225,150' }); }
        if (mf === S + 2 || mf === S + 4) { sfx('shot'); parts.push({ type: 'star', x: f.x + f.facing * 64, y: GROUND - f.y - 80, r: 14, vr: 1, life: 6, max: 6, col: '255,240,190', rot: mf }); } } }); break;
    case 'gnQuick': Object.assign(mv, { active: 2, held: false, wind: 'jeDrawW', pose: 'jeDraw', prePose: 'jeDrawW', jFoot: ['slide', 16], fired: true, chargeMarks: null, lvl: undefined,
      onFrame(f, o, mf) { jeFoot(f, o, mv, mf); if (mf === S) { sfx('draw'); jeFire(f, { y: 122, vx: 30, rg: 340, big: 1, dm: e.dm, st: 24 }); } } }); delete mv.drawFX; delete mv.lvl; break;
    case 'gnRoll': Object.assign(mv, { startup: S, active: 2, wind: 'gLow', pose: 'jeRollUp',
      poseFn: (f, mf) => mf <= 2 ? lerpPose(f.prevPose || POSES.gLow, POSES.slideKick, mf / 2) : mf <= 14 ? POSES.slideKick : mf <= 17 ? lerpPose(POSES.slideKick, POSES.jeRollUp, (mf - 14) / 3) : null,
      onFrame(f, o, mf) { if (mf <= 14) { f.vx = f.facing * 8; if (mf % 3 === 0) dustAt(f.x, false); } else f.vx *= 0.5; if (mf === S) { jeFire(f, { y: 74, rg: 330, dm: e.dm }); } } }); break;
    case 'gnJumpShot': Object.assign(mv, { startup: S, active: 34 - S, wind: 'jump', pose: 'jeJumpS',
      onFrame(f, o, mf) { f.vx = f.facing * 4.5; f.y = mf <= 34 ? JE_JUMP_A * Math.sin(Math.PI * mf / 34) : 0; if (mf === S) { sfx('draw'); jeAimDown(f, o, 70, { dm: e.dm, hh: { height: 'high' } }); /* (aimed: it comes down on them from where he is in the air, at any range) */ } if (mf === 34) { f.y = 0; dustAt(f.x, false); } } }); break;
    case 'gnDyna': Object.assign(mv, { wind: 'jeLobW', pose: 'jeLob', prePose: 'jeLobW', active: 2,
      onFrame(f, o, mf) { if (mf === S) { sfx('throw'); const dx = clamp(Math.abs(o.x - f.x), 100, 220); /* (the stick lands at most 220 px out: with its blast it reaches about 400 px (owner)) */
        spawnPJ(f, 'dyna', { x: f.x + f.facing * 30, y: 140, vx: f.facing * dx / 44, vy: 9, g: 0.45, life: 140, r: 14, explode: { r: 74, h: { dmg: e.dm, stun: 22, bstun: 14, push: 2, gdrain: 16, launch: true, launchVy: 12, label: 'Dynamite' } } }); } } }); break;
    case 'gnDance': Object.assign(mv, { startup: S, active: 2, wind: 'jeDanceW', pose: 'jeDance', prePose: 'jeDanceW',
      poseFn: (f, mf) => mf <= S + 4 && (mf % 4) < 2 && mf > 4 ? POSES.jeDanceR : null,
      onFrame(f, o, mf) { f.vx = 0; if (mf === 3) popText(f.x, GROUND - 190, L('DANCE!', '踊れ！'), '255,220,150');
        if (mf < S && mf >= 5 && (mf - 5) % 3 === 0) { sfx('shot'); parts.push({ type: 'star', x: f.x + f.facing * 60, y: GROUND - f.y - 46, r: 10, vr: 1, life: 5, max: 5, col: '255,235,170', rot: mf }); parts.push({ type: 'spark', x: o.x + rnd(-20, 20), y: GROUND - 4, vx: rnd(-2, 2), vy: -rnd(2, 4), life: 12, max: 12, col: '255,225,150' }); dustAt(o.x, false); }
        if (mf === S) jeFire(f, { y: 40, vx: 24, rg: 340, low: 1, dm: e.dm, st: 24, ps: 0.2, stT: 64, stK: 'dance' }); } }); break;
    case 'gnBackflip': Object.assign(mv, { startup: S, active: 26 - S, wind: 'jump', pose: 'jeFlip',
      onStart(f) { f.bfx = f.x; },
      onFrame(f, o, mf) { f.vx = 0; f.x = clamp(f.bfx - f.facing * 130 * Math.min(1, mf / 26), WALL_L, WALL_R); f.y = mf <= 26 ? JE_FLIP_A * Math.sin(Math.PI * mf / 26) : 0; f.flipT = mf < 18 ? 18 - mf : 0; f.flipMax = 18;
        if (mf === S) jeAimDown(f, o, 80, { dm: e.dm, hh: { height: 'high' }, lost: Math.max(0, Math.round(130 * S / 26 - Math.abs(f.x - f.bfx))) /* (her back at the wall: the shot comes down that much nearer, on the same spot of the floor) */ }); } }); break;
    case 'gnDouble': Object.assign(mv, { startup: S, active: 3, wind: 'jeDbl', pose: 'jeDbl', prePose: 'jeDbl', hitbox: null,
      onFrame(f, o, mf) { f.vx = 0; if (mf === S) jeFire(f, { y: 120, rg: 340, dm: e.dm, lvl: 2, kd: 1, vx: 26 }); if (mf === S + 4) { sfx('shot'); parts.push({ type: 'star', x: f.x + f.facing * 60, y: GROUND - 112, r: 22, vr: 1.2, life: 8, max: 8, col: '255,230,170', rot: 1 }); } } }); break;
    case 'gnBank': Object.assign(mv, { startup: S, active: 3, wind: 'jeBankW', pose: 'jeBank', prePose: 'jeBankW', jFoot: ['slide', 12],
      onFrame(f, o, mf) { jeFoot(f, o, mv, mf); if (mf === S) jeFire(f, { y: 90, vx: 16, vy: -7, life: 36, bn: 1, dm: e.dm }); } }); break;
    case 'gnShowdown': Object.assign(mv, { startup: 4, active: 22, recovery: 22, wind: 'jeShow', pose: 'jeShow', prePose: 'jeShow', parryInto: 'gnDraw', parryIntoDry: null }); mv.blockAdv = mv.advBlock = undefined; break;
  }
  return mv; }; }
{ const base = specialMove; specialMove = function (id) { const mv = base.apply(this, arguments); if (!mv) return mv;
  if (id === 'gnDraw') Object.assign(mv, { label: JE_DRAW.l, dmg: JE_DRAW.dm, kSpec: false, startup: 3, active: 3, wind: 'jeDraw', pose: 'jeDraw', prePose: 'jeDraw', height: 'mid' });
  return mv; }; }
{ const base = hasArmor; hasArmor = function (f) { if (f && f.key === 'gunman' && isSpec(f)) { const mv = f.state === 'attack' && f.move; return !!mv && !!mv.kSpec && !!mv.kArm && f.mf >= mv.kArm[0] && f.mf <= mv.kArm[1]; } return base.apply(this, arguments); }; } // (no armor on his techniques any more: only the tackle has it)

// ---------- a bullet that hits counts as a hit of his move: cancels and cancels-on-guard need it ----------
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments);
  if (a && a.key === 'gunman' && isSpec(a) && h && h.proj && (r === 'hit' || r === 'block') && a.state === 'attack' && a.move && !a.move.super && !a.move.kSeq) { a.hitConnected = true; a.lastResult = r; a.hitCount = Math.max(a.hitCount, 1); a.lastHitMf = a.mf; }
  return r; }; }

// Dead-Eye: every bullet flies 35% faster
// 1.7.14 (owner): none of his shots outreaches his normals. The longest plain normal (Twin Shot) flies 204 px from the muzzle (about a quarter of the stage from him); every technique shot, Sky Shot (↓ + I)
// and the lobbed dynamite stop there too. The supers (Bullet Hail, High Noon) keep the whole screen.
const JE_RANGE = Math.round(340 * 0.6); // (204: what his longest normal, Twin Shot, really flies — see the 0.6 above)
{ const base = shoot; shoot = function (f, o) { if (f && f.key === 'gunman' && isSpec(f) && f.kAwake > 0 && o) { o = { ...o, vx: (o.vx || 22) * JE_SPEED }; }
  if (f && f.key === 'gunman' && isSpec(f) && o && !(f.move && f.move.super)) { // (a range, or a life: both are cut so the bullet flies no further than a normal's, from the muzzle: a roll or slide before the shot does not shorten it)
    const rem = JE_RANGE, vx = Math.abs(o.vx || 22); // (the bullet's whole flight from the muzzle, in whole steps, rounded to the nearest like a normal's: Twin Shot is 7 steps)
    if (o.range) { if (o.range > rem) { const st = Math.hypot(vx, o.vy || 0) * 1.4; o = { ...o, range: Math.max(st, Math.round(rem / st) * st) }; } } else if (o.life) o = { ...o, life: Math.min(o.life, Math.max(1, Math.round(rem / (vx * 1.4)) - 1) * 1.4) }; } // (shoot() turns a life into ceil(life / 1.4) + 1 steps)
  return base.call(this, f, o); }; }
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments); // (Dead-Eye: a quicker draw — every blow's startup is 3 frames shorter)
  if (f && f.key === 'gunman' && isSpec(f) && f.kAwake > 0 && f.move === mv && mv && mv.startup > 6 && mv.startup < 900 && !mv.kSeq && !mv.kPower && !mv.super && !mv.parry && !mv.jeFast) { mv.jeFast = true; mv.startup -= JE_FAST; if (mv.active > 0 && mv.startup + mv.active < mv.startup) mv.active = 0; }
  return r; }; }

// ---------- P + K and its relatives ----------
{ const base = kuroSuperId; kuroSuperId = function (f, inp) { if (f.key !== 'gunman') return base.apply(this, arguments);
  if (f.y > 0) return null; // (no air supers)
  if (inp.ff) return f.meter >= 300 ? 'jeNoon' : null;
  if (inp.bb) return f.meter >= 200 ? 'jeBarrage' : null;
  if (inp.down) return f.guard >= TACKLE_GUARD ? 'jeTackle' : null;
  return f.meter >= 100 && !(f.kAwake > 0) ? 'specPower' : null; }; }
// the power-up (P + K, 1 bar): Dead-Eye. A long, unguarded gathering — a hit cancels it — then 10 s in which every draw is 3 frames quicker, every bullet flies 35% faster,
// and every blow does 25% more (the shared rule)
{ const base = specPowerMove; specPowerMove = function () { const mv = base.apply(this, arguments), pf = mv.poseFn, of = mv.onFrame;
  mv.poseFn = (f, mf) => { if (f.key !== 'gunman') return pf(f, mf); const R = POSES.gHolster, C = POSES.jePowerSet, P2 = POSES.jePower; // (he settles, then one gun goes up to the sky and the other points at them)
    return mf <= 18 ? lerpPose(f.prevPose || R, C, ease(Math.min(1, mf / 10))) : mf <= 48 ? lerpPose(C, P2, ease(Math.min(1, (mf - 18) / 12))) : lerpPose(P2, R, ease(Math.min(1, (mf - 48) / 18))); };
  mv.onFrame = (f, o, mf) => { of(f, o, mf); if (f.key !== 'gunman') return;
    if (mf > 4 && mf < 48 && mf % 4 === 0) { const x = o.x, y = GROUND - o.y - 80; parts.push({ type: 'ering', x, y, r: 70 - mf, vr: -1.2, life: 10, max: 10, col: '255,205,110' }); } // (a crosshair closing on them)
    if (mf === 48) { sfx('reload'); for (let i = 0; i < 4; i++) parts.push({ type: 'ray', x: f.x + f.facing * 40, y: GROUND - 150, x1: f.x + f.facing * 40 + (i - 1.5) * 18, y1: GROUND - 520, life: 14, max: 14, col: '255,225,150' }); } };
  return mv; }; }
{ const base = drawFighter; drawFighter = function (f) { const r = base.apply(this, arguments); // (Dead-Eye: a golden sight on them while he fires)
  if (f && f.key === 'gunman' && isSpec(f) && f.kAwake > 0 && f.state === 'attack' && f.move && !f.move.kPower) { const o = other(f), t = globalT * 0.2, x = o.x, y = GROUND - o.y - 90 * o.ch.scale, R = 34 + Math.sin(t) * 3;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(255,205,110,.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, R, 0, Math.PI * 2); ctx.stroke();
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { ctx.beginPath(); ctx.moveTo(x + dx * R * 0.5, y + dy * R * 0.5); ctx.lineTo(x + dx * R * 1.35, y + dy * R * 1.35); ctx.stroke(); } ctx.restore(); }
  return r; }; }

// ---------- the tackle, the grab, the supers and the air techniques: built like Lyra's (spec-engine's sequences) with his own poses ----------
{ const hit = (l, h, su, ac, rc, g, ht, a, dm, o) => ({ l, h, su, ac, rc, g, ht, a, dm, ...(o || {}) });
  const tk = specSeqDef({ nm: 'Pistol-Whip Charge', hits: [hit('Pistol Whip', 'mid', 15, 5, 34, -22, 'hit:launch', [25, 120, 55, 115], 60, { tr: 330 })] },
    { go: 'dash', goPose: 'jeRamSet', winds: ['jeRamSet'], poses: ['jeRam'], tackle: true }, { owner: 'gunman', tackle: true });
  tk.armor = [1, tk.hits[0].su - 1 + tk.hits[0].act]; KSEQ.jeTackle = tk; SPEC.gunman.ids.add('jeTackle'); SPEC.gunman.HT['Pistol Whip'] = 'mid';
  const gr = specSeqDef({ nm: 'Grab', hits: [hit('Grab', 'high', 22, 4, 32, null, 'hit:kd', [0, 74, 45, 106], GRAB_DMG, { tr: 230 })] }, { go: 'dash', goPose: 'jeGrabReach', winds: ['jeGrabReach'], poses: ['jeGrabThrow'] }, { owner: 'gunman', grab: true, eff: 'kd' });
  KSEQ.grab_gunman = gr; SPEC.gunman.ids.add('grab_gunman'); SPEC.gunman.grab = 'grab_gunman'; SPEC.gunman.HT.Grab = 'high';
  // Bullet Hail (Lv2): five shots fanned from the hip, then a heavy one; every shot lands on them from where he stands
  const BOX = [20, 520, 10, 180], hs = [hit('Hail Shot', 'mid', 20, 3, 0, null, null, BOX, 16)];
  for (let i = 1; i < 11; i++) hs.push(hit('Hail Shot', 'mid', 5, 3, 0, null, null, BOX, 16));
  hs.push(hit('Hail Finale', 'mid', 8, 4, 30, null, 'hit:kd', BOX, 70));
  const bh = specSeqDef({ nm: 'Lv2 Super: Bullet Hail', hits: hs }, { go: 'none', winds: ['jeTwinW'], poses: ['jeBarA', 'jeBarB', 'jeBarC'] }, { owner: 'gunman', sup: 2, name: 'BULLET HAIL', gap: -1 });
  bh.hits.forEach((h, i) => { h.pose = i === hs.length - 1 ? 'jeBlast' : ['jeBarA', 'jeBarB', 'jeBarC'][i % 3]; h.wind = i === hs.length - 1 ? 'jeTwinW' : 'jeBarB'; });
  KSEQ.jeBarrage = bh; SPEC.gunman.ids.add('jeBarrage'); SPEC.gunman.HT['Hail Shot'] = 'mid'; SPEC.gunman.HT['Hail Finale'] = 'mid';
  // High Noon (Lv3): everything stops; ten shots at their boots from both guns, then one great last shot — 395 in all
  const ns = [hit('Noon Shot', 'mid', 26, 3, 0, null, null, BOX, 20)];
  for (let i = 1; i < 16; i++) ns.push(hit('Noon Shot', 'mid', 5, 3, 0, null, null, BOX, 20));
  ns.push(hit('High Noon', 'mid', 12, 4, 30, null, 'hit:kd', BOX, 75));
  const hn = specSeqDef({ nm: 'Lv3 Super: High Noon', hits: ns }, { go: 'none', winds: ['jeNoonW'], poses: ['jeNoonA', 'jeNoonB'] }, { owner: 'gunman', sup: 3, name: 'HIGH NOON', gap: -1 });
  hn.hits.forEach((h, i) => { h.pose = i === ns.length - 1 ? 'jeNoonF' : ['jeNoonA', 'jeNoonB'][i % 2]; h.wind = i === ns.length - 1 ? 'jeNoonW' : 'jeNoonB'; });
  KSEQ.jeNoon = hn; SPEC.gunman.ids.add('jeNoon'); SPEC.gunman.HT['Noon Shot'] = 'mid'; SPEC.gunman.HT['High Noon'] = 'mid';
  // in the air: → → + I Rain of Lead (the guns straight down on them: knocks down), ← ← + K Ricochet Dive (a flip, the shot bouncing off the floor: bounces them)
  const ah = (l, ht, dm) => ({ l, h: 'mid', su: 14, ac: 4, rc: 24, g: null, ht, a: [0, 10, 0, 10], dm });
  KSEQ.jeRain = specSeqDef({ nm: 'Rain of Lead', hits: [ah('Rain of Lead', 'hit:kd', 70)] }, { go: 'air', air: 'float', winds: ['jeAirW'], poses: ['jeAirRain'] }, { owner: 'gunman' });
  KSEQ.jeRicoDive = specSeqDef({ nm: 'Ricochet Dive', hits: [ah('Ricochet Dive', 'hit:bounce', 70)] }, { go: 'air', air: 'float', winds: ['jeAirW'], poses: ['jeAirRico'] }, { owner: 'gunman' });
  for (const id of ['jeRain', 'jeRicoDive']) SPEC.gunman.ids.add(id); SPEC.gunman.HT['Rain of Lead'] = 'mid'; SPEC.gunman.HT['Ricochet Dive'] = 'mid'; }
// the supers' shots: the hit box is the bullet — a narrow box at the bullet's height where the bullet arrives, aimed at them (Bullet Hail at the body, High Noon at their boots),
// not a wall from the floor to the head. Jumping over a High Noon shot, or ducking a Hail one, makes it miss. (A juggled opponent is still reached, as in every super.)
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!f || f.key !== 'gunman' || (id !== 'jeBarrage' && id !== 'jeNoon')) return mv;
  const of = mv.onFrame, noon = id === 'jeNoon', NEAR = 20, FAR = 520, H = mv.kHits;
  mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); if (!mv.hitbox) return;
    let k = mv.jeK || 0; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 1 && mf <= H[i].su - 2 + H[i].act) k = i; mv.jeK = k;
    const low = false, high = false; // (High Noon is a mid attack: every shot at the body, guarded standing or crouching)
    if (noon) { mv.height = 'mid'; mv.low = false; mv.high = false; }
    const gap = clamp((o2.x - f2.x) * f2.facing, NEAR, FAR); // (aimed at them: the bullet arrives where they stand, at its own height)
    let box = [gap - 34, gap + 34, noon ? 40 : 62, noon ? 150 : 112];
    if (o2.y - f2.y > 20 && (o2.state === 'knock' || o2.juggle)) { const dy = o2.y - f2.y; box = [box[0], box[1], box[2] + dy, box[3] + dy]; }
    mv.hitbox = box; };
  return mv; }; }
const JE_TRACER = '255,225,150';
function jeTracers(f, o, mv) { // a tracer from his gun to them, at every hit of a super
  const H = mv.kHits; let k = -1; for (let i = 0; i < H.length; i++) if (f.mf >= H[i].su - 1 && f.mf <= H[i].su + 1) k = i; if (k < 0) return;
  const last = k === H.length - 1, a = f.mf <= H[k].su ? 1 : 0.5, x0 = f.x + f.facing * 64, y0 = GROUND - f.y - (k % 2 ? 108 : 120), x1 = o.x, y1 = GROUND - o.y - (H[k].h === 'low' ? 6 : 80);
  fxLighter(() => { ctx.strokeStyle = `rgba(${JE_TRACER},${a})`; ctx.lineWidth = last ? 7 : 3; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    ctx.fillStyle = `rgba(255,245,200,${a})`; ctx.beginPath(); ctx.arc(x0, y0, last ? 22 : 12, 0, Math.PI * 2); ctx.fill(); if (H[k].h === 'low') { ctx.beginPath(); ctx.ellipse(x1, GROUND - 4, last ? 50 : 26, last ? 12 : 6, 0, 0, Math.PI * 2); ctx.stroke(); } });
}
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!f || f.key !== 'gunman') return mv;
  if (id === 'jeTackle') { mv.label = 'Pistol-Whip Charge'; mv.onFrame0 = mv.onFrame; }
  if (id === 'jeBarrage' || id === 'jeNoon') { const noon = id === 'jeNoon', of = mv.onFrame, H = mv.kHits; mv.label = noon ? 'High Noon' : 'Bullet Hail';
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); let k = -1; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 1 && mf <= H[i].su - 2 + H[i].act) k = i;
      if (k >= 0 && mf === H[k].su - 1) { const last = k === H.length - 1; sfx(last ? 'hitH' : 'shot'); game.shake = Math.max(game.shake, last ? 10 : 2); const q = fxOn(f2, o2); for (let i = 0; i < (last ? 12 : 4); i++) parts.push({ type: 'spark', x: q.x + rnd(-20, 20), y: GROUND - q.y - 80, vx: rnd(-4, 4), vy: -rnd(2, last ? 9 : 5), life: 14, max: 14, col: '255,220,140' }); if (noon) dustAt(q.x, last); }
      if (mf < 14 && mf % 3 === 0) parts.push({ type: 'aura', x: f2.x + rnd(-24, 24), y: GROUND - f2.y - rnd(20, 130), vx: 0, vy: -1.2, life: 16, max: 16, r: 4, col: '255,210,120' }); };
    mv.drawFX = (f2, o2) => jeTracers(f2, o2, mv); }
  if (id === 'jeRain' || id === 'jeRicoDive') { const rain = id === 'jeRain', of = mv.onFrame, H0 = mv.kHits[0]; mv.hitbox = null; mv.noGuardLag = true;
    mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf); mv.hitbox = null; if (!rain && mf < H0.su - 1) f2.flipT = Math.max(0, H0.su - 1 - mf), f2.flipMax = H0.su - 1;
      if (mf === H0.su - 1) { sfx('shot'); game.shake = Math.max(game.shake, 6); const s = f2.ch.scale, sx = f2.x + f2.facing * 6 * s, sy = f2.y + 100 * s, tx = o2.x, ty = o2.y + 50, d = Math.hypot(tx - sx, ty - sy) || 1;
        shoot(f2, { x: sx, y: sy, vx: (tx - sx) / d * 40 * f2.facing, vy: (ty - sy) / d * 40, life: 12, dmg: 70, big: true, kd: true, jugVy: 4 }); const p = projs[projs.length - 1]; if (p && p.owner === f2 && !rain) { p.h.kd = false; p.h.bounce = true; p.h.launch = true; } } }; }
  return mv; }; }

// ---------- his juggles keep his own moves (the aimed juggle shots from the ground, the air string in the air), like Lyra's ----------
{ const base = update; update = function (f, o, inp) {
  if (f && f.key === 'gunman' && isSpec(f) && f.state === 'jump' && inp && inp.btn && !f.airAttacked && !(inp.sup || inp.ff || inp.bb) && inAir(o) && Math.abs(o.x - f.x) < 260 && o.state === 'knock' && o.juggle) {
    f.airAttacked = true; const am = chainMove(inp.btn === 'lp' ? 'aPalm' : inp.btn === 'hp' ? 'aKunai' : inp.down ? 'aMeteor' : 'airSmash', f); startMove(f, am, am.str); arguments[2] = { ...inp, btn: null }; }
  return base.apply(this, arguments); }; }
{ const base = tryAttack; tryAttack = function (f, o, inp, noLight) {
  if (f.key === 'gunman' && isSpec(f) && inp.btn && f.y <= 0 && !inp.down && inp.btn !== 'lk' && o.state === 'knock' && o.juggle && !resolveSpecial(f, o, inp)) {
    if (noLight && STR[inp.btn[0]] === 0) return false;
    const jm = chainMove(inp.btn === 'lp' ? 'jPalm' : inp.btn === 'hp' ? 'jRise' : 'jSpin', f); startMove(f, jm, jm.str); return true; }
  return base.apply(this, arguments); }; }
// (his juggle shots hold them in the air a moment, as they always have: the three's "no hang" rule would drop them before the string is done)
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments);
  if (a && a.key === 'gunman' && isSpec(a) && r === 'hit' && d.state === 'knock' && d.juggle && h && !h.launch && !h.relaunch && !h.bounce && !h.kd && !h.fixedLift && !(a.move && a.move.super))
    d.floatT = (d.rises || '').length >= 2 ? Math.max(d.floatT || 0, Math.max(6, 14 - 2 * (d.jugMoves || 0))) : Math.max(d.floatT || 0, Math.max(0, JUG_FLOAT - 3 * (d.jugMoves || 0)));
  return r; }; }

// ---------- the CPU's Jesse: zoning at range (the fan, the bank shot, the heavy shot, the quick draw), Dead-Eye from far away, the launcher on a jump, a back-step up close ----------
function jesseCpu(f, o, dist, r) { const idle = !['attack', 'hitstun', 'knock', 'blockstun'].includes(o.state);
  if (f.meter >= 300 && dist < 520 && r < 0.2) return { btn: 'hp', sup: true, ff: true };
  if (f.meter >= 200 && f.meter < 300 && dist < 520 && r < 0.14) return { btn: 'hp', sup: true, bb: true };
  if (f.meter >= 100 && f.meter < 200 && !(f.kAwake > 0) && dist > 240 && idle && r < 0.1) return { btn: 'hp', sup: true }; // (Dead-Eye from far away, with nothing coming)
  if (o.y > 40 && o.state !== 'knock' && dist < 260 && r < 0.4) return { btn: 'hp', down: true }; // (the sky shot at a jumper)
  if (o.state === 'attack' && o.move && dist < 200 && o.mf <= o.move.startup && r < 0.2) return { btn: 'hk', bb: true }; // (Showdown against a blow coming in)
  if (dist < 130) return r < 0.2 ? { dash: -1 } : r < 0.32 ? { btn: 'hp', down: true } : r < 0.44 ? { btn: 'lp', bb: true } : r < 0.56 ? { btn: 'lp', chain: ['lp', 'lp', 'hk'] } : r < 0.66 ? { btn: 'lk', chain: ['lk', 'hk'] } : r < 0.76 ? { btn: 'hp' } : null;
  if (dist < 300) return r < 0.14 ? { btn: 'lp', ff: true } : r < 0.26 ? { btn: 'hp', ff: true } : r < 0.36 ? { btn: 'lp', bf: true } : r < 0.46 ? { btn: 'hp', bf: true } : r < 0.56 ? { btn: 'hk' } : r < 0.64 ? { btn: 'lk' } : r < 0.72 ? { btn: 'lp' } : r < 0.8 ? { btn: 'lk', ff: true } : r < 0.88 ? { walk: -1 } : null;
  return r < 0.18 ? { btn: 'lp', ff: true } : r < 0.3 ? { btn: 'lp', bf: true } : r < 0.4 ? { btn: 'hk' } : r < 0.5 ? { btn: 'hp', bb: true } : r < 0.58 ? { btn: 'lk', bb: true } : r < 0.66 ? { btn: 'hk', ff: true } : r < 0.76 ? { walk: 1 } : null; }


// ---------- sample combos ----------
{ const sc = (key, when, inp) => S(key, when, inp), J1 = [sc('U', 'air', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' }), sc('K', 'chain', { btn: 'hk' })];
  const D = [
    { name: '1. Sky Shot: one juggle', cpu: { min: 0, max: 140 }, tail: 'sky shot, juggle shot, twin juggle shot, finishing blast', ax: 400, bx: 480,
      steps: [sc('↓ + I', 'start', { btn: 'hp', down: true }), ...J1] },
    { name: '2. Dynamite: one juggle', cpu: { min: 140, max: 400 }, tail: 'blast, juggle shot, twin juggle shot, finishing blast', ax: 300, bx: 470,
      steps: [sc('← ← + U', 'start', { btn: 'lp', bb: true }), ...J1] },
    { name: '3. Showdown: draws first', cpu: { parry: true }, tail: 'draw, juggle shot, twin juggle shot, finishing blast', ax: 400, bx: 500, dummy: { at: 8, inp: { btn: 'hp' } },
      steps: [sc('← ← + K', 'start', { btn: 'hk', bb: true }), ...J1] },
    { name: '4. Jump Shot into the string', cpu: { min: 160, max: 320 }, tail: 'jump shot, point-blank launcher, juggle', ax: 300, bx: 520,
      steps: [sc('→ → + K', 'start', { btn: 'hk', ff: true }), sc('U', 'start', { btn: 'lp' }), sc('I', 'chain', { btn: 'hp' }), ...J1] },
    { name: '5. Quick Draw into the string', cpu: { min: 140, max: 330 }, tail: 'quick draw, string launcher', ax: 300, bx: 560,
      steps: [sc('→ → + I', 'start', { btn: 'hp', ff: true }), sc('U', 'start', { btn: 'lp' }), sc('I', 'chain', { btn: 'hp' })] },
    { name: "6. Make 'em Dance, then Sky Shot", cpu: { min: 140, max: 330 }, tail: "dance, sky shot, juggle shot, twin juggle shot, finishing blast", ax: 330, bx: 500,
      steps: [sc('← ← + I', 'start', { btn: 'hp', bb: true }), sc('↓ + I', 'stun', { btn: 'hp', down: true }), ...J1] },
    { name: '7. Fan the Hammer', cpu: { min: 160, max: 330 }, tail: 'fan the hammer', ax: 300, bx: 560, steps: [sc('→ → + U', 'start', { btn: 'lp', ff: true })] },
    { name: '8. Bank Shot', cpu: { min: 160, max: 400 }, tail: 'bank shot', ax: 300, bx: 520, steps: [sc('← → + U', 'start', { btn: 'lp', bf: true })] },
    { name: '9. Double Heavy Shot', cpu: { min: 140, max: 330 }, tail: 'double heavy shot', ax: 300, bx: 520, steps: [sc('← → + I', 'start', { btn: 'hp', bf: true })] },
    { name: '10. Roll Shot', cpu: { min: 140, max: 330 }, tail: 'roll shot', ax: 300, bx: 560, steps: [sc('→ → + J', 'start', { btn: 'lk', ff: true })] },
    { name: '11. Backflip Shot', cpu: { min: 0, max: 140 }, tail: 'backflip shot', ax: 400, bx: 480, steps: [sc('← ← + J', 'start', { btn: 'lk', bb: true })] },
    { name: '12. Poke into Fan the Hammer', cpu: { min: 140, max: 330 }, tail: 'hip shot, fan the hammer', ax: 300, bx: 520, steps: [sc('U', 'start', { btn: 'lp' }), sc('→ → + U', 'cancel', { btn: 'lp', ff: true })] },
    { name: '13. Twin Shot into Bank Shot', cpu: { min: 140, max: 330 }, tail: 'twin shot, bank shot', ax: 300, bx: 520, steps: [sc('I', 'start', { btn: 'hp' }), sc('← → + U', 'cancel', { btn: 'lp', bf: true })] },
    { name: '14. Quick Draw into Bullet Hail', cpu: { min: 140, max: 330, meter: true }, tail: 'quick draw, bullet hail', ax: 300, bx: 520, aMeter: 200, steps: [sc('→ → + I', 'start', { btn: 'hp', ff: true }), sc('← ← + P + K', 'cancel', { btn: 'hp', sup: true, bb: true })] },
    { name: '15. Bullet Hail (2 bars)', cpu: { min: 0, max: 500, meter: true }, tail: 'bullet hail', ax: 300, bx: 560, aMeter: 200, steps: [sc('← ← + P + K', 'start', { btn: 'hp', sup: true, bb: true })] },
    { name: '16. High Noon (3 bars)', cpu: { min: 0, max: 500, meter: true }, tail: 'high noon', ax: 300, bx: 560, aMeter: 300, steps: [sc('→ → + P + K', 'start', { btn: 'hp', sup: true, ff: true })] },
    { name: '17. Pistol-Whip Charge launches', cpu: { min: 100, max: 330 }, tail: 'pistol-whip charge, juggle shot, twin juggle shot, finishing blast', ax: 300, bx: 480,
      steps: [sc('↓ + P + K', 'start', { btn: 'hp', sup: true, down: true }), ...J1] },
    { name: '18. Dead-Eye: quicker draw, faster bullets', tail: 'sky shot, juggle shot, twin juggle shot, finishing blast', ax: 400, bx: 480, awake: true,
      steps: [sc('↓ + I', 'start', { btn: 'hp', down: true }), ...J1] },
    { name: '19. Grab (can’t be guarded)', cpu: { min: 0, max: 130 }, tail: 'grab', ax: 400, bx: 470, steps: [sc('U + I', 'start', { btn: 'lp', grab: true })] },
    { name: '20. Lift, lift', cpu: { min: 0, max: 100 }, tail: 'sky shot, juggle shot, coin shot, six-shooter finale', ax: 400, bx: 480,
      steps: [sc('↓ + I', 'start', { btn: 'hp', down: true }), sc('U', 'air', { btn: 'lp' }), sc('I', 'chain', { btn: 'hp' }), sc('K', 'chain', { btn: 'hk' })] },
    { name: '21. Rain of Lead from the air', cpu: { min: 0, max: 100 }, tail: 'sky shot, air shot, rain of lead', ax: 400, bx: 480,
      steps: [sc('↓ + I', 'start', { btn: 'hp', down: true }), sc('W', 'jump', { up: true }), sc('U', 'airHit', { btn: 'lp' }), sc('→ → + I', 'cancel', { btn: 'hp', ff: true })] },
    { name: '22. Ricochet Dive bounces them', cpu: { min: 0, max: 100 }, tail: 'sky shot, air shot, ricochet dive, juggle', ax: 400, bx: 480,
      steps: [sc('↓ + I', 'start', { btn: 'hp', down: true }), sc('W', 'jump', { up: true }), sc('U', 'airHit', { btn: 'lp' }), sc('← ← + K', 'cancel', { btn: 'hk', bb: true }), ...J1] },
    { name: 'Jesse string: five hits', tail: 'second shot, cross draw, spin shot, point-blank blast', ax: 340, bx: 500,
      steps: [sc('U', 'start', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' }), sc('K', 'chain', { btn: 'hk' })] },
    { name: 'Jesse string: launcher', cpu: { min: 0, max: 100 }, tail: 'second shot, ricochet launcher, juggle', ax: 340, bx: 500,
      steps: [sc('U', 'start', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' }), sc('I', 'chain', { btn: 'hp' }), ...J1] },
    { name: 'Jesse string: U, U, K', tail: 'second shot, hammer fan finale', ax: 390, bx: 480, steps: [sc('U', 'start', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' }), sc('K', 'chain', { btn: 'hk' })] },
    { name: 'Jesse string: J, J, K', tail: 'low shot 2, gutter shot', ax: 390, bx: 480, steps: [sc('J', 'start', { btn: 'lk' }), sc('J', 'chain', { btn: 'lk' }), sc('K', 'chain', { btn: 'hk' })] },
    { name: 'Jesse mid-air: juggle', tail: 'juggle shot, twin juggle shot, coin shot, six-shooter finale', ax: 400, bx: 480,
      steps: [sc('↓ + I', 'start', { btn: 'hp', down: true }), sc('U', 'air', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' }), sc('I', 'chain', { btn: 'hp' }), sc('K', 'chain', { btn: 'hk' })] },
    { name: 'Jesse mid-air: jumping', tail: 'air shot, air twin shot, air fan, diving volley', ax: 400, bx: 480,
      steps: [sc('↓ + I', 'start', { btn: 'hp', down: true }), sc('W', 'jump', { up: true }), sc('U', 'airHit', { btn: 'lp' }), sc('U', 'chain', { btn: 'lp' }), sc('I', 'chain', { btn: 'hp' }), sc('K', 'chain', { btn: 'hk' })] },
  ];
  GUNMAN_DEMOS.length = 0; GUNMAN_DEMOS.push(...D); DEMOS.gunman = GUNMAN_DEMOS; COMBO_SET.gunman = D.filter(d => d.vs !== 'self'); PUNISH_SET.gunman = D.filter(d => d.vs === 'self'); }

// ---------- Japanese: names of the new moves, the sample combos, the banners ----------
Object.assign(LABEL_JA, { 'Shin Shot': 'すね撃ち', 'Snap Shot': 'スナップショット', 'Gutter Shot': '溝撃ち', 'Bank Shot': 'バンクショット', 'Pistol-Whip Charge': 'ピストルホイップ突進', 'Pistol Whip': 'ピストルホイップ',
  'Rain of Lead': '鉛の雨', 'Ricochet Dive': '跳弾ダイブ', 'Bullet Hail': '弾丸の嵐', 'Hail Shot': '嵐の一発', 'Hail Finale': '嵐の締め', 'Noon Shot': '正午の一発', 'High Noon': '真昼の決闘', "Make 'em Dance": '踊れ！', 'Dead-Eye': 'デッドアイ' });
JA_SUPER['BULLET HAIL'] = '弾丸の嵐'; JA_SUPER['HIGH NOON'] = '真昼の決闘'; // (the banners)
{ const T = {
    '1. Sky Shot: one juggle': ['↓+Iで打ち上げ、追撃。', '1. スカイショット：1回打ち上げ', 'スカイショット、追い撃ち、二丁追い撃ち、締めの一発', '↓+Iで床の弾を跳ね上げて浮かせ、狙い撃ちで追撃（U、U、K）。'],
    '2. Dynamite: one juggle': ['← ← + U: the stick explodes and lifts them; juggle shots.', '2. ダイナマイト：1回打ち上げ', '爆発、追い撃ち、二丁追い撃ち、締めの一発', '←←+Uで投げた棒が爆発して浮かせ、狙い撃ちで追撃。'],
    '3. Showdown: draws first': ['← ← + K: their attack from the front meets his draw (Draw!); juggle shots.', '3. 決闘：先に抜く', '抜き撃ち、追い撃ち、二丁追い撃ち、締めの一発', '←←+K：正面からの攻撃に先に抜いて打ち上げ、追撃。'],
    '4. Jump Shot into the string': ['→ → + K leaps and fires down; then U, I launches and the juggle finishes.', '4. ジャンプショットから連続技', 'ジャンプショット、跳弾ランチャー、追撃', '→→+Kの跳び撃ちからU、Iで打ち上げ、追撃で締める。'],
    '5. Quick Draw into the string': ['→ → + I, then U, I launches.', '5. 早撃ちから連続技', '早撃ち、連続技の打ち上げ', '→→+Iの早撃ちからU、Iで打ち上げ。'],
    "6. Make 'em Dance, then Sky Shot": ["← ← + I leaves them dancing (stunned); ↓ + I lifts them; juggle.", '6. 踊れ！からスカイショット', '踊れ！、スカイショット、追撃', '←←+Iで踊らせ（気絶）、↓+Iで打ち上げて追撃。'],
    '7. Fan the Hammer': ['→ → + U: three fanned tracers, one wide hit.', '7. ファニング', 'ファニング', '→→+U：扇状の三本の光跡、当たりは広い一つ。'],
    '8. Bank Shot': ['← → + U: the bullet bounces off the floor into them.', '8. バンクショット', 'バンクショット', '←→+U：床で跳ねた弾が当たる。'],
    '9. Double Heavy Shot': ['← → + I: one huge shot; slow, and a knockdown.', '9. ダブルヘビーショット', 'ダブルヘビーショット', '←→+I：巨大な一発、遅いがダウン。'],
    '10. Roll Shot': ['→ → + J: slides in low, springs up firing.', '10. ロールショット', 'ロールショット', '→→+J：低く滑り込み、跳ね起きて撃つ。'],
    '11. Backflip Shot': ['← ← + J: flips away and shoots.', '11. バク転ショット', 'バク転ショット', '←←+J：後ろへ宙返りしながら撃つ。'],
    '12. Poke into Fan the Hammer': ['U cancels into → → + U on a hit.', '12. 牽制からファニング', '腰だめ撃ち、ファニング', 'Uがヒットしたら→→+Uへキャンセル。'],
    '13. Twin Shot into Bank Shot': ['I cancels into ← → + U on a hit.', '13. 二丁撃ちからバンクショット', '二丁撃ち、バンクショット', 'Iがヒットしたら←→+Uへキャンセル。'],
    '14. Quick Draw into Bullet Hail': ['→ → + I cancels into the Lv2 super on a hit (2 bars).', '14. 早撃ちから弾丸の嵐', '早撃ち、弾丸の嵐', '→→+Iがヒットしたら←←+パンチ+キックへキャンセル（2ゲージ）。'],
    '15. Bullet Hail (2 bars)': ['Five shots fanned, then a heavy one: 245.', '15. 弾丸の嵐（2ゲージ）', '弾丸の嵐', '扇状の5発と重い最後の一発：245ダメージ。'],
    '16. High Noon (3 bars)': ['Ten shots at their boots, then one great shot: about 395.', '16. 真昼の決闘（3ゲージ）', '真昼の決闘', '足元への10発と巨大な最後の一発：約395ダメージ。'],
    '17. Pistol-Whip Charge launches': ['↓ + P + K launches; juggle shots follow.', '17. ピストルホイップ突進で打ち上げ', 'ピストルホイップ、追撃', '↓+パンチ+キックで打ち上げ、追撃。'],
    '18. Dead-Eye: quicker draw, faster bullets': ['With Dead-Eye on: every draw 3 frames quicker, bullets 35% faster, 1.25× damage.', '18. デッドアイ：速い抜き、速い弾', 'スカイショット、追撃', 'デッドアイ中：抜くのが3F速く、弾速35%増し、ダメージ1.25倍。'],
    '19. Grab (can’t be guarded)': ['U + I: both guns holstered, he seizes and throws: 150.', '19. つかみ（ガード不能）', 'つかみ', 'U+I：銃をしまってつかみ、投げる：150ダメージ。'],
    '20. Lift, lift': ['↓ + I, U, I (Coin Shot lifts them again), K.', '20. 打ち上げ・打ち上げ', 'スカイショット、追い撃ち、コインショット、六連射の締め', '↓+I、U、I（コインショットで再び打ち上げ）、K。'],
    '21. Rain of Lead from the air': ['↓ + I, jump, U, → → + I in the air: Rain of Lead.', '21. 空中から鉛の雨', 'スカイショット、空中射撃、鉛の雨', '↓+I、ジャンプ、U、空中で→→+I：鉛の雨。'],
    '22. Ricochet Dive bounces them': ['↓ + I, jump, U, ← ← + K in the air: Ricochet Dive bounces them; juggle.', '22. 跳弾ダイブでバウンド', 'スカイショット、空中射撃、跳弾ダイブ、追撃', '↓+I、ジャンプ、U、空中で←←+K：跳弾ダイブでバウンドさせ、追撃。'],
    'Jesse string: five hits': ['U, U, U, U, then K: second shot, cross draw, spin shot, point-blank blast.', 'ジェシーの連続技：5ヒット', '二発目、クロスドロー、回転撃ち、零距離射撃', 'U、U、U、U、そしてK：二発目（上段）、クロスドロー（中段）、回転撃ち（下段）、零距離射撃。'],
    'Jesse string: launcher': ['U, U, then I: Ricochet Launcher; then the juggle.', 'ジェシーの連続技：打ち上げ', '二発目、跳弾ランチャー、追撃', 'U、Uのあと I：跳弾ランチャーで打ち上げ、そして追撃。'],
    'Jesse string: U, U, K': ['U, U, then K: Hammer Fan Finale.', 'ジェシーの連続技：U、U、K', '二発目、ファニング・フィナーレ', 'U、Uのあと K：ファニング・フィナーレ。'],
    'Jesse string: J, J, K': ['J, J, K: low shot 2, gutter shot (a knockdown).', 'ジェシーの連続技：J、J、K', 'ロウショット2、溝撃ち', 'J、J、K：下段の連続射撃と、ダウンを奪う溝撃ち。'],
    'Jesse mid-air: juggle': ['↓ + I, then in the juggle: U, U, I relaunches and K finishes.', 'ジェシーの空中技：追撃', '追い撃ち、二丁追い撃ち、コインショット、六連射の締め', '↓+Iで打ち上げ、空中追撃でU、U、Iで再打ち上げ、Kで締め。'],
    'Jesse mid-air: jumping': ['↓ + I, jump after them, then U, U, I, K in the air.', 'ジェシーの空中技：ジャンプ', '空中射撃、空中二丁撃ち、空中ファン、急降下連射', '↓+Iで打ち上げ、ジャンプで追ってU、U、I、Kを空中で。'] };
  for (const d of GUNMAN_DEMOS) { const t = T[d.name]; if (!t) continue; d.note = t[0]; JA_DEMO[d.name] = { n: t[1], tail: t[2], note: t[3] }; } }

// the CPU's punish and cancel lists know his techniques too (they are old-engine moves, not sequences: specTechs lists only sequences)
{ const base = specTechs; specTechs = function (f) { const out = base.apply(this, arguments); if (!f || f.key !== 'gunman') return out;
  const SL = { fP: { btn: 'lp', ff: true }, fPH: { btn: 'hp', ff: true }, fK: { btn: 'lk', ff: true }, fKH: { btn: 'hk', ff: true }, bP: { btn: 'lp', bb: true }, bPH: { btn: 'hp', bb: true }, bK: { btn: 'lk', bb: true } };
  const add = (id, inp) => { const e = JT[id]; if (e && e.dm) out.push({ id, inp, su: e.su, reach: 330, dmg: e.dm, launch: id === 'gnDyna', kd: [JT.gnDouble].includes(e) || id === 'gnDouble', blk: e.g != null ? e.g : -20, hit: e.ht, cost: 0, follow: null }); };
  for (const [slot, id] of Object.entries(f.ch.sp || {})) if (SL[slot]) add(id, SL[slot]); add('gnBank', { btn: 'lp', bf: true }); add('gnDouble', { btn: 'hp', bf: true });
  return out; }; }

// ---------- damage: the old shots, evened to the shared rules ----------
// Normals D(g) = 16 + 4.2 x (-g) in [14, 80]; techniques about 1.15 x that in [45, 85] (a quick, safe shot less); strings: the middle hits 0.55 x, the last D(g);
// air normals 0.5 x; Rain of Lead / Ricochet Dive 70; Pistol-Whip Charge 60; Bullet Hail 245 and High Noon 395 in all. The tables above hold every number; the juggle shots keep the old ones.

// After the Backflip Shot or the Jump Shot has fired, a button pressed while he is still high ends the move and he goes on in the air from where the arc was: an air attack, or an air technique
{ const base = update; update = function (f, o, inp) {
  const mv = f && f.key === 'gunman' && isSpec(f) && f.state === 'attack' && f.move;
  if (mv && (mv.id === 'gnBackflip' || mv.id === 'gnJumpShot') && inp && inp.btn && !inp.sup && !inp.grab && f.y > 40 && f.mf > mv.startup + 2) {
    const flip = mv.id === 'gnBackflip', A = flip ? JE_FLIP_A : JE_JUMP_A, T = flip ? 26 : 34;
    f.move = null; setState(f, 'jump'); f.vy = A * (Math.PI / T) * Math.cos(Math.PI * f.mf / T); f.vx = flip ? -f.facing * 5 : f.facing * 4.5; f.airAttacked = false; f.flipT = 0; f.hitCount = 0; }
  return base.apply(this, arguments); }; }

// ---------- on request ("her shooting animation is too plain: make it move a lot, or change the stances — on the specials only") ----------
// every technique now has stances of its own that read clearly from far away: the crouched hammer-fan with the free hand sweeping up and down, the lean back and the twirl of a quick draw,
// a deep wind-up and lunge for the Dynamite, a low slide for the Bank Shot, a full turn on the heel before the Double Heavy Shot, a swaying dance — and the leaps and the roll turn the whole body
Object.assign(POSES, {
  jeFanUp: P(28, 100, 106, 172, 150, ...CL), jeFanSwp: P(36, 96, 100, 10, 24, ...CL), // the hammer fan: the free hand high, then swept low across the gun
  jeLeanBack: P(-36, 108, 114, 60, 50, 36, 8, -30, -26), jeSpinGun: P(-4, 124, 144, 150, 172, 40, 4, -40, -14), // thrown back firing high / both guns twirled overhead
  jeThrowWind: P(-34, 176, 178, 20, 30, 30, 4, -30, -14), jeThrow: P(48, 60, 40, 24, 30, 72, 12, -50, -30), // the stick: the arm cocked far back, then a deep lunge
  jeSlideGun: P(-52, 92, 94, 30, 24, 75, 92, 70, -100), jeWideX: P(0, 150, 160, 60, 40, 40, 4, -40, -14),
  jeKneel: P(46, 96, 100, 36, 26, 92, -22, 30, -88), jeHatDip: P(14, 150, 170, 20, 30, 40, 4, -40, -14), jeSideDraw: P(10, 124, 130, 16, 26, 58, 10, -52, -20), // (a kneeling shot / the hat brim pulled down / a draw from the side)
});
function jeKeyPose(f, mf, keys, sway) { if (sway) f.animDX = sway(f, mf); if (mf > keys[keys.length - 1][0] + 2) return null;
  for (let i = 0; i < keys.length; i++) if (mf <= keys[i][0]) { const p0 = i ? POSES[keys[i - 1][1]] : (f.prevPose || POSES.gHolster), f0 = i ? keys[i - 1][0] : 0; return lerpPose(p0, POSES[keys[i][1]], ease(clamp((mf - f0) / Math.max(1, keys[i][0] - f0), 0, 1))); }
  return POSES[keys[keys.length - 1][1]]; }
{ const base = specialMove; specialMove = function (id) { const mv = base.apply(this, arguments); if (!mv || !JT[id]) return mv; const S = JT[id].su - 1, of0 = mv.onFrame, F = x => x.facing, set = (keys, sway) => { mv.poseFn = (f, mf) => jeKeyPose(f, mf, keys, sway); }, TAU = Math.PI * 2;
  switch (id) {
    case 'gnFan': set([[3, 'jeFanUp'], [6, 'jeFanSwp'], [9, 'jeFanUp'], [12, 'jeFanSwp'], [S, 'jeFan'], [S + 2, 'jeFanUp'], [S + 4, 'jeFanSwp'], [S + 6, 'jeFanUp'], [S + 9, 'jeLeanBack']], (f, mf) => F(f) * 10 * Math.sin(mf * 0.8));
      mv.kRot = (f, mf) => mf < S + 10 ? F(f) * 0.16 * Math.sin(mf * 0.8) : 0; break; // (rocking side to side as the free hand fans)
    case 'gnQuick': set([[2, 'jeLeanBack'], [Math.max(3, S - 2), 'jeSnapW'], [S, 'jeDraw'], [S + 3, 'jeSpinGun'], [S + 9, 'jeSpinGun']], (f, mf) => F(f) * (mf <= S ? -8 * Math.sin(Math.PI * mf / S) : 0));
      mv.kSpinH = (f, mf) => mf > S && mf <= S + 10 ? TAU * ease((mf - S) / 10) : 0; break; // (the twirl after the shot: a full turn on the heel)
    case 'gnDyna': set([[5, 'jeThrowWind'], [Math.max(6, S - 3), 'jeThrowWind'], [S, 'jeThrow'], [S + 7, 'jeThrow']], (f, mf) => F(f) * (mf < S - 3 ? -12 * ease(mf / (S - 3)) : -12 + 34 * ease(clamp((mf - (S - 3)) / 6, 0, 1)))); break;
    case 'gnBank': set([[3, 'jeSlideGun'], [S + 6, 'jeSlideGun']], (f, mf) => F(f) * 36 * ease(clamp(mf / (S + 2), 0, 1)));
      mv.onFrame = (f, o, mf) => { of0.call(this, f, o, mf); if (mf < S && mf % 2 === 0) dustAt(f.x + F(f) * 10, false); }; break; // (a long low slide, kicking up dust)
    case 'gnDouble': set([[5, 'jeSpinGun'], [12, 'jeCross'], [S - 3, 'jeDbl'], [S, 'jeBlast'], [S + 3, 'jeLeanBack'], [S + 8, 'jeCockW']]);
      mv.kSpinH = (f, mf) => mf >= 6 && mf <= S - 3 ? TAU * ease((mf - 6) / Math.max(1, S - 9)) : 0; // (a full turn on the heel, then both guns level)
      mv.onFrame = (f, o, mf) => { of0.call(this, f, o, mf); if (mf > S && mf <= S + 8) f.x = clamp(f.x - F(f) * 3, WALL_L, WALL_R); }; break;
    case 'gnDance': set([[3, 'jeDanceW'], [6, 'jeDanceR'], [9, 'jeDance'], [12, 'jeDanceR'], [15, 'jeDanceW'], [S, 'jeDance'], [S + 4, 'jeDanceR']], (f, mf) => F(f) * 14 * Math.sin(mf * 0.9));
      mv.kRot = (f, mf) => mf < S + 4 ? F(f) * 0.12 * Math.sin(mf * 0.9 + 1.2) : 0; break; // (the swaying dance: every stance shifted from side to side)
    case 'gnRoll': mv.kRot = (f, mf) => mf >= 1 && mf <= 14 ? F(f) * TAU * ease(mf / 14) : 0; break; // (a full forward roll)
    case 'gnJumpShot': mv.kRot = (f, mf) => mf >= 2 && mf <= S ? F(f) * TAU * ease(clamp((mf - 2) / Math.max(1, S - 4), 0, 1)) : 0; break; // (a somersault up the arc, upright to fire)
    case 'gnShowdown': set([[3, 'jeShow'], [9, 'jeDrawW'], [14, 'jeShow'], [20, 'jeDrawW'], [26, 'jeShow']]); break;
  }
  return mv; }; }

// ---------- her two supers, no longer plain (→ → + O High Noon, ← ← + O Bullet Hail) ----------
// Bullet Hail: she spins up on her heel with both guns twirling, then fires fanned from a crouch rocking side to side, twirls again between shots and ends with a heavy blast leaning in.
// High Noon: the duel — a hat tipped in a dead stillness, dust sweeping past, the slow draw, ten shots low and cold, then the guns thrown up and spun overhead and one great last shot, thrown back by it.
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!mv || !f || f.key !== 'gunman' || (id !== 'jeBarrage' && id !== 'jeNoon')) return mv;
  const H = mv.kHits, TAU = Math.PI * 2, noon = id === 'jeNoon', n = H.length, last = H[n - 1], F = x => x.facing, of = mv.onFrame, drawFx0 = mv.drawFX;
  const u = i => H[i].su - 1; // the frame of hit i
  let keys, spin, rot, sway;
  if (!noon) { const HL = ['jeFanUp', 'jeFanSwp', 'jeLeanBack']; keys = [[4, 'jeSpinGun'], [14, 'jeSpinGun']]; for (let i = 0; i < n - 1; i++) keys.push([u(i), HL[i % 3]]); keys.push([u(n - 1) - 2, 'jeWideX'], [u(n - 1), 'jeBlast'], [u(n - 1) + 8, 'jeBlast']); // (1.7.16: eleven hail shots, the stances cycle)
    spin = mf => mf >= 1 && mf < u(0) - 1 ? TAU * 2 * ease(mf / (u(0) - 1)) : mf >= u(2) && mf <= u(4) ? TAU * ease((mf - u(2)) / Math.max(1, u(4) - u(2))) : 0;
    rot = mf => mf >= u(0) && mf < u(n - 1) ? F(f) * 0.16 * Math.sin(mf * 0.9) : 0; sway = (ff, mf) => mf >= u(0) && mf < u(n - 1) ? F(ff) * 12 * Math.sin(mf * 0.9) : F(ff) * (mf >= u(n - 1) ? 10 : 0); }
  else { // High Noon: the duel, a different stance for every shot — hat tipped in the stillness, the slow draw, then low shots from a crouch, a kneel and a slide, high ones thrown back, both guns crossed or spread, a full turn between, and the guns twirled up for the last great shot
    const LOWP = ['jeNoonA', 'jeKneel', 'jeSlideGun', 'jeFanSwp', 'jeNoonB'], HIP = ['jeTwin', 'jeLeanBack', 'jeDbl', 'jeCross', 'jeSideDraw'];
    keys = [[3, 'jeShow'], [9, 'jeShow'], [15, 'jeHatDip'], [u(0) - 4, 'jeNoonW'], [u(0), 'jeNoonA']]; for (let i = 1; i < n - 1; i++) keys.push([u(i), i % 2 ? HIP[((i - 1) / 2 | 0) % HIP.length] : LOWP[(i / 2 | 0) % LOWP.length]]);
    keys.push([u(n - 2) + 2, 'jeSpinGun'], [u(n - 1) - 3, 'jeSpinGun'], [u(n - 1), 'jeNoonF'], [u(n - 1) + 14, 'jeLeanBack']);
    const turn = (a, b, mf) => mf > u(a) + 1 && mf < u(b) - 1 ? TAU * ease((mf - u(a) - 1) / Math.max(1, u(b) - u(a) - 2)) : 0; // (a full turn on the heel between two shots)
    spin = mf => turn(3, 4, mf) || turn(6, 7, mf) || (mf > u(n - 2) + 1 && mf < u(n - 1) - 3 ? TAU * 2 * ease((mf - u(n - 2) - 1) / Math.max(1, u(n - 1) - u(n - 2) - 4)) : 0);
    rot = mf => mf >= u(n - 1) && mf < u(n - 1) + 14 ? -F(f) * 0.3 * Math.sin(Math.PI * (mf - u(n - 1)) / 14) : mf >= u(0) && mf < u(n - 1) - 4 ? F(f) * 0.12 * Math.sin(mf * 0.7) : 0;
    sway = (ff, mf) => mf >= u(n - 1) ? -F(ff) * 18 * Math.sin(Math.PI * clamp((mf - u(n - 1)) / 14, 0, 1)) : mf >= u(0) ? F(ff) * 7 * Math.sin(mf * 0.45) : 0; }
  mv.poseFn = (f2, mf) => jeKeyPose(f2, mf, keys, sway); mv.kSpinH = (f2, mf) => spin(mf); mv.kRot = (f2, mf) => rot(mf);
  mv.onFrame = (f2, o2, mf) => { of(f2, o2, mf);
    if (!noon) { if (mf < u(0) && mf % 2 === 0) { const an = mf * 0.9; parts.push({ type: 'spark', x: f2.x + Math.cos(an) * 46, y: GROUND - f2.y - 100 + Math.sin(an) * 30, vx: Math.cos(an) * 2, vy: Math.sin(an) * 2, life: 10, max: 10, col: '255,230,150' }); } // (the twirling guns' flashes circle her)
      if (mf >= u(0) && mf < u(n - 1) && mf % 3 === 0) parts.push({ type: 'star', x: f2.x + F(f2) * 62, y: GROUND - f2.y - 100 + rnd(-14, 14), r: 12, vr: 1, life: 5, max: 5, col: '255,235,170', rot: mf }); }
    else { if (mf % 3 === 0) parts.push({ type: 'smoke', x: f2.x - F(f2) * 400 + rnd(0, 800) * F(f2), y: GROUND - rnd(4, 40), vx: F(f2) * rnd(5, 9), vy: -0.1, r: rnd(5, 10), vr: 0.2, life: 40, max: 40, col: '200,170,120' }); // (the wind sweeping dust through the empty street)
      for (let i = 0; i < n - 1; i++) if (mf === u(i)) { const lo = i % 2 === 0; parts.push({ type: 'star', x: f2.x + F(f2) * 62, y: GROUND - f2.y - (lo ? 50 : 118), r: 13, vr: 1, life: 6, max: 6, col: '255,240,190', rot: i }); for (let q = 0; q < 3; q++) parts.push({ type: 'smoke', x: f2.x + F(f2) * 64, y: GROUND - f2.y - (lo ? 50 : 118), vx: F(f2) * rnd(0.3, 1), vy: -rnd(0.4, 1.2), r: rnd(3, 6), vr: 0.25, life: 22, max: 22, col: '220,215,205' }); } // (a muzzle flash and a curl of gun smoke from every shot)
      if (mf === u(n - 1)) { game.shake = Math.max(game.shake, 14); parts.push({ type: 'ering', x: f2.x + F(f2) * 60, y: GROUND - f2.y - 110, r: 14, vr: 16, life: 18, max: 18, col: '255,225,150' }); } } };
  mv.drawFX = (f2, o2) => { if (drawFx0) drawFx0(f2, o2); if (noon && f2.mf < u(n - 1) + 16) fxLighter(() => { const t = f2.mf, r = 70 + t * 1.6 + Math.sin(t * 0.3) * 6; // (a low white sun behind her: the high noon)
      const g = ctx.createRadialGradient(f2.x, GROUND - f2.y - 150, 8, f2.x, GROUND - f2.y - 150, r); g.addColorStop(0, 'rgba(255,248,210,0.55)'); g.addColorStop(1, 'rgba(255,200,110,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f2.x, GROUND - f2.y - 150, r, 0, TAU); ctx.fill(); }); };
  return mv; }; }
