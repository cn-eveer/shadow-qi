'use strict';
/* ================= no forward movement once the blow is over =================
   A charge, a lunge or a slide moves the fighter forward before and while its hitbox is out (the start-up and the active frames). When the hitbox is over — the recovery — nobody
   carries on forward: any forward step in those frames is undone, and any forward speed left is dropped. (Pushed back by a hit or a wall is still pushed back.) */
{ const base = update; update = function (f, o, inp) { const mv = f && f.state === 'attack' && f.move, px = f ? f.x : 0, d = f ? (f.facing > 0 ? 1 : -1) : 1;
    const r = base.apply(this, arguments);
    if (mv && f.state === 'attack' && f.move === mv && f.y <= 0 && mv.startup < 900 && f.mf > (mv.startup || 0) + (mv.active || 1) && !mv.air && !mv.kAir && !mv.freeStep && !(mv.kSeq && ['vanish', 'bat', 'leap', 'air'].includes(mv.kSeq.go))) {
      if ((f.x - px) * d > 0.01) f.x = px; if (f.vx * d > 0) f.vx = 0; }
    return r; }; }
