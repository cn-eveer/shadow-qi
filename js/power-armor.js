'use strict';
/* ================= armor and the punish (1.8.7, owner: 'Tetsu and Hohen have an armor and are almost non punishable during power up') =================
   (1) Everybody: once an armored attack has been GUARDED its armor is gone, so the punish always lands (the 8 frames of armor after the blow used to soak it).
   (2) Tetsu powered up: one hit of armor on his I, K, ↓ + I, ↓ + K and his specials only (not on U, J, their ↓ versions or string steps)
       and lows and 対アーマー go through it from the first frame (his start-up used to beat them as well). His armored specials are not invincible while he is powered up (js/owner-tune.js).
   (3) Hohen in the golem armour takes 80 % of the damage (was 55): FUSED_CH.takeMul in js/alchemist.js.
   (4) EVERY fighter, every armored attack (owner: 'armor during only the active frame', 'for everyone'): armor only while the blow is out, none in the start-up or the recovery
       (an anti-air against an attack from the air keeps its own armor).
   The Guard Dash and supers are not touched. Loaded after every other hasArmor wrapper. PWA_ON = false to measure without it. */
let PWA_ON = true;
const PWA_HEAVY = new Set(['Qi Palm', 'Axe Kick', 'Rising Fist', 'Qi Sweep']);
let PWA_PROBE = false; // (true while js/armor-rules.js asks 'has this move armor at all?')
{ const base = armorProbe; armorProbe = function () { const w = PWA_PROBE; PWA_PROBE = true; try { return base.apply(this, arguments); } finally { PWA_PROBE = w; } }; }
const pwaLive = (f, m) => !(f.pre > 0) && f.mf > (m.hitFrom != null ? m.hitFrom : m.startup) && f.mf <= m.startup + (m.active || 0); // (the same window in which the blow can hit)
const pwaTetsu = f => PWA_ON && f && f.key === 'brawler' && f.kAwake > 0;
{ const base = hasArmor; hasArmor = function (f) {
  const m = PWA_ON && f && f.state === 'attack' && f.move;
  if (m && !m.super && !m.kTackle) {
    if (f.hitConnected && f.lastResult === 'block' && f.mf > m.startup) return false; // (1)
    if (pwaTetsu(f) && !(typeof aaArmor === 'function' && aaArmor(f))) { // (2)
      if (PR_THRU || m.inString || (m.normal && !PWA_HEAVY.has(m.label))) return false;
    }
    if (!PWA_PROBE && !(typeof aaArmor === 'function' && aaArmor(f)) && !pwaLive(f, m)) return false; } // (4)
  return base.apply(this, arguments); }; }
