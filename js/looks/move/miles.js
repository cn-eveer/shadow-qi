'use strict';
/* MILES MOVES LIKE A SPRINTER (owner: 'running and athletics professional, not a fighter, but he knows very well to run and hit away; keep every thing'). DRAWING ONLY, a polish over js/looks/miles.js.
   Stance: the bounce before the start. Wind-ups: borrowed from the track (block start, drive phase, crossover, penultimate long-jump step, relay hand-off, hurdle), 2-4 frames.
   While a blow is live the striking limb is exactly where the old pose had it (picture = hit area); only the free arm and leg are changed, to drive like a runner's. After it he LEAVES: three short braking steps, a look back / hands on hips / the watch, back to the bounce. */
(() => {
const { clamp, mix, ss, eo } = LK, MK = MO.make('miles'), { V, blendW, place } = MK, hard = k => k * k;
const G = q => (q.hu == null ? { ...q, hu: hipFor(q) } : q), put = (q, L) => { for (const n in L) place(q, n, L[n][0], L[n][1], 1); return q; };
const keys = (K, t) => { if (t <= K[0][0]) return G(K[0][1]); for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const u = (t - K[i - 1][0]) / Math.max(0.01, K[i][0] - K[i - 1][0]), r = blendW(G(K[i - 1][1]), G(K[i][1]), (K[i][2] || ss)(u)); return r; } return G(K[K.length - 1][1]); };

/* ================= stance ================= */
/* on the balls of his feet: a quick bounce, now and then he shakes out the hands or rolls the rear ankle */
const idle = t => { const b = Math.sin(t * 0.24), up = Math.max(0, b), br = Math.sin(t * 0.075), c = t % 300, sh = c > 150 && c < 196 ? Math.sin(Math.PI * (c - 150) / 46) : 0, an = c > 250 && c < 292 ? Math.sin(Math.PI * (c - 250) / 42) : 0, w = Math.sin(t * 1.25);
  const q = V(66 + b * 2.6 + an, 15 + br * 1.6 - sh * 4, -8 - br * 2 + sh * 4, [17, 4], [-25 + an * (6 + 4 * Math.cos(t * 0.3)), 4 + up * 3.5 + an * (7 + 4 * Math.sin(t * 0.3))],
    [mix(32, 20 + w * 4, sh), mix(93 + b * 3, 64 + Math.cos(t * 1.25) * 4, sh)], [mix(-10, 2 - w * 4, sh), mix(80 - b * 2, 62 - Math.cos(t * 1.25) * 4, sh)]); return q; };
/* quick rhythmic steps: the foot on the floor goes back exactly as fast as he goes forward (walkPh advances 0.085 per px), the free knee drives, the arms swing opposite at right angles */
const HALF = 37, step = u => { u = ((u % 2) + 2) % 2; if (u < 1) return [HALF / 2 - HALF * u, 4]; const k = u - 1; return [-HALF / 2 + HALF * ss(k), 4 + 17 * Math.sin(Math.PI * k)]; };
const walk = f => { const u = f.walkPh / Math.PI, a = step(u), b = step(u + 1), back = f.backHeld, s = clamp((a[0] - b[0]) / HALF, -1, 1);
  return V(66 + 2.5 * Math.abs(Math.sin(Math.PI * u)), back ? 5 : 17, back ? -2 : -9, [a[0] + 2, a[1]], [b[0] - 6, b[1]], [12 - s * 27, 88 - s * 9], [2 + s * 27, 86 + s * 9]); };
/* the dash: a real sprint cycle, the rear leg fully out, high knee, lean from the ankles */
const SPRINT = [V(68, 34, -24, [30, 26], [-42, 16], [-24, 84], [44, 112]), V(62, 36, -26, [18, 4], [-10, 36], [6, 78], [14, 84]), V(68, 34, -24, [-42, 16], [30, 26], [44, 112], [-24, 84]), V(62, 36, -26, [-10, 36], [18, 4], [14, 84], [6, 78])];
const sprint = d => { const u = ((d / 30) % 4 + 4) % 4, i = Math.floor(u); return blendW(SPRINT[i], SPRINT[(i + 1) % 4], u - i); };

/* ================= after the run: three braking steps, then one habit ================= */
const BR1 = V(62, -12, 6, [44, 4], [-26, 18], [-20, 92], [34, 92]), BR2 = V(64, -6, 2, [-4, 24], [20, 4], [28, 96], [-18, 84]), BR3 = V(66, -13, 8, [26, 4], [-22, 4], [-8, 82], [22, 82]);
const HIPS = V(70, -8, 3, [18, 4], [-22, 4], [9, 70], [-13, 72]), WATCH = V(70, 7, 17, [14, 4], [-20, 4], [27, 90], [21, 82]), BACK = V(70, -3, -14, [20, 4], [-18, 4], [-4, 62], [-26, 66], { tw: -52, pt: -18 }), SHAKE = V(68, 12, -4, [26, 4], [-28, 4], [30, 58], [-20, 60]);

/* ================= the normals: wind (2-4 frames) - live (free limbs drive like a runner) - follow-through ================= */
const N = {
/* the front arm of the sprint drive, straight into them; the rear leg pushes off behind */
'Flash Jab': { w: V(62, 18, -11, [20, 4], [-30, 4], [-8, 82], [36, 102]), l: { h2: [-10, 84], f2: [-40, 6] },
  f: [[0.35, V(65, 17, -10, [26, 4], [-32, 12], [6, 74], [30, 92])], [0.7, V(66, 15, -8, [20, 4], [-18, 16], [26, 90], [-6, 80])]] },
/* crossover step, then the elbow of the pumping arm comes up through them */
'Sprint Hook': { w: V(56, 22, -15, [6, 8], [-28, 4], [-26, 76], [38, 98], { tw: -40 }), l: { h2: [-14, 86], f2: [-42, 14] },
  f: [[0.3, V(67, 16, -8, [28, 4], [-24, 26], [40, 148], [-18, 80])], [0.65, V(63, 26, -18, [30, 4], [-20, 14], [6, 70], [28, 96])]] },
/* hurdle lead leg: the knee drives up, arms opposite */
'Snap Knee': { w: V(60, 20, -12, [-18, 14], [-4, 4], [30, 96], [-18, 80]), l: { h1: [-26, 90], h2: [27, 108], f2: [-10, 4] },
  f: [[0.35, V(70, 8, -5, [34, 26], [-12, 4], [-10, 84], [24, 96])], [0.7, V(65, 14, -8, [22, 4], [-22, 6], [22, 88], [-8, 82])]] },
/* the hurdler's clearance, turned on them: lead arm reaching, the shin across */
'Flash Roundhouse': { w: V(68, 14, -9, [-22, 40], [2, 4], [30, 104], [-14, 82], { pt: 20 }), l: { h1: [-36, 84], h2: [30, 108] },
  f: [[0.3, V(68, 10, -6, [52, 30], [-6, 4], [-18, 80], [34, 98])], [0.62, V(60, 24, -16, [34, 4], [-26, 14], [-16, 74], [40, 96])]] },
/* from the blocks: a hand to the floor, the shin whips out under it */
'Low Shin Kick': { w: V(44, 48, -36, [8, 4], [-30, 4], [34, 8], [-14, 62]), l: { h1: [-12, 50], h2: [44, 30] },
  f: [[0.4, V(46, 46, -34, [30, 8], [-28, 4], [36, 8], [-10, 56])], [0.75, V(52, 36, -26, [18, 4], [-30, 4], [30, 20], [-14, 56])]] },
'Ankle Flick': { w: V(40, 30, -20, [2, 16], [-26, 4], [30, 66], [-4, 52]), l: { h1: [0, 46], h2: [58, 52] },
  f: [[0.4, V(40, 34, -24, [36, 16], [-24, 4], [-8, 50], [48, 56])], [0.75, V(48, 30, -20, [20, 4], [-30, 4], [26, 56], [-6, 58])]] },
/* the slide into the pit: he leans right back, a hand trails on the floor */
'Slide Sweep': { w: V(46, 34, -22, [6, 12], [-28, 4], [-12, 64], [38, 72]), lean: -52, l: { h1: [-22, 16], h2: [46, 72] },
  f: [[0.4, V(32, -12, 18, [52, 4], [8, 10], [-24, 10], [34, 64])], [0.75, V(46, 26, -18, [26, 4], [-18, 4], [18, 30], [34, 60])]] },
/* long-jump take-off: the arms swing up with the leg */
'Rising Heel': { w: V(44, 40, -30, [4, 4], [-32, 8], [-22, 54], [-14, 66]), l: { h1: [-20, 56], h2: [56, 92] },
  f: [[0.25, V(62, -4, 2, [38, 60], [-6, 4], [-24, 70], [34, 112])], [0.6, V(56, 18, -12, [28, 4], [-28, 10], [10, 74], [24, 84])]] },
};

/* ================= the runs: the start (wind), the stop (habit) ================= */
const BLOCKS = V(46, 66, -50, [12, 4], [-44, 8], [50, 8], [30, 6]), DRIVE = V(52, 56, -42, [22, 4], [-50, 10], [-24, 62], [58, 82]);
const R = {
'Flicker Step': { pre: [[0.55, V(56, 24, -15, [10, 4], [-22, 14], [18, 84], [-40, 92])]], end: BACK },
'Cutting Line': { pre: [[0.45, BLOCKS], [0.8, DRIVE]], end: WATCH },
'Low Pass': { pre: [[0.5, V(50, -6, 6, [32, 4], [-24, 4], [-30, 74], [40, 66])], [0.8, V(36, 30, -22, [34, 10], [-30, 4], [-24, 46], [44, 52])]], end: SHAKE },
'Straight Line': { pre: [[0.45, V(62, 70, -54, [8, 4], [-48, 6], [56, 12], [36, 10])], [0.82, DRIVE]], end: HIPS },
'Wall Kick Dash': { pre: [[0.5, V(62, -2, 0, [-20, 16], [14, 4], [34, 96], [-24, 84], { tw: -30 })]], end: BACK },
'Vertical Liner': { pre: [[0.45, V(46, 22, -15, [30, 4], [-34, 8], [-34, 80], [-40, 92])], [0.85, V(58, 4, -4, [20, 4], [-30, 10], [-14, 60], [-26, 68])]], end: HIPS },
'Sky Run': { pre: [[0.55, V(56, 24, -16, [20, 4], [-28, 4], [30, 104], [-10, 92])]], end: WATCH },
'Charge Dash': { pre: [[0.4, V(56, 18, -10, [-16, 14], [14, 4], [-46, 104], [30, 86], { tw: -46 })], [0.8, V(46, 44, -30, [24, 4], [-40, 6], [-36, 86], [40, 70], { tw: -30 })]], end: SHAKE },
};

/* ================= playing ================= */
/* nothing outside a blow jumps: the fastest joint is held to 22 px a frame (the pose follows a frame later) */
const pts = q => { const J = solve(q), h = q.hu != null ? q.hu : hipFor(q); return ['h1', 'h2', 'f1', 'f2', 'head'].map(n => [J[n][0] * 0.95, (J[n][1] + h) * 0.95]); };
const slow = (a, b, max) => { const A = pts(a), far = q => { let d = 0; pts(q).forEach((v, i) => { d = Math.max(d, Math.hypot(v[0] - A[i][0], v[1] - A[i][1])); }); return d; }; if (far(b) <= max) return b; let k = 1, r = b; for (let n = 0; n < 6; n++) { k *= Math.max(0.5, max / far(r)); r = blendW(a, G(b), k); r.hu = hipFor(r); if (far(r) <= max) break; } return r; };
const MEM = new WeakMap(), mem = f => { let m = MEM.get(f); if (!m) MEM.set(f, m = { fr: -9, last: null, mv: null }); return m; };
const OK = { stand: 1, walk: 1, attack: 1, recover: 1, dash: 1, bdash: 1, guard: 1, crouch: 1, blockstun: 1 };
const mine = (e) => { const m = e.mv; if (!m || e.sup || m.lv1 || m.grab || m.mbN || m.ut || m.kPower || e.air && !m.mlPlan) return null; return m.mlPlan ? (R[e.label] ? 'run' : null) : N[e.label] ? 'n' : null; };

const normal = (e, p, M, K) => { const t = e.t, S = Math.max(2, e.S);
  const live = () => { const q = { ...G(p) }; if (K.lean) { q.t += K.lean; q.hd = (q.hd || 0) - K.lean * 0.7; } return put(q, K.l); };
  if (t <= e.S) { const C = live(); return keys([[M.t0 - 1, M.st], [mix(M.t0, S, 0.45), K.w], [S + 0.8, C]], t); }
  if (e.live) return (M.lc = live());
  const u = t - e.end, L = Math.max(6, e.rc), C = M.lc || live(), rest = M.rest; return keys([[0, C], ...K.f.map(k => [k[0] * L, k[1], k[2]]), [L, rest]], u); };

const run = (e, p, M, K) => { const t = e.t, f = e.f;
  if (e.y > 4) { M.lc = G(p); return p; }
  if (t <= e.S) { const S = Math.max(M.t0 + 3, e.S);
    return keys([[M.t0 - 1, M.st], ...K.pre.map(k => [mix(M.t0, S, k[0]), k[1], k[2]]), [S + 0.8, G(p)]], t); }
  if (e.live) return (M.lc = G(p));
  const u = t - e.end, L = Math.max(9, e.rc), C = M.lc || G(p);
  const seq = L >= 22 ? [[0, C], [L * 0.2, BR1], [L * 0.36, BR2], [L * 0.52, BR3], [L * 0.7, K.end], [L * 0.86, K.end], [L + 2, M.rest]] : [[0, C], [L * 0.35, BR1], [L * 0.65, BR3], [L + 2, M.rest]];
  return keys(seq, u); };

{ const b = LOOK.miles.pose; LOOK.miles.pose = function (e, p) { const q0 = b.apply(this, arguments) || p, f = e.f, M = mem(f), fr = game.frame; if (M.fr === fr && M.out) return M.out;
  const fresh = fr - M.fr <= 3, kind = mine(e); let q = q0;
  if (e.mv !== M.mv) { M.mv = e.mv; M.t0 = e.t; M.st = fresh && M.last ? M.last : G(idle(fr)); M.lc = null; M.kind = kind; M.rest = null; if (kind) M.rest = G(idle(fr + 14)); }
  if (kind) { q = kind === 'n' ? normal(e, q0, M, N[e.label]) : run(e, q0, M, R[e.label]);
    if (e.hit > 0 && R[e.label]) M.won = R[e.label].end; M.own = fr; }
  else if (!e.mv && e.y <= 4) { let s = null;
    if (f.state === 'stand') { if (Math.abs(f.vx) > 0.1 && !(typeof showOn === 'function' && showOn())) { s = walk(f); M.won = null; }
        else if (!(typeof showOn === 'function' && showOn())) { s = idle(fr); if (M.won && fr - M.own < 40) { const d = fr - M.own, k = d < 8 ? ss(d / 8) : d < 28 ? 1 : ss((40 - d) / 12); s = blendW(G(s), G(M.won), k); } else M.won = null; } }
    else if (f.state === 'dash' || f.state === 'bdash') { s = f.state === 'dash' ? sprint(f.x * f.facing) : V(68, -6, 2, [20 - 8 * Math.sin(fr * 0.5), 12], [-24, 4], [30, 96], [-12, 84]); M.won = null; }
    else if (f.state === 'guard') { const bob = Math.sin(fr * 0.24); s = { ...G(q0) }; const g = V(65 + bob * 1.5, s.t, 0, [20, 4], [-27, 5 + Math.max(0, bob) * 2], [0, 80], [0, 80]); for (const n of ['l1u', 'l1l', 'l2u', 'l2l']) s[n] = g[n]; s.hu = hipFor(s); }
    else M.won = null;
    if (s) q = s;
    if (M.state !== f.state && fresh && M.last && OK[M.state] && OK[f.state]) { M.n0 = fr; M.off = M.last; M.nn = f.state === 'guard' || f.state === 'crouch' ? 3 : 6; }
    if (M.n0 != null) { const k = (fr - M.n0 + 1) / M.nn; if (k >= 1 || !OK[f.state]) M.n0 = null; else q = blendW(M.off, G(q), ss(k)); } }
  else { M.won = null; M.n0 = null; }
  const strike = e.mv && (e.live || e.t <= e.S && e.t > e.S - 3);
  if (!strike && fresh && M.last && e.y <= 4 && OK[f.state]) q = slow(M.last, q, 22);
  if (q !== q0) { if (e.y <= 4) { q = { ...q }; q.hu = hipFor(q); } const T = f.mlkH; if (T && T.length && T[T.length - 1].fr === fr) { const h = T[T.length - 1]; h.p = { ...q }; h.hu = e.y <= 4 ? q.hu : h.hu; } } /* (his afterimages are of what is really drawn) */
  M.state = f.state; M.fr = fr; M.last = G(q); M.out = q; return q; }; }
})();
