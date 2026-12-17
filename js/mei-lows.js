'use strict';
/* Mei's low pair (1.7.16, owner: 'down J is not useful: make down K into down J; the new down K has longer reach, longer start-up and recovery,
   a heavy minus on guard, still minus on hit, and knocks down'). Loaded after mei-flow.js, before spec-engine.js (rows are read from SPEC_DATA.staff).
   ↓ + J  Low Sweep       (the old ↓ + K sweep, a little faster)  knockdown
   ↓ + K  Long Low Sweep  (NEW: the staff held at its full length + 60 px)  slow, long reach, heavy minus, knockdown */
const MEI_LOWS_ON = true;
if (MEI_LOWS_ON && typeof SPEC_DATA !== 'undefined' && SPEC_DATA.staff) {
  const rows = SPEC_DATA.staff, jRow = rows.find(r => r.c === '↓ + J'), kRow = rows.find(r => r.c === '↓ + K');
  if (jRow && kRow && jRow.hits[0].l === 'Low Butt Strike' && kRow.hits[0].l === 'Low Sweep') {
    const sw = { ...kRow.hits[0] };
    jRow.nm = 'Low Sweep'; jRow.hits = [{ ...sw, su: 14, ac: 5, rc: 26, g: -10, dm: 60, st: 20 }];
    kRow.nm = 'Long Low Sweep'; kRow.hits = [{ ...sw, l: 'Long Low Sweep', su: 24, ac: 6, rc: 42, g: -24, ht: 'hit:kd', a: [55, 185, 0, 24], dm: 76, st: 30 }];
  }
}
