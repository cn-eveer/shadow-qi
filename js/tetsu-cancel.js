'use strict';
/* ================= Tetsu: Shoulder Charge cancel + Cyclone Lariat invincible (1.7.14, owner) =================
   → → + K  Shoulder Charge: press ↓ any time from the 2nd frame to the end of the active frames and the charge is CANCELLED:
            the rest of its active + recovery frames are NOT played, he is free to move at once, and for as many frames as were
            left (SC_CANCEL_GUARD_MAX caps it) he guards on his own (any non-grab blow from the front is guarded, walking is fine).
   (the Cyclone Lariat's air invincibility is in js/air-invincible.js) */
const SC_CANCEL_GUARD_MAX = 60;
{ const base = runMove; runMove = function (f, o, inp) {
  const mv = f && f.state === 'attack' && f.move;
  if (mv && f.key === 'brawler' && inp) {
    if (mv.id === 'shoulder') {
      if (!inp.down) mv.scReady = true; // (a ↓ that was already held when the charge began is not a cancel)
      if (mv.scReady && inp.down && f.mf >= 2 && f.mf <= mv.startup + mv.active) {
        const rest = Math.max(1, mv.startup + mv.active + mv.recovery - f.mf);
        f.vx = 0; endMove(f); f.atkCD = 0; f.cancelGuardT = Math.min(SC_CANCEL_GUARD_MAX, rest); f.cancelGuardAt = game.frame;
        popText(f.x, GROUND - 190, L('CANCEL', 'キャンセル'), '125,235,255'); sfx('block');
        return;
      }
    }
  }
  return base.apply(this, arguments);
}; }
