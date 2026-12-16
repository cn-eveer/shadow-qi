'use strict';
/* ================= Jesse and Lyra: 6 more recovery, 6 more minus on guard (1.7.14, owner) =================
   Every damaging move of the two (normals, every step of a string, techniques) recovers JL_REC frames longer, on a whiff, a guard and a hit, and where a guard
   number is declared it is JL_REC worse. The guard and hit numbers of both are counted from when they can act again, so the minus follows the longer recovery;
   and the move plays out all of its active frames and its recovery (fixAdv / the string rules), never cut short. Supers, traps (no damage of their own) and
   air moves are left as they are. Loaded after the frame data (frame-171.js) and the two fighters' own files, so it sees the final numbers. */
const JL_REC = 6;
const LY_NORMAL_MEI = { 'Ripple': { rec: 4, near: 6, far: 9 }, 'Floor Glyph': { rec: 6, near: 6, far: 9 }, 'Crouch Floor Glyph': { rec: 8, near: 6, far: 12 } }; // Lyra's U, J, ↓J: recovery as Mei's Staff Tap 4 / Butt Strike 6 / Low Butt Strike 8; guard minus 6 up close (Mei: -5/-6 -> floor 6) to 9/9/12 at the far end (Mei's ↓J -12)
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.state === 'attack' ? f.move : null;
  if (m && !m.jlRec && (f.key === 'gunman' || f.key === 'psychic') && isSpec(f) && !m.super && !m.air && !m.untilLand && !m.trap && m.startup < 900 && (m.dmg || m.normal || m.inString || m.kSpec === false)) {
    if (f.key === 'psychic' && LY_NORMAL_MEI[m.label]) { // 1.7.14 (owner: Lyra's U and J are as quick to recover as Mei's, and the closer they are the less the minus): no +6 for these
      const q = LY_NORMAL_MEI[m.label]; m.jlRec = true; m.recovery = q.rec; m.lyMinus = q; m.blockAdv = m.advBlock = -q.near;
      if (m.f171t) { m.f171t = { ...m.f171t, rec: q.rec + 1, blk: -q.near }; f.lastF171t = m.f171t; }
      const own = m.onFrame; m.onFrame = function (f2, o2, mf) { if (own) own.apply(this, arguments); const mm = f2.move;
        if (mm === m && o2 && mf <= m.startup + m.active) { const d = Math.abs(o2.x - f2.x), t = clamp((d - 80) / 100, 0, 1), v = -Math.round(q.near + (q.far - q.near) * t); m.blockAdv = m.advBlock = v; if (m.f171t) { m.f171t.blk = v; f2.lastF171t = m.f171t; } } }; // (6 at 80 px or closer, q.far at 180 px and more)
    } else {
    m.jlRec = true; m.recovery = (m.recovery || 0) + JL_REC;
    if (typeof m.blockAdv === 'number') m.blockAdv -= JL_REC; if (typeof m.advBlock === 'number') m.advBlock -= JL_REC;
    if (m.f171t && typeof m.f171t.blk === 'number') { m.f171t = { ...m.f171t, blk: m.f171t.blk - JL_REC }; f.lastF171t = m.f171t; } } } // (frame-171 sets the guarder's stun from its own target numbers: the shots that outlive the move too)
  if (m && m.jlRec && typeof SPEC_SHOT !== 'undefined' && SPEC_SHOT[m.label] && typeof SPEC_SHOT[m.label].blk === 'number' && !SPEC_SHOT[m.label].jl) { SPEC_SHOT[m.label].blk -= JL_REC; SPEC_SHOT[m.label].jl = true; } // (a shot is counted by its own table too: Jump Shot, Bank Shot ...)
  return r; }; }
