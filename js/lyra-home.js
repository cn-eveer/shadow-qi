'use strict';
/* ================= Lyra's power-up: homing + a field that slows and grounds them (1.7.21, owner) =================
   While her power-up lasts (f.kAwake > 0) and the opponent is within LH_RANGE (300 px since 1.8.7, the ring drawn on the floor; was 410):
   (1) HOMING (automatic, no input): the spell spots of her ground and air moves lock onto where the opponent stands when the move starts
       (the spot slides in to them, never farther than the move's own fixed spot; height follows them, also in the air); Triple Ray, Falling Star,
       Psychic Lift and Spirit Fist aim at them (Lift under them, Falling Star on them); the Crystal Shard steers up/down toward their height in flight.
       The hit box reads the same fields as the drawing, so picture = hit. Outside her range nothing changes (fixed ranges).
   (2) FIELD: the slow-down is the Gravity Field of lyra-style.js (LY_FIELD, widened to 410 px = the same range, LY_FIELD_SLOW 0.5); here only the jump is cut to LH_JUMP x its take-off speed (almost no hop).
   Switch off for measuring: LH_ON = true. */
let LH_ON = true;
const LH_RANGE = 300 /* (1.8.7: was 410; = the ring on the floor) */, LH_JUMP = 0.6, LH_JUMPX = 0.8 /* (1.8.7: 0.3 / 0.6 before) */;
const lyPow = f => LH_ON && f && f.key === 'psychic' && isSpec(f) && f.kAwake > 0 && game.phase === 'fight';
function lyHome(f, o) { o = o || other(f); return lyPow(f) && o && !o.ko && Math.abs(o.x - f.x) <= LH_RANGE; }
const lyField = f => { const L = other(f); return !!(L && L !== f && lyPow(L) && !f.ko && Math.abs(f.x - L.x) <= LY_FIELD); };
{ const base = update; update = function (f, o, inp) {
    const r = base.apply(this, arguments);
  const mv = f.move;
  if (lyPow(f) && f.state === 'attack' && mv && !mv.super && !mv.trap && !mv.grab) {
    const O = other(f), s = f.ch.scale, d = f.facing;
    if (O && Math.abs(O.x - f.x) <= LH_RANGE) {
      if (!mv.lhL) mv.lhL = { dx: Math.max(60, (O.x - f.x) * d / s), dy: O.y - f.y }; // (locked on at the start of the move)
      const L = mv.lhL;
      if (f.mf <= mv.startup + mv.active) {
        if (mv.psyFist && !mv.lySmash) { mv.psyFist = [Math.min(mv.psyFist[0], L.dx), clamp(L.dy + 75, -30, 260), ...mv.psyFist.slice(2)]; }
        if (mv.giantFist) { const gy = mv.lyRise ? mv.giantFist[1] : clamp(L.dy + 75, -30, 260); mv.giantFist = [mv.label === 'Spirit Fist Burst' ? Math.min(L.dx, LH_RANGE) : Math.min(mv.giantFist[0], L.dx), gy, ...mv.giantFist.slice(2)]; }
        if (mv.floorGlyph) mv.floorGlyph = Math.min(mv.floorGlyph, L.dx);
        if (mv.groundBurst) mv.groundBurst = Math.min(mv.groundBurst, L.dx);
      } } }
  for (const p of projs) if (p.type === 'pfist' && p.owner === f && !p.dead && !p.superHit && lyPow(f)) { const O = other(f); if (O && Math.abs(O.x - f.x) <= LH_RANGE) p.vy = clamp((O.y + 75 - p.y) * 0.5, -14, 14); } // (the Crystal Shard steers toward their height)
  return r; }; }
{ const base = startJump; startJump = function (f, inp) { const r = base.apply(this, arguments);
  if (lyField(f) && f.state === 'jump') { f.vy *= LH_JUMP; f.vx *= LH_JUMPX; } // (almost no jumping inside her range)
  return r; }; }
/* (1.7.23, owner: the power-up did not cover her strings, and her normals could not reach the air) Powered, in range, target in the air: her ground
   normals and string steps also open a circle ON the opponent; the box is that circle (drawn and hit together). */
const lyAirAt = (f, mv) => { if (!mv || !(mv.normal || mv.inString) || !(mv.psyFist || mv.floorGlyph || mv.groundBurst)) return null; const O = other(f); return lyHome(f, O) && O.y > 30 ? O : null; };
{ const base = lyraParts; lyraParts = function (f, mv, o) { const out = base.apply(this, arguments), O = lyAirAt(f, mv); if (!O) return out;
  return [...(out || []), { x0: O.x - 40, x1: O.x + 40, y0: O.y + 20, y1: O.y + 150 }]; }; }
{ const base = drawFighter; drawFighter = function (f) { const r = base.apply(this, arguments), mv = f.state === 'attack' && f.move, O = lyAirAt(f, mv);
  if (O && f.mf >= 2 && f.mf <= mv.startup + mv.active) drawTriCircle(O.x, GROUND - O.y - 85, 46, f.mf <= mv.startup ? 0.55 : 1, f.mf * 0.08);
  return r; }; }
