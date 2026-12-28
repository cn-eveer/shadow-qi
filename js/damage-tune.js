// Damage (1.7.23, owner: 'the lvl2 should be 280 and throw should be 200'). Totals are for a standalone hit on a standing opponent; combos, counters and punishes
// still scale from there. Each number below is what the move dealt before, so k = target / before. Loaded last; hits.js calls dmgTune on every blow.
// 1.8.4 (owner: 'the throws should have lesser damage and reduce the guard meter more'): a throw does 120 and cuts 40 off the guard meter (js/throws.js TH_GUARD).
const DT_ON = true, DT_THROW = 120, DT_LV2 = 280;
const DT_THROWN = { grab_ninja: 216, grab_brawler: 190, grab_staff: 216, grab_psychic: 266, grab_paladin: 173, grab_kappa: 175, grab_gunman: 175, grab_salary: 173, grab_kagu: 216, grab_mirai: 237, grab_miles: 216, grab_kanade: 216, grab_kourai: 216, urBackThrust: 86, 'Golem Grab': 38, 'Orbit Clutch': 38 };
const DT_SUPER = { kLv2: 206, kLv2Air: 207, tLv2: 244, tLv2Air: 247, mLv2: 244, mLv2Air: 247, lyraPrism: 246, alOath: 193, kpRapids: 241, jeBarrage: 246, taPaper: 241, alOpus: 234, kgLv2: 251, kgLv2Air: 247, mrLv2: 264, mrLv2Air: 438, urLv2: 246, urLv2Air: 247, mlLv2: 242, mlLv2Air: 224, knLv2: 280, knLv2Air: 232 };
const DT_K = { 'Qi Wave': 0.7 }; // (1.8.4: Tetsu's Qi Wave 96 -> 67: it crosses the whole stage and is only -5 on guard)
function dmgTune(a, h, dmg) {
  if (!DT_ON || !(dmg > 0)) return dmg;
  if (a.key === 'brawler' && DT_K[h.label]) return Math.max(1, Math.round(dmg * DT_K[h.label]));
  const id = a.move && a.move.id, k = DT_SUPER[id] ? DT_LV2 / DT_SUPER[id] : DT_THROWN[id] ? DT_THROW / DT_THROWN[id] : DT_THROWN[h.label] ? DT_THROW / DT_THROWN[h.label] : 0;
  if (!k) return dmg;
  if (a.dtSerial !== a.serial) { a.dtSerial = a.serial; a.dtCarry = 0; } // (a many-hit super: carry the rounding, so the total comes out exact)
  const want = dmg * k + a.dtCarry, out = Math.max(1, Math.round(want)); a.dtCarry = want - out; return out; }
