// usage: node tools/qa/compare-combos.js baseline.json new.json
// Both files are the output of:  node tools/qa/run.js <repo root> tools/qa/cstrict2.js > file.json
// Prints every sample that got worse (fewer steps done, fewer hits) or that is newly broken. New fighters/samples are listed as NEW (check them by hand).
const fs = require('fs'); const [a, b] = process.argv.slice(2); const A = JSON.parse(fs.readFileSync(a)), B = JSON.parse(fs.readFileSync(b)); let bad = 0;
for (const key of Object.keys(B)) { if (!A[key]) { console.log('NEW fighter', key, B[key].length, 'samples; incomplete:', B[key].filter(s => s.done < s.steps || (s.broke || []).length).map(s => s.name).join(' | ') || 'none'); continue; }
  const m = new Map(A[key].map(s => [s.name, s]));
  for (const s of B[key]) { const o = m.get(s.name); if (!o) { console.log('NEW sample', key, s.name, 'done', s.done + '/' + s.steps, 'hits', s.hits); continue; }
    if (s.done < o.done || s.hits < o.hits || (s.broke || []).length > (o.broke || []).length) { bad++; console.log('REGRESSION', key, s.name, 'done', o.done + '→' + s.done, 'hits', o.hits + '→' + s.hits, 'broke', JSON.stringify(s.broke)); } } }
console.log(bad ? bad + ' possible regression(s): re-run once (some samples are flaky, see CLAUDE.md §5.8)' : 'no regressions');
