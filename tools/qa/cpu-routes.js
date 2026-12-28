// Which sample routes the CPU can really finish, and from how far. The CPU itself plays each one through the real loop (tick()); the opponent takes the first blow, then guards the
// moment they can, so a route with a gap in it fails here. Prints { fighter: { sample: [near, far, near, far, gauge] (the second pair: against Kappa, who ducks high blows; then the gauge it spends and its damage) } }
// = the table CPU_OK in js/cpu-combos.js. Re-run after any change to moves or samples. Limit it with window.KS = ['miles'] (one fighter per process: about a minute each).
// usage: node tools/qa/run.js $PWD tools/qa/cpu-routes.js
trainingUpkeep = () => {}; window.CC_ON = false; let DM = 0; const out = {}, GAPS = [70, 110, 150, 200, 250, 300, 350];
class G extends Dummy { read(f, fr, o) { if (!this.hit) { if (['hitstun', 'knock', 'stunned', 'down'].includes(f.state)) this.hit = 1; else { game.dummyMode = 'stand'; return super.read(f, fr, o); } } game.dummyMode = 'guard'; return super.read(f, fr, o); } }
for (const k of window.KS || CHAR_ORDER) { out[k] = {}; const seen = new Set();
  let need = 0;
  const play = (d, v, gap) => { game.p1Char = k; game.p2Char = v; startMatch(true, false, false); game.phase = 'fight'; const [a, b] = fighters, ctl = new CPU(), dm = new G(); a.ctrl = ctl; b.ctrl = dm;
    a.x = 480 - gap / 2; b.x = 480 + gap / 2; a.facing = 1; b.facing = -1; a.meter = 300; if (d.cpu && d.cpu.fused) { armourUp(a); a.fuseT = 9999; }
    const s0 = d.steps[0]; if (k === 'salary' && s0.key !== 'W') { const m = /^(\d+\. )?Angel/.test(d.name) ? 'angel' : /^(\d+\. )?Devil/.test(d.name) ? 'devil' : null; if (m) setDummyForm(a, m); }
    const r = { name: d.name, demo: d.name, steps: d.steps, i: 0, i0: 0, wait: null, last: 0, shown: false, kind: 'neutral' }; ctl.route = r; let hits = 0, hp = b.hp, brk = 0, lo = 300;
    for (let t = 0; t < 900 && ctl.route === r; t++) { tick(); lo = Math.min(lo, a.meter); if (b.hp < hp) hits++; hp = b.hp; if (dm.hit && b.state === 'blockstun') { brk = 1; break; } }
    if (brk || r.i < r.steps.length) return 0; for (let t = 0; t < 50; t++) { tick(); if (b.hp < hp) hits++; hp = b.hp; if (b.state === 'blockstun') return 0; } if (hits >= 3) DM = Math.max(DM, Math.round(1000 - b.hp)); if (hits >= 3) need = Math.max(need, lo > 290 ? 0 : Math.ceil((300 - lo) / 100) * 100); return hits; };
  for (const d of [...DEMOS[k], ...COMBO_SET[k]]) { const nm = d.name.replace(/^\d+\.\s/, ''); if (seen.has(nm) || d.vs === 'self' || d.trick || d.awake || d.steps.length < 2 || /counter|parry|guard|punish|follow/.test(d.steps.map(s => s.when).join())) continue; seen.add(nm);
    const run = vs => { let best = null, cur = null; for (const g of GAPS) { let ok = true; for (const v of vs) if (play(d, v, g) < 3) { ok = false; break; } if (ok) { if (cur) cur[1] = g; else cur = [g, g]; if (!best || cur[1] - cur[0] >= best[1] - best[0]) best = cur; } else cur = null; } return best; };
    need = 0; DM = 0; const n = run([k === 'brawler' ? 'staff' : 'brawler', k === 'mirai' ? 'psychic' : 'mirai', 'paladin']), kp = k === 'kappa' ? null : run(['kappa']);
    if (n || kp) out[k][nm] = [...(n || [0, -1]), ...(kp || [0, -1]), need, DM]; } }
return out;
