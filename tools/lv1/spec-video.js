// All ground specials of the given fighters as numbered pictures with a caption: node tools/lv1/spec-video.js OUTDIR key[,key] [gap]   (MOVES=ffU,ffJ; FORM=angel|devil; CAPTION=1 = no caption, 70 frames each, for side-by-side films)   then ffmpeg -r 60 -i OUTDIR/key/%05d.jpg ...
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..');
(async () => { const [out, keys, gap = '160'] = process.argv.slice(2), b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => console.log('ERR', e.message.slice(0, 200)));
  await p.goto('file://' + root + '/index.html'); await p.waitForTimeout(900); if (process.env.CAND) { const [k, L] = process.env.CAND.split(':'); await p.evaluate(L => { window.CAND_PICK = L; }, L); await p.addScriptTag({ path: require('path').join(__dirname, 'cand', k + '.js') }); } await p.evaluate(() => { try { skipOpening(); } catch (e) {} window.requestAnimationFrame = () => 0; drawHUD = () => {}; trainingUpkeep = () => {}; });
  const FAR = { psychic: { ffI: 300, bbK: 300, dI: 300 } };
  for (const key of keys.split(',')) { const dir = path.join(out, key); fs.mkdirSync(dir, { recursive: true }); let k = 0;
    for (const c of (process.env.MOVES || 'ffU,ffI,ffJ,ffK,bbU,bbI,bbJ,bbK,dI').split(',')) { const g = (FAR[key] || {})[c] || +gap;
      const R = await p.evaluate(([L, c, gap, cap, form]) => { const I = { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, charge: false }, B = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' }, R = [];
        game.p1Char = L; game.p2Char = L === 'brawler' ? 'ninja' : 'brawler'; startMatch(true, false, false); game.phase = 'fight'; game.heights = game.showHitboxes = false; for (let i = 0; i < 60; i++) fightTick();
        const [a, o] = fighters; a.x = 400; o.x = 400 + gap; a.facing = 1; o.facing = -1; if (form) { startPossession(a, form); for (let i = 0; i < 110; i++) fightTick(); a.taModeT = 9999; } let t = 0, n = -1, idle = 0, nm = '', par = false;
        a.ctrl = { read: () => t === 10 ? { ...I, btn: B[c.slice(-1)], ff: c[0] === 'f', bb: c[0] === 'b', down: c[0] === 'd' } : I };
        o.ctrl = { read: () => par && t === 21 ? { ...I, btn: 'hp' } : I };
        const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; const x = cv.getContext('2d');
        for (t = 0; t < 140; t++) { tick(); if (cap && t < 4) continue; if (a.state === 'attack') { n = Math.max(0, n) + 1; if (!nm && a.move) { nm = a.move.label; par = !!a.move.parry || /Parry|Guard|Shield|Aegis|Trap/i.test(a.move.id || '') && c === 'bbU'; } } else if (n > 0 && ++idle > 16 && !cap) break; if (cap && t > 74) break; RENDER_ALPHA = 1; render(); const C = ctx.canvas; x.drawImage(C, 0, 0, 1280, 720);
          x.fillStyle = 'rgba(10,8,20,.72)'; if (!cap) x.fillRect(24, 24, 520, 62); x.fillStyle = '#ffd36b'; x.font = '700 26px sans-serif'; if (!cap) x.fillText(CHARS[L].name + '   ' + (c[0] === 'f' ? '→ → + ' : c[0] === 'b' ? '← ← + ' : '↓ + ') + c.slice(-1), 42, 65); x.fillStyle = '#fff'; x.font = '20px sans-serif'; R.push(cv.toDataURL('image/jpeg', .88)); }
        return { R, nm }; }, [key, c, g, process.env.CAPTION || '', process.env.FORM || '']);
      R.R.forEach(u => fs.writeFileSync(path.join(dir, String(k++).padStart(5, '0') + '.jpg'), Buffer.from(u.split(',')[1], 'base64'))); console.log(key, c, R.nm, R.R.length); } }
  await b.close(); })();
