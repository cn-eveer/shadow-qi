'use strict';
/* ================= An attack that ends on the floor stays on the floor (1.8.5) =================
   After Mei's air ← ← + I / ← ← + K and Uru's air ← ← + K a leftover upward speed lifted them off again while they counted as standing (up to 250 px), so ground normals came out up there;
   Mei's J then stopped the game with an error (js/hits.js, hbAdjust). The speed is cleared when the attack ends on the floor. A wanted hop sets the state 'jump' itself and is not touched. Loaded after air-once.js. */
let AE_ON = true;
{ const base = update; update = function (f, o) { const was = f && f.state === 'attack' && f.y <= 0, r = base.apply(this, arguments);
  if (AE_ON && was && ['stand', 'walk', 'crouch', 'guard'].includes(f.state) && (f.vy > 0 || f.y > 0)) { f.vy = 0; f.y = 0; }
  return r; }; }
