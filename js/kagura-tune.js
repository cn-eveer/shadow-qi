'use strict';
/* ================= Kagura tuning (1.7.16, owner: 'pushes too much on normals, too much recovery and minus, faster start, steps forward on every string hit') =================
   KG_TUNE: label -> [start-up, recovery, guard minus] (final numbers, set by a startMove wrapper after frame-limits like tanaka-modes.js).
   KG_STEP: every ground string step moves her forward KG_STEP_PX px over its first KG_STEP_F frames (not into the opponent: stops KG_STEP_GAP px short).
   The normal push is lowered in normal-push.js (NORMAL_PUSH.kagu). KG_ON = false to measure without it. */
let KG_ON = true;
const KG_TUNE = {
  'Kesa Cut': [10, 12, -8], 'Body Reap': [10, 12, -6], 'Rising Wind': [12, 16, -10], 'Grass Reap': [10, 12, -6],
  'Second Form: Drawn Fire': [16, 20, -10], 'Third Form: Layered Flames': [16, 20, -12], 'Fourth Form: Creeping Fire': [16, 18, -8], 'Fifth Form: Fire Pillar': [16, 22, -14],
  'First Form: Running Bonfire': [16, 18, -6], 'Seventh Form: Bonfire Moon': [16, 20, -12], 'Ninth Form: Leaping Spark': [20, 22, -14]
};
const KG_AUTO_MIN = 130, KG_AUTO_MAX = 250, KG_AUTO_PX = 110, KG_AUTO_F = 9;
const KG_STEP_PX = 40, KG_STEP_F = 6, KG_STEP_GAP = 70;
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.key === 'kagu' && f.state === 'attack' ? f.move : null;
  if (!KG_ON || !m || m.kgDone || m.super || m.air) return r;
  m.kgDone = true;
  const row = KG_TUNE[m.label];
  if (row) { const [su, rc, blk] = row;
    const cur = f.pre + (m.hitbox && m.hitFrom != null ? m.hitFrom : m.startup) + 1; let d = su - cur;
    if (d > 0) { f.pre += d; m.flPre = (m.flPre || 0) + d; } else if (d < 0) { const x = Math.min(f.pre, -d); f.pre -= x; d += x; if (d < 0) { m.startup = Math.max(1, m.startup + d); if (m.hitFrom != null) m.hitFrom = Math.max(0, m.hitFrom + d); } }
    if (m.preTotal != null) m.preTotal = f.pre;
    m.recovery = rc; m.noFloor = true; m.blockAdv = m.advBlock = blk;
    const t = { ...(m.f171t || {}), blk }; m.f171t = t; f.lastF171t = t;
    if (typeof flFd === 'function') flFd(f, m); }
  if (m.inString && f.y <= 0) { const of = m.onFrame, ox = f.x; m.onFrame = function (f2, o2, mf) { if (of) of.apply(this, arguments);
    if (mf >= 1 && mf <= KG_STEP_F && f2.y <= 0 && !m.kgStopped) { const gap = Math.abs(o2.x - f2.x); if (gap > KG_STEP_GAP) { const px = Math.min(KG_STEP_PX / KG_STEP_F, gap - KG_STEP_GAP); f2.x += f2.facing * px; if (typeof WALL_L !== 'undefined') f2.x = Math.max(WALL_L, Math.min(WALL_R, f2.x)); } } }; }
  // auto dash (owner: 'dash forward if the opponent is close but a bit far'): a ground normal started with the gap in [KG_AUTO_MIN, KG_AUTO_MAX] closes in
  // during its start-up (up to KG_AUTO_PX in all, stopping KG_STEP_GAP short), so the blow reaches. Nearer or farther: no movement.
  if (m.normal && !m.inString && f.y <= 0 && !m.kgAuto) { const o0 = typeof other === 'function' ? other(f) : null, gap0 = o0 ? Math.abs(o0.x - f.x) : 0;
    if (o0 && gap0 >= KG_AUTO_MIN && gap0 <= KG_AUTO_MAX && !['knock', 'down'].includes(o0.state)) { m.kgAuto = true; const of2 = m.onFrame; m.onFrame = function (f2, o2, mf) { if (of2) of2.apply(this, arguments);
      if (mf >= 1 && mf <= KG_AUTO_F && f2.y <= 0) { const gap = Math.abs(o2.x - f2.x); if (gap > KG_STEP_GAP) { f2.x += f2.facing * Math.min(KG_AUTO_PX / KG_AUTO_F, gap - KG_STEP_GAP); if (typeof WALL_L !== 'undefined') f2.x = Math.max(WALL_L, Math.min(WALL_R, f2.x)); } } }; } }
  return r; }; }

/* ===== ← ← + J  Eighth Form: Chasing Ember (1.7.16, owner: 'dash forward; if he is hit in the active frames he hits back, +12 on hit, only a counter, not against lows') =====
   A parry (kgChase, from the 5th frame for 22F) that runs forward 8 px/F for 14F (about 112 px, stops KG_CHASE_GAP short). A non-low blow that lands in the window is answered by the
   counter (kgChaseHit, unblockable, 52 damage) which leaves +12 on hit. Lows go through (noLowParry in applyHit); projectiles are not parried. A whiff is the full 5+22+28F. */
const KG_CHASE_SPEED = 8, KG_CHASE_F = 14, KG_CHASE_GAP = 70, KG_CHASE_HIT = 12;
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.key === 'kagu' && f.state === 'attack' ? f.move : null;
  if (!KG_ON || !m || m.kgChaseDone || (m.id !== 'kgChase' && m.id !== 'kgChaseHit')) return r;
  m.kgChaseDone = true;
  if (m.id === 'kgChase') { m.noLowParry = true; m.noProjParry = true; m.noFloor = true;
    const of = m.onFrame; m.onFrame = function (f2, o2, mf) { if (of) of.apply(this, arguments);
      if (mf >= 1 && mf <= KG_CHASE_F && f2.y <= 0) { const gap = Math.abs(o2.x - f2.x); if (gap > KG_CHASE_GAP) { f2.x += f2.facing * Math.min(KG_CHASE_SPEED, gap - KG_CHASE_GAP); if (typeof WALL_L !== 'undefined') f2.x = Math.max(WALL_L, Math.min(WALL_R, f2.x)); } } }; }
  else { m.noFloor = true; m.kd = false; m.specHit = KG_CHASE_HIT; const t = { ...(m.f171t || {}), hit: KG_CHASE_HIT }; m.f171t = t; f.lastF171t = t; }
  return r; }; }
