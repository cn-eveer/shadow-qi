'use strict';
/* Supers that end a combo do all their blows (1.8.6). Once a combo has used up its lifts, nothing raises the opponent any more, so in Casey's and Leo's Lv3 they sank to the floor
   before the last, biggest blow and it missed. While such a super still has blows to come they are kept at their height once they are this low. Loaded after super-air.js. */
const SCM_ON = true, SCM_KEYS = { kanade: 1, kourai: 1 }, SCM_Y = 56;
{ const base = update; update = function (f, o, inp) {
  const r = base.apply(this, arguments), mv = f.state === 'attack' && f.move;
  if (SCM_ON && mv && mv.super && SCM_KEYS[f.key] && f.y <= 0 && f.hitConnected && f.mf < mv.startup + mv.active && o.state === 'knock' && o.juggle && !o.ko && o.y > 0 && o.y < SCM_Y && o.vy < 0.6) o.vy = 0.6;
  return r; }; }
