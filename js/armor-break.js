'use strict';
/* ================= one ARMOR BREAK special for every fighter but Kagura and Jesse, and anti-airs that always win against a jump attack (1.8.4) =================
   Owner: 'let's create existing specials to be attacks with a higher start frame (for armor break), however heavy minus on guard and heavy recovery, when on hit still. Except Kagura',
   'make sure anti air attacks are properly working'.
   (1) AB: the special goes straight through armor (also the Guard Dash's) and hits as if there were none; the armor shatters. It starts AB_SU frames later, recovers AB_REC frames
       later when it misses or is guarded and leaves AB_BLK on guard. On a HIT it is what it was (its damage, knock-down / lift and recovery).
       A follow-up into a combo (the opponent already reeling) keeps its old frames: the combos do not change. Tetsu's INVINCIBLE start-up is not armor and still wins.
       [extra start-up, extra recovery, guard minus]; the picks and the numbers are tuning: change them here.
   Only specials that had NO label before (armor, anti-air, invincible, cancel) and that are not projectiles are picked (owner; so Jesse has none: all her attacks are shots; Lyra's fist does not fly, it falls on the spot), and an armor break never has armor, not even powered up.
   (2) An anti-air (aaBlow) also goes through the armor of someone who attacks from the air, and Jesse's Sky Shot is aimed at a jumper in reach instead of passing under them.
   AB_ON = false to measure without it. */
let AB_ON = true;
const AB = {
  ninja: { 'Snake Rising Fang': [6, 12, -28] }, brawler: { 'Qi Scoop': [10, 12, -28] }, staff: { 'Cloud Rush': [10, 12, null] }, psychic: { 'Psychic Lift': [10, 14, -28] }, paladin: { 'Judgement Thrust': [10, 12, -28] },
  kappa: { 'Shell Spin Dash': [10, 12, -28] }, salary: { 'Rush Hour Kick': [10, 12, -28] }, alchemist: { 'Order: Collapse': [8, 14, -28] }, mirai: { 'Gatling Nail': [9, 12, null] }, tamer: { 'Garu: Wall Pounce': [10, 12, -28] }, miles: { 'Straight Line': [16, 14, -28] } };
// (these four were 下段: an armor break is a 上段（胴） blow)
const AB_BODY = { ninja: ['Snake Rising Fang'], brawler: ['Qi Scoop'], staff: ['Cloud Rush', 'Cloud Rush 1', 'Cloud Rush 2', 'Cloud Rush 3'], kappa: ['Shell Spin Dash'], salary: ['Rush Hour Kick'] };
for (const k in AB_BODY) for (const l of AB_BODY[k]) { if (SPEC[k] && SPEC[k].HT) SPEC[k].HT[l] = 'mid'; (HEIGHTS[k] = HEIGHTS[k] || {})[l] = 'mid'; OVH_EXEMPT.add(l); }
// their strike, thrown at the body from the feet (they used to lie along the floor): [wind-up, blow]
const abP = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l });
const AB_POSE = {
  ninja: [abP(16, -50, 40, 60, 110, 58, -14, -34, -58), abP(26, 88, 92, -46, -20, 62, 0, -44, -56)],   // a spear hand
  brawler: [abP(14, -40, 50, 62, 112, 56, -16, -32, -54), abP(14, 72, 104, -34, 44, 58, 0, -40, -48)], // a scooping palm into the stomach
  staff: [abP(4, 20, 96, -30, 70, 46, -16, -30, -44), abP(16, 82, 92, 44, 88, 58, 0, -42, -46)],       // the staff rammed straight ahead
  kappa: [abP(18, 40, 120, 30, 116, 58, -20, -26, -62), abP(30, 86, 92, 78, 90, 64, 0, -44, -52)] };   // both hands out of the spin
POSES.abKappa = AB_POSE.kappa[1]; // (js/kappa-style.js: how far his run goes is read from the pose of the blow)
const AB_MILES_HIT = 4; // (Straight Line gave +8: Cutting Line, 8 frames, linked out of it and lifted)
const abRow = (key, mv) => { if (!AB_ON || !mv || !AB[key]) return null; const l = mv.abL || mv.label; return AB[key][l] || null; };
const abBreaks = (a, h) => !!a && !!AB[a.key] && (!!(h && h.proj && AB[a.key][h.label]) || !!(a.state === 'attack' && a.move && a.move.abOn)); // (Lyra's falling fist may land when her own move is over)
const abIsBody = (k, m) => !!AB_BODY[k] && AB_BODY[k].includes(m.abL || m.label);
const abReel = o => !!o && (o.juggle || ['hitstun', 'knock', 'stunned', 'slashed', 'down', 'gbreak'].includes(o.state));
{ const base = startMove; startMove = function (f, mv) { if (f) { f.abLift = false; if (f.golem && f.key === 'alchemist' && mv && !mv.hwKind) f.golem.abShut = false; }
  const r = base.apply(this, arguments);
  const m = f && f.state === 'attack' ? f.move : null, row = m && !m.abDone && !m.super && !(f.y > 12) ? abRow(f.key, m) : null; if (!row) return r;
  m.abDone = true; m.abOn = true; m.abL = m.label;
  if (abIsBody(f.key, m)) { m.low = m.overhead = false; m.height = 'mid'; m.type = 'mid'; m.crouch = false; const Q = AB_POSE[f.key];
    if (Q && !m.abPF) { m.abPF = true; const pf = m.poseFn; m.kmTrk = m.kmTrk || null;
      m.poseFn = function (ff, mf) { const S = m.startup, E = S + m.active, b = pf ? pf.call(m, ff, mf) : null; if (mf < S - 6) return b; if (mf >= E + 8) return b;
        if (mf <= S) return lerpPose(mf < S - 3 ? b || ff.pose || Q[0] : Q[0], mf < S - 3 ? Q[0] : Q[1], clamp((mf < S - 3 ? mf - S + 7 : mf - S + 4) / 4, 0, 1)); if (mf <= E) return Q[1]; return lerpPose(Q[1], POSES[ff.ch.idle] || POSES.idle, (mf - E) / 8); }; } }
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
  if (h && ((m && m.abOn && abIsBody(a.key, m)) || (AB_ON && a && AB_BODY[a.key] && AB_BODY[a.key].includes(h.label)))) h = { ...h, low: false, overhead: false, height: 'mid', type: 'mid' };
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
