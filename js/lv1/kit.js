'use strict';
/* Lv1 ATTACKS (1 bar, the O button): candidates to replace the passive power-up of seven fighters (owner, 1.8.7: 'a normal attack like super Lv2 / Lv3 ... at least 3 for each ... a bit higher than the throw ... results to juggle').
   js/lv1/game.js puts the picked one on the O button; tools/lv1/lab.js loads a fighter's other candidates for the videos.
   LV1[key][letter] = {
     n, j            name EN / JA
     hits            frames (counted from the press) on which a blow lands; the LAST one launches
     end             whole length in frames
     reach           px in front of him the first blow reaches (<= 300)
     K               his poses: [[frame, LK.P(...)], ...] (eased between keys; an optional hu = hip height; easing into the first key starts from his stance)
     go(t)           his own forward travel in px since the press (optional)
     foe(t)          where the victim is held once the first blow has hit: { x: px in front of the PRESS point, y: height, rot } (optional; on a guard it is not used)
     bg(e) / fx(e)   drawing behind / in front of both fighters. e = lkEnv(f): e.t = frame since the press, x forward, y UP, origin at his feet; e.ox / e.oyy = the victim in the same coordinates; e.hitN = blows landed so far; e.sinceHit = frames since the last scheduled blow; e.x0 = the press point
   }
   Rules: 140 damage in all, -20 on guard, start-up 14-18, a drawing function never changes the state of the game and never uses Math.random / R() (use LK.rnd(n)). */
const LV1 = {}, LV1_DMG = 140, LV1_GUARD = 20;
const lv1Ja = () => { for (const L of Object.values(LV1)) for (const C of Object.values(L)) JA_SUPER[C.n.toUpperCase()] = C.j; };
const lv1Of = f => f && f.state === 'attack' && f.move && f.move.lv1 ? f.move.lv1 : null;
/* a key without hu stands on its legs: mixed with a key that has one, its own height is worked out first */
function lv1Mix(a, b, k) { const o = LK.lerpP(a, b, k); if (a.hu != null || b.hu != null) o.hu = LK.mix(a.hu != null ? a.hu : hipFor(a), b.hu != null ? b.hu : hipFor(b), k); else delete o.hu; return o; }
function lv1Keys(K, t) { if (t <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return lv1Mix(K[i - 1][1], K[i][1], LK.ss((t - K[i - 1][0]) / (K[i][0] - K[i - 1][0]))); return K[K.length - 1][1]; }
function lv1Pose(f) { const m = f.move, K = m.lv1.K, t = f.mf; let p = t < K[0][0] ? lv1Mix(m.lvFrom, K[0][1], LK.ss(t / K[0][0])) : lv1Keys(K, t);
  const L = K[K.length - 1][0]; if (t > L) p = lv1Mix(K[K.length - 1][1], m.lvFrom, LK.ss((t - L) / Math.max(1, m.lv1.end - L))); return p; }
function lv1Frame(f, o0, mf) {
  const m = f.move, C = m.lv1, o = other(f), d = m.lvD, H = C.hits, N = H.length; f.vx = 0; f.facing = d;
  if (C.lunge && m.lvK === 1) { /* from further out than the weapon is long he slides the rest in during the wind-up; the reach stays the same */ if (m.lvX1 == null) { m.lvX1 = m.lvX; m.lvIn = clamp((o.x - f.x) * d - C.lunge[0], 0, C.lunge[1]); } m.lvX = m.lvX1 + d * m.lvIn * clamp((mf - H[0] + 9) / 7, 0, 1); }
  if (C.go) f.x = clamp(m.lvX + d * C.go(mf), WALL_L, WALL_R);
  if (C.air) { /* in the air: he glides to C.near px in front of them (200 px at most) and to C.hover px over the floor before the first blow, stays there, and sinks after the last */ if (m.lvY0 == null) { m.lvY0 = f.y; m.lvX0 = f.x; } const h = C.hover || 34, g = (o.x - f.x) * d;
    if (mf < H[0] - 2 && g > (C.near || 120) && Math.abs(f.x - m.lvX0) < 200) { f.x = clamp(f.x + d * Math.min(14, g - (C.near || 120)), WALL_L, WALL_R); m.lvX = f.x; } f.vy = 0; f.y = mf <= H[N - 1] + 8 ? Math.max(h, m.lvY0 + (h - m.lvY0) * Math.min(1, mf / (H[0] - 2))) : Math.max(1, h * (1 - (mf - H[N - 1] - 8) / Math.max(4, C.end - H[N - 1] - 10))); }
  if (m.lvRes !== 'hit') m.recovery = C.end - m.startup - m.active; const i = H.indexOf(mf), last = i === N - 1;
  if (i >= 0 && (i === 0 || m.lvRes)) { const tk = m.lvK * (o.ch.fused ? o.ch.takeMul : o.key === 'paladin' && o.kAwake > 0 ? AL_OATH.take : 1); // (in a combo like every super; the two power-ups that protect still protect)
    const share = last ? 0.36 : 0.64 / (N - 1), want = Math.round(LV1_DMG * tk * (last ? 1 : 0.64 * (i + 1) / (N - 1)));
    if (i > 0 && m.lvRes === 'hit') { o.y = Math.min(o.y, 40); }
    const far = i === 0 ? C.reach - (m.lvIn || 0) : 420;
    const hp = o.hp, dead = last && m.lvD0 != null && m.lvD0 - want <= 0; if (m.lvC0 == null) m.lvC0 = m.lvK < 1 ? o.cbSup || 0 : 0; if (m.lvD0 == null) m.lvD0 = hp; o.hp = dead ? 1 : hp + 1000; /* (only the last blow can end the round: its own numbers are set below) */ const hb = boxOf(f, [0, far, C.air ? -40 : 0, 190]), hu = hurtbox(o, false, false);
    if (last) { o.lvFree = true; o.jugSpent = false; o.airT = 0; o.jugMoves = 0; o.jug = 0; o.kJugN = 0; o.fpDrop = null; } /* (this lift is on top of the two lifts and two bounces: js/lv1/game.js) */ const res = hu && overlap(hb, hu) ? applyHit(f, o, { type: 'mid', height: 'mid', chip: true, proj: false, str: 1, heavy: true, dmg: Math.max(1, Math.round(LV1_DMG * share)), stun: 60, bstun: 40, push: 0, hitstop: last ? 12 : 7, gdrain: 8, label: C.n, superHit: true, ...(last ? { launch: true, launchVy: C.vy || 14 } : {}) }, d, hb, hu) : null;
    o.lvFree = false;
    if (res !== 'hit') o.hp = dead ? hp : Math.min(hp, Math.max(1, o.hp - 1000)); if (i === 0 && res !== 'hit') m.lvD0 = null;
    if (res === 'hit') { m.lvRes = 'hit'; o.hp = Math.max(last ? 0 : 1, m.lvD0 - want); if (m.lvK === 1) { o.cbHp = m.lvD0; o.cbSup = 0; } else o.cbSup = m.lvC0 + m.lvD0 - o.hp; /* (as the opener it counts towards the ceiling of 289, js/combo-cap.js; inside a combo it comes on top, like every super) */ f.hitConnected = true; f.lastResult = res; if (!last) { setState(o, 'hitstun'); o.stun = 60; o.juggle = false; o.vy = 0; } else { m.lvDone = true; m.super = false; } /* (js/anti-air.js holds a super's victim down: this launch is meant to go up) */ game.shake = Math.max(game.shake, last ? 9 : 4); }
    else if (res === 'block') { m.lvRes = m.lvRes || 'block'; m.recovery = C.end - m.startup - m.active; f.hitConnected = true; f.lastResult = res; o.stun = o.st + (last ? Math.max(6, C.end - mf - LV1_GUARD) : 40); }
    else if (i === 0) m.lvRes = null;
    m.lvN = i + 1; m.lvAt = mf;
  } else if (i >= 0) { m.lvN = i + 1; m.lvAt = mf; }
  /* guarded: they stay where the blows are (no push out of the picture), on their feet */
  if (m.lvRes === 'block' && C.foe && mf >= H[0] && mf <= H[N - 1]) { const q = C.foe(mf); if (m.lvFx == null) { m.lvFx = o.x; m.lvFy = o.y; } o.x = clamp(LK.mix(m.lvFx, m.lvX + d * q.x, LK.ss((mf - H[0]) / 6)), WALL_L, WALL_R); o.vx = o.guardPush = 0; }
  if (m.lvRes === 'hit' && !m.lvDone && C.foe && mf >= H[0]) { const q = C.foe(mf); if (m.lvFx == null) { m.lvFx = o.x; m.lvFy = o.y; } const k = LK.ss((mf - H[0]) / 6); o.x = clamp(LK.mix(m.lvFx, m.lvX + d * q.x, k), WALL_L, WALL_R); o.y = Math.max(0, LK.mix(m.lvFy, q.y || 0, k)); o.vx = o.vy = 0; if (o.state === 'hitstun') o.stun = o.st + 30; }
}
function lv1Go(f, k) { lv1Ja(); const C = LV1[f.key][k], o = other(f); f.facing = Math.sign(o.x - f.x) || f.facing;
  const H = C.hits, su = H[0] - 1; startMove(f, { id: 'lv1_' + f.key, lvK: !srReel(o) ? 1 : SUP_COMBO, label: C.n, name: C.n.toUpperCase(), lv1: C, lvX: f.x, lvD: f.facing, lvFrom: { ...(f.pose || POSES.idle), hu: null }, startup: su, active: H[H.length - 1] - su + 2, recovery: C.end - H[H.length - 1] - 2, hitbox: null, dmg: 0, wind: 'idle', pose: 'idle', super: true, noPush: true, noSmear: true, ...(C.air ? { air: true, manualY: true, airFollow: true } : {}), poseFn: f2 => lv1Pose(f2), onFrame: lv1Frame });
  f.pre = 0; const m = f.move; m.startup = su; m.active = H[H.length - 1] - su + 2; m.recovery = C.end - su - m.active; }
/* free early after a hit: standing still, his body eases out of the last pose instead of popping into the stance */
const LV1_EASE = 14;
function lv1Out(f, p) { const A = f && f.lvL; if (!A || !p || f.state !== 'stand' || !A.p) return p; const k = LK.ss((A.t - A.t0) / LV1_EASE); return k >= 1 ? p : lv1Mix(A.p, p, k); }
/* ---- drawing: his own look steps aside, the candidate's layers take over */
/* On a hit he is free soon after the last blow (so the juggle can go on); the picture plays to its end by itself: f.lvL = { m, t }, counted in the step. */
{ const base = update; update = function (f) { const r = base.apply(this, arguments), C = lv1Of(f); if (C) f.lvL = { m: f.move, t: f.mf, t0: f.mf, x: f.x, p: f.mf >= C.hits[C.hits.length - 1] ? lv1Pose(f) : null }; else if (f && f.lvL && ++f.lvL.t > f.lvL.m.lv1.end) f.lvL = null; return r; }; }
const lv1Live = f => lv1Of(f) ? { m: f.move, t: f.mf } : f && f.lvL || null;
function lv1Env(f) { const e = lkEnv(f), A = lv1Live(f), m = A.m; e.t = A.t; e.C = m.lv1; e.x0 = (m.lvX - (A.x != null ? A.x : f.x)) * m.lvD; e.ox = (e.o.x - (A.x != null ? A.x : f.x)) * m.lvD; e.oyy = e.o.y; e.hitN = m.lvN || 0; e.sinceHit = m.lvAt == null ? 999 : A.t - m.lvAt; e.landed = m.lvRes === 'hit'; return e; }
function lv1Layer(f, n) { const A = lv1Live(f), C = A && A.m.lv1; if (!C || !C[n] || f.hidden) return; const e = lv1Env(f); ctx.save(); ctx.translate(A.x != null ? A.x : f.x + (f.animDX || 0), GROUND); ctx.scale(A.m.lvD, -1); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; try { C[n](e); } finally { ctx.restore(); } }
for (const [k, L] of Object.entries(LOOK)) for (const n of ['pose', 'bg', 'fx']) if (L[n]) { const b = L[n]; L[n] = function (e, p) { if (e && e.mv && e.mv.lv1) return n === 'pose' ? lv1Pose(e.f) : undefined; /* (the keys as written: the stance layers must not bend them) */ const r = b.apply(this, arguments); return n === 'pose' && e ? lv1Out(e.f, r || p) : r; }; }
{ const b = sigDisplayPose; sigDisplayPose = function (f) { return lv1Of(f) ? lv1Pose(f) : lv1Out(f, b.apply(this, arguments)); }; }
{ const b = knBack; knBack = function (f) { b(f); lv1Layer(f, 'bg'); }; }
{ const b = knFront; knFront = function (f) { b(f); lv1Layer(f, 'fx'); }; }

/* Tanaka's big props need both hands: his little everyday case is put away (C.noCase) */
{ const b = drawBody; drawBody = function (key, pose, x, y, face, hu, o) { const f = LKF_NOW, A = f && f.key === key && lv1Live(f); return b.call(this, key, pose, x, y, face, hu, A && A.m.lv1.noCase ? { ...o, caseOff: true } : o); }; }
