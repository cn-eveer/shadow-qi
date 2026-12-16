'use strict';
/* The Desperation Tackle (↓ + P + K, or ↓ + O), the same for every fighter: it runs a short way (280 px) at one steady speed (18 px a frame) whatever the distance — the further they are,
   the later the blow comes out (the engine stretches the start-up to the arrival) — and it is not punished on guard (0, not minus) and has little recovery (16 frames).
   Loaded after the style files, before the demos. */
for (const key of ['ninja', 'brawler', 'staff', 'psychic', 'paladin', 'gunman', 'kappa', 'salary', 'kagu', 'mirai', 'tamer', 'miles']) { const S = SPEC[key], q = S && S.tackle && KSEQ[S.tackle]; if (!q) continue;
  q.travel = 280; q.dsp = 18; q.blk = 0; q.rec = 16; if (q.hits && q.hits[0]) q.hits[0].tr = 280; }
// 1.7.18: the Guard Dash has its blow back. It still runs the same fixed way (up to 280 px, stopping at the opponent's body), costs a third of the guard meter (TACKLE_GUARD, spec-kuro-tech.js) and is invincible
// from its first frame to the frame its blow comes out; the blow itself keeps its armor to the end of the active frames (it takes a hit and goes on), hits Mid and LAUNCHES (juggle: the opponent can be hit in the air, 60 base damage
// (Kuro, Tetsu, Mei 70)), and 0 on guard (not punished), 16F recovery. A whiff: the dash only. Only the label is new ('Guard Dash'); the blow keeps the old row.
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments);
  if (mv && mv.kTackle && !mv.tkWrapped) { mv.tkWrapped = true; mv.label = 'Guard Dash';
    const of = mv.onFrame; mv.onFrame = function (f2, o2, mf) { if (mf <= mv.startup) f2.invul = Math.max(f2.invul || 0, 2); return of.apply(this, arguments); }; }
  return mv; }; }
