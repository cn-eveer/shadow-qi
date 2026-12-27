'use strict';
/* ================= who beats whom (1.8.4, owner; council) =================
   (1) JUMP OVER A DASH: a blow of a ground dash (Guard Dash, every → → / ← ← technique that runs along the floor) misses a jumper whose feet are PR_FEET px or
       more off the floor, or who is already past the dasher. Anti-airs, leaps and rising blows still hit them; a juggled opponent is hit as before.
   (2) ARMOR = ONE HIT, for everyone and every armored move: the second hit (also of the same multi-hit attack) breaks it, with stone-chip sparks.
       (Mirai's air attacks still count as one hit per attack: js/owner-tune.js.)
   (3) LOW beats 上段 and 中段: a grounded strike that is not low does nothing to someone whose own LOW comes out within PR_WIN frames or is out already and in reach: the
       low goes under it and hits. A low also goes through armor. Not covered: jump attacks, shots, throws, supers, parries; an INVINCIBLE start-up (Tetsu) stays invincible.
       LOW against LOW: both are cancelled without damage and both bounce back (state 'lowclash', PR_REC frames, free on the same frame; at the wall the other one goes further).
   (4) Hohen is hit: his golem falls apart and goes back to his ring at once (whoever it holds is let go).
   Loaded after every other applyHit / hasArmor wrapper. PR_ON = false to measure without it. */
let PR_ON = true;
const PR_FEET = 40, PR_WIN = 6, PR_OUT = 12, PR_REC = 20, PR_BACK = 56, PR_FREEZE = 7;
const PR_DASH = new Set(['shoulder', 'qiSweep', 'tornado', 'swordSlash', 'vanishSlide', 'alElbow', 'alDesperate', 'mlCutting', 'mlLowPass', 'mlStraight', 'mlCharge']);
const PR_RISE = new Set(['mCloudUpper', 'kgRise', 'kgWheel', 'mrMill']); // (their blow is drawn going up: it still catches a jumper)
function prDash(mv) {
  if (!mv || mv.super || mv.normal || mv.inString || mv.grab || mv.kGrab || PR_RISE.has(mv.id)) return false;
  return !!(mv.kTackle || PR_DASH.has(mv.id) || (mv.kSeq && ['dash', 'step', 'backstep'].includes(mv.kSeq.go))); }
const prJumper = d => d.y > 6 && (d.state === 'jump' || d.state === 'attack') && !d.juggle && !d.kJug;
const prLow = (key, mv, h) => { const c = heightOfLabel(key, (h && h.label) || (mv && mv.label)); return c ? c === 'low' : !!(h ? h.low : mv && mv.low); }; // (the label the player reads decides; the engine's own flag only where there is none)
const prStrike = m => !!m && (!!m.hitbox || !!(m.gKind && GOLEM_ACT[m.gKind])); // (Hohen's blows are his stones': no box on the move itself)
// d's own low: is it about to come out, or out and in reach of `a`?
function prLowOut(d, a) {
  const m = d.state === 'attack' && d.move; if (!prStrike(m) || d.y > 12 || d.key === 'gunman' || m.super || m.parry || m.grab || m.kGrab || d.hitConnected || !prLow(d.key, m)) return false;
  const st = m.hitFrom != null ? Math.min(m.hitFrom, m.startup) : m.startup, to = st - d.mf + (d.pre || 0);
  if (to > PR_WIN || -to > PR_OUT || d.mf > m.startup + (m.active || 0)) return false;
  const run = m.kSeq && ['dash', 'step'].includes(m.kSeq.go) ? 14 * Math.max(0, to) : 0;
  return Math.abs(a.x - d.x) <= (m.gKind ? 110 : Array.isArray(m.hitbox) ? m.hitbox[1] : 90) * (d.ch.scale || 1) + 45 + run; }
/* ---- low v low ---- */
function prClash(a, d) {
  const s = Math.sign(d.x - a.x) || a.facing, cx = (a.x + d.x) / 2, cy = GROUND - 26;
  const room = (f, k) => k < 0 ? f.x - WALL_L : WALL_R - f.x, ra = Math.min(PR_BACK, room(a, -s)), rd = Math.min(PR_BACK, room(d, s));
  for (const [f, k, own, oth] of [[a, -s, ra, rd], [d, s, rd, ra]]) {
    if (f.golem) f.golem.act = f.golem.queue = null;
    f.move = null; f.recBuf = null; f.chainQ = null; f.pre = 0; f.hidden = false; f.shadowRun = false; f.vx = f.kb = 0; f.y = 0; f.vy = 0; f.facing = -k;
    setState(f, 'lowclash'); f.lcK = k; f.lcD = Math.min(own + (PR_BACK - oth), room(f, k)); f.lcN = 0; }
  parts.push({ type: 'slashx', x: cx, y: cy, r: 46, vr: 1, rot: 0, life: 14, max: 14, col: '255,240,170' });
  parts.push({ type: 'ering', x: cx, y: GROUND - 4, r: 12, vr: 6, life: 14, max: 14, col: '255,235,180' });
  sparks(cx, cy, 'clash'); sparks(cx, cy, 'clash'); dustAt(cx, true); sfx('block'); sfx('kick'); game.freeze = Math.max(game.freeze || 0, PR_FREEZE); game.shake = Math.max(game.shake, 4); }
{ const base = update; update = function (f, o, inp) {
  if (!f || f.state !== 'lowclash') return base.apply(this, arguments);
  const n = ++f.lcN, e = t => 1 - (1 - t) * (1 - t);
  const r = base.call(this, f, o, { ...inp, btn: null, sup: false, grab: false, ff: false, bb: false, up: false, h: 0 });
  if (f.state !== 'lowclash') return r; // (hit out of it)
  f.vx = 0; f.x = clamp(f.x + f.lcK * f.lcD * (e(Math.min(1, n / 13)) - e(Math.min(1, (n - 1) / 13))), WALL_L, WALL_R);
  f.y = n < 11 ? 16 * Math.sin(Math.PI * n / 11) : 0; f.vy = 0;
  if (n === 11 || n === 14) dustAt(f.x, n === 11);
  if (n >= PR_REC) { f.y = 0; setState(f, inp && inp.down ? 'crouch' : 'stand'); f.atkCD = 0; }
  return r; }; }
const PR_POSE = { // knocked back off the shin: the struck leg flies up, the body tips away, arms thrown out (never over the face) -> lands on the back foot -> settles
  up: { t: -24, hd: 16, a1u: 72, a1l: 98, a2u: -72, a2l: -40, l1u: 74, l1l: 40, l2u: -12, l2l: -44 },
  land: { t: 14, hd: -4, a1u: 48, a1l: 86, a2u: -58, a2l: -20, l1u: 46, l1l: 2, l2u: -26, l2l: -62 } };
function prPose(f) {
  const n = f.lcN || 0, from = f.lcP0 || POSES.crouch, U = { ...from, ...PR_POSE.up }, D = { ...from, ...PR_POSE.land };
  return n <= 2 ? lerpPose(from, U, (n + 1) / 3) : n < 9 ? U : n < 13 ? lerpPose(U, D, ease((n - 9) / 4)) : D; }
{ const base = updatePose; updatePose = function (f) {
  if (f && f.state !== 'lowclash') { f.lcP0 = null; return base.apply(this, arguments); }
  if (!f.lcP0) f.lcP0 = { ...(f.pose || POSES.crouch) };
  const r = base.apply(this, arguments); f.pose = prPose(f); f.hipUp = hipFor(f.pose); f.animDX = 0; return r; }; }
{ const base = sigDisplayPose; sigDisplayPose = function (f) { return f && f.state === 'lowclash' ? f.pose : base.apply(this, arguments); }; }
/* ---- armor: one hit ---- */
let PR_THRU = false; // (the blow being resolved is a low: armor does not stop it)
{ const base = hasArmor; hasArmor = function (f) {
  if (PR_ON && f && ((f.armorHits || 0) >= 1 || (PR_THRU && !(f.key === 'brawler' && f.move && f.mf <= f.move.startup)))) return false;
  return base.apply(this, arguments); }; }
const prDashArm = d => !PR_ON || (!PR_THRU && !(d.kdArmT != null && game.frame - d.kdArmT <= d.st)); // (the kappa's walking dash: one hit per dash, see hits.js)
function prShatter(d) {
  for (let i = 0; i < 9; i++) parts.push({ type: 'hex', x: d.x + rnd(-24, 24), y: GROUND - d.y - rnd(50, 120), vx: rnd(-5, 5), vy: rnd(-5, 1), r: rnd(4, 9), vr: -0.2, life: 16, max: 16, col: '255,240,200', rot: R() * 3 });
  sfx('break'); }
/* ---- the rules at the moment a blow touches ---- */
{ const base = applyHit; applyHit = function (a, d, h) {
  if (!PR_ON || !a || !d || !h || a === d) return base.apply(this, arguments);
  const mv = a.state === 'attack' && a.move, sup = h.superHit || (mv && mv.super), thr = h.grab || (mv && (mv.grab || mv.kGrab)), low = prLow(a.key, mv, h);
  if (!h.proj && !sup && prJumper(d) && (prDash(mv) || h.label === 'Golem Charge') && (d.y >= PR_FEET || (mv && (d.x - a.x) * a.facing < 0))) return null; // (1)
  if (!h.proj && !sup && !thr && mv && a.y <= 12 && prStrike(mv) && prLowOut(d, a)) { // (3)
    if (!low) return null;
    if (a.key !== 'gunman' && prLowOut({ ...a, hitConnected: false }, d)) { prClash(a, d); return null; } }
  const worn = d.state === 'attack' && (d.armorHits || 0) >= 1, was = PR_THRU; PR_THRU = low && !sup;
  let r; try { r = base.apply(this, arguments); } finally { PR_THRU = was; }
  if (r === 'armor') { if (d.state === 'dash') d.kdArmT = game.frame; else if (!(a.key === 'mirai' && a.y > 0)) d.armorHits = Math.max(1, d.armorHits || 0); }
  else if (r === 'hit' && worn) prShatter(d);
  return r; }; }
/* ---- Hohen is hit: the golem goes back ---- */
const PR_REEL = new Set(['hitstun', 'knock', 'down', 'getup', 'gbreak', 'stunned', 'slashed', 'caught', 'ko']);
function prGolemHome(f, o) {
  const w = f.gw, g = f.golem; let x = null, d = f.facing;
  if (w && w.gone) return;
  if (w) { x = w.x; d = w.d;
    if ((w.ph === 'grab' || w.ph === 'throw') && o && !o.ko) { if (o.y > 0) { setState(o, 'jump'); o.airAttacked = true; o.juggle = false; o.vx = 0; o.vy = 0; } /* (they land on their feet) */  else { o.stun = o.st + 6; } } } // (let go)
  else if (f.hgW) { x = f.x + f.hgW.d * HG_AHEAD; d = f.hgW.d; }
  else if (g && g.act && (g.act.kind === 'collapse' || g.act.kind === 'tackle')) { const S = mtState(f, g); x = S ? S.x : g.x; d = g.facing; g.act = null; }
  f.hgW = null; f.hwBuf = null; f.hwWin = 0; if (g) g.queue = null;
  if (x == null) return;
  f.gw = { kind: 'walk', d, x: clamp(x, WALL_L, WALL_R), from: f.x, t: 30, hp: 1, ph: 'out', pt: 6, seen: {}, done: false, mv: null, y: w ? w.y || 0 : 0, n: 9, gone: true };
  sfx('break'); for (let i = 0; i < 10; i++) parts.push({ type: 'spark', x: x + rnd(-36, 36), y: GROUND - rnd(20, 140), vx: rnd(-4, 4), vy: rnd(-3, 2), life: 14, max: 14, col: golemPal(f).glow }); }
{ const base = update; update = function (f, o) {
  if (PR_ON && f && f.key === 'alchemist' && (PR_REEL.has(f.state) || f.ko) && (f.gw || f.hgW || (f.golem && f.golem.act))) prGolemHome(f, o);
  return base.apply(this, arguments); }; }
