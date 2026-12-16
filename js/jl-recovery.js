'use strict';
/* ================= Jesse and Lyra: 6 more recovery, 6 more minus on guard (1.7.14, owner) =================
   Every damaging move of the two (normals, every step of a string, techniques) recovers JL_REC frames longer, on a whiff, a guard and a hit, and where a guard
   number is declared it is JL_REC worse. The guard and hit numbers of both are counted from when they can act again, so the minus follows the longer recovery;
   and the move plays out all of its active frames and its recovery (fixAdv / the string rules), never cut short. Supers, traps (no damage of their own) and
   air moves are left as they are. Loaded after the frame data (frame-171.js) and the two fighters' own files, so it sees the final numbers. */
const JL_REC = 6;
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.state === 'attack' ? f.move : null;
  if (m && !m.jlRec && (f.key === 'gunman' || f.key === 'psychic') && isSpec(f) && !m.super && !m.air && !m.untilLand && !m.trap && m.startup < 900 && (m.dmg || m.normal || m.inString || m.kSpec === false)) {
    m.jlRec = true; m.recovery = (m.recovery || 0) + JL_REC;
    if (typeof m.blockAdv === 'number') m.blockAdv -= JL_REC; if (typeof m.advBlock === 'number') m.advBlock -= JL_REC;
    if (m.f171t && typeof m.f171t.blk === 'number') { m.f171t = { ...m.f171t, blk: m.f171t.blk - JL_REC }; f.lastF171t = m.f171t; } } // (frame-171 sets the guarder's stun from its own target numbers: the shots that outlive the move too)
  if (m && m.jlRec && typeof SPEC_SHOT !== 'undefined' && SPEC_SHOT[m.label] && typeof SPEC_SHOT[m.label].blk === 'number' && !SPEC_SHOT[m.label].jl) { SPEC_SHOT[m.label].blk -= JL_REC; SPEC_SHOT[m.label].jl = true; } // (a shot is counted by its own table too: Jump Shot, Bank Shot ...)
  return r; }; }
