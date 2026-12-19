'use strict';
/* ================= U, I is not a string (1.7.16, owner: "make sure every U,I string does not follow for every character") =================
   Pressing I right after a light punch (U) no longer queues the next step of a string for ANY fighter: the press is simply not a string (a separate I needs a fresh press once U is over). U, U / U, K /
   U, ↓ + I and the other strings are unchanged. Switch off for measuring with NOUI_ON = false. */
let NOUI_ON = true;
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.state === 'attack' ? f.move : null;
  if (NOUI_ON && f.key !== 'psychic' && m && m === mv && m.normal && m.str === 0 && !m.air && m.chain && m.chain.hp && f.inp && f.inp.btn === 'lp' && !f.inp.down && !f.inp.ff && !f.inp.bb && !f.inp.bf && !f.inp.sup) { m.chain = { ...m.chain }; delete m.chain.hp; m.noUI = true; }
  return r; }; }
