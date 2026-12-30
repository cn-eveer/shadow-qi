'use strict';
/* ================= armor rules (1.7.14, owner) =================
   無敵 (invincible) = takes no damage; アーマー (armor) = takes the damage and the move keeps going.
   Armor: only on 上段 blows (high, or the body-height 'HIGH (body)'), never on 中段 (overhead) or 下段 (low) moves;
   it costs guard meter per absorbed hit (more for a harder blow) and is gone when the meter is short/empty or the
   hit count is used up (multi-hit blows wear it out). Grabs and supers are not absorbed (hits.js). Not every special has it:
   one chosen technique per fighter (ARMOR_TABLE; the ones Tetsu, Aldric, Kappa and Miles already had stay, see below).
   Guard Dash (tackle), Tetsu's power-up, Lyra's anti-air armor are separate mechanics and are left alone. */
const ARMOR_TABLE = { // key: { label: [first armored frame, hits absorbed] }  (it runs to the end of the active frames)
  ninja: { 'Boar Tusk Tempest': [6, 1], 'Dog Cross Fang': [4, 1, 'half'], 'Ox Stampede Kick': [4, 1, 'half'], 'Dragon Drop Kick': [1, 1] }, // (Rat Feint Sweep: none any more, its blow is a low; 1.8.7: armor of every attack only while the blow is out, js/power-armor.js; before: 'dash': 1.7.14 owner, ← ← + J / → → + K are ARMORED during the dash — Rat until it stops, Dragon Drop until it reappears in the air (invincible there, js/air-invincible.js)) // ('half': Kuro's dashes — armor from the run until the FIRST HALF of the active frames is over; the other dash techniques, Rising Fang (low) and Dragon Drop (中段), stay without)
  staff: { 'Long Staff Lunge': [6, 1] },
  psychic: { 'Spirit Fist': [6, 1] },
  gunman: { 'Quick Draw': [5, 1], 'Roll Shot': [4, 1] },
  salary: { 'Paper Cut Dash': [6, 1] },
  kagu: { 'Third Form: Layered Flames': [6, 1] },
  mirai: { 'Jet Knuckle': [6, 1], 'Jet Charge': [4, 1] },
  tamer: { 'Don: Stampede Carry': [6, 1] },
  alchemist: { 'Elbow Drive': [6, 1] }, // (only inside a combo: as an opener it is an armor break, js/armor-break.js)
  kappa: { 'Pounce': [4, 1] }, // (→ → + K: owner asked for it although it is a 中段 — see ARMOR_KEEP)
};
// armor that existed before and is NOT allowed any more: these are 中段 / 下段 moves
const ARMOR_STRIP = { brawler: ['Cyclone Lariat', 'Rising Fist'], kappa: ['Shell Spin Dash'], alchemist: ['Bedrock Stride'] };
const ARMOR_KEEP = { kappa: ['Pounce'], ninja: ['Dragon Drop Kick'], kanade: ['Grand Lid'] }; // (owner exceptions; Casey's piano lid, 1.8.7 to 'no armor on 中段')
const armorStripped = (f, mv) => !!mv && !(ARMOR_KEEP[f.key] || []).includes(mv.label) && (mv.low === true || mv.overhead === true || (ARMOR_STRIP[f.key] || []).includes(mv.label));
const armorRow = (f, mv) => mv && ARMOR_TABLE[f.key] && ARMOR_TABLE[f.key][mv.label];
// guard meter taken by one absorbed hit: about 12 for a jab, 23 for a heavy blow (1.8.4: a third more)
function armorCost(d, h) { return Math.max(8, Math.min(24, Math.round((h.gdrain || 6) * 1.2 + (h.dmg || 0) * 0.27))); }
{ const base = hasArmor; hasArmor = function (f) {
  const mv = f && f.state === 'attack' && f.move; if (!mv) return base.apply(this, arguments);
  if (armorStripped(f, mv)) return typeof aaArmor === 'function' && aaArmor(f) && (f.armorHits || 0) < 1; // (1.8.4: no armor, except an anti-air against a blow from the air: Tetsu's Rising Fist lost to every jump attack)
  const row = armorRow(f, mv);
  if (row && !mv.super && !mv.parry) return f.mf >= row[0] && (row[2] !== 'half' || f.mf <= mv.startup + (mv.active || 0) + ARMOR_TAIL) && (row[2] !== 'dash' || (mv.id === 'teleKick' ? f.mf <= 10 : !!f.shadowRun)) && (f.armorHits || 0) < row[1] && !(f.guardOutT > 0) && f.guard > 0;
  const r = base.apply(this, arguments);
  if (r) { if (mv.armLast == null || f.mf > mv.armLast) mv.armLast = f.mf; return true; }
  // (1.7.14 owner, armor was too short: every armor goes on for ARMOR_TAIL more frames of the recovery)
  return mv.armLast != null && f.mf > mv.armLast && f.mf <= mv.armLast + ARMOR_TAIL && !mv.super && !mv.parry && (f.armorHits || 0) < 1 && !(f.guardOutT > 0) && f.guard > 0;
}; }
const ARMOR_TAIL = 8; // (frames of armor after the active frames; was 0)
{ const base = update; update = function (f, o, inp) { if (f && f.state === 'attack' && f.move) hasArmor(f); return base.apply(this, arguments); }; } // (keeps `armLast` current every frame)

/* ================= armored moves cost guard meter to USE (1.7.14, owner: "every attack that uses armor uses guard meter of a certain amount, and cannot be used if there is no guard meter") =================
   On top of the cost of every absorbed hit (armorCost): starting a technique that has armor at any frame takes ARMOR_USE_COST of the guard meter
   (guardIdle 0 = the meter does not refill at once); with the meter empty (guardOutT) or below the cost the move is refused: it is cancelled the frame it starts and the
   MP it would have cost is given back. Not charged: the Guard Dash (already pays a third), supers, parries, power-ups, a Beast Chain link, Tetsu's awakened state. */
const ARMOR_USE_COST = 20; // (1.8.4: was 10)
function armorProbe(f) {
  const mv = f && f.state === 'attack' && f.move; if (!mv || mv.super || mv.parry || mv.kTackle || mv.kPower || mv.kGrab || mv.id === 'alDesperate') return false;
  const row = armorRow(f, mv); if (row && !armorStripped(f, mv)) return true;
  const s = { mf: f.mf, g: f.guard, go: f.guardOutT, ah: f.armorHits }; f.guard = 100; f.guardOutT = 0; f.armorHits = 0; let ok = false;
  const end = Math.min(90, (mv.startup || 0) + (mv.active || 0));
  try { for (let m = 1; m <= end && !ok; m += 2) { f.mf = m; ok = !!hasArmor(f); } } catch (e) { ok = false; }
  f.mf = s.mf; f.guard = s.g; f.guardOutT = s.go; f.armorHits = s.ah; return ok;
}
{ const base = startMove; startMove = function (f, mv) {
  const m0 = f && f.meter, g0 = f && f.guard, r = base.apply(this, arguments);
  const m = f && f.state === 'attack' ? f.move : null;
  if (m && !m.armorPaid && !f.kChaining && !(f.kAwake > 0) && !m.chainN && !m.inString && !m.normal && armorProbe(f)) {
    m.armorPaid = true;
    if (f.guardOutT > 0 || f.guard < ARMOR_USE_COST) { f.meter = m0; endMove(f); f.atkCD = 0; setState(f, 'stand'); sfx('block'); }
    else { f.guard -= ARMOR_USE_COST; f.guardIdle = 0; }
  }
  return r; }; }
