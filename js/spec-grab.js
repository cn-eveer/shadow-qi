'use strict';
/* The grab (つかみ技): U + I together, for Kuro, Tetsu, Mei and Lyra. It is a rush in like → → + U that cannot be guarded; the only answer is to hit the one grabbing during the
   rush or the reach (it has no armor and no invincibility). It is a high: it passes over a crouching fighter and misses a jumping one, deals 150 and knocks them down.
   Both punch buttons together: the first of them starts a normal, which the grab takes over while it is still in its first frames. */
Object.assign(POSES, {
  grabReach: { t: 42, a1u: 96, a1l: 104, a2u: 84, a2l: 98, l1u: 62, l1l: 10, l2u: -34, l2l: -22 },   // the rush: both arms out in front, body leaning in
  grabHold:  { t: 28, a1u: 120, a1l: 150, a2u: 110, a2l: 145, l1u: 40, l1l: 6, l2u: -20, l2l: -10 }, // clutching them
  grabThrow: { t: -14, a1u: 165, a1l: 175, a2u: 155, a2l: 170, l1u: 14, l1l: 4, l2u: -12, l2l: 0 },  // heaving them over
});
const GRAB_DMG = 150; // a big throw: 15% of the HP (it is a high, it can be ducked or jumped, and it costs a punch's worth of risk)
function specGrabAdd(key, P) { if (!SPEC[key]) return; // (P: a fighter's own poses for the rush, and the throw — aldric-style.js adds Aldric this way: he loads after this file)
  const id = 'grab_' + key, row = { nm: 'Grab', hits: [{ l: 'Grab', h: 'high', su: 22, ac: 4, rc: 32, g: null, ht: 'hit:kd', a: [0, 74, 45, 106], dm: GRAB_DMG, tr: 230 }] };
  KSEQ[id] = specSeqDef(row, { go: 'dash', goPose: (P && P.reach) || 'grabReach', winds: [(P && P.reach) || 'grabReach'], poses: [(P && P.throw) || 'grabThrow'] }, { owner: key, grab: true, eff: 'kd' });
  SPEC[key].ids.add(id); SPEC[key].grab = id; }
for (const key of ['ninja', 'brawler', 'staff', 'psychic']) specGrabAdd(key);
{ const base = update; update = function (f, o, inp) {
  if (isSpec(f) && inp && inp.grab && f.y <= 0 && !f.kGrabNow && SPEC[f.key] && SPEC[f.key].grab) {
    const free = ['stand', 'crouch', 'walk', 'dash', 'land'].includes(f.state), early = f.state === 'attack' && f.move && f.move.startup < 900 && !f.move.kSpec && f.mf <= 4 && !f.hitConnected;
    if (free || early) { f.kGrabNow = true; f.move = null; setState(f, 'stand'); startMove(f, kuroSeq(SPEC[f.key].grab, f), 1); arguments[2] = inp = { ...inp, btn: null, grab: false }; } }
  if (!inp || !inp.grab) f.kGrabNow = false;
  return base.apply(this, arguments);
}; }
{ const base = applyHit; applyHit = function (a, d, h) { if (a && a.move && a.move.kTackle && d && d.grabNoCombo && d.state === 'down') { setState(d, 'knock'); d.y = 1; d.vy = 0; d.vx = 0; d.juggle = true; d.jugSpent = false; } // (the tackle that catches them lying after a throw lifts them: the combo starts from it, not a plain hit on the floor)
  const r = base.apply(this, arguments), mv = a && a.move;
  if (mv && mv.kGrab && d && d.state !== 'guard') { popText(d.x, GROUND - 190, L('GRAB!', 'つかみ！'), '255,220,120'); }
  if (mv && mv.kGrab && r === 'hit' && d) d.grabNoCombo = true; // (thrown: no follow-up can hit them any more — except the desperation tackle)
  if (mv && mv.kTackle && r === 'hit' && d && d.grabNoCombo) d.grabNoCombo = false; // (the tackle caught them: the combo goes on from there, juggles and supers included)
  return r; }; }
// after a grab the combo can only go on with the desperation tackle (↓ + O): every other attack — a normal, a technique, a super — passes through them until they are back on their feet
{ const base = hurtbox; hurtbox = function (d, juggle, low) {
  if (d && d.grabNoCombo) { if (!['knock', 'down', 'hitstun', 'stunned'].includes(d.state)) d.grabNoCombo = false;
    else { const A = other(d), tk = !!(A && A !== d && A.state === 'attack' && A.move && A.move.kTackle); if (!tk) return null;
      return d.state === 'down' ? { x0: d.x - 58, x1: d.x + 58, y0: 0, y1: 90 } : base.call(this, d, true, true); } }
  return base.apply(this, arguments); }; }

// A special or super that has been evaded — they are now BEHIND its user, and not caught in it — no longer makes him invincible: a hit from behind (a special too) lands and interrupts the move
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments);
  const mv = f && isSpec(f) && f.state === 'attack' && f.move;
  if (mv && f.invul > 0 && (mv.kSuperCost || mv.kInv || mv.super) && o && !['hitstun', 'knock', 'stunned', 'down', 'blockstun'].includes(o.state) && (o.x - f.x) * (f.kDir || f.facing) < -14) f.invul = 0;
  return r; }; }

// Mei's ← ← + K: ↓ pressed while she is hopping back cancels it — she still finishes the move's run but nothing strikes, and she is back in neutral a moment later
{ const base = update; update = function (f, o, inp) {
  const mv = f && f.key === 'staff' && isSpec(f) && f.state === 'attack' && f.move && f.move.id === 'mCloudUpper' && f.move.kHits && f.move;
  if (mv && !mv.kFeint && inp && inp.down && f.mf >= 1 && f.mf <= Math.floor((mv.kHits[0].su - 1) * ((mv.kSeq && mv.kSeq.backFrac) || 0.4)) && !f.hitConnected) {
    mv.kFeint = true; mv.kFeintMf = f.mf; mv.startup = Math.min(mv.startup, f.mf + 8); mv.active = 0; mv.recovery = 4; mv.hitbox = null; sfx('draw'); // (a cancel ends the move a few frames later: little recovery)
    mv.poseFn = (f2, mf) => lerpPose(POSES.crouch, POSES.idle, ease(clamp((mf - mv.kFeintMf) / 8, 0, 1))); }
  const r = base.apply(this, arguments); if (mv && mv.kFeint) mv.hitbox = null; return r; }; }

// Tetsu's → → + I: ↓ pressed at any time before it hits cancels it — he stops where he is, nothing strikes, and he is back in neutral a moment later
{ const base = update; update = function (f, o, inp) {
  const mv = f && f.key === 'brawler' && isSpec(f) && f.state === 'attack' && f.move && f.move.id === 'tDrivePalm' && f.move.kHits && f.move;
  if (mv && !mv.kFeint && !(mv.abOn && AB_ON) /* (the armor break has no cancel) */ && inp && inp.down && f.mf >= 1 && f.mf <= mv.startup + (mv.active || 0) && !f.hitConnected) {
    mv.kFeint = true; mv.kFeintMf = f.mf; mv.kFeintX = f.x; mv.startup = Math.min(mv.startup, f.mf + 8); mv.active = 0; mv.recovery = 4; mv.hitbox = null; mv.kArm = null; mv.armor = null; sfx('draw');
    mv.poseFn = (f2, mf) => lerpPose(POSES.crouch, POSES.idle, ease(clamp((mf - mv.kFeintMf) / 8, 0, 1))); }
  const r = base.apply(this, arguments); if (mv && mv.kFeint) { mv.hitbox = null; f.x = mv.kFeintX; f.vx = 0; } return r; }; }

// Tetsu's ← ← + I (Qi Wave) stuns whoever it hits: one caught in the air (a jump-in) is stunned as soon as they land instead of lying down
{ const base = applyHit; applyHit = function (a, d, h) { const r = base.apply(this, arguments);
  if (r === 'hit' && a.key === 'brawler' && h && h.label === 'Qi Wave' && d.state === 'knock' && d.combo <= 1) d.qiStun = h.stunT || 55;
  return r; }; }
{ const base = update; update = function (f, o, inp) { if (f.qiStun && f.state === 'down' && f.y <= 0 && f.hp > 0) { const T = f.qiStun; f.qiStun = 0; setState(f, 'stunned'); f.stunT = T; f.stunKind = 'shock'; f.stunUsed = true; f.st0 = ++serial; }
  else if (f.qiStun && (f.state === 'stand' || f.state === 'getup' || f.ko)) f.qiStun = 0;
  return base.apply(this, arguments); }; }

// Mei's ← → + I (Staff Whirlwind) only starts a juggle on someone in the air: on one standing on the floor it is a plain hit (no launch, no juggle)
{ const base = applyHit; applyHit = function (a, d, h) { if (a && a.key === 'staff' && h && h.label === 'Staff Whirlwind' && d && d.y <= 12 && d.state !== 'knock') arguments[2] = { ...h, launch: false, launchVy: 0, relaunch: false, juggle: false, kd: false, bounce: false, jugVy: 0 };
  return base.apply(this, arguments); }; }
