'use strict';
/* ================= Lyra: homing at two ranges, bigger spells (1.8.4, owner) =================
   Her spells used to land at one fixed spot, so I, K, ↓I and ↓K could not touch anyone closer than 250-300 px. Now, on an opponent who stands on the floor, the spell follows
   them through its start-up and stays where it is once it comes out (a jump gets away; a far one also misses someone who dashes):
     SHORT (LN_SHORT): U, J, ↓U, ↓J and every step of their strings    - a quarter of the playable stage (219 px, owner)
     FAR   (LN_FAR):   I, K, ↓I, ↓K, the I / K string finishers, → → + I - half the playable stage (438 px, owner); I, K, ↓I, ↓K only from 220 px on (LN_NEAR_X)
   The limit is where the spell can HIT, not only where it homes: out of range it opens LN_EDGE / LN_EDGE_FAR short of the limit (the width of its box and a body), so nothing beyond the limit is hit. In a juggle and while powered up (js/lyra-home.js) the older rules hold.
   BIGGER: the circles are drawn and hit LN_BIG times larger (the box share of the drawing, LY_BOX in js/hits.js, went from 0.52 to 0.6).
   Loaded last. LN_ON = false to measure without it. */
let LN_ON = true;
const LN_SHORT = 219, LN_FAR = 438, LN_EDGE = 124, LN_EDGE_FAR = 200, LN_BIG = 1.3, LN_MIN = 60;
const LN_SLOW_FROM = 300, LN_SLOW_PX = 15; // (a far cast takes longer: +1F per 15 px beyond 300 px, so +9F at 438)
const LN_LOCK = 14; // (beyond 300 px the spot is fixed this many frames before the blow: a dash gets out of it, a walk does not)
const LN_DMG = 0.8; // (I, K, ↓I, ↓K, → → + I: these numbers were high because the spells could not reach anyone close)
const LN_NEAR_X = { 'Glyph Burst': 272, 'Gravity Well': 264, 'Ground Burst': 304, 'Glyph Trip': 304 }; // (I, K, ↓I, ↓K never open closer than this, owner: no homing on a close opponent. The spot is where the edge of the spell reaches back to 220 px: anyone nearer is U / J's to hit. Not in strings or powered up)
function lnMin(f, o, mv) { return mv.normal && !mv.inString && LN_NEAR_X[mv.label] && !(typeof lyHome === 'function' && lyHome(f, o)) ? LN_NEAR_X[mv.label] : LN_MIN; }
const LN_FAR_L = ['Glyph Burst', 'Gravity Well', 'Ground Burst', 'Glyph Trip', 'Starburst'];
function lnRange(mv) { return mv && (mv.normal || mv.inString) && !mv.air && !mv.super && !mv.jug && !mv.lyRoute && (mv.psyFist || mv.floorGlyph || mv.groundBurst) ? (LN_FAR_L.includes(mv.label) ? LN_FAR : LN_SHORT) : 0; }
const lnFloor = o => !!o && !o.ko && o.y <= 12 && o.state !== 'knock';
// the string finishers and Falling Star ask for a spot directly: them, if they stand within the far range
function lnSpot(f, o) { if (!LN_ON || !f || f.key !== 'psychic' || !lnFloor(o)) return null; const g = (o.x - f.x) * f.facing; return g >= 0 && g <= LN_FAR ? o.x : null; }
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments), m = f && f.key === 'psychic' && f.state === 'attack' ? f.move : null;
  if (LN_ON && m && !m.lnBig && lnRange(m)) { m.lnBig = LN_BIG; m.lnX0 = f.x; if (m.psyFist) m.psyFist = [m.psyFist[0], m.psyFist[1], (m.psyFist[2] || 1) * LN_BIG, ...m.psyFist.slice(3)]; }
  const o = m && LN_ON ? other(f) : null;
  if (o && !m.lnSlow && m.normal && !m.inString && lnRange(m) === LN_FAR && lnFloor(o) && !['hitstun', 'stunned'].includes(o.state)) { m.lnSlow = true;
    const n = Math.round(Math.max(0, Math.min(LN_FAR, (o.x - f.x) * f.facing) - LN_SLOW_FROM) / LN_SLOW_PX);
    if (n > 0) { f.pre = (f.pre || 0) + n; if (m.preTotal != null) m.preTotal = f.pre; if (typeof flFd === 'function') flFd(f, m); } }
  return r; }; }
let LN_STAR_X = 308; // (Falling Star, owner: far only as well. It drops no closer than this, so its edge reaches back to about 220 px)
function lnStar(f, o) { const x = lnSpot(f, o); return x == null ? null : lyWallX(f.x + f.facing * Math.max(LN_STAR_X, (x - f.x) * f.facing)); }
// the spell opens on Hohen's golem when it stands between them (js/golem-crumble.js: her spells break it)
function lnAt(f, o) { const x = typeof gcAt === 'function' ? gcAt(o) : null; return x != null && (x - f.x) * f.facing > 0 && (o.x - x) * f.facing > 0 ? x : o.x; }
{ const base = dmgTune, L = ['Glyph Burst', 'Gravity Well', 'Ground Burst', 'Glyph Trip', 'Falling Star']; dmgTune = function (a, h, dmg) { const r = base.apply(this, arguments);
  return LN_ON && a.key === 'psychic' && L.includes(h.label) && !h.lyRoute && r > 0 ? Math.max(1, Math.round(r * LN_DMG)) : r; }; }
{ const base = update; update = function (f, o) { const r = base.apply(this, arguments);
  const mv = LN_ON && f && f.key === 'psychic' && f.state === 'attack' ? f.move : null, R = mv ? lnRange(mv) : 0;
  if (R && o && lnFloor(o)) { const s = f.ch.scale;
    if (mv.startup - f.mf + (f.pre || 0) >= (R === LN_FAR && mv.normal && !mv.inString && Math.abs(o.x - f.x) > LN_SLOW_FROM ? LN_LOCK : 0) || mv.lnX == null) { const g = (lnAt(f, o) - f.x) * f.facing; mv.lnX = (g > R - Math.max(0, (f.x - (mv.lnX0 == null ? f.x : mv.lnX0)) * f.facing) ? /* (her own slide in the start-up counts) */ R - (R === LN_FAR ? LN_EDGE_FAR : LN_EDGE) : Math.max(g, lnMin(f, o, mv))) / s; }
    mv.lyNear = true; // (the box is centred on the circle)
    if (f.mf <= mv.startup + (mv.active || 0)) { if (mv.psyFist) mv.psyFist = [mv.lnX, ...mv.psyFist.slice(1)]; if (mv.floorGlyph) mv.floorGlyph = mv.lnX; if (mv.groundBurst) mv.groundBurst = mv.lnX; } }
  return r; }; }
// U, J, ↓U, ↓J hit on frame 6 (was 11, owner: faster): her only close normals now. The start-up is undone below the 10F floor of js/frame-limits.js; active, recovery and advantage stay. Later string steps, the route and juggles keep their frames
const LN_FAST_SU = 4, LN_FAST_L = ['Ripple', 'Floor Glyph', 'Crouch Floor Glyph'];
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments), m = f && f.key === 'psychic' && f.state === 'attack' ? f.move : null;
  if (LN_ON && m && !m.lnFast && m.normal && !m.inString && LN_FAST_L.includes(m.label) && lnRange(m)) { m.lnFast = true; f.pre = 0; m.preTotal = 0; m.startup = Math.min(m.startup, LN_FAST_SU); if (typeof flFd === 'function') flFd(f, m); }
  return r; }; }
