'use strict';
/* ================= Dash clash (1.7.16, owner: "if the dashes clash together it waits sometimes and hits, make them separate") =================
   Two fighters running into each other with dash / leap techniques stopped at the body edge with the move clock held (the dash waits for a gap that the other
   body keeps closed) and, after the hold ran out, both blows came out. Now: when both are in a held dash (clock not moving, nobody hit yet) and within
   DC_GAP px, both moves end, both are shoved DC_PUSH px/F apart and wait DC_LAG frames before they can attack again. No damage. */
const DC_GAP = 140, DC_HOLD = 2, DC_PUSH = 9, DC_LAG = 14;
/* (1.7.19, owner: 'when dash and dash clash it keeps dashing, waits and hits'): measured 1764 pairs of dash techniques from 260 px: most often only ONE dash
   holds its clock (it waits to reach a body that the other dash keeps in the way) while the other plays out in full; the held one then hit 40-55 frames
   after contact. DC_ONE: one held dash is enough when the opponent is also in a technique (not a normal, super, parry or grab). */
let DC_ONE = true;
const dcTech = m => !!m && !(m.abOn && AB_ON) /* (an armor-break special is not stopped by a clash: js/armor-break.js) */ && !m.normal && !m.inString && !m.super && !m.parry && !m.deflect /* (1.8.4: the kappa's shell is a stance, not a dash: it answers the dash) */ && !m.grab && !m.kGrab;
{ const base = update; update = function (f, o, inp) {
  if (f && o) {
    const mv = f.state === 'attack' && f.move;
    if (mv && !mv.normal && !mv.super && !f.hitConnected && f.mf === f.dcPrevMf && f.mf >= 3) f.dcHeld = (f.dcHeld || 0) + 1; else f.dcHeld = 0;
    f.dcPrevMf = mv ? f.mf : -1;
    const ov = o.state === 'attack' && o.move;
    if (mv && ov && f.dcHeld >= DC_HOLD && (o.dcHeld >= DC_HOLD || (DC_ONE && dcTech(ov) && dcTech(mv))) && !o.hitConnected && Math.abs(f.x - o.x) < DC_GAP && f.key !== o.key + '!' && !(typeof gdLowPair === 'function' && gdLowPair(f, o))) {
      if (typeof prClash === 'function' && PR_ON && f.y <= 12 && o.y <= 12) { prClash(f, o, 'dash'); f.dcHeld = o.dcHeld = 0; f.dcPrevMf = o.dcPrevMf = -1; } // (1.8.4: both bounce back, priority-rules.js)
      else {
      const cx = (f.x + o.x) / 2, cy = GROUND - 90;
      for (const [a, b] of [[f, o], [o, f]]) { a.atkCD = Math.max(a.atkCD || 0, DC_LAG); a.recBuf = null; endMove(a); a.dcHeld = 0; a.dcPrevMf = -1; a.vx = (a.x <= b.x ? -1 : 1) * DC_PUSH; a.dcSlide = 8; }
      sparks(cx, cy, 'clash'); sparks(cx, cy, 'block'); sfx('block'); game.freeze = Math.max(game.freeze || 0, 4);
      popText(cx, cy - 40, L('CLASH', '相殺'), '255,235,170');
      }
    }
    if (f.dcSlide > 0 && f.state !== 'attack') { f.dcSlide--; f.vx = (f.vx || 0) * 0.85; }
  }
  const r = base.apply(this, arguments);
  // (1.7.19: a dash whose clock is held while the bodies already touch never gets closer: it waited up to 50 frames and then hit. Its clock runs on.)
  if (DC_TOUCH_GO && f && o && f.state === 'attack' && f.move && f.dcHeld >= DC_HOLD && !f.move.normal && !f.move.super && !f.hitConnected && !f.lastResult && f.mf === f.dcPrevMf && o.y <= 8
    && typeof cd2Touch === 'function' && Math.abs(o.x - f.x) <= cd2Touch(f, o) + DC_TOUCH_SLACK) { f.mf++; f.dcPrevMf = f.mf; }
  return r; }; }
let DC_TOUCH_GO = true; const DC_TOUCH_SLACK = 8;
