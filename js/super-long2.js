/* Longer supers, part 2 (1.7.16, owner: 'active frame longer by 30F, more hits, every fighter').
   The hand-built Lv2 / Lv3 supers of Lyra, Aldric, Kappa, Jesse and Tanaka are made in their own style files with specSeqDef; this wrapper (loaded right
   after spec-engine.js) inserts extra copies of the hit before the finisher, enough to add SL2_ADD frames of active time, and lengthens the config
   arrays that have one entry per hit. Damage total is kept. Switch off with SL2_ON = false. */
const SL2_ON = true, SL2_ADD = 30, SL2_OWNERS = new Set(['paladin', 'kappa', 'salary']);
if (SL2_ON && typeof specSeqDef === 'function') {
  const base = specSeqDef;
  specSeqDef = function (r, t, extra) {
    if (!extra || !SL2_OWNERS.has(extra.owner) || !(extra.sup === 2 || extra.sup === 3) || !r.hits || r.hits.length < 3) return base.apply(this, arguments);
    const H = r.hits, L = H.length, fin = L - 1, src = H[fin - 1], gap = Math.max(4, src.su + (src.ac || 0) * 0), k = Math.ceil(SL2_ADD / gap);
    const total = H.reduce((s, h) => s + (h.dm || 0), 0), arrs = ['poses', 'winds', 'boxes', 'hitMoves'].filter(a => Array.isArray(t[a]) && t[a].length === L);
    for (let n = 0; n < k; n++) { H.splice(fin + n, 0, JSON.parse(JSON.stringify(src))); for (const a of arrs) t[a].splice(fin + n, 0, t[a][fin - 1]); }
    if (total > 0) { const n = H.length, W = H.map((h, i) => i === n - 1 ? 2 : 1), S = W.reduce((a, b) => a + b, 0); H.forEach((h, i) => { h.dm = Math.max(1, Math.round(total * W[i] / S)); }); }
    return base.call(this, r, t, extra);
  };
}
