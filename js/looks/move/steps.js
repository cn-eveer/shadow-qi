'use strict';
/* FEET IN GUARD (1.8.8, owner: 'the legs and feet must move while going back or forward while guarding'): a guarding fighter who is pushed or moves lifts one foot after the other; the foot on the floor stays where it is.
   For every fighter, standing guard and guard-stun only (nobody moves while crouching). Loaded after all movement files. DRAWING ONLY. */
{ const { clamp, mix, ss } = LK, MEM = new WeakMap(), N = 5;
  const low = (f, q, Z) => (f.inp && f.inp.down) || f.cguard || f.crouchGuard || f.gLow || hipFor(q) * Z < 50;
  const steps = (e, q, kit) => { const f = e.f, Z = kit.Z; if (!q || (f.state !== 'guard' && f.state !== 'blockstun') || e.y > 0 || low(f, q, Z)) return q;
    const fr = game.frame, X = e.X * e.d, hu = q.hu == null ? hipFor(q) : q.hu, J = solve(q), H = [J.f1, J.f2].map(p => [p[0] * Z, (p[1] + hu) * Z]); let m = MEM.get(f);
    if (!m || fr - m.fr > 2 || fr < m.fr || m.d !== e.d || Math.abs(X - m.X) > 60) MEM.set(f, m = { fr: -1, d: e.d, X, F: H.map(h => ({ w: X + h[0], t: -1 })), v: 0 });
    if (m.fr !== fr) { m.v = X - m.X; m.X = X; m.fr = fr; const F = m.F; let busy = false;
      F.forEach((g, i) => { const home = X + H[i][0]; if (g.t >= 0) { g.t++; const k = g.t / N; g.w = mix(g.a, home + g.lead, ss(clamp(k, 0, 1))); g.h = 10 * Math.sin(Math.PI * clamp(k, 0, 1)); if (k >= 1) { g.t = -1; g.h = 0; } else busy = true; } g.off = g.w - home; });
      if (!busy) { const i = Math.abs(F[0].off) >= Math.abs(F[1].off) ? 0 : 1, g = F[i]; if (Math.abs(g.off) > (Math.abs(m.v) > 0.3 ? 9 : 3)) { g.t = 0; g.a = g.w; g.lead = clamp(m.v * 4, -13, 13); } }
      F.forEach((g, i) => { const home = X + H[i][0]; g.w = clamp(g.w, home - 24, home + 24); }); }
    const r = { ...q, hu }; ['f1', 'f2'].forEach((n, i) => kit.place(r, n, m.F[i].w - X, H[i][1] + (m.F[i].h || 0), 1)); return r; };
  for (const key of Object.keys(CHARS)) { const kit = MO.make(key), L = LOOK[key] || kit.add({}), b = L.pose || ((e, p) => p); L.pose = function (e, p) { return steps(e, b.apply(this, arguments) || p, kit); }; } }
