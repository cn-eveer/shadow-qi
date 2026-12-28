'use strict';
/* ================= Power-up length (1.7.16, owner: "at least 20 seconds, some 30") =================
   P + K (Kuro: Beast Chain, Tetsu, Mei, Lyra, Aldric, Kappa, Jesse, Tanaka, Hohen, Kagura, Mirai, Uru, Miles). The timer is f.kAwake (frames, 60 per second), set by
   specPowerOn / the awaken hit from SPEC_POWER[key].t. 20 s for the attacking power-ups, 30 s for the ones that change the whole fight (a field, the tide, a ward, the golem armour). */
const POWER_SEC = { ninja: 10, brawler: 10, staff: 10, gunman: 10, salary: 10, kagu: 10, mirai: 10, tamer: 10, miles: 10, kanade: 10, kourai: 10, psychic: 10, kappa: 10, paladin: 10, alchemist: 10 }; // (1.7.16 final, owner: every power-up lasts 10 s)
for (const k of Object.keys(POWER_SEC)) SPEC_POWER[k] = { ...(SPEC_POWER[k] || {}), t: POWER_SEC[k] * 60 };
