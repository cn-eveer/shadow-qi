// Sweeps CPU-vs-CPU fights for the opening movie: for every pairing in OP_MATCHES, plays many random seeds and scores the best stretch
// (damage both ways, combos, supers, variety of moves, little standing around). Prints the top seeds with their start step.
// usage: node tools/op-seeds.js [seeds=40] [pairIndex]   (needs playwright)
const { chromium } = require('playwright'); const path = require('path');
(async () => {
  const seeds = +process.argv[2] || 40, only = process.argv[3] != null ? +process.argv[3] : null;
  const b = await chromium.launch(), p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'index.html')); await p.waitForTimeout(1200);
  const out = await p.evaluate(({ seeds, only }) => {
    window.requestAnimationFrame = () => 0;
    const res = [];
    OP_MATCHES.forEach((m, mi) => {
      if (only != null && mi !== only) return;
      const cand = [];
      for (let seed = 1; seed <= seeds; seed++) {
        opPrepMatch({ a: m.a, b: m.b, seed, from: 0, hp: m.hp, pas: m.pas }); const rec = []; let ko = -1;
        for (let n = 0; n < 900; n++) {
          if (game.phase !== 'fight' && game.phase !== 'ko') break;
          opSim(); const [x, y] = fighters;
          rec.push({ h0: x.hp, h1: y.hp, c: game.combo && game.combo.n >= 2 ? game.combo.n : 0, s: game.superFlash ? 1 : 0, d: Math.abs(x.x - y.x), m0: x.state === 'attack' && x.move ? x.move.id : null, m1: y.state === 'attack' && y.move ? y.move.id : null, ph: game.phase });
          if (game.phase === 'ko' && ko < 0) ko = n;
        }
        const len = m.len; let best = null;
        for (let s = 0; s + len <= rec.length; s += 4) {
          if (s > 420) break;
          const w = rec.slice(s, s + len); let d0 = 0, d1 = 0, idle = 0, cmax = 0, sup = 0, prev = null; const mv = new Set();
          for (let i = 0; i < w.length; i++) { const r = w[i]; if (i) { d0 += Math.max(0, w[i - 1].h0 - r.h0); d1 += Math.max(0, w[i - 1].h1 - r.h1); } cmax = Math.max(cmax, r.c); if (r.s && !(prev && prev.s)) sup++; prev = r; if (r.m0) mv.add('a' + r.m0); if (r.m1) mv.add('b' + r.m1); if (r.d > 240 && !r.m0 && !r.m1) idle++; }
          const koIn = ko >= s && ko < s + len, koGood = ko >= s + len - 90 && ko <= s + len - 25;
          if (!m.fin && (koIn || w.some(r => r.ph === 'ko'))) continue; // only the finale may end in a K.O.
          if (m.fin && !koGood) continue;
          let score = (d0 + d1) / 12 + 6 * Math.min(cmax, 8) + 25 * Math.min(sup, 2) + 2.5 * Math.min(mv.size, 14) + ((m.pas ? d1 > 0 : d0 > 0 && d1 > 0) ? 22 : 0) - 0.35 * idle - s / 40;
          if (!best || score > best.score) best = { seed, from: s, score: Math.round(score), dmg: [d0, d1], combo: cmax, sup, moves: mv.size, idle, ko };
        }
        if (best) cand.push(best);
      }
      cand.sort((p, q) => q.score - p.score); res.push({ mi, pair: m.a + ' vs ' + m.b, top: cand.slice(0, 4) });
    });
    return res;
  }, { seeds, only });
  console.log(JSON.stringify(out, null, 1)); if (errs.length) console.log('PAGEERR', errs.slice(0, 3)); await b.close();
})();
