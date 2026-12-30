'use strict';
/* ================= Kanade: how he fights (1.8.6) =================
   The engine builds his moves from the rows (js/kanade-data.js); this is the last startMove wrapper, so the table KN has the last word:
   - every move plays exactly start-up / active / recovery of its row (first hit on frame su, counted from the press), its key poses, its fixed steps (dx) and its boxes;
   - Feedback is a real shot (18 px a frame, 350 px, 438 in the Concert); the Lullaby's box is the ring that travels; Piano Drop lands on a fixed spot;
   - SLEEP: KN_SLEEP frames, once until they have been knocked down (Lullaby and Rest share it). Any blow wakes them, throws miss them, a super does half to them;
   - REST (← ← + J): a counter that does no damage: the one who strikes it falls asleep, a shot is only wiped out;
   - LIVE CONCERT (P + K, 10 s): on every beat (30F) an opponent within KN_BEAT.r px loses 3 HP, 60 at most, never the last one; Power Chord, Bass Line and Crash reach 25 % further.
   KN_ON = false leaves only the engine's version. */
let KN_ON = true; HF_SKIP.add('kanade'); // (his blows are sounds and his band's, not his fists: the aiming of js/height-fit.js would bend his arm for nothing)
const KN_SLEEP = 75, KN_BEAT = { r: 219, every: 30, dmg: 3, cap: 60 }, KN_LIVE = 1.25, KN_BODY = 58;
const KN_BY = {}; for (const [id, R] of Object.entries(KN)) { R.id = id; KN_BY[R.n] = R; }
const knAsleep = o => !!o && o.state === 'stunned' && o.stunKind === 'sleep';
const knReel = o => !!o && (o.juggle || ['hitstun', 'knock', 'stunned', 'slashed', 'down', 'gbreak'].includes(o.state));
const knOf = m => !m ? null : KN[m.id] || KN_BY[m.label] || null;
/* where the blow k of a move is in this frame: [near, far, low, high] */
function knBox(f, m, R, mf) {
  if (R.ring) { const q = n => KND.eo(clamp((n - R.su) / R.ac, 0, 1)); return [40 + 176 * q(mf - 1), 88 + 176 * q(mf), 34, 122]; }
  if (R.id === 'knDrop') { const s = m.knSpot; return [s - 48, s + 48, 0, 150]; }
  const b = R.box, k = m.knLive; return k ? [b[0], b[1] * KN_LIVE, b[2], b[3]] : b; }
function knFrame(f, o, mf, m, R) {
  const dir = f.kDir = m.knDir; f.facing = dir; f.vx = 0;
  // the step: a fixed way, stopped by the other body, never homing
  const dx = m.knDx; if (dx && mf >= 1) { let v = KND.trk(dx, mf) - KND.trk(dx, mf - 1); const g = (o.x - f.x) * dir; if (o.y < 90 && g > 0) v = Math.min(v, Math.max(0, g - KN_BODY)); if (v > 0) f.x = clamp(f.x + dir * v, WALL_L, WALL_R); }
  const su = m.startup + 1, end = m.startup + m.active, H = m.knHits;
  if (R.sup && !R.air && m.hitCount !== 0 && f.hitConnected && mf < end) { const g = (o.x - f.x) * dir; if (g > 190) f.x = clamp(f.x + dir * Math.min(3, g - 190), WALL_L, WALL_R); } // (a super keeps up with them)
  if (R.air >= 2) knAir(f, o, mf, m, R, su, end);
  let k = -1; for (let i = 0; i < H.length; i++) { const last = i === H.length - 1, to = last ? end : Math.min(H[i] + 7, H[i + 1] - 2); if (mf >= H[i] && mf <= to) k = i; }
  if (H.includes(mf) && !R.shot) sfx(R.w === 'guitar' ? 'slash' : 'swing');
  if (R.shot) { m.hitbox = null; if (mf === su) knShoot(f, m, R); return; }
  if (k < 0) { m.hitbox = null; return; }
  if (f.hitCount < k) f.hitCount = k;
  if (f.hitCount > k) { m.hitbox = null; return; }
  const b = knBox(f, m, R, mf); m.hitbox = [b[0], b[1], b[2], b[3]];
  if (R.sup && o.y - f.y > 20 && (o.state === 'knock' || o.juggle)) { const dy = o.y - f.y; m.hitbox[2] += dy; m.hitbox[3] += dy; }
  m.dmg = m.knDmg[k]; m.lastDmg = m.knDmg[H.length - 1]; m.height = R.h === 'ovh' ? 'mid' : R.h; m.overhead = R.h === 'ovh'; }
/* the air: a technique sinks to the height its blow needs (nobody on the floor is passed over), hangs there for the blow, and lands with the last frame of its recovery */
function knAir(f, o, mf, m, R, su, end) {
  const up = o.y > 12, last = end + m.recovery;
  if (R.air === 3) { const want = up ? clamp(o.y - 10, 40, 190) : 104; if (mf < end) { f.y += clamp((want - f.y) * .3, -14, 9); const g = (o.x - f.x) * m.knDir, d0 = (f.x - m.knX0) * m.knDir; if (mf < end - 8 && g > 110 && d0 < 330) f.x = clamp(f.x + m.knDir * Math.min(14, g - 110), WALL_L, WALL_R); } }
  else if (R.drop) { if (mf < su - 6) f.y = Math.max(f.y, Math.min(f.y + 2, 150)); else if (mf < su + 2) { if (m.knY == null) m.knY = f.y; f.y = Math.max(0, m.knY * (1 - (mf - su + 7) / 7)); } }
  else if (mf <= end) { const want = up ? clamp(o.y - 24, 20, 200) : R.h0; f.y += clamp((want - f.y) / Math.max(1, su - 1 - mf), -16, 9); }
  if (mf > end && !m.kLaunchCut) f.y = Math.max(0, f.y - f.y / Math.max(1, last - mf)); f.vy = 0; }
function knShoot(f, m, R) { const live = f.kAwake > 0, reach = live ? R.shot.live : R.shot.reach; sfx('slash');
  const p = spawnPJ(f, 'knwave', { x: f.x + f.facing * 58, y: 82, vx: f.facing * R.shot.v, life: Math.round((reach - 84) / R.shot.v), r: 26, h: { dmg: m.knDmg[0], stun: 20, bstun: 12, push: 1.2, gdrain: 8, str: 1, label: R.n, height: 'mid', hitstop: 7, chip: true } }); p.knMv = m; m.knShot = p; }
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.key === 'kanade' && f.state === 'attack' ? f.move : null, R = knOf(m); if (!KN_ON || !m || !R || m.knId) return r;
  const o = other(f); m.knId = R.id; m.knX0 = f.x; m.knDir = f.facing; m.knLive = !!(R.live && f.kAwake > 0);
  const base0 = R.low ? 'knCrouch' : f.y > 0 ? 'knJump' : 'knIdle', rest = R.air && !R.drop ? 'knJump' : R.low ? 'knCrouch' : 'knIdle';
  let S = { ...R }; if (m.abOpen) S = { ...R, su: abSu(f) + 1, ac: 15, rc: 40, dx: [[3, 0], [13, 34]] };
  const keys = KND.keysOf(S, base0); keys[keys.length - 1][1] = rest; m.knKeys = keys; m.knR = S; const N = keys;
  m.poseFn = (f2, mf) => { const p = KND.poseAt(N, Math.max(0, mf)); return mf < 4 && f2.prevPose && !m.inString ? KND.lerp(f2.prevPose, p, Math.min(1, (mf + 1) / 4)) : p; };
  if (R.air === 1) { m.dmg = R.d * R.dm; m.startup = S.su - 1; m.active = S.ac; f.pre = 0; m.flPre = 0; if (m.preTotal != null) m.preTotal = 0; m.hitFrom = null; if (typeof flFd === 'function') flFd(f, m); return r; } // (a jump attack keeps the engine's jump and landing)
  f.pre = 0; m.flPre = 0; m.preTotal = 0; m.startup = S.su - 1; m.active = S.ac; m.recovery = S.rc; m.hitFrom = null; m.activeAdd = 0; m.addCut = 1; m.kActExt = 0; m.speedUp = 0; m.stepIn = 0; m.selfMove = true; m.noGuardLag = true; m.guardStalled = true;
  if (R.counter) { m.noFloor = true; m.onFrame = (f2) => { f2.vx = 0; }; if (typeof flFd === 'function') flFd(f, m); return r; }
  m.knHits = S.hits || [S.su]; m.knDmg = (Array.isArray(R.d) ? R.d : [R.d]).map(d => d * (R.dm || 1)); m.multi = m.knHits.length; m.dmg = m.knDmg[0]; m.lastDmg = m.knDmg[m.multi - 1]; m.interval = 1; m.knDx = S.dx; m.hitbox = null; m.crouch = !!R.low;
  if (R.id === 'knDrop') m.knSpot = Math.min(300, Math.max(90, m.knDir > 0 ? WALL_R - f.x : f.x - WALL_L)); // (it never lands outside the stage)
  m.noFloor = true; m.longRange = true; m.blockAdv = m.advBlock = R.g; // (longRange: the engine cuts any other melee box at 220 px)
  const kd = R.p === 'kd', la = R.p === 'launch', bo = R.p === 'bounce'; m.kd = kd; m.launch = la || bo; m.bounce = bo;
  if (!R.sup) { const t = { ...(m.f171t || {}), su: S.su, rec: S.rc, blk: m.abOpen ? -28 : R.g, hit: typeof R.p === 'number' ? R.p : null, ctr: typeof R.p === 'number' ? R.p + 2 : null }; if (t.hit == null) { delete t.hit; delete t.ctr; } m.f171t = t; f.lastF171t = t; }
  if (R.air >= 2) { m.manualY = true; f.vy = 0; }
  m.onFrame = (f2, o2, mf) => knFrame(f2, o2, mf, m, S);
  if (R.id === 'knTom' && f.y > 0) m.kRot = (f2, mf) => mf < 15 ? f2.facing * Math.PI * 2 * KND.eo(clamp((mf - 1) / 13, 0, 1)) : 0; // (a forward somersault over the kit)
  if (R.w === 'guitar' || R.w === 'voice') m.noSmear = true;
  if (typeof flFd === 'function') flFd(f, m); return r; }; }
/* ---- sleep ---- */
function knSleep(d, a) { // (someone in the air drops to the floor instead)
  if (!d || d.ko || d.hp <= 0) return false; if (d.y > 12) { d.move = null; setState(d, 'knock'); d.vy = 0; d.vx = 0; d.juggle = false; return true; }
  if (d.knSlept) { d.move = null; setState(d, 'hitstun'); d.stun = 26; return false; }
  d.move = null; d.vx = 0; d.vy = 0; d.y = 0; setState(d, 'stunned'); d.stunKind = 'sleep'; d.stunT = KN_SLEEP; d.pendingStun = 0; d.stunUsed = true; d.knSlept = true; sfx('heal'); return true; }
{ const base = applyHit; applyHit = function (a, d, h) {
  if (!KN_ON || !a || !d || a === d || !h) return base.apply(this, arguments);
  const am = a.state === 'attack' && a.move, dm = d.state === 'attack' && d.move, grab = !!(h.grab || (am && (am.grab || am.kGrab)));
  if (knAsleep(d)) { if (grab) return null; if ((am && am.super) || h.superHit) d.knHalf = a.serial; }
  if (d.knHalf != null) { if (d.knHalf === a.serial && ((am && am.super) || h.superHit)) h = arguments[2] = { ...h, dmg: Math.max(1, Math.round((h.dmg || 0) / 2)) }; else d.knHalf = null; }
  // Rest: silence answers
  if (dm && dm.knId === 'knRest' && ctrLive(d) && !grab && !(am && (am.kTackle || am.super)) && !h.superHit) {
    paPay(d); d.invul = Math.max(d.invul || 0, 8); dm.active = Math.max(0, d.mf - dm.startup); dm.recovery = 8; game.freeze = Math.max(game.freeze, 8); sfx('sheath');
    parts.push({ type: 'ering', x: d.x, y: GROUND - 6, r: 12, vr: 8, life: 18, max: 18, col: '255,255,255' });
    if (!h.proj) { if (golemCalling && typeof gcBreak === 'function' && gcAt(a) != null) gcBreak(a, d.x, 90); else { if (am) a.hitCount = am.multi || 1; knSleep(a, d); } }
    return 'parry'; }
  const slept = am && am.knId === 'knSing' && d.y <= 12 && !knReel(d), r = base.apply(this, arguments);
  if (slept && r === 'hit' && !d.ko && d.hp > 0) knSleep(d, a) || (d.stun = Math.max(1, am.startup + am.active + am.recovery - a.mf) + 3);
  return r; }; }
{ const base = parryReflect; parryReflect = function (t, p) { const m = t && t.state === 'attack' && t.move; if (KN_ON && m && m.knId === 'knRest' && ctrLive(t)) { p.dead = true; paPay(t); paHold(t); sfx('sheath'); parts.push({ type: 'ering', x: p.x, y: GROUND - (p.y || 80), r: 6, vr: 5, life: 14, max: 14, col: '255,255,255' }); return true; } return base.apply(this, arguments); }; }
/* ---- every frame ---- */
{ const base = update; update = function (f, o, inp) {
  if (KN_ON && f && f.key === 'kanade' && f.y > 0 && inp && inp.btn && inp.down && !inp.sup) arguments[2] = { ...inp, down: false }; // (in the air ↓ changes nothing: never the engine's plain knee or dive)
  const r = base.apply(this, arguments); if (!KN_ON || !f) return r;
  if (f.knSlept && (f.state === 'knock' || f.state === 'down')) f.knSlept = false;
  if (f.key !== 'kanade' || !o) return r;
  const m = f.state === 'attack' ? f.move : null;
  if (f.kAwake > 0) { if (f.knLast == null) { f.knStage = clamp(f.x, WALL_L + 200, WALL_R - 200); f.knDrain = 0; } f.knLast = f.kAwake; const T = 600 - f.kAwake;
    if (T > 0 && T % KN_BEAT.every === 0 && game.phase === 'fight' && !f.ko && !o.ko && o.hp > 1 && Math.abs(o.x - f.x) <= KN_BEAT.r && f.knDrain < KN_BEAT.cap) { const d = Math.min(KN_BEAT.dmg, o.hp - 1); o.hp -= d; f.knDrain += d; parts.push({ type: 'ring', x: o.x, y: GROUND - o.y - 80, r: 14, vr: 3, life: 12, max: 12, col: '47,230,207' }); } }
  else f.knLast = null;
  if (m && R_sup(m) && f.hitConnected && f.mf < m.startup + m.active && f.lastResult === 'hit' && ['hitstun', 'stunned'].includes(o.state) && o.y <= 12) { if (o.state === 'hitstun') o.stun = Math.max(o.stun || 0, (o.st || 0) + 8); } // (held until the last chord)
  for (const p of projs) if (p.type === 'knwave' && p.owner === f && !p.dead && p.knMv && p.h && !p.reflected) { const mv = p.knMv, left = m === mv ? Math.max(0, mv.startup + mv.active + mv.recovery - f.mf) : 0; p.h.stun = left + 3; p.h.bstun = Math.max(2, left - 10); }
  return r; }; }
function R_sup(m) { return !!(m.knId && KN[m.knId].sup); }
{ const base = resetFighter; resetFighter = function (f) { const r = base.apply(this, arguments); if (f) { f.knSlept = false; f.knHalf = null; f.knLast = null; f.knStage = null; f.knDrain = 0; f.knGa = null; } return r; }; }
/* whoever sleeps stands with head and arms hanging, swaying slowly */
{ const base = targetPose; targetPose = function (f) { if (!knAsleep(f)) return base.apply(this, arguments); const p = { ...POSES.knSleep }, w = Math.sin(f.st * .07); p.t += w * 3; p.a1u += w * 4; p.a2u += w * 4; return p; }; }
{ const base = stunFX; stunFX = function (f) { if (knAsleep(f)) return; return base.apply(this, arguments); }; }

/* his jump (drawing pose): knees up on the way up, a rock-star split at the top with the pick hand in the air, feet under him on the way down; he leans the way he travels */
{ const base = targetPose; targetPose = function (f) { if (!KN_ON || !f || f.key !== 'kanade' || f.state !== 'jump') return base.apply(this, arguments);
  const v = f.vy, k = clamp(Math.abs(v) / 11, 0, 1), p = KND.lerp(POSES.knju2, v > 0 ? POSES.knju1 : POSES.knju3, k * k * (3 - 2 * k)); p.t += clamp((f.vx || 0) * f.facing * 2.2, -14, 14); return p; }; }
