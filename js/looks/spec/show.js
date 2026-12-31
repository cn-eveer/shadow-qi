'use strict';
/* AIR ATTACKS AND SUPERS AS ONE PERFORMANCE (1.8.8, owner: 'for in air attacks as well and supers'). DRAWING ONLY, on top of the movement kit (js/looks/spec/motion.js).
   const S = STAGE_ACT(key, kit, opt)   kit = what MO.make(key, ...) gave (a second MO.make for the same fighter is fine)
   S.sup({ id: P })      a super, by move id      S.air({ label or id: P })     an air attack      S.jump({ up, top, fall, land })     the jump itself and the landing (all optional)
   P = { open: [[share 0..1, pose, ease]]      only supers: the ritual while the name banner stands (45 pictures, the move's clock is still). The last key is the wind-up of the first blow
         pre:  [[share 0..1 of the start-up, pose, ease]]
         hits: [pose | { w, s, f, lk } | null]   one entry per blow, repeated in turn when there are more blows than entries (order: (i, n) => index chooses; the LAST blow always takes `last` if given)
               w = wind-up before it (left out when the gap is under 8 frames), s = the blow, f = where it is carried on to, lk = 'h1' / 'f1' / 'h1 h2' joints put exactly where the game has them, null = he stays as he is
         last: the same for the finisher           at: [frames] | e => [frames]   when the blows land, if the move has no kHits
         fin:  [[share 0..1 of what is left of the move + tail, pose, ease]]   the finish; tail = pictures the finish may go on while he just stands there afterwards (30)
         mod(q, e, p, i) last word on every pose (i = blow being shown), lag, lead, kick as in motion.js }
   opt.v2 (use it): eased out of an air attack / super into whatever comes next, `mod` and the whole tail also after the super, the engine's old body rolls (kRot, kSpinH) switched off while one of these moves is drawn (P.roll: 1 keeps them)
   Poses come from kit.V(H, lean, head, foot1, foot2, hand1, hand2, x): px over his feet. In the air 'the floor' of V is the height of his feet. On the ground the hips always follow the legs.
   Everything is worked out from the clock alone: the same picture may be asked for several times. */
const STAGE_ACT = (key, kit, opt = {}) => { const { clamp, mix, ss } = LK, { mem, track, place, blendW } = kit, Z = kit.Z, hit4 = k => Math.pow(clamp(k, 0, 1), 2.1), SUPS = {}, AIRS = {}, JUMP = {};
const MEM = new WeakMap(), my = f => { let m = MEM.get(f); if (!m) MEM.set(f, m = {}); return m; };
const E = h => !h ? null : h.s ? h : { s: h }, full = q => ({ ...q, hu: q.hu == null ? hipFor(q) : q.hu });
const times = (e, P) => { const m = e.mv, f = e.f; let H = typeof P.at === 'function' ? P.at(e) : P.at; if (!H) { const off = e.S - (m.startup || 0); H = m.kHits && m.kHits.length ? m.kHits.map(q => q.su - 1 + off) : [e.S + 1]; H = H.map((h, i) => Math.max(h, i ? 0 : 1)); } return H; };
/* the whole move as one row of keys, built once per move */
const build = (e, P, st) => { const H = times(e, P), n = H.length, T0 = H[0], K = [[0, st]], B = []; for (const k of P.pre || []) K.push([k[0] * T0 * 0.92, k[1], k[2]]);
  for (let i = 0; i < n; i++) { const L = P.hits || [], h = i === n - 1 && P.last ? P.last : L.length ? L[P.order ? P.order(i, n) : i % L.length] : null, q = E(h), t = H[i], gap = i ? t - H[i - 1] : 99, nx = i < n - 1 ? H[i + 1] - t : 12; B.push([t, q]);
    if (!q) continue; if (q.w && i && gap >= 8) K.push([t - Math.max(2.5, Math.min(7, gap * 0.38)), q.w, ss]); K.push([t, q.s, q.e || hit4]); if (q.f) K.push([t + Math.max(1.5, Math.min(6, nx * 0.4)), q.f, k => 1 - Math.pow(1 - k, 2.2)]); }
  const end = Math.max(H[n - 1] + 3, (B[n - 1][1] && B[n - 1][1].f ? K[K.length - 1][0] : H[n - 1]) + 2), hold = K[K.length - 1][1]; return { K: K.filter((k, i, a) => !i || k[0] > a[i - 1][0]), H, B, end, hold }; };
/* on the floor the legs carry him, in the air his hips keep the height of the pose and no foot goes through the floor */
const ground = (q, e) => { const h = hipFor(q); q.hu = e.y <= 4 ? h - Math.max(0, e.y) / Z : Math.max(q.hu == null ? h : q.hu, h - e.y / Z); return q; };
const idx = (H, t) => { let i = -1; for (let j = 0; j < H.length; j++) if (t >= H[j] - 0.01) i = j; return i; };
const play = (e, p, P, sup) => { const f = e.f, m = my(f), k = mem(f); if (m.mv !== e.mv) { m.mv = e.mv; m.P = P; const l = k.last && game.frame - k.fr <= 6 ? k.last : full(p); m.st = { ...l }; const o = P.open; m.o1 = o ? full(o[o.length - 1][1]) : null; m.b = build(e, P, sup && m.o1 ? m.o1 : m.st); m.cut = null; }
  const b = m.b, sf = sup && game.superFlash && game.superFlash.f === f ? game.superFlash : null; let q, i = -1;
  if (sf && P.open) { const u = clamp(1 - (sf.t - 1) / Math.max(1, (sf.max || 45) - 1), 0, 1); q = track([[0, m.st]].concat(P.open.map(a => [Math.max(0.01, a[0]) * 45, a[1], a[2]])).filter((a, j, A) => !j || a[0] > A[j - 1][0]), u * 45, P); }
  else { const t = e.t, tot = e.end + e.rc; i = idx(b.H, t); const F = P.fin && P.fin.length ? P.fin : null, tail = sup ? P.tail == null ? 30 : P.tail : P.tail || 0, L = Math.max(6, tot + tail - b.end); m.L = L; m.tot = tot; m.tail = tail;
    m.keys = F ? b.K.concat([[b.end, b.hold]], F.map(a => [b.end + Math.max(0.02, a[0]) * L, a[1], a[2] || ss])).filter((a, j, A) => !j || a[0] > A[j - 1][0]) : b.K; q = track(m.keys, t, P);
    const h = i >= 0 && b.B[i][1]; if (h && h.lk && t < b.H[i] + (h.ln || 3) && e.live) { const J = lkJ(f, p, f.hipUp); for (const n of h.lk.split(' ')) place(q, n, J[n][0], J[n][1] - e.y, 1); } }
  ground(q, e); if (P.mod) q = P.mod(q, e, p, i) || q; keep(f, k, q, 'attack'); m.end = game.frame; m.q = q; m.y = e.y; return q; };
const keep = (f, k, q, was) => { k.fr = game.frame; k.last = q; k.own = game.frame; k.n0 = null; k.was = was; k.mv = null; };
/* after a super he may finish his gesture as long as he only stands there: any step, blow, guard or hit ends it at once (the kit eases him back) */
const after = (e, p) => { const f = e.f, m = my(f), k = mem(f); if (!m.keys || !m.tail || !m.P || m.cut || f.state !== 'stand' || Math.abs(e.vx) > 0.3 || e.y > 0) { m.cut = 1; return null; } const d = game.frame - m.end; if (d > m.tail || d < 0) { m.cut = 1; return null; }
  const q = track(m.keys, m.tot + d, m.P); ground(q, e); const out = clamp((m.tail - d) / 8, 0, 1); if (opt.v2 && m.P.mod) m.P.mod(q, e, p, m.b.H.length - 1); keep(f, k, q, 'attack'); if (out < 1 && !opt.v2) return null; return q; };
const jump = (e, p) => { const v = e.vy || 0, A = JUMP; let q = null; if (A.up && v > 4) q = blendW(full(A.up), full(A.top || A.up), ss((9 - v) / 5)); else if (A.top || A.fall) q = blendW(full(A.top || A.fall), full(A.fall || A.top), ss((2 - v) / 9)); return q; };
const L = LOOK[key] || null, H0 = L ? L.pose : null;
const pose = (inner, self, e, p, args) => { const f = e.f, m = my(f), k = mem(f);
  if (e.mv) { const P = e.sup ? SUPS[e.id] : e.air || m.mv === e.mv ? AIRS[e.label] || AIRS[e.id] : null; if (P && !e.mv.lv1 && !(P.if && !P.if(e))) return play(e, p, P, !!e.sup); m.mv = null; m.keys = null; }
  else if (m.keys && m.mv && m.mv.super) { const q = after(e, p); if (q) return q; m.keys = null; m.mv = null; }
  if (f.state === 'jump' && e.y > 0) { const q = jump(e, p); if (q) { const n = game.frame - (m.jf || -99); if (n > 2) { m.j0 = k.last && game.frame - k.fr <= 6 ? { ...k.last } : null; m.jn = game.frame; } m.jf = game.frame; const u = (game.frame - m.jn + 1) / 5, r = m.j0 && u < 1 ? blendW(m.j0, q, ss(u)) : q; if (m.j0 && u < 1) r.hu = mix(m.j0.hu == null ? r.hu : m.j0.hu, q.hu, ss(u)); ground(r, e); keep(f, k, r, 'jump'); m.air = game.frame; return r; } }
  if (e.y > 4) m.air = game.frame; let q = inner.apply(self, args) || p;
  if (JUMP.land && e.y <= 4 && !e.mv && (f.state === 'stand' || f.state === 'recover' || f.state === 'land') && Math.abs(e.vx) < 0.3) { const d = game.frame - (m.air == null ? -99 : m.air), N = opt.landF || 11; if (d > 0 && d <= N) { const u = d / N, w = u < 0.25 ? ss(u / 0.25) : 1 - ss((u - 0.25) / 0.75), base = full(q); q = blendW(base, full(JUMP.land), clamp(w, 0, 1)); q.hu = hipFor(q); } } else if (e.y <= 4 && (e.mv || f.state !== 'stand' && f.state !== 'recover')) m.air = -99;
  return q; };
const SOFT = { stand: 1, crouch: 1, guard: 1, blockstun: 1, recover: 1, land: 1, jump: 1, attack: 1, dash: 1, bdash: 1 };
const eased = (f, r, own) => { const m = my(f), fr = game.frame; if (own) { m.o9 = { ...r }; m.o9f = fr; m.o9n = null; return r; } if (!m.o9) return r; if (m.o9n == null) { if (fr - m.o9f > 3 || !SOFT[f.state]) { m.o9 = null; return r; } m.o9n = fr; }
  const u = (fr - m.o9n + 1) / (f.state === 'attack' ? 4 : 9); if (u >= 1 || !SOFT[f.state]) { m.o9 = null; return r; } const a = full(r), q = blendW(m.o9, a, ss(u)); for (const n of opt.mixProps || []) q[n] = mix(m.o9[n] || 0, a[n] || 0, ss(u)); if (f.y <= 4) q.hu = hipFor(q); return q; };
if (opt.v2) { const b = drawFighter; drawFighter = function (f) { const v = f && f.key === key && f.state === 'attack' && f.move, P = v && (v.super ? SUPS[v.id] : AIRS[v.label] || AIRS[v.id]); if (!P || P.roll || v.lv1 || my(f).mv !== v && !v.super || (!v.kRot && !v.kSpinH)) return b.apply(this, arguments); const r = v.kRot, h = v.kSpinH; v.kRot = v.kSpinH = null; try { return b.apply(this, arguments); } finally { v.kRot = r; v.kSpinH = h; } }; }
const install = () => { const host = LOOK[key]; const h = host || kit.add({}); const b = h.pose || ((e, p) => p); h.pose = function (e, p) { const q = pose(b, this, e, p, arguments); return opt.v2 ? eased(e.f, q, mem(e.f).own === game.frame) : q; }; }; install();
/* the older wind-up shapes of these air attacks would sit on top */
const quiet = (M) => { const T = typeof TELL_MOVE !== 'undefined' && (TELL_MOVE[key] || (TELL_MOVE[key] = {})); if (T) for (const n in M) { T[n] = ''; const L = typeof KSEQ !== 'undefined' && KSEQ[n] && KSEQ[n].label; if (L) T[L] = ''; } /* (js/tells.js asks by the move's name) */ };
return { sup: M => Object.assign(SUPS, M), air: M => { quiet(M); return Object.assign(AIRS, M); }, jump: J => Object.assign(JUMP, J), V: kit.V }; };
