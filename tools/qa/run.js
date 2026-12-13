// usage: node run.js <root> <snippet.js>  — runs the snippet's body (an async-free function body returning JSON) inside the page after startup
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [root, snip] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + root + '/index.html'); await p.waitForTimeout(1200);
  const code = fs.readFileSync(snip, 'utf8');
  const res = await p.evaluate(new Function('return function(){ try { skipOpening(); } catch (e) {} window.requestAnimationFrame = () => 0; ' + code + ' }')());
  console.log(JSON.stringify(res, null, 1)); if (errs.length) console.log('PAGEERR', errs.slice(0, 3)); await b.close(); })();
