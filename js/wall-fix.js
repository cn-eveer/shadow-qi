// At the wall (1.8.8, owner: 'some attacks, specials and supers don't hit properly at the wall ... so it doesn't go over the wall'). WF_ON = false: as before.
// Before: a leaping, diving or running-through attack against a cornered opponent was carried on into the wall, ended on the very same spot as them and struck past them.
// (1) No room behind the opponent (WF_ROOM px): the attack stops WF_GAP px in front of them. (2) A super that fights from both sides: once it has caught them, they are moved WF_SIDE px off the wall, so there is a far side.
const WF_ON = true, WF_ROOM = 56, WF_GAP = 50, WF_SIDE = 52, WF_LV1 = 90, WF_HELD = ['hitstun', 'knock', 'stunned'];
function wallKeep(f, o) {
  const dx = o.x - f.x; if (Math.abs(dx) >= 20 || !f.wfS) f.wfS = Math.sign(dx) || f.wfS || f.facing; // (which side of them he came from)
  const mv = f.state === 'attack' && f.move; if (!mv && f.wfCap && f.wfX != null && (f.x - f.wfX) * f.wfS > 6) f.x = f.wfX; /* (the frame the attack ends: it stays where it was stopped) */ if (f.wfCap !== mv) f.wfCap = null; if (!mv || o.ko || f.hidden) return;
  const s = f.wfS, wall = s > 0 ? WALL_R : WALL_L, room = (wall - o.x) * s;
  if (mv.super && !(mv.lv1 && f.key !== 'miles')) { if (mv.lv1) return; const w = f.x >= WALL_R - 1 ? WALL_R : f.x <= WALL_L + 1 ? WALL_L : null;
    if (w != null && f.hitConnected && WF_HELD.includes(o.state) && Math.abs(o.x - w) < WF_SIDE) { const d = w === WALL_R ? -1 : 1; o.x = w + d * WF_SIDE; f.wfS = d; if (f.facing !== d) { f.facing = d; if (f.kDir) f.kDir = d; if (mv.kDir) mv.kDir = d; } }
    return; }
  if (mv.id === 'tornado' && f.hitConnected && f.lastResult === 'hit' && WF_HELD.includes(o.state) && room >= 0 && room <= WF_ROOM) { // (Tetsu's Lariat spins right through them for its second blow: there is room for that at the wall too)
    f.x = clamp(f.x + s * 14, WALL_L, WALL_R); if (room < 38) o.x = wall - s * 38; const d = Math.sign(o.x - f.x); if (d) f.facing = d; return; }
  if (mv.grab || mv.kGrab || mv.id === 'swordSlash' /* (Dog Cross Fang cuts straight through: it lands at the wall as it is) */ || room < 0 || room > (mv.lv1 ? WF_LV1 : WF_ROOM) || ['down', 'getup', 'roll'].includes(o.state)) return;
  const most = o.x - s * (mv.lv1 ? WF_LV1 : WF_GAP); if ((f.x - most) * s > 0 && (f.x - (f.wfX == null ? f.x : f.wfX)) * s > 0) { f.x = (most - f.wfX) * s > 0 ? most : f.wfX; f.wfCap = mv; }
}
if (WF_ON) {
  { const base = pushApart; pushApart = function (a, b) { wallKeep(a, b); wallKeep(b, a); a.wfX = a.x; b.wfX = b.x; return base.apply(this, arguments); }; }
  // (3) A hit on somebody at the wall slides the attacker back instead of them. A follow-up on that opponent while they still reel ends the slide: it used to carry the next attack out of its reach.
  { const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments), o = f && other(f); if (o && f.kb && WF_HELD.includes(o.state)) f.kb = 0; return r; }; }
  { const base = resetFighter; resetFighter = function (f) { const r = base.apply(this, arguments); if (f) f.wfS = f.wfX = f.wfCap = null; return r; }; }
}
