// ---------- 1.7.2: a stronger CPU — Hohen's golem plan, Tanaka's two possessions, and more variety ----------
// (loaded after frame-171.js; everything here wraps or replaces the CPU's plans, so the rules and the frame data stay as they were)

// --- every level above Easy thinks a little sooner, guards and punishes more, and goes for combos more often (player vs CPU) ---
Object.assign(DIFFS.medium, { react: [7, 15], block: 0.88, think: [26, 60], combo: 1.2, punish: 0.45 });
Object.assign(DIFFS.hard, { react: [4, 9], block: 0.94, think: [12, 30], combo: 2.1, punish: 0.75 });
Object.assign(DIFFS.hell, { react: [2, 5], block: 0.97, think: [8, 20], combo: 2.8, punish: 0.92 });
CHARS.salary.cpuBlock = Math.max(CHARS.salary.cpuBlock || 0, 0.8); // (Tanaka guards: he is the one who answers first)

// --- variety: the same technique is not chosen again and again (a CPU vs CPU fight shows what each fighter can do) ---
const planKey = p => p && p.btn ? [p.btn, p.ff ? 'f' : p.bb ? 'b' : p.bf ? 'x' : '', p.down ? 'd' : '', p.sup ? 's' : '', p.chain ? 'c' + p.chain.length : ''].join('') : null;
{ const base = CPU.prototype.decide; CPU.prototype.decide = function (f, o, dist) {
    let p = base.apply(this, arguments); const k = planKey(p); if (!k) return p;
    const h = this.techHist || (this.techHist = []);
    for (let i = 0; i < 2 && h.filter(x => x === planKey(p)).length >= 2; i++) { const p2 = base.apply(this, arguments); if (!p2 || !p2.btn) break; p = p2; }
    h.push(planKey(p)); if (h.length > 8) h.shift(); return p; }; }

// ---------- Tanaka: when to call the angel or the devil, and which of the form's techniques fit the range ----------
// the cost of a sample that calls a form: one bar per call (the samples show 3 bars; the CPU only has to hold what it spends)
const taFormOf = d => /Angel/.test(d.name) && !/Devil/.test(d.name) ? 'angel' : /Devil/.test(d.name) && !/Angel/.test(d.name) ? 'devil' : null;
for (const d of DEMOS.salary || []) {
  if (!d.cpu || !d.cpu.meter) continue;
  const n = d.name;
  if (/Mid-combo: Normal → Angel → Devil/.test(n)) { d.cpuNeed = 200; d.cpuOK = f => f.taMode !== 'angel'; } // (tested from every form: two calls, 2–3 bounces)
  else if (/Mid-combo: Normal → Angel/.test(n)) { d.cpuNeed = 100; d.cpuOK = f => f.taMode !== 'angel'; }
  else if (/Mid-combo: Normal → Devil/.test(n)) { d.cpuNeed = 100; d.cpuOK = f => f.taMode !== 'devil'; }
  else if (/Mid-combo: Angel → Devil/.test(n)) { d.cpuNeed = f => (f.taMode === 'angel' ? 100 : 200); d.cpuOK = () => true; }
  else if (/^\d+\. (Angel|Devil)/.test(n)) { const m = /Angel/.test(n.replace(/^\d+\. /, '')) ? 'angel' : 'devil'; d.cpuNeed = f => (f.taMode === m ? 0 : f.hp < 350 ? 100 : 200); d.cpuOK = f => f.taMode !== (m === 'angel' ? 'devil' : 'angel') || f.meter >= 100; } // (the other form on: calling this one switches over)
  else if (/Angel Possession|Devil Possession/.test(n)) { const m = /Angel/.test(n) ? 'angel' : 'devil'; d.cpuNeed = f => (f.taMode === m ? 0 : f.hp < 350 ? 100 : 200); }
  else if (/^19\. Overtime|Avalanche|Express|into Express/.test(n)) d.cpuNeed = d.aMeter; // (the supers keep their price)
}
// a jab that landed: the long strings and the form-changing combos follow it (they all open with U)
for (const d of DEMOS.salary || []) if (d.cpu && d.steps[0] && d.steps[0].key === 'U' && d.steps[0].when === 'start' && d.steps.length >= 2 && !/Guard|Punish|Counter/.test(d.name)) d.cpuConfirm = true;
// the form's own combo already in force: skip the call (it costs a bar and a mode already on is not called again)
{ const base = pickRoute; pickRoute = function (f, kind, dist) { const r = base.apply(this, arguments);
    if (r && f.key === 'salary' && f.taMode && r.i === 0 && r.steps[0] && r.steps[0].key === 'W') { const m = r.steps[0].inp.btn === 'hp' ? 'angel' : 'devil'; if (m === f.taMode) { r.i = 1; r.i0 = 1; } }
    return r; }; }
// what a route is worth to Tanaka beyond its length: the ones that change possession in the middle are the longest, and a form already on wants its own combos
function tanakaRouteBonus(f, r) {
  if (!f || f.key !== 'salary' || !r) return 0; const n = r.demo || r.name || '';
  let b = 0; if (/Mid-combo/.test(n)) b += 14; else if (/Angel|Devil/.test(n) && !/Possession$/.test(n)) b += 6;
  if (f.taMode) { const m = /Angel/.test(n) ? 'angel' : /Devil/.test(n) ? 'devil' : null; if (m === f.taMode) b += 5; else if (m && /Mid-combo/.test(n) === false) b -= 4; }
  else if (/^\d+\. (Angel|Devil)|Mid-combo/.test(n) && f.hp < 400) b -= 3;
  return b;
}
// the techniques of each form (and of Tanaka himself) by how far they carry: [command, nearest, farthest, weight]
const TA_TECH = {
  normal: [[{ btn: 'lp', ff: true }, 140, 330, 2], [{ btn: 'hp', ff: true }, 150, 330, 3], [{ btn: 'lk', ff: true }, 120, 300, 2.5], [{ btn: 'hk', ff: true }, 150, 330, 2], [{ btn: 'hk', bf: true }, 120, 300, 2.5],
    [{ btn: 'lp', bf: true }, 150, 420, 1.5], [{ btn: 'hp', bf: true }, 150, 420, 1.5]],
  angel: [[{ btn: 'lp', ff: true }, 110, 300, 2], [{ btn: 'hp', ff: true }, 110, 320, 3], [{ btn: 'lk', ff: true }, 150, 380, 2], [{ btn: 'hk', ff: true }, 90, 250, 3], [{ btn: 'lk', bb: true }, 170, 420, 1.5]],
  devil: [[{ btn: 'lp', ff: true }, 90, 270, 3], [{ btn: 'hp', ff: true }, 120, 330, 2.5], [{ btn: 'lk', ff: true }, 120, 350, 2], [{ btn: 'hk', ff: true }, 60, 180, 3]],
};
const taPick = (list, dist) => { const ok = list.filter(t => dist >= t[1] && dist <= t[2]); if (!ok.length) return null; let tot = 0; for (const t of ok) tot += t[3]; let x = Math.random() * tot; for (const t of ok) if ((x -= t[3]) <= 0) return { ...t[0] }; return { ...ok[0][0] }; };
const taCall = m => m === 'angel' ? { btn: 'hp', bb: true } : { btn: 'hk', bb: true };
// the time to call: they can't hit him while the spirit rises (it takes a moment)
const taSafe = (f, o, dist) => o.state === 'down' || o.state === 'getup' || o.state === 'stunned' || o.state === 'knock' || (dist > 210 && !['attack', 'dash', 'jump'].includes(o.state) && !projs.some(q => q.owner === o && !q.dead));
// the combos that change possession in the middle (U, U, I, slide, ←← call, I, slide, ↓ + I: two lifts and two bounces): started up close, when they can't hit him first
function tanakaMidRoute(f, o, dist) {
  if (!f.ctrl || f.ctrl.route || f.meter < 100 || dist > 100 || o.y > 0 || !['stand', 'walk', 'crouch'].includes(f.state) || f.atkCD > 0) return null;
  const whiff = o.state === 'attack' && o.move && !o.hitConnected && o.mf > o.move.startup + (o.move.active || 0) && o.move.startup < 900, sure = o.state === 'stunned' || whiff; // (a sure opening: they're stunned, or their blow missed and they are still recovering)
  if (!sure && !['stand', 'walk', 'crouch'].includes(o.state)) return null; // (not at a guard: the jab would only be blocked)
  if (Math.random() > (sure ? 0.95 : (game.watch ? 0.3 : Math.min(0.5, 0.18 * dif().combo + 0.08)))) return null; // (otherwise only a gamble now and then — the jab-confirm below is how it usually starts)
  const L = DEMOS.salary.filter(d => /Mid-combo/.test(d.name) && d.cpu && (!d.cpuOK || d.cpuOK(f)) && f.meter >= (typeof d.cpuNeed === 'function' ? d.cpuNeed(f) : d.cpuNeed ?? 100));
  if (!L.length) return null;
  const hist = f.ctrl.routeHist || (f.ctrl.routeHist = []), W = L.map(d => Math.pow(0.35, hist.filter(x => x === d.name).length) * (f.meter >= 200 && /Angel → Devil|Normal → Angel → Devil/.test(d.name) ? 2.5 : 1)); // (with two bars: the ones with the most calls and bounces) let tot = 0; for (const w of W) tot += w;
  let tot = 0; for (const w of W) tot += w;
  let x = Math.random() * tot, d = L[L.length - 1]; for (let i = 0; i < L.length; i++) if ((x -= W[i]) <= 0) { d = L[i]; break; }
  hist.push(d.name); if (hist.length > 6) hist.shift();
  const r = { name: d.name, steps: d.steps, i: 0, wait: null, last: 0, shown: false, demo: d.name, kind: 'neutral' }; if (d.steps[0].key === 'W' && f.taMode) { const m = d.steps[0].inp.btn === 'hp' ? 'angel' : 'devil'; if (m === f.taMode) r.i = 1; } r.i0 = r.i; return r;
}
// choose the form by the state of the fight
function tanakaForm(f, o, dist, r) {
  if (f.meter < 100 || !taSafe(f, o, dist) || f.state === 'attack') return null;
  const hpR = f.hp / 1000, oR = o.hp / 1000, m = f.taMode, left = f.taModeT || 0, low = f.guard < 40;
  if (f.meter < 200 && hpR >= 0.35 && !low) return null; // (the one bar is kept for the combos that change possession in the middle; he calls only to survive)
  if (!m) {
    if ((hpR < 0.5 || low) && r < 0.55) return taCall('angel'); // hurt, or the guard is nearly gone: the angel mends him
    if ((oR < 0.55 || hpR >= 0.5) && r < 0.4) return taCall('devil'); // healthy, or they are the hurt one: the devil's strength
    if (r < 0.15) return taCall(Math.random() < 0.5 ? 'angel' : 'devil');
  } else if (m === 'angel') {
    if (hpR > 0.65 && f.guard > 60 && (left < 400 || oR < 0.5) && r < 0.4) return taCall('devil'); // done mending: now he hits
  } else if (m === 'devil') {
    if ((hpR < 0.4 || low) && r < 0.6) return taCall('angel'); // he's taking the extra damage: the angel
    if (left < 90 && f.meter >= 200 && r < 0.3) return taCall('angel');
  }
  return null;
}
{ const base = tanakaCpu; tanakaCpu = function (f, o, dist, r) {
    const idle = !['attack', 'hitstun', 'knock', 'blockstun', 'down', 'getup'].includes(o.state), threat = o.state === 'attack' && o.move && o.y <= 0;
    if (threat && dist < 150 && o.move.startup >= 10 && o.mf <= Math.max(2, o.move.startup - 6) && r < 0.3 && !f.taMode) return { btn: 'lp', bb: true }; // (the Bow Parry: only in his own form — the possessed techniques differ)
    if (f.meter < 100 && !f.taMode && ['down', 'getup'].includes(o.state) && dist > 140) return { chargeMP: 50 }; // (they're getting up: a free moment to gather the bar for the next combo)
    const mr = tanakaMidRoute(f, o, dist); if (mr) { f.ctrl.route = mr; return {}; } // (the long combos that change possession in the middle: two lifts and two bounces)
    if (f.meter < 100 && idle && dist > 280 && r < 0.22) return { chargeMP: 30 + (Math.random() * 30 | 0) }; // (gathers the bar for them: he can't change form without it)
    const fp = tanakaForm(f, o, dist, Math.random()); if (fp) return fp;
    if (dist < 105 && idle && o.y <= 0 && r < 0.5) return r < 0.34 ? { btn: 'lp' } : r < 0.44 ? { btn: 'lk' } : { btn: 'lp', chain: ['lp', 'hk'] }; // (up close: the jab that the long combos follow)
    if (idle && o.y <= 0 && dist > 140 && f.y <= 0 && Math.random() < 0.45) { const t = taPick(TA_TECH[f.taMode || 'normal'], dist); if (t) return t; } // (the technique that carries to where they stand)
    if (f.taMode && idle && dist > 330 && r < 0.45) return { walk: 1 }; // (possessed: close the distance — the form's techniques want range)
    return base.apply(this, arguments); }; }

// ---------- Hohen: the golem works, the armour is for when it is gone, and the stones keep them out ----------
{ const base = hohenPlan; hohenPlan = function (f, o, dist, r) {
    const g = f.golem; if (!g) return base.apply(this, arguments);
    const up = !g.broken && !g.hidden && !f.ch.fused, hpR = f.hp / 1000, reeling = o.state === 'stunned' || o.state === 'hitstun';
    if (!up) return base.apply(this, arguments);
    // the supers stay as they were (they need the golem out of the way: Magnum Opus uses it up), but not the armour: it hides the golem, and the golem is the point
    if (f.meter >= 300 && (reeling || (dist < 320 && r < 0.4))) return { btn: 'hp', sup: true, ff: true };
    if (f.meter >= 200 && (reeling || (dist < 320 && r < 0.3) || (o.key === 'psychic' && r < 0.4))) return { btn: 'hp', sup: true, bb: true };
    if (f.meter >= 100 && hpR < 0.3 && dist > 80 && r < 0.5) return { btn: 'hp', sup: true }; // (the armour: only when he is nearly down)
    const gd = Math.abs(g.x - o.x), idle = !(g.act || g.queue), guarding = o.state === 'guard' || o.state === 'blockstun';
    if (g.hold) return null; // (the golem has them: the combo plays itself)
    if (idle && gd < 100 && o.y <= 0 && !['knock', 'down'].includes(o.state)) { // the golem is on them: order its blows by what they are doing
      if (guarding) return r < 0.4 ? { btn: 'hp' } : r < 0.7 ? { btn: 'lp', dir: 'd' } : { btn: 'lk' }; // (a grab, the low punch, the straight thrust: the guard doesn't stop the grab)
      if (reeling) return r < 0.5 ? { btn: 'hp', down: true } : { btn: 'lp', chain: ['lp', 'lp', 'hk'] };
      return r < 0.3 ? { btn: 'lp', chain: ['lp', 'lp', 'hk'] } : r < 0.5 ? { btn: 'lk' } : r < 0.65 ? { btn: 'hk' } : r < 0.78 ? { btn: 'hp' } : null; }
    if (idle && gd >= 100 && gd < 230 && o.y <= 0 && dist > 130 && r < 0.4) return r < 0.2 ? { btn: 'lk', ff: true } : { btn: 'lp', ff: true }; // (the golem is closing in: his stones go over its shoulder to hold them there)
    return base.apply(this, arguments); }; }
// and the golem routes (the samples with the golem in front or behind) are gone for more often, while it stands
{ const base = CPU.prototype.decide; CPU.prototype.decide = function (f, o, dist) {
    if (f.key === 'salary' && isSpec(f)) { this.route = this.route || null; const mr = tanakaMidRoute(f, o, dist); if (mr) { this.route = mr; return {}; } } // (Tanaka: whenever he has the bar and an opening, the combo that changes possession comes before everything else)
    const g = f.golem;
    if (g && !g.broken && !g.hidden && !f.ch.fused && !this.route && Math.random() < (game.watch ? 0.5 : Math.min(0.75, 0.3 * dif().combo + 0.15)) && !['knock', 'down'].includes(o.state)) { const rt = pickRoute(f, 'neutral', dist); if (rt) { this.route = rt; return {}; } }
    return base.apply(this, arguments); }; }
