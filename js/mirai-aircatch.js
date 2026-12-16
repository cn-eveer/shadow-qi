'use strict';
/* ===== Mirai: the air catch, U + I in the air (1.7.16, owner: "enable the in-air catch for Mirai, no armor") =====
   She grabs whoever is in front of her (in the air or just below): unblockable, 10F start-up, 8F active, 22F recovery, 80 damage, knocks down.
   NO armor (her other air attacks are all armored, js/mirai-armor.js; `mv.noArmor` is skipped there). MAC_ON = false to switch off. */
let MAC_ON = true;
const MAC_DMG = 80;
function miraiAirCatchMove() { return { id: 'mrAirCatch', label: 'Air Catch', air: true, kSpec: true, noArmor: true, grab: true, unblockable: true, startup: 10, active: 8, recovery: 22,
  wind: 'mrGrabReach', pose: 'mrGrabThrow', hitbox: [10, 130, -300, 130], dmg: MAC_DMG, stun: 30, bstun: 20, push: 0, type: 'mid', height: 'mid', hitstop: 10, gdrain: 0,
  kd: true, kdVx: 5, kdVy: 5, noGuardLag: true, antiDone: true, fmDone: true, framesDone: true, airFollow: false,
  onFrame(f) { f.vx = 0; if (f.mf === 1) f.vy = Math.min(f.vy || 0, 0); } }; }
{ const base = update; update = function (f, o, inp) {
  if (MAC_ON && f && f.key === 'mirai' && isSpec(f) && inp && inp.grab && f.y > 12 && !f.airAttacked && f.state === 'jump' && !(f.grabLock > 0)) {
    f.airAttacked = true; startMove(f, miraiAirCatchMove(), 1); arguments[2] = inp = { ...inp, btn: null, grab: false }; sfx('draw'); }
  return base.apply(this, arguments); }; }
