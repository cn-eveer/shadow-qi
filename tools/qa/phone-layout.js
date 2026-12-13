// usage: node tools/qa/phone-layout.js  (needs playwright; mocks phone safe-area insets and prints where the stage and touch buttons sit)
const { chromium } = require('playwright');
(async () => { const b = await chromium.launch(); 
 for (const cov of [0]) {
  const ctx = await b.newContext({ viewport: { width: 776, height: 328 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  const p = await ctx.newPage(); const errs=[]; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(cov => { if (cov) { const real = window.visualViewport; Object.defineProperty(window, 'visualViewport', { get: () => ({ width: innerWidth - cov, height: innerHeight, scale: 1, offsetLeft: 0, offsetTop: 0, addEventListener(){}, removeEventListener(){} }) }); } }, cov);
  await p.goto('file://' + require('path').resolve(__dirname, '..', '..') + '/index.html'); await p.waitForTimeout(1200);
  const r = await p.evaluate(() => { try { skipOpening(); } catch(e){} window.safeInsets = () => ({ l: 116, r: 0, t: 0, b: 0 }); game.p1Char='ninja'; game.p2Char='brawler'; startMatch(false,false,false); game.demo=false; game.watch=false; game.paused=false; game.phase='fight'; updateTouchUI(); layoutTouch();
   const q = s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.right), Math.round(r.top), Math.round(r.bottom)]; };
   return { iw: innerWidth, stage: q('.stage'), pad: q('#tpad'), btns: q('#tbtns'), pause: q('#tpause'), tmode: q('#tmode'), insR: document.documentElement.style.getPropertyValue('--insR') }; });
  console.log('cov', cov, JSON.stringify(r), errs.length ? errs : '');
  const vis = 776 - cov, s = r.stage; console.log('  visible 0..' + vis, ' stage L gap', s[0], 'R gap', vis - s[1], ' pad left', r.pad[0], 'btns right gap', vis - r.btns[1], 'pause right gap', vis - r.pause[1]);
  await p.screenshot({ path: `/tmp/claude-0/ph_${cov}.png`, clip: { x: 0, y: 0, width: vis, height: 328 } });
  await ctx.close(); }
 await b.close(); })();
