'use strict';
/* ================= one ARMOR BREAK special for every fighter but Kagura, and anti-airs that always win against a jump attack (1.8.4) =================
   Owner: 'let's create existing specials to be attacks with a higher start frame (for armor break), however heavy minus on guard and heavy recovery, when on hit still. Except Kagura',
   'make sure anti air attacks are properly working'.
   (1) AB: the special goes straight through armor (also the Guard Dash's) and hits as if there were none; the armor shatters. It starts AB_SU frames later, recovers AB_REC frames
       later when it misses or is guarded and leaves AB_BLK on guard. On a HIT it is what it was (damage, recovery), but as an opener it never lifts or bounces.
       A follow-up into a combo (the opponent already reeling) keeps its old frames: the combos do not change. Tetsu's INVINCIBLE start-up is not armor and still wins.
       [extra start-up, extra recovery, guard minus]; the picks and the numbers are tuning: change them here.
   Owner's rules for a pick: an EXISTING special on its own command, ONE hit, not a low, never the start of a juggle, preferably a body blow, no projectile (Jesse, who only shoots, excepted: her Fan the Hammer).
   Where the pick had armor, invincible frames or a cancel (Kuro, Tetsu, Mei, Kappa, Mirai) it gave them up: an armor break never has armor, not even powered up, costs no guard meter and cannot be cancelled.
   Lyra's, Aldric's, Hohen's and Uru's lift / bounce is a plain knock-down as an opener. Kuro's follow-ups out of the Ox kick need a HIT.
   (2) An anti-air (aaBlow) also goes through the armor of someone who attacks from the air, and Jesse's Sky Shot is aimed at a jumper in reach instead of passing under them.
   AB_ON = false to measure without it. */
let AB_ON = true;
const AB = {
  ninja: { 'Ox Stampede Kick': [10, 12, -28] }, brawler: { 'Qi Drive Palm': [9, 12, -28] }, staff: { 'Long Staff Lunge': [10, 12, null] }, psychic: { 'Psychic Lift': [10, 14, -28] },
  paladin: { 'Judgement Thrust': [10, 12, -28] }, kappa: { 'Claw Frenzy': [9, 12, -28] }, gunman: { 'Fan the Hammer': [10, 12, -28] }, salary: { 'Rush Hour Kick': [10, 12, -28] },
  alchemist: { 'Order: Collapse': [8, 14, -28] }, mirai: { 'Jet Knuckle': [8, 12, null] }, tamer: { 'Garu: Wall Pounce': [10, 12, -28] }, miles: { 'Straight Line': [16, 14, -28] } };
const AB_MILES_HIT = 4; // (Straight Line gave +8: Cutting Line, 8 frames, linked out of it and lifted)
const abRow = (key, mv) => { if (!AB_ON || !mv || !AB[key]) return null; const l = mv.abL || mv.label; return AB[key][l] || null; };
{ const base = armorProbe; armorProbe = function (f) { return abRow(f && f.key, f && f.move) ? false : base.apply(this, arguments); }; } // (no armor, so no guard meter to start it)
const abBreaks = (a, h) => !!a && !!AB[a.key] && (!!(h && h.proj && AB[a.key][h.label]) || !!(a.state === 'attack' && a.move && a.move.abOn)); // (Lyra's falling fist may land when her own move is over)
const abReel = o => !!o && (o.juggle || ['hitstun', 'knock', 'stunned', 'slashed', 'down', 'gbreak'].includes(o.state));
{ const base = startMove; startMove = function (f, mv) { if (f) { f.abLift = false; if (f.golem && f.key === 'alchemist' && mv && !mv.hwKind) f.golem.abShut = false; }
  const r = base.apply(this, arguments);
  const m = f && f.state === 'attack' ? f.move : null, row = m && !m.abDone && !m.super && !(f.y > 12) ? abRow(f.key, m) : null; if (!row) return r;
  m.abDone = true; m.abOn = true; m.abL = m.label;
  if (abReel(other(f))) return r; // (inside a combo: the old frames, and it lifts like before)
  m.abOpen = true; f.abLift = f.key === 'psychic'; if (f.golem) f.golem.abShut = f.key === 'alchemist'; // (no follow-up out of it either: miles-uturn.js, hohen-golems.js)
  const [su, rc, blk] = row, g = f.key === 'alchemist' && f.golem && f.golem.act; if (g && g.kind === 'collapse') { g.t -= su; } // (the stones do it: their own clock starts later)
  if (su) { f.pre += su; m.flPre = (m.flPre || 0) + su; if (m.preTotal != null) m.preTotal = f.pre; }
  m.abRec = rc; m.recovery += rc; m.abAll = m.recovery;
  if (blk != null) { m.blockAdv = m.advBlock = blk; const t = { ...(m.f171t || {}), blk }; if (f.key === 'miles') t.hit = AB_MILES_HIT; m.f171t = t; f.lastF171t = t; }
  if (typeof flFd === 'function') flFd(f, m);
  return r; }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  // (on a hit he is free as early as he always was; the extra frames are put aside while the blow is worked out, or its damage would grow with them)
  const m = AB_ON && a && a !== d && a.state === 'attack' && a.move, x = m && m.abOn && m.abRec && m.recovery === m.abAll ? m.abRec : 0; if (x) m.recovery -= x;
  const open = (m && m.abOpen) || (AB_ON && a && a.abLift && h && h.label === 'Psychic Lift'); if (open && h && (h.launch || h.bounce)) h = { ...h, launch: false, bounce: false, launchVy: 0, kd: true };
  const r = base.call(this, a, d, h, ...[].slice.call(arguments, 3));
  if (open && r === 'hit' && d.state === 'knock' && (d.juggle || d.kJug)) { d.juggle = d.kJug = d.bounceOnLand = d.mBounced = false; d.vy = Math.min(d.vy, 5); } // (never the start of a juggle, not on a counter hit either)
  if (d && r === 'hit') d.abDown = !!open; // (Tanaka's call must not turn this knock-down into a juggle: tanaka-style.js)
  if (m && m.abOn && r === 'hit') m.abRec = 0; else if (x && a.move === m) { m.recovery += x; if (r === 'block' && d.state === 'blockstun' && a.key !== 'alchemist') d.stun += x; }
  if (m && m.abOn && r === 'block' && a.key === 'alchemist' && d.state === 'blockstun') { const left = (a.pre || 0) + m.startup + (m.active || 0) + m.recovery - a.mf; d.stun = Math.max(1, d.st + left + AB.alchemist['Order: Collapse'][2]); }
  return r; }; }
{ const base = hasArmor; hasArmor = function (f) { const m = AB_ON && f && f.state === 'attack' && f.move; if (m && m.abOn) return false; return base.apply(this, arguments); }; }
// the wind-up says it: shards of light gather on him while the special is being prepared
{ const base = update; update = function (f) { const r = base.apply(this, arguments), m = AB_ON && f && f.state === 'attack' && f.move;
  if (m && m.abOn && !f.hitConnected && (f.pre > 0 || f.mf < m.startup) && game.frame % 3 === 0 && !(game.freeze > 0)) { const an = R() * Math.PI * 2, q = 58; parts.push({ type: 'spark', x: f.x + Math.cos(an) * q, y: GROUND - f.y - 84 + Math.sin(an) * q, vx: -Math.cos(an) * 4.6, vy: -Math.sin(an) * 4.6, life: 11, max: 11, col: '255,236,170' }); }
  return r; }; }
// Jesse: the Sky Shot looks for the jumper (its length stays the same)
{ const base = shoot; shoot = function (f, o) { const m = f && f.key === 'gunman' && f.state === 'attack' && f.move, d = m && other(f);
  if (AB_ON && m && m.label === 'Sky Shot' && o && d && d.y > 20 && !d.kJug && !d.juggle && d.state !== 'knock') { const s = f.ch.scale || 1, dx = Math.max(10, (d.x - f.x) * f.facing - 34 * s), dy = d.y + 72 - 84 * s, v = Math.hypot(o.vx || 16, o.vy || 0), an = Math.max(0.41, Math.min(1.3, Math.atan2(dy, dx))); o = { ...o, vx: Math.cos(an) * v, vy: -Math.sin(an) * v }; }
  return base.call(this, f, o); }; }
