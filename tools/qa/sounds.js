// node tools/qa/sounds.js <single-file html> : every command of every fighter with the sound on. Which of a fighter's own clips play, whether any belongs to somebody else, and how loud the clips are next to the old sounds
const { chromium } = require('playwright'), path = require('path');
(async () => { const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage(), er = []; p.on('pageerror', e => er.push(e.message));
  await p.goto('file://' + path.resolve(process.argv[2])); await p.waitForTimeout(1500);
  const r = await p.evaluate(async () => { window.requestAnimationFrame = () => 0; sound = true; music = false; initAudio(); endOpening(); for (let i = 0; i < 80 && !FS.buf; i++) await new Promise(q => setTimeout(q, 100));
    const out = { loaded: !!FS.buf, off: FS.off, fighters: {} }, K = Object.keys(CHARS).slice(0, 13), start = Object.getPrototypeOf(AudioBufferSourceNode.prototype); FS.log = [];
    const S0 = sfx; let mute = 0; FS.voices = -1e6; // (no limit while counting)
    for (const k of K) { const own = {}, wrong = new Set(), silent = []; const o = k === 'brawler' ? 'ninja' : 'brawler';
      for (const forms of k === 'salary' ? [null, 'angel', 'devil'] : [null]) for (const gd of [0, 1]) for (const c of [{}, { down: 1 }, { ff: 1 }, { bb: 1 }, { sup: 1, down: 1 }, { sup: 1, ff: 1 }, { air: 1 }]) for (const btn of ['lp', 'hp', 'lk', 'hk']) {
        game.p1Char = k; game.p2Char = o; startMatch(true, false, false); game.training = true; for (let i = 0; i < 400 && game.phase !== 'fight'; i++) tick(); const [a, d] = fighters; if (forms) startPossession(a, forms); a.meter = a.ch.meterMax || 100; a.x = 400; d.x = 500; let n = 0, armed = false;
        a.ctrl = { read: () => { n++; const go = n === (c.air ? 14 : 3); return { h: 0, down: !!c.down, up: !!c.air && n < 3, btn: go ? btn : null, ff: go && !!c.ff, bb: go && !!c.bb, sup: go && !!c.sup, tap: 0, dashTap: 0 }; }, consume() {} };
        d.ctrl = { read: () => ({ h: gd ? 1 : 0, down: false, up: false, btn: null, tap: 0, dashTap: 0 }), consume() {} };
        FS.log.length = 0; for (let i = 0; i < 70; i++) { game.superFlash = null; tick(); if (a.move) armed = true; }
        const mine = FS.log.map(q => q[1]).filter(q => !q.startsWith(o + '_')); for (const q of mine) { own[q] = (own[q] || 0) + 1; const f = q.split('_')[0]; if (f !== k && !(k === 'salary' && /angel|devil/.test(f))) wrong.add(q); }
        if (armed && !mine.length) silent.push(JSON.stringify(c) + btn); }
      out.fighters[k] = { clips: Object.keys(own).length, own, wrong: [...wrong], silent }; }
    return out; });
  console.log('loaded', r.loaded, 'decoder shift', r.off.toFixed(4)); for (const k in r.fighters) { const f = r.fighters[k]; console.log(k.padEnd(9), f.clips, 'clips', JSON.stringify(f.own).slice(0, 330), 'wrong', f.wrong.length, 'silent moves', f.silent.length, f.silent.slice(0, 4).join(' ')); }
  console.log('errors', er.length, er.slice(0, 2)); await b.close(); })();
