'use strict';
/* ================= Close-range dashes, part 2 (1.7.19, owner: 'yes fix them all') =================
   The first rule (close-dash.js) only stopped a step while the bodies were inside 46 px, but most fighters' body boxes already touch
   at about 100 px (their limb-based body, specMin), so these moves still ran 13-56 px forward from point-blank range.
   For the moves in CD2_IDS: at the move's first frame the room in front is measured (gap minus the touching distance of the two bodies);
   the user never travels further forward than that room until the blow has connected. Touching = no forward movement at all; a little
   further away = only the step that fits. Air arcs, vanishes and blinks are capped the same way (the x only; heights stay).
   CD2_ON = false switches it off. */
let CD2_ON = true;
let CD2_DD_K = 0.6, CD2_DD_NEAR = 100, CD2_DD_HMIN = 120, CD2_FIST_NEAR = 200, CD2_FIST_Y = 80;
const CD2_SLACK = 4, CD2_IDS = { brawler: ['meteorFist', 'shoulder', 'stomp'], ninja: ['teleKick'], staff: ['cloudLeap'], psychic: ['forceWave'],
  alchemist: ['alElbow', 'alBedrock'], tamer: ['urDrop'] };
function cd2Touch(f, o) { // the gap at which the two bodies touch, as the push-apart rule sees it
  const sd = Math.sign(o.x - f.x) || f.facing || 1;
  try { if (typeof specPair === 'function' && specPair(f, o)) return sd > 0 ? specMin(f, o, 1) : specMin(o, f, 1); } catch (e) { }
  return pushMin(f, o);
}
{ const base = update; update = function (f, o) {
  const gm = f && f.state === 'attack' && f.move && f.move.giantFist && f.move.gfSweep ? f.move : null, gx0 = gm ? gm.giantFist[0] : null;
  const r = base.apply(this, arguments);
  if (gm && f.move === gm) gm.gfPrevGx = gx0;
  if (!CD2_ON || !f || !o || f.state !== 'attack' || !f.move) return r;
  const mv = f.move, ids = CD2_IDS[f.key];
  if (!ids || !ids.includes(mv.id) || mv.super) return r;
  if (mv.cd2 == null) { // first frame we see: the room in front (measured before this frame's own step is counted)
    const x0 = f.cd2PrevX != null ? f.cd2PrevX : f.x, dir = Math.sign(o.x - x0) || f.facing || 1;
    const lying = ['knock', 'down', 'getup', 'roll', 'broll', 'ko', 'caught'].includes(o.state) || o.y > 8;
    mv.cd2 = lying ? { off: true } : { x0, dir, room: Math.max(0, Math.abs(o.x - x0) - (f.cd2Touch0 != null ? f.cd2Touch0 : cd2Touch(f, o)) + CD2_SLACK) };
  }
  const c = mv.cd2;
  if (mv.id === 'teleKick') { if (!c.off && mv.tD != null && !mv.cd2tD) { mv.tD = Math.min(mv.tD, c.room); mv.cd2tD = true; }
    if (!c.off && f.tele && !mv.cd2tele && c.room < CD2_DD_NEAR) { mv.cd2tele = true; const t = f.tele, lim = c.x0 + c.dir * c.room; // (the dive: never further forward than the room in front; from point-blank it drops straight down, from lower up so it lands on time)
      if ((t.x2 - lim) * c.dir > 0) { const over = (t.x2 - lim) * c.dir; t.x2 = lim; if ((t.x1 - lim) * c.dir > 0) t.x1 = lim; t.h = Math.max(CD2_DD_HMIN, t.h - over * CD2_DD_K); f.x = t.x1; f.y = t.h; } }
    return r; }
  if (mv.id === 'forceWave' && !mv.cd2fist && mv.giantFist && !c.off) { mv.cd2fist = true; if (Math.abs(o.x - c.x0) < CD2_FIST_NEAR) { mv.giantFist[1] = CD2_FIST_Y; mv.gfSweep = true; } } // (Spirit Fist from up close: the fist flies at body height, so a crouching body is hit like by any body-height blow)
  if (!c.off && !f.hitConnected && !f.lastResult) {
    const fw = (f.x - c.x0) * c.dir;
    if (fw > c.room) { f.x = c.x0 + c.dir * c.room; if (f.vx * c.dir > 0) f.vx = 0; }
  }
  return r; }; }
{ const base = startMove; startMove = function (f) { if (f) { f.cd2PrevX = f.x; try { const o = other(f); f.cd2Touch0 = o ? cd2Touch(f, o) : null; } catch (e) { f.cd2Touch0 = null; } } return base.apply(this, arguments); }; } // (the bodies' touching gap BEFORE the move's pose changes it: an attack pose shrinks the limb body)
function cd2Spent(f) { const c = f && f.move && f.move.cd2; return !!(CD2_ON && c && !c.off && (f.x - c.x0) * c.dir >= c.room - 0.5); } // (the room in front is used up: a charge that waits to reach them stops waiting)
