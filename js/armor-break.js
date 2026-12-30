'use strict';
/* ================= ARMOR BREAK specials, and anti-airs that always win against a jump attack (1.8.4) =================
   (1) AB = the owner's picks: one special per fighter (two for Miles) goes straight through armor (also the Guard Dash's) and hits as if there were none; the armor shatters.
       Owner's frames for all of them: a BODY blow, the first hit as fast as his own I (abSu; frame 7 until 1.8.7), AB_REC = 40 recovery on a hit, a guard and a miss alike, -28 on guard.
       As an opener it never leads to a juggle: lifts are plain knock-downs, long stuns are cut. An armor break never has armor itself.
       Same animation, new frames: Tanaka (one in each form: → → + K, as the angel or the devil → → + I), Hohen, Uru, Miles x2. NEW moves (js/armor-break-new.js, AB_NEW): Tetsu, Lyra, Kappa, Jesse; the technique that was on that command
       still comes out as a follow-up into a combo (the opponent already reeling): there every one of these keeps its old form and frames, so the combos do not change.
       Row: [guard minus, advantage on hit (null = knock-down)]. Aldric, Kuro, Mei, Mirai and Kagura have none (owner). How they look: js/armor-break-looks.js.
   (2) An anti-air (aaBlow) also goes through the armor of someone who attacks from the air, and Jesse's Sky Shot is aimed at a jumper in reach instead of passing under them.
   AB_ON = false to measure without it. */
let AB_ON = true;
const AB_REC = 41, AB_NEW = {}; // (data: the readout shows 40)
// 1.8.7 (owner: 'as fast as I and K'): the frame an armor break hits on = the fighter's own I (js/start-order.js); it was frame 7 for everybody
const AB_HIT = { psychic: 10, miles: 7, salary: 13, 'salary:angel': 14, 'salary:devil': 12 }, abSu = f => (AB_HIT[f.key + (f.taMode ? ':' + f.taMode : '')] || AB_HIT[f.key] || 12) - 1;
// (AB_NEW: key -> { from: the label it takes the place of, make(f, o) }, js/armor-break-new.js)
const AB = {
  salary: { 'Rush Hour Kick': [-28, null], 'Halo Fist': [-28, null], 'Savage Maul': [-28, null] }, alchemist: { 'Elbow Drive': [-27, 5] }, tamer: { 'Garu: Wall Pounce': [-28, null] }, miles: { 'Straight Line': [-28, 4], 'Charge Dash': [-28, null] },
  brawler: {}, psychic: {}, kappa: {}, gunman: {}, kanade: { 'Guitar Smash': [-28, null] }, kourai: { 'Emperor Roar': [-28, null] } };
const abRow = (key, mv) => { if (!AB_ON || !mv || !AB[key]) return null; const l = mv.abL || mv.label; return AB[key][l] || null; };
{ const base = armorProbe; armorProbe = function (f) { return abRow(f && f.key, f && f.move) ? false : base.apply(this, arguments); }; } // (no armor, so no guard meter to start it)
const abBreaks = (a, h) => !!a && !!AB[a.key] && (!!(h && h.proj && AB[a.key][h.label]) || !!(a.state === 'attack' && a.move && a.move.abOn)); // (a shot may land when the shooter's own move is over)
const abReel = o => !!o && (o.juggle || ['hitstun', 'knock', 'stunned', 'slashed', 'down', 'gbreak'].includes(o.state));
{ const base = startMove; startMove = function (f, mv) {
  const r = base.apply(this, arguments);
  let m = f && f.state === 'attack' ? f.move : null; if (!AB_ON || !m || m.abDone || m.super || f.y > 12) return r;
  const reel = abReel(other(f)), N = AB_NEW[f.key];
  if (N && m.label === N.from && !reel) { const n = { ...N.make(f, other(f)), startup: abSu(f), recovery: AB_REC, hitbox: null, selfMove: true, antiDone: true, fmDone: true, framesDone: true, noGuardLag: true, guardStalled: true, advByStun: true, flDone: true, noFloor: true, height: 'mid', type: 'mid', t0: m.t0, holdBtn: m.holdBtn };
    if (f.fd && f.fd.mv === m) { f.fd.mv = n; f.fd.label = n.label; } m = f.move = n; }
  const row = abRow(f.key, m); if (!row) return r;
  m.abDone = true; m.abOn = true; m.abL = m.label;
  if (reel) return r; // (inside a combo: the old frames, and it lifts like before)
  m.abOpen = true; f.pre = 0; m.flPre = 0; if (m.preTotal != null) m.preTotal = 0;
  const S0 = m.abS = abSu(f), sh = S0 - m.startup; m.startup = S0; /* (the sequence engine's blow comes out a frame later) */ if (m.hitFrom != null) m.hitFrom = null; if (m.kHits) m.kHits = m.kHits.map(h => ({ ...h, su: h.su + sh }));
  if (m.mlPlan) m.mlPlan = mlPlan(f, other(f), m.id, S0 + 1); // (Miles: his run is planned for the new frames)
  if (m.id === 'alElbow') { const of = m.onFrame; m.onFrame = function (f2, o2, mf) { const q = of.apply(this, arguments); f2.vx = mf < m.abS && mf >= m.abS - 6 ? f2.facing * 14 : mf < m.abS ? 0 : f2.vx; return q; }; } // (he steps in the same way in fewer frames)
  m.abRec = Math.max(0, AB_REC - m.recovery); m.recovery = m.abAll = AB_REC;
  const [blk, hit] = row; m.blockAdv = m.advBlock = blk; const t = { ...(m.f171t || {}), su: S0 + 1, rec: AB_REC, blk }; if (hit != null) t.hit = hit; m.f171t = t; f.lastF171t = t;
  if (typeof flFd === 'function') flFd(f, m);
  return r; }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  // (the extra recovery is put aside while the blow is worked out, or its damage would grow with it; he plays all of it)
  const m = AB_ON && a && a !== d && a.state === 'attack' && a.move, x = m && m.abOn && m.abRec && m.recovery === m.abAll ? m.abRec : 0; if (x) m.recovery -= x;
  const open = !!(m && m.abOpen); if (open && d && prJumper(d)) return null; // (so fast that a jump has to be the answer: whoever is in the air is safe from all of them)
  if (open && h) h = { ...h, ovh: false, overhead: false, meteor: false }; // (a body blow: guarded standing or crouching)
  if (open && h && (h.launch || h.bounce)) h = { ...h, launch: false, bounce: false, launchVy: 0, kd: true };
  const r = base.call(this, a, d, h, ...[].slice.call(arguments, 3));
  if (open && r === 'hit' && d.state === 'knock' && (d.juggle || d.kJug)) { d.juggle = d.kJug = d.bounceOnLand = d.mBounced = false; d.vy = Math.min(d.vy, 5); } // (never the start of a juggle, not on a counter hit either)
  if (d && r === 'hit') d.abDown = !!open; // (Tanaka's call must not turn this knock-down into a juggle: tanaka-style.js)
  if (x && a.move === m) { m.recovery += x; }
  const R3 = open && abRow(a.key, m), left = R3 ? Math.max(0, m.startup + (m.active || 0) + m.recovery - a.mf) : 0;
  if (R3 && r === 'block' && d.state === 'blockstun') d.stun = Math.max(1, d.st + left + R3[0]); // (his stones and their shots count on their own: set from what is left of the move)
  if (R3 && r === 'hit' && R3[1] != null && ['hitstun', 'stunned'].includes(d.state)) { if (d.state === 'stunned') setState(d, 'hitstun'); d.pendingStun = 0; d.stunT = 0; d.stun = d.st + left + R3[1]; } // (no long stun: it would lead to a juggle)
  return r; }; }
{ const base = hasArmor; hasArmor = function (f) { const m = AB_ON && f && f.state === 'attack' && f.move; if (m && m.abOn) return false; return base.apply(this, arguments); }; }
// Jesse: the Sky Shot looks for the jumper (its length stays the same)
{ const base = shoot; shoot = function (f, o) { const m = f && f.key === 'gunman' && f.state === 'attack' && f.move, d = m && other(f);
  if (AB_ON && m && m.label === 'Sky Shot' && o && d && d.y > 20 && !d.kJug && !d.juggle && d.state !== 'knock') { const s = f.ch.scale || 1, dx = Math.max(10, (d.x - f.x) * f.facing - 34 * s), dy = d.y + 72 - 84 * s, v = Math.hypot(o.vx || 16, o.vy || 0), an = Math.max(0.41, Math.min(1.3, Math.atan2(dy, dx))); o = { ...o, vx: Math.cos(an) * v, vy: -Math.sin(an) * v }; }
  return base.call(this, f, o); }; }
