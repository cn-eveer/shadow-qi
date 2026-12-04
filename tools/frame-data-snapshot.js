// usage (needs Playwright): node tools/frame-data-snapshot.js <repo-root> <out.json>
// Saves the frame data of every move of every fighter (startup/active/recovery, damage, stun, boxes, flags)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [root, out] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + root + '/index.html'); await p.waitForTimeout(1000);
  const r = await p.evaluate(() => { try { skipOpening(); } catch (e) {} startMatch(true); const res = {}; const keys = Object.keys(CHARS);
    for (const key of keys) { game.p1Char = key; game.p2Char = 'brawler'; startMatch(true); const f = fighters[0], ch = f.ch; const ids = new Set(); const add = o => { if (o && typeof o === 'object') Object.values(o).forEach(v => typeof v === 'string' && ids.add(v)); };
      add(ch.sp); add(ch.spBF); add(ch.spUp); add(ch.spLow); add(ch.spFwd); if (ch.sup) ids.add(ch.sup); if (ch.fuseSp) ids.add(ch.fuseSp); if (typeof JUGGLE_SP !== 'undefined') for (const v of [...ids]) if (JUGGLE_SP[v]) ids.add(JUGGLE_SP[v]);
      const idle = { read() { return EMPTY; } }; f.ctrl = idle; const snap = m => { f.state = 'stand'; f.move = null; f.pre = 0; f.y = 0; f.pose = { ...POSES[f.ch.idle || 'idle'] }; f.prevPose = { ...f.pose }; try { startMove(f, m, 0, true); } catch (e) {} const pre = f.pre; f.state = 'stand'; f.move = null; f.pre = 0; return ({ pre, antiPre: m.antiPre || 0, preTotal: m.preTotal || 0, label: m.label, S: m.startup, A: m.active, R: m.recovery, dmg: m.dmg, stun: m.stun, bstun: m.bstun, push: m.push, hitstop: m.hitstop, hb: m.hitbox ? JSON.stringify(m.hitbox).slice(0, 200) : null, h: m.height || null, low: !!m.low, launch: !!m.launch, kd: !!m.kd, bounce: !!m.bounce, tellPre: m.tellPre || 0, hitFrom: m.hitFrom == null ? null : m.hitFrom }); };
      const list = {}; for (const st of ['s','c','j']) for (const k of ['p','k']) for (const s of [0,1]) { try { const m = normalMove(ch, k, s, st); if (m) list[st+k+s] = snap(m); } catch (e) {} }
      for (const id of ids) { try { const m = specialMove(id, f); if (m) list['sp:' + id] = snap(m); } catch (e) { list['sp:' + id] = { err: e.message }; } }
      const stt = (typeof STRINGS !== 'undefined' && STRINGS[ch.lookKey || key]) || {}; for (const id of Object.keys(stt)) { if (id[0] === '$') continue; try { const m = chainMove(id, f); if (m) list['str:' + id] = snap(m); } catch (e) { list['str:' + id] = { err: e.message }; } }
      res[key] = list; }
    return res; });
  fs.writeFileSync(out, JSON.stringify(r, null, 0)); console.log(Object.values(r).reduce((n, o) => n + Object.keys(o).length, 0), 'moves', errs.slice(0, 2)); await b.close(); })();
