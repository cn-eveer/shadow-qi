'use strict';
/* Kuro's power-up (1.7.17): the BEAST CHAIN (十二獣連). For 8 s his techniques cancel into each other — a different animal every time —
   whenever one hits or is guarded (never on a whiff). Each link costs 8% of the guard meter and takes 10% off the damage of everything after it;
   at most 4 links in one sequence. The gathering is 36F, unguarded. (The old shadow double's echo is off: KURO_ECHO in spec-engine.js.)
   The gaps between his techniques stay (every start-up is 10F or more), so a quick blow from the other side can cut a chain. */
const CHAIN_MAX = 4, CHAIN_COST = 8, CHAIN_DMG = 0.10;
const CHAIN_ANIMAL = { moonTempest: 'boar', shadowCharge: 'snake', swordSlash: 'dog', cloneStrike: 'ox', teleKick: 'dragon', fireballs: 'tiger', vanishSlide: 'rat', vanishDrop: 'rabbit' };
const chainOn = f => !!f && f.key === 'ninja' && isSpec(f) && f.kAwake > 0;
{ const base = startMove; startMove = function (f, mv) { const chaining = f && f.kChaining;
  const r = base.apply(this, arguments), m = f && f.move;
  if (f && f.key === 'ninja' && isSpec(f) && m && f.state === 'attack' && mv && m.id === mv.id) { // (f.move may be a rebuilt copy of mv)
    if (CHAIN_ANIMAL[m.id]) { if (!chaining) { f.chainN = 0; f.chainLast = CHAIN_ANIMAL[m.id]; } m.chainN = f.chainN || 0; m.chainAnimal = CHAIN_ANIMAL[m.id]; }
    else if (!chaining) { f.chainN = 0; f.chainLast = null; } }
  return r; }; }
function kuroChain(f, o, inp) { // the cancel: true when a new technique has been started
  const mv = f.move; if (!chainOn(f) || !mv || !mv.chainAnimal || f.y > 0) return false;
  // 1.7.37: the link comes only once this technique's whole active frames and recovery are over, however early it hit: the press is kept until then
  const total = mv.startup + (mv.active || 0) + (mv.recovery || 0), valid = inp && inp.btn && (inp.ff || inp.bb || inp.bf) && !inp.sup;
  if (valid && !mv.kcPend) mv.kcPend = { inp: { ...inp, bt: inp.bt }, t: game.frame }; else if (valid) mv.kcPend = { inp: { ...inp }, t: game.frame };
  if (!f.hitConnected || (f.chainN || 0) >= CHAIN_MAX || f.guard < CHAIN_COST || f.guardOutT > 0) return false;
  if ((mv.multi || 1) > 1 && f.hitCount < mv.multi) return false;
  if (f.mf <= mv.startup || f.mf < total - 1 || f.mf > total + 8) return false;
  if (!valid) { if (mv.kcPend && game.frame - mv.kcPend.t <= Math.max(20, total)) inp = mv.kcPend.inp; else return false; }
  const sid = resolveSpecial(f, o, inp); if (!sid || !CHAIN_ANIMAL[sid] || CHAIN_ANIMAL[sid] === f.chainLast) return false;
  const s2 = specialMove(sid); if (!s2 || (s2.proj && countProj(f, s2.proj) >= s2.limit)) return false;
  const n = (f.chainN || 0) + 1, last = CHAIN_ANIMAL[sid];
  f.kChaining = true; f.chainN = n; try { f.guard = Math.max(0, f.guard - CHAIN_COST); f.guardIdle = 0; startMove(f, s2, STR[inp.btn[0]]); } finally { f.kChaining = false; }
  f.chainLast = last; if (f.move) { f.move.chainN = n; f.move.chainAnimal = last; } popText(f.x, GROUND - 190, '×' + (n + 1), '190,150,255'); return true; }
{ const base = runMove; runMove = function (f, o, inp) { if (f && f.state === 'attack' && chainOn(f) && kuroChain(f, o, inp)) return; return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h, side, hb, hu) {
  if (a && a.key === 'ninja' && a.move && a.move.chainN > 0 && h && !h.kShadowHit) { h = { ...h, dmg: Math.max(1, Math.round((h.dmg || 0) * Math.max(0.3, 1 - CHAIN_DMG * a.move.chainN))) }; arguments[2] = h; }
  return base.apply(this, arguments); }; }
{ const base = update; update = function (f) { if (f && f.key === 'ninja' && isSpec(f) && !(f.kAwake > 0) && (f.chainN || f.chainLast)) { f.chainN = 0; f.chainLast = null; } return base.apply(this, arguments); }; }

/* ---- Sheep Wool Decoy (← ← + U), 1.7.17: the parry is now a substitution. It costs 20% of the guard meter (and cannot be used with less, or while the meter is empty);
   a blow it catches hits a wool decoy and Kuro is behind the attacker, facing them, as the counter comes out. ---- */
const DECOY_COST = 20;
{ const base = resolveSpecial; resolveSpecial = function (f, o, inp) { const r = base.apply(this, arguments); if (f && f.key === 'ninja' && r === 'kuroParry' && (f.guardOutT > 0 || f.guard < DECOY_COST)) return null; return r; }; }
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  if (f && f.key === 'ninja' && isSpec(f) && f.state === 'attack' && f.move && f.move.id === 'kuroParry' && !f.move.decoyPaid) { f.move.decoyPaid = true; f.guard = Math.max(0, f.guard - DECOY_COST); f.guardIdle = 0; popText(f.x, GROUND - 150, '-20%', '190,225,255'); }
  return r; }; }
{ const base = parryCounter; parryCounter = function (d, a, h) { const was = d && d.key === 'ninja' && d.move && d.move.id === 'kuroParry', x0 = d && d.x, r = base.apply(this, arguments);
  if (was && a && !h.proj && d.state === 'attack') { const dir = Math.sign(a.x - x0) || d.facing; puff(x0, 60); d.x = clamp(a.x + dir * 48, WALL_L, WALL_R); d.facing = Math.sign(a.x - d.x) || -dir; d.kDir = d.facing; if (d.move) { d.move.kDir = d.facing; d.move.maxTravel = 120; d.move.freeStep = true; /* (1.7.21: the counter's closing dash is allowed to move in its recovery) */ const of0 = d.move.onFrame; d.move.onFrame = function (f, o2, mf) { if (of0) of0.apply(this, arguments); if (mf >= 22 && mf <= 31 && o2) { const gap = Math.abs(o2.x - f.x); f.vx = gap > 80 ? (Math.sign(o2.x - f.x) || f.facing) * Math.min(10, gap - 80) : 0; } else if (mf > 31) f.vx = 0; } } puff(d.x, 60); popText(d.x, GROUND - 190, L('DECOY!', '身代わり！'), '240,236,220'); }
  return r; }; }

/* ---- Boar Tusk Tempest dash cancel (1.7.21): once the crescent has hit or been guarded, a forward double-tap in the recovery runs him in about 110 px (14 px a frame for 8 frames, stopping 70 px from them).
   Only on a hit or a guard (never on a whiff), once per use. The dash may move in the recovery (freeStep, see air-rules.js). ---- */
{ const base = runMove; runMove = function (f, o, inp) { const mv = f && f.state === 'attack' && f.move, tusk = mv && f.key === 'ninja' && mv.id === 'moonTempest' && o;
  if (tusk && !mv.tuskDash && f.mf > mv.startup + 1 && (o.state === 'blockstun' || o.state === 'hitstun') && inp && inp.ffNow) { mv.tuskDash = 1; mv.tuskN = 0; mv.freeStep = true; mv.maxTravel = (mv.maxTravel || MOVE_TRAVEL) + 120; popText(f.x, GROUND - 150, L('DASH!', 'ダッシュ！'), '210,230,255'); }
  const r = base.apply(this, arguments);
  if (tusk && mv.tuskDash === 1 && f.move === mv && f.state === 'attack') { if (mv.tuskN < 8 && Math.abs(o.x - f.x) > 70) { f.vx = f.facing * Math.min(14, Math.abs(o.x - f.x) - 70); mv.tuskN++; } else { mv.tuskDash = 2; f.vx = 0; } }
  return r; }; }

/* ---- Supers end behind the opponent (1.7.22): when Lv3 (Twelve Beasts) or Lv2 (Vanish Barrage) has landed, Kuro finishes on the far side of the downed opponent and turns to face them (a mobility ending). ---- */
const KURO_END_BEHIND = { kLv3: true, kLv2: true };
{ const base = update; update = function (f, o, inp) { const mv = f && f.key === 'ninja' && f.state === 'attack' && f.move && KURO_END_BEHIND[f.move.id] ? f.move : null, hit = mv && f.hitConnected;
  const r = base.apply(this, arguments);
  if (mv && o && (f.move !== mv || f.state !== 'attack') && mv.endBehindDone !== true && f.hitConnected !== undefined && mv.hitSeen) { mv.endBehindDone = true;
    if (['knock', 'down', 'hitstun', 'stunned'].includes(o.state) && Math.abs(o.x - f.x) < 260) { const dir = Math.sign(o.x - f.x) || f.facing; puff(f.x, 60); f.x = clamp(o.x + dir * 80, WALL_L, WALL_R); f.facing = Math.sign(o.x - f.x) || -dir; f.kDir = f.facing; f.vx = 0; puff(f.x, 60); } }
  if (mv && hit) mv.hitSeen = true;
  return r; }; }

/* ---- Lv2 Vanish Barrage (1.7.27): he strikes from three sides. After the 2nd hit (monkey) he vanishes to the far side for the rabbit pair; after the 4th he is back in front for the tiger finisher. Only on a hit: against a guard he stays in front (no free cross-up on a block). ---- */
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments), m = f && f.key === 'ninja' && f.state === 'attack' ? f.move : null;
  if (m && m.id === 'kLv2' && !m.sidesSet) { m.sidesSet = true; const of0 = m.onFrame;
    m.onFrame = function (fr, o, mf) { if (of0) of0.apply(this, arguments); const c = fr.hitCount;
      if (o && fr.hitConnected && c !== m.sideC) { m.sideC = c;
        if ((c === 2 || c === 4) && o.state !== 'blockstun' && o.state !== 'guard') { const dir = Math.sign(o.x - fr.x) || fr.facing; puff(fr.x, 60); fr.x = clamp(o.x + dir * 70, WALL_L, WALL_R); fr.facing = Math.sign(o.x - fr.x) || -dir; fr.kDir = fr.facing; m.kDir = fr.facing; puff(fr.x, 60); sfx('vanish'); } } }; }
  return r; }; }
