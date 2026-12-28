'use strict';
/* ================= Fair play (1.8.3) =================
   Loaded after every fighter's own files. No endless combos on the floor, a round that is over is over, and nothing is carried into the next round. */
let FP_ON = true;
/* 1. The same attack only holds someone twice in one combo. A third use of it on somebody who is still reeling on the floor hits and hurts,
      but they are free after FP_FREE frames and can guard. (Supers and the ten-input routes are left alone.)
      1.8.4: a small knock-up from the floor counts too (Aldric's and Kappa's K into a parry went on for ever), and for FP_SAFE frames after they are let go nothing but a super hits them
      (Lyra's shard arrived on that very frame). In the air: after the fourth use of the same attack they drop and nothing but a super catches them again
      (Kappa's Rake Lift and Shell Drop never let go). */
const FP_USES = 2, FP_FREE = 8, FP_GAP = 4, FP_SAFE = 14, FP_AIR = 3; // (free for FP_GAP frames in a row = a new combo)
const fpHeld = s => s === 'hitstun' || s === 'stunned';
{ const base = applyHit; applyHit = function (a, d, h) {
  if (!FP_ON || !a || !d) return base.apply(this, arguments);
  // 2. the round is decided: whoever won it can't be hurt any more by what is still running or flying
  if ((game.phase === 'ko' || game.phase === 'time') && d === game.roundWinner) return null;
  if (!(h && h.superHit) && !(a.move && a.move.super)) {
    if (d.fpSafe >= game.frame) return null;
    if (d.fpDrop && d.state === 'knock' && (h && h.proj ? game.frame - d.fpDrop.t > 20 : a.serial !== d.fpDrop.s)) return null; }
  const mv = a.move, r = base.apply(this, arguments);
  if (r !== 'hit' || !h || h.superHit || (mv && (mv.super || mv.lyRoute || mv.jbRoute || mv.krRoute || mv.klRoute || mv.mbRoute))) return r;
  const L = d.fpL || (d.fpL = {}), id = (h.proj ? h.label : mv && mv.label) || h.label || '?', sr = h.proj ? game.frame : a.serial; let q = L[id];
  if (!q) q = L[id] = { n: 1, s: sr }; else if (q.s !== sr && !(h.proj && sr - q.s < 20)) { q.n++; q.s = sr; } // (one use = one press: a move of several blows counts once)
  if (q.n > FP_USES) d.fpEnd = game.frame + FP_FREE; // (acted on in update, once they are reeling on the floor: some knock-ups turn back into hit-stun)
  if (q.n > FP_AIR && d.state === 'knock' && (d.kJug || d.juggle)) { if (!d.fpDrop) d.fpDrop = { s: a.serial, t: game.frame }; d.bounceOnLand = d.mBounced = false; }
  return r; }; }
{ const base = update; update = function (f, o, inp) {
  if (FP_ON && f) {
    if (f.state !== 'knock' && f.state !== 'hitstun') f.fpDrop = null;
    if (f.fpDrop) f.bounceOnLand = f.mBounced = false;
    if (f.fpEnd && !fpHeld(f.state) && f.state !== 'knock') f.fpEnd = 0;
    if (f.fpEnd && game.frame >= f.fpEnd && f.state !== 'knock' && f.y <= 0) { f.fpEnd = 0; if (fpHeld(f.state) && f.y <= 0 && f.hp > 0) { f.fpSafe = game.frame + FP_SAFE; f.pendingStun = 0; f.stunT = 0; f.stunUsed = true; setState(f, 'stand'); f.vx = 0; } }
    if (fpHeld(f.state) || f.state === 'knock' || f.state === 'down' || f.state === 'getup') f.fpFree = 0; else if ((f.fpFree = (f.fpFree || 0) + 1) >= FP_GAP && f.fpL) f.fpL = null;
    if (f === game.roundWinner && (game.phase === 'ko' || game.phase === 'time') && game.phaseT > 20 && (fpHeld(f.state) || f.state === 'blockstun') && f.y <= 0) setState(f, 'stand'); // (the winner stands up for the pose)
    // Lyra's ↓ + U did nothing at all: it is her U
    if (inp && f.key === 'psychic' && inp.down && inp.btn === 'lp' && !inp.sup && !inp.grab && !inp.ff && !inp.bb && f.y <= 0) inp.down = false;
  }
  return base.apply(this, arguments); }; }
/* 3. A new round and the training reset start clean: Kagura's burning blade, Hohen's golem, Lyra's seals, leftover push and float. */
{ const base = resetFighter; resetFighter = function (f) { const r = base.apply(this, arguments);
  if (FP_ON && f) Object.assign(f, { mpSer: -1, mpMemo: null, kgFlame: false, kgHits: 0, kgIgnT: 0, kgOutT: 0, kgBurst: 0, gw: null, hgW: null, hwBuf: null, lyTrap: f.lyTrap ? {} : f.lyTrap, kb: 0, floatT: 0, jugMoves: 0, jug: 0, stunT: 0, kJug: false, fpL: null, fpEnd: 0, fpSafe: 0, fpDrop: null, lyR: null, krR: null, klR: null, klPre: null, klForce: null, jbR: null, mbR: null });
  return r; }; }
{ const base = resetPositions; resetPositions = function () { if (FP_ON) { game.superFlash = null; game.freeze = 0; game.slow = 0; } return base.apply(this, arguments); }; }
