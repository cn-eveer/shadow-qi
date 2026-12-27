// ---------- 1.7.2: a stronger CPU — Hohen's golem plan, Tanaka's two possessions, and more variety ----------
// (loaded after frame-171.js; everything here wraps or replaces the CPU's plans, so the rules and the frame data stay as they were)

// --- every level above Easy thinks a little sooner, guards and punishes more, and goes for combos more often (player vs CPU) ---
Object.assign(DIFFS.medium, { react: [17, 26], block: 0.88, think: [30, 62], combo: 1.2, punish: 0.45 });
Object.assign(DIFFS.hard, { react: [13, 19], block: 0.94, think: [22, 44], combo: 2.1, punish: 0.75 });
Object.assign(DIFFS.hell, { react: [10, 15], block: 0.97, think: [18, 34], combo: 2.8, punish: 0.92 });
DIFFS.watch = { ...DIFFS.hell }; // (CPU vs CPU keeps the sharp 地獄 settings above, whatever the player-facing levels below are)
// 1.7.9: every player-facing level is toned down (no damage scaling any more: the CPU hits for what the move does) — it reacts later, guards, punishes and goes for combos less
Object.assign(DIFFS.easy, { react: [30, 50], block: 0.35, think: [70, 110], combo: 0.2, punish: 0.08 });
Object.assign(DIFFS.medium, { react: [24, 36], block: 0.7, think: [42, 82], combo: 0.6, punish: 0.25 });
Object.assign(DIFFS.hard, { react: [20, 30], block: 0.8, think: [34, 64], combo: 1, punish: 0.4 });
Object.assign(DIFFS.hell, { react: [17, 25], block: 0.85, think: [28, 54], combo: 1.3, punish: 0.55 });
CHARS.salary.cpuBlock = Math.max(CHARS.salary.cpuBlock || 0, 0.95); // (Tanaka guards: he is the one who answers first)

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
// launcher-start combos that change possession in the middle (every step lands: found by search): 2 bounces for one bar, 3 for two
for (const d of DEMOS.salary || []) if (/Mid-combo/.test(d.name)) d.bounce = /Normal → Angel → Devil/.test(d.name) ? 3 : 2;
{ const T = { '↓+I': { btn: 'hp', down: true }, '→→+J': { btn: 'lk', ff: true }, '→→+I': { btn: 'hp', ff: true }, '←←+I': { btn: 'hp', bb: true }, '←←+K': { btn: 'hk', bb: true }, I: { btn: 'hp' } };
  const lab = k => k.replace('↓+I', '↓ + I').replace('→→+', '→ → + ').replace('←←+', '← ← + '), A = k => [k, 'air'], C = k => [k, 'cancel'], St = k => [k, 'start'];
  const mk = (name, ja, bounce, need, ok, rng, seq) => { const d = { name, cpu: { min: rng[0], max: rng[1], meter: true }, tail: '', ax: 400, bx: 480, aMeter: 300, bounce, cpuNeed: need, cpuOK: ok, note: name, steps: seq.map(([k, w]) => S(lab(k), w, { ...T[k] })) };
    DEMOS.salary.push(d); JA_DEMO[name] = { n: ja, tail: '', note: ja }; return d; };
  const notA = f => f.taMode !== 'angel', notD = f => f.taMode !== 'devil', up = [0, 95], dash = [150, 330], sw = [0, 105];
  mk('Launch: Overtime Uppercut, slide, angel (2 bounces)', '打ち上げ→スライド→天使憑依（バウンド2回）', 2, 100, notA, up, [St('↓+I'), C('→→+J'), C('←←+I'), A('I'), C('→→+J'), A('↓+I')]);
  mk('Launch: Overtime Uppercut, slide, devil (2 bounces)', '打ち上げ→スライド→悪魔憑依（バウンド2回）', 2, 100, notD, up, [St('↓+I'), C('→→+J'), C('←←+K'), A('I'), C('→→+I'), A('↓+I')]);
  mk('Launch: Briefcase Smash, slide, angel (2 bounces)', 'カバン叩き→スライド→天使憑依（バウンド2回）', 2, 100, notA, dash, [St('→→+I'), C('→→+J'), C('←←+I'), A('I'), C('→→+J'), A('↓+I')]);
  mk('Launch: Briefcase Smash, slide, devil (2 bounces)', 'カバン叩き→スライド→悪魔憑依（バウンド2回）', 2, 100, notD, dash, [St('→→+I'), C('→→+J'), C('←←+K'), A('I'), C('→→+I'), A('↓+I')]);
  mk('Launch: Briefcase Swing, smash, slide, angel (2 bounces)', 'カバン振り→カバン叩き→スライド→天使憑依（バウンド2回）', 2, 100, notA, sw, [St('I'), C('→→+I'), C('→→+J'), C('←←+I'), A('I'), C('→→+J'), A('↓+I')]);
  mk('Launch: Briefcase Swing, smash, slide, devil (2 bounces)', 'カバン振り→カバン叩き→スライド→悪魔憑依（バウンド2回）', 2, 100, notD, sw, [St('I'), C('→→+I'), C('→→+J'), C('←←+K'), A('I'), C('→→+I'), A('↓+I')]);
  mk('Launch: Overtime Uppercut, angel then devil (3 bounces)', '打ち上げ→天使→悪魔憑依（バウンド3回）', 3, 200, notA, up, [St('↓+I'), C('→→+J'), C('←←+I'), A('I'), C('→→+J'), C('←←+K'), A('I'), C('→→+I'), A('↓+I')]);
  mk('Launch: Overtime Uppercut, devil then angel (3 bounces)', '打ち上げ→悪魔→天使憑依（バウンド3回）', 3, 200, notD, up, [St('↓+I'), C('→→+J'), C('←←+K'), A('I'), C('→→+I'), C('←←+I'), A('I'), C('→→+J'), A('↓+I')]);
  mk('Launch: Briefcase Smash, angel then devil (3 bounces)', 'カバン叩き→天使→悪魔憑依（バウンド3回）', 3, 200, notA, dash, [St('→→+I'), C('→→+J'), C('←←+I'), A('I'), C('→→+J'), C('←←+K'), A('I'), C('→→+I')]);
  mk('Launch: Overtime Uppercut, angel then devil, short (3 bounces)', '打ち上げ→天使→悪魔憑依・短（バウンド3回）', 3, 200, notA, up, [St('↓+I'), C('→→+J'), C('←←+I'), A('I'), C('→→+J'), C('←←+K'), A('I'), C('→→+I')]);
  mk('Launch: Overtime Uppercut, devil then angel, short (3 bounces)', '打ち上げ→悪魔→天使憑依・短（バウンド3回）', 3, 200, notD, up, [St('↓+I'), C('→→+J'), C('←←+K'), A('I'), C('→→+I'), C('←←+I'), A('I'), C('→→+J')]); }
// the same combos from a counter hit: when they start a slow blow in front of him, ↓ + I hits first (a sure launch) and the rest follows
for (const d of DEMOS.salary.filter(d => /^Launch:/.test(d.name) && d.steps[0].key === '↓ + I')) { const nm = 'Counter ' + d.name; if (DEMOS.salary.some(x => x.name === nm)) continue;
  DEMOS.salary.push({ ...d, name: nm, cpu: { counter: true, meter: true, min: 0, max: 130 }, steps: [S('↓ + I', 'counter', { ...d.steps[0].inp, cDist: 125 }), ...d.steps.slice(1)] }); JA_DEMO[nm] = { n: 'カウンター：' + (JA_DEMO[d.name] || {}).n, tail: '', note: '' }; }
// 1.7.2: a call needs no bar, only the cooldown (a form already on can still be swapped inside a juggle)
const taCan = f => !!f && f.key === 'salary' && !(f.kAwake > 0) && (!!f.taMode || !(f.taCD > 0));
// with the bar for a change of possession, every combo he starts is one of these (2 bounces; 3 with two bars) — the plain ones are for when he cannot change
function cpuPreferList(f, kind, list) {
  if (!f || f.key !== 'salary' || !taCan(f)) return list;
  const B = list.filter(d => d.bounce >= 2); if (!B.length) return list;
  const B3 = B.filter(d => d.bounce >= 3); return B3.length && Math.random() < 0.7 ? B3 : B;
}
// no call outside a juggle: the samples that open with the call (hidden step W) are for the training mode only — the CPU plays them only with the form already on
for (const d of DEMOS.salary || []) if (d.steps && d.steps[0] && d.steps[0].key === 'W') { const m = d.steps[0].inp.btn === 'hp' ? 'angel' : 'devil'; const ok = d.cpuOK; d.cpuOK = f => f.taMode === m && (!ok || ok(f)); d.cpuNeed = 0; }
// a jab that landed: the long strings and the form-changing combos follow it (they all open with U)
for (const d of DEMOS.salary || []) if (d.cpu && d.steps[0] && d.steps[0].key === 'U' && d.steps[0].when === 'start' && d.steps.length >= 2 && !/Guard|Punish|Counter/.test(d.name)) d.cpuConfirm = true;
// the form's own combo already in force: skip the call (it costs a bar and a mode already on is not called again)
{ const base = pickRoute; pickRoute = function (f, kind, dist) { const r = base.apply(this, arguments);
    if (r && f.key === 'salary' && f.taMode && r.i === 0 && r.steps[0] && r.steps[0].key === 'W') { const m = r.steps[0].inp.btn === 'hp' ? 'angel' : 'devil'; if (m === f.taMode) { r.i = 1; r.i0 = 1; } }
    return r; }; }
// what a route is worth to Tanaka beyond its length: the ones that change possession in the middle are the longest, and a form already on wants its own combos
function tanakaRouteBonus(f, r) {
  if (!f || f.key !== 'salary' || !r) return 0; const n = r.demo || r.name || '';
  let b = 0; if (/Mid-combo|^Launch:/.test(n)) b += 14 + (/3 bounces|Angel → Devil → /.test(n) ? 4 : 0); else if (/Angel|Devil/.test(n) && !/Possession$/.test(n)) b += 6;
  if (f.taMode) { const m = /Angel/.test(n) ? 'angel' : /Devil/.test(n) ? 'devil' : null; if (m === f.taMode) b += 5; else if (m && /Mid-combo/.test(n) === false) b -= 4; }
  else if (/^\d+\. (Angel|Devil)|Mid-combo/.test(n) && f.hp < 400) b -= 3;
  return b;
}
// the techniques of each form (and of Tanaka himself) by how far they carry: [command, nearest, farthest, weight]
const TA_TECH = {
  normal: [[{ btn: 'lp', ff: true }, 140, 330, 2], [{ btn: 'hp', ff: true }, 150, 330, 3], [{ btn: 'lk', ff: true }, 120, 300, 2.5], [{ btn: 'hk', ff: true }, 150, 330, 0.7], [{ btn: 'hk', bf: true }, 120, 300, 2.5],
    [{ btn: 'lp', bf: true }, 150, 420, 1.5], [{ btn: 'hp', bf: true }, 150, 420, 1.5]],
  angel: [[{ btn: 'lp', ff: true }, 110, 300, 2], [{ btn: 'hp', ff: true }, 110, 210, 0.8], [{ btn: 'lk', ff: true }, 150, 380, 2], [{ btn: 'hk', ff: true }, 90, 250, 3], [{ btn: 'lk', bb: true }, 170, 420, 1.5]],
  devil: [[{ btn: 'lp', ff: true }, 90, 270, 3], [{ btn: 'hp', ff: true }, 120, 290, 0.8], [{ btn: 'lk', ff: true }, 120, 350, 2], [{ btn: 'hk', ff: true }, 60, 180, 3]],
};
const taPick = (list, dist) => { const ok = list.filter(t => dist >= t[1] && dist <= t[2]); if (!ok.length) return null; let tot = 0; for (const t of ok) tot += t[3]; let x = Math.random() * tot; for (const t of ok) if ((x -= t[3]) <= 0) return { ...t[0] }; return { ...ok[0][0] }; };
const taCall = m => m === 'angel' ? { btn: 'hp', bb: true } : { btn: 'hk', bb: true };
// the time to call: they can't hit him while the spirit rises (it takes a moment)
const taSafe = (f, o, dist) => o.state === 'down' || o.state === 'getup' || o.state === 'stunned' || o.state === 'knock' || (dist > 210 && !['attack', 'dash', 'jump'].includes(o.state) && !projs.some(q => q.owner === o && !q.dead));
// the combos that change possession in the middle (U, U, I, slide, ←← call, I, slide, ↓ + I: two lifts and two bounces): started up close, when they can't hit him first
function tanakaMidRoute(f, o, dist) {
  if (!f.ctrl || f.ctrl.route || !taCan(f) || dist > 340 || o.y > 0 || !['stand', 'walk', 'crouch'].includes(f.state) || f.atkCD > 0) return null;
  const whiff = o.state === 'attack' && o.move && !o.hitConnected && o.mf > o.move.startup + (o.move.active || 0) && o.move.startup < 900, sure = o.state === 'stunned' || whiff; // (a sure opening: they're stunned, or their blow missed and they are still recovering)
  if (!sure && !['stand', 'walk', 'crouch'].includes(o.state)) return null; // (not at a guard: the jab would only be blocked)
  if (Math.random() > (sure ? 0.95 : (game.watch ? 0.25 : Math.min(0.5, 0.18 * dif().combo + 0.08)))) return null;
  let L = DEMOS.salary.filter(d => d.bounce >= 2 && d.cpu && dist >= d.cpu.min && dist <= d.cpu.max && (!d.cpuOK || d.cpuOK(f)) && f.meter >= (typeof d.cpuNeed === 'function' ? d.cpuNeed(f) : d.cpuNeed ?? 0));
  if (!L.length) return null; { const B3 = L.filter(d => d.bounce >= 3); if (B3.length && Math.random() < 0.7) L = B3; } // (three bounces whenever they fit)
  const hist = f.ctrl.routeHist || (f.ctrl.routeHist = []), W = L.map(d => Math.pow(0.35, hist.filter(x => x === d.name).length));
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
    const mr = tanakaMidRoute(f, o, dist); if (mr) { f.ctrl.route = mr; return {}; } // (the long combos that change possession in the middle: two lifts and two bounces)
    // (no calls out of a combo any more: the angel and the devil are called only in the middle of a juggle — the combos above)
    if (dist < 105 && idle && o.y <= 0 && r < 0.5) return r < 0.34 ? { btn: 'lp' } : r < 0.44 ? { btn: 'lk' } : { btn: 'lp', chain: ['lp', 'hk'] }; // (up close: the jab that the long combos follow)
    if (idle && o.y <= 0 && dist > 140 && f.y <= 0 && Math.random() < 0.12) { const t = taPick(TA_TECH[f.taMode || 'normal'], dist); if (t) return t; } // (the technique that carries to where they stand)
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

// ---------- per-fighter CPU sharpness: how fast it thinks and reacts (1 = as before) — tuned so that, CPU vs CPU, every fighter holds his own ----------
const CPU_SKILL = {}; // (no fighter thinks faster than a person any more: reaction 10–26 frames by level)
{ const base = CPU.prototype.read; CPU.prototype.read = function (f, frame, o) { const k = CPU_SKILL[f.key] || 1, n0 = this.next, r0 = this.reactAt, o0 = this.threatKey; const out = base.apply(this, arguments);
    if (k !== 1) { if (this.next !== n0 && this.next > frame) this.next = frame + Math.max(4, Math.round((this.next - frame) / k)); if (this.reactAt !== r0 && this.reactAt > frame) this.reactAt = frame + Math.round((this.reactAt - frame) / k); }
    return out; }; }

// ---------- guard, then the sure punish — or a quick jab that beats their big move ----------
// (a) once their blow has been guarded (or has missed) and they are still stuck in it: he always answers with the best attack that fits the opening — with the bar, the launcher into the combo that changes possession
// (b) a slow blow of theirs is starting in front of him: a quick jab hits first (instead of guarding), and the jab's hit goes on into the combo
function tanakaPunishRoute(f, o, dist, gap) {
  if (f.key !== 'salary' || !taCan(f) || gap < 15 || dist > 110 || !f.ctrl) return null;
  let L = DEMOS.salary.filter(d => /^Launch:/.test(d.name) && d.steps[0].key === '↓ + I' && d.steps[0].when === 'start' && (!d.cpuOK || d.cpuOK(f)));
  if (!L.length) return null; { const B3 = L.filter(d => d.bounce >= 3); if (B3.length && Math.random() < 0.7) L = B3; }
  const d = L[Math.random() * L.length | 0]; return { name: d.name, steps: d.steps, i: 0, wait: null, last: 0, shown: false, demo: d.name, kind: 'neutral', i0: 0 };
}
{ const base = CPU.prototype.read; CPU.prototype.read = function (f, frame, o) {
    if (f.state === 'blockstun') this.bsT2 = frame;
    const free = f.state === 'stand' || f.state === 'crouch' || f.state === 'guard' || f.state === 'walk';
    if (free && f.atkCD <= 0 && !this.route && o && o.y <= 0 && f.y <= 0 && !(f.reloadT > 0) && o.state === 'attack' && o.move && o.move.startup < 900 && !o.move.proj) {
      const dist = Math.abs(o.x - f.x), P = game.watch ? 0.95 : f.key === 'salary' ? (game.diff === 'easy' ? 0.2 : 1) : Math.min(0.98, dif().punish * 1.15);
      const afterBlock = frame - (this.bsT2 ?? -99) <= 10, whiff = !o.hitConnected && o.mf > o.move.startup + (o.move.active || 0);
      if (afterBlock || whiff) { const k = o.serial + ':' + (afterBlock ? 'b' : 'w'), gap = busyLeft(o);
        if (this.pnK !== k && gap > 0 && gap < 99) {
          const rt = Math.random() < P ? tanakaPunishRoute(f, o, dist, gap) : null; if (rt) { this.pnK = k; this.route = rt; return { ...EMPTY }; }
          const c = pickPunish(f, o, gap, dist); if (c) { this.pnK = k; if (Math.random() < P) { const out = { ...EMPTY }; this.punishWith(f, o, gap, dist, out); this.next = frame + 8; return out; } } } }
      else if (o.move.startup >= 14 && !o.move.grab && this.jbK !== o.serial && o.mf >= dif().react[1]) { /* (it has to see the blow first: after its reaction time) */ const left = (o.pre || 0) + o.move.startup - o.mf, j = normalInfo(f, 'lp', false);
        if (j && left > 0 && j.su + 2 <= left && j.reach + 22 >= dist && dist < 150) { this.jbK = o.serial; if (Math.random() < (f.key === 'salary' ? 0.85 : 0.5 * P)) { this.next = frame + 8; return { ...EMPTY, btn: 'lp' }; } } } }
    return base.apply(this, arguments); }; }

// ---------- the CPU reads the 1.7.1 frame table (it used the older per-fighter numbers: Tanaka's jab looked like 15F when it is 7F) ----------
{ const base = normalInfo; normalInfo = function (f, btn, down) { const n = base.apply(this, arguments); if (!n) return n;
    try { const k = (typeof F171 !== 'undefined' && (f.key === 'salary' || (f.ch && f.ch.__base && f.ch.__base.key === 'salary') ? 'salary' : f.key)), r = k && F171.N[(down ? 'd' : '') + TOK_KEY[btn]];
      if (r && r.su[k] != null) { n.su = r.su[k] - 1; n.blk = r.blk[k]; } } catch (e) {}
    return n; }; }

// ---------- the routes that call a spirit need no bar now: only the cooldown (a form that is already on may swap in the juggle) ----------
{ const calls = d => d.steps.some(st => st.key === 'W' || (st.inp && st.inp.bb && (st.inp.btn === 'hp' || st.inp.btn === 'hk') && !st.inp.sup));
  for (const d of DEMOS.salary || []) { if (!d.steps || !calls(d) || /^19\. Overtime|Avalanche|Express/.test(d.name) || d.taGated) continue;
    d.taGated = true; const ok = d.cpuOK; d.cpuNeed = 0; d.cpuOK = (f, k, dist) => (!!f.taMode || !(f.taCD > 0)) && !(f.kAwake > 0) && (!ok || ok(f, k, dist)); } }

// ---------- Kuro's CPU: patient and defensive — he waits for a real opening instead of throwing blows, and answers a committed blow with the invincible Guard Dash (it slips the blow) ----------
// (a real opening: they are reeling, down, recovering or landing, or still stuck in the recovery of a blow that missed / was guarded; anything else, he holds his ground)
const kVuln = o => { const s = o.state; if (['hitstun', 'blockstun', 'knock', 'down', 'stunned', 'gbreak', 'recover', 'land'].includes(s)) return true; return s === 'attack' && !!o.move && o.move.startup < 900 && o.mf > o.move.startup + (o.move.active || 0) && busyLeft(o) >= 8; };
const KURO_PASSIVE = true, KURO_TRADE = true;
const KURO_SAFE_P = 0.85, KURO_UNSAFE_P = 0.35;
const KURO_TRADE_P = { easy: 0.1, medium: 0.25, hard: 0.35, hell: 0.45 }, KURO_POKE_P = 0.1;
{ const base = CPU.prototype.read; CPU.prototype.read = function (f, frame, o) {
    if (KURO_TRADE && f.key === 'ninja' && isSpec(f) && o && o !== f && f.y <= 0 && o.y <= 0 && f.atkCD <= 0 && !this.route
        && (f.state === 'stand' || f.state === 'crouch' || f.state === 'guard' || f.state === 'walk') && f.guard >= TACKLE_GUARD + 15
        && o.state === 'attack' && o.move && o.move.startup < 900 && o.move.hitbox && !o.move.proj && !o.move.grab && !o.move.super && this.tkK !== o.serial) {
      const dist = Math.abs(o.x - f.x), left = (o.pre || 0) + o.move.startup - o.mf, tkSu = 14; // (the tackle's armor covers frames 1–21: it has to be on before their blow lands, and still be covering when it does)
      if (dist < 250 && left >= 2 && left <= 17 && o.mf >= (dif().react[0] || 0)) { this.tkK = o.serial; if (Math.random() < (game.watch ? 0.8 : KURO_TRADE_P[game.diff] || 0.4)) { this.next = frame + 10; return { ...EMPTY, btn: 'hp', sup: true, down: true }; } } }
    return base.apply(this, arguments); }; }
{ const base = CPU.prototype.decide; CPU.prototype.decide = function (f, o, dist) {
    if (!KURO_PASSIVE || !(f.key === 'ninja' && isSpec(f)) || !o || this.route) return base.apply(this, arguments);
    const had = this.route, out = base.apply(this, arguments), open = kVuln(o);
    if (open) return out; // (a real opening: as before)
    if (this.route) return out; // (a combo route he has already set up goes ahead)
    const r = Math.random(), j = normalInfo(f, 'lp', false), poke = j && j.reach + 22 >= dist && dist < 140 && r < KURO_POKE_P;
    if (poke) return { btn: Math.random() < 0.5 ? 'lp' : 'lk' }; // (the odd quick poke from close range, nothing that can be punished)
    if (out && out.sup && !out.down && Math.random() < 0.35) return out; // (the bar still goes on the supers now and then)
    if (out && (out.chargeMP != null)) return out;
    if (out && !out.dash && !out.jump && !out.btn && !out.sup) return out; // (plain walking / waiting)
    if (out && out.btn && !out.ff && !out.bb && !out.bf && !out.dash && !out.jump && !out.sup && !(out.dir === 'd' && out.btn[0] === 'h') && Math.random() < KURO_SAFE_P) return out; // (his quick normals and strings: only some of them go out)
    // everything else — dashes, jumps, techniques, strings, launchers — is not thrown out: he holds a range outside their reach and guards
    const Rr = Math.min(210, Math.max(150, ...['lp', 'hp', 'lk', 'hk'].map(b => (normalInfo(o, b, false) || {}).reach || 0)) + 25);
    if (dist > Rr + 110 || Math.random() < KURO_UNSAFE_P) return out; // (far away nothing can hit him: the approach, the fireballs and the charging of MP are as before)
    if (dist < Rr + 90) return r < 0.06 ? { walk: -1 } : r < 0.14 ? { walk: 1 } : {}; // (he stands and guards: backing off only gives them the corner)
    return r < 0.55 ? { walk: 1 } : {};
  }; }

// ---------- CPU vs CPU always plays at 地獄 (hell): while a watch match is on, the difficulty reads as hell; the player's own choice (menu, saved setting) is untouched ----------
{ let saved = game.diff; Object.defineProperty(game, 'diff', { configurable: true, enumerable: true, get() { return game.watch && game.mode !== 'menu' && game.mode !== 'select' ? 'watch' : saved; }, set(v) { saved = v; } }); }
