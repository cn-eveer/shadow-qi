// usage: node tools/qa/smoke.js  (needs playwright: loads the game, prints the version and page errors; must say errors 0)
const { chromium } = require('playwright');
(async()=>{ const b=await chromium.launch(); const p=await b.newPage(); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://' + require('path').resolve(__dirname, '..', '..') + '/index.html'); await p.waitForTimeout(1500);
 const r=await p.evaluate(()=>({v:RELEASES[0].v,push:typeof normalPushPx, k:Object.keys(NORMAL_PUSH).length}));
 console.log(JSON.stringify(r),'errors',errs.length, errs.slice(0,2)); await b.close(); })();
