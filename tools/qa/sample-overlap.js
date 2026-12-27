// Near-duplicate sample combos: for every fighter, the pairs of samples that share most of their commands in the same order (longest common run of presses / the shorter list; 0.7 and up is listed).
// node tools/qa/run.js $PWD tools/qa/sample-overlap.js     (the lists are js/sample-set.js; steps come from COMBO_SET)
const code = s => { const i = s.inp || {}; return (i.ff ? 'ff' : i.bb ? 'bb' : i.down ? 'd' : '') + (i.grab ? 'G' : i.sup ? 'O' : { lp: 'U', hp: 'I', lk: 'J', hk: 'K' }[i.btn] || ''); };
const lcs = (a, b) => { const t = a.map(() => 0).concat(0).map(() => b.map(() => 0).concat(0)); for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) t[i][j] = a[i - 1] === b[j - 1] ? t[i - 1][j - 1] + 1 : Math.max(t[i - 1][j], t[i][j - 1]); return t[a.length][b.length]; };
const out = { samples: 0, pairs: [], sameOpener: {} };
for (const k of CHAR_ORDER) { const L = COMBO_SET[k].map(d => ({ n: d.name, c: d.steps.map(code).filter(Boolean) })); out.samples += L.length; const op = {};
  for (const l of L) (op[l.c[0]] = op[l.c[0]] || []).push(l.n); out.sameOpener[k] = Object.keys(op).length + '/' + L.length;
  for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const r = lcs(L[i].c, L[j].c) / Math.min(L[i].c.length, L[j].c.length); if (r >= 0.7) out.pairs.push([k, L[i].n, L[j].n, +r.toFixed(2), L[i].c.join(' '), L[j].c.join(' ')]); } }
return out;
