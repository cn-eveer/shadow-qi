// Makes js/super-shapes.js: the hit shape of every super, read off its own drawing.   usage: bash tools/qa/super-shapes.sh   (about 1 minute)
// One fighter: node super-shapes.js KEY > rows. Each super plays against a standing opponent at a few distances who cannot be touched; what it draws in bright light in front of
// its user is put on a CELL px grid per STEP frames and packed into a few rectangles. Run it again after changing a super's drawing, its hit frames or its reach.
const { chromium } = require('playwright'); const [K, FORM] = process.argv[2].split(':'), ROOT = require('path').resolve(__dirname, '../..');
(async () => { const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } }); const er = []; p.on('pageerror', e => er.push(e.message)); await p.goto('file://' + ROOT + '/index.html'); await p.waitForTimeout(700);
  const out = await p.evaluate(([K, FORM]) => { try { skipOpening(); } catch (e) {} window.requestAnimationFrame = () => 0; trainingUpkeep = function () {}; SSH_ON = false; LT.card = () => {}; if (typeof DRAMA !== 'undefined') DRAMA.on = false; // (the one-frame full-screen flash of a last blow is not the blow)
   
    const I = { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, charge: false }, CW = SSH_CELL, ST = SSH_STEP, cv = document.createElement('canvas'), k = .5; cv.width = W * k; cv.height = 210; const g = cv.getContext('2d', { willReadFrequently: true }), GY = 410, rows = [];
    const paint = (a, bg) => { const q = ctx; ctx = g; try { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = bg || '#000'; g.fillRect(0, 0, cv.width, cv.height); g.setTransform(k, 0, 0, k, 0, (GY - GROUND) * k); if (!SSH_NOBG.includes(a.move && a.move.id)) lkLayer(a, 'bg'); if (a.golem) drawGolemBack(a); if (!SSH_NOBG.includes(a.move && a.move.id)) knBack(a); drawFighter(a); if (a.golem) drawGolemFront(a); knFront(a); drawFlood(); drawParts(); } finally { ctx = q; } };
    const ah = applyHit; applyHit = function (a, d, h) { return null; };
    for (const air of [0, 1]) for (const d of ['bb', 'ff']) for (const gap of SSH_AT) {
      game.p1Char = K; game.p2Char = K === 'brawler' ? 'staff' : 'brawler'; startMatch(true, false, false); const [a, o] = fighters; for (let i = 0; i < 64; i++) fightTick(); if (FORM) { startPossession(a, FORM); for (let i = 0; i < 110; i++) fightTick(); a.taModeT = 9999; }
      a.x = 60; o.x = a.x + gap; a.facing = 1; o.facing = -1; a.hp = o.hp = 1000; a.meter = 300; let t = 0; const at = air ? 13 : 2;
      a.ctrl = { read: () => { t++; if (air && t === 1) return { ...I, up: true, upPress: true }; return t === at ? { ...I, btn: 'hp', sup: true, [d]: true } : I; } }; o.ctrl = { read: () => I };
      let m = null, x0 = 0, c0 = null; const F = [];
      for (let q = 0; q < 420; q++) { fightTick(); const mv = a.state === 'attack' && a.move && a.move.super ? a.move : null; if (!mv) { if (m) break; if (q > 60) break; continue; }
        if (!m) { m = mv; const S = mv.sr; if (!S || S.raw || !SSH_USE(mv.id) || gap > S.R) break; x0 = S.x0; Object.defineProperty(S, 'miss', { get: () => false, set() {} }); c0 = Math.max(0, (mv.kHits && mv.kHits.length ? mv.kHits[0].su - 1 : mv.startup) - 2); }
        o.x = x0 + gap; if (game.superFlash || a.mf < c0 || a.mf > m.startup + m.active + 1) continue; paint(a);
        const dark = SSH_DARK.includes(K); let D2 = null; const D = g.getImageData(0, 0, cv.width, cv.height).data, c = CW * k, G = new Set(), z0 = dark && (paint(a, '#fff'), D2 = g.getImageData(0, 0, cv.width, cv.height).data), from = Math.max(x0, Math.min(a.x, x0 + gap)) ;
        for (let cy = 0; cy < 16; cy++) for (let cx = 0; cx < 36; cx++) { const X = (x0 + cx * CW) * k, Y = (GY - (cy + 1) * CW) * k; if (X + c > cv.width || Y < 0 || x0 + (cx + 1) * CW < from + 40) continue; let n = 0; for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) { const i = ((Y + y | 0) * cv.width + (X + x | 0)) * 4; if (.3 * D[i] + .59 * D[i + 1] + .11 * D[i + 2] > SSH_LUM || dark && D2[i + 1] - D[i + 1] < 50) n++; } if (n > c * c * (SSH_THIN.includes(m.id) ? .1 : SSH_FILL)) G.add(cx + cy * 36); }
        F.push([a.mf, G]); }
      if (!m || !F.length) continue; const last = F[F.length - 1][0], sh = [];
      for (let s = c0; s <= last; s += ST) { const U = new Set(); for (const [f, G] of F) if (f >= s - 2 && f < s + ST + 1) for (const z of G) U.add(z);
        const L = []; while (U.size && L.length < SSH_MAX) { let best = null; for (const z of U) { const x = z % 36, y = z / 36 | 0; let w = 0; while (x + w < 36 && U.has(z + w)) w++; for (let h = 1; h <= 16 && w; h++) { if (!best || w * h > best[4]) best = [x, y, w, h, w * h]; let n = 0; while (n < w && U.has(x + n + (y + h) * 36)) n++; w = n; } } if (best[4] < 2) break; L.push(best.slice(0, 4)); for (let y = 0; y < best[3]; y++) for (let x = 0; x < best[2]; x++) U.delete(best[0] + x + (best[1] + y) * 36); }
        sh.push(L.map(r => r.map(v => v.toString(36)).join('')).join(' ')); }
      const pk = []; for (const s of sh) { const z = pk[pk.length - 1]; if (z && z[0] === s) z[1]++; else pk.push([s, 1]); }
      rows.push([m.taForm ? m.id + '_' + m.taForm : m.id, gap, c0, pk.map(([s, n]) => (n > 1 ? n + '*' : '') + s).join(',')]); }
    return rows; }, [K, FORM]);
  for (const r of out) console.log(JSON.stringify(r)); if (er.length) console.error(K, 'ERR', er[0]); await b.close(); })();
