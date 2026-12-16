'use strict';
/* ================= Tetsu: Shoulder Charge cancel + Cyclone Lariat invincible (1.7.14, owner) =================
   → → + K Shoulder Charge and → → + I Qi Drive Palm: press ↓ any time from the 2nd frame on (before it hits, and after it hit or was guarded) and the move is CANCELLED:
            the rest of its active + recovery frames are NOT played, he is free to move at once, and for as many frames as were
            left (SC_CANCEL_GUARD_MAX caps it) he guards on his own (any non-grab blow from the front is guarded, walking is fine).
   (the Cyclone Lariat's air invincibility is in js/air-invincible.js) */
const SC_CANCEL_GUARD_MAX = 60;
const SC_CANCEL = { shoulder: { min: 1 }, tDrivePalm: { min: 20 } }; // (→ → + K Shoulder Charge and → → + I Qi Drive Palm; min = the shortest guard that follows)
{ const base = runMove; runMove = function (f, o, inp) {
  const mv = f && f.state === 'attack' && f.move;
  if (mv && f.key === 'brawler' && inp && SC_CANCEL[mv.id]) {
    if (!inp.down) mv.scReady = true; // (a ↓ that was already held when the move began is not a cancel)
    // any frame from the 2nd on — before the blow, in its active frames, and after it hit or was guarded (the whole recovery)
    if (mv.scReady && inp.down && f.mf >= 2) {
      const rest = Math.max(SC_CANCEL[mv.id].min, mv.startup + (mv.active || 0) + (mv.recovery || 0) - f.mf);
      f.vx *= 0.35; endMove(f); f.atkCD = 0; f.cancelGuardT = Math.min(SC_CANCEL_GUARD_MAX, rest); f.cancelGuardAt = game.frame; f.armorT = game.frame;
      popText(f.x, GROUND - 190, L('CANCEL', 'キャンセル'), '255,205,110'); sfx('block');
      for (let k = 0; k < 8; k++) parts.push({ type: 'spark', x: f.x + f.facing * 30, y: GROUND - 60 - rnd(0, 70), vx: rnd(-3, 3), vy: -rnd(1, 4), life: 16, max: 16, col: '255,205,110' });
      return;
    }
  }
  return base.apply(this, arguments);
}; }
