'use strict';
/* ================= Tetsu: carry + WALL SMASH (1.7.15, owner) =================
   Only Tetsu (key 'brawler'). His new air techniques carry a juggled opponent sideways (he flies along with them), and a blow that drives them into
   a wall is a WALL SMASH: they hit the wall (freeze, shake, crack, damage), stick for TW_STICK frames, slide down and drop into a plain standing
   hit-stun of TW_STUN frames, so the combo goes on on the ground.
   The smash is NOT a juggle and NOT a bounce: it adds no juggle hit, no lift (`rises`), no bounce and sets no `mBounced`; the combo's own damage
   scaling is the only thing that carries over. Once per combo (d.twSmashed, cleared when they are free again).
   Carry: tPushPalm 140 px, tRushKick 80 px per kick, tWallPalm 330 px (a wall within that reach = the smash).
   Ground: Iron Elbow (I, I) near a wall (within TW_ELBOW_REACH) also drives them in. Not for any other fighter. */
const TW_DIST = { tPushPalm: 140, tRushKick: 80 }, TW_WALLPALM = 330, TW_ELBOW_REACH = 200, TW_ELBOW_LABEL = 'Iron Elbow';
const TW_SPD = 22, TW_GAP = 56, TW_STICK = 22, TW_SLIDE = 5, TW_STUN = 40, TW_DMG = 45, TW_HOVER = 50;
const twSmashOK = (a, d) => !!(a && d && a.key === 'brawler' && isSpec(a) && !d.twSmashed && d.hp > 0);
function twStartCarry(a, d, dist, smash, ground) {
  const dir = a.facing || 1, wallX = dir > 0 ? WALL_R : WALL_L, room = Math.abs(wallX - d.x);
  const toWall = smash && room <= dist;
  d.twCarry = { a, dir, left: toWall ? room : dist, spd: TW_SPD, gap: Math.max(TW_GAP, Math.abs(d.x - a.x)), smash: toWall, ground: !!ground };
  if (ground || d.y < TW_HOVER) d.y = Math.max(d.y, ground ? TW_HOVER : d.y);
  if (d.state !== 'knock') { setState(d, 'knock'); d.juggle = true; }
  d.vy = 0; d.vx = 0;
}
function twSmashFX(a, d) {
  const x = d.x, y = d.y;
  sfx('hitH'); game.shake = Math.max(game.shake, 12); game.freeze = Math.max(game.freeze, 8);
  popText(x, GROUND - y - 200, L('WALL SMASH!', '壁砕き！'), '255,215,120');
  parts.push({ type: 'ering', x, y: GROUND - y - 60, r: 8, vr: 12, life: 18, max: 18, col: '255,220,150' });
  for (let i = 0; i < 14; i++) parts.push({ type: 'spark', x: x + (d.x < 480 ? -8 : 8), y: GROUND - y - 40 + rnd(-40, 40), vx: rnd(-5, 5) + (d.x < 480 ? 5 : -5), vy: rnd(-6, 2), life: 16, max: 16, col: '255,225,170' });
  for (let i = 0; i < 6; i++) dustAt(x + rnd(-24, 24), true);
  d.hp = Math.max(1, d.hp - TW_DMG); d.flash = 8; // (the smash itself never knocks out: the next blow does)
  if (a) { a.meter = Math.min(a.ch.meterMax || 100, a.meter + TW_DMG * MP_HIT); }
  d.combo = (d.combo || 0) + 1;
}
{ const base = applyHit; applyHit = function (a, d, h) {
  if (d && d.twWall && d.twWall.phase === 'stick') return null; // (stuck on the wall: nothing else lands until they slide down)
  const r = base.apply(this, arguments);
  if (r === 'hit' && h && a && a.key === 'brawler' && isSpec(a) && d) {
    const mv = a.state === 'attack' && a.move, id = mv && mv.id;
    if (id && (TW_DIST[id] || id === 'tWallPalm') && d.y > 0 && twSmashOK(a, d)) twStartCarry(a, d, id === 'tWallPalm' ? TW_WALLPALM : TW_DIST[id], id === 'tWallPalm', false);
    else if (id === 'tWallPalm' && d.y <= 0 && twSmashOK(a, d)) twStartCarry(a, d, TW_WALLPALM, true, true);
    else if (h.label === TW_ELBOW_LABEL && twSmashOK(a, d) && (a.facing > 0 ? WALL_R - d.x : d.x - WALL_L) <= TW_ELBOW_REACH) twStartCarry(a, d, TW_ELBOW_REACH, true, true);
  }
  return r;
}; }
{ const base = update; update = function (f, o, inp) {
  const r = base.apply(this, arguments);
  const c = f.twCarry, w = f.twWall;
  if (c) {
    if (f.state !== 'knock' || f.ko) f.twCarry = null;
    else {
      const st = Math.min(c.spd, c.left); f.x = clamp(f.x + c.dir * st, WALL_L, WALL_R); c.left -= st; f.vx = 0; f.floatT = Math.max(f.floatT || 0, 3);
      if (c.ground) { f.vy = 0; f.y = Math.max(f.y, TW_HOVER); }
      if (c.left <= 0.01) { f.twCarry = null; if (c.smash) { f.twSmashed = true; f.twWall = { phase: 'stick', t: 0, y: f.y, a: c.a, dir: c.dir }; f.x = c.dir > 0 ? WALL_R : WALL_L; twSmashFX(c.a, f); } }
    }
  }
  if (f.twWall) {
    const w2 = f.twWall; f.vx = 0; f.vy = 0; f.floatT = 3;
    if (f.state !== 'knock') f.twWall = null;
    else if (w2.phase === 'stick') { f.y = w2.y; if (++w2.t >= TW_STICK) w2.phase = 'slide'; }
    else { f.y = Math.max(0, f.y - TW_SLIDE); if (f.y <= 0) { f.y = 0; f.twWall = null; f.juggle = false; setState(f, 'hitstun'); f.stun = TW_STUN; f.st = 0; f.vx = 0; f.vy = 0; } }
  }
  // the attacker flies along with the one he carries (the same gap, never through them)
  const oc = o && o.twCarry;
  if (oc && oc.a === f && f.state === 'attack') f.x = clamp(o.x - oc.dir * oc.gap, WALL_L, WALL_R);
  if (f.twSmashed && !f.twCarry && !f.twWall && !['knock', 'hitstun', 'stunned', 'down'].includes(f.state)) f.twSmashed = false;
  return r;
}; }
