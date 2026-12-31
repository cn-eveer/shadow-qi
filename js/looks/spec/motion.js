'use strict';
/* MOVEMENT KIT (1.8.8, owner: 'the quality of Mei for the other characters'). The way Tetsu's blows are played, for anybody: MO.make(key, opt) gives { V, place, add }. DRAWING ONLY.
   V(H, lean, head, foot1, foot2, hand1, hand2, x) = a pose in stage px over the floor (1 = front, 2 = back; x = { tw, pt, c, ... }).
   MOVES[label] = { T: frame of the contact the keys were written for, at: contact = e.S + at (1 = first live frame), pre: [[frame, pose, ease]] the wind-up, X: [[frame, pose, ease, lock]] the blow(s) (frames counted like T),
     fin: [[share of the recovery, pose, ease]] follow-through and finish, run: upper body while a dash holds the clock, cr: ends low, air + fly: a leap whose clock waits, kick / lead '2': which limb strikes, soon / whole / T2: see Tetsu, own: 1 = the older pose layer of an armor break is switched off,
     mod(q, e, p, K) last word on the pose (props, a drift), lag: { joint: frames ahead } who moves first in this move }
   lock = joints ('h1', 'f1', 'h1 h2') put exactly where the game has them while the blow is live (picture = hit area).
   opt = { lead: { joint: frames ahead }, pick(e) -> name in MOVES or null, low / rest: stances after a blow, out: frames of the way back into the stance (8), stance(q, e) -> pose out of attacks } */
const MO = (() => { const { clamp, mix, eo, ei, ss, RAD } = LK, DOWN = 4;
const make = (key, opt = {}) => { const Z = (CHARS[key] && CHARS[key].scale) || 1;
const w = q => [q[0] / Z, (q[1] || 0) / Z];
const V = (H, t, hd, f1, f2, h1, h2, x) => { const p = SP.S(H / Z, t, hd, w(f1), w(f2), w(h1), w(h2), { tw: 0, pt: 0, ...(x || {}) }); p.hu = H / Z; if (x) for (const n in x) if (p[n] == null) p[n] = x[n]; return p; };
/* ---- angles: upper parts take the short way from the key before, lower parts keep the bend of their own elbow / knee ---- */
const LIMB = [['a1u', 'a1l', 1], ['a2u', 'a2l', 1], ['l1u', 'l1l', -1], ['l2u', 'l2l', -1]], OTHER = ['t', 'c', 'hd', 'tw', 'pt', 'hy', 'hu'];
const arm0 = a => { while (a < -135) a += 360; while (a >= 225) a -= 360; return a; }; // an arm swings through the front, never up behind the back
const n180 = a => ((a % 360) + 540) % 360 - 180;
const bend = (p, L) => { let b = n180((p[L[1]] || 0) - (p[L[0]] || 0)); if (L[2] > 0 && b < -40) b += 360; if (L[2] < 0 && b > 40) b -= 360; return b; };
const blendW = (a, b, k, kf) => { const r = { ...b }; for (const L of LIMB) { const q = kf ? kf(L[0]) : k, m = L[2] > 0 ? arm0 : n180, u = m(a[L[0]] || 0); r[L[0]] = mix(u, m(b[L[0]] || 0), q); r[L[1]] = r[L[0]] + mix(bend(a, L), bend(b, L), q); } for (const n of OTHER) { const x = n === 'hu' ? (a.hu == null ? hipFor(a) : a.hu) : a[n] || 0, y = n === 'hu' ? (b.hu == null ? hipFor(b) : b.hu) : b[n] || 0; r[n] = mix(x, y, kf ? kf(n) : k); } return r; };
/* ---- who moves first: rear leg and hips, then the torso, then the shoulders, last the striking hand ---- */
const LEAD0 = { l1u: 1.2, l2u: 1.7, hu: 1.5, pt: 1.5, t: 1, c: 1, tw: 0.7, hd: 0.2, ...(opt.lead || {}) };
const hit4 = k => Math.pow(k, 2.1), settle = k => 1 - Math.pow(1 - k, 2.2);
const at1 = (K, t) => { if (t <= K[0][0]) return [0, 0, 0]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return [i - 1, i, (K[i][2] || ss)((t - K[i - 1][0]) / Math.max(0.01, K[i][0] - K[i - 1][0]))]; return [K.length - 1, K.length - 1, 0]; };
const track = (K, t, m) => { const LEAD = m.lag ? { ...LEAD0, ...m.lag } : LEAD0, extra = opt.props || []; const s1 = m.lead === '2' ? 'a2u' : 'a1u', P = K.map(k => ({ ...k[1] })); /* unwrap once along the keys */
  for (let i = 0; i < P.length; i++) for (const L of LIMB) { const b = bend(P[i], L); P[i][L[0]] = (L[2] > 0 ? arm0 : n180)(P[i][L[0]] || 0); P[i][L[1]] = b; }
  const v = (n, tt) => { const [i, j, k] = at1(K, tt); return mix(P[i][n] || 0, P[j][n] || 0, k); }, r = {}, g = Math.min(1, t / 4); // (nobody is ahead of himself on the first frame)
  for (const L of LIMB) { const d = LEAD[L[0]] != null ? LEAD[L[0]] : L[0] === s1 && !m.kick ? 0 : 0.8, dl = m.kick && L[0] === 'l1u' ? 0 : d; r[L[0]] = v(L[0], t + dl * g); r[L[1]] = r[L[0]] + v(L[1], t + dl * g); } for (const n of OTHER) r[n] = v(n, t + (LEAD[n] || 0) * g); for (const n of extra) r[n] = v(n, t + (LEAD[n] || 0) * g); return r; };
/* ---- put one joint on a point (stage px over his feet), the limb solves itself ---- */
const place = (q, n, X, Y, k) => { if (k <= 0) return; const J = solve(q), arm = n[0] === 'h', i = n[1], L = LIMB[(arm ? 0 : 2) + (i === '2' ? 1 : 0)], o = J[(arm ? 's' : 'p') + i], a = arm ? SEG.UA : SEG.TH, b = arm ? SEG.LA : SEG.SH, dx = X / Z - o[0], dy = Y / Z - q.hu - o[1], d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1, a + b - 0.1), g = Math.atan2(dx, -dy) / RAD, A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)) / RAD, B = Math.acos(clamp((b * b + d * d - a * a) / (2 * b * d), -1, 1)) / RAD, u = g - L[2] * A, f = L[2] * (A + B), u0 = q[L[0]], b0 = q[L[1]] - u0; q[L[0]] = u0 + n180(u - u0) * k; q[L[1]] = q[L[0]] + mix(b0, f, k); };

/* what was drawn last (for starting a blow from the picture before it, and for leaving one without a jump). Drawing memory only. */
const MEM = new WeakMap(), mem = f => { let m = MEM.get(f); if (!m) MEM.set(f, m = { fr: -9, last: null, prev: null, mv: null }); return m; };
const tick0 = (m, e) => { const fr = game.frame; if (m.fr === fr) return; m.gap = fr - m.fr; if (m.gap < 0) m.gap = 99; m.fr = fr; m.prev = m.gap <= 6 ? m.last : null; if (e.mv !== m.mv) { m.mv = e.mv; m.st = m.prev; m.S = e.S; m.t = -1; m.held = 0; m.run = 0; m.hit = 0; m.up = null; }
  m.held = e.t === m.t && !(e.hit > 0 && e.hit < 3) ? m.held + 1 : 0; m.t = e.t; m.run = clamp(m.run + (m.held > 1 && e.y <= 4 && Math.abs(e.X - (m.X == null ? e.X : m.X)) > 5 ? 0.34 : -0.34), 0, 1); m.X = e.X; if (e.y > 4 && m.up == null) m.up = fr; if (e.hit > 0) m.hit = e.t; else m.hitT = null; };
/* a low run under the held upper body: the foot on the floor stays where it is */
const legs = (q, d, k) => { const R = 76, st = u => { u = ((u % 2) + 2) % 2; return u < 1 ? [40 - R * u, 0] : [-36 + R * ss(u - 1), 24 * Math.sin(Math.PI * (u - 1))]; }, a = st(d / R), b = st(d / R + 1); place(q, 'f1', a[0], a[1] + DOWN, k); place(q, 'f2', b[0], b[1] + DOWN, k); };
const play = (e, p, K) => { const f = e.f, m = mem(f), at = K.at == null ? 1 : K.at, T = Math.max(3, m.S + at), s = T / K.T, end = Math.max(T + 1, e.end), t = e.t; tick0(m, e); const st = m.st || { ...p, hu: hipFor(p) }, REST = opt.rest || m.idle || { ...p, hu: hipFor(p) }, LOW = opt.low || m.low || REST;
  const rest = K.cr ? LOW : REST, X = K.X.map(x => [x[0] + (T - K.T), x[1], x[2], x[3]]), last = X[X.length - 1], got = e.hit > 0 && (!K.T2 || t >= K.T2 + T - K.T) && !K.whole;
  if (got && m.hitT == null) m.hitT = t; const fs = got ? Math.max(last[0] + 0.5, Math.min(end, m.hitT + (K.soon ? 0.5 : 3))) : Math.max(end, last[0] + 1), L = Math.max(7, e.end + e.rc - fs);
  const hold = { ...last[1] }; hold.t += 2; hold.hu -= 1.5; hold[K.lead === '2' ? 'a1u' : 'a2u'] -= 4;
  let keys = [[0, st]].concat(K.pre.map(k => [k[0] * s, k[1], k[2]]), X.map(x => [x[0], x[1], x[2]])); if (fs - last[0] > 2) keys.push([fs, hold]); keys = keys.concat(L < 13 && K.fin.length > 1 ? [[fs + 6, K.fin[1][1], ss], [fs + 16, rest]] /* (cut short: the stance takes over) */ : K.fin.map(k => [fs + k[0] * L, k[1], k[2]]), [[fs + L - 1, rest]]).filter((k, i, a) => !i || k[0] > a[i - 1][0]);
  let q;
  if (K.air && e.y > 4 && t <= T) { const n = game.frame - (m.up == null ? game.frame : m.up); q = track(K.fly.concat([[6, X[0][1], hit4]]), t >= T ? 6.01 : Math.min(n, 5.6), { lead: '9' }); }
  else q = track(keys, K.air && e.y > 4 ? T : t, K);
  if (K.run && m.run > 0) { const c = { ...q }; const r = blendW(q, K.run, ss(m.run)); q = r; legs(q, -e.x0, ss(m.run)); }
  /* stepping back into the stance: the rear foot is lifted, not dragged */
  const kr = (t - (fs + K.fin[K.fin.length - 1][0] * L)) / Math.max(1, L * (1 - K.fin[K.fin.length - 1][0])); if (kr > 0 && kr < 1 && !K.cr) { const z = Math.sin(Math.PI * kr); q.l2u += 9 * z; q.l2l -= 13 * z; }
  if (e.y > 10) q.hu = Math.max(q.hu, hipFor(q) - e.y / Z); else q.hu = hipFor(q) - Math.max(0, e.y) / Z;
  /* the striking joint sits exactly where the game has it */
  let lk = null; for (const x of X) if (t >= x[0]) lk = x; if (lk && lk[3] && t < end && t < fs + 0.6) { const J = lkJ(f, p, e.y > 0 ? f.hipUp : hipFor(p)); for (const n of lk[3].split(' ')) place(q, n, J[n][0], J[n][1] - e.y, 1); }
  if (K.mod) q = K.mod(q, e, p, K, m) || q; if (e.y <= 4) q.hu = hipFor(q) - Math.max(0, e.y) / Z;
  m.last = q; return q; };
/* MOVES -> the fighter. The older wind-up shapes (js/tells.js) of these labels are switched off: they would sit on top. */
const add = M => { const pick = opt.pick || (e => (M[e.label] ? e.label : null)), OK = { stand: 1, crouch: 1, guard: 1, blockstun: 1, walk: 1, attack: 1, recover: 1, dash: 1, bdash: 1 }, N = opt.out || 8;
  const T = typeof TELL_MOVE !== 'undefined' && TELL_MOVE[key]; if (T) for (const n in M) T[n] = '';
  if (typeof ablPose === 'function') { const b = ablPose; ablPose = function (f) { return f && f.key === key && f.move && M[f.move.label] && M[f.move.label].own ? null : b.apply(this, arguments); }; }
  const L = LOOK[key] || bare(key), b = L.pose || ((e, p) => p); L.pose = function (e, p) { const f = e.f, m = mem(f), n = e.mv && !e.sup && !e.mv.lv1 ? pick(e) : null;
    if (n && M[n]) { m.own = game.frame; m.n0 = null; m.was = 'attack'; return play(e, opt.under ? b.call(this, e, p) || p : p, M[n]); }
    let q = b.apply(this, arguments) || p; const from = m.fr !== game.frame && m.own === m.fr && game.frame - m.fr <= 3 ? m.last : null, fresh = m.fr !== game.frame, was = fresh && game.frame - m.fr <= 2 ? m.last : null; if (opt.stance) q = opt.stance(q, e, m, V) || q; if (fresh) { tick0(m, e); if (from && OK[f.state] && e.y <= 4) { m.n0 = game.frame; m.off = from; m.nn = N; } else if (m.n0 == null && was && m.was !== f.state && OK[m.was] && OK[f.state] && e.y <= 4) { m.n0 = game.frame; m.off = was; m.nn = 5; } /* (standing, kneeling, guarding, walking: eased from one to the next) */ m.was = f.state; }
    let r = q; if (m.n0 != null) { const k = (game.frame - m.n0 + 1) / (m.nn || N); if (k >= 1 || !OK[f.state] || e.y > 4) m.n0 = null; else { r = blendW(m.off, { ...q, hu: q.hu == null ? hipFor(q) : q.hu }, ss(k)); r.hu = hipFor(r); } }
    if (m.n0 == null && e.y <= 0) { if (f.state === 'stand') m.idle = { ...q, hu: hipFor(q) }; if (f.state === 'crouch') m.low = { ...q, hu: hipFor(q) }; } m.last = r; return r; }; return L; };
return { V, place, blendW, track, play, add, mem, Z }; };
/* a fighter without a LOOK entry (Leo): only the pose is taken over, nothing else about how he is drawn changes */
const BARE = {}; let NOW = null; const bare = key => BARE[key] || (BARE[key] = {});
{ const b = drawFighter; drawFighter = function (f) { const k = NOW; NOW = f && BARE[f.key] ? f : null; try { return b.apply(this, arguments); } finally { NOW = k; } }; }
{ const b = drawBody; drawBody = function (key, pose, x, y, face, hu, o) { const f = NOW, L = f && f.key === key && BARE[key]; if (!L || !L.pose || !pose) return b.apply(this, arguments); if (!f.lkE || f.lkEf !== game.frame) { f.lkE = lkEnv(f); f.lkEf = game.frame; } const q = l3Show(f, L.pose, f.lkE, pose) || pose, h = q.hu != null ? q.hu : f.y > 0 ? hu : hipFor(q), kp = f.pose, kh = f.hipUp; f.lkJ = lkJ(f, q, h); f.pose = q; f.hipUp = h; try { return b.call(this, key, q, x, y, face, h, o); } finally { f.pose = kp; f.hipUp = kh; } }; }
return { make, host: key => LOOK[key] || bare(key) }; })();
