'use strict';
/* Damage balance for Kuro, Tetsu and Mei (on request: "the damage is too much"; HP is 1000). Loaded after spec-styles.js, before spec-engine.js: it rewrites the `dm`
   of every hit in SPEC_DATA. The rules:
   - A non-super hit's damage is set by how punishable the move is on guard: the slower its recovery on guard (the worse its guard advantage g), the stronger it hits:
     D(g) = 16 + 4.2 × (−g), at least 14 and at most 80 (g of 0 or more: 14). Normals use D(g) × the fighter's factor; techniques use D(g) × 1.15 (45–85);
     shots, parry counters and set-ups 0.55–0.6× their old damage; jump attacks 0.5×; air techniques 70; the desperation tackle 60;
     a string's middle hits 0.55×, its last hit D(g).
   - Supers: a standalone Lv3 does 395 in all (just under 40% of the HP), a Lv2 245 (just under 25%), spread over its hits, the last one counting double. Inside a combo
     specDmg (spec-engine.js) takes 0.7× of that (about 277 and 172; it was 0.45×).
   Combo scaling and the power-up's ×1.25 are in specDmg, not here. */
const SPEC_DMG = {
  D: g => g == null || g >= 0 ? 14 : Math.max(14, Math.min(80, Math.round(16 + 4.2 * -g))),
  FAC: { ninja: 1.0, brawler: 1.12, staff: 1.0, psychic: 1.0 },
  SUPER_TOTAL: { 2: 245, 3: 395 }, SUPER_TOTAL_NINJA: { 2: 205, 3: 360 }, /* (1.7.22: Kuro's supers finish behind the opponent, so they carry about one hit less) */ SUPER_COMBO_K: 0.8, /* (1.8.6, owner: supers did too little; was 0.7, and lifts and bounces cut it again down to 0.49: js/hits.js SUP_COMBO) */ TACKLE: 60, AIR_TECH: 70,
  kind(c) { return /Punch \+ Kick/.test(c) ? (c.startsWith('↓') ? 'tackle' : c === 'Punch + Kick' ? 'power' : /← ←/.test(c) ? 'lv2' : 'lv3') : /^\(in air\) [→←]/.test(c) ? 'airtech' : /^\(in air\) /.test(c) ? 'air'
    : /^[→←] [→←] \+ [UIJK], [UIJK]$/.test(c) || /^← → \+ [UIJK], [UIJK]$/.test(c) ? 'follow' : /[→←]/.test(c) ? 'tech' : /, /.test(c) ? 'string' : 'normal'; },
};
{
  const sum = H => H.reduce((s, h) => s + (h.dm || 0), 0), spread = (H, total, w) => { const W = H.map((h, i) => w ? w(i, H.length) : 1), S = W.reduce((a, b) => a + b, 0); H.forEach((h, i) => { h.dm = Math.max(1, Math.round(total * W[i] / S)); }); };
  for (const key of ['ninja', 'brawler', 'staff']) { const fac = SPEC_DMG.FAC[key];
    for (const r of SPEC_DATA[key]) { const H = r.hits.filter(h => h.dm != null), kind = SPEC_DMG.kind(r.c); if (!H.length || !H.some(h => h.dm > 0)) continue; const last = H[H.length - 1], old = sum(H);
      if (kind === 'normal') { last.dm = Math.round(SPEC_DMG.D(last.g) * fac); }
      else if (kind === 'air') { for (const h of H) h.dm = Math.max(10, Math.round(h.dm * 0.5)); }
      else if (kind === 'airtech') spread(H, key === 'ninja' && r.c === '(in air) → → + I' ? 35 : SPEC_DMG.AIR_TECH); /* (1.7.14: Kuro's air teleport is a normal mid blow: 35 here = 40 as it lands) */
      else if (kind === 'tackle') spread(H, SPEC_DMG.TACKLE);
      else if (kind === 'lv2' || kind === 'lv3') spread(H, (key === 'ninja' ? SPEC_DMG.SUPER_TOTAL_NINJA : SPEC_DMG.SUPER_TOTAL)[kind === 'lv2' ? 2 : 3], (i, n) => i === n - 1 ? 2 : 1);
      else if (kind === 'tech') { const shot = r.hits.some(h => h.p) || typeof last.g !== 'number' || last.g > 0, counter = /Counter|Parry|Wool|Guard/.test(r.nm);
        if (counter) { const cs = r.hits.filter(h => h.dm > 0); spread(cs, Math.round(sum(cs) * 0.6)); }
        else if (shot) { spread(H, Math.max(20, Math.round(old * 0.55))); }
        else spread(H, Math.max(45, Math.min(85, Math.round(SPEC_DMG.D(last.g) * 1.15 * fac)))); }
      else if (kind === 'string') { const mid = H.slice(0, -1); for (const h of mid) h.dm = Math.max(8, Math.round(h.dm * 0.55)); last.dm = Math.max(Math.round(SPEC_DMG.D(last.g) * fac), mid.length ? Math.round(mid[mid.length - 1].dm * 1.2) : 0); }
    }
  }
}

// Mei's ← → + I Staff Whirlwind: the staff thrown spinning from low, rising in a curve like an uppercut; one hit that launches. (Added here, after the damage pass: its 70 is final.)
if (!SPEC_DATA.staff.some(r => r.c === '← → + I')) SPEC_DATA.staff.push({ c: '← → + I', nm: 'Staff Whirlwind', hits: [{ l: 'Staff Whirlwind', h: 'mid', su: 24, ac: 3, rc: 22, g: 2, ht: null, dm: 70, p: 380 }] });
