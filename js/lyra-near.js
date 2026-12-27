'use strict';
/* ================= Lyra: homing at two ranges, bigger spells (1.8.4, owner) =================
   Her spells used to land at one fixed spot, so I, K, ↓I and ↓K could not touch anyone closer than 250-300 px. Now, on an opponent who stands on the floor, the spell follows
   them through its start-up and stays where it is once it comes out (a jump gets away; a far one also misses someone who dashes):
     SHORT (LN_SHORT): U, J, ↓U, ↓J and every step of their strings    - at most half the playable stage (438 px)
     FAR   (LN_FAR):   I, K, ↓I, ↓K, the I / K string finishers, → → + I - at most the playable stage (876 px)
   Out of range the spell lands at that range (never further). In a juggle and while powered up (js/lyra-home.js) the older rules hold.
   BIGGER: the circles are drawn and hit LN_BIG times larger (the box share of the drawing, LY_BOX in js/hits.js, went from 0.52 to 0.6).
   Loaded last. LN_ON = false to measure without it. */
let LN_ON = true;
const LN_SHORT = 320, LN_FAR = 600, LN_BIG = 1.3, LN_MIN = 60;
const LN_SLOW_FROM = 300, LN_SLOW_PX = 15; // (a far cast takes longer: +1F per 15 px beyond 300 px, so +20F at 600)
const LN_LOCK = 14; // (beyond 300 px the spot is fixed this many frames before the blow: a dash gets out of it, a walk does not)
const LN_DMG = 0.8; // (I, K, ↓I, ↓K, → → + I: these numbers were high because the spells could not reach anyone close)
const LN_FAR_L = ['Glyph Burst', 'Gravity Well', 'Ground Burst', 'Glyph Trip', 'Starburst'];
function lnRange(mv) { return mv && (mv.normal || mv.inString) && !mv.air && !mv.super && !mv.jug && !mv.lyRoute && (mv.psyFist || mv.floorGlyph || mv.groundBurst) ? (LN_FAR_L.includes(mv.label) ? LN_FAR : LN_SHORT) : 0; }
const lnFloor = o => !!o && !o.ko && o.y <= 12 && o.state !== 'knock';
// the string finishers and Falling Star ask for a spot directly: them, if they stand within the far range
function lnSpot(f, o) { if (!LN_ON || !f || f.key !== 'psychic' || !lnFloor(o)) return null; const g = (o.x - f.x) * f.facing; return g >= 0 && g <= LN_FAR ? o.x : null; }
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments), m = f && f.key === 'psychic' && f.state === 'attack' ? f.move : null;
  if (LN_ON && m && !m.lnBig && lnRange(m)) { m.lnBig = LN_BIG; if (m.psyFist) m.psyFist = [m.psyFist[0], m.psyFist[1], (m.psyFist[2] || 1) * LN_BIG, ...m.psyFist.slice(3)]; }
  const o = m && LN_ON ? other(f) : null;
  if (o && !m.lnSlow && m.normal && !m.inString && lnRange(m) === LN_FAR && lnFloor(o) && !['hitstun', 'stunned'].includes(o.state)) { m.lnSlow = true;
    const n = Math.round(Math.max(0, Math.min(LN_FAR, (o.x - f.x) * f.facing) - LN_SLOW_FROM) / LN_SLOW_PX);
    if (n > 0) { f.pre = (f.pre || 0) + n; if (m.preTotal != null) m.preTotal = f.pre; if (typeof flFd === 'function') flFd(f, m); } }
  return r; }; }
{ const base = dmgTune, L = ['Glyph Burst', 'Gravity Well', 'Ground Burst', 'Glyph Trip', 'Falling Star']; dmgTune = function (a, h, dmg) { const r = base.apply(this, arguments);
  return LN_ON && a.key === 'psychic' && L.includes(h.label) && !h.lyRoute && r > 0 ? Math.max(1, Math.round(r * LN_DMG)) : r; }; }
{ const base = update; update = function (f, o) { const r = base.apply(this, arguments);
  const mv = LN_ON && f && f.key === 'psychic' && f.state === 'attack' ? f.move : null, R = mv ? lnRange(mv) : 0;
  if (R && o && lnFloor(o)) { const s = f.ch.scale;
    if (mv.startup - f.mf + (f.pre || 0) >= (R === LN_FAR && mv.normal && !mv.inString && Math.abs(o.x - f.x) > LN_SLOW_FROM ? LN_LOCK : 0) || mv.lnX == null) mv.lnX = clamp((o.x - f.x) * f.facing, LN_MIN, R) / s;
    mv.lyNear = true; // (the box is centred on the circle)
    if (f.mf <= mv.startup + (mv.active || 0)) { if (mv.psyFist) mv.psyFist = [mv.lnX, ...mv.psyFist.slice(1)]; if (mv.floorGlyph) mv.floorGlyph = mv.lnX; if (mv.groundBurst) mv.groundBurst = mv.lnX; } }
  return r; }; }
