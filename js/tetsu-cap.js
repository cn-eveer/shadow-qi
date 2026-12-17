'use strict';
/* ===== Tetsu: start-up, active and recovery at most 24F (1.7.16, owner) =====
   (1) every Tetsu move that is not a super / power-up: active <= 24 and recovery <= 24 (TC24).
   (2) the travelling techniques (Meteor Fist, Qi Drive Palm, Qi Scoop, Shoulder Charge, Cyclone Lariat): if nothing has hit by real frame 24 from the press
       (wind-up counted), the hit window is closed there and he goes into his recovery, so the blow never comes out later than frame 24 (from far away it falls short).
   TET_CAP_ON = false to measure without it. Projectiles (shots, waves) are not covered: their contact depends on the flight. */
let TET_CAP_ON = true;
const TC24 = 24, TET_TRAVEL_IDS = new Set(['meteorFist', 'tDrivePalm', 'qiSweep', 'shoulder', 'tornado']);
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.key === 'brawler' && f.state === 'attack' ? f.move : null;
  if (!TET_CAP_ON || !m || m.tetCapDone || m.super || m.kPower || m.startup >= 900) return r;
  m.tetCapDone = true;
  if (m.active < 900) { const lead = m.hitbox && m.hitFrom != null ? Math.max(0, m.startup - m.hitFrom) : 0; if (m.active + lead > TC24) m.active = TC24 - lead; } // (the readout counts the lead-in before hitFrom as active too)
  if (m.recovery > TC24) m.recovery = TC24;
  if (TET_TRAVEL_IDS.has(m.id)) { m.tcN = 0; m.tcPre = f.pre || 0; const of = m.onFrame;
    m.onFrame = function (f2, o2, mf) { if (of) of.apply(this, arguments); m.tcN++;
      if (m.id !== 'tornado' /* (the Lariat is a spin on the spot after its short run: its blow starts at ~20 and runs its whole active window; the cut closed it at 24, right after it came out) */ && m.tcPre + m.tcN > TC24 - 1 && !f2.hitConnected && !m.tcCut) { m.tcCut = true; m.fl = 40; f2.vx = 0; if (f2.y > 0) f2.y = 0; m.hitbox = null; } /* (no skipping: the move plays out its whole start-up + active + recovery, it just can no longer hit) */ }; }
  if (typeof flFd === 'function') flFd(f, m);
  return r; }; }

{ const base = applyHit; applyHit = function (a, d, h) { if (TET_CAP_ON && a && a.key === 'brawler' && a.move && a.move.tcCut && !(h && h.proj)) return null; return base.apply(this, arguments); }; }
