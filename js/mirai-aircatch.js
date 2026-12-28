'use strict';
/* ===== Mirai: the air catch, U + I in the air (1.7.16, owner: "enable the in-air catch for Mirai, no armor") =====
   She grabs whoever is in front of her (in the air or just below): unblockable, 10F start-up, 8F active, 22F recovery, 80 damage, knocks down.
   NO armor (her other air attacks are all armored, js/mirai-armor.js; `mv.noArmor` is skipped there). MAC_ON = false to switch off. */
let MAC_ON = true;
const MAC_DMG = 80;
function miraiAirCatchMove() { return { id: 'mrAirCatch', label: 'Air Catch', air: true, kSpec: true, noArmor: true, grab: true, airCatch: true, unblockable: true, startup: 17, active: 8, recovery: 22,
  wind: 'mrRush', pose: 'mrRush', hitbox: [10, 125, -90, 110], dmg: MAC_DMG, stun: 30, bstun: 20, push: 0, type: 'mid', height: 'mid', hitstop: 10, gdrain: 0,
  kd: false, launch: 15, kdVx: 3, noGuardLag: true, antiDone: true, fmDone: true, framesDone: true, airFollow: false,
  onFrame(f) { f.vx = 0; if (!f.hitConnected && f.mf <= 8) { const q = other(f), dx = q ? q.x - f.x : 0, dir = f.facing > 0 ? 1 : -1; if (q && dx * dir > 0) f.x += dir * Math.max(0, Math.min(14, Math.abs(dx) - 70)); else if (!q) f.x += dir * 14; } /* (the same jet rush as → → + U: 12 px/F for 9F, it stops 70 px short of them) */ if (f.mf === 1) f.vy = Math.min(f.vy || 0, 0); if (f.hitConnected && f.mf < 30) f.vy = Math.max(f.vy, 4.5); else if (!f.hitConnected && f.mf <= 17 + 8) { const q = other(f), ty = q ? Math.max(0, q.y) + 25 : f.y; if (f.mf <= 17) { f.y += Math.max(-14, Math.min(14, ty - f.y)); f.vy = 0; } else f.vy = Math.max(f.vy, -1.2); } /* (she glides to their height during the start-up, so the box in front of her hands is where they are) */ /* (she hangs in the air through the 17F start-up and the active frames) */ /* (she rises with them) */ } }; }
{ const base = update; update = function (f, o, inp) {
  if (MAC_ON && f && f.key === 'mirai' && isSpec(f) && inp) { const fm = f.state === 'attack' && f.move; if (fm && fm.id === 'mrFlip') { f.flipWin = 40; f.flipHit = !!f.hitConnected; } else if (f.flipWin > 0) f.flipWin--; }
  const flipFollow = MAC_ON && f && f.key === 'mirai' && isSpec(f) && inp && ((inp.sup && !inp.ff && !inp.bb) || (inp.ff && !inp.sup && inp.btn === 'hp')) && f.flipWin > 0 && f.flipHit && f.y > 12; // (← ← + K in the air, then Punch + Kick or → → + I)
  if (flipFollow || (MAC_ON && f && f.key === 'mirai' && isSpec(f) && inp && inp.ff && !inp.sup && inp.btn === 'hp' && f.y > 12 && !f.airAttacked && f.state === 'jump' && !(f.grabLock > 0))) {
    f.flipWin = 0; if (o && Math.abs(o.x - f.x) < 220) f.facing = o.x >= f.x ? 1 : -1; /* (the flip carried her over them: she turns back to take them) */
    f.airAttacked = true; startMove(f, miraiAirCatchMove(), 1); arguments[2] = inp = { ...inp, btn: null, ff: false, grab: false, sup: false }; sfx('draw'); }
  return base.apply(this, arguments); }; }

/* Jet Rush follow-ups (1.7.16, owner: in the air → → + U, then K = mid attack on the ground, I = low attack on the ground).
   Pressed K / I while Jet Rush plays and it has hit or been guarded: she lands (up to 45F wait) and the blow starts on the floor. */
const MAC_FU = {
  K: { id: 'mrJetAxe', label: 'Jet Landing Axe', pose: 'mrK', wind: 'mrKW', hitbox: [15, 135, 0, 150], dmg: 48, overhead: true, type: 'ovh', height: 'ovh' },
  I: { id: 'mrJetSweep', label: 'Jet Landing Sweep', pose: 'mrdJ', wind: 'mrCrouch', hitbox: [15, 150, 0, 45], dmg: 42, low: true, type: 'low', height: 'low', crouch: true } };
if (typeof SPEC !== 'undefined' && SPEC.mirai && SPEC.mirai.HT) Object.assign(SPEC.mirai.HT, { 'Jet Landing Axe': 'ovh', 'Jet Landing Sweep': 'low' });
function miraiFollowMove(k) { const d = MAC_FU[k]; return { ...d, kSpec: true, startup: 16, active: 15, recovery: 18, stun: 24, bstun: 18, push: 4, hitstop: 8, gdrain: 8, onFrame(f) { f.vx = 0; if (f.y > 0 && f.mf <= 14) { f.y = Math.max(0, f.y - 18); f.vy = 0; } } }; }
{ const base = update; update = function (f, o, inp) {
  if (MAC_ON && f && f.key === 'mirai' && isSpec(f) && inp) {
    const mv = f.state === 'attack' && f.move;
    if (mv && mv.id === 'mrJetRush') { f.jrWin = 40; f.jrHit = !!f.hitConnected; } else if (f.jrWin > 0) f.jrWin--;
    if ((inp.btn === 'hk' || inp.btn === 'hp') && !inp.ff && !inp.bb && f.jrWin > 0 && f.jrHit && f.y > 0 && !f.jrFollow) { const k = inp.btn === 'hk' ? 'K' : 'I'; f.jrWin = 0; arguments[2] = inp = { ...inp, btn: null }; f.vx = 0; startMove(f, miraiFollowMove(k), 1); /* (starts at once: she dives to the floor during the start-up) */ }
    if (f.jrFollow) {
      f.jrFollowT--;
      if (f.jrFollowT <= 0 || f.state === 'hitstun' || f.state === 'knock' || f.state === 'blockstun') f.jrFollow = null;
      else if (f.y <= 0 && (f.state === 'land' || f.state === 'stand' || f.state === 'jump' && f.y <= 0)) { const k = f.jrFollow; f.jrFollow = null; f.vy = 0; f.y = 0; f.vx = 0; startMove(f, miraiFollowMove(k), 1); } } }
  return base.apply(this, arguments); }; }

/* Touching whiffs (1.8.6): two of her air blows passed an opponent she was already touching. MRT_ON = false to measure without it. */
let MRT_ON = true;
const MRT_STOP = 30;
{ const base = update; update = function (f, o) { /* Jet Rush from close by: she rushed past them before her fist was live. Until it has connected she goes no further than MRT_STOP px short of an opponent who is free on the floor. */
  const x0 = f ? f.x : 0, r = base.apply(this, arguments), mv = MRT_ON && f && o && f.key === 'mirai' && f.state === 'attack' && f.move;
  if (!mv || mv.id !== 'mrJetRush') return r;
  if (mv.mtX0 == null) { mv.mtX0 = x0; mv.mtFree = o.y <= 8 && !o.juggle && !['knock', 'down', 'getup', 'roll', 'broll', 'ko', 'caught'].includes(o.state) && (o.x - x0) * f.facing > 0; mv.mtRoom = Math.max(0, Math.abs(o.x - x0) - MRT_STOP); }
  if (mv.mtFree && !f.hitConnected && !f.lastResult && f.mf <= mv.startup + mv.active && (f.x - mv.mtX0) * f.facing > mv.mtRoom) f.x = mv.mtX0 + f.facing * mv.mtRoom;
  return r; }; }
{ const base = lbHit; lbHit = function (f) { /* Loop Boost: in the loop her whole drawn body goes round, but only the one limb furthest forward was tested (often a leg high above them) */
  const out = base.apply(this, arguments), mv = MRT_ON && f && f.key === 'mirai' && f.state === 'attack' && f.move;
  if (!mv || mv.id !== 'mrFlip' || !mv.kHits || f.mf > mv.kHits[0].su - 2 + mv.kHits[0].act) return out;
  return out.concat(lbBody(f)); }; }
