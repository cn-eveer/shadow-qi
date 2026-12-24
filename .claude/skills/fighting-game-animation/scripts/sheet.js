// usage: node sheet.js <repo root> <fighter> <out.png> "<move>;<move>..." [every] [cols]
//   move: U I J K, O = Punch+Kick, T = throw, prefixed →→ ←← ↓ ; "air X" = from a jump; "a,b,c" = a string; "vs X" = the OPPONENT does X and <fighter> is hit; "vsg X" = guards it
// One row per move: the game's real drawing, a frame every <every> ticks (default 3), cropped round the fighter. Read the PNG to judge the movement.
const { chromium } = require('playwright'); const path = require('path');
(async () => { const [root, key, out, moves, every = '3', cols = '14'] = process.argv.slice(2); const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 960, height: 540 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + path.resolve(root) + '/index.html'); await p.waitForTimeout(1200); await p.evaluate(() => { try { skipOpening(); } catch (e) {} window.requestAnimationFrame = () => 0; });
  const rows = [];
  for (const raw of moves.split(';')) { const name = raw.trim(); if (!name) continue;
    await p.evaluate(([key, name]) => { const idle = { h: 0, down: false, up: false, btn: null, sup: false, grab: false, ff: false, bb: false, charge: false }, BT = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' };
      const vs = /^vsg? /.test(name), guard = name.startsWith('vsg '), air = name.startsWith('air '), seq = name.replace(/^(vsg? |air )/, '').split(',');
      const inputOf = s => { const m = s.match(/^(→→|←←|↓)?([UIJKOT])$/), i = {}; if (m[2] === 'O') { i.btn = 'hp'; i.sup = true; } else if (m[2] === 'T') { i.btn = 'lp'; i.grab = true; } else i.btn = BT[m[2]]; if (m[1] === '→→') i.ff = true; if (m[1] === '←←') i.bb = true; if (m[1] === '↓') i.down = true; return i; };
      const other_ = key === 'brawler' ? 'ninja' : 'brawler'; game.p1Char = vs ? other_ : key; game.p2Char = vs ? key : other_; startMatch(true, false, false); game.paused = false; const [a, o] = fighters;
      for (let i = 0; i < 60; i++) { fightTick(); render(); }
      a.x = 330; o.x = 330 + (vs ? 90 : seq[0].endsWith('T') ? 80 : seq.length > 1 ? 110 : seq[0].endsWith('O') ? 180 : 300); a.hp = o.hp = 99999; a.meter = 300; o.ctrl = { read: () => guard ? { ...idle, h: 1, down: seq[0] === '↓K' } : idle };
      if (air) { let u = 0; a.ctrl = { read: () => (u++ === 0 ? { ...idle, up: true } : idle) }; for (let i = 0; i < 9; i++) { fightTick(); render(); } }
      let n = 0, step = 0, stepAt = 0, last = null; a.ctrl = { read: () => { n++; if (step >= seq.length) return idle; if (a.move !== last) { last = a.move; stepAt = n; }
          if (step === 0 ? n === 2 : (a.move && n - stepAt === 6)) { const i = { ...idle, ...inputOf(seq[step]) }; step++; stepAt = n + 999; return i; } return idle; } };
      window.__sheet = { f: vs ? o : a, seen: 0 }; }, [key, name]);
    const shots = []; let done = 0;
    for (let i = 0; i < +cols; i++) { const c = await p.evaluate((ev) => { for (let k = 0; k < ev; k++) { fightTick(); render(); } const f = window.__sheet.f, cv = document.querySelector('canvas'), r = cv.getBoundingClientRect();
          const z = CAM.z || 1, k = r.width / W; return { state: f.state, mf: f.mf, z: z * k, s: [r.left + (W / 2 + (f.x - CAM.mx) * z) * k, r.top + (H / 2 + (GROUND - (f.y || 0) - CAM.my) * z) * k] }; }, +every);
      const full = await p.screenshot(); shots.push({ img: full.toString('base64'), c }); }
    rows.push({ name, shots }); }
  const pg = await b.newPage({ viewport: { width: +cols * 200 + 10, height: rows.length * 236 + 10 } });
  await pg.setContent('<canvas id="c" width="' + (+cols * 200) + '" height="' + rows.length * 236 + '"></canvas>');
  await pg.evaluate(async rows => { const g = document.getElementById('c').getContext('2d'); g.fillStyle = '#222'; g.fillRect(0, 0, 9999, 9999);
    for (let y = 0; y < rows.length; y++) for (let x = 0; x < rows[y].shots.length; x++) { const { img, c } = rows[y].shots[x], im = new Image(); im.src = 'data:image/png;base64,' + img; await im.decode();
      // the game camera moves and zooms: find the crop from the fighter's screen position
      const s = c.s, z = c.z; g.drawImage(im, s[0] - 110 * z, s[1] - 200 * z, 220 * z, 242 * z, x * 200, y * 236 + 16, 200, 220);
      g.fillStyle = '#fff'; g.font = '11px monospace'; g.fillText(x === 0 ? rows[y].name + ' ' + c.state : c.state + ' ' + c.mf, x * 200 + 3, y * 236 + 12); } }, rows);
  await pg.screenshot({ path: out }); await b.close(); if (errs.length) console.log('PAGEERR', errs.slice(0, 3)); console.log(out); })();
