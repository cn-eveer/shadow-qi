'use strict';
/* ================= Rushes that fall short really stop short (1.8.6; owner: 'if the opponent is far the animation still goes to the opponent') =================
   These ran on after their hit window had closed and ended up touching somebody they could no longer hit. [longest run in px that can still hit]; a run that has touched nobody ends there. */
const FSH_ON = true, FSH_RUN = { tDrivePalm: 200, shoulder: 108, alRampart: 255, plRampart: 255, koLeap: 185 };
{ const base = startMove; startMove = function (f) { const x = f && f.x, r = base.apply(this, arguments), m = f && f.move; if (FSH_ON && m && FSH_RUN[m.id] && !m.super) m.fsX = x; return r; }; }
{ const base = update; update = function (f) { const x = f && f.x, r = base.apply(this, arguments), m = f && f.state === 'attack' && f.move;
  if (m && m.fsX != null && !f.hitConnected && !f.lastResult) { const n = FSH_RUN[m.id], go = (f.x - m.fsX) * f.facing; if (go > n && (f.x - x) * f.facing > 0) { f.x = Math.abs(x - m.fsX) > n ? x : m.fsX + f.facing * n; if (f.vx * f.facing > 0) f.vx = 0; } }
  return r; }; }
