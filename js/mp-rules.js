'use strict';
/* ================= MP from a blow (1.8.4, owner: 'the more we guard the more MP we should have, more than the person attacking; getting attacked gives more MP as well') =================
   One rule for all 13 (used by the applyHit wrappers in spec-engine.js and alchemist.js). dmg = the blow's own damage before combo scaling, MP on a gauge of 300.
     guarded it:  18 % (at least 5 for a move, 2 for each further blow of it)      was a flat 3 (2.4 %)
     was hit:     14 %                                                             was 8 %
     landed it:   12 %                                                             unchanged
     had it guarded: 1.6 % (at least 1)                                            unchanged
   So the guard always earns more than the attacker, even more than a blow that lands. Supers keep the old numbers (a guarded one of 17 blows would fill a bar). */
const MP_RULE = { hit: 0.12, blocked: 0.016, taken: 0.14, guard: 0.18, guardMin: 5, guardNext: 2 };
function mpGain(a, d, h, r) {
  const M = d.mpMemo; if (M && M.t === game.frame && M.s === a.serial && M.h === h.dmg && M.r === r) return M.g; // (both wrappers ask about the same blow)
  const g = mpGain0(a, d, h, r); d.mpMemo = { t: game.frame, s: a.serial, h: h.dmg, r, g }; return g; }
function mpGain0(a, d, h, r) {
  const dmg = (h && h.dmg) || 0, sup = h.superHit || (a.state === 'attack' && a.move && a.move.super), first = d.mpSer !== a.serial; d.mpSer = a.serial;
  if (r === 'hit') return [Math.round(dmg * MP_RULE.hit), sup ? Math.round(dmg * 0.08) : Math.round(dmg * MP_RULE.taken)];
  return [Math.max(1, Math.round(dmg * MP_RULE.blocked)), sup ? Math.max(3, Math.round(dmg * 0.024)) : Math.max(first ? MP_RULE.guardMin : MP_RULE.guardNext, Math.round(dmg * MP_RULE.guard))]; }
