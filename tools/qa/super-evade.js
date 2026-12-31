// Every super against somebody who stands / guards / crouch-guards / gives its answer (js/super-answers.js), at 4 distances.   node super-evade.js KEY[:angel|devil] [ROOT]   (one fighter, about 20 s)
// A line = super, distance: stand = blows that landed / damage (must be > 0), guard = damage through a guard and whether a blow got through, answer = tries that avoided everything / tries (started 4 frames apart)
const { chromium } = require('playwright'); const K = process.argv[2], ROOT = process.argv[3] || require('path').resolve(__dirname, '../..');
(async () => { const b = await chromium.launch(), p = await b.newPage(); const er = []; p.on('pageerror', e => er.push(e.message)); await p.goto('file://' + ROOT + '/index.html'); await p.waitForTimeout(700);
  const out = await p.evaluate(K => { const FORM = K.split(':')[1]; K = K.split(':')[0];  try { skipOpening(); } catch (e) {} window.requestAnimationFrame = () => 0; trainingUpkeep = function () {}; const I = { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, charge: false }, rows = [];
    let L = null; const ah = applyHit; applyHit = function (a, d, h) { const r = ah.apply(this, arguments); if (L && d === L.o && r) L[r] = (L[r] || 0) + 1; return r; };
    const run = (air, d, gap, act, at2) => { game.p1Char = K; game.p2Char = K === 'brawler' ? 'staff' : 'brawler'; startMatch(true, false, false); const [a, o] = fighters; for (let i = 0; i < 64; i++) fightTick(); if (FORM) { startPossession(a, FORM); for (let i = 0; i < 110; i++) fightTick(); a.taModeT = 9999; } a.x = 90; o.x = a.x + gap; a.facing = 1; o.facing = -1; a.hp = o.hp = 1000; a.meter = 300; let t = 0, st = null, id = null; const at = air ? 13 : 2;
      a.ctrl = { read: () => { t++; if (air && t === 1) return { ...I, up: true, upPress: true }; return t === at ? { ...I, btn: 'hp', sup: true, [d]: true } : I; } };
      let n = -1; o.ctrl = { read: () => { if (a.state === 'attack' && a.move && a.move.super && !game.superFlash) n++; const go = n >= at2, k = n - at2; if (n < 0) return I;
        if (act === 'guard') return { ...I, h: Math.sign(o.x - a.x) || 1 }; if (act === 'cguard') return { ...I, h: Math.sign(o.x - a.x) || 1, down: true };
        if (act === 'duck') return go ? { ...I, down: true } : I;
        if (act === 'jump') return k === 0 ? { ...I, h: -1, up: true, upPress: true } : k > 0 && o.y > 0 ? { ...I, h: -1 } : I;
        if (act === 'step') return k === 0 || k === 16 ? { ...I, dashTap: -1 } : I; return I; } };
      L = { o }; const S0 = 1000; for (let q = 0; q < 420; q++) { fightTick(); const m = a.state === 'attack' && a.move && a.move.super && a.move; if (m) { id = m.id; if (m.sr) st = m.sr.a; } else if (id && q > 60 && !projs.some(z => !z.dead) && a.state !== 'attack') break; }
      const r = { id, a: st, hit: L.hit || 0, block: L.block || 0, dmg: Math.round(1000 - o.hp), x: Math.round(o.x - a.x) }; L = null; return r; };
    for (const air of [0, 1]) for (const d of ['bb', 'ff']) for (const gap of [110, 200, 300, 390]) { const s = run(air, d, gap, 'stand'), g = run(air, d, gap, 'guard'), c = run(air, d, gap, 'cguard'); let ok = 0, n = 0; const good = [];
      if (s.a) for (let z = 0; z <= 44; z += 4) { const e = run(air, d, gap, s.a, z); n++; if (!e.hit && !e.block) { ok++; good.push(z); } }
      rows.push([s.id, s.a, gap, `stand ${s.hit}/${s.dmg}`, `guard ${g.hit ? 'THROUGH ' : ''}${g.dmg}`, `low ${c.hit ? 'THROUGH ' : ''}${c.dmg}`, `answer ${ok}/${n}`, good.join(' ')]); }
    return rows; }, K);
  for (const r of out) console.log(r.join('\t')); if (er.length) console.log(K, 'ERR', er[0]); await b.close(); })();
