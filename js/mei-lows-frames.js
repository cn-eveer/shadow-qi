'use strict';
/* Mei's low pair, frames (1.7.16, owner: 'down J is not useful: make the old down K the down J and a down K with longer reach, longer start-up and recovery,
   heavy minus, still minus on hit and it knocks down; the down J must knock down too').
   The rows are renamed in mei-lows.js; the plain-normal tables of frame-171.js override row frames and strip knockdowns, so the final numbers are set here,
   after frame-limits / kagura-tune (same pattern as KG_TUNE). MEI_LF: label -> [start-up (first live frame from the press), active, recovery, guard minus]. */
let MEI_LF_ON = true;
const MEI_LF = { 'Low Sweep': [14, 5, 26, -10], 'Long Low Sweep': [24, 6, 42, -24] };
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.key === 'staff' && f.state === 'attack' ? f.move : null;
  if (!MEI_LF_ON || !m || m.meiLfDone || m.super || m.air || f.y > 0) return r;
  const row = MEI_LF[m.label]; if (!row) return r;
  m.meiLfDone = true;
  const [su, ac, rc, blk] = row;
  const cur = f.pre + (m.hitbox && m.hitFrom != null ? m.hitFrom : m.startup) + 1; let d = su - cur;
  if (d > 0) { f.pre += d; m.flPre = (m.flPre || 0) + d; } else if (d < 0) { const x = Math.min(f.pre, -d); f.pre -= x; d += x; if (d < 0) { m.startup = Math.max(1, m.startup + d); if (m.hitFrom != null) m.hitFrom = Math.max(0, m.hitFrom + d); } }
  if (m.preTotal != null) m.preTotal = f.pre;
  m.active = ac + (m.hitFrom != null ? Math.max(0, m.hitFrom - m.startup) : 0); m.activeAdd = 0;
  m.recovery = rc; m.noFloor = true; m.blockAdv = m.advBlock = blk;
  m.kd = true; m.kdVx = m.kdVx || 4; m.launch = false; m.bounce = false;
  const t = { ...(m.f171t || {}), blk, plain: false }; delete t.hit; m.f171t = t; f.lastF171t = t;
  if (typeof flFd === 'function') flFd(f, m);
  return r; }; }
/* ↓ + K 'still minus on hit' (owner): it knocks down, but the trip is quick: while Mei is still in the move, the downed opponent's lying / rising time is
   shortened so they are on their feet MEI_LK_HIT frames before she is free (the normal knockdown would leave her +39). ↓ + J keeps the normal knockdown. */
const MEI_LK_HIT = -6;
{ const base = update; update = function () { const r = base.apply(this, arguments);
  if (!MEI_LF_ON || typeof fighters === 'undefined') return r;
  for (const a of fighters) { const m = a && a.key === 'staff' && a.state === 'attack' ? a.move : null; const o = a && typeof other === 'function' ? other(a) : null; if (!o) continue;
    if (m && m.label === 'Long Low Sweep' && a.hitConnected && a.lastResult === 'hit' && ['knock', 'down'].includes(o.state)) o.meiTrip = a;
    if (o.meiTrip !== a) continue;
    if (!['knock', 'down', 'getup'].includes(o.state) || o.ko) { o.meiTrip = null; continue; }
    const mm = a.state === 'attack' && a.move && a.move.label === 'Long Low Sweep' ? a.move : null; if (!mm) { o.meiTrip = null; continue; }
    const rem = (a.pre || 0) + mm.startup + mm.active + mm.recovery - a.mf, want = Math.max(0, rem + MEI_LK_HIT); // (frames until she is free; they stand `want` frames from now)
    if (o.state === 'down') { const st = 46 + 18 - want; if (st > 46) { setState(o, 'getup'); o.st = Math.min(17, st - 46); o.wakeQ = null; } else if (st > o.st) o.st = st; }
    else if (o.state === 'getup') { const st = 18 - want; if (st > o.st) o.st = Math.min(17, st); } }
  return r; }; }
