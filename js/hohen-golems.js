'use strict';
/* ================= Hohen: three golem moves (1.7.23, owner approved the table) =================
   → → + J Golem Walk: the golem walks forward slowly (up to 320 px from Hohen) and, if it reaches them, grabs, lifts and slams (130, unguardable;
     jump it or break it). Hohen is free again after 34 frames (14 / 6 / 14).
   → → + I Golem Tackle: it charges shoulder first (about 300 px, knocks down, 70; guardable, -12 for Hohen). On a juggled opponent: the Golem Meteor, as before.
   → → + K Golem Counter: it walks forward with its arms up for 1.5 s; a strike or a shot against it is caught and it swings back (90).
     Lows and throws break its stance.
   One golem at a time (with the guard and the Collapse), no cooldown and no health (owner): it can't be broken, and a new order replaces it. It is a wall while it walks.
   Replaces Stone Lob, Trap Stone and the Comet Lance. Loaded after hohen-armor.js. HW_ON = false: the old three. */
let HW_ON = true;
const HW = { // (dmg: before the damage multipliers; on screen: walk 130, tackle 70, counter 90)
  walk: { speed: 5.5, max: 320, wait: 20, dmg: 113 },
  tackle: { speed: 14, max: 300, wait: 14, dmg: 60, blk: -7 },
  counter: { speed: 3.5, max: 240, wait: 14, dur: 90, dmg: 79, reach: 135 },
};
const HW_SLAM = 87; // (a bounce counts 1.3 times: 130 on screen as before)
const HW_HP = 120, HW_START = 58, HW_W = 34, HW_SIZE = 0.75;
const HW_ID = { alUpStone: 'walk', alGolemTackle: 'tackle', alTrap: 'counter' };
const HW_NAME = { walk: 'Order: Golem Walk', tackle: 'Order: Golem Tackle', counter: 'Order: Golem Counter' };
const hwOwn = f => HW_ON && haOwn(f);
const hwJuggled = o => o.state === 'knock' && o.juggle;
Object.assign(LABEL_JA, { 'Order: Golem Walk': '指示：石人の歩み', 'Order: Golem Tackle': '指示：石人タックル', 'Order: Golem Counter': '指示：石人の返し',
  'Golem Slam': '石人投げ', 'Golem Charge': '石人の突撃', 'Golem Answer': '石人の反撃' });

/* ---- the order he gives ---- */
if (HW_ON) { const smb = specialMoveBase; specialMoveBase = function (id) {
  const k = OR_ON && HW_ID[id]; if (!k) return smb.apply(this, arguments);
  const old = smb.apply(this, arguments);
  return { id, label: HW_NAME[k], startup: 16, active: 15, recovery: 15, wind: 'gAim', pose: 'gAim', noSmear: true, hitbox: null, antiDone: true, selfMove: true, hwKind: k, hwOld: old,
    onFrame: (f, o, mf) => { if (mf === 1 && f.golem && !f.golem.broken && !f.gw) gwStart(f, o, k); } }; }; }
{ const base = startMove; startMove = function (f, mv) {
  if (HW_ON && mv && mv.hwKind === 'tackle' && f.key === 'alchemist' && hwJuggled(other(f))) arguments[1] = mv.hwOld; // (on someone in the air: the Golem Meteor, as before)
  const r = base.apply(this, arguments), m = f && f.move;
  if (!HW_ON || !m || !m.hwKind || f.key !== 'alchemist') return r;
  f.pre = 0; m.flDone = true; m.noFloor = true;
  const t = m.hwKind === 'tackle' ? [HW.tackle.wait, 25, 18] : [14, 6, 14];
  [m.startup, m.active, m.recovery] = t;
  const d = f.fd; if (d && d.mv === m && !d.live && !d.done) { d.su = m.startup + 1; d.act = m.active; d.rec = m.recovery; }
  return r; }; }
{ const base = resolveSpecial; resolveSpecial = function (f, o, inp) {
  const id = base.apply(this, arguments);
  if (hwOwn(f) && (HW_ID[id] || id === 'alShield' || id === 'alFan') && f.gw && f.gw.ph === 'grab') return null; // (only while it is holding someone)
  return id; }; }

/* ---- the golem on its own ---- */
function gwStart(f, o, kind) {
  const d = Math.sign(o.x - f.x) || f.facing;
  f.gw = { kind, d, x: clamp(f.x + d * HW_START, WALL_L, WALL_R), from: f.x, t: 0, hp: HW_HP, ph: 'go', pt: 0, seen: {}, done: false, mv: f.move };
  sfx('draw'); }
function gwEnd(f, broke) {
  const w = f.gw; if (!w) return; f.gw = null; f.hgCd = HG_CD; const pal = golemPal(f);
  if (broke) { sfx('break'); game.shake = Math.max(game.shake, 6); }
  for (let i = 0; i < (broke ? 16 : 8); i++) parts.push({ type: 'spark', x: w.x + rnd(-40, 40), y: GROUND - rnd(10, 150), vx: rnd(-3, 3), vy: rnd(-1, 3), life: 16, max: 16, col: pal.glow }); }
// its blow: resolved as if the golem were the attacker, so its side decides the guard
function gwHit(f, o, w, h) {
  h = { type: 'mid', str: 1, chip: true, proj: false, push: 0.001, bpush: 0.001, lastPush: 0.001, hitstop: 9, height: 'mid', heavy: true, ...h };
  const hu = hurtbox(o, false, false); if (!hu) return null; // (nothing there to hit)
  const sv = [f.x, f.facing, f.vx, f.serial, f.kb, f.move]; f.x = w.x; f.facing = w.d; f.serial = ++serial; f.move = null;
  let res; golemCalling = true;
  try { res = applyHit(f, o, h, Math.sign(o.x - w.x) || w.d, { x0: w.x - 40, x1: w.x + 70, y0: 45, y1: 115 }, hu); }
  finally { golemCalling = false; [f.x, f.facing, f.vx, f.serial, f.kb, f.move] = sv; }
  if (res && o.state !== 'ko') { o.vx = 0; o.kb = 0; }
  return res; }
const hwBody = w => ({ x0: w.x - HW_W - 6, x1: w.x + HW_W + 6, y0: w.y || 0, y1: (w.y || 0) + 165 });
function gwTakes(f, o, w) { // what of theirs touches it this frame: a strike, a throw, a shot
  const box = hwBody(w), m = o.state === 'attack' && o.move;
  if (m && m.hitbox && o.mf > (m.hitFrom != null ? m.hitFrom : m.startup) && o.mf <= m.startup + (m.active || 1) && !w.seen['m' + o.serial]) {
    const fresh = m.dbgBoxMf != null && m.dbgBoxMf >= o.mf - 1, hb = fresh && m.dbgBox ? m.dbgBox : boxOf(o, meleeBox(o, m.hitbox));
    if (hb && overlap(hb, box)) { w.seen['m' + o.serial] = 1;
      return { dmg: Math.round((m.dmg || 25) * (o.ch.dmgMul || 1)), thr: !!(m.grab || m.kGrab || (typeof gdHold === 'function' && gdHold(o))), low: !!(m.grab || m.kGrab) || heightOfLabel(o.key, m.label) === 'low' || hb.y1 <= 60 }; } }
  for (const p of projs) {
    if (p.owner !== o || p.dead || w.seen['p' + p.id] || !(p.h || p.dmg) || !overlap(projBox(p), box)) continue;
    w.seen['p' + p.id] = 1; if (!p.pierce && !p.hold && p.type !== 'beam' && p.type !== 'flame') p.dead = true;
    return { dmg: Math.round(((p.h && p.h.dmg) || p.dmg || 15) * (o.ch.dmgMul || 1)), low: !!(p.h && p.h.low) || projBox(p).y1 <= 40 }; }
  return null; }
const hwGrabbable = o => o.y <= 0 && !(typeof gdHold === 'function' && gdHold(o)) /* (js/guard-dash.js) */ && !(typeof thDucks === 'function' && TH_DUCK && thDucks(o)) && /* (1.8.4: crouching avoids every throw) */ !o.hidden && !(o.invul > 0) && ['stand', 'walk', 'crouch', 'guard', 'attack', 'dash', 'land', 'recover'].includes(o.state) && !(o.move && o.move.noPush);
function gwTick(f, o) {
  const w = f.gw, C = HW[w.kind]; w.t++; w.pt++;
  if (f.ko || f.ch.fused || !f.golem || f.golem.broken) return gwEnd(f, false);
  if (w.y > 0 && !w.air && !(w.ph === 'throw' && w.pt <= HW_TH + 2) && !(w.ph === 'out' && w.pt < 6)) w.y = Math.max(0, w.y - 16);
  if (w.ph === 'throw') return gwThrow(f, o, w);
  if (w.ph === 'out') { if (w.pt > (w.hit && (w.n || 0) < HW_CHAIN ? HW_HITOUT : 18)) gwEnd(f, false); return; }
  if (w.ph === 'charge' || w.ph === 'lunge' || w.ph === 'stomp' || w.ph === 'upper') return gwFollowTick(f, o, w);
  if (w.ph === 'grab') { // held: lifted, then slammed
    const k = w.pt;
    if (k < 26) { o.juggle = false; setState(o, 'hitstun'); o.stun = 40; o.move = null; o.x = clamp(w.x + w.d * 52, WALL_L, WALL_R); o.y = Math.min(70, k * 5); o.vx = o.vy = 0; return; }
    o.y = 0; setState(o, 'stand'); gwHit(f, o, w, { dmg: HW_SLAM, grab: true, launch: true, bounce: true, stun: 30, label: 'Golem Slam', hitstop: 12 }); game.shake = Math.max(game.shake, 9); w.ph = 'out'; w.pt = 0; gwLanded(f, w); return; }
  if (w.ph === 'swing') { // the counter's answer
    if (w.pt === 8) { const dx = (o.x - w.x) * w.d;
      if (dx > -40 && dx < C.reach && o.y < 150 && !['down', 'roll', 'broll', 'getup', 'ko'].includes(o.state)) { if (gwHit(f, o, w, { dmg: C.dmg, launch: true, launchVy: 13, stun: 26, bstun: 18, label: 'Golem Answer' }) === 'hit') { gwLanded(f, w); w.ph = 'out'; w.pt = 0; game.shake = Math.max(game.shake, 5); sfx('heavy'); return; } }
      sfx('heavy'); game.shake = Math.max(game.shake, 5); }
    if (w.pt > 24) { w.ph = 'out'; w.pt = 0; } return; }
  const got = o.ko ? null : gwTakes(f, o, w);
  if (got) {
    if (w.kind === 'counter' && ((typeof PARRY_ALL !== 'undefined' && PARRY_ALL) ? !got.thr : !got.low)) { if ((typeof PARRY_ALL !== 'undefined' && PARRY_ALL) && !w.paPaid) { w.paPaid = true; f.meter = Math.min(f.ch.meterMax || 300, (f.meter || 0) + PA_MP); } w.ph = 'swing'; w.pt = 0; w.d = Math.sign(o.x - w.x) || w.d; sfx('block'); sparks(w.x + w.d * 40, GROUND - 100, 'block'); game.freeze = Math.max(game.freeze, 8); return; }
    game.freeze = Math.max(game.freeze, 4); sfx('block'); sparks(w.x + w.d * HW_W, GROUND - 90, 'block'); }
  if (w.t <= C.wait) return;
  const min = HW_W + pushMin(f, o) / 2, dx = (o.x - w.x) * w.d;
  if (w.kind === 'walk' && !o.ko && dx > -min && dx <= min + 10 && hwGrabbable(o)) { w.ph = 'grab'; w.pt = 0; sfx('heavy'); return; }
  if (w.kind === 'tackle' && !w.done && !o.ko && dx > -min && dx <= min + 20 && o.y < 140) {
    const res = gwHit(f, o, w, { dmg: C.dmg, launch: true, launchVy: 13, stun: 24, bstun: 16, label: 'Golem Charge' });
    if (res) { if (res === 'hit') gwLanded(f, w); w.done = true; w.ph = 'out'; w.pt = 0;
      const m = f.move; if (res === 'block' && m === w.mv) { const left = m.startup + m.active + m.recovery - f.mf; o.stun = o.st + Math.max(4, left + C.blk); } // (guarded: he is left 12 behind)
      return; } }
  const nx = clamp(w.x + w.d * C.speed, WALL_L, WALL_R), far = Math.abs(nx - w.from) > C.max, stuck = nx === w.x, over = w.kind === 'counter' && w.t > C.wait + C.dur;
  if (!far) w.x = nx;
  if (over || (far && w.kind !== 'counter') || (w.kind !== 'counter' && stuck)) { w.ph = 'out'; w.pt = 0; } }
{ const base = update; update = function (f, o, inp) {
  const r = base.apply(this, arguments);
  if (HW_ON && f && f.key === 'alchemist' && f.gw) { if (game.phase === 'fight') gwTick(f, o); else f.gw = null; }
  return r; }; }
{ const base = hgSolid; hgSolid = function (f) { const w = hwOwn(f) && f.gw; if (w && !w.air && !(w.y > 0) && (w.ph === 'go' || w.ph === 'grab' || w.ph === 'swing' || w.ph === 'stomp' || w.ph === 'upper') && w.kind !== 'tackle' && w.t >= 8) return { x: w.x, d: w.d, blow: true }; return base.apply(this, arguments); }; }

/* ---- follow-ups: after any golem order (Walk, Tackle, Counter, the guard, the Collapse) plain U / I / J / K (owner: no → → needed). Two per golem, never the same one twice. ---- */
const hwPress = inp => !!(inp && HW_FUP[inp.btn] && !inp.down && !inp.ff && !inp.bb && !inp.sup && !inp.grab);
const HW_LUNGE = 100, HW_LUNGE_T = 14, HW_STOMP_AT = 14, HW_STOMP_R = 110, HW_BUF = 90, HW_CHAIN = 2;
const HW_UP_AT = 10, HW_UP_R = 100, HW_UP_H = 200;
const HW_FUP = { lp: ['upper', 'Order: Sky Breaker'], hp: ['charge', 'Order: Shoulder Break'], lk: ['lunge', 'Order: Lunge Grab'], hk: ['stomp', 'Order: Quake Stomp'] };
Object.assign(LABEL_JA, { 'Order: Sky Breaker': '指示：天砕き', 'Golem Sky Breaker': '石人の天砕き', 'Order: Shoulder Break': '指示：肩砕き', 'Order: Lunge Grab': '指示：飛び掴み', 'Order: Quake Stomp': '指示：地鳴らし', 'Golem Quake': '石人の地鳴らし', 'Golem Hurl': '石人の投げ落とし' });
const hwWalking = f => hwOwn(f) && f.gw && f.gw.ph === 'go' && f.gw.kind !== 'tackle';
const hwFree = f => f.y <= 0 && ['stand', 'walk', 'crouch', 'guard', 'recover', 'land'].includes(f.state);
const hwOrderMove = f => f.state === 'attack' && f.move && (f.move.hwKind || f.move.gKind === 'collapse' || f.move.id === 'alShield' || f.move.id === 'alFan'); // (an order can be cut straight into the follow-up; his own punches cannot)
// where a follow-up could come from now or soon: the golem that is out, the guard, or the Collapse
const hwStands = (f, a) => a.t <= GOLEM_ACT.collapse.su + GOLEM_ACT.collapse.ac + 4; // (the Collapse golem until it starts turning back into the ring)
function hwSource(f) {
  if (!hwOwn(f) || !(f.hwWin > 0)) return null; // (too late: the window has closed)
  if (f.gw) return (f.gw.n || 0) < HW_CHAIN && (f.gw.ph !== 'go' || f.gw.t > 2) && !(f.gw.ph === 'out' && f.gw.pt > (f.gw.hit ? HW_LATE : 2)) ? 'gw' : null; // (once it starts to fade it is gone: no calling it back)
  if (f.hgW) return 'guard';
  if (f.state === 'attack' && f.move && f.move.id === 'alShield') return 'raise'; // (pressed while he is still calling the wall up: kept)
  const a = f.golem.act; return a && a.kind === 'collapse' ? (hwStands(f, a) ? 'fall' : null) : f.state === 'attack' && f.move && f.move.id === 'alFan' ? 'raise' : null; }
function hwReady(f, src) { // can it start this frame?
  if (src === 'raise') return false;
  if (src === 'guard') return f.hgW.age >= 8;
  if (src === 'fall') { const a = f.golem.act, A = GOLEM_ACT.collapse; return a.t > A.su + A.ac; } // (after the slam has landed)
  const w = f.gw; return (w.ph === 'go' && w.kind !== 'tackle') || w.ph === 'out'; } // (a tackle and a follow-up finish first)
function gwFollow(f, o, btn) {
  const fresh = (x, d, hp) => ({ kind: 'walk', d, x, from: f.x, t: 20, hp, ph: 'go', pt: 0, seen: {}, done: false, mv: null });
  if (!f.gw && f.hgW) { const g = f.hgW; f.gw = fresh(clamp(f.x + g.d * HG_AHEAD, WALL_L, WALL_R), g.d, g.hp); f.hgW = null; } // (the guard leaves its post, with the health it has left)
  else if (!f.gw) { const S = mtState(f, f.golem); f.gw = fresh(clamp(S ? S.x : f.golem.x, WALL_L, WALL_R), f.golem.facing, HW_HP); f.golem.act = null; } // (the golem that just slammed)
  const w = f.gw, [ph, label] = HW_FUP[btn]; w.ph = ph; w.kind = w.kind === 'counter' ? 'counter' : 'walk'; w.pt = 0; w.x0 = w.x; w.d = Math.sign(o.x - w.x) || w.d; w.done = false; w.hit = w.air = false;
  w.n = (w.n || 0) + 1; w.used = { ...(w.used || {}), [btn]: 1 }; sfx('draw');
  if (f.state === 'attack') { f.move = null; setState(f, 'stand'); }
  startMove(f, { id: 'hwFollow', label, startup: 16, active: 15, recovery: 15, wind: 'gAim', pose: 'gAim', noSmear: true, hitbox: null, antiDone: true, selfMove: true, hwKind: 'fup' }); }
const HW_LATE = 16, HW_HITOUT = 34, HW_TH = 8, HW_TF = 12, HW_THX = 260, HW_THD = 120;
// on someone in the air the golem leaps to them (at most HW_AX px along and HW_AY px up from where it stands) and does the same follow-up there:
// U lifts them again, I rams and K stamps them into the floor (bounce), J catches them and hurls them down in front of Hohen (bounce)
const HW_AX = 150, HW_AY = 240, HW_AT = 8, HW_AN = 26, hwAOff = w => w.ph === 'stomp' ? -60 : 40; // (their feet over the golem's: the stomp comes from above)
function gwAirTick(f, o, w, min, done) {
  if (o.ko || !hwJuggled(o)) return done();
  w.x = clamp(clamp(w.x + clamp(o.x - w.d * 40 - w.x, -12, 12), w.x0 - HW_AX, w.x0 + HW_AX), WALL_L, WALL_R);
  w.y = clamp((w.y || 0) + clamp(o.y - hwAOff(w) - (w.y || 0), -18, 18), 0, w.ph === 'stomp' ? HW_AY + 70 : HW_AY);
  if (w.pt < HW_AT) return;
  if (Math.abs(o.x - w.x) <= min + 20 && Math.abs(o.y - hwAOff(w) - w.y) <= 50) {
    if (w.ph === 'lunge') { w.ph = 'throw'; w.pt = 0; w.air = false; w.done = true; sfx('heavy'); return; }
    const up = w.ph === 'upper', H = up ? { dmg: 39, launch: true, launchVy: 13, label: 'Golem Sky Breaker' } : w.ph === 'charge' ? { dmg: 40, launch: true, bounce: true, label: 'Golem Charge' } : { dmg: 33, launch: true, bounce: true, label: 'Golem Quake' };
    if (gwHit(f, o, w, { stun: 22, bstun: 14, ...H })) { if (!up && o.state === 'knock' && o.kRefuseT !== game.frame) { o.vy = -18; o.bounceOnLand = o.mBounced = o.kSkipLandB = true; } // (straight down; they bounce off the floor)
      gwLanded(f, w); sfx('heavy'); done(); } return; }
  if (w.pt > HW_AN) done(); }
function gwLanded(f, w) { // a blow of the golem's that hit: the next follow-up may come, and Hohen's own gesture ends soon (as with every launcher)
  w.hit = true; w.last = w.ph; const m = f.state === 'attack' && f.move; if (m && m.hwKind && !m.kLaunchCut) { m.kLaunchCut = true; const mf = Math.max(f.mf, 1); if (mf <= m.startup) m.startup = mf; m.active = Math.max(0, mf - m.startup); m.recovery = KLAUNCH_REC; } }
function gwThrow(f, o, w) { // caught in the air: swung round and hurled down in front of Hohen
  const k = w.pt; o.vx = o.vy = 0; if (o.state !== 'knock') setState(o, 'knock'); o.juggle = true;
  if (k === 1) { w.ox = o.x; w.oy = o.y; w.hy = Math.max(w.oy, 90); const s = Math.sign(w.x - f.x) || 1, to = f.x + s * HW_THD; w.tx = clamp(clamp(to, o.x - HW_THX, o.x + HW_THX), WALL_L, WALL_R); }
  if (k <= HW_TH) { o.x = lerp(w.ox, w.x, k / HW_TH); o.y = lerp(w.oy, w.hy, k / HW_TH); w.sx = o.x; return; }
  const q = (k - HW_TH) / HW_TF; o.x = lerp(w.sx, w.tx, q); o.y = Math.max(1, lerp(w.hy, 0, q * q));
  if (q >= 1) { gwHit(f, o, w, { dmg: 46, launch: true, bounce: true, stun: 30, label: 'Golem Hurl', hitstop: 10 }); gwLanded(f, w); w.ph = 'out'; w.pt = 0; } }
function gwFollowTick(f, o, w) {
  const got = o.ko ? null : gwTakes(f, o, w);
  if (got) { game.freeze = Math.max(game.freeze, 4); sfx('block'); sparks(w.x + w.d * HW_W, GROUND - 90, 'block'); }
  const min = HW_W + pushMin(f, o) / 2, dx = (o.x - w.x) * w.d, done = () => { w.ph = 'out'; w.pt = 0; w.air = false; };
  if (w.pt === 1) w.air = !o.ko && hwJuggled(o);
  if (w.air) return gwAirTick(f, o, w, min, done);
  let res;
  if (w.ph === 'upper') { // Sky Breaker: a rising uppercut, the answer to a jump
    if (w.pt >= HW_UP_AT && w.pt < HW_UP_AT + 10 && !w.done && !o.ko && dx > -40 && dx <= HW_UP_R && o.y < HW_UP_H && !['down', 'roll', 'broll', 'getup'].includes(o.state)
        && (res = gwHit(f, o, w, { dmg: 39, launch: true, launchVy: 13, stun: 22, bstun: 14, label: 'Golem Sky Breaker' }))) { w.done = true; if (res === 'hit') { gwLanded(f, w); return done(); } }
    if (w.pt === HW_UP_AT) { sfx('heavy'); game.shake = Math.max(game.shake, 4); parts.push({ type: 'ring', x: w.x + w.d * 40, y: GROUND - 150, r: 10, vr: 6, life: 12, max: 12, col: '255,220,140' }); }
    if (w.pt > HW_UP_AT + 18) done(); return; }
  if (w.ph === 'charge') { // Shoulder Break: about 150 px, knocks down, guardable
    if (!o.ko && dx > -min && dx <= min + 20 && o.y < 140 && (res = gwHit(f, o, w, { dmg: 52, launch: true, launchVy: 13, stun: 22, bstun: 14, label: 'Golem Charge' }))) { if (res === 'hit') gwLanded(f, w); return done(); }
    const nx = clamp(w.x + w.d * 12, WALL_L, WALL_R), stop = Math.abs(nx - w.x0) > 150 || nx === w.x; if (stop) return done(); w.x = nx; return; }
  if (w.ph === 'lunge') { // Lunge Grab: leaps the last 100 px and grabs what stands there
    w.x = clamp(w.x0 + w.d * HW_LUNGE * clamp(w.pt / HW_LUNGE_T, 0, 1), WALL_L, WALL_R);
    const near = !o.ko && Math.abs(o.x - w.x) <= min + 20 && hwGrabbable(o);
    if (near && w.pt >= 8) { w.d = Math.sign(o.x - w.x) || w.d; w.ph = 'grab'; w.pt = 0; w.done = true; sfx('heavy'); return; }
    if (w.pt >= HW_LUNGE_T + 4) return done(); return; }
  if (w.pt === HW_STOMP_AT) { // Quake Stomp: a low around its feet that launches them
    game.shake = Math.max(game.shake, 8); sfx('heavy'); parts.push({ type: 'ring', x: w.x, y: GROUND - 6, r: 14, vr: 9, life: 12, max: 12, col: '255,200,120' });
    if (!o.ko && Math.abs(o.x - w.x) <= HW_STOMP_R && o.y < 8 && !['down', 'roll', 'broll', 'getup'].includes(o.state) && gwHit(f, o, w, { dmg: 43, low: true, height: 'low', launch: true, launchVy: 12, stun: 22, bstun: 14, label: 'Golem Quake' }) === 'hit') { gwLanded(f, w); return done(); } }
  if (w.pt > HW_STOMP_AT + 14) done(); }
{ const base = update; update = function (f, o, inp) {
  if (HW_ON && f && f.key === 'alchemist' && inp) {
    const src = hwSource(f), used = f.gw && f.gw.used || {};
    if (src && hwPress(inp) && !used[inp.btn]) { f.hwBuf = { btn: inp.btn, t: HW_BUF }; arguments[2] = inp = { ...inp, btn: null, ff: false }; }
    else if (src && hwPress(inp) && f.gw && (f.gw.hit || f.gw.ph === 'throw' || ['upper', 'charge', 'lunge', 'stomp'].includes(f.gw.ph))) arguments[2] = inp = { ...inp, btn: null }; // (the same follow-up tapped twice: ignored while another one is still open, so it does not turn into his own jab and drop the combo)
    const B = f.hwBuf;
    if (B) { if (!src || (f.gw && f.gw.used && f.gw.used[B.btn])) f.hwBuf = null; // (the golem is gone: a held press goes with it)
      else if (hwReady(f, src) && (hwFree(f) || hwOrderMove(f)) && game.phase === 'fight') { f.hwBuf = null; gwFollow(f, o, B.btn); arguments[2] = inp = { ...inp, btn: null, ff: false }; }
      if (f.hwBuf && --f.hwBuf.t <= 0) f.hwBuf = null; } }
  return base.apply(this, arguments); }; }

/* ---- the CPU uses them ---- */
{ const base = hohenPlan; hohenPlan = function (f, o, dist, r) {
  if ((f.hwWin > 0 && ((hwWalking(f) && f.gw.t > 16) || (hwOwn(f) && !f.gw && f.hgW && f.hgW.age > 16))) && o.y > 40 && Math.abs(o.x - (f.gw ? f.gw.x : f.x)) < 140) return { btn: 'lp' };
  if (f.hwWin > 0 && ((hwWalking(f) && f.gw.t > 16) || (hwOwn(f) && !f.gw && f.hgW && f.hgW.age > 16)) && r < 0.25) { const g = Math.abs(o.x - (f.gw ? f.gw.x : f.x + f.hgW.d * HG_AHEAD));
    if (g < HW_STOMP_R && r < 0.1) return { btn: 'hk' }; if (g < 180) return { btn: r < 0.18 ? 'lk' : 'hp' }; }
  if (hwOwn(f) && !f.gw && !f.hgW && !(f.hgCd > 0) && dist > 180 && dist < 340) {
    if (o.state === 'attack' && r < 0.3) return { btn: 'hk', ff: true };
    if (o.state === 'guard' || r < 0.2) return { btn: 'lk', ff: true };
    if (r < 0.34) return { btn: 'hp', ff: true }; }
  return base.apply(this, arguments); }; }

/* ---- drawing: the stones build the golem where it is ---- */
{ const base = orDrawRing; orDrawRing = function (f, g, front) { if (hwOwn(f) && f.gw) return; return base.apply(this, arguments); }; }
function gwDraw(f) {
  const w = f.gw, g = f.golem, pal = golemPal(f), made = clamp(w.t / 8, 0, 1) * (w.ph === 'out' ? clamp(1 - (w.pt - (w.hit && (w.n || 0) < HW_CHAIN ? HW_HITOUT - 18 : 0)) / 18, 0, 1) : 1), solid = clamp((made - 0.4) / 0.6, 0, 1);
  let kind = 'hp', t = 4, lift = 0;
  if (w.kind === 'tackle') { kind = 'tackle'; t = w.t <= HW.tackle.wait ? Math.min(12, w.t) : 18; }
  else if (w.kind === 'counter') { kind = w.ph === 'swing' ? 'pound' : 'shield'; t = w.ph === 'swing' ? Math.min(14, w.pt + 4) : 14; }
  else if (w.ph === 'grab') { kind = 'hp'; t = 18; }
  if (w.ph === 'charge') { kind = 'tackle'; t = 18; }
  else if (w.ph === 'upper') { kind = 'upper'; t = w.pt < HW_UP_AT ? Math.min(12, w.pt) : 18; lift = w.pt >= HW_UP_AT ? Math.max(0, 30 - (w.pt - HW_UP_AT) * 2) : 0; }
  else if (w.ph === 'lunge') { kind = 'hp'; t = 16; lift = Math.sin(clamp(w.pt / HW_LUNGE_T, 0, 1) * Math.PI) * 46; }
  else if (w.ph === 'stomp') { kind = 'pound'; t = w.pt < HW_STOMP_AT ? Math.min(10, w.pt) : 12; }
  if (w.ph === 'go' && w.kind !== 'tackle' && w.t > HW[w.kind].wait) lift = Math.abs(Math.sin(w.t * 0.22)) * 5; // (its steps)
  if (w.kind === 'walk' && w.ph === 'out' && w.done) kind = 'pound';
  if (w.ph === 'throw') { kind = w.pt <= HW_TH + 3 ? 'upper' : 'pound'; t = w.pt <= HW_TH + 3 ? 18 : 14; }
  if (w.ph === 'out' && w.hit && w.pt < 14 && w.last) { kind = { upper: 'upper', charge: 'tackle', stomp: 'pound', throw: 'pound', swing: 'pound', go: 'tackle' }[w.last] || kind; t = kind === 'pound' ? 14 : 18; } // (the blow is held a moment on the hit)
  lift += w.y || 0;
  if (solid > 0) mtBody(f, { facing: w.d, vy: 0 }, kind, t, w.x, lift, HW_SIZE, solid, 0);
  if (solid < 1) { ctx.save(); ctx.globalAlpha *= 1 - solid; const e = made * made * (3 - 2 * made);
    for (let i = 0; i < OR_N; i++) { const [rx, ry, rs, rot] = orSlot(g, i, 0), [px, py] = MT_PTS[i]; orStone(lerp(rx, w.x + w.d * px * HW_SIZE, e), lerp(ry, GROUND - py * HW_SIZE, e), lerp(rs, 19 * HW_SIZE, e), lerp(rot, i * 0.4, e), pal, true); }
    ctx.restore(); }
} // (no health bar: it has no health)
// his order is one plain pointing gesture: none of the old throw shapes
const hwOrdering = f => hwOwn(f) && f.state === 'attack' && f.move && f.move.hwKind;
{ const base = orGesture; orGesture = function (f) { return hwOrdering(f) ? null : base.apply(this, arguments); }; }
{ const base = drawGolemFront; drawGolemFront = function (f) {
  const st = OR_STYLE; let r; if (hwOrdering(f)) OR_STYLE = '';
  try { r = base.apply(this, arguments); } finally { OR_STYLE = st; }
  if (hwOwn(f) && f.gw && !orKod(f)) gwDraw(f); return r; }; }

/* ---- while the golem is out, the stones are in the golem (owner: no stone armour on his attacks, no other stone attack) ----
   His punches and kicks are bare-handed: no armour, no stone gauntlet, limb reach. No stone-arm grab, Elbow Drive, Orbit Counter, supers or power-up.
   "Out": the guard, a walking / charging golem, or a Comet / Collapse golem still standing (not the Meteor inside a juggle). */
const HW_BARE_X = 60, HW_BARE_BACK = 30, HW_BARE_Y = 165; // (where his own fist and foot are drawn)
const hwBare = f => hwOwn(f) && !!((f.gw && !(f.gw.ph === 'out' && f.gw.hit && (f.gw.n || 0) >= HW_CHAIN && f.gw.pt > 6)) || // (after the last follow-up has hit, the stones are his again)
  f.hgW || (f.golem.act && (f.golem.act.kind === 'tackle' || f.golem.act.kind === 'collapse')));
const HW_STONE_SP = /^(alElbow|alBedrock|alOrbitBurst|alOpus|alOpusMax|alFuse)$/;
{ const base = hasArmor; hasArmor = function (f) { return hwBare(f) && haAct(f) && f.state === 'attack' ? false : base.apply(this, arguments); }; }
{ const base = resolveSpecial; resolveSpecial = function (f, o, inp) { const id = base.apply(this, arguments); return id && HW_STONE_SP.test(id) && hwBare(f) ? null : id; }; }
{ const base = update; update = function (f, o, inp) { // (no stone-arm grab while the golem is out; a plain I still punches)
  if (f && f.key === 'alchemist' && inp && inp.btn === 'hp' && f.orWantGrab && !inp.down && !inp.ff && !inp.bb && !inp.sup && hwBare(f) && !(hwPress(inp) && hwSource(f) && !(f.gw && f.gw.used && f.gw.used.hp))) arguments[2] = inp = { ...inp, btn: null }; // (a follow-up press is kept)
  return base.apply(this, arguments); }; }
// a bare blow ends at his own fist or foot
{ const base = orBoxes; orBoxes = function (g, a, A) {
  const B = base.apply(this, arguments), f = fighters.find(q => q.golem === g);
  if (!B || !f || !hwBare(f) || !HA_MELEE.has(a.kind)) return B;
  const d = f.facing, lo = f.x - (d > 0 ? HW_BARE_BACK : HW_BARE_X), hi = f.x + (d > 0 ? HW_BARE_X : HW_BARE_BACK), top = (f.y || 0) + HW_BARE_Y;
  return B.map(b => ({ ...b, x0: Math.max(b.x0, lo), x1: Math.min(b.x1, hi), y1: Math.min(b.y1, top) })).filter(b => b.x1 - b.x0 > 8 && b.y1 - b.y0 > 8).map(b => ({ ...b, cx: (b.x0 + b.x1) / 2, cy: (b.y0 + b.y1) / 2 })); }; }
// ...and is drawn bare: no armour on his body, no stones on the limb
{ const base = drawFighter; drawFighter = function (f) {
  if (!hwBare(f)) return base.apply(this, arguments);
  const r = haRamp; haRamp = () => 0; try { return base.apply(this, arguments); } finally { haRamp = r; } }; }
{ const base = drawGolemFront; drawGolemFront = function (f) {
  if (!hwBare(f)) return base.apply(this, arguments);
  const r = haRamp; haRamp = () => 0; try { return base.apply(this, arguments); } finally { haRamp = r; } }; }

/* ---- no health and no waiting (owner): the golem is never broken, a new order takes the place of the one that is out ---- */
const HW_ORDERS = new Set(['alShield', 'alFan', 'alGolemTackle', 'alUpStone', 'alTrap']);
{ const base = startMove; startMove = function (f, mv) {
  if (HW_ON && mv && HW_ORDERS.has(mv.id) && f.key === 'alchemist' && f.golem) { f.gw = null; f.hgW = null; f.golem.act = null; f.golem.queue = null; f.hwBuf = null; }
  return base.apply(this, arguments); }; }
{ const base = golemBreak; golemBreak = function (f) { if (OR_ON && f.key === 'alchemist') return; return base.apply(this, arguments); }; }
{ const base = update; update = function (f, o, inp) { // (after his supers the stones are back at once)
  const g = f && f.key === 'alchemist' && f.golem; if (OR_ON && g && g.broken && !g.hidden && g.brokenT > 1) g.brokenT = 1;
  return base.apply(this, arguments); }; }
{ const base = golemDamage; golemDamage = function (f) { if (OR_ON && f.key === 'alchemist') return; return base.apply(this, arguments); }; }

/* ---- the follow-up window (owner: "it can follow up very late, make sure there's a limit"): while he gives the order or the follow-up, and HW_WIN frames after he recovers ---- */
const HW_WIN = 20;
{ const base = update; update = function (f, o, inp) {
  if (HW_ON && f && f.key === 'alchemist') {
    if (f.state === 'attack' && f.move && (HW_ORDERS.has(f.move.id) || f.move.id === 'hwFollow')) f.hwWin = HW_WIN + 1;
    else if (f.gw && (f.gw.ph === 'grab' || f.gw.ph === 'throw' || f.gw.ph === 'swing' || f.gw.hit) && f.state !== 'attack') f.hwWin = HW_WIN + 1;
    else if (f.hwWin > 0 && (f.state !== 'attack')) f.hwWin--; else if (f.hwWin > 0) f.hwWin = 0; } // (another attack of his own closes it)
  return base.apply(this, arguments); }; }
