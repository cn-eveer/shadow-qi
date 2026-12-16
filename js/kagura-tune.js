'use strict';
/* ================= Kagura tuning (1.7.16, owner: 'pushes too much on normals, too much recovery and minus, faster start, steps forward on every string hit') =================
   KG_TUNE: label -> [start-up, recovery, guard minus] (final numbers, set by a startMove wrapper after frame-limits like tanaka-modes.js).
   KG_STEP: every ground string step moves her forward KG_STEP_PX px over its first KG_STEP_F frames (not into the opponent: stops KG_STEP_GAP px short).
   The normal push is lowered in normal-push.js (NORMAL_PUSH.kagu). KG_ON = false to measure without it. */
let KG_ON = true;
const KG_TUNE = {
  'Kesa Cut': [10, 12, -8], 'Body Reap': [10, 12, -6], 'Rising Wind': [12, 16, -10], 'Grass Reap': [10, 12, -6],
  'Second Form: Drawn Fire': [16, 20, -10], 'Third Form: Layered Flames': [16, 20, -12], 'Fourth Form: Creeping Fire': [16, 18, -8], 'Fifth Form: Fire Pillar': [16, 22, -14],
  'First Form: Running Bonfire': [16, 18, -6], 'Seventh Form: Bonfire Moon': [16, 20, -12], 'Eighth Form: Lingering Ember': [16, 18, -10], 'Ninth Form: Leaping Spark': [20, 22, -14]
};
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
  return r; }; }
