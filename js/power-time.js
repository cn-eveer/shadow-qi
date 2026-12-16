'use strict';
/* ================= Power-up length (1.7.16, owner: "at least 20 seconds, some 30") =================
   P + K (Kuro: Beast Chain, Tetsu, Mei, Lyra, Aldric, Kappa, Jesse, Tanaka, Hohen, Kagura, Mirai, Uru, Miles). The timer is f.kAwake (frames, 60 per second), set by
   specPowerOn / the awaken hit from SPEC_POWER[key].t. 20 s for the attacking power-ups, 30 s for the ones that change the whole fight (a field, the tide, a ward, the golem armour). */
const POWER_SEC = { ninja: 20, brawler: 20, staff: 20, gunman: 20, salary: 20, kagu: 20, mirai: 20, tamer: 20, miles: 20, psychic: 30, kappa: 30, paladin: 30, alchemist: 30 };
for (const k of Object.keys(POWER_SEC)) SPEC_POWER[k] = { ...(SPEC_POWER[k] || {}), t: POWER_SEC[k] * 60 };
