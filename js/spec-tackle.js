'use strict';
/* The Desperation Tackle (↓ + P + K, or ↓ + O), the same for every fighter: it runs a short way (280 px) at one steady speed (18 px a frame) whatever the distance — the further they are,
   the later the blow comes out (the engine stretches the start-up to the arrival) — and it is not punished on guard (0, not minus) and has little recovery (16 frames).
   Loaded after the style files, before the demos. */
for (const key of ['ninja', 'brawler', 'staff', 'psychic', 'paladin', 'gunman', 'kappa', 'salary', 'kagu', 'mirai', 'tamer', 'miles']) { const S = SPEC[key], q = S && S.tackle && KSEQ[S.tackle]; if (!q) continue;
  q.travel = 280; q.dsp = 18; q.blk = 0; q.rec = 16; if (q.hits && q.hits[0]) q.hits[0].tr = 280; }
