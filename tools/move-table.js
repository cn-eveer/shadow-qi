// usage (needs Playwright): node tools/move-table.js <repo-root> <out.json> [char,char…]
// Plays every command of every fighter against a dummy (once hitting, once guarding) and records start-up, active, recovery, the frame advantage on hit / guard,
// the dummy's hit-stun / block-stun, damage, armor / invulnerability and the hit area (reach in front of the body and height above the ground).
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [root, out, only] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + root + '/index.html'); await p.waitForTimeout(1200);
  const keys = await p.evaluate(() => { try { skipOpening(); } catch (e) {} return Object.keys(CHARS); }); const res = {};
  for (const key of keys) { if (only && !only.split(',').includes(key)) continue;
    res[key] = await p.evaluate(key => {
      window.requestAnimationFrame = () => 0; game.lang = 'en';
      const BTN = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' }, cmds = [];
      const parse = s => { s = s.trim(); let m = s.match(/^(← ← |→ → |← → |↓ )?\+? ?(?:(Punch \+ Kick)|([UIJK]))$/); if (!m) m = s.match(/^(← ← \+ |→ → \+ |← → \+ |↓ \+ )?(Punch \+ Kick|[UIJK])$/); if (!m) return null; const pre = (m[1] || '').trim(), k = m[2] || m[3], inp = k === 'Punch + Kick' ? { btn: 'hp', sup: true } : { btn: BTN[k] };
        if (pre.startsWith('←  ←') || pre.startsWith('← ←')) inp.bb = true; else if (pre.startsWith('→')) inp.ff = true; else if (pre.startsWith('← →')) inp.bf = true; else if (pre.startsWith('↓')) inp.down = true; return inp; };
      const spec = typeof SPEC_DATA !== 'undefined' && SPEC_DATA[key];
      for (const m of repList(key)) { if (m.steps.length === 1) cmds.push({ c: m.label, nm: m.name, inp: m.steps[0].inp, air: false }); else if (m.steps.length === 2 && m.steps[1].when === 'airAny' && !spec) cmds.push({ c: '(in air) ' + m.label.replace('↑ + ', '').replace(' ↑ +', ' +'), nm: m.name, inp: m.steps[1].inp, air: true }); }
      if (spec) for (const r of SPEC_DATA[key]) if (/^\(in air\)/.test(r.c)) { const inp = parse(r.c.replace('(in air) ', '')); if (inp) cmds.push({ c: r.c, nm: r.nm, inp, air: true }); }
      const idle = { read() { return { h: 0, down: false, up: false, btn: null }; } };
      const trial = (c, d, mode, oy) => { game.p1Char = key; game.p2Char = 'brawler'; startMatch(true); game.phase = 'fight'; game.training = true; const f = fighters[0], o = fighters[1]; f.ctrl = idle; o.ctrl = idle; for (let i = 0; i < 12; i++) step();
        f.x = 400; o.x = 400 + d; f.facing = 1; o.facing = -1; f.hp = o.hp = 2000; f.meter = o.meter = 999; if (f.ch.meterMax) f.meter = f.ch.meterMax; if (c.air) { f.y = 120; f.vy = 0; f.state = 'jump'; } if (oy) { o.y = oy; o.vy = 0; o.state = 'jump'; }
        const low = mode === 'guard' ? c.low : false; o.ctrl = mode.startsWith('guard') ? { read() { return { h: 1, down: mode === 'guardC', up: false, btn: null }; } } : idle;
        let n = 0; f.ctrl = { read() { return n++ === 0 ? { h: 0, down: false, up: false, ...c.inp } : idle.read(); } };
        const r = { reach: null, ymin: null, ymax: null, armor: false, aa: false, inv: false, stun: 0, kd: false, res: null, id: null, label: null, h: null, low: false }; let ob = null, started = false, last = null;
        for (let i = 0; i < 170; i++) { step(); const mv = f.state === 'attack' && f.move;
          if (mv && !started) { started = true; r.id = mv.id; r.label = mv.label; r.h = mv.height || null; r.low = !!mv.low; }
          if (mv) { try { if (typeof hasArmor === 'function' && hasArmor(f)) r.armor = true; } catch (e) {} if (f.invul > 0 || (mv.inv && f.mf >= mv.inv[0] && f.mf <= mv.inv[1])) r.inv = true;
            if (typeof AA_IDS !== 'undefined' && AA_IDS[key] && AA_IDS[key].includes(mv.id)) r.aa = true; if (typeof AA_LABELS !== 'undefined' && AA_LABELS[key] && AA_LABELS[key].includes(mv.label)) r.aa = true;
            if (mv.hitbox && f.mf > (mv.hitFrom != null ? mv.hitFrom : mv.startup) && f.mf <= mv.startup + mv.active) { let hb; try { hb = mv.dbgBoxMf === f.mf ? mv.dbgBox : boxOf(f, meleeBox(f, mv.hitbox)); } catch (e) {}
              if (hb) { const x1 = hb.x1 - f.x, x0 = hb.x0 - f.x; r.reach = r.reach == null ? [x0, x1] : [Math.min(r.reach[0], x0), Math.max(r.reach[1], x1)]; const y0 = hb.y0 - f.y, y1 = hb.y1 - f.y; r.ymin = r.ymin == null ? y0 : Math.min(r.ymin, y0); r.ymax = r.ymax == null ? y1 : Math.max(r.ymax, y1); } } }
          if (['hitstun', 'blockstun', 'knock'].includes(o.state) && game.frame >= 0) { r.stun++; if (o.state === 'knock') r.kd = true; } }
        const fd = f.fd; if (fd) { r.su = fd.su; r.act = fd.act; r.rec = fd.rec; r.adv = fd.adv; r.res = fd.res; } r.dmg = 2000 - o.hp; r.proj = !!(r.id && !r.reach); return r; };
      const out = [];
      for (const c of cmds) { const row = { c: c.c, nm: c.nm, air: c.air };
        for (const mode of ['hit', 'guardS', 'guardC']) { let best = null; const want = mode === 'hit' ? 'hit' : 'block'; for (const oy of [0, 90]) { for (const d of [60, 90, 125, 165, 215, 270]) { let r; try { r = trial(c, d, mode, oy); } catch (e) { r = { err: e.message }; } if (r.err) { best = r; break; } if (r.res === want) { best = r; break; } if (!best || (r.res && !best.res)) best = r; } if (best && (best.res === want || best.err)) break; } row[mode] = best; }
        row.guard = row.guardS && row.guardS.res === 'block' ? row.guardS : row.guardC && row.guardC.res === 'block' ? row.guardC : row.guardS; row.gdir = (row.guardS && row.guardS.res === 'block' ? 'S' : '') + (row.guardC && row.guardC.res === 'block' ? 'C' : '');
        out.push(row); }
      return out;
    }, key); console.error(key, res[key].length); }
  fs.writeFileSync(out, JSON.stringify(res)); console.log('done', errs.slice(0, 2)); await b.close(); })();
