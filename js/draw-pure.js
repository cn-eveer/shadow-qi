'use strict';
/* ================= Drawing never touches the game's random numbers (1.8.6; loaded last) =================
   A few drawn effects (the dust under Uru's mammoth, js/tamer-draw.js) took numbers from R(), the seeded stream both players of an online match share: whoever skipped a picture was a number behind,
   and from then on the two games were different ones. The stream is put back after every picture. Check: draw / no draw must give the same state. */
{ const b = render; render = function () { const r = rngState; try { return b.apply(this, arguments); } finally { rngState = r; } }; }
