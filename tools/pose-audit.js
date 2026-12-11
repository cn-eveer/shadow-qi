// usage (needs Playwright): node tools/pose-audit.js <repo-root> <out.json>
// Plays every command of every fighter (against a dummy 100px away, 1 trial) and records the skeleton (joint positions relative to the hip, divided by the fighter's scale)
// at 6 evenly spaced moments of the attack, plus the idle pose. Visual only: the frame data is not touched. Output: { key: [{ c, nm, air, poses: [[x,y]*10] * 6 }], idle: ... }.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [root, out, mode] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + root + '/index.html'); await p.waitForTimeout(1200);
  const keys = await p.evaluate(() => { try { skipOpening(); } catch (e) {} return Object.keys(CHARS); }); const res = {};
  for (const key of keys) {
    res[key] = await p.evaluate(([key, mode]) => {
      window.requestAnimationFrame = () => 0; game.lang = 'en';
      const BTN = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' }, cmds = [];
      const parse = s => { s = s.trim(); let m = s.match(/^(← ← \+ |→ → \+ |← → \+ |↓ \+ )?([UIJK])$/); if (!m) return null; const pre = (m[1] || '').trim(), inp = { btn: BTN[m[2]] };
        if (pre.startsWith('← ←')) inp.bb = true; else if (pre.startsWith('→')) inp.ff = true; else if (pre.startsWith('← →')) inp.bf = true; else if (pre.startsWith('↓')) inp.down = true; return inp; };
      const spec = typeof SPEC_DATA !== 'undefined' && SPEC_DATA[key];
      for (const m of repList(key)) { if (m.steps.length === 1) cmds.push({ c: m.label, nm: m.name, inp: m.steps[0].inp, air: false }); else if (m.steps.length === 2 && m.steps[1].when === 'airAny' && !spec) cmds.push({ c: '(in air) ' + m.label.replace('↑ + ', '').replace(' ↑ +', ' +'), nm: m.name, inp: m.steps[1].inp, air: true }); }
      if (spec) for (const r of SPEC_DATA[key]) if (/^\(in air\)/.test(r.c)) { const inp = parse(r.c.replace('(in air) ', '')); if (inp) cmds.push({ c: r.c, nm: r.nm, inp, air: true }); }
      const idle = { read() { return { h: 0, down: false, up: false, btn: null }; } };
      const disp = f => { if (mode !== 'display') return livePose(f); const keep = f.pose; try { f.pose = typeof sigDisplayPose === 'function' ? sigDisplayPose(f) : f.pose; return typeof msDisplayPose === 'function' ? msDisplayPose(f) : f.pose; } finally { f.pose = keep; } };
      const vec = f => { const J = solve(disp(f)), s = f.ch.scale || 1; return ['head', 'sh', 'e1', 'h1', 'e2', 'h2', 'k1', 'f1', 'k2', 'f2'].map(k => [Math.round((J[k][0] - J.hip[0]) / s * 10) / 10, Math.round((J[k][1] - J.hip[1]) / s * 10) / 10]); };
      const run = c => { game.p1Char = key; game.p2Char = 'brawler'; startMatch(true); game.phase = 'fight'; game.training = true; const f = fighters[0], o = fighters[1]; f.ctrl = idle; o.ctrl = idle; for (let i = 0; i < 12; i++) step();
        f.x = 400; o.x = 500; f.facing = 1; o.facing = -1; f.hp = o.hp = 3000; f.meter = o.meter = 999; if (f.ch.meterMax) f.meter = f.ch.meterMax; if (c.air) { f.y = 120; f.vy = 0; f.state = 'jump'; }
        const idleV = vec(f); let n = 0; f.ctrl = { read() { return n++ === 0 ? { h: 0, down: false, up: false, ...c.inp } : idle.read(); } };
        const frames = []; let started = false; for (let i = 0; i < 140; i++) { step(); if (f.state === 'attack' && f.move) { started = true; frames.push(vec(f)); } else if (started) break; if (c.air && f.y <= 0 && started) break; }
        if (frames.length < 2) return { idleV, poses: null };
        const poses = []; for (let q = 0; q < 6; q++) poses.push(frames[Math.round(q * (frames.length - 1) / 5)]); return { idleV, poses, len: frames.length }; };
      const outc = []; let idleV = null; for (const c of cmds) { let r; try { r = run(c); } catch (e) { continue; } if (!idleV) idleV = r.idleV; if (r.poses) outc.push({ c: c.c, nm: c.nm, air: c.air, len: r.len, poses: r.poses }); }
      return { idle: idleV, moves: outc };
    }, [key, mode]); console.error(key, res[key].moves.length); }
  fs.writeFileSync(out, JSON.stringify(res)); console.log('done', errs.slice(0, 2)); await b.close(); })();
