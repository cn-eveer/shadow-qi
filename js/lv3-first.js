'use strict';
/* ================= A Lv3 super lives or dies by its first blow (1.8.8; owner: 'only succeeds if the first attack hits, or else everything will be cancelled and have great minus') =================
   hit      time stands still for L3_STOP frames, the stage tears open into the fighter's own world (js/looks/spec/drama.js) and the rest of the super runs as before
   guarded  the rest is cancelled: the user is stuck L3_BLOCK + 1 frames longer than the guarder (-46 in the readout) (only the first blow's chip damage)
   missed   (nobody touched by the last frame on which its first blow can land) the rest is cancelled: L3_MISS frames wide open
   A soaked first blow (armour) counts as a hit; a counter stance ends the super as before. On somebody already in a combo the first blow gets L3_LATE frames more to meet the falling body.
   Fighters without a Lv3 row in L3_END use the end of their first blow. */
let L3_ON = true;
const L3_STOP = 22, L3_BLOCK = 45, L3_MISS = 72, L3_LATE = 40, L3_LAND = 12, L3_GSTUN = 18;
const L3_ID = /Lv3(Air)?$/, L3_ALSO = ['thousandFists', 'alSanctuary', 'kpGreatFlood', 'jeNoon', 'taExpress', 'alOpusMax', 'afCannon'];
const L3_END = { thousandFists: 30, jeNoon: 33, taExpress: 42, koLv3Air: 30, alOpusMax: 64, afCannon: 44 }; // the last frame (move clock) on which the first blow can land, measured at every distance
const l3Is = m => !!(m && m.super && !m.lv1 && (L3_ID.test(m.id) || L3_ALSO.includes(m.id)));
const l3End = m => L3_END[m.id] || (m.kHits && m.kHits.length ? m.kHits[0].su + (m.kHits[0].act || 3) + 1 : m.startup + 10);
/* the user after a failed Lv3: a fresh, empty move, so nothing of the super can go on (no blow, no drawing, no sound) */
function l3Fail(f, o, kind) { const m0 = f.move, rec = kind === 'block' ? L3_GSTUN + L3_BLOCK : L3_MISS; if (kind === 'block' && o.state === 'blockstun') o.stun = o.st + L3_GSTUN;
  for (const p of projs) if (p.owner === f && (p.type === 'beam' || p.superHit || p.h && p.h.superHit)) p.dead = true;
  const m = f.move = { id: 'l3fail', l3id: m0.id, l3: kind, label: 'Broken Super', name: '', startup: 0, active: 0, recovery: rec, hitbox: null, dmg: 0, manualY: true, noSmear: true, wind: 'idle', pose: 'idle', poseFn: l3Pose };
  m.onFrame = (f2, o2, mf) => { f2.hidden = false; f2.vx = mf < 10 && kind !== 'block' ? f2.facing * 2.4 * (1 - mf / 10) : 0; if (f2.y > 0) { f2.vy = Math.max(-16, Math.min(0, f2.vy) - 1.1); f2.y = Math.max(0, f2.y + f2.vy); if (f2.y <= 0) { f2.vy = 0; m.recovery = Math.max(m.recovery, mf + L3_LAND + 20); dustAt(f2.x, false); } } else f2.vy = 0; };
  f.mf = 0; f.pre = 0; f.invul = 0; f.airInvOn = false; f.hidden = false; f.shadow = false; f.guardLagUntil = 0; f.kSupT = 0; f.animDX = 0; f.vy = Math.min(0, f.vy || 0); f.vx = 0; f.chainQ = null; f.followQ = null; f.koTail = f.knTail = null; if (f.fd && f.fd.mv === m0) { const d = f.fd; d.mv = m; d.live = true; d.liveN = Math.max(1, d.liveN || 0); d.act = d.act0 = d.liveN; d.recN = 0; d.rec = rec; } /* (the training readout goes on with the real recovery) */
  if (kind !== 'block') { sfx('break'); } }
/* off balance, down on one knee, a long breath, up again */
const L3_P = { trip: { t: 30, hd: -12, a1u: 62, a1l: 34, a2u: -38, a2l: -12, l1u: 46, l1l: -8, l2u: -34, l2l: -62 }, knee: { t: 27, hd: -2, a1u: 38, a1l: 62, a2u: 6, a2l: 22, l1u: 92, l1l: -12, l2u: -30, l2l: -104 }, up: { t: 14, hd: 0, a1u: 22, a1l: 46, a2u: 4, a2l: 26, l1u: 34, l1l: -14, l2u: -22, l2l: -44 } };
function l3Pose(f) { const m = f.move, t = f.mf, R = Math.max(30, m.recovery), s = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); }, mix = (a, b, k) => { const q = {}; for (const i in a) q[i] = a[i] + (b[i] - a[i]) * k; return q; }; let q = mix(L3_P.trip, L3_P.knee, s((t - 6) / 10));
  if (t > 14) { const b = Math.sin((t - 14) * .22) * 2.4; q.t += b; q.hd -= b * .8; } q = mix(q, L3_P.up, s((t - R + 16) / 14)); return { ...POSES.idle, c: 0, ...q }; }
/* the picture of it: eased out of whatever the super was showing (called by js/looks/kit.js and js/looks/spec/motion.js in place of the fighter's own body layer; drawing only) */
function l3Show(f, own, e, pose) { const m = f.state === 'attack' && f.move; if (!m || m.id !== 'l3fail') { const q = own(e, { ...pose }); if (m && m.super) f.l3Last = { ...(q || pose) }; return q; }
  f.urQ = null; /* (Uru is off Don's back) */ const p = l3Pose(f), L = f.l3Last, k = clamp(f.mf / 9, 0, 1), w = k * k * (3 - 2 * k); if (!L || w >= 1) return p; const q = {}; for (const i of ['t', 'c', 'hd', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l']) { const a = L[i] || 0, b = p[i] || 0; q[i] = a + (((b - a) % 360 + 540) % 360 - 180) * w; } return q; }
/* the first blow */
{ const base = applyHit; applyHit = function (a, d, h, ...z) { const m = a && a.state === 'attack' && a.move, L = L3_ON && a !== d && l3Is(m) && !m.l3; const r = base.call(this, a, d, h, ...z);
  if (L && a.move === m && ['hit', 'armor', 'block'].includes(r)) { /* (a parry is none of these: the stance deals with it) */ m.l3 = r === 'block' ? 'block' : 'hit'; if (m.l3 === 'hit') { m.l3A = globalT; m.l3X = Math.abs(d.x - a.x) < 70 ? d.x : d.x - a.facing * 14; m.l3Y = Math.min(260, d.y + 96); game.freeze = Math.max(game.freeze, L3_STOP); game.shake = Math.max(game.shake, 12); } }
  return r; }; }
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments), m = f && f.move; if (L3_ON && l3Is(m)) f.invul = Math.max(f.invul || 0, (f.pre || 0) + (m.kHits && m.kHits.length ? m.kHits[0].su : m.startup) + 1); return r; }; } // (nothing stops it before its first blow; the big cannon and Lyra's could be hit in their last start-up frames)
{ const base = update; update = function (f, o) { const m0 = f && f.state === 'attack' && f.move && f.move.id === 'l3fail' && f.y > 0 ? f.move : null, t0 = f && f.mf, r = base.apply(this, arguments);
  if (m0 && f.state !== 'attack' && ['land', 'stand', 'jump'].includes(f.state)) { setState(f, 'attack'); f.move = m0; f.mf = t0 + 1; f.y = Math.max(0, f.y); f.vy = 0; } // (touching the floor does not end it)
  const m = f && f.state === 'attack' && f.move; if (!L3_ON || !o || !l3Is(m)) return r;
  if (m.l3 === 'block') l3Fail(f, o, 'block');
  else if (!m.l3 && f.mf > l3End(m) + (srReel(o) ? L3_LATE : 0)) l3Fail(f, o, 'miss');
  return r; }; }
