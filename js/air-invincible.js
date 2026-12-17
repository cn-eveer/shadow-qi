'use strict';
/* ================= invincible in the air (1.7.14, owner) =================
   While one of these techniques carries its user through the air (more than 10 px off the floor) no blow hurts him — and ANTI-AIR blows
   are the answer: a blow that comes from an anti-air technique (js/anti-air.js lists: AA_IDS / AA_LABELS) still lands, as a normal hit.
   Invincible air techniques: Tetsu ← ← + K Cyclone Lariat, Mei ← ← + I Cloud Somersault, Kuro ← ← + K Rabbit Moon Leap and → → + K Dragon Drop Kick.
   Lyra's and Jesse's answers: Lyra → → + K Spirit Fist; Jesse ← ← + J Backflip Shot and ↓ + I Sky Shot (the shots count by their own label,
   so a bullet already in flight still catches him). Grabs never catch someone in the air anyway. */
const AIR_INV = { brawler: ['Cyclone Lariat'], staff: ['Cloud Somersault'], gunman: ['Jump Shot', 'Backflip Shot'], ninja: ['Rabbit Moon Leap', 'Dragon Drop Kick', 'Dragon Drop Kick (dive)'] };
const AA_BLOW_LABELS = { psychic: ['Spirit Fist'], gunman: ['Backflip Shot', 'Sky Shot'] };
const aaBlow = (a, h) => !!a && ((a.move && ((AA_IDS[a.key] || []).includes(a.move.id) || (AA_LABELS[a.key] || []).includes(a.move.label))) || (h && (AA_BLOW_LABELS[a.key] || []).includes(h.label)));
{ const base = update; update = function (f, o, inp) { const mv = f && f.state === 'attack' && f.move; f.airInvOn = !!(mv && AIR_INV[f.key] && AIR_INV[f.key].includes(mv.label) && (f.y > 10 || (f.key === 'brawler' && mv.id === 'tornado' && f.mf >= 8 && f.mf <= mv.startup + mv.active))); /* (1.7.16, owner: Tetsu's flat Cyclone Lariat spin is invincible from its run to the end of the active frames) */ return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) { if (d && d.airInvOn && d.state === 'attack' && !aaBlow(a, h)) return null; return base.apply(this, arguments); }; }
