'use strict';
/* ================= Dash clash (1.7.16, owner: "if the dashes clash together it waits sometimes and hits, make them separate") =================
   Two fighters running into each other with dash / leap techniques stopped at the body edge with the move clock held (the dash waits for a gap that the other
   body keeps closed) and, after the hold ran out, both blows came out. Now: when both are in a held dash (clock not moving, nobody hit yet) and within
   DC_GAP px, both moves end, both are shoved DC_PUSH px/F apart and wait DC_LAG frames before they can attack again. No damage. */
const DC_GAP = 140, DC_HOLD = 2, DC_PUSH = 9, DC_LAG = 14;
{ const base = update; update = function (f, o, inp) {
  if (f && o) {
    const mv = f.state === 'attack' && f.move;
    if (mv && !mv.normal && !mv.super && !f.hitConnected && f.mf === f.dcPrevMf && f.mf >= 3) f.dcHeld = (f.dcHeld || 0) + 1; else f.dcHeld = 0;
    f.dcPrevMf = mv ? f.mf : -1;
    const ov = o.state === 'attack' && o.move;
    if (mv && ov && f.dcHeld >= DC_HOLD && o.dcHeld >= DC_HOLD && !o.hitConnected && Math.abs(f.x - o.x) < DC_GAP && f.key !== o.key + '!') {
      const cx = (f.x + o.x) / 2, cy = GROUND - 90;
      for (const [a, b] of [[f, o], [o, f]]) { a.atkCD = Math.max(a.atkCD || 0, DC_LAG); a.recBuf = null; endMove(a); a.dcHeld = 0; a.dcPrevMf = -1; a.vx = (a.x <= b.x ? -1 : 1) * DC_PUSH; a.dcSlide = 8; }
      sparks(cx, cy, 'clash'); sparks(cx, cy, 'block'); sfx('block'); game.freeze = Math.max(game.freeze || 0, 4);
      popText(cx, cy - 40, L('CLASH', '相殺'), '255,235,170');
    }
    if (f.dcSlide > 0 && f.state !== 'attack') { f.dcSlide--; f.vx = (f.vx || 0) * 0.85; }
  }
  return base.apply(this, arguments); }; }
