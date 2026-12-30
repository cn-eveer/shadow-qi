'use strict';
/* ================= Tetsu: Shoulder Charge cancel + Cyclone Lariat invincible (1.7.14, owner) =================
   → → + K Shoulder Charge and → → + I Qi Drive Palm: press ↓ any time from the 2nd frame on (before it hits, and after it hit or was guarded) and the move is CANCELLED:
            the rest of its active + recovery frames are NOT played, he is free to move at once, and for as many frames as were
            left (SC_CANCEL_GUARD_MAX caps it) he guards on his own (any non-grab blow from the front is guarded, walking is fine).
   (the Cyclone Lariat's air invincibility is in js/air-invincible.js) */
const SC_CANCEL_GUARD_MAX = 60, SC_CANCEL_ARMOR_MIN = 24; // (1.7.14 owner: the armor must stay longer after a cancel — at least 24 frames, or what the move had left + ARMOR_TAIL)
const SC_CANCEL = { shoulder: { min: 1 }, tDrivePalm: { min: 20 } }; // (→ → + K Shoulder Charge and → → + I Qi Drive Palm; min = the shortest guard that follows)
{ const base = runMove; runMove = function (f, o, inp) {
  const mv = f && f.state === 'attack' && f.move;
  if (mv && f.key === 'brawler' && inp && SC_CANCEL[mv.id]) {
    if (!inp.down || inp.downTap) mv.scReady = true; // (a ↓ that was already held when the move began is not a cancel)
    // any frame from the 2nd on — before the blow, in its active frames, and after it hit or was guarded (the whole recovery)
    if (mv.scReady && (inp.down || inp.downTap) && f.mf >= 2) {
      const rest = Math.max(SC_CANCEL[mv.id].min, mv.startup + (mv.active || 0) + (mv.recovery || 0) - f.mf);
      f.vx *= 0.35; endMove(f); f.atkCD = 0; f.cancelGuardT = Math.min(SC_CANCEL_GUARD_MAX, rest); f.cancelGuardAt = game.frame; f.armorT = game.frame;
      f.cancelArmorT = typeof PWA_ON !== 'undefined' && PWA_ON ? 0 /* (1.8.7: armor only while a blow is out; after a cancel he only guards) */ : Math.max(SC_CANCEL_ARMOR_MIN, mv.startup + (mv.active || 0) + (typeof ARMOR_TAIL === 'number' ? ARMOR_TAIL : 0) - f.mf); // (the armor the move would still have had runs on, cancel or not)
      sfx('block');
      for (let k = 0; k < 8; k++) parts.push({ type: 'spark', x: f.x + f.facing * 30, y: GROUND - 60 - rnd(0, 70), vx: rnd(-3, 3), vy: -rnd(1, 4), life: 16, max: 16, col: '255,205,110' });
      return;
    }
  }
  return base.apply(this, arguments);
}; }

// the armor that outlives the cancel: blows soak exactly as in the move (85 % damage, guard meter cost), no stun, whatever he is doing (standing, walking)
{ const base = applyHit; applyHit = function (a, d, h) {
  if (d && d.key === 'brawler' && d.cancelArmorT > 0 && !d.move && !h.grab && !(a.move && a.move.kGrab) && !h.superHit && ['stand', 'crouch', 'walk', 'dash', 'bdash', 'guard'].includes(d.state)) {
    const cost = armorCost(d, h), dmg = Math.max(1, Math.round(h.dmg * cmdMul(a, h) * 0.85));
    if (d.guardOutT <= 0 && d.guard >= cost && d.hp - dmg > 0) {
      d.guard -= cost; d.guardIdle = 0; d.hp -= dmg; d.flash = 4; d.healT = 0; d.armorT = game.frame;
      sparks(d.x + d.facing * 20, GROUND - d.y - 90, 'hit'); sfx('hitL');
      a.meter = Math.min(a.ch.meterMax || 100, a.meter + dmg * MP_HIT); a.hitConnected = true; a.lastResult = 'armor'; game.freeze = Math.max(game.freeze, 4); trackAdv(a, d, 'hit', h.label);
      return 'armor';
    }
  }
  return base.apply(this, arguments);
}; }
