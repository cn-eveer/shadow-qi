// What the CPU can go on with after each move that launches = the table CPU_JUG in js/cpu-full.js. For every launching ground command, every tail of every known combo is played in the real loop
// against two bodies (the opponent guards the moment they can); kept: tails that connect to the end. { fighter: { command: [[combo name, step to join at, damage], ...] } }, strongest first.
// One fighter per process: window.KS = ['miles'] in front (about 20 s each). Re-run after changing moves or samples. usage: node tools/qa/run.js $PWD tools/qa/cpu-juggles.js
trainingUpkeep = () => {}; const out = {}, T0 = performance.now(), B = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' }, bare = n => n.replace(/^\d+\.\s/, '');
class G extends Dummy { read(f, fr, o) { if (!this.hit) { if (['hitstun', 'knock', 'stunned', 'down'].includes(f.state)) this.hit = 1; else { game.dummyMode = 'stand'; return super.read(f, fr, o); } } game.dummyMode = 'guard'; return super.read(f, fr, o); } }
for (const kk of window.KS || [...CHAR_ORDER, 'salary:angel', 'salary:devil']) { const [k, form] = kk.split(':'), R = out[kk] = {};
  const play = (steps, v, gap) => { game.p1Char = k; game.p2Char = v; startMatch(true, false, false); game.phase = 'fight'; const [a, b] = fighters, ctl = new CPU(), dm = new G(); a.ctrl = ctl; b.ctrl = dm; a.x = 480 - gap / 2; b.x = 480 + gap / 2; a.facing = 1; b.facing = -1; a.meter = 0; if (form) setDummyForm(a, form);
    const r = { name: 'x', demo: 'x', steps, i: 0, i0: 0, wait: null, last: 0, shown: false, kind: 'neutral' }; ctl.route = r; let up = false, hits = 0, hp = b.hp, l1 = 0;
    for (let t = 0; t < 600 && ctl.route === r; t++) { tick(); if (b.hp < hp) hits++; hp = b.hp; if (b.state === 'knock' && b.juggle) up = true; if (dm.hit && b.state === 'blockstun') return null; }
    if (r.i < steps.length) return null; for (let t = 0; t < 45; t++) { tick(); if (b.hp < hp) hits++; hp = b.hp; if (b.state === 'knock' && b.juggle) up = true; if (b.state === 'blockstun') return null; } return { up, hits, dmg: Math.round(1000 - b.hp) }; };
  const V = [k === 'brawler' ? 'staff' : 'brawler', k === 'mirai' ? 'psychic' : 'mirai'], tails = [], seen = new Set();
  for (const n of Object.keys(CPU_OK[k])) { const d = [...COMBO_SET[k], ...DEMOS[k]].find(q => bare(q.name) === n); if (!d || d.cpu && d.cpu.fused || CPU_OK[k][n][4]) continue; const S1 = d.steps;
    for (let j = 1; j < S1.length; j++) { const s = S1[j]; if (!(['air', 'linkBuf', 'cancel'].includes(s.when) || (s.key === 'W' && S1[j + 1] && S1[j + 1].when === 'airHit')) || S1.slice(j).some(q => q.inp.sup)) continue;
      const id = S1.slice(j).map(q => q.key + q.when + (q.inp.yMax || '')).join(); if (!seen.has(id)) { seen.add(id); tails.push([n, j, S1.slice(j)]); } } }
  for (const c of ['dO', ...['', 'd', 'ff', 'bb', 'bf'].flatMap(p => [...'UIJK'].map(b => p + b))]) { const p = c.slice(0, -1), key = { '': '', d: '↓ + ', ff: '→ → + ', bb: '← ← + ', bf: '← → + ' }[p] + (c === 'dO' ? 'Punch + Kick' : c.slice(-1));
    if (p === 'bf' && !(CPU_AIR[kk] || {})[c] && !(CPU_AIR[k] || {})[c]) continue; if (k === 'salary' && (c === 'bbI' || c === 'bbK')) continue;
    const st = S(key, 'start', c === 'dO' ? { btn: 'hp', sup: true, down: true } : { btn: B[c.slice(-1)], ...(p === 'd' ? { down: true } : p ? { [p]: true } : {}) }), gap = k === 'psychic' && ['I', 'K', 'dI', 'dK', 'ffI'].includes(c) ? 260 : (p === 'ff' || p === 'bb') ? 130 : 90, solo = play([st], V[0], gap); if (!solo || !solo.up) continue;
    const L = []; for (const [n, j, S2] of tails) { if (performance.now() - T0 > (window.TL || 95000)) break; const r = play([st, ...S2], V[0], gap); if (!r || r.hits <= solo.hits || r.dmg < solo.dmg + 15) continue; const q = play([st, ...S2], V[1], gap); if (q && q.hits > solo.hits) L.push([n, j, Math.min(r.dmg, q.dmg)]); }
    L.sort((x, y) => y[2] - x[2]); if (L.length) R[c] = L.slice(0, 7); } }
return out;
