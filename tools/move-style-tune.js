// usage (needs Playwright): node tools/move-style-tune.js <charKey> <iters> <out.json> [seed] [target]
// Tunes each move's style vector (move-style.js) so no two moves of one fighter open or recover alike
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [ckey, iters, out, seed, target] = process.argv.slice(2); const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); await p.goto('file://' + require('path').resolve(__dirname, '..') + '/index.html'); await p.waitForTimeout(1200);
  const res = await p.evaluate(([ckey, iters, seed, target]) => { try { skipOpening(); } catch (e) {} window.requestAnimationFrame = () => 0; globalT = 100;
    let sd = +seed || 1; const rnd = () => { sd = (sd * 1664525 + 1013904223) % 4294967296; return sd / 4294967296; }; const gauss = () => (rnd() + rnd() + rnd() - 1.5) / 0.5; const TG = +target || 28;
    const idle = { read() { return EMPTY; } }; const R_ = Math.PI / 180, JN = ['head','h1','h2','f1','f2','k1','k2','e1','e2'];
    const feat = P => { const J = solve(P), hu = hipFor(P), tw = P.tw || 0, pt = P.pt || 0, hy = P.hy || 0, SWd = SEG.SW, HWd = SEG.HW, zs1 = SWd * Math.cos(tw * R_), zp1 = HWd * Math.cos(pt * R_), zl = [P.za1 || 0, P.za2 || 0, P.zl1 || 0, P.zl2 || 0].map(v => Math.sin(v * R_));
      const Z = { head: 0, h1: zs1 + (SEG.UA + SEG.LA) * zl[0], h2: -zs1 + (SEG.UA + SEG.LA) * zl[1], e1: zs1 + SEG.UA * zl[0], e2: -zs1 + SEG.UA * zl[1], f1: zp1 + (SEG.TH + SEG.SH) * zl[2], f2: -zp1 + (SEG.TH + SEG.SH) * zl[3], k1: zp1 + SEG.TH * zl[2], k2: -zp1 + SEG.TH * zl[3] };
      const v = []; JN.forEach(n => v.push(J[n][0], J[n][1] + hu, Z[n] || 0)); v.push(0, hu, 0, J.head[0] + 14 * Math.cos(hy * R_), J.head[1] + hu, -14 * Math.sin(hy * R_), J.sh[0] + 12 * Math.cos(tw * R_), J.sh[1] + hu, -12 * Math.sin(tw * R_), 12 * Math.cos(pt * R_), hu, -12 * Math.sin(pt * R_)); return v; };
    const pd = (a, b) => { let s = 0; for (let i = 0; i < a.length; i++) s += (a[i] - b[i]) ** 2; return Math.sqrt(s / (a.length / 3)); };
    game.p1Char = ckey; game.p2Char = 'brawler'; startMatch(true); game.phase = 'fight'; const f = fighters[0], o = fighters[1], ch = f.ch; f.ctrl = o.ctrl = idle;
    const list = []; const ids = new Set(); const add = oo => { if (oo && typeof oo === 'object') Object.values(oo).forEach(v => typeof v === 'string' && ids.add(v)); };
    for (const st of ['s','c','j']) for (const k of ['p','k']) for (const s of [0,1]) list.push([st+k+s, () => normalMove(f.ch, k, s, st)]);
    add(ch.sp); add(ch.spBF); add(ch.spUp); add(ch.spLow); add(ch.spFwd); if (ch.sup) ids.add(ch.sup); if (ch.fuseSp) ids.add(ch.fuseSp); if (typeof JUGGLE_SP !== 'undefined') for (const v of [...ids]) if (JUGGLE_SP[v]) ids.add(JUGGLE_SP[v]);
    for (const id of ids) list.push(['sp:' + id, () => specialMove(id, f)]); const stt = (typeof STRINGS !== 'undefined' && STRINGS[ch.lookKey || ckey]) || {}; for (const id of Object.keys(stt)) if (id[0] !== '$') list.push(['str:' + id, () => chainMove(id, f)]);
    const M = []; const seen = new Set();
    for (const [key, mk] of list) { let mv; try { mv = mk(); } catch (e) { continue; } if (!mv || mv.startup >= 900) continue;
      for (const q of [f, o]) { q.state = 'stand'; q.move = null; q.vx = 0; q.vy = 0; q.y = 0; q.hp = 1000; q.stun = 0; q.pre = 0; q.hitConnected = false; q.atkCD = 0; q.pose = { ...POSES[q.ch.idle || 'idle'] }; q.prevPose = { ...q.pose }; q.hipUp = 0; q.animDX = 0; q.windPhase = -1; q.recoilT = 0; q.st = 0; q.spirit = null; }
      f.x = 300; f.facing = 1; o.x = 900; o.facing = -1; parts.length = 0; projs.length = 0; if (key[0] === 'j' && /^j[pk]/.test(key)) { f.y = 70; f.vy = 0; }
      try { startMove(f, mv, 0, true); } catch (e) { continue; } const S = mv.startup, A = mv.active || 1, fr = [];
      for (let i = 0; i < 170; i++) { game.freeze = 0; step(); if (f.state !== 'attack' || f.move !== mv) break; const live = msLive(f, mv); fr.push({ ph: f.pre > 0 ? 0 : f.mf < S ? 1 : f.mf < S + A ? 2 : 3, P: { ...f.pose }, e: msEnv(f, mv), live }); }
      const mkey = msKey(mv); if (seen.has(mkey) || fr.length < 6) continue; const pre = fr.filter(x => x.ph <= 1), act = fr.filter(x => x.ph === 2), rec = fr.filter(x => x.ph === 3); if (!pre.length) continue; seen.add(mkey);
      const pick = (arr, n) => Array.from({ length: n }, (_, i) => arr[Math.min(arr.length - 1, Math.round((arr.length - 1) * (n === 1 ? 1 : i / (n - 1))))]);
      const sp = pick(pre, 7), sa = pick(act.length ? act : pre.slice(-1), 2), sr = pick(rec.length ? rec : (act.length ? act : pre).slice(-1), 5);
      M.push({ key: mkey, sp, sa, sr, v: new Array(MS_CH.length).fill(0), ak: MS_ARM[ckey] != null ? MS_ARM[ckey] : 1 }); }
    const base = M.map(m => ({ sp: m.sp.map(x => feat(msRealize({ ...x.P }, x.live))), sa: m.sa.map(x => feat(msRealize({ ...x.P }, true))), sr: m.sr.map(x => feat(msRealize({ ...x.P }, x.live))) }));
    const H = x => { const P = x; return [solve(P).head[1] + hipFor(P), hipFor(P)]; };
    const hb = M.map(m => ({ sp: m.sp.map(x => H(x.P)), sa: m.sa.map(x => H(x.P)), sr: m.sr.map(x => H(x.P)) }));
    const styled = (m, arr, i) => { const x = arr[i]; return msStyled(x.P, m.v, x.e, m.ak, x.live); };
    const F = M.map((m, i) => ({ sp: base[i].sp, sa: base[i].sa, sr: base[i].sr }));
    const eval1 = i => { const m = M[i], o1 = { sp: [], sa: [], sr: [], ok: true }; for (const [nm, arr] of [['sp', m.sp], ['sa', m.sa], ['sr', m.sr]]) arr.forEach((x, k) => { const q = styled(m, arr, k); o1[nm].push(feat(q)); const h = H(q); if (Math.abs(h[0] - hb[i][nm][k][0]) > 10 || Math.abs(h[1] - hb[i][nm][k][1]) > 9) o1.ok = false;
        if (x.live) for (const L of ['a1', 'a2', 'l1', 'l2']) { const a = kmContact(x.P, L), c = kmContact(q, L); if (Math.hypot(a[0] - c[0], a[1] - c[1]) > 2.5) o1.ok = false; } }); return o1; };
    const dS = (a, b) => { let s = 0; for (let k = 0; k < 7; k++) s += pd(a[k], b[k]); return s / 7; }, dR = (a, b) => { let s = 0; for (let k = 0; k < 5; k++) s += pd(a[k], b[k]); return s / 5; };
    const n = M.length, DS = Array.from({ length: n }, () => new Array(n).fill(99)), DR = Array.from({ length: n }, () => new Array(n).fill(99)), DA = Array.from({ length: n }, () => new Array(n).fill(99)); const dA = (a, b) => (pd(a[0], b[0]) + pd(a[1], b[1])) / 2;
    const fill = i => { for (let j = 0; j < n; j++) if (j !== i) { DS[i][j] = DS[j][i] = dS(F[i].sp, F[j].sp); DR[i][j] = DR[j][i] = dR(F[i].sr, F[j].sr); DA[i][j] = DA[j][i] = dA(F[i].sa, F[j].sa); } };
    for (let i = 0; i < n; i++) F[i] = { sp: base[i].sp, sa: base[i].sa, sr: base[i].sr }; for (let i = 0; i < n; i++) fill(i);
    const TR = TG * 0.65; const sc = i => { let a = 99, b = 99, c = 99; for (let j = 0; j < n; j++) if (j !== i) { if (DS[i][j] < a) a = DS[i][j]; if (DR[i][j] < b) b = DR[i][j]; if (DA[i][j] < c) c = DA[i][j]; } return Math.min(a, TG) + 0.6 * Math.min(b, TR) + 0.8 * Math.min(c, TG * 0.8); };
    const norm = v => v.reduce((s, x, k) => s + (x / MS_MAX[k]) ** 2, 0);
    const stats = () => { let a = 99, b = 99, c = 99, na = 0, nb = 0, nc = 0, tot = 0; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { tot++; if (DS[i][j] < a) a = DS[i][j]; if (DR[i][j] < b) b = DR[i][j]; if (DA[i][j] < c) c = DA[i][j]; if (DS[i][j] < 15) na++; if (DR[i][j] < 15) nb++; if (DA[i][j] < 15) nc++; } return { minStart: +a.toFixed(1), minRec: +b.toFixed(1), minAct: +c.toFixed(1), startLt15: na, recLt15: nb, actLt15: nc, pairs: tot, moves: n }; };
    const before = stats();
    for (let it = 0; it < +iters; it++) { let i; if (rnd() < 0.7) { let w = 1e9; for (let t = 0; t < 4; t++) { const c = Math.floor(rnd() * n), s = sc(c); if (s < w) { w = s; i = c; } } } else i = Math.floor(rnd() * n);
      const m = M[i], v0 = m.v.slice(), sc0 = sc(i) - 0.3 * norm(v0) / MS_CH.length, saveF = F[i], saveDS = DS[i].slice(), saveDR = DR[i].slice(), saveDA = DA[i].slice();
      const k1 = Math.floor(rnd() * MS_CH.length); m.v[k1] = Math.max(-MS_MAX[k1], Math.min(MS_MAX[k1], rnd() < 0.15 ? 0 : m.v[k1] + gauss() * MS_MAX[k1] * 0.35)); if (rnd() < 0.5) { const k2 = Math.floor(rnd() * MS_CH.length); m.v[k2] = Math.max(-MS_MAX[k2], Math.min(MS_MAX[k2], m.v[k2] + gauss() * MS_MAX[k2] * 0.3)); }
      const e = eval1(i); if (!e.ok) { m.v = v0; continue; } F[i] = { sp: e.sp, sa: e.sa, sr: e.sr }; fill(i); const sc1 = sc(i) - 0.3 * norm(m.v) / MS_CH.length;
      if (sc1 > sc0 + 1e-6) { /* keep */ } else { m.v = v0; F[i] = saveF; for (let j = 0; j < n; j++) if (j !== i) { DS[i][j] = DS[j][i] = saveDS[j]; DR[i][j] = DR[j][i] = saveDR[j]; DA[i][j] = DA[j][i] = saveDA[j]; } } }
    const worst = []; for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) worst.push([+DS[i][j].toFixed(1), +DR[i][j].toFixed(1), +DA[i][j].toFixed(1), M[i].key, M[j].key]); worst.sort((a, b) => a[0] - b[0]); const gm = M.map(m => [m.key, +(m.sp.reduce((s, x) => s + x.e.gl, 0) / 7).toFixed(2), +(m.sr.reduce((s, x) => s + x.e.gl, 0) / 5).toFixed(2), m.sp.length ? 1 : 0]);
    return { before, after: stats(), worst: worst.slice(0, 14), gm, data: Object.fromEntries(M.map(m => [m.key, m.v.map(x => Math.round(x * 10) / 10)])) }; }, [ckey, iters, seed, target]);
  fs.writeFileSync(out, JSON.stringify(res)); console.log(ckey, JSON.stringify(res.before), '=>', JSON.stringify(res.after), errs.slice(0, 2)); await b.close(); })();
