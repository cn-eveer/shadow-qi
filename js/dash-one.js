'use strict';
/* ================= one dash speed (1.8.6; owner: 'the dash speed to be consistent, not too fast, not slow when the enemy is far') =================
   Dashes used to cover whatever distance in a fixed number of frames: 7 px a frame near, up to 48 from far away. Now every dash and leap runs 14 px a frame (D1_ON, js/spec-engine.js: also the
   air supers, js/super-air-home.js, and Mirai's lunges): from further away it takes longer, and past its fixed travel it falls short and misses.
   Here: Leo's and Casey's own step tracks. The step ends on the same frame as before, it only starts later, so no frame data changes. Not covered on purpose: teleports, and Miles (a constant 46 px a frame). */
const D1_V = 14;
const d1Track = q => { const r = []; for (let i = 1; i < q.length; i++) { const [f0, x0] = q[i - 1], [f1, x1] = q[i], n = Math.max(1, Math.ceil(Math.abs(x1 - x0) / D1_V)); r.push([Math.max(f0, f1 - n), x0], [f1, x1]); } return r; };
if (D1_ON) for (const T of [typeof KN !== 'undefined' ? KN : {}, typeof KO !== 'undefined' ? KO : {}]) for (const R of Object.values(T)) if (R && R.dx && R.c && /→ →|← ←/.test(R.c) && !R.sup) R.dx = d1Track(R.dx);
