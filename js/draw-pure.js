'use strict';
/* ================= Drawing never touches the game's random numbers (1.8.6; loaded last) =================
   A few drawn effects (the dust under Uru's mammoth, js/tamer-draw.js) took numbers from R(), the seeded stream both players of an online match share: whoever skipped a picture was a number behind,
   and from then on the two games were different ones. The stream is put back after every picture. Check: draw / no draw must give the same state. */
{ const b = render; render = function () { const r = rngState; try { return b.apply(this, arguments); } finally { rngState = r; } }; }
/* Nothing learned in one match reaches the next (1.8.8). A blow missing from the height table and the reach of a blow were worked out the first time they landed and then kept until the page was closed:
   after a few matches one player's game knew other values than a freshly opened one, and an online match could drift apart (Lyra's Sky Fist: a low blow in one, a body blow in the other). */
{ const b = startRound; startRound = function (n) { if (n === 1) { for (const k of Object.keys(HEIGHTS_NOW)) delete HEIGHTS_NOW[k]; for (const k of Object.keys(LB_REACHED)) delete LB_REACHED[k]; } return b.apply(this, arguments); }; }
