/* ===== hit-react.js: how the one being hit (or guarding) looks, so every kind of blow reads differently =====
   The game already treats blows differently (a flinch, a launch, a bounce, a knock-down, a stun, a guard), but they all looked alike:
   one pose for every flinch, one for every launch or knock-down. Here each blow is sorted when it lands, and whoever is hit takes a pose
   (and a burst of effects) of its own kind:
     flinch  a light blow: a quick snap of the head and shoulders        head   a high blow: head snapped back, arms flung, chest arched
     gut     a body blow: doubled over, arms clutching in, knees give     leg    a low blow: the legs buckle, the body drops
     twist   a kick to the side: spun half round, one arm flung          launch knocked up: arms and legs thrown out, flailing
     juggle  hit again in the air: a smaller jolt                        bounce slammed into the floor: spread flat, then thrown up again
     sweep   feet cut away: legs kicked up, falling flat on the back      blow   hurled away: stiff, leaning back, reaching forward
     stun    held rigid (a shock) or swaying (dizzy)                      block  a light guard gives a little; a heavy guard is braced and sliding
   On top of the kind, each move of each fighter leaves its own mark (how far each joint goes, how fast, how long, the flail, the colour and extras of the effects): see hrVar.
   Only the pose (offsets on top of what the fighter would show) and the effects change: never frames, damage, stun or knock-back. */

const HR_POSE = {   // absolute poses for the knocked-about kinds (t, arms front/back upper+lower, legs front/back upper+lower)
  launch: { t: -38, a1u: 150, a1l: 175, a2u: 125, a2l: 160, l1u: 18, l1l: -14, l2u: -26, l2l: -52 },
  bounce: { t: -76, a1u: -150, a1l: -125, a2u: -120, a2l: -95, l1u: 112, l1l: 100, l2u: 92, l2l: 82 },
  sweep:  { t: -70, a1u: -70, a1l: -50, a2u: -95, a2l: -75, l1u: 130, l1l: 124, l2u: 108, l2l: 104 },
  blow:   { t: -46, a1u: 72, a1l: 46, a2u: 46, a2l: 22, l1u: 26, l1l: 8, l2u: -12, l2l: -24 },
};
const HR_OFF = {    // offsets for the stun kinds, at full strength (the lean/chest/head ones flip when hit from behind)
  flinch: { t: -9, hd: -10, a1u: -12, a1l: -12, a2u: -8, a2l: -8 },
  head:   { t: -30, c: -8, hd: -26, a1u: -38, a1l: -36, a2u: -26, a2l: -32, l1u: 10, l2u: -8 },
  gut:    { t: 34, c: 14, hd: 14, a1u: 32, a1l: 46, a2u: 26, a2l: 42, l1u: 6, l1l: -16, l2u: 6, l2l: -16 },
  leg:    { t: 12, a1u: -22, a1l: -22, a2u: -28, a2l: -26, l1u: 24, l1l: -48, l2u: -8, l2l: -12 },
  twist:  { t: -12, tw: -26, pt: 18, a1u: 46, a1l: 32, a2u: -40, a2l: -36, l1u: -16, l2u: 14 },
  shock:  { a1u: 70, a1l: 50, a2u: -60, a2l: -40, l1u: 12, l2u: -12 },       // (the rigid pose of a shock)
  blockL: { t: -4, a1u: -6, a1l: -4 },
  blockH: { t: -13, a1u: -14, a1l: -10, a2u: -12, a2l: -8, l1u: 9, l1l: -10, l2u: -11, l2l: -8 },
};
const HR = { on: true, move: true };   // (move: every blow also gets a reaction of its own, down to the single move)
const HR_FLIP = { t: 1, hd: 1, c: 1, tw: 1, pt: 1, hy: 1 };


// ---- a reaction of its own for every move of every fighter
// The kind (flinch, gut, launch, guard ...) gives the shape; the move that landed gives the rest: how far each joint goes, which way the head snaps, how fast it happens and how long it is held,
// how the arms and legs flail, and what the effects look like. Same move = same reaction every time; two moves never share one (the numbers come from the move's name).
const hrHash = str => { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const hrRng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const HR_SPREAD = { t: 10, c: 8, hd: 14, tw: 22, pt: 14, hy: 18, a1u: 26, a1l: 22, a2u: 26, a2l: 22, l1u: 14, l1l: 14, l2u: 14, l2l: 14 };  // (how far a move may pull each joint from its kind's pose)
const HR_KINDS = ['flinch', 'head', 'gut', 'leg', 'twist', 'launch', 'bounce', 'sweep', 'blow', 'juggle', 'blockL', 'blockH'];
const hrVarCache = {};
function hrVar(kind, sg) {   // the move's own mark on a kind of reaction
  const ck = kind + sg; if (hrVarCache[ck]) return hrVarCache[ck];
  const r = hrRng(sg * 31 + HR_KINDS.indexOf(kind) * 7919 + 17), off = {};
  const mode = Math.floor(r() * 3);   // (which part of the body the move mainly shakes: the upper body / the arms / the legs)
  for (const k in HR_SPREAD) { const part = /^a/.test(k) ? 1 : /^l/.test(k) ? 2 : 0, w = part === mode ? 1.25 : 0.7; off[k] = (r() * 2 - 1) * HR_SPREAD[k] * w; }
  return (hrVarCache[ck] = { off, snap: 2 + r() * 2.6, hold: 0.7 + r() * 0.6, amp: 0.8 + r() * 0.5, freq: 0.34 + r() * 0.34, ph: r() * 6.283, wob: 0.04 + r() * 0.14, hue: Math.floor(r() * 360), acc: Math.floor(r() * 6), acc2: Math.floor(r() * 6), n: Math.floor(r() * 4), sz: 0.8 + r() * 0.5, ang: (r() - 0.5) * 1.2 });
}
function hrSign(a, h, mvA) {   // (which fighter, which move)
  const mk = mvA && typeof msKey === 'function' ? msKey(mvA) : ((mvA && mvA.label) || (h && (h.label || h.id)) || 'x');
  return { key: (a && a.key || '?') + '|' + mk, sg: hrHash((a && a.key || '?') + '|' + mk) };
}
const hrHue = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = n => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)].map(x => Math.round(x * 255)).join(','); };
const hrMix = (base, hue) => { const b = base.split(',').map(Number), c = hue.split(',').map(Number); return b.map((x, i) => Math.round(x * 0.55 + c[i] * 0.45)).join(','); };

// ---- sorting a blow when it lands (after the game has dealt with it)
function hrClassify(a, d, h, side, hb, hu, res) {
  if (!HR.on || !d || !h || !hb || !hu) return;
  const mvA = a && a.move, st = d.state;
  const top = hu.y1 > hu.y0 ? hu.y1 : hu.y0 + 1, rel = ((Math.max(hb.y0, hu.y0) + Math.min(hb.y1, hu.y1)) / 2 - hu.y0) / (top - hu.y0); // (0 = at the feet, 1 = at the top of the head)
  const kick = !!(mvA && /Kick|Heel|Stomp|Knee|Wheel|Tackle|Slide|Sweep|蹴/.test(mvA.label || h.label || ''));
  const low = typeof heightClass === 'function' && heightClass(h, hb) === 'low';
  let kind = null;
  if (res === 'block') { if (st === 'blockstun' || st === 'guard') kind = (h.dmg || 0) >= 40 || h.heavy || h.str >= 2 ? 'blockH' : 'blockL'; }
  else if (res === 'hit') {
    if (st === 'knock') kind = h.bounce || d.bounceOnLand ? 'bounce' : h.launch || h.relaunch ? 'launch' : h.kd ? (low ? 'sweep' : 'blow') : d.ko ? 'blow' : 'juggle';
    else if (st === 'hitstun') kind = rel < 0.3 ? 'leg' : kick ? 'twist' : (h.dmg || 0) <= 24 ? 'flinch' : rel > 0.68 ? 'head' : 'gut';
    else if (st === 'slashed') kind = 'flinch';
  }
  if (!kind) return;
  const sgn = HR.move ? hrSign(a, h, mvA) : { key: '', sg: 0 };
  d.hr = { kind, t0: game.frame, from: side === d.facing ? -1 : 1, sg: sgn.sg, key: sgn.key, pow: HR.move ? 0.85 + Math.min(0.5, (h.dmg || 0) / 120) : 1 };
  hrFx(d, kind, side, hb, hu);
}
{ const base = applyHit; applyHit = function (a, d, h, side, hb, hu) { const res = base.apply(this, arguments); try { hrClassify(a, d, h, side, hb, hu, res); } catch (e) { /* (the effects are never worth a crash) */ } return res; }; }

// ---- effects of each kind (on top of the sparks the game already makes)
// (owner: 'why is there a light' on the face: a guard flash sits where the blow lands, often on the head. A guarded blow flashes on the guard arms, below the chin.)
let HR_GUARD_LOW = true;
function hrGuardY(d, kind, y) { try { if (!HR_GUARD_LOW || !/^block/.test(kind)) return y; const z = hfZones(d); if (!z) return y; const crouch = d.cguard || d.state === 'crouch' || d.crouchHeld; const shy = (z.sh * (crouch ? 0.62 : 1)) - 6; return Math.max(y, GROUND - (d.y || 0) - shy); } catch (e) { return y; } }
function hrFx(d, kind, side, hb, hu) {
  const cx = (Math.max(hb.x0, hu.x0) + Math.min(hb.x1, hu.x1)) / 2, cy = hrGuardY(d, kind, GROUND - (Math.max(hb.y0, hu.y0) + Math.min(hb.y1, hu.y1)) / 2), fy = GROUND - (d.y || 0), P = o => parts.push(o);
  const v = HR.move && d.hr && d.hr.sg ? hrVar(kind, d.hr.sg) : null, C = c => v ? hrMix(c, hrHue(v.hue, 0.9, 0.62)) : c, N = n => n + (v ? v.n : 0), Z = v ? v.sz : 1;
  const lines = (n, x, y, dx, dy, add, col) => { for (let i = 0; i < n; i++) { const an = Math.atan2(dy, dx) + (v ? v.ang : 0) + (Math.random() - 0.5) * 1.1, s = vrnd(5, 10) + add; P({ type: 'speed', x, y, vx: Math.cos(an) * s, vy: Math.sin(an) * s, life: vrnd(7, 12), max: 12, col }); } };
  const shake = n => { game.shake = Math.max(game.shake || 0, n); };
  if (kind === 'flinch') { for (let i = 0; i < N(3); i++) P({ type: 'spark', x: cx, y: cy, vx: side * vrnd(2, 5), vy: vrnd(-3, 1), life: 8, max: 10, col: C('255,240,200') }); }
  else if (kind === 'head') { P({ type: 'star', x: cx, y: cy, r: 22 * Z, vr: 1.2 * Z, life: 8, max: 8, col: C('255,255,255'), rot: 0.4 }); lines(N(9), cx, cy, side, -0.5, 2, '255,250,225'); P({ type: 'ring', x: cx, y: cy, r: 6 * Z, vr: 6 * Z, life: 10, max: 10, col: C('255,255,255') }); shake(4); }
  else if (kind === 'gut') { P({ type: 'ring', x: cx, y: cy, r: 8 * Z, vr: 4.5 * Z, life: 14, max: 14, col: C('255,190,120') }); P({ type: 'ring', x: cx, y: cy, r: 3 * Z, vr: 8 * Z, life: 9, max: 9, col: C('255,235,200') }); shake(3); }
  else if (kind === 'leg') { dustAt(d.x, false); P({ type: 'ering', x: d.x, y: fy - 2, r: 5 * Z, vr: 6 * Z, life: 12, max: 12, col: C('255,215,150') }); for (let i = 0; i < N(5); i++) P({ type: 'spark', x: cx, y: cy, vx: side * vrnd(1, 5), vy: -vrnd(1, 5), life: 9, max: 12, col: C('255,225,150') }); }
  else if (kind === 'twist') { lines(N(7), cx, cy, side, -0.6, 3, '255,215,140'); P({ type: 'ring', x: cx, y: cy, r: 5 * Z, vr: 7 * Z, life: 10, max: 10, col: C('255,215,140') }); }
  else if (kind === 'launch') { for (let i = 0; i < N(9); i++) P({ type: 'speed', x: d.x + vrnd(-24, 24), y: fy - vrnd(0, 40), vx: 0, vy: -vrnd(8, 14), life: vrnd(9, 14), max: 14, col: C('210,235,255') }); P({ type: 'ering', x: d.x, y: GROUND - 2, r: 6 * Z, vr: 9 * Z, life: 16, max: 16, col: C('210,235,255') }); shake(5); }
  else if (kind === 'juggle') { for (let i = 0; i < N(4); i++) P({ type: 'speed', x: d.x + vrnd(-18, 18), y: fy - vrnd(0, 30), vx: 0, vy: -vrnd(5, 9), life: vrnd(7, 10), max: 10, col: C('210,235,255') }); }
  else if (kind === 'sweep') { for (let i = 0; i < N(12); i++) P({ type: 'smoke', x: d.x - side * vrnd(-10, 40), y: GROUND - vrnd(0, 6), vx: side * vrnd(1, 4), vy: -vrnd(0.2, 0.9), r: vrnd(5, 9), vr: 0.4, life: vrnd(14, 24), max: 24, col: C('190,160,150') }); lines(N(5), d.x, GROUND - 14, side, 0, 2, '255,235,200'); }
  else if (kind === 'blow') { lines(N(12), cx, cy, side, 0, 4, '255,255,255'); P({ type: 'ring', x: cx, y: cy, r: 8 * Z, vr: 9 * Z, life: 11, max: 11, col: C('255,240,200') }); P({ type: 'ring', x: cx, y: cy, r: 3 * Z, vr: 5 * Z, life: 14, max: 14, col: C('255,200,120') }); shake(7); }
  else if (kind === 'blockH') { P({ type: 'ring', x: cx, y: cy, r: 12 * Z, vr: 5 * Z, life: 13, max: 13, col: C('150,225,255') }); dustAt(d.x - side * 6, true); for (let i = 0; i < N(6); i++) P({ type: 'smoke', x: d.x + vrnd(-10, 10), y: GROUND - vrnd(0, 6), vx: side * vrnd(1.5, 3.5), vy: -vrnd(0.1, 0.6), r: vrnd(4, 8), vr: 0.35, life: vrnd(12, 20), max: 20, col: C('190,200,215') }); shake(3); }
  else if (kind === 'blockL') { P({ type: 'ring', x: cx, y: cy, r: 7 * Z, vr: 4 * Z, life: 9, max: 9, col: C('170,225,255') }); for (let i = 0; i < N(2); i++) P({ type: 'spark', x: cx, y: cy, vx: -side * vrnd(1, 4), vy: vrnd(-3, 1), life: 8, max: 10, col: C('200,235,255') }); }
  if (v) for (const ac of [v.acc, v.acc2 === v.acc ? -1 : v.acc2]) {   // (and one or two marks that only this move leaves)
    const gd = /^block/.test(kind), col = C(gd ? '170,225,255' : '255,235,200');
    if (ac === 0) { if (!gd) P({ type: 'star', x: cx, y: cy, r: 14 * Z, vr: 1, life: 7, max: 7, col, rot: v.ph }); }
    else if (ac === 1) lines(4, cx, cy, side, -0.7 * v.ang, 1, col);
    else if (ac === 2) P({ type: 'ring', x: cx + side * 8, y: cy - 4, r: 3 * Z, vr: 6 * Z, life: 8, max: 8, col });
    else if (ac === 3) for (let i = 0; i < 3; i++) P({ type: 'spark', x: cx, y: cy, vx: side * vrnd(0, 3) * (i - 1), vy: -vrnd(2, 6), life: 9, max: 11, col });
    else if (ac === 4) for (let i = 0; i < 3; i++) P({ type: 'smoke', x: cx, y: cy, vx: vrnd(-1, 1), vy: -vrnd(0.2, 0.8), r: vrnd(3, 6), vr: 0.3, life: vrnd(10, 16), max: 16, col });
    else if (ac === 5) { lines(3, cx, cy, side, 0.9, 0, col); lines(3, cx, cy, side, -0.9, 0, col); } }
  // (a bounce's crater, a launch's text and a guard break already have their own effects in the game)
}

// ---- the poses
const hrEase = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2;
function hrOff(p, off, e, from) { const q = { ...p }; for (const k in off) { let v = off[k] * e; if (from < 0 && HR_FLIP[k]) v = -v; q[k] = (q[k] || 0) + v; } return q; }
function hrAbs(p, tgt, w) { const q = { ...p }; for (const k in tgt) q[k] = (q[k] || 0) + (tgt[k] - (q[k] || 0)) * w; return q; }
function hrPose(f, r) {
  const hr = f.hr, st = f.state, age = f.st || 0, k = hr.kind, v = HR.move && hr.sg ? hrVar(k, hr.sg) : null, pw = v ? hr.pow : 1;
  const vo = (q, w) => { if (!v) return q; for (const c in v.off) { let x = v.off[c] * w; if (hr.from < 0 && HR_FLIP[c]) x = -x; q[c] = (q[c] || 0) + x; } return q; };   // (the move's own mark on the pose)
  if (st === 'hitstun' && HR_OFF[k] && k !== 'blockL' && k !== 'blockH') { // a quick snap, held, then easing out over the stun
    const sn = v ? v.snap : 3, dur = Math.max(10, f.stun || 16) * (v ? v.hold : 1), e = (age < sn ? hrEase(age / sn) * 1.1 : Math.max(0, 1.1 - (age - sn) / (dur * 0.85))) * 1.5 * pw, wob = Math.sin(age * (v ? 0.6 + v.freq : 0.9)) * (v ? v.wob : 0.08) * (1 - Math.min(1, age / dur));
    return vo(hrOff(r, HR_OFF[k], e + wob, hr.from), e * 0.9); }
  if (st === 'knock' && (HR_POSE[k] || k === 'juggle')) {
    const w = hrEase(age / (v ? v.snap + 2 : 5)), fl = Math.sin(age * (v ? v.freq + 0.2 : 0.5) + (v ? v.ph : 0)) * (v ? v.amp : 1), air = (f.y || 0) > 6;
    let q = hrAbs(r, HR_POSE[k === 'juggle' ? 'launch' : k], w * (k === 'juggle' ? 0.55 : k === 'launch' && (f.vy || 0) < -1 ? 0.6 : 1));
    if (k === 'launch' || k === 'juggle') { q.a1u += fl * 34; q.a2u -= fl * 34; q.l1u += fl * 26; q.l2u -= fl * 26; q.t += fl * 8; }
    else if (k === 'bounce' && air && (f.vy || 0) > 0) { q.t += 30; q.l1u -= 40; q.l2u -= 40; q.a1u += 60; q.a2u += 60; } // (thrown back up off the floor)
    else if (k === 'sweep') { q.l1u += fl * 8; q.l2u -= fl * 8; }
    else if (k === 'blow') { q.a1u += fl * 12; q.a2u -= fl * 12; }
    return vo(q, w * 0.8); }
  if ((st === 'blockstun' || st === 'guard') && (k === 'blockL' || k === 'blockH')) { // the give of a guard, easing back over the block stun
    const sn = v ? v.snap * 0.6 : 2, dur = Math.max(8, f.stun || 14) * (v ? v.hold : 1), e = (age < sn ? age / sn : Math.max(0, 1 - (age - sn) / dur)) * pw; return vo(hrOff(r, HR_OFF[k], e, 1), e * 1.2); }
  if (st === 'stunned' && f.stunKind === 'shock') return hrOff(r, HR_OFF.shock, Math.min(1, age / 5), 1);
  return r;
}
{ const base = targetPose; targetPose = function (f) {
    const r = base.apply(this, arguments);
    if (!HR.on || !f || !f.hr || f.state === 'attack' || f.grabLock > 0) { if (f) f.hrBase = null; return r; }
    const q = hrPose(f, r);
    f.hrBase = q !== r ? r : null; // (the pose without the reaction: the hurt and collision boxes use it, so a reaction never moves where the body can be hit)
    return q !== r && typeof poseFix === 'function' ? poseFix(f, q) : q; }; }
if (typeof lbWorld === 'function') { const base = lbWorld; lbWorld = function (f) { // (limb-boxes.js: the body boxes follow the pose the game would have shown, not the reaction on top of it)
    if (f && f.hrBase && f.hr) { const p = f.pose; f.pose = f.hrBase; try { return base.apply(this, arguments); } finally { f.pose = p; } }
    return base.apply(this, arguments); }; }

// (the plain guard sparks / ring too: flash on the guard arms, not on the face)
{ const base = sparks; sparks = function (x, y, kind) { if (kind === 'block' && HR_GUARD_LOW) { try { let best = null, bd = 1e9; for (const q of fighters) { if (q && (q.state === 'guard' || q.state === 'blockstun' || q.guardHit) && Math.abs(q.x - x) < bd) { bd = Math.abs(q.x - x); best = q; } } if (best && bd < 120) y = hrGuardY(best, 'block', y); } catch (e) {} } return base.call(this, x, y, kind); }; }
