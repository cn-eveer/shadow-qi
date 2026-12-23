'use strict';
/* ================= Hohen: stone armour and the golem guard (1.7.23, owner: "the doctor gets enhanced armour every time and not manipulate; the golem also acts as a shield and sometimes attacks") =================
   - His ordinary buttons no longer send stones out: the circling stones lock onto HIM and he hits with a stone gauntlet or boot.
     Same frames and hit logic as before (the Orrery blows), but measured from his own body with a much shorter reach.
   - While he attacks with a head / body blow he has armour (one hit, guard cost; none on his lows and his overhead).
   - → → + U: the golem stands in front of him for 3 s and stops blows and shots until it has taken 120 (lows, throws and supers pass).
   - → → + I / ← ← + U: the golem's own attacks, no cooldown (owner). While it stands as a guard it cannot attack.
   Loaded after hohen-mortar.js. HA_ON = false: the thrown-stone Hohen. */
let HA_ON = true;
const HA_MELEE = new Set(['lp', 'lp2', 'lowp', 'lowj', 'sky', 'skim', 'skimS', 'lowk', 'ring', 'ringS', 'ham', 'upper', 'upperS', 'rise', 'hp', 'heave']);
const HA_KICK = new Set(['lowj', 'skim', 'skimS', 'lowk', 'ring', 'ringS']);
const HA_NOARM = new Set(['skim', 'skimS', 'lowk', 'ham', 'hp', 'heave']); // (no armour on his lows, his overhead or the grab)
const HG_T = 180, HG_HP = 120, HG_CD = 0, /* (owner: no cooldown) */ HG_AHEAD = 76;
const haOwn = f => HA_ON && OR_ON && f && f.key === 'alchemist' && !!f.ch && !f.ch.fused && !!f.golem;
const haAct = f => { const g = f.golem, a = g && g.act; return haOwn(f) && a && HA_MELEE.has(a.kind) && !g.broken && !g.hidden ? a : null; };
if (HA_ON) Object.assign(OR_SHAPE, { // from / to = [forward of HOHEN, height]
  lp: { from: [15, 88], to: [92, 88], r: 18 }, lp2: { from: [15, 112], to: [104, 112], r: 18 }, lowj: { from: [15, 82], to: [94, 82], r: 18 },
  sky: { from: [10, 100], to: [88, 215], r: 24 }, skim: { from: [15, 16], to: [112, 16], r: 16 }, lowk: { from: [15, 24], to: [100, 24], r: 24 },
  ring: { from: [-75, 90], to: [96, 90], r: 28, whole: true }, ham: { from: [15, 185], to: [88, 60], r: 28, arc: 45 },
  upper: { from: [12, 20], to: [90, 185], r: 28 }, rise: { from: [8, 40], to: [55, 270], r: 34 }, hp: { from: [10, 85], to: [60, 85], r: 24 } });
if (HA_ON) Object.assign(OR_SHAPE, { ringS: OR_SHAPE.ring, upperS: OR_SHAPE.upper, skimS: OR_SHAPE.skim });

/* ---- the blows come from his own body ---- */
{ const base = golemStart; golemStart = function (f, kind) { const r = base.apply(this, arguments), g = f.golem;
  if (haOwn(f) && g.act && HA_MELEE.has(g.act.kind) && !g.hold) { g.facing = Math.sign(other(f).x - f.x) || f.facing; g.x = f.x; g.y = f.y || 0; }
  return r; }; }
{ const base = golemUpdate; golemUpdate = function (f, o) {
  const a = haAct(f);
  if (a && !f.golem.hold) { const A = GOLEM_ACT[a.kind]; if (a.t <= A.su + A.ac && f.state !== 'attack') f.golem.act = null; else { f.golem.x = f.x; f.golem.y = f.y || 0; } } // (hit out of it: the blow is his, so it stops)
  const r = base.apply(this, arguments), b = haAct(f);
  if (b && !f.golem.hold) { f.golem.x = f.x; f.golem.y = f.y || 0; }
  return r; }; }

/* ---- his own punches and kicks (the pose also moves the hurt box) ---- */
const HA_LEGS = { stand: [18, 2, -20, -26], lunge: [42, 2, -34, -40], low: [68, -8, 6, -92], kickMid: [88, 80, -8, -14], kickHigh: [112, 100, -10, -14], kickLow: [72, 60, -30, -70], sweep: [96, 88, 20, -90], knee: [95, -20, -10, -16] };
const HA_POSE = { // kind: [wind, strike], each [front arm u, l, back arm u, l, legs, torso]
  lp: [[-30, 115, 40, 135, 'stand', 0], [92, 92, 20, 130, 'lunge', 5]],
  lp2: [[30, 130, -50, 110, 'stand', -3], [22, 125, 98, 98, 'lunge', 5]],
  lowp: [[-20, 100, 40, 130, 'low', 5], [70, 90, 20, 120, 'low', 5]],
  lowj: [[40, 140, 20, 125, 'knee', -3], [30, 120, -40, 40, 'kickMid', -5]],
  sky: [[-30, 80, 30, 120, 'low', 5], [150, 172, 20, 110, 'stand', -5]],
  skim: [[40, 130, 20, 120, 'low', 5], [30, 110, -40, 40, 'sweep', -5]],
  lowk: [[40, 135, 20, 125, 'low', 5], [20, 100, -60, 0, 'sweep', -5]],
  ring: [[60, 130, -40, 100, 'knee', 0], [80, 130, -70, -40, 'kickHigh', -5]],
  ham: [[175, 195, 160, 185, 'stand', -5], [70, 60, 60, 55, 'lunge', 5]],
  upper: [[-30, 70, 30, 120, 'low', 5], [155, 176, -20, 40, 'stand', -5]],
  rise: [[0, 90, 30, 120, 'low', 3], [165, 180, -10, 60, 'stand', -5]],
  hp: [[-30, 60, -10, 70, 'stand', 0], [88, 96, 70, 100, 'lunge', 5]],
  heave: [[88, 96, 70, 100, 'low', 5], [170, 190, 160, 185, 'stand', -5]],
};
{ const base = orGesture; orGesture = function (f) {
  const a = haAct(f), m = f.state === 'attack' && f.move;
  if (!a || !m || m.super) return base.apply(this, arguments);
  const S = HA_POSE[a.kind.replace(/S$/, '')] || HA_POSE.lp, A = GOLEM_ACT[a.kind], su = Math.max(2, A.su), end = A.su + A.ac, t = a.t, ease = k => k * k * (3 - 2 * k);
  const rest = [45, 110, 25, 120, 'stand', 0];
  let P0 = rest, P1 = S[0], k;
  if (t <= su * 0.65) k = ease(clamp(t / (su * 0.65), 0, 1));
  else if (t <= end) { P0 = S[0]; P1 = S[1]; k = ease(clamp((t - su * 0.65) / (su * 0.35), 0, 1)); }
  else { P0 = S[1]; P1 = rest; k = ease(clamp((t - end) / Math.max(6, A.rec), 0, 1)); }
  const j = i => lerp(P0[i], P1[i], k), L0 = HA_LEGS[P0[4]], L1 = HA_LEGS[P1[4]], l = i => lerp(L0[i], L1[i], k);
  return { t: j(5), c: 0, hd: 0, tw: -4, pt: 0, a1u: j(0), a1l: j(1), a2u: j(2), a2l: j(3), l1u: l(0), l1l: l(1), l2u: l(2), l2l: l(3) }; }; }

/* ---- armour ---- */
{ const base = hasArmor; hasArmor = function (f) {
  const a = haAct(f), m = f && f.state === 'attack' && f.move;
  if (a && m && !m.super && !HA_NOARM.has(a.kind)) { const A = GOLEM_ACT[a.kind]; return f.mf >= 4 && a.t <= A.su + A.ac + 8 && (f.armorHits || 0) < 1 && !(f.guardOutT > 0) && f.guard > 0; }
  return base.apply(this, arguments); }; }
{ const base = startMove; startMove = function (f, mv) { if (HA_ON && f && f.key === 'alchemist' && mv && mv.gKind && HA_MELEE.has(mv.gKind)) mv.armorPaid = true; return base.apply(this, arguments); }; } // (no price for starting a punch: only an absorbed hit costs guard)

/* ---- the golem: guard and attacks ---- */
if (HA_ON) { const smb = specialMoveBase; specialMoveBase = function (id) {
  if (OR_ON && id === 'alShield') return { id, label: 'Order: Stone Ward', startup: 12, active: 15, recovery: 16, wind: 'gTwin', pose: 'gTwin', noSmear: true, hitbox: null, antiDone: true, selfMove: true,
    onFrame: (f, o, mf) => { if (mf === 12 && f.golem && !f.golem.broken && !f.hgW) f.hgW = { t: HG_T, hp: HG_HP, age: 0, d: Math.sign(o.x - f.x) || f.facing }; } };
  return smb.apply(this, arguments); }; }
{ const base = resolveSpecial; resolveSpecial = function (f, o, inp) {
  const id = base.apply(this, arguments);
  if (haOwn(f) && (id === 'alShield' || id === 'alFan' || id === 'alGolemTackle')) {
    if (f.hgW || f.golem.broken || (id === 'alShield' ? f.hgSCd > 0 : f.hgCd > 0)) return null; }
  return id; }; }
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments), m = f && f.move;
  if (haOwn(f) && m && (m.id === 'alFan' || m.id === 'alGolemTackle')) f.hgCd = HG_CD;
  return r; }; }
const hgDrop = f => { f.hgW = null; f.hgSCd = HG_CD; };
{ const base = update; update = function (f, o, inp) {
  if (f && f.key === 'alchemist') { if (f.hgCd > 0) f.hgCd--; if (f.hgSCd > 0) f.hgSCd--;
    const w = f.hgW; if (w) { w.age++; w.d = Math.sign(o.x - f.x) || w.d; if (--w.t <= 0 || f.ko || f.ch.fused || !f.golem || f.golem.broken) hgDrop(f); } }
  return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h, side, hb) {
  const w = HA_ON && d && d.key === 'alchemist' && d.hgW;
  if (w && h && a && !h.grab && !(a.move && (a.move.kGrab || a.move.super)) && !h.superHit && !h.low && heightClass(h, hb || { y0: 80, y1: 100 }) !== 'low') {
    const hx = hb ? (hb.x0 + hb.x1) / 2 : a.x;
    if (Math.sign((h.proj ? hx : a.x) - d.x) === w.d) { // (from the side the golem stands on)
      w.hp -= h.dmg || 0; const x = d.x + w.d * (HG_AHEAD + 30), y = GROUND - (hb ? (hb.y0 + hb.y1) / 2 : 90);
      sparks(x, y, 'block'); sfx('block'); game.freeze = Math.max(game.freeze, 3); a.lastResult = 'block'; a.hitConnected = true;
      if (w.hp <= 0) { hgDrop(d); game.shake = Math.max(game.shake, 6); sfx('break'); }
      return 'block'; } }
  return base.apply(this, arguments); }; }

/* ---- the golem is a wall: nobody walks or dashes through it (owner: "the attack can be an attack and the barrier wall") ----
   The guard golem (→ → + U) and the attacking golem (Comet Lance, Collapse) block the ground while they stand. A jump goes over it;
   a knocked-down or launched body is left alone; a throw reaches through (the guard never stops throws). */
const HG_HALF = 34, HG_EASE = 8;
const hgMin = (f, o) => HG_HALF + pushMin(f, o) / 2;
function hgSolid(f) { // where a golem stands solid right now, or null. blow: its own blow is still to come (nobody is shoved out of it)
  if (!haOwn(f) || f.golem.broken || f.golem.hidden) return null;
  if (f.hgW) return f.hgW.age >= 8 ? { x: f.x + f.hgW.d * HG_AHEAD, d: f.hgW.d, blow: false } : null;
  const a = f.golem.act; if (!a || (a.kind !== 'tackle' && a.kind !== 'collapse')) return null;
  const S = mtState(f, f.golem), A = GOLEM_ACT[a.kind]; return S && S.m > 0.7 ? { x: S.x, d: f.golem.facing, blow: a.t <= A.su + A.ac } : null; }
function hgBlock(f, o) {
  const w = hgSolid(f); if (!w) { f.hgSide = 0; return; }
  if (o.hidden || (o.state === 'attack' && o.move && o.move.noPush) || ['knock', 'down', 'roll', 'broll', 'getup', 'ko', 'caught'].includes(o.state) || o.grabLock > 0) return;
  const min = hgMin(f, o), dx = o.x - w.x;
  if (o.y > 30) { f.hgSide = Math.sign(dx) || f.hgSide; return; } // (over the top: they come down on whichever side they reach)
  if (!f.hgSide) { if (Math.abs(dx) >= min) f.hgSide = Math.sign(dx); else if (!w.blow) f.hgSide = w.d; else return; } // (standing where it rises: eased out in front, once its blow is over)
  const need = w.x + f.hgSide * min;
  if ((o.x - need) * f.hgSide >= 0) return;
  const gap = Math.abs(need - o.x); o.x = clamp(gap > 24 ? o.x + Math.sign(need - o.x) * HG_EASE : need, WALL_L, WALL_R); }
{ const base = bodyKeep; bodyKeep = function (a, b) { const r = base.apply(this, arguments); if (HA_ON) { hgBlock(a, b); hgBlock(b, a); } return r; }; }
{ const base = checkHits; checkHits = function (a, d) {
  const w = HA_ON && d && d.hgW, m = a && a.move;
  if (!w || a.state !== 'attack' || !m || !(m.grab || m.kGrab) || (a.x - d.x) * w.d < HG_AHEAD + 20 || (a.x - d.x) * w.d > HG_AHEAD + hgMin(d, a) + 10) return base.apply(this, arguments); // (only while the golem is between them)
  const x = d.x, near = x + w.d * HG_AHEAD; d.x = near; // (pressed against the golem, a throw reaches round it)
  try { return base.apply(this, arguments); } finally { if (d.x === near) d.x = x; } }; }

/* ---- the CPU fights up close ---- */
{ const base = hohenPlan; hohenPlan = function (f, o, dist, r) {
  if (!haOwn(f)) return base.apply(this, arguments);
  const reel = o.state === 'stunned' || o.state === 'hitstun';
  if (f.meter >= 300 && (reel || (dist < 320 && r < 0.3))) return { btn: 'hp', sup: true, ff: true };
  if (f.meter >= 200 && reel && r < 0.5) return { btn: 'hp', sup: true, bb: true };
  if (f.meter >= 100 && !f.fuse && dist > 260 && r < 0.2) return { btn: 'hp', sup: true };
  if (o.state === 'jump' && o.y > 60 && dist < 150) return { btn: 'lp', down: true };
  if (dist > 260 && !f.hgW && !(f.hgSCd > 0) && r < 0.2) return { btn: 'lp', ff: true };
  if (dist > 260 && !f.hgW && !(f.hgCd > 0) && r < 0.45) return { btn: 'hp', ff: true };
  if (dist > 170) return null; // (walk in)
  return r < 0.25 ? { btn: 'lp' } : r < 0.45 ? { btn: 'lk' } : r < 0.55 ? { btn: 'hk' } : r < 0.67 ? { btn: 'lk', down: true } : r < 0.77 ? { btn: 'hp' } : r < 0.87 ? { btn: 'hp', down: true } : null; }; }

/* ---- drawing: armour on his body (all but the helmet: a face is never covered), a stone gauntlet / boot along the hit boxes, the golem as a guard ---- */
let haNow = 0, haCam = null, haJoints = null;
const haRamp = f => { if (typeof hwArmed === 'function' && hwArmed(f)) return 1; const a = haAct(f); if (!a || f.state !== 'attack') return 0; const A = GOLEM_ACT[a.kind]; return clamp(a.t / Math.max(2, A.su * 0.7), 0, 1) * clamp(1 - (a.t - A.su - A.ac - 2) / Math.max(6, A.rec), 0, 1); };
{ const base = drawFighter; drawFighter = function (f) {
  const k = haOwn(f) ? haRamp(f) : 0; haNow = k > 0.05 ? Math.min(ARMOR_PARTS.length - 1, Math.ceil(k * ARMOR_PARTS.length)) : 0; haCam = haNow ? ctx.getTransform() : null; haJoints = haNow ? f : null;
  try { return base.apply(this, arguments); } finally { haNow = 0; haCam = null; haJoints = null; } }; }
{ const base = drawAlchemist; drawAlchemist = function (J, C, o) {
  if (haNow && !o.tint) { o = { ...o, armor: haNow };
    if (haCam && haJoints) { const M = haCam.inverse().multiply(ctx.getTransform()), at = p => { const q = M.transformPoint(new DOMPoint(p[0], p[1])); return [q.x, q.y]; };
      haJoints.haJ = { h1: at(J.h1), h2: at(J.h2), f1: at(J.f1), sh: at(J.sh), hip: at(J.hip) }; } }
  return base.call(this, J, C, o); }; }
if (HA_ON && typeof DRAWERS !== 'undefined') DRAWERS.alchemist = drawAlchemist; // (the drawer table holds its own reference: hand it the wrapped one)
function haLimb(f, g, a) { // the stone arm / leg: from his own hand or foot out to the tip of this blow's boxes
  const A = GOLEM_ACT[a.kind], pal = golemPal(f), k = haRamp(f), J = f.haJ, kick = HA_KICK.has(a.kind); if (!J || k <= 0.05) return;
  const [jx, jy] = kick ? J.f1 : J.h1, live = a.t > A.su && a.t <= A.su + A.ac;
  if (!live) { const s = 9 + 9 * k; orStone(jx, jy, s, a.t * 0.2, pal, a.t <= A.su); // gathering on the fist / boot (or coming off it)
    if (a.t <= A.su) for (let i = 0; i < 5; i++) { const [sx, sy] = orSlot(g, i * 2, 0), e = clamp(a.t / A.su, 0, 1) ** 2; orStone(lerp(sx, jx, e), lerp(sy, jy, e), lerp(9, 7, e), i + a.t * 0.1, pal, false); }
    return; }
  const B = g.orbB && g.orbAct === a.id ? g.orbB : null; if (!B) return;
  const tip = B[B.length - 1], tx = tip.cx, ty = GROUND - tip.cy, r = (tip.x1 - tip.x0) / 2;
  const from = [jx, jy], n = Math.max(2, Math.ceil(Math.hypot(tx - jx, ty - jy) / (r * 0.8)));
  for (let i = 0; i < n; i++) { const u = i / n; orStone(lerp(from[0], tx, u), lerp(from[1], ty, u), lerp(10, r * 0.75, u), i * 1.3, pal, false); }
  B.forEach((b, i) => { if (i < B.length - 1) orStone(b.cx, GROUND - b.cy, (b.x1 - b.x0) / 2 * 0.72, i * 1.3, pal, false); }); // (every box holds a stone: what you see is what hits)
  ctx.save(); ctx.translate(tx, ty); ctx.scale(g.facing, 1); ctx.lineJoin = 'round'; ctx.fillStyle = pal.body; ctx.strokeStyle = `rgba(${pal.hot},1)`; ctx.lineWidth = 3; ctx.beginPath();
  if (kick) { ctx.moveTo(-r * 0.8, -r); ctx.lineTo(r * 0.15, -r); ctx.lineTo(r * 0.25, 0); ctx.lineTo(r, r * 0.15); ctx.lineTo(r, r * 0.85); ctx.lineTo(-r * 0.8, r * 0.85); } // a stone boot
  else { ctx.moveTo(-r * 0.9, -r * 0.7); ctx.lineTo(r * 0.5, -r); ctx.lineTo(r, -r * 0.4); ctx.lineTo(r, r * 0.55); ctx.lineTo(r * 0.4, r); ctx.lineTo(-r * 0.9, r * 0.7); } // a stone fist
  ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.strokeStyle = pal.line; ctx.lineWidth = 2; ctx.beginPath(); if (!kick) for (const y of [-0.3, 0.15, 0.55]) { ctx.moveTo(r * 0.35, r * y); ctx.lineTo(r, r * y); } else { ctx.moveTo(-r * 0.8, r * 0.5); ctx.lineTo(r, r * 0.5); } ctx.stroke(); ctx.restore();
}
{ const base = orDrawRing; orDrawRing = function (f, g, front) { if (haOwn(f) && (haAct(f) && f.state === 'attack' || f.hgW)) return; return base.apply(this, arguments); }; }
{ const base = orDrawBlow; orDrawBlow = function (f, g, back) { if (haAct(f)) return; return base.apply(this, arguments); }; }
function hgDraw(f) { // the golem standing in front of him: the circling stones turn into it
  const w = f.hgW, g = f.golem, made = clamp(w.age / 10, 0, 1) * clamp(w.t / 8, 0, 1), solid = clamp((made - 0.55) / 0.45, 0, 1), x = f.x + w.d * HG_AHEAD, pal = golemPal(f);
  if (solid > 0) mtBody(f, { facing: w.d, vy: 0 }, 'shield', 20, x, 0, MT_S, solid, 0);
  if (solid < 1) { const e = made * made * (3 - 2 * made); ctx.save(); ctx.globalAlpha *= 1 - solid;
    for (let i = 0; i < OR_N; i++) { const [rx, ry, rs, rot] = orSlot(g, i, 0), [px, py] = MT_PTS[i]; orStone(lerp(rx, x + w.d * px * MT_S, e), lerp(ry, GROUND - py * MT_S, e), lerp(rs, 19 * MT_S, e), lerp(rot, i * 0.4, e), pal, true); }
    ctx.restore(); }
  if (solid >= 1) { const y = GROUND - 176, bw = 54; ctx.fillStyle = 'rgba(8,8,20,.7)'; ctx.fillRect(x - bw / 2 - 2, y - 2, bw + 4, 10); ctx.fillStyle = '#d9a65a'; ctx.fillRect(x - bw / 2, y, bw * clamp(w.hp / HG_HP, 0, 1), 4); ctx.fillStyle = `rgba(${pal.glow},.85)`; ctx.fillRect(x - bw / 2, y + 5, bw * w.t / HG_T, 2); }
}
{ const base = drawGolemFront; drawGolemFront = function (f) {
  if (!haOwn(f)) return base.apply(this, arguments);
  const a = haAct(f), st = OR_STYLE; let r;
  if (a) { OR_STYLE = ''; try { r = base.apply(this, arguments); } finally { OR_STYLE = st; } } else r = base.apply(this, arguments);
  if (f.hgW && !orKod(f)) hgDraw(f);
  if (a) haLimb(f, f.golem, a);
  if ((f.hgCd > 0 || f.hgSCd > 0) && !f.hgW) { const x = f.x - 25, y = GROUND - f.y - 204, v = 1 - Math.max(f.hgCd || 0, f.hgSCd || 0) / HG_CD; ctx.fillStyle = 'rgba(8,8,20,.6)'; ctx.fillRect(x - 1, y - 1, 52, 4); ctx.fillStyle = '#b89470'; ctx.fillRect(x, y, 50 * v, 2); } // (the golem is resting)
  return r; }; }
