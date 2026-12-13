'use strict';
/* The Desperation Tackle (↓ + P + K, or ↓ + O), the same for every fighter: it runs a short way (280 px) at one steady speed (18 px a frame) whatever the distance — the further they are,
   the later the blow comes out (the engine stretches the start-up to the arrival) — and it is not punished on guard (0, not minus) and has little recovery (16 frames).
   Loaded after the style files, before the demos. */
for (const key of ['ninja', 'brawler', 'staff', 'psychic', 'paladin', 'gunman', 'kappa', 'salary', 'kagu', 'mirai', 'tamer', 'miles']) { const S = SPEC[key], q = S && S.tackle && KSEQ[S.tackle]; if (!q) continue;
  q.travel = 280; q.dsp = 18; q.blk = 0; q.rec = 16; if (q.hits && q.hits[0]) q.hits[0].tr = 280;
  q.armor = null; if (q.hits && q.hits[0]) { q.hits[0].su = 6; q.hits[0].act = 2; } } // (1.7.16: no blow any more — see below; the start-up is just the stance, the engine stretches it to the arrival)
// 1.7.16: the tackle is a DASH ONLY. It runs the same fixed way (up to 280 px, stopping at the opponent's body), is invincible from its first frame to the end of the run, deals no damage,
// does not push or launch, and costs a third of the guard meter (TACKLE_GUARD, spec-kuro-tech.js). Nothing it drew as a blow can hit: the move's hit box is cleared and any hit from it is dropped.
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments);
  if (mv && mv.kTackle) { mv.kArm = null; mv.tkDash = true; mv.label = 'Guard Dash'; mv.dmg = 0; mv.lastDmg = 0; mv.kInv = [0, mv.startup + mv.active + 1]; mv.hitbox = null;
    const of = mv.onFrame; mv.onFrame = function (f2, o2, mf) { if (mf <= mv.startup + mv.active + 1) f2.invul = Math.max(f2.invul || 0, 2); const r = of.apply(this, arguments); mv.hitbox = null; return r; }; }
  return mv; }; }
{ const base = applyHit; applyHit = function (a, d, h) { if (a && a.state === 'attack' && a.move && (a.move.tkDash || a.move.id === 'alDesperate')) return null; return base.apply(this, arguments); }; }

