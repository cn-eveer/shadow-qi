'use strict';
/* ================= ARMOR BREAK specials, and anti-airs that always win against a jump attack (1.8.4) =================
   (1) AB = the owner's picks: one existing special per fighter (two for Miles) goes straight through armor (also the Guard Dash's) and hits as if there were none; the armor shatters.
       It starts later, recovers later when it misses or is guarded and leaves a big minus on guard. As an opener it never leads to a juggle: lifts are plain knock-downs, long stuns are cut.
       A follow-up into a combo (the opponent already reeling) keeps its old frames: the combos do not change. Tetsu's INVINCIBLE start-up is not armor and still wins.
       [extra start-up, extra recovery, guard minus, advantage on hit (null = as it was)]. An armor break never has armor itself (Hohen's elbow and Miles's Charge Dash gave it up).
       Kuro, Mei, Mirai and Kagura have none (not picked). How they look: js/armor-break-looks.js.
   (2) An anti-air (aaBlow) also goes through the armor of someone who attacks from the air, and Jesse's Sky Shot is aimed at a jumper in reach instead of passing under them.
   AB_ON = false to measure without it. */
let AB_ON = true;
const AB = {
  brawler: { 'Qi Scoop': [9, 12, -28, null] }, psychic: { 'Crystal Shard': [18, 0, -28, 6] }, paladin: { 'Judgement Thrust': [10, 12, -28, null] }, kappa: { 'Water Cannon': [0, 12, -28, null] },
  gunman: { "Make 'em Dance": [9, 12, -28, 6] }, salary: { 'Rush Hour Kick': [10, 12, -28, null] }, alchemist: { 'Elbow Drive': [10, 12, -28, null] }, tamer: { 'Garu: Wall Pounce': [10, 12, -28, null] },
  miles: { 'Straight Line': [16, 14, -28, 4], 'Charge Dash': [12, 14, -28, null] } };
const abRow = (key, mv) => { if (!AB_ON || !mv || !AB[key]) return null; const l = mv.abL || mv.label; return AB[key][l] || null; };
{ const base = armorProbe; armorProbe = function (f) { return abRow(f && f.key, f && f.move) ? false : base.apply(this, arguments); }; } // (no armor, so no guard meter to start it)
const abBreaks = (a, h) => !!a && !!AB[a.key] && (!!(h && h.proj && AB[a.key][h.label]) || !!(a.state === 'attack' && a.move && a.move.abOn)); // (a shot may land when the shooter's own move is over)
const abReel = o => !!o && (o.juggle || ['hitstun', 'knock', 'stunned', 'slashed', 'down', 'gbreak'].includes(o.state));
{ const base = armorProbe; armorProbe = function (f) { return abRow(f && f.key, f && f.move) ? false : base.apply(this, arguments); }; } // (no armor, so no guard meter to start it)
{ const base = startMove; startMove = function (f, mv) {
  const r = base.apply(this, arguments);
  const m = f && f.state === 'attack' ? f.move : null, row = m && !m.abDone && !m.super && !(f.y > 12) ? abRow(f.key, m) : null; if (!row) return r;
  m.abDone = true; m.abOn = true; m.abL = m.label;
  if (abReel(other(f))) return r; // (inside a combo: the old frames, and it lifts like before)
  m.abOpen = true; const [su, rc, blk, hit] = row;
  if (su) { f.pre += su; m.flPre = (m.flPre || 0) + su; if (m.preTotal != null) m.preTotal = f.pre; }
  m.abRec = rc; m.recovery += rc; m.abAll = m.recovery;
  if (blk != null) { m.blockAdv = m.advBlock = blk; const t = { ...(m.f171t || {}), blk }; if (hit != null) t.hit = hit; m.f171t = t; f.lastF171t = t; }
  if (typeof flFd === 'function') flFd(f, m);
  return r; }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  // (on a hit he is free as early as he always was; the extra frames are put aside while the blow is worked out, or its damage would grow with them)
  const m = AB_ON && a && a !== d && a.state === 'attack' && a.move, x = m && m.abOn && m.abRec && m.recovery === m.abAll ? m.abRec : 0; if (x) m.recovery -= x;
  const open = !!(m && m.abOpen); if (open && h && (h.launch || h.bounce)) h = { ...h, launch: false, bounce: false, launchVy: 0, kd: true };
  const r = base.call(this, a, d, h, ...[].slice.call(arguments, 3));
  if (open && r === 'hit' && d.state === 'knock' && (d.juggle || d.kJug)) { d.juggle = d.kJug = d.bounceOnLand = d.mBounced = false; d.vy = Math.min(d.vy, 5); } // (never the start of a juggle, not on a counter hit either)
  if (d && r === 'hit') d.abDown = !!open; // (Tanaka's call must not turn this knock-down into a juggle: tanaka-style.js)
  if (m && m.abOn && r === 'hit') m.abRec = 0; else if (x && a.move === m) { m.recovery += x; if (r === 'block' && d.state === 'blockstun' && a.key !== 'alchemist') d.stun += x; }
  const R3 = open && abRow(a.key, m), left = R3 ? Math.max(0, m.startup + (m.active || 0) + m.recovery - a.mf) : 0;
  if (R3 && r === 'block' && (a.key === 'alchemist' || a.key === 'psychic' || a.key === 'gunman') && d.state === 'blockstun') d.stun = Math.max(1, d.st + left + R3[2]); // (his stones and their shots count on their own: set from what is left of the move)
  if (R3 && r === 'hit' && R3[3] != null && ['hitstun', 'stunned'].includes(d.state)) { if (d.state === 'stunned') setState(d, 'hitstun'); d.pendingStun = 0; d.stunT = 0; d.stun = d.st + left + R3[3]; } // (no long stun: it would lead to a juggle)
  return r; }; }
{ const base = hasArmor; hasArmor = function (f) { const m = AB_ON && f && f.state === 'attack' && f.move; if (m && m.abOn) return false; return base.apply(this, arguments); }; }
// Jesse: the Sky Shot looks for the jumper (its length stays the same)
{ const base = shoot; shoot = function (f, o) { const m = f && f.key === 'gunman' && f.state === 'attack' && f.move, d = m && other(f);
  if (AB_ON && m && m.label === 'Sky Shot' && o && d && d.y > 20 && !d.kJug && !d.juggle && d.state !== 'knock') { const s = f.ch.scale || 1, dx = Math.max(10, (d.x - f.x) * f.facing - 34 * s), dy = d.y + 72 - 84 * s, v = Math.hypot(o.vx || 16, o.vy || 0), an = Math.max(0.41, Math.min(1.3, Math.atan2(dy, dx))); o = { ...o, vx: Math.cos(an) * v, vy: -Math.sin(an) * v }; }
  return base.call(this, f, o); }; }
