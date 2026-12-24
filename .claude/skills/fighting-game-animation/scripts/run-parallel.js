// usage: node run-parallel.js <repo root> <audit snippet> <out.json> [fighter,fighter]  — one page per fighter, 4 at a time; merges {sum, rows, errs}
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const [root, snip, out, only] = process.argv.slice(2); const keys = only ? only.split(',') : ['ninja', 'brawler', 'staff', 'psychic', 'paladin', 'kappa', 'gunman', 'salary', 'alchemist', 'kagu', 'mirai', 'tamer', 'miles'];
  const b = await chromium.launch(), code = fs.readFileSync(snip, 'utf8'), all = { sum: {}, rows: [], errs: [] }; let i = 0;
  const work = async () => { while (i < keys.length) { const key = keys[i++], p = await b.newPage({ viewport: { width: 480, height: 270 } }); p.on('pageerror', e => all.errs.push(key + ' PAGEERR ' + e.message));
    await p.goto('file://' + path.resolve(root) + '/index.html'); await p.waitForTimeout(1200);
    const r = await p.evaluate(new Function('return function(){ try { skipOpening(); } catch (e) {} window.requestAnimationFrame = () => 0; window.MA_ONLY="' + key + '"; ' + code + ' }')());
    Object.assign(all.sum, r.sum); all.rows.push(...r.rows); all.errs.push(...(r.errs || [])); await p.close(); } };
  await Promise.all([work(), work(), work(), work()]); all.rows.sort(); fs.writeFileSync(out, JSON.stringify(all, null, 1)); await b.close(); console.log(all.rows.length + ' flagged, ' + all.errs.length + ' errors -> ' + out); })();
