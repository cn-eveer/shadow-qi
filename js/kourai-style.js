'use strict';
/* ================= Kourai: how he fights (1.8.6) =================
   The engine builds his moves from the rows (js/kourai-data.js); this is one of the last startMove wrappers, so the table KO has the last word (same way as js/kanade-style.js):
   - every move plays exactly start-up / active / recovery of its row, its key poses, its fixed steps (dx) and its boxes (px from his feet; nothing homes in on the opponent);
   - DRAGON LEAP (← ← + J) jumps up from the floor and rides the dragon down, DRAGON DIVE (in the air ← ← + J) does the same from a jump: 170 px forward, whatever the opponent does;
   - DRAGON EMPEROR (P + K, 10 s): I and K become his own claws and tail (koRake, koLash): shorter, stronger. Everything else stays the dragon's.
   KO_ON = false leaves only the engine's version. */
let KO_ON = true; HF_SKIP.add('kourai'); // (his poses already put the fist, the shin and the dragon where the boxes are)
const KO_BODY = 58, KO_BY = {}; for (const [id, R] of Object.entries(KO)) { R.id = id; if (!KO_BY[R.n]) KO_BY[R.n] = R; }
const koOf = m => !m ? null : KO[m.id] || KO_BY[m.label] || null;
function koFrame(f, o, mf, m, R) {
  const dir = f.kDir = m.koDir; f.facing = dir; f.vx = 0; const dx = R.dx;
  if (dx && mf >= 1) { let v = KND.trk(dx, mf) - KND.trk(dx, mf - 1); const g = (o.x - f.x) * dir; if (o.y < 90 && g > 0) v = Math.min(v, Math.max(0, g - KO_BODY)); if (v > 0) f.x = clamp(f.x + dir * v, WALL_L, WALL_R); } // (a fixed way, stopped by the other body)
  const su = m.startup + 1, end = m.startup + m.active, H = m.koHits;
  if (R.sup && !R.air && f.hitConnected && mf < end) { const g = (o.x - f.x) * dir; if (g > 210) f.x = clamp(f.x + dir * Math.min(3, g - 210), WALL_L, WALL_R); } // (a super keeps up with them)
  if (R.air >= 2 || R.leap) koAir(f, o, mf, m, R, su, end);
  let k = -1; for (let i = 0; i < H.length; i++) { const to = i === H.length - 1 ? end : Math.min(H[i] + 7, H[i + 1] - 2); if (mf >= H[i] && mf <= to) k = i; }
  if (H.includes(mf)) sfx(R.by === 'dragon' ? 'zap' : 'swing');
  if (k < 0 || f.hitCount > k) { m.hitbox = null; return; }
  if (f.hitCount < k) f.hitCount = k;
  const b = R.box; m.hitbox = [b[0], b[1], b[2], b[3]];
  if (R.sup && o.y - f.y > 20 && (o.state === 'knock' || o.juggle)) { const dy = o.y - f.y; m.hitbox[2] += dy; m.hitbox[3] += dy; }
  m.dmg = m.koDmg[k]; m.lastDmg = m.koDmg[H.length - 1]; m.height = R.h === 'ovh' ? 'mid' : R.h; m.overhead = R.h === 'ovh'; }
/* the air: a technique sinks to the height its blow needs (nobody on the floor is passed over), hangs there for the blow, and lands with the last frame of its recovery */
function koAir(f, o, mf, m, R, su, end) {
  const up = o.y > 12, last = end + m.recovery;
  if (R.air === 3) { const want = up ? clamp(o.y - 10, 40, 190) : 104; if (mf < end) { f.y += clamp((want - f.y) * .3, -14, 9); const g = (o.x - f.x) * m.koDir, d0 = (f.x - m.koX0) * m.koDir; if (mf < end - 8 && g > 130 && d0 < 330) f.x = clamp(f.x + m.koDir * Math.min(14, g - 130), WALL_L, WALL_R); } }
  else if (R.drop) { const top = R.leap && R.leap[2];
    if (R.leap && mf < R.leap[1]) f.y = mf <= R.leap[0] ? 0 : top * KND.eo((mf - R.leap[0]) / (R.leap[1] - R.leap[0])); // (the leap)
    else if (mf < su - 6) f.y = Math.max(f.y, Math.min(f.y + 2, 150));
    else if (mf < su + 2) { if (m.koY == null) m.koY = f.y; f.y = Math.max(0, m.koY * (1 - (mf - su + 7) / 7)); } }
  else if (mf <= end) { const want = up ? clamp(o.y - 24, 20, 200) : R.h0; f.y += clamp((want - f.y) / Math.max(1, su - 1 - mf), -16, 9); }
  if (mf > end && !m.kLaunchCut) f.y = Math.max(0, f.y - f.y / Math.max(1, last - mf)); f.vy = 0; }
const koKeys = (R, base) => { if (R.keys) return R.keys.map(([f, p]) => [f, 'ko' + p]);
  const n = R.su + R.ac + R.rc, P = x => 'ko' + x, k = [[0, base]];
  if (R.seq) { k.push([4, P(R.W)], [Math.max(5, R.seq[0][0] - 3), P(R.W)]); let q = null; for (const [f, p] of R.seq) { if (q && f - k[k.length - 1][0] > 3) k.push([f - 3, q]); k.push([f, P(p)]); q = P(p); } k.push([Math.max(k[k.length - 1][0] + 6, R.su + R.ac - 2), q]); }
  else { const w = Math.min(3, R.su - 4); k.push([w, P(R.W)], [Math.max(w + 1, R.su - 3), P(R.W)], [R.su, P(R.S)], [R.su + Math.max(3, R.ac * .8 | 0), P(R.S)]); }
  k.push([Math.max(n, k[k.length - 1][0] + 8), base]); return k; };
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.key === 'kourai' && f.state === 'attack' ? f.move : null; let R = koOf(m); if (!KO_ON || !m || !R || m.koId) return r;
  if (f.kAwake > 0 && f.y <= 0) { const q = R.id === 'koI' ? KO.koRake : R.id === 'koK' ? KO.koLash : null; if (q) { R = q; m.label = R.n; if (f.fd && f.fd.mv === m) f.fd.label = R.n; } } // (transformed: his own claws and tail)
  m.koId = R.id; m.koX0 = f.x; m.koDir = f.facing;
  let S = { ...R }; if (m.abOpen) S = { ...R, su: abSu(f) + 1, ac: 15, rc: 40 };
  const N = koKeys(S, R.low ? 'kocrouch' : f.y > 0 ? 'kojT' : 'koidle'); if (R.air && !R.drop) N[N.length - 1][1] = 'kojF'; m.koR = S;
  m.poseFn = (f2, mf) => { const p = KND.poseAt(N, Math.max(0, mf)); return mf < 4 && f2.prevPose && !m.inString ? KND.lerp(f2.prevPose, p, Math.min(1, (mf + 1) / 4)) : p; };
  if (R.by === 'dragon') m.noSmear = true;
  if (R.air === 1) { m.dmg = R.d * (R.dm || 1); m.hitbox = R.box.slice(); m.startup = S.su - 1; m.active = S.ac; f.pre = 0; m.flPre = 0; if (m.preTotal != null) m.preTotal = 0; m.hitFrom = null; if (typeof flFd === 'function') flFd(f, m); return r; } // (a jump attack keeps the engine's jump and landing)
  f.pre = 0; m.flPre = 0; m.preTotal = 0; m.startup = S.su - 1; m.active = S.ac; m.recovery = S.rc; m.hitFrom = null; m.activeAdd = 0; m.addCut = 1; m.kActExt = 0; m.speedUp = 0; m.stepIn = 0; m.selfMove = true; m.noGuardLag = true; m.guardStalled = true;
  if (R.counter) { m.noFloor = true; m.onFrame = f2 => { f2.vx = 0; }; if (typeof flFd === 'function') flFd(f, m); return r; }
  m.koHits = S.hits || [S.su]; m.koDmg = (Array.isArray(R.d) ? R.d : [R.d]).map(d => d * (R.dm || 1)); m.multi = m.koHits.length; m.dmg = m.koDmg[0]; m.lastDmg = m.koDmg[m.multi - 1]; m.interval = 1; m.hitbox = null; m.crouch = !!R.low;
  m.noFloor = true; m.longRange = true; m.blockAdv = m.advBlock = R.g; // (longRange: the engine cuts any other melee box at 220 px)
  const kd = R.p === 'kd', la = R.p === 'launch', bo = R.p === 'bounce'; m.kd = kd; m.launch = la || bo; m.bounce = bo;
  if (!R.sup && !R.reply) { const t = { ...(m.f171t || {}), su: S.su, rec: S.rc, blk: m.abOpen ? -28 : R.g, hit: typeof R.p === 'number' ? R.p : null, ctr: typeof R.p === 'number' ? R.p + 2 : null }; if (t.hit == null) { delete t.hit; delete t.ctr; } m.f171t = t; f.lastF171t = t; }
  if (R.air >= 2 || R.leap) { m.manualY = true; f.vy = 0; }
  m.onFrame = (f2, o2, mf) => koFrame(f2, o2, mf, m, S);
  if (typeof flFd === 'function') flFd(f, m); return r; }; }
{ const base = update; update = function (f, o, inp) {
  if (!KO_ON || !f || f.key !== 'kourai') return base.apply(this, arguments);
  if (f.y > 0 && inp && inp.btn && inp.down && !inp.sup) arguments[2] = { ...inp, down: false }; // (in the air ↓ changes nothing)
  const y0 = f.y, r = base.apply(this, arguments), m = f.state === 'attack' ? f.move : null;
  if (f.y > 0) { f.koJT = y0 > 0 ? (f.koJT || 0) + 1 : 1; if (y0 <= 0 && f.state === 'jump') f.koHop = { t0: game.frame, x0: f.x, t1: 0 }; } else { if (y0 > 0 && f.koHop && !f.koHop.t1 && ['jump', 'land', 'stand', 'attack', 'walk', 'crouch', 'recover'].includes(f.state)) { f.koHop.t1 = game.frame; f.koHop.x1 = f.x; } if (y0 > 0 && f.koJT > 5 && !['knock', 'down', 'getup', 'hitstun', 'blockstun', 'stunned'].includes(f.state)) f.koLand = [game.frame, f.x]; f.koJT = 0; } // (drawing only: js/kourai-draw.js)
  if (m && m.koId && KO[m.koId].sup && o && f.hitConnected && f.mf < m.startup + m.active && f.lastResult === 'hit' && o.state === 'hitstun' && o.y <= 12) o.stun = Math.max(o.stun || 0, (o.st || 0) + 8); // (held until the last blow)
  return r; }; }
{ const base = resetFighter; resetFighter = function (f) { const r = base.apply(this, arguments); if (f) { f.koHop = null; f.koTail = null; f.koJT = 0; f.koJ = null; } return r; }; }
/* how he stands on guard, dashes, lands and jumps: arms thrown wide at the top, leaning into a jump forward, sitting back on a jump back */
{ const base = targetPose; targetPose = function (f) { if (!KO_ON || !f || f.key !== 'kourai') return base.apply(this, arguments);
  if (f.state === 'guard' || f.state === 'blockstun') return POSES[f.cguard || (f.inp && f.inp.down && f.state === 'guard') ? 'kocguard' : 'koguard'];
  if (f.state === 'land') return POSES.koland; if (f.state === 'dash') return POSES.kodash; if (f.state === 'bdash') return POSES.kobdash;
  if (f.state !== 'jump') return base.apply(this, arguments);
  const v = f.vy, h = (f.vx || 0) * f.facing, a = h > 1 ? 'f' : h < -1 ? 'b' : 'j', k = clamp(Math.abs(v) / 11, 0, 1), top = POSES['ko' + a + 'T']; return KND.lerp(top, v > 0 ? POSES['ko' + a + 'R'] : POSES.kojF, k * k * (3 - 2 * k)); }; }
// Storm Knuckles (1.8.8): once a punch has landed he walks on with the next ones, so all three land from the edge of his reach too (at most 6 px a frame, never closer than 96 px)
{ const base = runMove; runMove = function (f, o) { const r = base.apply(this, arguments), m = f && f.key === 'kourai' && f.state === 'attack' && f.move; if (m && m.id === 'koStorm' && f.hitConnected && f.mf <= m.startup + m.active) { const d = other(f), g = (d.x - f.x) * f.facing; if (g > 96) f.x = clamp(f.x + f.facing * Math.min(6, g - 96), WALL_L, WALL_R); } return r; }; }
