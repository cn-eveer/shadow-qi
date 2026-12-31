'use strict';
/* Anti-airs: Kuro's ← ← + K, Tetsu's ← ← + K, Mei's ← ← + J and ← ← + K, Lyra's → → + K and Kappa's K and Jesse's ← ← + J have armor against jump attacks and overheads — an attacker in the air, or a blow from above —
   which land and hurt a little but don't stop them, so the technique wins. Against anything else they have no extra armor.
   And Overheads (頭上段): Tetsu's → → + U, Mei's → → + K and ← ← + I, Lyra's → → + I, Aldric's → → + K, Kappa's → → + K, Jesse's ← ← + U. Tetsu's ← ← + K, K and K, K's heel are mids. (The spec data's heights are read before the table.) */
let AA_CTX = null;
const AA_IDS = { ninja: ['vanishDrop'], brawler: ['tornado'], staff: ['vaultBack', 'mCloudUpper', 'mCloudSpin'], psychic: ['forceWave'], gunman: ['gnBackflip'], salary: ['taDogeza', 'taAAscend', 'taDHook'], tamer: ['urTalon'] }, AA_LABELS = { gunman: ['Sky Shot'], brawler: ['Rising Fist'], kappa: ['Beak Snap'], paladin: ["Heavy Cleave"], mirai: [], kanade: ['Cymbal Riser'], kourai: ['Rising Horn'], miles: ['Rising Heel', 'Rising Liner', 'Vertical Liner'] }; // (1.7.7: Tanaka's devil — Hellfire Geyser, Aldric — Heaven's Rise, Mirai — Sky Lift, Hohen — Pillar Spike, below: every fighter and every form has an anti-air)
const aaOverhead = (a, h) => !!(a && h && ((a.y || 0) > 12 || h.meteor || h.overhead || h.ovh || (heightOfLabel(a.key, h.label) === 'ovh')));
{ const base = applyHit; applyHit = function (a, d, h) { const prev = AA_CTX; AA_CTX = { air: aaOverhead(a, h) }; try { return base.apply(this, arguments); } finally { AA_CTX = prev; } }; }
function aaArmor(f) { const mv = f && f.move; return !!(AA_CTX && AA_CTX.air && isSpec(f) && f.state === 'attack' && mv && ((AA_IDS[f.key] && AA_IDS[f.key].includes(mv.id)) || (AA_LABELS[f.key] && AA_LABELS[f.key].includes(mv.label))) && f.mf >= 2); } // (strong blows stop Tetsu and Jesse as a rule; an air attack or an overhead doesn't stop their anti-air)
{ const base = hasArmor; hasArmor = function (f) { if (aaArmor(f)) return true; return base.apply(this, arguments); }; }
if (SPEC.mirai) Object.assign(SPEC.mirai.HT, { 'Jet Dive': 'ovh', 'Jet Plunge': 'ovh' }); // (1.7.7: an overhead for Mirai and for Kagura — a dive from above)
if (SPEC.kagu) Object.assign(SPEC.kagu.HT, { 'Tenth Form: Dripping Fire': 'ovh', 'Dripping Fire (dive)': 'ovh' });
{ const base = hasArmor; hasArmor = function (f) { const mv = f && f.key === 'alchemist' && f.state === 'attack' && f.move; if (mv && mv.id === 'afPillar' && mv.label === 'Pillar Spike' && AA_CTX && AA_CTX.air && f.mf >= 2) return true; return base.apply(this, arguments); }; } // (Hohen in armour: the Pillar Spike has armor against jump attacks and overheads, like the other anti-airs)
if (SPEC.brawler) Object.assign(SPEC.brawler.HT, { 'Meteor Fist': 'ovh', 'Cyclone Lariat': 'mid', 'Axe Kick': 'ovh', 'Crescent Heel (overhead)': 'ovh' });
if (SPEC.staff) Object.assign(SPEC.staff.HT, { 'Rising Staff': 'mid', 'Long Staff Lunge': 'mid', 'Cloud Rising Upper': 'mid', 'Cloud Step': 'mid', /* (1.7.16, owner: 'Mei: the hit area, the label and what you see disagree': their drawn staff and boxes are at chest height) */ 'Cloud Dive Strike': 'ovh', 'Cloud Somersault': 'ovh', 'Cyclone Cartwheel': 'ovh', 'Cartwheel Kick': 'ovh', 'Cartwheel Staff': 'ovh', 'Cyclone Launch': 'ovh' });
// 1.7.16: Mei's new string steps and the Cloud Dragon Barrage are body-height blows (上段 type 2): they hit a crouching fighter too (the 1st thrust of I, I, I is her I, a high)
if (typeof HEIGHTS !== 'undefined') { const H = HEIGHTS.staff = HEIGHTS.staff || {}; for (const l of ['Dragon Thrust 2', 'Dragon Thrust 3', 'Dragon Thrust 1', 'Dragon Thrust 4', 'Dragon Thrust 5', 'Dragon Thrust 6', 'Cloud Whirl 1', 'Cloud Whirl 2', 'Cloud Whirl 3', 'Cloud Whirl 4', 'Cloud Whirl 5', 'Rising Dragon']) H[l] = 'mid'; }
if (SPEC.psychic) Object.assign(SPEC.psychic.HT, { 'Falling Star': 'ovh' });
if (SPEC.paladin) Object.assign(SPEC.paladin.HT, { 'Crusader Leap': 'ovh' });
if (SPEC.kappa) Object.assign(SPEC.kappa.HT, { 'Pounce': 'ovh' });
if (SPEC.gunman) Object.assign(SPEC.gunman.HT, { 'Dynamite': 'ovh' });
if (SPEC.ninja) Object.assign(SPEC.ninja.HT, { 'Dragon Drop Kick': 'ovh', 'Dragon Drop Kick (dive)': 'ovh', 'Rabbit Moon Leap': 'ovh' }); // (a dive from above: an overhead, like every attack made in the air)

// Lv2 and Lv3 supers (every fighter): an opponent in the air (launched, bounced, juggled) is held there while the super lasts, so every hit lands — before, one who fell and
// landed during the dash, the gathering or the storm was missed by the rest of the hits
{ const base = update; update = function (f, o, inp) { const mv = f && f.state === 'attack' && f.move;
  if (mv && mv.super && !mv.kTackle && !mv.kPower && isSpec(f) && o && o !== f && o.state === 'knock' && o.y > 0 && o.hp > 0 && !o.ko) { o.floatT = Math.max(o.floatT || 0, 3); o.vy = clamp(o.vy, -1, 2); }
  return base.apply(this, arguments); }; }

// (1.7.16, owner: 'Tetsu ← ← + K is not hitting' + 'animation = hit box = label': the Lariat's arm sweeps at 108-158 px, the head band, and a crouch ducks it; it is labelled for what it hits)
if (SPEC.brawler) SPEC.brawler.HT['Cyclone Lariat'] = 'mid';
