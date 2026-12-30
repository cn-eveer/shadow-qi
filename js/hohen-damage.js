'use strict';
// Hohen's combo damage (1.8.3, owner: 'the damage is a bit too large, the combo is too strong'). Only Hohen; frames, reach and combo routes are unchanged.
// 1.8.4 (owner again: 'the combo is too strong'): his best unbroken combo of two lifts, two bounces and a finisher is the lowest of the cast with Mirai's (tools/qa/full-course.js).
// Every blow after the first of a combo does HD_NEXT of what it did (after the 200 throw: HD_THROWN); two openers are trimmed. Supers are not touched.
const HD_ON = true, HD_THROWN = 0.35, HD_SLAM = 90 / 130, HD_ARMOUR = 0.7; let HD_NEXT = 0.7; // (1.8.4: was 0.7, 0.5, 110 / 130, 0.8; 1.8.7: HD_NEXT back to 0.7, every combo is held at 289 now anyway)
if (HD_ON && typeof dmgTune === 'function') {
  const base = dmgTune;
  dmgTune = function (a, h, dmg) {
    const out = base.apply(this, arguments);
    if (a.key !== 'alchemist' || !(out > 0) || h.superHit || (a.move && a.move.super)) return out;
    const d = other(a); if (!d) return out;
    if (!(d.combo > 1)) { d.hdThrow = h.label === 'Orbit Clutch'; return Math.max(1, Math.round(out * (h.label === 'Golem Slam' ? HD_SLAM : a.ch.fused ? HD_ARMOUR : 1))); }
    return Math.max(1, Math.round(out * (d.hdThrow ? HD_THROWN : HD_NEXT))); };
}
