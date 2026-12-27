'use strict';
/* Kuro's techniques (and Tetsu's extra strings, below), reworked on request (they no longer follow the frame data page here):
   - every technique (→ / ← commands, ground and air) is one hit: the first hit's timing and hit area, with the last hit's result
     (launch, bounce, knockdown, stun), recovery and guard value; its damage is about three quarters of the old total;
   - → → + J (Ox Stampede Kick) is his own charging ox kick (no clones), recovering quickly, and goes on with J (Boar Stomp Kick),
     U (Snake Strike) or I (Dog Bite Cut);
   - → → + K (Dragon Drop Kick) is the dive alone, bouncing them off the floor on a hit, and goes on with J (Rat Dash Kick) or K (Ox Push, knockdown);
   - → → + I (Dog Kunai Slash) goes on with I (Dog Cross Cut: through them, the cut lands from behind);
   - → → + U (Snake Rising Fang) dashes in like → → + J, at the same pace (a plain hit since 1.7.8: no launch, as for everyone's → → + U and → → + J).
   Supers keep all their hits. Loaded after spec-data.js, before spec-engine.js. */
{
  const D = SPEC_DATA.ninja, by = c => D.find(r => r.c === c), r5 = v => Math.max(5, Math.round(v / 5) * 5);
  const one = (c, pick, set) => { const r = by(c); if (!r || r.hits.length < 2) return; const H = r.hits, last = H[H.length - 1], h = H[pick || 0];
    const sum = H.reduce((s, x) => s + (x.dm || 0), 0);
    r.hits = [{ ...h, l: r.nm, rc: last.rc, g: last.g, ht: last.ht, cx: last.cx, dm: r5(sum * 0.75), ...(set || {}) }]; };
  one('(in air) → → + I', 0, { su: 9, ac: 18, rc: 10, dm: 40, g: -14 }); // (1.7.14: vanishes, reappears 70 px in front of them, then a normal mid blow)
  one('(in air) ← ← + K', 0, { su: 10, ac: 18 }); // (a forward somersault, the heel coming down in front)
  one('← → + U');
  one('→ → + U', 0, { su: 24, tr: 176 }); // (the same dash as → → + J: 24 frames, up to 300 px)
  one('→ → + I', 0, { ht: 4 }); // (leaves them standing: I goes on through them)
  one('→ → + K', 0, { ht: 'hit:bounce' });
  one('← ← + I'); one('← ← + J'); one('← ← + K');
  { const r = by('← ← + U'); if (r && r.hits.length > 2) { const H = r.hits, last = H[H.length - 1]; r.hits = [H[0], { ...last, su: H[1].su, l: 'Ram Toss', dm: 40 }]; } } // (the parry, then one counter: the Ram Toss)
  { const r = by('← ← + J'); if (r) r.nm = 'Rat Feint Sweep', r.hits = [{ l: 'Rat Feint Sweep', h: 'low', su: 30, ac: 10, rc: 18, g: -14, ht: 'hit:down', a: [30, 90, 0, 20], dm: 40, tr: 176 }]; } // (a feint dash, then J = low sweep or K = overhead heel, see moves.js)
  { const r = by('→ → + J'); if (r) r.hits = [{ l: 'Ox Stampede Kick', h: 'mid', su: 24, ac: 6, rc: 16, g: -4, ht: 6, a: [40, 88, 60, 118], dm: 55, tr: 176 }]; }
}
// Tetsu's strings (on request: the page gives him only U, I and K, K): three more, built like the page's strings (the first hit is the normal itself)
{ const B = SPEC_DATA.brawler, nr = c => B.find(r => r.c === c).hits[0], add = (c, nm, hs) => { if (!B.some(r => r.c === c)) B.push({ c, nm, hits: [{ ...nr(c[0]), rc: null, g: null, ht: null }, ...hs] }); };
  add('U, U, K', 'Twin Jab Stamp', [{ l: 'Twin Qi Jab', h: 'high', su: 8, ac: 3, rc: 10, g: -1, ht: 6, a: [51, 82, 94, 110], st: 10, dm: 28 },
    { l: 'Stamping Kick', h: 'mid', su: 14, ac: 4, rc: 20, g: -8, ht: 'hit:kd', a: [46, 86, 40, 90], st: 20, dm: 60 }]);
  add('J, I', 'Kick-Palm Burst', [{ l: 'Kick-Palm Burst', h: 'high', su: 12, ac: 4, rc: 18, g: -4, ht: 'hit:kd', a: [53, 92, 98, 118], st: 10, dm: 65 }]);
  add('I, I', 'Iron Elbow', [{ l: 'Iron Elbow', h: 'mid', su: 14, ac: 4, rc: 22, g: -6, ht: 'hit:down · wall splat', a: [40, 82, 80, 120], st: 18, dm: 70 }]); }
// ↓ + P + K (on request): no Lv1 super any more — a desperation tackle (捨て身タックル) for Kuro, Tetsu and Mei: it costs guard meter, not MP,
// 1.7.1: everyone has the three-hit strings U, U, U / U, U, I / U, U, K — Kuro gains U, U, I; Tetsu gains U, U, U and U, U, I; Mei gains U, U and all three
{ const rowOf = (k, c) => SPEC_DATA[k].find(r => r.c === c), first = (k, c) => ({ ...rowOf(k, c).hits[0], rc: null, g: null, ht: null }), cl = h => JSON.parse(JSON.stringify(h)), put = (k, c, nm, hs) => { if (!rowOf(k, c)) SPEC_DATA[k].push({ c, nm, hits: hs }); };
  { const u2 = cl(rowOf('ninja', 'U, U, U').hits[1]), up = cl(rowOf('ninja', 'U, I').hits[1]); put('ninja', 'U, U, I', 'Rat Rising Tusk', [first('ninja', 'U'), u2, up]); }
  { const b2 = cl(rowOf('brawler', 'U, U, K').hits[1]), up = cl(rowOf('brawler', 'U, I').hits[1]);
    put('brawler', 'U, U, U', 'Twin Jab Palm', [first('brawler', 'U'), b2, { l: 'Qi Palm Thrust', h: 'mid', su: 11, ac: 4, rc: 22, g: -8, ht: 'hit:down', a: [52, 92, 94, 116], st: 12, dm: 55 }]);
    put('brawler', 'U, U, I', 'Twin Jab Upper', [first('brawler', 'U'), b2, up]); }
  { const m2 = { l: 'Staff Tap 2', h: 'high', su: 9, ac: 3, a: [50, 88, 94, 112], st: 10, dm: 28, cx: 'super' }, up = cl(rowOf('staff', 'U, I').hits[1]);
    put('staff', 'U, U, U', 'Staff Flurry', [first('staff', 'U'), m2, { l: 'Pole Drive', h: 'mid', su: 12, ac: 4, rc: 22, g: -8, ht: 'hit:down', a: [55, 100, 90, 116], st: 12, dm: 55, cx: 'super' }]);
    put('staff', 'U, U, I', 'Staff Cloud Lift', [first('staff', 'U'), m2, up]);
    put('staff', 'U, U, K', 'Staff Ram Chain', [first('staff', 'U'), m2, { l: 'Butt Drive', h: 'mid', su: 15, ac: 4, rc: 24, g: -12, ht: 'hit:kd', a: [50, 104, 60, 104], st: 14, dm: 60, cx: 'super' }]); }
  // J, J / J, K / J, J, K for the three who had no J string
  { const jj = (k, l2, kick) => { put(k, 'J, J', l2.nm, [first(k, 'J'), l2.h]); put(k, 'J, K', kick.nm, [first(k, 'J'), kick.h]); put(k, 'J, J, K', l2.nm + ' + ' + kick.nm, [first(k, 'J'), cl(l2.h), cl(kick.h)]); };
    jj('ninja', { nm: 'Boar Twin Kick', h: { l: 'Boar Stomp Kick 2', h: 'high', su: 8, ac: 3, a: [46, 80, 90, 106], st: 8, dm: 28, cx: 'super' } }, { nm: 'Boar Heel Drop', h: { l: 'Rat Rear Kick', h: 'mid', su: 12, ac: 4, rc: 22, g: -12, ht: 'hit:kd', a: [48, 92, 60, 100], st: 12, dm: 60, cx: 'super' } });
    jj('brawler', { nm: 'Twin Quick Kick', h: { l: 'Quick Kick 2', h: 'high', su: 8, ac: 3, a: [46, 80, 90, 106], st: 8, dm: 30, cx: 'super' } }, { nm: 'Quick Heel Smash', h: { l: 'Heel Smash', h: 'mid', su: 12, ac: 4, rc: 22, g: -12, ht: 'hit:kd', a: [48, 92, 60, 100], st: 12, dm: 62, cx: 'super' } });
    jj('staff', { nm: 'Twin Butt Strike', h: { l: 'Butt Strike 2', h: 'high', su: 8, ac: 3, a: [46, 70, 90, 106], st: 8, dm: 26, cx: 'super' } }, { nm: 'Butt Smash', h: { l: 'Butt Smash', h: 'mid', su: 13, ac: 4, rc: 24, g: -12, ht: 'hit:kd', a: [50, 100, 60, 104], st: 12, dm: 60, cx: 'super' } }); }
}
// has armor from its first frame to the end of its hit, and launches on a hit
const TACKLE_GUARD = 45; // (of the 100 guard meter; 1.8.4, owner: 'all the armor dashes should have more usage on guard meter'; was a third)
for (const k of ['ninja', 'brawler', 'staff']) { const r = SPEC_DATA[k].find(x => x.c === 'Punch + Kick'); if (!r) continue;
  r.nm = 'Desperation Tackle'; r.c = '↓ + Punch + Kick'; /* (↓ + P + K: P + K is the 1-bar power-up) */ delete r.z; r.hits = [{ l: 'Desperation Tackle', h: 'mid', su: 16, ac: 6, rc: 26, g: -14, ht: 'hit:launch', a: [20, 75, 40, 130], dm: 70, tr: 150, cx: null }]; }
// the follow-ups: string hits out of a technique (pressed during it, or in the first frames of its recovery)
const KURO_FOLLOW = { cloneStrike: { lk: 'kfBoar', lp: 'kfSnake', hp: 'kfDog' }, teleKick: { lk: 'kfRat', hk: 'kfBull' }, swordSlash: { hp: 'kfCross' } };
const KURO_FOLLOW_Z = { 'Snake Strike': '巳', 'Dog Bite Cut': '戌', 'Rat Dash Kick': '子', 'Ox Push': 'B', 'Horse Hoof Dive': 'B', 'Dog Cross Cut': '戌', 'Rat Low Sweep': '子', 'Rat Heel Drop': '子' }; // (the animal each one shows: B is the bull, drawn apart from the ox; in-air ↓ + K, Horse Hoof Dive, shows it too)
// (display rows for the follow-ups: the sample combos and labels name them — the moves themselves are built in spec-engine.js)
{ const D = SPEC_DATA.ninja, by = c => D.find(r => r.c === c), FU = [['→ → + J', 'J', 'Boar Stomp Kick', 'high'], ['→ → + J', 'U', 'Snake Strike', 'low'], ['→ → + J', 'I', 'Dog Bite Cut', 'high'],
  ['→ → + K', 'J', 'Rat Dash Kick', 'mid'], ['→ → + K', 'K', 'Ox Push', 'mid'], ['→ → + I', 'I', 'Dog Cross Cut', 'high'], ['← ← + J', 'J', 'Rat Low Sweep', 'low'], ['← ← + J', 'K', 'Rat Heel Drop', 'high']];
  for (const [t, b, l, h] of FU) { const r = by(t); if (r && !by(t + ', ' + b)) D.push({ c: t + ', ' + b, nm: l, hits: [r.hits[0], { l, h, su: 8, ac: 4, dm: 0 }] }); } }
