'use strict';
/* ================= Tanaka's three modes, one frame-data table (1.7.16, owner) =================
   ANGEL  : slow start (18-24F), fast recovery (10-18F), hard to punish: guard 0..-12, hit +2..+10.
   DEVIL  : quick start (12-18F), slow recovery (17-24F), easy to punish: guard -8..-24, hit +4..+12.
   NORMAL : start 15-18F, recovery 13-18F, average: guard +2..-14, hit 0..+10.
   One row per move label: [start-up, recovery, guard minus, hit plus (or null: knockdown / launch / flight decides)].
   Wrapper on startMove, loaded after frame-limits.js (the numbers here are the final ones). TM_ON = false to measure without it. */
let TM_ON = true;
const TM_BIAS = { angel: 0, devil: 0 }; // (the forms' own guard bonus: a declared minus measures this much WORSE; added so the table is the measured number)
const TM_TRAVEL = { 'Paper Cut Dash': 175, 'Wet Floor Slide': 175, 'Dogeza Uppercut': 175, 'Divine Jab': 160, 'Beast Lunge': 160, 'Tail Lash': 165, 'Halo Fist': 120, 'Angel Glide': 120, 'Holy Ascension': 120, 'Briefcase Smash': 190, 'Rush Hour Kick': 190, 'Savage Maul': 150 }; // label -> travel cap in px: with the 14 px/F run that starts after the start-up, a landing by frame 24 means about 120-190 px of run; farther starts fall short
const TM = {
  angel: { 'Divine Jab': [18, 10, 0, 2], 'Halo Fist': [20, 12, -4, null], 'Angel Glide': [22, 14, -8, null], 'Holy Ascension': [24, 18, -12, null], 'Heaven’s Gaze': [20, 12, -6, null],
    'Feather Flick': [18, 10, 0, 2], 'Halo Swing': [20, 12, -4, 3], 'Pilgrim Step': [18, 10, -2, 2], 'Wing Gust': [20, 12, -6, null], 'Quill Prick': [19, 10, -2, 3], 'Rising Halo': [22, 14, -10, null],
    'Sandal Sweep': [19, 10, -2, 3], 'Wing Sweep': [20, 10, -4, 5], 'Business Card': [18, 12, -2, 4], 'Stapler Toss': [20, 12, -6, null], 'Dogeza Uppercut': [22, 14, -10, null] },
  devil: { 'Beast Lunge': [12, 17, -8, 4], 'Savage Maul': [14, 20, -14, null], 'Tail Lash': [16, 22, -18, null], 'Hellfire Geyser': [18, 24, -24, null], 'Tail Whip': [16, 20, -16, null],
    'Claw Swipe': [12, 17, -8, 4], 'Hell Hook': [14, 18, -12, 5], 'Tail Trip': [12, 17, -8, 4], 'Horn Charge': [14, 19, -14, null], 'Fork Jab': [13, 18, -10, 5], 'Pitchfork Rise': [16, 22, -20, null],
    'Cloven Stomp': [13, 18, -10, 5], 'Tail Sweep': [15, 20, -14, 6], 'Business Card': [14, 18, -10, 4], 'Stapler Toss': [16, 20, -14, null], 'Dogeza Uppercut': [16, 22, -18, null] },
  normal: { 'Business Card Jab': [15, 13, -4, 2], 'Pen Stab': [16, 14, -8, 3], 'Briefcase Swing': [17, 16, -12, 3], 'Overtime Uppercut': [18, 18, -14, null], 'Shin Kick': [15, 13, -6, 2], 'Stapler Smack': [16, 14, -8, 3],
    'Briefcase Trip': [17, 15, -10, 4], 'Rush Shove': [17, 16, -10, 4], 'Paper Cut Dash': [16, 14, -6, null], 'Briefcase Smash': [18, 18, -12, null], 'Rush Hour Kick': [18, 16, -10, null], 'Wet Floor Slide': [16, 16, -10, null],
    'Business Card': [15, 13, -2, 4], 'Stapler Toss': [18, 16, -8, null], 'Dogeza Uppercut': [18, 18, -14, null] }
};
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.key === 'salary' && f.state === 'attack' ? f.move : null;
  if (!TM_ON || !m || m.tmDone || m.super || m.inString || m.grab || m.air) return r;
  const mode = f.taMode === 'angel' ? 'angel' : f.taMode === 'devil' ? 'devil' : 'normal', row = (TM[mode] || {})[m.label];
  if (!row) return r;
  m.tmDone = true; m.noFloor = true; // (the owner's ranges go above the -6 guard floor for Tanaka)
  const [su, rc, blk, hit] = row, bias = mode === 'normal' ? 0 : TM_BIAS[mode];
  const travel = !!(m.kSeq && (m.kSeq.go === 'dash' || m.kSeq.go === 'leap')); // (a dash / leap lands when it arrives: no wind-up on top of the travel, or the landing from afar passes 24F)
  if (travel && m.kSeq.go === 'dash' && !m.kSeq.dsp) m.kSeq.dsp = 18; // (full dash speed, 14 px/F)
  if (travel && TM_TRAVEL[m.label] && m.kSeq.travel > TM_TRAVEL[m.label]) m.kSeq.travel = TM_TRAVEL[m.label]; // (fixed range: a dash / leap that cannot arrive by frame 24 falls short instead)
  const cur = f.pre + (m.hitbox && m.hitFrom != null ? m.hitFrom : m.startup) + 1; let d = travel ? 0 : su - cur;
  if (d > 0) { f.pre += d; m.flPre = (m.flPre || 0) + d; } else if (d < 0) { const x = Math.min(f.pre, -d); f.pre -= x; d += x; if (d < 0) { m.startup = Math.max(1, m.startup + d); if (m.hitFrom != null) m.hitFrom = Math.max(0, m.hitFrom + d); } }
  if (m.preTotal != null) m.preTotal = f.pre;
  m.recovery = rc;
  const b = blk + bias; m.blockAdv = m.advBlock = b;
  const t = { ...(m.f171t || {}), blk: b }; if (hit != null) t.hit = hit; m.f171t = t; f.lastF171t = t;
  if (typeof flFd === 'function') flFd(f, m);
  return r; }; }
