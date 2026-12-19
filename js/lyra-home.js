'use strict';
/* ================= Lyra's power-up: homing + a field that slows and grounds them (1.7.21, owner) =================
   While her power-up lasts (f.kAwake > 0) and the opponent is within LH_RANGE (410 px = her farthest reach):
   (1) HOMING (automatic, no input): the spell spots of her ground and air moves lock onto where the opponent stands when the move starts
       (the spot slides in to them, never farther than the move's own fixed spot; height follows them, also in the air); Triple Ray, Falling Star,
       Psychic Lift and Spirit Fist aim at them (Lift under them, Falling Star on them); the Crystal Shard steers up/down toward their height in flight.
       The hit box reads the same fields as the drawing, so picture = hit. Outside her range nothing changes (fixed ranges).
   (2) FIELD: the opponent inside that range walks and dashes at LH_SLOW x speed and a jump is cut to LH_JUMP x its take-off speed (almost no hop).
   Switch off for measuring: LH_ON = true. */
let LH_ON = true;
const LH_RANGE = 410, LH_SLOW = 0.5, LH_JUMP = 0.3, LH_JUMPX = 0.6;
const lyPow = f => LH_ON && f && f.key === 'psychic' && isSpec(f) && f.kAwake > 0 && game.phase === 'fight';
function lyHome(f, o) { o = o || other(f); return lyPow(f) && o && !o.ko && Math.abs(o.x - f.x) <= LH_RANGE; }
const lyField = f => { const L = other(f); return !!(L && L !== f && lyPow(L) && !f.ko && Math.abs(f.x - L.x) <= LH_RANGE); };
{ const base = update; update = function (f, o, inp) {
  const field = lyField(f) && f.y <= 0 && ['walk', 'dash', 'bdash', 'stand', 'guard', 'crouch'].includes(f.state), x0 = f.x;
  const r = base.apply(this, arguments);
  if (field && f.y <= 0 && ['walk', 'dash', 'bdash'].includes(f.state)) f.x = x0 + (f.x - x0) * LH_SLOW; // (slowed inside her range)
  const mv = f.move;
  if (lyPow(f) && f.state === 'attack' && mv && !mv.super && !mv.trap && !mv.grab) {
    const O = other(f), s = f.ch.scale, d = f.facing;
    if (O && Math.abs(O.x - f.x) <= LH_RANGE) {
      if (!mv.lhL) mv.lhL = { dx: Math.max(60, (O.x - f.x) * d / s), dy: O.y - f.y }; // (locked on at the start of the move)
      const L = mv.lhL;
      if (f.mf <= mv.startup + mv.active) {
        if (mv.psyFist && !mv.lySmash) { mv.psyFist = [Math.min(mv.psyFist[0], L.dx), clamp(L.dy + 75, -30, 260), ...mv.psyFist.slice(2)]; }
        if (mv.giantFist) { const gy = mv.lyRise ? mv.giantFist[1] : clamp(L.dy + 75, -30, 260); mv.giantFist = [Math.min(mv.giantFist[0], L.dx), gy, ...mv.giantFist.slice(2)]; }
        if (mv.floorGlyph) mv.floorGlyph = Math.min(mv.floorGlyph, L.dx);
        if (mv.groundBurst) mv.groundBurst = Math.min(mv.groundBurst, L.dx);
      } } }
  for (const p of projs) if (p.type === 'pfist' && p.owner === f && !p.dead && !p.superHit && lyPow(f)) { const O = other(f); if (O && Math.abs(O.x - f.x) <= LH_RANGE) p.vy = clamp((O.y + 75 - p.y) * 0.5, -14, 14); } // (the Crystal Shard steers toward their height)
  return r; }; }
{ const base = startJump; startJump = function (f, inp) { const r = base.apply(this, arguments);
  if (lyField(f) && f.state === 'jump') { f.vy *= LH_JUMP; f.vx *= LH_JUMPX; } // (almost no jumping inside her range)
  return r; }; }
