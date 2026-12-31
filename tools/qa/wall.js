// Every command (ground, air, supers, throw, Guard Dash) with the opponent against the wall, against the same gap in the middle of the stage.
// Conditions: R / L = the opponent stands at the right / left wall, B = the attacker's own back is at the wall. A row = it lands fewer blows (or under 90 % of the damage) than in the middle, or ends on the wrong side.
// One fighter per process: window.KS = ['miles'] in front, window.WMODE = 'stand' | 'guard' | 'jug'.   node tools/qa/run.js $PWD tools/qa/wall.js
trainingUpkeep = () => {}; const idle = { h: 0, down: false, up: false, btn: null, sup: false, ff: false, bb: false, charge: false }, B = { U: 'lp', I: 'hp', J: 'lk', K: 'hk' }, MODE = window.WMODE || 'stand';
const CM = []; for (const air of ['', 'a']) { for (const p of ['', 'd', 'ff', 'bb']) for (const b of 'UIJKO') { if (air && p === 'd' && b === 'O') continue; CM.push(air + p + b); } if (!air) CM.push('G'); }
const GAPS = MODE === 'jug' ? [80, 140, 220] : [60, 100, 160, 230, 320, 400], out = [];
let LOG = null; const base = applyHit; applyHit = function (x, d, h) { const r = base.apply(this, arguments); if (LOG && d === LOG.o && r) LOG.h.push([LOG.t, r, h.label || (x.move && x.move.label)]); return r; };
for (const kk of window.KS || CHAR_ORDER) { const [k, form] = kk.split(':'), foe = k === 'brawler' ? 'kagu' : 'brawler';
  const run = (c, gap, w) => { game.p1Char = k; game.p2Char = foe; startMatch(true, false, false); game.phase = 'fight'; const [a, o] = fighters; for (let i = 0; i < 60; i++) fightTick(); rngState = 777;
    const s = w === 'L' ? -1 : 1; o.x = w === 'R' ? WALL_R : w === 'L' ? WALL_L : w === 'B' ? WALL_L + gap : 480 + gap / 2; a.x = o.x - s * gap; a.facing = s; o.facing = -s; a.meter = 300; a.hp = o.hp = 1000; o.maxHp = 1000; if (form) startPossession(a, form);
    const air = c[0] === 'a', cc = air ? c.slice(1) : c, b = cc.slice(-1), p = cc.slice(0, -1), t0 = air ? 12 : 2, inp = b === 'G' ? { ...idle, btn: 'lp', grab: true } : b === 'O' ? { ...idle, btn: 'hp', sup: true, ff: p === 'ff', bb: p === 'bb', down: p === 'd' } : { ...idle, btn: B[b], ff: p === 'ff', bb: p === 'bb', down: p === 'd' };
    let t = 0; a.ctrl = { read: () => t === t0 ? inp : air && t < 3 ? { ...idle, up: true, upPress: t === 0 } : idle }; o.ctrl = { read: () => MODE === 'guard' ? { ...idle, h: s } : idle };
    if (MODE === 'jug') { o.state = 'knock'; o.st = 0; o.y = 110; o.vy = 7; o.vx = 0; o.juggle = true; o.kJug = true; o.jug = 0; o.pose = o.pose; }
    LOG = { o, h: [], t: 0 }; let lab = '', id = '', over = 0; for (t = 0; t < 460; t++) { LOG.t = t; fightTick(); if (a.state === 'attack' && a.move && !lab) { lab = a.move.label || a.move.id; id = a.move.id; } if (a.x < WALL_L - 1 || a.x > WALL_R + 1 || o.x < WALL_L - 1 || o.x > WALL_R + 1) over++;
      if (t > t0 + 90 && a.state !== 'attack' && a.y <= 0 && !projs.some(q => !q.dead) && !['hitstun', 'knock', 'blockstun', 'caught'].includes(o.state) && !(a.gw)) break; if (a.gw && t > 260) break; }
    const L = LOG.h; LOG = null; return { n: L.length, dmg: Math.round(1000 - o.hp), res: [...new Set(L.map(x => x[1]))].join('/'), f: L.length ? L[0][0] - t0 + 1 : -1, lab, id, side: (o.x - a.x) * s > 0 ? 1 : -1, face: (o.x - a.x) * a.facing >= 0 ? 1 : 0, over, rel: Math.round((o.x - a.x) * s) }; };
  for (const c of CM) for (const g of GAPS) { const m = run(c, g, 'M'); if (!m.lab) break; for (const w of ['R', 'L', 'B']) { const r = run(c, g, w); let why = '';
      if (m.n && r.n < m.n) why += 'hits '; else if (r.dmg < m.dmg * .9) why += 'dmg '; if (m.n === 0 && r.n) why += 'extra '; if (r.side !== m.side) why += 'side '; if (!r.face) why += 'face '; if (r.over) why += 'over ';
      if (why) out.push([kk, c, m.lab, g, w, why.trim(), `${m.n}/${m.dmg}/${m.rel}`, `${r.n}/${r.dmg}/${r.rel}`, m.f, r.f].join('\t')); } } }
return out;
