/* Longer supers (1.7.16, owner: 'make the active frame longer, more hits' for every fighter).
   Data transform on SPEC_DATA / SPEC_CFG (loaded after miles-data.js, before spec-engine.js): each Lv2 / Lv3 super row of the data-driven
   fighters gets extra hits inserted before its finisher (a copy of the hit before it, same gap), and the per-hit arrays of the config
   (poses, winds, boxes, hitMoves) get the same copies. Total damage stays what it was (re-spread, finisher x2). Mirai has her own script. */
const SL_ON = true;
const SL_PLAN = { // [kind] -> how many hits (1 hit = one gap) / which hits to copy
  ninja: { lv2: 3, lv2a: 3, lv3: 3 }, brawler: { lv2: 3, lv2a: 3, lv3: 3, lv3a: 3 }, staff: { lv2: 3, lv2a: 3, lv3: 3, lv3a: 3 },
  kagu: { lv2: 'pair2', lv2a: 3, lv3: 3, lv3a: 3 }, miles: { lv2: 3, lv2a: 3, lv3: 3, lv3a: 3 }, tamer: { lv2a: 4 },
};
if (SL_ON && typeof SPEC_DATA !== 'undefined') for (const key in SL_PLAN) {
  const plan = SL_PLAN[key];
  for (const r of SPEC_DATA[key] || []) {
    if (!/Punch \+ Kick/.test(r.c) || r.c.startsWith('↓') || r.c === 'Punch + Kick') continue;
    const air = /^\(in air\)/.test(r.c), l2 = /← ←/.test(r.c), kind = (l2 ? 'lv2' : 'lv3') + (air ? 'a' : '');
    const want = plan[kind]; if (!want) continue;
    const cfg = (SPEC_CFG[key].supers || {})[r.c]; if (!cfg) continue;
    const H = r.hits, L = H.length, fin = L - 1;
    const src = want === 'pair2' ? [fin - 2, fin - 1, fin - 2, fin - 1] : Array(want).fill(fin - 1);
    const total = H.reduce((s, h) => s + (h.dm || 0), 0);
    const arrs = ['poses', 'winds', 'boxes', 'hitMoves'].filter(a => Array.isArray(cfg[a]) && cfg[a].length === L);
    src.forEach((si, n) => {
      const at = fin + n; // insert before the (moving) finisher
      const copy = JSON.parse(JSON.stringify(H[si + (si >= fin ? 0 : 0)]));
      H.splice(at, 0, copy);
      for (const a of arrs) cfg[a].splice(at, 0, cfg[a][Math.min(si, cfg[a].length - 1)]);
      if (Array.isArray(r.z)) r.z.splice(at, 0, r.z[Math.min(si, r.z.length - 1)]);
    });
    if (total > 0) { const n = H.length, W = H.map((h, i) => i === n - 1 ? 2 : 1), S = W.reduce((a, b) => a + b, 0); H.forEach((h, i) => { h.dm = Math.max(1, Math.round(total * W[i] / S)); }); }
  }
}
