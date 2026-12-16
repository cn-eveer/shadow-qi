'use strict';
/* 1.7.18 (owner): the strings of Kagura, Mirai, Uru and Miles are written as rows (their steps carry their own guard numbers). Make them follow the same rule as the formula-built strings of the other
   fighters (frame-171.js, stringTarget): every step after the first leaves a guard minus — a light step −6 (2nd hit), −8 (3rd) …, and the LAST step of the string −16 (a heavier one keeps its own).
   Recovery grows by the same amount, so a miss is punished the same way. Loaded after the data files and before spec-engine.js builds the moves from them. */
{ const FINAL = -16, light = n => n <= 2 ? -6 : n === 3 ? -8 : n === 4 ? -10 : -12;
  for (const key of ['kagu', 'mirai', 'tamer', 'miles']) for (const r of (SPEC_DATA[key] || [])) { if (!/^[UIJK](, [UIJK])+$/.test(r.c)) continue;
    r.hits.forEach((h, i) => { if (i === 0) return; const last = i === r.hits.length - 1, want = last ? FINAL : light(i + 1), old = typeof h.g === 'number' ? h.g : null;
      if (old != null && old <= want) return; // (already as heavy)
      const add = Math.abs(want) - Math.abs(old != null ? old : 0), rc0 = typeof h.rc === 'number' ? h.rc : null;
      h.g = want; h.rc = rc0 != null ? rc0 + (old != null ? add : 0) : Math.abs(want) + 4; }); } }
