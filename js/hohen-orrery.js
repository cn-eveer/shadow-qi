'use strict';
/* ================= Hohen: the Orrery (1.7.23) =================
   Mortar is a glowing core with a ring of separate stones round it, and it is the main attacker. The core floats just in
   front of Hohen and goes where he goes, so every order has the same reach, measured from him. An attack is stones leaving
   the ring: the hit boxes are a chain of squares from the core to the tip, and a stone is drawn in every square, so the picture
   is the hit box. The core does not body-block; it can be hit and broken (the weakness), and it pulls itself together again.
   Loaded after golem-frames.js. OR_ON = false: the old walking golem. */
let OR_ON = true;
const OR_CORE = 58, OR_REBUILD = 180, OR_Y = 92, OR_AIM_X = 120, OR_AIM_Y = 330; // (the farthest the juggle stairs will climb)
// ---- the blows: from / to = [forward of the core, height]; r = half size of a stone's box; n = stones (boxes) along the path
const OR_SHAPE = {
  lp: { from: [-30, 88], to: [87, 88], r: 18 }, lp2: { from: [-30, 112], to: [132, 112], r: 18 }, lowj: { from: [-30, 82], to: [120, 82], r: 18 },
  sky: { from: [-20, 100], to: [85, 225], r: 24 }, skim: { from: [-30, 16], to: [165, 16], r: 16 }, lowk: { from: [-30, 24], to: [115, 24], r: 24 },
  ring: { from: [-110, 90], to: [125, 90], r: 28, whole: true }, ham: { from: [30, 185], to: [115, 60], r: 28, arc: 45 },
  upper: { from: [15, 20], to: [100, 185], r: 28 }, rise: { from: [5, 40], to: [60, 270], r: 34 }, hp: { from: [-30, 85], to: [5, 85], r: 24 },
  shield: { from: [-20, 80], to: [120, 80], r: 34 }, tackle: { from: [-30, 90], to: [300, 90], r: 20 }, collapse: { spot: [190, 70], r: 72 } };
const orShape = k => OR_SHAPE[k] || OR_SHAPE.lp;
function orBoxes(g, a, A) { // the squares of this frame's blow
  let S = orShape(a.kind); const d = g.facing, t = a.kind === 'rise' ? 1 : clamp((a.t - A.su) / 3, 0.34, 1), out = [];
  if (a.kind === 'rise') { const o = fighters.find(q => q.golem !== g); // the stairs climb to where the juggled body really is (capped), so the stones are seen to touch it
    if (!a.aim && o && (o.juggle || o.y > 12)) { const w = wholeBodyBox(o); a.aim = [clamp(d * ((w.x0 + w.x1) / 2 - g.x), 20, OR_AIM_X), clamp((w.y0 + w.y1) / 2 - g.y, 90, OR_AIM_Y)]; }
    if (a.aim) S = { ...S, to: a.aim }; }
  const box = (x, y, r) => out.push({ x0: x - r, x1: x + r, y0: Math.max(0, y - r), y1: y + r, cx: x, cy: y });
  if (S.spot) { const x = g.x + d * S.spot[0]; box(x, S.spot[1], S.r); return out; }
  const [x0, y0] = S.from, x1 = lerp(x0, S.to[0], S.whole ? 1 : t), y1 = lerp(y0, S.to[1], S.whole ? 1 : t), n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (S.r * 1.5)) + 1);
  for (let i = 0; i < n; i++) { const u = i / (n - 1); box(g.x + d * lerp(x0, x1, u), g.y + lerp(y0, y1, u) + (S.arc ? Math.sin(Math.PI * u) * S.arc : 0), S.r); }
  return out;
}
{ const base = golemStrike; golemStrike = function (f, g, a, A, o) {
  if (!OR_ON || A.leap) return base.apply(this, arguments);
  const out = orBoxes(g, a, A); g.orbB = out; g.orbMf = game.frame; g.orbAct = a.id; return out; }; }
// ---- the core's place: beside him, never past the opponent; it never walks on its own and never blocks a body
function orSpot(f) { const o = other(f), gap = Math.abs(o.x - f.x), d = Math.sign(o.x - f.x) || f.facing;
  return { x: clamp(f.x + d * Math.max(16, Math.min(OR_CORE, gap - 40)), WALL_L, WALL_R), d }; }
{ const base = golemStart; golemStart = function (f, kind, by) { const g = f.golem; if (OR_ON && g && !g.broken && !g.hidden && !g.hold) { const s = orSpot(f); g.x = s.x; g.facing = s.d; g.oSide = s.d; }
  const r = base.apply(this, arguments); if (OR_ON && g && g.act) { g.facing = Math.sign(other(f).x - g.x) || g.facing; g.orbB = null; } return r; }; }
{ const base = golemUpdate; golemUpdate = function (f, o) {
  const g = f.golem; if (!OR_ON || !g) return base.apply(this, arguments);
  const x0 = g.x, moving = !!(g.act && GOLEM_ACT[g.act.kind].leap);
  g.life = 1e9; // (it must always exist: it no longer wears out, only breaks)
  const r = base.apply(this, arguments);
  if (!g.broken && !g.hidden && !g.hold && !moving && !(g.act && GOLEM_ACT[g.act.kind].leap)) {
    const s = orSpot(f); g.x = g.act ? x0 : x0 + clamp(s.x - x0, -16, 16); if (!g.act) g.facing = s.d; g.spd = 0; }
  return r; }; }
{ const base = golemSeparate; golemSeparate = function () { if (!OR_ON) return base.apply(this, arguments); }; }
{ const base = golemBlock; golemBlock = function () { if (!OR_ON) return base.apply(this, arguments); }; }
{ const base = golemBox; golemBox = function (g) { return OR_ON ? { x0: g.x - 24, x1: g.x + 24, y0: g.y + 64, y1: g.y + 122 } : base.apply(this, arguments); }; } // (only the core can be hit)
{ const base = golemCovers; golemCovers = function () { return OR_ON ? false : base.apply(this, arguments); }; } // (a core in front of him is no shield: a blow that reaches both hurts both)
{ const base = golemBreak; golemBreak = function (f) { const r = base.apply(this, arguments); if (OR_ON && f.golem) f.golem.brokenT = OR_REBUILD; return r; }; }
{ const base = golemThreatening; golemThreatening = function (f, o) { if (!OR_ON) return base.apply(this, arguments);
  const g = o.golem, a = g.act, A = a && GOLEM_ACT[a.kind]; return !!(A && A.reach && a.t <= A.su + A.ac + 2 && Math.abs(g.x - f.x) < 440); }; }
{ const base = golemSeize; golemSeize = function (f, o) { if (!OR_ON) return base.apply(this, arguments);
  const g = f.golem; g.hold = { t: 180, c0: o.combo || 0, f0: game.frame, ox: o.x, gx: g.x }; golemPlace(f, o); // (held where they stand: nothing is moved)
  setState(o, 'stunned'); o.stunT = 184; o.stunKind = 'held'; o.stunUsed = true; popText(o.x, GROUND - 190, L('GRABBED!', '捕まえた！'), '255,215,140'); sfx('block'); game.shake = Math.max(game.shake, 3); }; }
// ---- the blows' numbers: every one active 8 frames or more, with a fixed reach from the core
{ const G = GOLEM_ACT, mk = (k, from, ex, h) => { G[k] = { ...G[from], ...ex, h: { ...G[from].h, ...h } }; };
  mk('lp', 'lp', { su: 10, ac: 8, rec: 14, recHit: 10 }, { label: 'Stone Flick', dmg: 21 });
  mk('lp2', 'lp2', { su: 10, ac: 8, rec: 14, recHit: 10 }, { label: 'Cross Flick', dmg: 21 });
  mk('lowj', 'lowj', { su: 15, ac: 8, rec: 22, recHit: 16 }, { label: 'Stone Thrust', dmg: 25 });
  mk('sky', 'lowp', { su: 11, ac: 9, rec: 24, recHit: 18, light: false }, { label: 'Sky Shard', height: 'high', dmg: 38 });
  mk('skim', 'lowj', { su: 16, ac: 8, rec: 22, recHit: 16 }, { label: 'Skimming Stones', height: 'low', low: true, dmg: 30 });
  mk('lowk', 'lowk', { su: 18, ac: 8, rec: 36, recHit: 26 }, { label: 'Ground Roll', height: 'low', low: true, dmg: 52, kd: true });
  mk('ring', 'lowk', { su: 17, ac: 10, rec: 26, recHit: 20 }, { label: 'Saturn Ring', height: 'mid', dmg: 36 });
  mk('ham', 'ham', { su: 20, ac: 8, rec: 14, recHit: 12 }, { label: 'Falling Moons', height: 'ovh', overhead: true, dmg: 56 });
  mk('upper', 'upper', { su: 16, ac: 8, rec: 28, recHit: 22 }, { label: 'Spiral Uppercut' });
  mk('rise', 'rise', { su: 10, ac: 8, rec: 14, recHit: 10 }, { label: 'Rising Stones' });
  mk('hp', 'hp', { su: 16, ac: 8, rec: 30, recHit: 22 }, { label: 'Orbit Clutch' });
  mk('shield', 'shield', { su: 16, ac: 10, rec: 26, recHit: 18 }, { label: 'Stone Ward' });
  mk('tackle', 'tackle', { su: 20, ac: 10, rec: 34, recHit: 24, rush: 0 }, { label: 'Comet Lance', dmg: 46 });
  mk('ringS', 'ring', { rec: 14, recHit: 12 }, {}); mk('upperS', 'upper', { rec: 14, recHit: 12 }, {}); mk('skimS', 'skim', { rec: 34, recHit: 16 }, {}); // (the same blows as a string's last hit: recover faster, so a guard leaves him about −16)
  OR_SHAPE.ringS = OR_SHAPE.ring; OR_SHAPE.upperS = OR_SHAPE.upper; OR_SHAPE.skimS = OR_SHAPE.skim;
  mk('collapse', 'ham', { su: 24, ac: 8, rec: 28, recHit: 20, reach: [120, 260] }, { label: 'Collapse', height: 'mid', overhead: false, dmg: 42, kd: true, kdVx: 4, kdVy: 8 });
}
for (const [en, ja, h] of [['Stone Flick', '石弾き', 'mid'], ['Cross Flick', '返し石', 'high'], ['Stone Thrust', '石突き', 'mid'], ['Sky Shard', '天突き石', 'high'], ['Skimming Stones', '地走り石', 'low'],
  ['Ground Roll', '転がり石払い', 'low'], ['Saturn Ring', '星環薙ぎ', 'mid'], ['Falling Moons', '落月', 'ovh'], ['Spiral Uppercut', '螺旋昇り', 'mid'], ['Rising Stones', '昇り石', 'mid'],
  ['Orbit Clutch', '環の掴み', 'mid'], ['Stone Ward', '石の盾環', 'mid'], ['Comet Lance', '彗星槍', 'mid'], ['Collapse', '圧潰', 'mid'], ['Orbit Counter', '環の受け', 'mid'], ['Counter Burst', '返しの星環', 'mid'],
  ['Order: Stone Ward', '指示：石の盾環', 'mid'], ['Order: Comet Lance', '指示：彗星槍', 'mid'], ['Order: Collapse', '指示：圧潰', 'mid']]) { HEIGHTS.alchemist[en] = h; if (typeof LABEL_JA !== 'undefined') LABEL_JA[en] = ja; }
{ const base = golemOrder; golemOrder = function (f, kind) { if (f.golem && f.golem.hold && kind === 'upperS') kind = 'upper'; return base.call(this, f, kind); }; }
// ---- the commands
if (OR_ON) {
  const Lk = CHARS.alchemist.normalLook;
  Lk.sp0 = beat('Stone Flick', 'gAim', 'lp', { chain: DUET1, holdPunch: true }); Lk.jp0 = beat('Stone Flick', 'gAim', 'lp');
  Lk.cp0 = beat('Sky Shard', 'gTwin', 'sky', { crouch: true, wind: 'crouch' });
  for (const st of ['s', 'j']) Lk[st + 'p1'] = beat('Orbit Clutch', 'gTwin', 'hp');
  Lk.cp1 = beat('Spiral Uppercut', 'gTwin', 'upper', { crouch: true });
  Lk.sk0 = beat('Stone Thrust', 'gAim', 'lowj');
  Lk.ck0 = beat('Skimming Stones', 'gLow', 'skim', { crouch: true, wind: 'crouch' });
  Lk.ck1 = beat('Ground Roll', 'gLow', 'lowk', { crouch: true, wind: 'crouch' });
  Lk.sk1 = beat('Saturn Ring', 'gAim', 'ring');
  Lk.jk1 = beat('Saturn Ring', 'gAim', 'ring', { wind: 'idle' });
  // strings: U, U then pick: U overhead · J low · K mid ring · I grab · ↓ + I launcher
  Object.assign(DUET1, { lp: 'aU2', lk: 'aJ2', hp: 'aUp', dhp: 'aUp', hk: 'aVol' });
  Object.assign(DUET2, { lp: 'aHam', lk: 'aJF', hp: 'aGrab', dhp: 'aUp', hk: 'aVol' });
  const S = STRINGS.alchemist;
  S.aU2 = beat('Cross Flick', 'gAim', 'lp2', { startup: 2, chain: DUET2 });
  S.aJ2 = beat('Stone Thrust', 'gAim', 'lowj', { startup: 2, chain: DUET2 });
  S.aHam = beat('Falling Moons', 'gTwin', 'ham', { startup: 2 });
  S.aJF = beat('Skimming Stones', 'gLow', 'skimS', { startup: 2 });
  S.aGrab = beat('Orbit Clutch', 'gTwin', 'hp', { startup: 2 });
  S.aUp = beat('Spiral Uppercut', 'gTwin', 'upperS', { startup: 2 });
  S.aVol = beat('Saturn Ring', 'gAim', 'ringS', { startup: 2 });
  for (const k of ['jPalm', 'jElbow', 'jUpper']) { const ch = S[k].chain; S[k] = { ...beat('Rising Stones', 'gAim', 'rise', { jug: true, stay: true }), chain: ch }; }
  CHARS.alchemist.spBF = {}; FUSED_CH.spBF = {}; // (no ← → commands)
}
// ---- the specials
const orOrder = (id, label, pose, gk) => ({ id, label, gKind: gk, startup: 5, active: 2, recovery: 8, wind: 'idle', pose, hitbox: null, antiDone: true,
  onFrame: (f, o, mf) => { if (mf === 1 && !f.move.gfDone) golemOrder(f, gk); conductIn(f, f.move, mf); } });
function orCounterHit(f, o) { // Hohen's own answer: the whole ring snaps out round him (works with the core broken too)
  const d = f.facing, box = { x0: f.x - (d > 0 ? 70 : 175), x1: f.x + (d > 0 ? 175 : 70), y0: 0, y1: 160 };
  game.shake = Math.max(game.shake, 7); sfx('hitH'); (game.dbgRays = game.dbgRays || []).push({ boxes: [box], t: game.frame });
  parts.push({ type: 'ring', x: f.x + d * 40, y: GROUND - 85, r: 30, vr: 14, life: 14, max: 14, col: golemPal(f).glow });
  const hu = hurtbox(o, false); if (!hu || !overlap(box, hu)) return;
  applyHit(f, o, { type: 'mid', chip: false, proj: false, str: 1, dmg: 45, stun: 24, bstun: 16, push: 0.5, hitstop: 12, gdrain: 14, launch: true, launchVy: 13, label: 'Counter Burst', heavy: true }, Math.sign(o.x - f.x) || d, box, hu);
}
{ const smb = specialMoveBase; specialMoveBase = function (id) {
  if (OR_ON) {
    if (id === 'alShield') return orOrder(id, 'Order: Stone Ward', 'gTwin', 'shield');
    if (id === 'alFan') return orOrder(id, 'Order: Collapse', 'alOpus', 'collapse');
    if (id === 'alGolemTackle') return { ...orOrder(id, 'Order: Comet Lance', 'gAim', 'tackle'), onFrame: (f, o, mf) => {
      if (mf === 1 && !f.move.gfDone) { if (o.state === 'knock' && o.juggle && f.golem && !f.golem.broken) { golemStart(f, 'meteor', f.serial); f.move.label = 'Order: Golem Meteor'; } else golemOrder(f, 'tackle'); } conductIn(f, f.move, mf); } };
    if (id === 'alBedrock') return { id, label: 'Orbit Counter', startup: 2, active: 12, recovery: 14, wind: 'alBrace', pose: 'alBrace', hitbox: null, parry: true, parryInto: 'alOrbitBurst', noLowParry: true, noProjParry: true };
    if (id === 'alOrbitBurst') return { id, label: 'Counter Burst', startup: 6, active: 8, recovery: 16, wind: 'alBrace', pose: 'alOpus', hitbox: null, antiDone: true, orBurst: true, onFrame: (f, o, mf) => { if (mf === f.move.startup) orCounterHit(f, o); } };
  }
  return smb.apply(this, arguments); }; }
{ const base = update; update = function (f, o, inp) { // no ← ← + K in the air any more: it is the plain air K
  if (OR_ON && f && f.key === 'alchemist' && inp && !f.ch.fused && f.state === 'jump' && inp.bb && inp.btn === 'hk' && !inp.sup) arguments[2] = inp = { ...inp, bb: false };
  return base.apply(this, arguments); }; }
// ---- drawing
const orStone = (x, y, s, rot, pal, hot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = pal.body; ctx.strokeStyle = hot ? `rgba(${pal.hot},1)` : pal.line; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(-s, -s * 0.45); ctx.lineTo(-s * 0.35, -s); ctx.lineTo(s * 0.75, -s * 0.7); ctx.lineTo(s, s * 0.3); ctx.lineTo(s * 0.25, s); ctx.lineTo(-s * 0.8, s * 0.65); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = pal.light; ctx.fillRect(-s * 0.45, -s * 0.55, s * 0.6, s * 0.3);
  if (pal.shade > 0) { ctx.fillStyle = `rgba(20,10,35,${pal.shade})`; ctx.fill(); } ctx.restore(); };
const OR_N = 12;
const orLive = g => { const a = g.act, A = a && GOLEM_ACT[a.kind]; return A && A.reach && !A.leap && g.orbB && g.orbAct === a.id && a.t > A.su && a.t <= A.su + A.ac ? A : null; };
const orH = g => (g.act ? g.y : g.dy != null ? g.dy : g.y); // the height the core is drawn (and hit) at: it follows Hohen's jump while it has no order
const orCy = g => GROUND - (g.hy != null ? g.hy : orH(g)) - (g.crouch ? OR_Y - 30 : OR_Y);
const orHx = g => (g.hx != null ? g.hx : g.x); // the ring circles Hohen himself (g.hx / g.hy are set as it is drawn); blows are still measured from g.x
// a ring lying flat around his waist, seen a little from above: x across, z toward the viewer. A stone in front (z > 0) is
// drawn lower, bigger and over him; behind (z < 0) higher, smaller, darker and under him. Returns [x, y, size, spin, z].
const OR_RX = 76, OR_RZ = 22, OR_RING_Y = 66;
const orRingY = g => GROUND - (g.hy != null ? g.hy : orH(g)) - (g.crouch ? OR_RING_Y - 26 : OR_RING_Y);
function orAt(cx, cy, an, size, shrink) { const z = Math.sin(an), k = 1 - 0.45 * shrink;
  return [cx + Math.cos(an) * OR_RX * k, cy + z * OR_RZ * k, size * (1 + 0.22 * z), an, z]; }
function orSlot(g, i, wind) { const t = globalT, an = i / OR_N * Math.PI * 2 + t * (0.03 + 0.12 * wind), shake = g.hp < g.max * 0.35 ? Math.sin(t * 0.9 + i) * 4 : 0;
  const q = orAt(orHx(g) - g.facing * 22 * wind, orRingY(g), an, 8 + (i % 3) * 1.5, wind); q[1] += shake; return q; }
const orDeep = (pal, z) => ({ ...pal, shade: z < 0 ? -0.5 * z : 0 });
// how far the strike stones are out of the ring: 0 → 1 over the last 4 start-up frames, 1 → 0 over 6 recovery frames
function orOut(g) { const a = g.act, A = a && GOLEM_ACT[a.kind]; if (!A || !A.reach || A.leap || a.kind === 'collapse') return null;
  if (a.t > A.su - 4 && a.t <= A.su) return { k: (a.t - A.su + 4) / 4.6, B: orBoxes(g, { ...a, t: A.su + 1 }, A) };
  if (a.t > A.su + A.ac && a.t <= A.su + A.ac + 6 && g.orbAct === a.id && g.orbB) return { k: 1 - (a.t - A.su - A.ac) / 6, B: g.orbB };
  return null; }
function orDrawRing(f, g, front) { // called twice: the far half before the fighters, the near half after them
  const pal = golemPal(f), a = g.act, A = a && GOLEM_ACT[a.kind], d = g.facing, cy = orCy(g), t = globalT, o = other(f);
  const out = orLive(g) ? null : orOut(g), used = orLive(g) ? Math.min(OR_N - 3, g.orbB.length * (a.kind === 'collapse' ? 7 : 1)) : out ? Math.min(OR_N - 3, out.B.length) : 0;
  const wind = A && a.t <= A.su ? clamp(a.t / A.su, 0, 1) : 0, m = f.state === 'attack' ? f.move : null;
    const win = f.state === 'win' ? clamp((f.st || 0) / 30, 0, 1) : 0, wall = m && m.id === 'alBedrock' ? clamp(f.mf / 7, 0, 1) * clamp((m.startup + m.active + m.recovery - f.mf) / 12, 0, 1) : 0;
  const throwing = m && (m.id === 'alUpStone' || m.id === 'alTrap') && f.mf <= m.startup, elbow = m && m.id === 'alElbow' ? clamp(f.mf / 6, 0, 1) * clamp((m.startup + m.active + 8 - f.mf) / 8, 0, 1) : 0;
  ctx.save(); ctx.strokeStyle = `rgba(${pal.core},${front ? 0.22 : 0.12})`; ctx.lineWidth = 1.5; ctx.beginPath(); // the path they fly, to read the depth
  ctx.ellipse(orHx(g), orRingY(g), OR_RX, OR_RZ, 0, front ? 0 : Math.PI, front ? Math.PI : Math.PI * 2); ctx.stroke(); ctx.restore();
  const order = []; for (let i = used; i < OR_N; i++) order.push(i); order.sort((p, q) => orSlot(g, p, wind)[4] - orSlot(g, q, wind)[4]); // far ones first
  for (const i of order) { let [x, y, s, rot, z] = orSlot(g, i, wind);
    if (win) { const an = i / OR_N * Math.PI * 2 + t * 0.02; x = lerp(x, f.x + Math.cos(an) * 62, win); y = lerp(y, GROUND - 205 + Math.sin(an) * 15, win); z = lerp(z, Math.sin(an), win); }
    else if (wall && i < 9) { z = lerp(z, 1, wall); x = lerp(x, f.x + f.facing * (78 - Math.abs(i % 3 - 1) * 6 + Math.floor(i / 3) % 2 * 8), wall); y = lerp(y, GROUND - f.y - 25 - i * 15, wall); rot = lerp(rot, 0, wall); }
    else if (throwing && i === 0) { const k = clamp(f.mf / m.startup, 0, 1), tx = f.x + f.facing * 34, ty = GROUND - f.y - (m.id === 'alTrap' ? 40 : 120); x = lerp(x, tx, k); y = lerp(y, ty, k); z = lerp(z, 1, k); }
    else if (elbow && i < 4) { const an = i * Math.PI / 2 + t * 0.4; z = lerp(z, 1, elbow); x = lerp(x, f.x + f.facing * (44 - i * 6) + Math.cos(an) * 6, elbow); y = lerp(y, GROUND - f.y - 92 + Math.sin(an) * 11, elbow); }
    if ((z >= 0) === !!front) orStone(x, y, s, rot, orDeep(pal, z), false); }
  if (!front && wind && a.kind === 'collapse') { const S = OR_SHAPE.collapse, x = g.x + d * S.spot[0], y = GROUND - S.spot[1]; ctx.save(); ctx.strokeStyle = `rgba(${pal.core},${0.25 + 0.6 * wind})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x, y, S.r * (1.5 - 0.5 * wind), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } // (where it will close: it can be seen coming)
}
// back = true: behind both fighters (the stones near the core); back = false: in front (only the tip stone, and the closing circle of Collapse)
function orDrawBlow(f, g, back) {
  const pal = golemPal(f), a = g.act;
  if (!orLive(g)) { const out = back ? orOut(g) : null; if (!out) return; // easing out of the ring / back into it
    out.B.slice(0, OR_N - 3).forEach((b, i) => { const [x, y, s, rot] = orSlot(g, i, 0), r = (b.x1 - b.x0) / 2 * (i === out.B.length - 1 ? 1 : 0.78); orStone(lerp(x, b.cx, out.k), lerp(y, GROUND - b.cy, out.k), lerp(s, r, out.k), lerp(rot, i * 1.3, out.k), pal, false); }); return; }
  const cy = orCy(g), B = g.orbB;
  ctx.save(); ctx.lineCap = 'round';
  if (a.kind === 'collapse') { if (!back) { const b = B[0], x = b.cx, y = GROUND - b.cy, r = OR_SHAPE.collapse.r, k = clamp((a.t - GOLEM_ACT.collapse.su) / 4, 0, 1);
      for (let i = 0; i < 9; i++) { const an = i / 9 * Math.PI * 2 + globalT * 0.2, R = r * (0.95 - 0.6 * k); orStone(x + Math.cos(an) * R, y + Math.sin(an) * R, 17, an, pal, true); }
      } ctx.restore(); return; }
  if (back) { ctx.strokeStyle = `rgba(${pal.core},.55)`; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(orHx(g), cy); for (const b of B) ctx.lineTo(b.cx, GROUND - b.cy); ctx.stroke(); }
  ctx.restore();
  B.forEach((b, i) => { const tip = i === B.length - 1; if (tip === back) return; const r = (b.x1 - b.x0) / 2; orStone(b.cx, GROUND - b.cy, r * (tip ? 1 : 0.78), i * 1.3 + globalT * 0.15 * g.facing, pal, tip); });
}
function orDrawPile(g, pal) {
  const k = Math.min(1, (OR_REBUILD - g.brokenT) / 22), rise = Math.max(0, 1 - g.brokenT / 30);
  for (let i = 0; i < OR_N; i++) { const hx = orHx(g) + (i - OR_N / 2) * 11 + (i % 3) * 5, x = lerp(orHx(g) + Math.cos(i) * 40, hx, k), y = lerp(GROUND - OR_Y, GROUND - 8, k * k); orStone(x, lerp(y, GROUND - OR_Y, rise * rise), 8 + (i % 3) * 2, i * 2 * k, pal, false); }
  if (g.brokenT > OR_REBUILD) return;
  const w = 60, x = orHx(g) - w / 2, y = GROUND - 40; ctx.fillStyle = 'rgba(8,8,20,.7)'; ctx.fillRect(x - 2, y - 2, w + 4, 8); ctx.fillStyle = `rgba(${pal.core},1)`; ctx.fillRect(x, y, w * (1 - g.brokenT / OR_REBUILD), 4);
}
const orKod = f => f.ko || f.state === 'ko';
function drawGolemBack(f) { // called before the fighters are drawn (opening.js): the ring, the core and all of a blow but its tip
  const g = f.golem; if (!OR_ON || !g) return; g.hx = f.x; g.hy = f.y; if (g.hidden || g.broken || f.ch.fused) return;
  if (orKod(f)) { const pal = golemPal(f); for (let i = 0; i < OR_N; i++) orStone(f.x + (i - OR_N / 2) * 11 + (i % 3) * 5, GROUND - 8 - (i % 2) * 7, 8 + (i % 3) * 2, i * 2, pal, false); return; }
  orDrawRing(f, g, false); orDrawBlow(f, g, true);
  if (g.hp < g.max) { const w = 50, x = f.x - w / 2, y = GROUND - f.y - 196; ctx.fillStyle = 'rgba(8,8,20,.7)'; ctx.fillRect(x - 1, y - 1, w + 2, 6); ctx.fillStyle = `rgba(${pal2(f)},1)`; ctx.fillRect(x, y, w * g.hp / g.max, 4); }
}
const pal2 = f => golemPal(f).core;
{ const base = drawGolem; drawGolem = function (f) {
  if (!OR_ON) return base.apply(this, arguments);
  const g = f.golem; if (!g) return; const pal = golemPal(f);
  if (f.opus) drawOpusFloor(f);
  for (const p of f.pillars) drawPillar(p, pal);
  if (f.fuseT > 0) drawFuseBar(f);
  if (f.move && f.move.orBurst && f.state === 'attack' && f.mf >= f.move.startup - 1 && f.mf < f.move.startup + 9) { const k = clamp((f.mf - f.move.startup + 1) / 4, 0, 1); // the counter's ring
    for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; orStone(f.x + f.facing * 52 + Math.cos(an) * 115 * k, GROUND - 80 + Math.sin(an) * 70 * k, 13, an, pal, true); } }
  if (g.hidden) return;
  if (g.broken) orDrawPile(g, pal); };
}
{ const base = drawGolemFront; drawGolemFront = function (f) { if (OR_ON && f.golem && !f.golem.broken && !f.golem.hidden && !f.ch.fused && !orKod(f)) { orDrawRing(f, f.golem, true); orDrawBlow(f, f.golem, false); } return base.apply(this, arguments); }; }
// ---- the CPU Hohen
{ const base = hohenPlan; hohenPlan = function (f, o, dist, r) {
  if (!OR_ON || f.ch.fused) return base.apply(this, arguments);
  const reel = o.state === 'stunned' || o.state === 'hitstun';
  if (f.meter >= 300 && (reel || (dist < 320 && r < 0.4))) return { btn: 'hp', sup: true, ff: true };
  if (f.meter >= 200 && reel && r < 0.5) return { btn: 'hp', sup: true, bb: true };
  if (f.meter >= 100 && !f.fuse && dist > 260 && r < 0.3) return { btn: 'hp', sup: true };
  if (o.state === 'jump' && o.y > 60 && dist < 200) return { btn: 'lp', down: true };
  if (o.state === 'attack' && dist < 150 && r < 0.2) return { btn: 'hk', bb: true };
  if (dist > 440) return r < 0.5 ? { btn: 'hk', ff: true } : null;
  if (dist > 280) return r < 0.4 ? { btn: 'hp', ff: true } : r < 0.55 ? { btn: 'lp', bb: true } : r < 0.7 ? { btn: 'lk', ff: true } : null;
  if (dist > 200) return r < 0.4 ? { btn: 'lk' } : r < 0.55 ? { btn: 'lp', bb: true } : null;
  return r < 0.3 ? { btn: 'lp' } : r < 0.45 ? { btn: 'hk' } : r < 0.6 ? { btn: 'lk', down: true } : r < 0.7 ? { btn: 'hp' } : r < 0.8 ? { btn: 'hp', down: true } : null; }; }
// Orbit Counter keeps a parry's numbers (ready on the 7th frame, a 12F window): the old Bedrock Stride row in frame-171 would make it wait 24F
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments); const m = f && f.move;
  if (OR_ON && m && f.key === 'alchemist' && m.id === 'alBedrock') { f.pre = 0; m.startup = 6; m.active = 8; m.recovery = 36; m.hitFrom = null; m.f171 = m.f171t = null; f.lastF171t = null;
    const d = f.fd; if (d && d.mv === m && !d.live && !d.done) { d.su = 7; d.act = 8; d.rec = 36; } }
  return r; }; }
/* ---- Orrery Route: ten inputs — J, U, J, U, ↓ + J | K, → → + U, U, ↓ + I, → → + I. A Stone Thrust (J) that connects (hit or guarded) arms it.
   The first five work on guard; the last five only go on while the blows are hitting. Each step plays its whole start-up, active and recovery,
   and the blows are the golem's own (same stones, same boxes). Stopping early leaves him +4 on a hit; on guard he is −10 (−16 from the Saturn Ring on). */
const OR_STEPS = [['lp', 'lp', {}], ['lowj', 'lk', {}], ['lp2', 'lp', {}], ['skim', 'lk', { down: true }], ['ring', 'hk', {}],
  ['shield', 'lp', { ff: true }], ['lp', 'lp', {}], ['upper', 'hp', { down: true }], ['tackle', 'hp', { ff: true }]];
const OR_DMG = [32, 32, 36, 36, 49, 46, 43, 55, 101], OR_BUF = 36, OR_PLUS = 4, OR_GMIN = -10, OR_GFIN = -16, OR_STEPREC = 10;
const orMatch = (inp, s) => inp.btn === s[1] && !!inp.down === !!s[2].down && !!inp.ff === !!s[2].ff && !inp.bb && !inp.sup;
const orFree = f => !['attack', 'hitstun', 'knock', 'down', 'blockstun', 'stunned', 'gbreak', 'ko', 'getup', 'jump'].includes(f.state);
{ const base = golemHit; golemHit = function (f, o, h, hb, hu) {
  const g = f.golem, kind = g && g.act && g.act.kind, R = f.orR, step = OR_ON && R && R.alive && f.move && f.move.orStep;
  if (step) h = { ...h, dmg: OR_DMG[R.n - 2], kd: R.n === OR_STEPS.length + 1, launch: false, bounce: false, juggle: false, grab: false };
  const res = base.call(this, f, o, h, hb, hu);
  if (step && (res === 'hit' || res === 'block')) { R.hit = true; R.res = res; }
  else if (OR_ON && kind === 'lowj' && (res === 'hit' || res === 'block') && !(R && R.alive) && f.move && !f.move.inString && !f.move.chainDepth && f.state === 'attack' && !f.ch.fused)
    f.orR = { n: 1, alive: true, hit: true, res, buf: 0 };
  return res; }; }
function orNext(f, o) { // the next step: the golem's blow, and Hohen's gesture for it
  const R = f.orR, g = f.golem, kind = OR_STEPS[R.n - 1][0], A = GOLEM_ACT[kind];
  R.n++; R.buf = 0; R.hit = false;
  g.act = null; g.queue = null; g.cd = 0;
  startMove(f, { id: 'orStep' + R.n, label: A.h.label, startup: A.su, active: A.ac, recovery: OR_STEPREC, wind: 'idle', pose: R.n % 2 ? 'gAim' : 'gTwin', hitbox: null, antiDone: true, selfMove: true, orStep: true }, 0);
  const m = f.move; if (!m || !m.orStep) { R.alive = false; return; }
  f.pre = 0; m.flPre = 0; m.startup = A.su; m.active = A.ac; m.recovery = OR_STEPREC; m.f171 = m.f171t = null; f.lastF171t = null;
  golemStart(f, kind, f.serial); if (g.act) g.act.t = 0;
  const d = f.fd; if (d && d.mv === m && !d.live && !d.done) { d.su = A.su + 1; d.act = A.ac; d.rec = OR_STEPREC; }
}
{ const base = update; update = function (f, o, inp) {
  const R = OR_ON && f && f.key === 'alchemist' ? f.orR : null;
  if (!R || !R.alive) return base.apply(this, arguments);
  const g = f.golem, mv = f.state === 'attack' ? f.move : null;
  if (!g || g.broken || g.hidden || f.ch.fused || o.ko || game.phase !== 'fight' || ['hitstun', 'knock', 'down', 'blockstun', 'stunned', 'gbreak', 'ko'].includes(f.state) || (R.n > 1 && mv && !mv.orStep)) { R.alive = false; return base.apply(this, arguments); }
  if (inp && inp.btn) {
    const s = OR_STEPS[R.n - 1];
    if (s && orMatch(inp, s) && !(R.n >= 5 && R.res !== 'hit' && R.hit)) { R.buf = OR_BUF; arguments[2] = inp = { ...inp, btn: null, ff: false, bb: false, down: false, sup: false }; f.recBuf = null; }
    else if (!R.buf) { if (!mv || R.n > 1) R.alive = false; }
    else arguments[2] = inp = { ...inp, btn: null, ff: false, bb: false };
  }
  const done = !mv || f.mf >= mv.startup + mv.active + mv.recovery - 1;
  if (R.buf > 0 && done && R.hit && R.n <= OR_STEPS.length && !(R.n >= 5 && R.res !== 'hit')) orNext(f, o);
  else if (R.buf > 0) R.buf--;
  const r = base.apply(this, arguments);
  const m = f.state === 'attack' ? f.move : null;
  if (R.n > 1 && m && m.orStep && !R.hit && f.mf > m.startup + m.active) R.alive = false; // (the blow missed: the route is over)
  if (R.n > 1 && !m && !R.buf) R.alive = false;
  if (R.n === 1 && !m && !R.buf) R.alive = false;
  if (o.state === 'hitstun' || o.state === 'blockstun') { // hold them only while the next blow is asked for or on its way
    const next = R.buf > 0 || (m && m.orStep && !R.hit);
    if (next) o.stun = Math.max(o.stun || 0, (o.st || 0) + 8);
    else if (R.n > 1 && m && m.orStep && R.hit) { const left = Math.max(0, m.startup + m.active + m.recovery - f.mf);
      o.stun = (o.st || 0) + Math.max(1, left + (R.res === 'hit' ? OR_PLUS : R.n >= 6 ? OR_GFIN : OR_GMIN)); }
  }
  if (!R.alive) f.orR = null;
  return r; }; }
{ const base = comboStep; comboStep = function (f, o, steps, st, out) { // the sample's next press comes in the last 6 frames of the step, once it has made contact
  const s = steps[st.i];
  if (s && s.when === 'orRoute' && !st.wait) { const R = f.orR, m = f.state === 'attack' ? f.move : null;
    if (R && R.alive && R.hit && !R.buf && (!m || f.mf >= m.startup + m.active + m.recovery - 6)) { Object.assign(out, s.inp); st.wait = { serial: f.serial, t: 0 }; } return out; }
  return base.apply(this, arguments); }; }
/* ---- the sample combos: one for each way of attacking (they replace the old golem's ten in the lists; armour and CPU routes stay) */
if (OR_ON) {
  const P = 'lp', H = 'hp', J = 'lk', K = 'hk', s = (key, when, btn, ex) => S(key, when, { btn, ...(ex || {}) }), dn = { down: true }, ff = { ff: true }, bb = { bb: true };
  const route = [s('J', 'start', J), s('U', 'orRoute', P), s('J', 'orRoute', J), s('U', 'orRoute', P), s('↓ + J', 'orRoute', J, dn), s('K', 'orRoute', K), s('→ → + U', 'orRoute', P, ff), s('U', 'orRoute', P), s('↓ + I', 'orRoute', H, dn), s('→ → + I', 'orRoute', H, ff)];
  const L = [ // [EN name, JA name, EN note, JA note, steps, extra]
    ['Orrery Route: 10 inputs', '星環連撃：10入力', 'J, U, J, U, ↓ + J work even on guard (−10). K Saturn Ring, → → + U, U, ↓ + I and → → + I only go on while you are hitting.',
      'J、U、J、U、↓＋Jはガードされても出せる（−10）。K、→→＋U、U、↓＋I、→→＋Iはヒット中だけ続く。', route, { ax: 405, bx: 525, cpu: { min: 90, max: 200 } }],
    ['Spiral launch: three rising stones and the Comet', '螺旋昇り：昇り石三連と彗星', '↓ + I launches. In the air: U, U, U (rising stones), then K (Stone Comet).', '↓＋Iで浮かせ、U、U、U（昇り石）からK（彗星石）。',
      [s('↓ + I', 'start', H, dn), s('U', 'air', P), s('U', 'chain', P), s('U', 'chain', P), s('K', 'chain', K)], { ax: 405, bx: 525, cpu: { min: 60, max: 180 } }],
    ['Clutch: seize, three flicks, heave', '環の掴み：石三連から放り投げ', 'I seizes them (unblockable; J + K breaks it early). Three golem blows while they are held, then I throws them up.', 'Iで掴む（ガード不能。J＋Kで早く抜けられる）。掴んでいる間に三発、Iで放り投げる。',
      [s('I', 'start', H), s('U', 'start', P), s('U', 'chain', P), s('I', 'start', H), s('U', 'air', P), s('U', 'chain', P)], { ax: 405, bx: 525 }],
    ['Orbit Counter: burst and juggle', '環の受けから追撃', '← ← + K catches their blow (not lows, not shots): the ring bursts out and launches them. Then U, U, U, K in the air.', '←←＋Kで打撃を受け止め（下段と飛び道具は不可）、星環で打ち上げる。空中でU、U、U、K。',
      [s('← ← + K', 'start', K, bb), s('U', 'air', P), s('U', 'chain', P), s('U', 'chain', P), s('K', 'chain', K)], { ax: 405, bx: 525, dummy: { at: 4, inp: { btn: 'lp' } } }],
    ['Sky Shard anti-air into juggle', '天突き石の対空から追撃', '↓ + U catches a jump from below.', '↓＋Uで飛び込みを突き落とす。',
      [s('↓ + U', 'start', P, dn), s('U', 'air', P), s('U', 'chain', P), s('U', 'chain', P), s('K', 'chain', K)], { ax: 405, bx: 535, dummy: { at: 2, inp: { up: true, h: -1 } } }],
    ['Juggle ender: the Golem Meteor', '追撃締め：ゴーレムメテオ', '↓ + I, U, U, then → → + I on the launched opponent: the Golem Meteor bounces them. K finishes.', '↓＋I、U、Uの後、浮いた相手に→→＋I。ゴーレムメテオでバウンドさせ、Kで締める。',
      [s('↓ + I', 'start', H, dn), s('U', 'air', P), s('U', 'chain', P), s('→ → + I', 'air', H, { ff: true, noChase: true, yMax: 260 }), s('K', 'air', K)], { ax: 400, bx: 520 }],
  ];
  L.push(['Grip: saw, ram, scissors and stairs', '掴み：丸ノコ・打杭・はさみ・階段', 'I seizes. While they are held: K (buzz saw), J (piston ram), U, U (railgun, scissors). I throws them up, then U, U (stone stairs), K.',
      'Iで掴み、掴んでいる間にK（丸ノコ）、J（打杭）、U、U（電磁砲・はさみ）。Iで放り投げ、U、U（石の階段）、K。',
      [s('I', 'start', H), s('K', 'start', K), s('J', 'start', J), s('U', 'start', P), s('U', 'chain', P), s('I', 'start', H), s('U', 'air', P), s('U', 'chain', P), s('K', 'chain', K)], { ax: 405, bx: 525 }],
    ['Tornado: stairs and the stone bird', '竜巻：石の階段と石の鳥', '↓ + I lifts them (tornado). U, U, U (stairs), I, then ↓ + U (the stone bird) and K.', '↓＋Iで竜巻に巻き上げ、U、U、U（階段）、I、↓＋U（石の鳥）、K。',
      [s('↓ + I', 'start', H, dn), s('U', 'air', P), s('U', 'chain', P), s('U', 'chain', P), s('I', 'air', H), s('↓ + U', 'air', P, dn), s('K', 'air', K)], { ax: 405, bx: 525 }]);
  const list = L.map(([n, ja, note, jnote, steps, ex], i) => { const tail = steps.map(q => q.key).filter((q, k, a) => a.indexOf(q) === k).join(', ');
    return { name: (i + 1) + '. ' + n, tail, note, steps, aMeter: 100, gx: ex.ax + 50, ...ex, ja: { n: (i + 1) + '. ' + ja, tail, note: jnote } }; });
  const fused = ALCHEMIST_DEMOS.filter(d => d.armored);
  COMBO_SET.alchemist = [...list, ...fused.filter(d => d.name.startsWith('13.')).map(d => ({ ...d, name: (list.length + 1) + '. Armour, close: lift, lift, bounce', ja: { ...JA_DEMO[d.name], n: (list.length + 1) + '. アーマー：浮かせ、浮かせ、バウンド' } }))];
  DEMOS.alchemist = [...COMBO_SET.alchemist, ...FUSED_ROUTES]; PUNISH_SET.alchemist = [];
}
/* the low finisher (Skimming Stones after U, U) measured only -10 on a guard; six more frames of recovery put it with the other finishers */
if (OR_ON) { const base = golemHit; golemHit = function (f, o, h, hb, hu) { const mv = f.state === 'attack' && f.move, res = base.call(this, f, o, h, hb, hu); if (res === 'block' && mv && (mv.strKey || mv.id) === 'aJF') mv.recovery += 6; return res; }; }

/* ---- balance round (1.7.23): core 360, throw 200 in all, body strike while the core is down, U / J cancels ---- */
const OR_HP = 360, OR_THROW = 200;
{ const base = newGolem; newGolem = function (f) { const g = base.apply(this, arguments); if (OR_ON) g.hp = g.max = OR_HP; return g; }; }
// the core follows Hohen's height while it has no order (drawn and hit there)
{ const base = golemUpdate; golemUpdate = function (f, o) { const r = base.apply(this, arguments), g = f.golem; if (OR_ON && g) g.dy = g.act || g.hold ? g.y : Math.max(g.y, (g.dy || 0) + clamp((f.y || 0) - (g.dy || 0), -14, 14)); return r; }; }
// there is no orb to hit: the ring is worn down by the damage Hohen takes (360 in all), and drops for 3 s
{ const base = golemBox; golemBox = function (g) { return OR_ON ? { x0: -9999, x1: -9998, y0: 0, y1: 1 } : base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  const g = OR_ON && d && d.key === 'alchemist' && !d.ch.fused && d.golem, hp0 = d && d.hp, r = base.apply(this, arguments);
  if (g && !g.broken && !g.hidden && d.hp < hp0) { g.hp -= hp0 - d.hp; if (g.hp <= 0) golemBreak(d); }
  return r; }; }
// throw = 200 in all: the grab does it, so the blows while they are held and the heave take nothing past 200; a plain U / J on a guard leaves him −4
{ const base = golemHit; golemHit = function (f, o, h, hb, hu) {
  if (!OR_ON) return base.apply(this, arguments);
  const g = f.golem, kind = g.act && g.act.kind, hp0 = o.hp, held = !!g.hold || kind === 'heave', res = base.apply(this, arguments);
  if (kind === 'hp') f.orPre = hp0;
  if (held && f.orFloor != null) o.hp = Math.max(o.hp, Math.min(hp0, f.orFloor));
  const mv = f.state === 'attack' && f.move;
  if (res === 'block' && mv && (kind === 'lp' || kind === 'lowj') && !mv.inString && !mv.orStep && !mv.chainDepth) mv.recovery += 4;
  return res; }; }
{ const base = golemSeize; golemSeize = function (f, o) { const r = base.apply(this, arguments); if (OR_ON) f.orFloor = (f.orPre != null ? f.orPre : o.hp) - OR_THROW; return r; }; }
// a super starting lets go of them first: a held opponent is never a sure Lv2 / Lv3
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments), m = f && f.move, g = f && f.golem;
  if (OR_ON && g && g.hold && m && (m.super || /^(alOpus|afCannon)/.test(m.id || ''))) { const o = other(f); golemRelease(f, o, false); o.orHalfUntil = game.frame + 400; g.act = null; g.queue = null; if (!['knock', 'down', 'ko'].includes(o.state)) { setState(o, 'recover'); o.combo = 0; } }
  // the core is down: U / J are still something — a weak shove of his own
  if (OR_ON && m && f.key === 'alchemist' && !f.ch.fused && g && g.broken && !g.hidden && (m.gKind === 'lp' || m.gKind === 'lowj') && f.y <= 0) {
    Object.assign(m, { label: 'Body Strike', gKind: null, gfDone: true, onFrame: null, also: null, chain: null, wind: 'alKnuckleW', pose: 'alKnuckle', poseFn: null, startup: 12, active: 8, recovery: 18, hitbox: [10, 68, 55, 110], dmg: 15, stun: 16, bstun: 10, push: 2, hitFrom: null, f171: null, f171t: null });
    f.pre = 0; f.lastF171t = null; const d = f.fd; if (d && d.mv === m) { d.su = 13; d.act = 8; d.rec = 18; } }
  return r; }; }
HEIGHTS.alchemist['Body Strike'] = 'mid'; if (typeof LABEL_JA !== 'undefined') LABEL_JA['Body Strike'] = '体当たり';
// a U or J that HITS can be cancelled into Stone Ward (→ → + U) or Comet Lance (→ → + I): the press may come a little early, it waits for the hit
{ const base = update; update = function (f, o, inp) {
  if (!OR_ON || !f || f.key !== 'alchemist' || f.ch.fused) return base.apply(this, arguments);
  const g = f.golem, m = f.state === 'attack' ? f.move : null, plain = m && g && !g.broken && !m.inString && !m.orStep && !m.chainDepth && (m.gKind === 'lp' || m.gKind === 'lowj');
  if (plain && inp && inp.ff && !inp.sup && (inp.btn === 'lp' || inp.btn === 'hp')) f.orCx = { btn: inp.btn, serial: f.serial, t: 24 };
  const c = f.orCx;
  if (c && (!plain || c.serial !== f.serial || --c.t <= 0)) f.orCx = null;
  else if (c && g.act && g.act.res === 'hit' && (g.act.kind === 'lp' || g.act.kind === 'lowj')) {
    f.orCx = null; f.orR = null; g.act = null; g.queue = null; g.cd = 0; f.move = null; f.recBuf = null; setState(f, 'stand');
    arguments[2] = { ...inp, btn: c.btn, ff: true, bb: false, down: false, sup: false }; }
  return base.apply(this, arguments); }; }
// a super started out of the grab does half: 200 for the throw plus a full Lv3 was 600 of 1000
{ const base = applyHit; applyHit = function (a, d, h) {
  if (OR_ON && a && d && h && a.key === 'alchemist' && d.orHalfUntil > game.frame && ((a.move && a.move.super) || h.superHit)) arguments[2] = { ...h, dmg: (h.dmg || 0) * 0.5 };
  return base.apply(this, arguments); }; }
// ---- the supers and the armour are drawn with the orbit stones, not the old walking golem
const orFlyFrom = (gx, gy, i) => { const an = i / OR_N * Math.PI * 2 + globalT * 0.05; return [gx + Math.cos(an) * OR_RX, GROUND - gy - OR_RING_Y + Math.sin(an) * OR_RZ]; };
{ const base = drawFuseFront; drawFuseFront = function (f) {
  if (!OR_ON) return base.apply(this, arguments);
  const c = f.fuse, mf = c.t + FUSE_IN[0], pal = golemPal(f), s = f.ch.scale;
  ARMOR_PARTS.forEach(([, hgt], i) => { const land = fusePartAt(i); if (mf >= land) return; const [sx, sy] = orFlyFrom(c.gx, c.gy, i), e = clamp((mf - land + 10) / 10, 0, 1), ee = e * e;
    orStone(lerp(sx, f.x, ee), lerp(sy, GROUND - f.y - hgt * s, ee) - Math.sin(Math.PI * e) * 40, 14 - 5 * ee, mf * 0.15 + i, pal, e > 0); }); }; }
{ const base = drawOpusFront; drawOpusFront = function (f) {
  if (!OR_ON) return base.apply(this, arguments);
  const c = f.opus; if (!c || c.burst || c.t < c.cfg.fly[0]) return; const o = other(f), pal = golemPal(f), e = Math.min(1, (c.t - c.cfg.fly[0]) / (c.cfg.fly[1] - c.cfg.fly[0])), ee = e * e * (3 - 2 * e);
  for (let i = 0; i < OR_N; i++) { const [sx, sy] = orFlyFrom(c.gx, c.gy, i), an = i / OR_N * Math.PI * 2 + globalT * 0.08 * e, tx = o.x + Math.cos(an) * 46, ty = GROUND - o.y - 20 - (i * 29) % 130;
    orStone(lerp(sx, tx, ee), lerp(sy, ty, ee) - Math.sin(Math.PI * e) * 70, 14 + (i % 3) * 3, an + i, pal, e >= 1); } }; }
{ const base = drawAlchemist; drawAlchemist = function (J, C, o) { const r = base.apply(this, arguments);
  if (OR_ON && !o.tint && !o.flash && o.armor && o.armor !== 'skin' && o.armor > 5) { const pal = GOLEM_PALS[o.alt ? 1 : 0]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; gemGlow([lerp(J.hip[0], J.sh[0], 0.65), lerp(J.hip[1], J.sh[1], 0.65)], pal.core, 8 + Math.sin(globalT * 0.15), globalT); ctx.restore(); }
  return r; }; }
// he stands straight (owner): on his feet the drawn torso never leans more than a few degrees, attacking too (crouching keeps
// its own). Done at the last step, in drawBody, because the attack styling layers add their lean after sigDisplayPose.
let orUpright = false;
{ const base = drawFighter; drawFighter = function (f) {
  orUpright = OR_ON && f && f.key === 'alchemist' && !!f.ch && !f.ch.fused && f.y <= 0 && ['stand', 'walk', 'guard', 'blockstun', 'attack', 'land'].includes(f.state)
    && !(f.state === 'attack' && f.move && f.move.crouch) && !(f.inp && f.inp.down);
  try { return base.apply(this, arguments); } finally { orUpright = false; } }; }
{ const base = drawBody; drawBody = function (key, pose) {
  if (orUpright && pose && key === 'alchemist') arguments[1] = { ...pose, t: clamp(pose.t || 0, -5, 5), c: 0, hd: clamp(pose.hd || 0, -4, 4) };
  return base.apply(this, arguments); }; }
