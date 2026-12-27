'use strict';
/* ================= one ARMOR BREAK special per fighter, and anti-airs that always win against a jump attack (1.8.4) =================
   Owner: 'let's create existing specials to be attacks with a higher start frame (for armor break), however heavy minus on guard and heavy recovery, when on hit still. Except Kagura',
   'make sure anti air attacks are properly working'.
   (1) AB: the special goes straight through armor (also the Guard Dash's) and hits as if there were none; the armor shatters. It starts AB_SU frames later, recovers AB_REC frames
       later when it misses or is guarded and leaves AB_BLK on guard. On a HIT it is what it was (its damage, knock-down / lift and recovery).
       A follow-up into a combo (the opponent already reeling) keeps its old frames: the combos do not change. Tetsu's INVINCIBLE start-up is not armor and still wins.
       [extra start-up, extra recovery, guard minus]; the picks and the numbers are tuning: change them here.
   Only specials that had NO label before (armor, anti-air, invincible, cancel) are picked (owner), and an armor break never has armor, not even powered up.
   (2) An anti-air (aaBlow) also goes through the armor of someone who attacks from the air, and Jesse's Sky Shot is aimed at a jumper in reach instead of passing under them.
   AB_ON = false to measure without it. */
let AB_ON = true;
const AB = {
  ninja: { 'Tiger Thunder Ball': [10, 12, -28], 'Lightning Ball': [0, 0, null] /* (the ball itself, after his move is over) */ }, brawler: { 'Meteor Fist': [9, 12, -28] }, staff: { 'Cyclone Cartwheel': [9, 12, -28] }, psychic: { 'Falling Star': [12, 14, -30] }, paladin: { 'Crusader Leap': [6, 12, -28] },
  kappa: { 'Water Cannon': [4, 12, -28] }, gunman: { 'Dynamite': [0, 16, null] }, salary: { 'Briefcase Smash': [10, 12, -28], 'Halo Fist': [10, 12, -28], 'Savage Maul': [10, 12, -28] },
  alchemist: { 'Order: Collapse': [8, 14, -28] }, mirai: { 'Typhoon Core': [12, 14, -28] }, tamer: { 'Sora: Orbit Dive': [9, 12, -28] }, miles: { 'Straight Line': [16, 14, -28] } };
const abRow = (key, mv) => { if (!AB_ON || !mv || !AB[key]) return null; const l = mv.abL || mv.label; return AB[key][l] || null; };
const abBreaks = (a, h) => !!a && !!AB[a.key] && (!!(h && (h.abBreak || (h.proj && Object.keys(AB[a.key]).some(l => (h.label || '').endsWith(l.replace('Tiger ', '')))))) || !!(a.state === 'attack' && a.move && a.move.abOn && !(h && h.proj && a.key === 'gunman'))); // (a stick, a star or a core still flying after the move is over carries the break with it)
const abReel = o => !!o && (o.juggle || ['hitstun', 'knock', 'stunned', 'slashed', 'down', 'gbreak'].includes(o.state));
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.state === 'attack' ? f.move : null, row = m && !m.abDone && !m.super && !(f.y > 12) ? abRow(f.key, m) : null; if (!row) return r;
  m.abDone = true; m.abOn = true; m.abL = m.label;
  if (abReel(other(f))) return r; // (inside a combo: the old frames)
  const [su, rc, blk] = row, g = f.key === 'alchemist' && f.golem && f.golem.act; if (g && g.kind === 'collapse') { g.t -= su; } // (the stones do it: their own clock starts later)
  if (su) { f.pre += su; m.flPre = (m.flPre || 0) + su; if (m.preTotal != null) m.preTotal = f.pre; }
  m.abRec = rc; m.recovery += rc; m.abAll = m.recovery;
  if (blk != null) { m.blockAdv = m.advBlock = blk; const t = { ...(m.f171t || {}), blk }; m.f171t = t; f.lastF171t = t; }
  if (typeof flFd === 'function') flFd(f, m);
  return r; }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  // (on a hit he is free as early as he always was; the extra frames are put aside while the blow is worked out, or its damage would grow with them)
  const m = AB_ON && a && a !== d && a.state === 'attack' && a.move, x = m && m.abOn && m.abRec && m.recovery === m.abAll ? m.abRec : 0; if (x) m.recovery -= x;
  const r = base.apply(this, arguments);
  if (m && m.abOn && r === 'hit') m.abRec = 0; else if (x && a.move === m) { m.recovery += x; if (r === 'block' && d.state === 'blockstun' && a.key !== 'alchemist') d.stun += x; }
  if (m && m.abOn && r === 'block' && a.key === 'alchemist' && d.state === 'blockstun') { const left = (a.pre || 0) + m.startup + (m.active || 0) + m.recovery - a.mf; d.stun = Math.max(1, d.st + left + AB.alchemist['Order: Collapse'][2]); }
  return r; }; }
{ const base = hasArmor; hasArmor = function (f) { const m = AB_ON && f && f.state === 'attack' && f.move; if (m && m.abOn) return false; return base.apply(this, arguments); }; }
// the wind-up says it: shards of light gather on him while the special is being prepared
{ const base = update; update = function (f) { const r = base.apply(this, arguments), m = AB_ON && f && f.state === 'attack' && f.move;
  if (m && m.abOn && !f.hitConnected && (f.pre > 0 || f.mf < m.startup) && game.frame % 3 === 0 && !(game.freeze > 0)) { const an = R() * Math.PI * 2, q = 58; parts.push({ type: 'spark', x: f.x + Math.cos(an) * q, y: GROUND - f.y - 84 + Math.sin(an) * q, vx: -Math.cos(an) * 4.6, vy: -Math.sin(an) * 4.6, life: 11, max: 11, col: '255,236,170' }); }
  return r; }; }
// Jesse: the lit stick carries the break with it; the Sky Shot looks for the jumper (its length stays the same)
{ const base = shoot; shoot = function (f, o) { const m = f && f.key === 'gunman' && f.state === 'attack' && f.move, d = m && other(f);
  if (AB_ON && m && m.label === 'Sky Shot' && o && d && d.y > 20 && !d.kJug && !d.juggle && d.state !== 'knock') { const s = f.ch.scale || 1, dx = Math.max(10, (d.x - f.x) * f.facing - 34 * s), dy = d.y + 72 - 84 * s, v = Math.hypot(o.vx || 16, o.vy || 0), an = Math.max(0.41, Math.min(1.3, Math.atan2(dy, dx))); o = { ...o, vx: Math.cos(an) * v, vy: -Math.sin(an) * v }; }
  return base.call(this, f, o); }; }
