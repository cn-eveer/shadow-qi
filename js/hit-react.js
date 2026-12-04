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
const HR_FLIP = { t: 1, hd: 1, c: 1 };
const HR = { on: true };   // (switched off only by the Move Lab, to compare with the old look)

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
  d.hr = { kind, t0: game.frame, from: side === d.facing ? -1 : 1 };
  hrFx(d, kind, side, hb, hu);
}
{ const base = applyHit; applyHit = function (a, d, h, side, hb, hu) { const res = base.apply(this, arguments); try { hrClassify(a, d, h, side, hb, hu, res); } catch (e) { /* (the effects are never worth a crash) */ } return res; }; }

// ---- effects of each kind (on top of the sparks the game already makes)
function hrFx(d, kind, side, hb, hu) {
  const cx = (Math.max(hb.x0, hu.x0) + Math.min(hb.x1, hu.x1)) / 2, cy = GROUND - (Math.max(hb.y0, hu.y0) + Math.min(hb.y1, hu.y1)) / 2, fy = GROUND - (d.y || 0), P = o => parts.push(o);
  const lines = (n, x, y, dx, dy, add, col) => { for (let i = 0; i < n; i++) { const an = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.1, s = vrnd(5, 10) + add; P({ type: 'speed', x, y, vx: Math.cos(an) * s, vy: Math.sin(an) * s, life: vrnd(7, 12), max: 12, col }); } };
  const shake = n => { game.shake = Math.max(game.shake || 0, n); };
  if (kind === 'flinch') { for (let i = 0; i < 3; i++) P({ type: 'spark', x: cx, y: cy, vx: side * vrnd(2, 5), vy: vrnd(-3, 1), life: 8, max: 10, col: '255,240,200' }); }
  else if (kind === 'head') { P({ type: 'star', x: cx, y: cy, r: 22, vr: 1.2, life: 8, max: 8, col: '255,255,255', rot: 0.4 }); lines(9, cx, cy, side, -0.5, 2, '255,250,225'); P({ type: 'ring', x: cx, y: cy, r: 6, vr: 6, life: 10, max: 10, col: '255,255,255' }); shake(4); }
  else if (kind === 'gut') { P({ type: 'ring', x: cx, y: cy, r: 8, vr: 4.5, life: 14, max: 14, col: '255,190,120' }); P({ type: 'ring', x: cx, y: cy, r: 3, vr: 8, life: 9, max: 9, col: '255,235,200' }); shake(3); }
  else if (kind === 'leg') { dustAt(d.x, false); P({ type: 'ering', x: d.x, y: fy - 2, r: 5, vr: 6, life: 12, max: 12, col: '255,215,150' }); for (let i = 0; i < 5; i++) P({ type: 'spark', x: cx, y: cy, vx: side * vrnd(1, 5), vy: -vrnd(1, 5), life: 9, max: 12, col: '255,225,150' }); }
  else if (kind === 'twist') { lines(7, cx, cy, side, -0.6, 3, '255,215,140'); P({ type: 'ring', x: cx, y: cy, r: 5, vr: 7, life: 10, max: 10, col: '255,215,140' }); }
  else if (kind === 'launch') { for (let i = 0; i < 9; i++) P({ type: 'speed', x: d.x + vrnd(-24, 24), y: fy - vrnd(0, 40), vx: 0, vy: -vrnd(8, 14), life: vrnd(9, 14), max: 14, col: '210,235,255' }); P({ type: 'ering', x: d.x, y: GROUND - 2, r: 6, vr: 9, life: 16, max: 16, col: '210,235,255' }); shake(5); }
  else if (kind === 'juggle') { for (let i = 0; i < 4; i++) P({ type: 'speed', x: d.x + vrnd(-18, 18), y: fy - vrnd(0, 30), vx: 0, vy: -vrnd(5, 9), life: vrnd(7, 10), max: 10, col: '210,235,255' }); }
  else if (kind === 'sweep') { for (let i = 0; i < 12; i++) P({ type: 'smoke', x: d.x - side * vrnd(-10, 40), y: GROUND - vrnd(0, 6), vx: side * vrnd(1, 4), vy: -vrnd(0.2, 0.9), r: vrnd(5, 9), vr: 0.4, life: vrnd(14, 24), max: 24, col: '190,160,150' }); lines(5, d.x, GROUND - 14, side, 0, 2, '255,235,200'); }
  else if (kind === 'blow') { lines(12, cx, cy, side, 0, 4, '255,255,255'); P({ type: 'ring', x: cx, y: cy, r: 8, vr: 9, life: 11, max: 11, col: '255,240,200' }); P({ type: 'ring', x: cx, y: cy, r: 3, vr: 5, life: 14, max: 14, col: '255,200,120' }); shake(7); }
  else if (kind === 'blockH') { P({ type: 'ring', x: cx, y: cy, r: 12, vr: 5, life: 13, max: 13, col: '150,225,255' }); dustAt(d.x - side * 6, true); for (let i = 0; i < 6; i++) P({ type: 'smoke', x: d.x + vrnd(-10, 10), y: GROUND - vrnd(0, 6), vx: side * vrnd(1.5, 3.5), vy: -vrnd(0.1, 0.6), r: vrnd(4, 8), vr: 0.35, life: vrnd(12, 20), max: 20, col: '190,200,215' }); shake(3); }
  // (a bounce's crater, a launch's text and a guard break already have their own effects in the game)
}

// ---- the poses
const hrEase = k => 1 - (1 - Math.min(1, Math.max(0, k))) ** 2;
function hrOff(p, off, e, from) { const q = { ...p }; for (const k in off) { let v = off[k] * e; if (from < 0 && HR_FLIP[k]) v = -v; q[k] = (q[k] || 0) + v; } return q; }
function hrAbs(p, tgt, w) { const q = { ...p }; for (const k in tgt) q[k] = (q[k] || 0) + (tgt[k] - (q[k] || 0)) * w; return q; }
function hrPose(f, r) {
  const hr = f.hr, st = f.state, age = f.st || 0, k = hr.kind;
  if (st === 'hitstun' && HR_OFF[k] && k !== 'blockL' && k !== 'blockH') { // a quick snap, held, then easing out over the stun
    const dur = Math.max(10, f.stun || 16), e = (age < 3 ? hrEase(age / 3) * 1.1 : Math.max(0, 1.1 - (age - 3) / (dur * 0.85))) * 1.5, wob = Math.sin(age * 0.9) * 0.08 * (1 - Math.min(1, age / dur));
    return hrOff(r, HR_OFF[k], e + wob, hr.from); }
  if (st === 'knock' && (HR_POSE[k] || k === 'juggle')) {
    const w = hrEase(age / 5), fl = Math.sin(age * 0.5), air = (f.y || 0) > 6;
    let q = hrAbs(r, HR_POSE[k === 'juggle' ? 'launch' : k], w * (k === 'juggle' ? 0.55 : k === 'launch' && (f.vy || 0) < -1 ? 0.6 : 1));
    if (k === 'launch' || k === 'juggle') { q.a1u += fl * 34; q.a2u -= fl * 34; q.l1u += fl * 26; q.l2u -= fl * 26; q.t += fl * 8; }
    else if (k === 'bounce' && air && (f.vy || 0) > 0) { q.t += 30; q.l1u -= 40; q.l2u -= 40; q.a1u += 60; q.a2u += 60; } // (thrown back up off the floor)
    else if (k === 'sweep') { q.l1u += fl * 8; q.l2u -= fl * 8; }
    else if (k === 'blow') { q.a1u += fl * 12; q.a2u -= fl * 12; }
    return q; }
  if ((st === 'blockstun' || st === 'guard') && (k === 'blockL' || k === 'blockH')) { // the give of a guard, easing back over the block stun
    const dur = Math.max(8, f.stun || 14), e = age < 2 ? age / 2 : Math.max(0, 1 - (age - 2) / dur); return hrOff(r, HR_OFF[k], e, 1); }
  if (st === 'stunned' && f.stunKind === 'shock') return hrOff(r, HR_OFF.shock, Math.min(1, age / 5), 1);
  return r;
}
{ const base = targetPose; targetPose = function (f) {
    const r = base.apply(this, arguments);
    if (!HR.on || !f || !f.hr || f.state === 'attack' || f.grabLock > 0) { if (f) f.hrBase = null; return r; }
    const q = hrPose(f, r);
    f.hrBase = q !== r ? r : null; // (the pose without the reaction: the hurt and collision boxes use it, so a reaction never moves where the body can be hit)
    return q !== r && f.key === 'ninja' && typeof kmLimit === 'function' ? kmLimit(q) : q; }; }
if (typeof lbWorld === 'function') { const base = lbWorld; lbWorld = function (f) { // (limb-boxes.js: the body boxes follow the pose the game would have shown, not the reaction on top of it)
    if (f && f.hrBase && f.hr) { const p = f.pose; f.pose = f.hrBase; try { return base.apply(this, arguments); } finally { f.pose = p; } }
    return base.apply(this, arguments); }; }
