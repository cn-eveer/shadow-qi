'use strict';
/* The CPU knows the whole game now: it uses its specials, its dash attacks, the grab (and the tackle after it), its anti-air against jumpers, its air attacks and air techniques, the mix-up
   (an overhead against a crouching guard, a low against a standing one), the super inside a juggle — and it plays the strong sample combos, not only the weak ones.
   How often depends on the difficulty (CPU_UP.p). Loaded after input-cpu.js and every fighter's file. */
const CPU_UP = { p: () => game.watch ? 0.65 : ({ easy: 0.08, medium: 0.25, hard: 0.5, hell: 0.75 }[game.diff] ?? 0.4) };
const AA_MOVES = { // ← ← / → → techniques and normals that beat a jump-in (with the distance they work at)
  ninja: [{ btn: 'hk', bb: true, lo: 70, hi: 250 }], brawler: [{ btn: 'hk', bb: true, lo: 30, hi: 180 }],
  staff: [{ btn: 'hk', bb: true, lo: 60, hi: 260 }, { btn: 'lk', bb: true, lo: 40, hi: 200 }],
  psychic: [{ btn: 'hp', lo: 60, hi: 380 }, { btn: 'hk', ff: true, lo: 100, hi: 360 }, { btn: 'lp', lo: 50, hi: 300 }],
  paladin: [{ btn: 'lp', bb: true, lo: 0, hi: 170, near: true }], kappa: [{ btn: 'hk', lo: 30, hi: 140 }],
  gunman: [{ btn: 'lk', bb: true, lo: 90, hi: 300 }, { btn: 'lp', lo: 100, hi: 300 }], salary: [{ btn: 'hk', lo: 30, hi: 200 }] };
const OVH_MOVES = { // against a crouching guard: overheads (a crouching guard doesn't stop them)
  ninja: [{ btn: 'hk', ff: true, lo: 120, hi: 330 }], brawler: [{ btn: 'lp', ff: true, lo: 120, hi: 300 }],
  staff: [{ btn: 'hk', ff: true, lo: 130, hi: 330 }, { btn: 'hp', bb: true, lo: 60, hi: 200 }], psychic: [{ btn: 'hp', ff: true, lo: 80, hi: 520 }],
  paladin: [{ btn: 'hk', ff: true, lo: 150, hi: 330 }], kappa: [{ btn: 'hk', ff: true, lo: 150, hi: 330 }], gunman: [{ btn: 'lp', bb: true, lo: 120, hi: 420 }], salary: [{ btn: 'hp', ff: true, lo: 150, hi: 320 }] };
const LOW_MOVES = { // against a standing guard: lows
  ninja: [{ btn: 'lk', bb: true, lo: 70, hi: 200 }, { btn: 'hk', down: true, lo: 40, hi: 120 }], brawler: [{ btn: 'lk', ff: true, lo: 50, hi: 200 }, { btn: 'hk', down: true, lo: 40, hi: 120 }],
  staff: [{ btn: 'lk', ff: true, lo: 80, hi: 220 }, { btn: 'hk', down: true, lo: 60, hi: 200 }], psychic: [{ btn: 'lk', lo: 40, hi: 300 }, { btn: 'hk', down: true, lo: 40, hi: 300 }],
  paladin: [{ btn: 'lk', lo: 40, hi: 140 }, { btn: 'hk', down: true, lo: 40, hi: 130 }], kappa: [{ btn: 'lk', lo: 30, hi: 110 }, { btn: 'hk', down: true, lo: 30, hi: 110 }],
  gunman: [{ btn: 'lk', lo: 60, hi: 300 }, { btn: 'hk', down: true, lo: 60, hi: 300 }], salary: [{ btn: 'lk', ff: true, lo: 60, hi: 260 }, { btn: 'hk', down: true, lo: 40, hi: 160 }] };
const DASH_MOVES = { // dash attacks to close in
  ninja: [{ btn: 'lp', ff: true }, { btn: 'lk', ff: true }], brawler: [{ btn: 'hp', ff: true }, { btn: 'hk', ff: true }], staff: [{ btn: 'lp', ff: true }, { btn: 'hp', ff: true }],
  psychic: [{ btn: 'lp', ff: true }, { btn: 'lk', ff: true }], paladin: [{ btn: 'lp', ff: true }, { btn: 'hp', ff: true }], kappa: [{ btn: 'lp', ff: true }, { btn: 'lk', ff: true }, { btn: 'hp', ff: true }],
  gunman: [{ btn: 'lp', ff: true }, { btn: 'hp', ff: true }], salary: [{ btn: 'lp', ff: true }, { btn: 'lk', ff: true }] };
const CPU_AIR_TECH = { // in the air: the two air techniques
  ninja: [{ btn: 'hp', ff: true }, { btn: 'hk', bb: true }], brawler: [{ btn: 'hp', ff: true }, { btn: 'hk', bb: true }], staff: [{ btn: 'hp', ff: true }, { btn: 'hk', bb: true }],
  psychic: [{ btn: 'hp', ff: true }, { btn: 'hk', bb: true }], paladin: [{ btn: 'hp', ff: true }, { btn: 'hk', bb: true }], kappa: [{ btn: 'hp', ff: true }, { btn: 'hk', bb: true }], gunman: [{ btn: 'hp', ff: true }, { btn: 'hk', bb: true }],
  salary: [{ btn: 'hp', ff: true }, { btn: 'hk', bb: true }] };
const upFree = f => (f.state === 'stand' || f.state === 'crouch' || f.state === 'walk') && f.atkCD <= 0 && f.y <= 0 && !f.pre;
const upPick = (list, dist) => { const ok = (list || []).filter(m => dist >= m.lo && dist <= m.hi); return ok.length ? ok[Math.random() * ok.length | 0] : null; };
const upOut = (m, extra) => ({ h: 0, down: !!m.down, up: false, btn: m.btn, sup: false, ff: !!m.ff, bb: !!m.bb, charge: false, ...(extra || {}) });
function cpuUpgrade(c, f, frame, o) {
  if (!f || !o || !isSpec(f) || !AA_MOVES[f.key] || c.route || (c.chainSeq && c.chainSeq.length) || game.demo || f.reloadT > 0) return null;
  if (frame < (c.upT || 0)) return null;
  const p = CPU_UP.p(), dist = Math.abs(o.x - f.x), done = out => { c.upT = frame + 10; return out; };
  // a grab that landed: only the desperation tackle can go on (↓ + O)
  if (o.grabNoCombo && ['knock', 'down'].includes(o.state) && upFree(f) && f.guard >= 36 && Math.random() < 0.3 + 0.5 * p) return done({ ...upOut({ btn: 'hp' }), sup: true, down: true });
  // a super inside a juggle (it hits every time now): the Lv3 first, else the Lv2
  if (o.state === 'knock' && o.juggle && o.y > 20 && upFree(f) && dist < 320 && Math.random() < 0.1 + 0.25 * p) { if (f.meter >= 300) return done({ ...upOut({ btn: 'hp', ff: true }), sup: true }); if (f.meter >= 200) return done({ ...upOut({ btn: 'hp', bb: true }), sup: true }); }
  // in the air: an air technique or an air normal on the way down
  if (f.state === 'jump' && !f.airAttacked && f.y > 50 && o.y <= 0 && !['knock', 'down'].includes(o.state) && dist < 280 && Math.random() < 0.08 + 0.12 * p) {
    if (f.vy < 1 && dist < 230 && Math.random() < 0.55) return done(upOut(CPU_AIR_TECH[f.key][Math.random() < 0.5 ? 0 : 1], { h: Math.sign(o.x - f.x) }));
    if (f.vy < 0 && dist < 150) return done({ ...upOut({ btn: Math.random() < 0.5 ? 'hp' : 'hk' }), h: 0 }); }
  if (!upFree(f)) return null;
  // anti-air: someone jumping in or diving at them
  if (o.y > 40 && !['knock', 'down'].includes(o.state) && (o.state === 'jump' || o.state === 'attack') && dist > 40 && dist < 380 && Math.random() < 0.25 + 0.3 * p) {
    const m = upPick(AA_MOVES[f.key], dist); if (m && (!m.near || (o.state === 'attack' && dist < 170))) return done(upOut(m)); }
  // a grab against someone who just guards (close up)
  if (SPEC[f.key] && SPEC[f.key].grab && dist < 80 && ['guard', 'blockstun'].includes(o.state) && Math.random() < 0.01 + 0.04 * p) return done({ ...upOut({ btn: 'lp' }), grab: true });
  // the mix-up: an overhead at a crouching guard, a low at a standing one
  const crouchG = o.state === 'crouch' || ((o.state === 'guard' || o.state === 'blockstun') && o.cguard);
  if (crouchG && dist > 60 && Math.random() < 0.015 + 0.05 * p) { const m = upPick(OVH_MOVES[f.key], dist); if (m) return done(upOut(m)); }
  if ((o.state === 'guard' || (o.state === 'blockstun' && !o.cguard)) && dist > 30 && Math.random() < 0.015 + 0.05 * p) { const m = upPick(LOW_MOVES[f.key], dist); if (m) return done(upOut(m)); }
  // a dash attack to close the distance
  if (dist > 170 && dist < 440 && !['attack', 'jump'].includes(o.state) && Math.random() < 0.004 + 0.02 * p) { const m = DASH_MOVES[f.key][Math.random() * DASH_MOVES[f.key].length | 0]; return done(upOut(m)); }
  // a special now and then with the gauge: the Lv3 / Lv2 at the right range
  if (dist < 300 && f.meter >= 300 && Math.random() < 0.004 + 0.012 * p && !['knock', 'down'].includes(o.state)) return done({ ...upOut({ btn: 'hp', ff: true }), sup: true });
  return null; }
{ const base = CPU.prototype.read; CPU.prototype.read = function (f, frame, o) { const u = cpuUpgrade(this, f, frame, o); return u || base.apply(this, arguments); }; }
// the strong sample combos: it tries a few routes and takes the strongest (the longer ones, the ones into a super, the longest and the max combos)
{ for (const key of Object.keys(COMBO_SET)) { if (!DEMOS[key]) continue; for (const d of COMBO_SET[key]) if (!DEMOS[key].includes(d)) DEMOS[key].push(d); } } // (the new longest samples join the CPU's routes)
// Kuro, Tetsu and Mei's samples carry no distance for the CPU: give each the range its first move needs, so it starts them too (not the counters and parries, which need the opponent's help)
for (const key of ['ninja', 'brawler', 'staff']) for (const d of DEMOS[key] || []) { if (d.cpu && ('min' in d.cpu || d.cpu.counter || d.cpu.parry) || d.dummy || d.vs === 'self') continue; const k = d.steps[0].key;
  d.cpu = /Punch/.test(k) ? (/^↓/.test(k) ? { min: 0, max: 160 } : { min: 0, max: 220, meter: true }) : /^(↓ \+ )?[UIJK]$/.test(k) ? { min: 0, max: 105 } : /[→←]/.test(k) ? { min: 130, max: 330 } : d.cpu || {}; }
const ROUTE_STRONG = /Lv3|Lv2|Longest|Max combo|bounce|Sanctuary|Hail|Noon|Storm|Fury|Express|Oath|Judgement|2-bar/i;
const routeScore = r => r ? r.steps.length * 1.5 + (ROUTE_STRONG.test(r.name || '') ? 8 : 0) : -1;
// (1.7.2) the route it takes is no longer always the strongest one: it gathers a few candidates and picks among them by strength, and a route it just played is much less likely again — so a CPU vs CPU fight shows many different combos
const routeBonus = (f, r) => (typeof tanakaRouteBonus === 'function' ? tanakaRouteBonus(f, r) : 0);
{ const base = pickRoute; pickRoute = function (f, kind, dist) {
    if (kind === 'neutral') { const o = other(f); if (o && o.state === 'attack' && o.move && dist < 280 && o.mf <= o.move.startup + (o.move.active || 0) && !o.hitConnected) return null; // (never start a combo into their blow: wait until it has been guarded or has missed)
      if (o && (o.state === 'dash' || (o.state === 'jump' && o.y > 40)) && dist < 220) return null; }
    const tries = game.watch ? 9 : ({ easy: 1, medium: 2, hard: 4, hell: 6 }[game.diff] ?? 3), cands = new Map();
    for (let i = 0; i < tries; i++) { const r = base.call(this, f, kind, dist); if (r) { const k = r.demo || r.name; if (!cands.has(k)) cands.set(k, r); } }
    if (!cands.size) return null;
    const ctl = f.ctrl, hist = ctl ? (ctl.routeHist = ctl.routeHist || []) : null, temp = game.watch ? 16 : 9; // (watching: flatter, so more of them show up)
    let tot = 0; const w = [...cands.values()].map(r => { const k = r.demo || r.name, used = hist ? hist.filter(x => x === k).length : 0, wt = Math.exp((routeScore(r) + routeBonus(f, r)) / temp) * Math.pow(0.3, used); tot += wt; return [wt, r]; });
    let x = Math.random() * tot, pick = w[w.length - 1][1]; for (const [wt, r] of w) { if ((x -= wt) <= 0) { pick = r; break; } }
    if (hist) { hist.push(pick.demo || pick.name); if (hist.length > 6) hist.shift(); }
    return pick; }; }
