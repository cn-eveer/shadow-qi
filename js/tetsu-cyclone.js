'use strict';
/* Tetsu's Cyclone Air Kick (air ← ← + K, id tCycloneAir): animation only (frames, boxes, damage untouched).
   He tucks and spins a full forward somersault through the start-up (a rolling cyclone) and the heel whips out level as he comes round upright. */
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments);
  if (!mv || !f || f.key !== 'brawler' || id !== 'tCycloneAir') return mv;
  const S0 = (mv.kHits && mv.kHits[0] && mv.kHits[0].su) || 10, TAU = Math.PI * 2;
  mv.kRot = (f2, mf) => mf >= 2 && mf < S0 ? f2.facing * TAU * ease(clamp((mf - 2) / Math.max(1, S0 - 4), 0, 1)) : 0; // (a full forward turn, upright again as the kick lands)
  mv.poseFn = (f2, mf) => mf < S0 - 3 ? POSES.tsCycloneW : mf < S0 + 12 ? POSES.tsCyclone : null; // (tucked while he rolls, then the whip)
  return mv; }; }
// the on-screen LAUNCH! / BOUNCE! words (and the limit notices) are not shown (owner)
{ const base = popText; popText = function (x, y, text) { if (/^(COUNTER LAUNCH!|LAUNCH!|BOUNCE!|LIFT LIMIT|BOUNCE LIMIT|打ち上げ！|バウンド！|打ち上げ上限|バウンド上限)$/.test(text)) return; return base.apply(this, arguments); }; }
