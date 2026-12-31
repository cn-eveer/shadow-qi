'use strict';
/* TETSU, A REAL KARATEKA (owner: 'much more like professional martial arts'). DRAWING ONLY: his qi effects, frames and hit boxes stay as they are.
   School: hard karate (long low stances, the hip turns, one hand rips back as the other goes out, chambered kicks, stops dead) and the short body power of Chinese boxing for the qi specials (stamp, shoulder, sunk horse).
   What is new against a plain pose track:
   - the body has a third axis: tw / pt turn shoulders and hips (- = the chest opens to us, + = his back shows, all the way round for a full turn), hy turns the head. body() below draws it.
   - the hips really travel (hx) over feet that stay where they stand (feet()): a foot is planted, or it steps.
   V(hip height, lean, head, foot1, foot2, hand1, hand2, x) in stage px over the floor, from his own middle; 1 = the limb on our side. x = { hx, tw, pt, hy, c, o1, o2 (open hand), k1 (instep stretched) }
   MOVES[label] = { T: frame of the contact the keys were written for, at: contact = e.S + at, pre: wind-up [[frame, pose, ease]], X: the blow(s) [[frame, pose, ease, lock]], fin: [[share of the recovery, pose, ease]], run: upper body while a dash holds the clock, cr: ends low, spin: whole turns of the body in it, n: a short normal }
   lock 'h1' = that joint is put exactly where the game has it while the blow is live; 'h1@62,40' = on that spot. */
(() => { const { clamp, mix, ss, RAD } = LK, Z = 1.08, DOWN = 4.32, SWK = 1.12, n180 = a => ((a % 360) + 540) % 360 - 180;
/* ================= the skeleton: hips off the middle, wider shoulders (only for his own poses, marked ma) ================= */
/* the arms of a karateka (owner: 'his arms are weird'): a hand pulled back sits at the ribs, forearm level, and the elbow points back and DOWN; it never stands out behind the shoulder like a wing. Every pose of his goes through here, on the ground, in the air and in the supers */
const armFix = p => { let r = p; for (const i of ['1', '2']) { const u = n180(p['a' + i + 'u'] || 0), l = p['a' + i + 'l'] || 0; let b = n180(l - u); const B = -u; if (B <= 38 || B >= 178 || b < 25) continue; const w = clamp((b - 25) / 35, 0, 1) * clamp((178 - B) / 20, 0, 1), B1 = 38 + (B - 38) * 0.15, l0 = u + b, l1 = clamp(l0, 66, 112); if (r === p) r = { ...p }; r['a' + i + 'u'] = -mix(B, B1, w); r['a' + i + 'l'] = mix(l0, l1, w * clamp((B - 38) / 14, 0, 1)); } return r; };
{ const b = solve; solve = function (p) { if (!p || !p.ma) return b(p); const J = b(armFix(p)); const hx = p.hx || 0, d = Math.sin((p.tw || 0) * RAD) * SEG.SW * (SWK - 1), mv = (n, x) => { J[n] = [J[n][0] + x, J[n][1]]; };
  mv('s1', d + hx); mv('e1', d + hx); mv('h1', d + hx); mv('s2', hx - d); mv('e2', hx - d); mv('h2', hx - d); for (const n of ['hip', 'waist', 'sh', 'head', 'k1', 'f1', 'k2', 'f2', 'p1', 'p2']) mv(n, hx); J.ma = p; return J; }; }
/* ================= the same man, turned ================= */
const body = (J, C) => { const p = J.ma, td = J.td, n = [td[1], -td[0]], T = (p.tw || 0) * RAD, Q = (p.pt || 0) * RAD, cT = Math.cos(T), sT = Math.sin(T), cQ = Math.cos(Q), sQ = Math.sin(Q), near = cT >= -0.02 ? 1 : 2, far = 3 - near, ln = cQ >= -0.02 ? 1 : 2, lf = 3 - ln, X = (o, a, u) => [o[0] + n[0] * a + td[0] * u, o[1] + n[1] * a + td[1] * u];
  const leg = (i, c) => { const k = J['k' + i], f = J['f' + i]; seg(J['p' + i], k, 14, c); seg(k, f, 12, c); const fa = p['fa' + i]; let a; if (fa != null) a = fa * RAD; else { const s = Math.atan2(f[1] - k[1], f[0] - k[0]); a = s + mix(90, 28, p['k' + i] || 0) * RAD; } const L = 9 * (fa != null ? mix(1, 0.72, Math.abs(sQ)) : 1); seg(f, [f[0] + Math.cos(a) * L, f[1] + Math.sin(a) * L], 8, C.shoe); };
  const arm = (i, c, w) => { const s = J['s' + i], e = J['e' + i], h = J['h' + i], z = J.ds[i - 1]; if (i === near) { const k = C.skinB; seg(s, e, 14 * z, k); seg(e, h, 13 * z, k); } seg(s, e, 11 * z, c); seg(e, h, 10 * z, c); seg(mid(e, h, 0.5), h, 10.5 * z, w); const o = p['o' + i] || 0; if (o > 0.05) { const dx = h[0] - e[0], dy = h[1] - e[1], l = Math.hypot(dx, dy) || 1, a = Math.atan2(dy / l, dx / l) + 74 * RAD * o * (dx < -4 ? -1 : 1); seg(h, [h[0] + Math.cos(a) * 9.5 * o, h[1] + Math.sin(a) * 9.5 * o], 6.5, w); } dot(h, 7 * z, w); };
  leg(lf, C.pantsB); const openA = sT < -0.45; if (!openA) arm(far, C.skinB, C.wrapB);
  /* sash tails: they hang from the back of the hip */
  const bp = X(J.hip, 0, 4), kn = -11 * Math.cos(Q * 0.8), tl = clamp(p.hu / 42, 0.35, 1), tail = () => { seg(X(bp, kn, 0), [X(bp, kn, 0)[0] - 7 + Math.sin(globalT * 0.18) * 3, X(bp, kn, 0)[1] - 24 * tl], 4, C.sash || '#c23b2e'); seg(X(bp, kn + 1, 0), [X(bp, kn, 0)[0] - 2 + Math.sin(globalT * 0.15 + 1) * 3, X(bp, kn, 0)[1] - 20 * tl], 3, C.sash || '#c23b2e'); };
  if (sQ < 0.3) tail();
  const wi = 24 + 6 * Math.abs(sT), r = wi / 2, V0 = X(J.hip, 0, 0), V1 = J.sh; seg(V0, V1, 24, C.skin); LK.path([X(V0, -12, 0), X(V0, 12, 0), X(V1, r, 1), X(V1, r - 4, 9), X(V1, -r + 4, 9), X(V1, -r, 1)], true); ctx.fillStyle = C.vest; ctx.fill();
  { /* the open front of the vest is a strip of a cylinder: only the part that looks at us */ let a = Math.atan2(sT, cT) / RAD; const lo = Math.max(-178, a - 52), hi = Math.min(-2, a + 52), lo2 = Math.max(-178, a - 412), hi2 = Math.min(-2, a - 308), sh = (l, h) => { if (h - l < 4) return; const x0 = Math.cos(l * RAD), x1 = Math.cos(h * RAD), P = [X(V0, x0 * 12, 2), X(V1, x0 * r, 0), X(V1, x0 * (r - 5), 7.5), X(V1, x1 * (r - 5), 7.5), X(V1, x1 * r, 0), X(V0, x1 * 12, 2)]; LK.path(P, true); ctx.fillStyle = C.skin; ctx.fill(); if (l > -176) seg(P[0], P[1], 2.5, C.vestB); if (h < -4) seg(P[5], P[4], 2.5, C.vestB); }; sh(lo, hi); sh(lo2, hi2);
    if (sT > 0.35) seg(X(V0, 12 * cT * 0.6, 8), X(V1, r * cT * 0.6, 2), 2.2, C.vestB); /* the seam down his back */
    for (let i = -5; i <= 5; i++) { const q = a + i * 27, s = Math.sin(q * RAD); if (s > 0.12) continue; const dp = 2 + 8 * Math.max(0, Math.cos(i * 27 * RAD)); dot(X(V1, Math.cos(q * RAD) * 10, -dp), i ? 2.3 : 3.2, C.bead || '#7a4b2a'); } }
  seg(X(bp, -11 - Math.abs(sQ), 0), X(bp, 11 + Math.abs(sQ), 0), 7, C.belt); if (sQ >= 0.3) tail();
  leg(ln, C.pants); if (openA) arm(far, mixCol(C), C.wrapB);
  for (const i of [far, near]) seg(X(J.sh, 0, 5), [mix(J.sh[0], J['s' + i][0], 0.72), mix(J.sh[1], J['s' + i][1], 0.72) + 1], 8, C.skin); // (the neck slopes into the shoulders)
  /* head: it follows the eyes, not the back */
  seg(J.sh, J.head, 9, C.skin); const hy = (p.hy || 0) * RAD, cH = Math.cos(hy), sH = Math.sin(hy), hd = J.hdir || td; ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(-Math.atan2(hd[0], hd[1])); if (cH < 0) ctx.scale(-1, 1); const aH = Math.abs(cH);
  dot([0, 0], 12, C.skin); ctx.fillStyle = C.hair; ctx.beginPath(); if (sH > 0.6) ctx.arc(0, 0, 12.8, 0, 7); else ctx.arc(0, 0, 12.8, Math.PI * 0.12, Math.PI * mix(1.0, 1.2, clamp(1 + Math.min(0, sH) * 1.6, 0, 1))); ctx.closePath(); ctx.fill(); dot([-7 * aH, 12], 4.2, C.hair); dot([-2, 15.5], 5.4, C.hair); seg([-6, 14], [-12, 11 + Math.sin(globalT * 0.2) * 2], 2.2, C.sash || '#c23b2e');
  ctx.fillStyle = C.band; ctx.fillRect(-12.6, 3, 25, 3.5);
  if (sH <= 0.6) { const eye = q => { const z = -Math.sin(q); if (z < -0.02) return; const x = Math.cos(q) * 8.3 * (cH < 0 ? -1 : 1); dot([x, 0.5], 2.2, '#ffffff'); dot([x + 0.9 * aH, 0.5], 1.2, '#111111'); seg([x - 3, 4.2], [x + 3, 3.2], 2, C.hair); }; eye(hy - 25 * RAD); eye(hy + 25 * RAD); if (Math.abs(sH) < 0.6) dot([-1, -1], 2.6, C.skinB); }
  ctx.restore(); arm(near, C.skin, C.wrap); };
const mixCol = C => C.skin;
{ const b = drawBrawler; drawBrawler = function (J, C, o) { return J.ma ? body(J, C, o || {}) : b.apply(this, arguments); }; }

/* the engine's own flat flip for the lariat is off: he really turns */
{ const b = drawBody; drawBody = function (key, p, x, y, d, h, o) { const f = LKF_NOW; return b.call(this, key, p, x, y, d, h, key === 'brawler' && o && o.sx != null && f && f.key === key && f.move && f.move.label === 'Cyclone Lariat' && f.y < 20 ? { ...o, sx: 1 } : o); }; }

/* ================= poses ================= */
const LIMB = [['a1u', 'a1l', 1], ['a2u', 'a2l', 1], ['l1u', 'l1l', -1], ['l2u', 'l2l', -1]], OTHER = ['t', 'c', 'hd', 'tw', 'pt', 'hy', 'hu', 'hx', 'x1', 'y1', 'x2', 'y2', 'o1', 'o2', 'k1', 'k2', 'za1', 'za2', 'zl1', 'zl2'];
const arm0 = a => { while (a < -150) a += 360; while (a >= 210) a -= 360; return a; };
const bend = (p, L) => { let b = n180((p[L[1]] || 0) - (p[L[0]] || 0)); if (L[2] > 0 && b < -40) b += 360; if (L[2] < 0 && b > 100) b -= 360; return b; };
/* put one joint on a point (stage px over his feet), the limb solves itself */
const place = (q, n, X, Y, k, sg) => { if (k <= 0) return; const J = solve(q), arm = n[0] === 'h', i = n[1], L = LIMB[(arm ? 0 : 2) + (i === '2' ? 1 : 0)], o = J[(arm ? 's' : 'p') + i], zz = Math.cos((q[(arm ? 'za' : 'zl') + i] || 0) * RAD), a = (arm ? SEG.UA : SEG.TH) * zz, b = (arm ? SEG.LA : SEG.SH) * zz, S1 = sg || L[2], dx = X / Z - o[0], dy = Y / Z - q.hu - o[1], d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 1, a + b - 0.1), g = Math.atan2(dx, -dy) / RAD, A = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1)) / RAD, B = Math.acos(clamp((b * b + d * d - a * a) / (2 * b * d), -1, 1)) / RAD, u = g - S1 * A, f = S1 * (A + B), u0 = q[L[0]], b0 = bend(q, L); q[L[0]] = u0 + n180(u - u0) * k; q[L[1]] = q[L[0]] + mix(b0, f, k); };
const V = (H, t, hd, f1, f2, h1, h2, x) => { if (x && x.tw < -57 && x.tw > -130 && h1[0] - h2[0] > 18) { const h = h1, o = x.o1; h1 = h2; h2 = h; x = { ...x, o1: x.o2, o2: o }; } /* chest to us: the arm on our side is the REAR one now, so the hands never cross his chest */ const q = { ma: 1, t, c: 0, hd, tw: 0, pt: 0, hy: 0, hx: 0, a1u: 20, a1l: 90, a2u: 20, a2l: 90, l1u: 30, l1l: -10, l2u: -20, l2l: -50, hu: H / Z, ...(x || {}) }; q.hx /= Z; q.x1 = f1[0]; q.y1 = f1[1] || 0; q.x2 = f2[0]; q.y2 = f2[1] || 0; q.at = { h1, h2, f1: [f1[0], q.y1 + DOWN], f2: [f2[0], q.y2 + DOWN] }; place(q, 'h1', h1[0], h1[1], 1); place(q, 'h2', h2[0], h2[1], 1); for (const [n, f, y] of [['f1', f1, q.y1], ['f2', f2, q.y2]]) if (y <= 12) stand1(q, n, f[0], y + DOWN); else place(q, n, f[0], y + DOWN, 1); return q; };
/* a standing leg is never folded under him: the knee turns out toward us (a shorter leg on the screen), the rear one nearly straight, the front one bent */
const legZ = (q, i, X, Y, w) => { const J = solve(q), o = J['p' + i], d = Math.hypot(X / Z - o[0], Y / Z - q.hu - o[1]), f = clamp((X / Z - o[0] + 6) / 26, 0, 1), f0 = f * clamp((80 - q.hu * Z) / 14, 0.2, 1), sq = clamp((-(q.pt || 0) - 50) / 25, 0, 1), r = mix(mix(1.03, 1.1, sq), 1.1, f0), z = Math.acos(clamp(d * r / (SEG.TH + SEG.SH), 0.45, 1)) / RAD; q['zl' + i] = z * w; return sq > 0.5 && f < 0.5 ? 1 : 0; };
const stand1 = (q, n, X, Y) => { const g = legZ(q, n[1], X, Y, 1); place(q, n, X, Y, 1, g); };
/* any picture as a pose of this kind */
const full = p => { const r = { ...p, ma: 1, hu: p.hu == null ? hipFor(p) : p.hu }; if (p.x1 == null || !p.ma) { const J = solve(r); r.x1 = J.f1[0] * Z; r.y1 = Math.max(0, (J.f1[1] + r.hu) * Z - DOWN); r.x2 = J.f2[0] * Z; r.y2 = Math.max(0, (J.f2[1] + r.hu) * Z - DOWN); } return r; };
const blendW = (a, b, k) => { const r = { ...b }; for (const L of LIMB) { const m = L[2] > 0 ? arm0 : n180, u = m(a[L[0]] || 0); r[L[0]] = mix(u, m(b[L[0]] || 0), k); r[L[1]] = r[L[0]] + mix(bend(a, L), bend(b, L), k); } for (const n of OTHER) r[n] = mix(a[n] || 0, b[n] || 0, k); return r; };
/* who moves first: the foot, the hips, the belly, two frames later the shoulders, last the fist */
const LEAD = { l1u: 2.2, l2u: 2.6, x1: 2.6, y1: 2.6, x2: 2.6, y2: 2.6, hx: 2.1, hu: 1.8, pt: 2.4, t: 1.3, c: 1.1, tw: 1.2, hd: 0.6, hy: 0.6 };
const hit4 = k => Math.pow(k, 2.1), hit3 = k => Math.pow(k, 1.4), settle = k => 1 - Math.pow(1 - k, 2.2), fall = k => k * k, lin = k => k;
const at1 = (K, t) => { if (t <= K[0][0]) return [0, 0, 0]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) return [i - 1, i, (K[i][2] || ss)((t - K[i - 1][0]) / Math.max(0.01, K[i][0] - K[i - 1][0]))]; return [K.length - 1, K.length - 1, 0]; };
const track = (K, t, m) => { const s1 = m.lead === '2' ? 'a2u' : 'a1u', P = K.map(k => ({ ...k[1] })), kl = m.kick ? ['l1u', 'x1', 'y1', 'k1'] : [];
  for (const q of P) for (const L of LIMB) { const b = bend(q, L); q[L[0]] = (L[2] > 0 ? arm0 : n180)(q[L[0]] || 0); q[L[1]] = b; }
  const v = (n, tt) => { const [i, j, k] = at1(K, tt); return mix(P[i][n] || 0, P[j][n] || 0, k); }, r = { ma: 1 }, g = Math.min(1, t / 4) * (m.n ? 0.55 : 1), ld = n => kl.includes(n) || n === s1 && !m.kick ? 0 : (LEAD[n] == null ? 0.7 : LEAD[n]) * g;
  for (const L of LIMB) { const d = ld(L[0]); r[L[0]] = v(L[0], t + d); r[L[1]] = r[L[0]] + v(L[1], t + d); } for (const n of OTHER) r[n] = v(n, t + ld(n)); return r; };

/* ================= the feet: planted, or stepping ================= */
const feet = (q, e, m, o = {}) => { const fr = game.frame, F = m.ft || (m.ft = {}), fresh = F.fr !== fr, far = fr - (F.fr == null ? -99 : F.fr) > 4 || F.d !== e.d; F.fr = fr; F.d = e.d; const thr = o.thr == null ? 4 : o.thr, sp = o.v || 0;
  for (const i of ['1', '2']) { let s = F[i]; const y = q['y' + i], des = e.X + e.d * (q['x' + i] + (o.v ? sp : 0)), J = solve(q), ax = J['f' + i][0] * Z, ay = (J['f' + i][1] + q.hu) * Z + e.y; if (!s || far) s = F[i] = { x: des, n: 0, k: 0, from: des };
    if (y > 8) { if (ay < DOWN + 1) place(q, 'f' + i, ax, DOWN + 1 - e.y, 1); s.x = e.X + e.d * ax; s.n = 0; s.up = 1; q['fa' + i] = ay < 15 && !(q['k' + i] > 0.3) ? 0 : null; if (o.legs !== false) continue; }
    if (fresh) { if (s.up) { s.up = 0; s.n = 3; s.k = 0; s.from = s.x; } const ot = F[i === '1' ? '2' : '1'], dv = Math.abs(des - s.x); if (!s.n && dv > thr && !(o.turn && ot && ot.n && dv < thr * 2.2)) { s.n = Math.round(clamp(dv / 11, 3, o.turn ? 6 : 6)); s.k = 0; s.from = s.x; } if (s.n) { s.k++; const k = ss(s.k / s.n); s.now = mix(s.from, des, k); s.h = Math.min(11, Math.abs(des - s.from) * 0.22) * Math.sin(Math.PI * Math.min(1, s.k / s.n)); if (s.k >= s.n) { s.x = des; s.n = 0; s.h = 0; } } }
    const X = (s.n ? s.now : s.x), lx = (X - e.X) * e.d, ly = DOWN + y + (s.n ? s.h || 0 : 0) - e.y;
    { const g = legZ(q, i, lx, ly, 1); place(q, 'f' + i, lx, ly, 1, g); } /* what the leg cannot reach lifts the heel: the toes stay */ const K = solve(q), fx = K['f' + i][0] * Z, fy = (K['f' + i][1] + q.hu) * Z + e.y, tx = lx + 9, ty = DOWN + (s.n ? s.h || 0 : 0); q['fa' + i] = clamp(Math.atan2(ty - fy, Math.max(2.5, tx - fx)) / RAD, -80, 20); }
  return q; };

/* ================= the moves ================= */
const M = {
/* LEAD SNAP PUNCH: the hip flicks it out, the hand is home before they feel it */
'Qi Jab': { ext: 'h1', T: 8, n: 1, pre: [[3.2, V(61, -2, 2, [25], [-29], [14, 104], [34, 116], { hx: -8, tw: -44, pt: -22, hy: -8 })]],
  X: [[8, V(58, 7, -2, [41], [-40, 5], [70, 114], [2, 82], { hx: 9, tw: 66, pt: 44 }), hit4, 'h1']],
  fin: [[0.2, V(60, 3, 0, [40], [-34, 3], [28, 104], [20, 116], { hx: 6, tw: 14, pt: 10 }), settle], [0.55, V(62, 4, 0, [36], [-26, 2], [40, 112], [20, 114], { hx: 5, tw: -12, pt: -10 })]] },
/* REVERSE PUNCH: the far leg steps in, and heel, hip, shoulder and fist are one line; the other fist is ripped home to the hip */
'Qi Palm': { ext: 'h1', T: 12, pre: [[4.6, V(60, -3, 3, [-8], [10, 9], [-8, 84], [44, 112], { hx: -4, tw: -40, pt: -30, hy: -10 })], [8, V(54, -5, 5, [-24], [40], [-18, 74], [52, 112], { hx: 0, tw: -74, pt: -52, hy: -16 })]],
  X: [[12, V(54, 4, -2, [-46, 4], [50], [74, 114], [-14, 72], { hx: 15, tw: 76, pt: 56 }), hit4, 'h1']],
  fin: [[0.1, V(50, 5, -3, [-47, 4], [51], [77, 109], [-17, 70], { hx: 17, tw: 82, pt: 60 }), settle], [0.46, V(51, 3, -1, [-45, 3], [50], [74, 107], [-15, 71], { hx: 14, tw: 74, pt: 52 })], [0.74, V(60, 3, 0, [-6, 6], [30], [46, 104], [12, 96], { hx: 8, tw: 14, pt: 6 })]] },
/* FRONT SNAP KICK: knee first, the hip pushes it through, back to the knee, down */
'Quick Kick': { ext: 'f1', T: 8, n: 1, kick: 1, pre: [[3, V(70, 4, 0, [14, 34], [-12], [36, 108], [22, 114], { hx: -4, tw: -10, pt: -10 })], [5, V(78, -2, 3, [12, 58], [-8], [34, 112], [20, 118], { hx: -2, tw: 0, pt: 6 })]],
  X: [[8, V(80, -19, 16, [71, 113], [-6, 3], [-22, 84], [12, 124], { hx: 5, tw: -42, pt: 36, k1: 0.7 }), hit4, 'f1']],
  fin: [[0.2, V(79, -8, 8, [14, 60], [-6], [8, 98], [20, 118], { hx: 0, tw: -14, pt: 10 }), settle], [0.5, V(62, 5, 0, [38], [-20, 3], [44, 110], [20, 112], { hx: 6, tw: 6, pt: 4 })]] },
/* HIGH ROUNDHOUSE from the rear leg: chamber at the side, the standing heel turns, one long diagonal from the head to the instep */
'Axe Kick': { ext: 'f1', T: 12, kick: 1, pre: [[4, V(62, 7, -3, [-20, 6], [14], [40, 110], [18, 108], { hx: 3, tw: 34, pt: -24 })], [8.4, V(76, -12, 11, [-17, 60], [2], [44, 116], [14, 116], { hx: 0, tw: 46, pt: 10 })]],
  X: [[12, V(79, -31, 26, [68, 116], [-15, 5], [-66, 92], [-8, 118], { hx: -4, tw: -62, pt: 70, k1: 1, hy: -14 }), lin, 'f1@68,116']],
  fin: [[0.3, V(78, -20, 17, [24, 48], [-13, 3], [-44, 90], [2, 118], { hx: -2, tw: -40, pt: 40, k1: 0.5 })], [0.56, V(60, -4, 4, [42], [-14], [8, 84], [28, 112], { hx: 2, tw: -48, pt: -30, hy: -10 }), fall], [0.8, V(60, 2, 1, [40], [-20], [30, 98], [22, 112], { hx: 4, tw: -26, pt: -20 })]] },
/* LOW PUNCH out of a horse that drops first: the back stays straight */
'Low Jab': { ext: 'h1', T: 8, n: 1, cr: 1, pre: [[3.4, V(44, 4, 0, [34], [-32], [16, 76], [42, 86], { hx: -4, tw: -56, pt: -40, hy: -12 })]],
  X: [[8, V(35, 17, -8, [46], [-40, 2], [61, 40], [-8, 58], { hx: 9, tw: 70, pt: 36 }), hit4, 'h1@61,40']],
  fin: [[0.18, V(33, 19, -9, [47], [-41, 2], [60, 38], [-10, 56], { hx: 10, tw: 76, pt: 40 }), settle], [0.55, V(42, 10, -3, [38], [-30], [46, 72], [16, 84], { hx: 2, tw: 6 })]] },
/* LOW KICK: cut across, shin and hip, the arm swings against it */
'Low Kick': { ext: 'f1', T: 8, n: 1, cr: 1, kick: 1, pre: [[4, V(47, 10, -4, [-13, 15], [-4], [44, 84], [24, 88], { hx: -2, tw: 40, pt: -20 })]],
  X: [[8, V(47, -24, 20, [52, 12], [-12], [-52, 66], [6, 92], { hx: -8, tw: -60, pt: 56, k1: 0.8, hy: -12 }), hit4, 'f1@52,12']],
  fin: [[0.22, V(47, -14, 12, [18, 24], [-12], [-32, 68], [12, 92], { hx: -6, tw: -36, pt: 26 }), settle], [0.55, V(43, 10, -3, [32], [-26], [42, 82], [24, 88], { hx: 0 })]] },
/* FLOOR SWEEP: a whole turn on the standing foot (his back goes by), down on one hand, the heel shaves the floor */
'Qi Sweep': { ext: 'f1', T: 12, cr: 1, kick: 1, spin: 1, pre: [[3.4, V(48, 14, -6, [10, 9], [-8], [26, 80], [34, 80], { hx: 0, tw: 60, pt: 40, hy: 10 })], [7.4, V(36, 22, -8, [-24, 9], [4], [26, 58], [-4, 52], { hx: 2, tw: 200, pt: 84, hy: 205 }), lin]],
  X: [[12, V(28, -54, 46, [62, 12], [-6], [-16, 100], [-62, 9], { hx: -4, tw: 306, pt: -40, hy: 348, k1: 0.5 }), lin, 'f1@62,12']],
  fin: [[0.16, V(27, -56, 48, [58, 10], [-6], [-20, 102], [-63, 8], { hx: -4, tw: 300, pt: -44, hy: 348 }), settle], [0.42, V(30, -40, 36, [48, 4], [-8], [0, 92], [-58, 16], { hx: -4, tw: 310, pt: -40, hy: 350 })], [0.84, V(42, 6, 0, [34], [-24], [38, 80], [20, 86], { tw: 350, hy: 360 })]] },
/* SPIRAL UPPERCUT: wrung down like a cloth, then heel, hip, shoulder, fist, up onto the toes; the other fist goes down */
'Rising Fist': { T: 16, soon: 1, pre: [[5, V(56, 8, -2, [22], [-26], [2, 68], [44, 104], { hx: -4, tw: -50, pt: -30, hy: -8 })], [12.2, V(40, 20, -8, [20], [-22, 5], [-26, 40], [36, 82], { hx: -8, tw: -92, pt: -58, hy: -20 })]],
  X: [[16, V(74, 4, 5, [20, 4], [-16, 6], [46, 128], [4, 72], { hx: 8, tw: 74, pt: 60 }), hit4, 'h1@46,128']],
  fin: [[0.12, V(82, -9, 14, [15, 6], [-9, 7], [36, 154], [-4, 66], { hx: 7, tw: 92, pt: 70 }), settle], [0.46, V(81, -8, 13, [15, 6], [-9, 7], [35, 152], [-4, 67], { hx: 6, tw: 88, pt: 64 })], [0.72, V(58, 6, -1, [28], [-24], [44, 108], [10, 92], { hx: 3, tw: 26, pt: 10 })]] },
/* LEAPING FIST: the rear leg kicks him forward in the air, the whole body is an arrow, and he lands through the punch in a deep drop */
'Meteor Fist': { ext: 'h1', T: 16, T2: 25, air: 1, pre: [[5, V(58, 8, -2, [22], [-28], [-14, 84], [40, 106], { hx: -4, tw: -40, pt: -24 })], [11, V(40, 24, -12, [24], [-24, 5], [-34, 66], [34, 82], { hx: -6, tw: -72, pt: -40, hy: -12 })], [14, V(80, 6, 0, [16, 12], [-14, 6], [-22, 120], [40, 128], { hx: 4, tw: -50, pt: -20 }), hit4]],
  fly: [[3, V(74, 8, -2, [30, 48], [-14, 18], [-32, 122], [48, 128], { hx: 0, tw: -76, pt: -30, hy: -16 })], [7, V(70, 20, -10, [22, 44], [-84, 48], [-38, 128], [54, 118], { hx: 0, tw: -84, pt: -36, hy: -18 })]], drop: V(66, 34, -20, [20, 34], [-88, 40], [14, 126], [14, 106], { hx: -2, tw: 0, pt: 8, hy: -6 }),
  X: [[16, V(62, 44, -28, [16, 28], [-90, 32], [62, 117], [-44, 100], { hx: -4, tw: 80, pt: 50, k2: 1 }), hit4, 'h1'], [19, V(33, 24, -12, [54], [-46, 4], [60, 98], [-38, 74], { hx: 10, tw: 84, pt: 50 }), settle], [22, V(40, 14, -6, [44], [-30, 4], [46, 96], [-14, 82], { hx: 10, tw: 50, pt: 10 })], [25, V(76, -14, 12, [47, 64], [-8], [-26, 90], [24, 120], { hx: 2, tw: -40, pt: 36 }), hit4, 'f1@47,64']],
  fin: [[0.14, V(32, 12, -4, [58], [-44, 3], [64, 84], [-30, 96], { hx: 12, tw: 62, pt: 30 }), fall], [0.46, V(34, 8, -2, [57], [-42, 2], [60, 86], [-28, 96], { hx: 9, tw: 54, pt: 24 })], [0.76, V(58, 4, 0, [38], [-24], [46, 108], [18, 108], { hx: 5, tw: 0 })]] },
/* ONE PALM: cross-step, stamp, and the palm leaves the hip with the elbow locked; the other one mirrors it behind him */
'Qi Drive Palm': { ext: 'h1', T: 16, pre: [[5, V(60, 2, 1, [22], [20, 8], [6, 88], [36, 96], { hx: 2, tw: -20, pt: 20, o1: 1, o2: 1 })], [11.6, V(66, -6, 6, [30, 28], [2], [-24, 82], [44, 116], { hx: -4, tw: -78, pt: -44, hy: -18, o1: 1, o2: 1 })]],
  X: [[16, V(48, 2, 0, [58], [-28], [81, 112], [-50, 98], { hx: 15, tw: 84, pt: 40, o1: 1, o2: 1 }), hit4, 'h1']], run: V(56, 12, -6, [40], [-40], [-18, 84], [46, 112], { hx: 0, tw: -60, pt: -10, o1: 1, o2: 1 }),
  fin: [[0.1, V(43, 2, 0, [60], [-29], [82, 106], [-54, 90], { hx: 16, tw: 88, pt: 42, o1: 1, o2: 1 }), settle], [0.5, V(44, 1, 0, [59], [-28], [80, 102], [-52, 88], { hx: 15, tw: 86, pt: 40, o1: 1, o2: 1 })], [0.78, V(56, 3, 0, [40], [-22], [48, 98], [4, 86], { hx: 6, tw: 20, pt: 6, o1: 0.6, o2: 0.6 })]] },
/* HEAD BUTT: both hands take hold of the air, he bends like a bow, the forehead goes in and the hands rip apart */
'Iron Brow': { T: 14, at: 0, pre: [[4.4, V(58, 6, 0, [30], [-28], [58, 118], [54, 106], { hx: 2, tw: -4, o1: 0.8, o2: 0.8 })], [9.6, V(54, -24, 20, [44, 6], [-14], [32, 108], [28, 96], { hx: -14, c: -12, tw: -10, pt: -16 })], [12, V(50, 4, 6, [52], [-34, 4], [14, 66], [24, 60], { hx: -2, c: -2, o1: 0.6, o2: 0.6 })]],
  X: [[14, V(42, 40, -2, [54], [-48, 5], [-2, 92], [2, 48], { hx: 11, c: 10, tw: 6 }), lin]],
  fin: [[0.08, V(37, 46, 0, [56], [-50, 5], [-10, 100], [-8, 44], { hx: 13, c: 12, tw: 4 }), settle], [0.3, V(40, 34, -8, [54], [-46, 4], [-14, 90], [-12, 50], { hx: 11, c: 8 })], [0.56, V(58, -8, 10, [40], [-24], [-8, 78], [-22, 82], { hx: 0, tw: -50, pt: -40, hy: -14 })], [0.78, V(61, 0, 3, [36], [-24], [18, 88], [2, 88], { hx: 2, tw: -30, pt: -20 })]] },
/* SHOULDER: the arms wrap, he turns shoulder and back into them and sits down into a horse as it lands */
'Shoulder Charge': { T: 16, T2: 30, pre: [[4.6, V(60, 4, 0, [20], [-26], [40, 112], [-10, 98], { hx: -2, tw: -58, pt: -30, hy: -14 })], [10.6, V(48, 14, -6, [18], [-24, 5], [14, 70], [28, 106], { hx: -8, tw: -30, pt: -20, hy: -8 })]],
  X: [[16, V(46, 34, -22, [50], [-44, 5], [38, 66], [42, 82], { hx: 20, tw: 84, pt: 60, hy: 8 }), hit4], [26.5, V(52, 20, -12, [34], [-34, 3], [30, 78], [34, 88], { hx: 6, tw: 60, pt: 30 }), ss], [30, V(36, 24, -14, [58], [-34], [40, 56], [44, 72], { hx: 24, tw: 87, pt: 74, hy: 10 }), hit4]], run: V(52, 36, -24, [40], [-40], [34, 72], [40, 88], { hx: 4, tw: 80, pt: 20, hy: 8 }),
  fin: [[0.12, V(33, 20, -12, [59], [-35], [38, 52], [42, 66], { hx: 23, tw: 87, pt: 78, hy: 10 }), settle], [0.5, V(35, 14, -8, [57], [-33], [36, 56], [38, 70], { hx: 20, tw: 80, pt: 66, hy: 8 })], [0.78, V(58, 5, 0, [36], [-24], [44, 100], [20, 106], { hx: 5, tw: 24, pt: 10 })]] },
/* PUSH-PARRY: the two hands turn one wheel, he only sits back on the rear leg */
'Push Parry': { T: 8, pre: [[2.8, V(64, 2, 2, [28], [-20], [18, 80], [42, 128], { hx: -2, tw: -34, pt: -20, o1: 1, o2: 1 })], [5.4, V(58, 0, 3, [36], [-16], [50, 66], [14, 122], { hx: -4, tw: 0, pt: -20, o1: 1, o2: 1 })]],
  X: [[8, V(52, -1, 5, [45, 3], [-18], [67, 112], [40, 74], { hx: 0, tw: 38, pt: -20, o1: 1, o2: 1 }), ss, 'h1']],
  fin: [[0.24, V(56, -3, 5, [42, 3], [-18], [58, 84], [22, 62], { hx: -4, tw: 14, pt: -22, o1: 1, o2: 1 })], [0.52, V(68, -1, 2, [32], [-18], [30, 66], [-6, 72], { hx: 0, tw: -34, pt: -30, hy: -8, o1: 0.8, o2: 0.8 })], [0.74, V(71, 1, 1, [30], [-19], [24, 72], [-8, 76], { hx: 0, tw: -38, pt: -32, hy: -8, o1: 0.4, o2: 0.4 })]] },
/* QI WAVE: the palm goes down and far round behind him, scrapes over the floor and scoops the wave up, the whole body unwinds after it */
'Qi Wave': { ext: 'h1', T: 19, at: 0, pre: [[6, V(58, 0, 3, [28], [-26], [14, 62], [50, 118], { hx: -4, tw: -52, pt: -34, hy: -12, o1: 1, o2: 1 })], [12, V(40, -14, 14, [48, 3], [-22], [-66, 60], [42, 116], { hx: -14, tw: -100, pt: -62, hy: -24, o1: 1, o2: 1 })], [16, V(36, 16, -6, [48], [-26], [-8, 26], [40, 100], { hx: 0, tw: -52, pt: -36, hy: -12, o1: 1, o2: 1 }), fall]],
  X: [[19, V(48, 14, -6, [50], [-46, 5], [79, 102], [56, 86], { hx: 14, tw: 40, pt: 40, o1: 1, o2: 1 }), hit3, 'h1@79,102']],
  fin: [[0.12, V(45, 16, -8, [51], [-47, 5], [82, 104], [60, 86], { hx: 17, tw: 40, pt: 42, o1: 1, o2: 1 }), settle], [0.4, V(46, 14, -6, [51], [-46, 5], [81, 103], [58, 85], { hx: 16, tw: 40, pt: 40, o1: 1, o2: 1 })], [0.68, V(50, 5, 0, [48], [-40, 4], [70, 106], [-16, 74], { hx: 10, tw: 70, pt: 40, o1: 1 })], [0.84, V(58, 3, 1, [40], [-26], [52, 106], [2, 86], { hx: 5, tw: 22, pt: 8, o1: 0.6 })]] },
/* STAMP: knee to the waist, one breath, and the flat sole goes down with everything he weighs: a square horse, both fists pressed down */
'Earth Stomp': { T: 17, at: 0, kick: 1, pre: [[4.4, V(56, 8, -2, [22], [-14], [30, 70], [10, 66], { hx: -6, tw: -20, pt: -20 })], [10.4, V(76, -8, 9, [26, 76], [-4], [44, 108], [-40, 100], { hx: -4, tw: -52, pt: -30, hy: -12 })], [13.8, V(79, -11, 11, [28, 84], [-4, 3], [44, 110], [-42, 102], { hx: -5, tw: -60, pt: -34, hy: -14 })]],
  X: [[17, V(40, 1, 2, [48], [-36], [40, 58], [-24, 56], { hx: 6, tw: -76, pt: -80, hy: -26 }), fall]],
  fin: [[0.1, V(33, 3, 1, [49], [-38], [42, 46], [-28, 45], { hx: 6, tw: -80, pt: -84, hy: -28 }), settle], [0.5, V(36, 0, 3, [49], [-38], [41, 50], [-27, 49], { hx: 6, tw: -78, pt: -82, hy: -26 })], [0.78, V(56, 2, 1, [36], [-26], [36, 88], [8, 86], { hx: 3, tw: -36, pt: -30, hy: -8 })]] },
/* LARIAT: wound up with his chest away from them, then the straight arm goes round with the whole back behind it, a second full turn, and he ends wrapped in his own arms (arms: see whirl) */
'Cyclone Lariat': { T: 19, T2: 33, whole: 1, spin: 1, pre: [[6, V(60, 2, 2, [26], [-22], [8, 96], [44, 112], { hx: -4, tw: -60, pt: -30, hy: -12 })], [14, V(50, -6, 8, [30], [-22], [-50, 96], [40, 104], { hx: -12, tw: -124, pt: -64, hy: -34 })]],
  X: [[19, V(55, 2, 0, [34], [-32, 4], [55, 110], [-50, 106], { hx: -9, tw: 84, pt: 48 }), lin], [22, V(53, 3, -1, [34], [-32, 4], [56, 110], [-50, 104], { hx: -7, tw: 104, pt: 60, hy: 20 }), settle], [27, V(57, 0, 0, [-14, 7], [10], [-40, 108], [50, 108], { hx: 0, tw: 262, pt: 0, hy: 262 }), fall], [32.6, V(54, 4, 0, [36], [-32, 4], [56, 110], [-50, 106], { hx: 0, tw: 446, pt: 48, hy: 360 }), lin], [42, V(50, 5, 0, [37], [-33, 4], [54, 106], [-46, 100], { hx: 2, tw: 462, pt: 60, hy: 364 }), settle]],
  mod: (q, e, K, tt) => { const u = tt < 11 ? ss(tt / 11) : tt > 42 ? 1 - ss((tt - 42) / 11) : 1; if (u <= 0) return; const lag = tt > 14 && tt < 19 ? 6 * (19 - tt) / 5 : tt > 22 && tt < 32 ? 14 : 0; [['1', -90], ['2', 90]].forEach(([i, o]) => { const f = (q.tw + o - lag) * RAD, c = Math.cos(f), a = (c >= 0 ? 90 : -90) + (i === '1' ? 3 : -4), z = Math.acos(clamp(Math.abs(c), 0.14, 0.84)) / RAD, b = q['a' + i + 'u'], b2 = q['a' + i + 'l']; q['a' + i + 'u'] = b + n180(a - b) * u; q['a' + i + 'l'] = b2 + n180(a + 4 * Math.sign(c) - b2) * u; q['za' + i] = z * u * (Math.sin(f) <= 0 ? 1 : -1); }); },
  fin: [[0.42, V(46, 8, -2, [38], [-32, 3], [10, 96], [30, 84], { hx: 2, tw: 420, pt: 40, hy: 362 }), settle], [0.6, V(48, 6, -1, [37], [-31, 2], [10, 94], [30, 84], { hx: 2, tw: 412, pt: 34, hy: 360 })], [0.78, V(60, 3, 0, [32], [-24], [42, 106], [20, 108], { hx: 2, tw: 356, hy: 360 })]] },
/* ---- strings: each blow has already loaded the next one on the other side ---- */
/* jab, REVERSE: the far fist over the front leg, chest thrown open */
'Twin Qi Jab': { ext: 'h2', T: 10, n: 1, lead: '2', pre: [[4.6, V(57, 2, 0, [38], [-34, 3], [52, 110], [-18, 80], { hx: 0, tw: 62, pt: 40 })]],
  X: [[10, V(55, 7, -3, [48], [-46, 6], [-18, 74], [66, 120], { hx: 14, tw: -78, pt: -58, hy: -14 }), hit4, 'h2']],
  fin: [[0.14, V(52, 8, -3, [49], [-46, 6], [-20, 72], [68, 115], { hx: 15, tw: -84, pt: -62, hy: -14 }), settle], [0.5, V(58, 4, 0, [40], [-28, 3], [6, 92], [46, 112], { hx: 6, tw: -46, pt: -30, hy: -6 })]] },
/* two palms, one over the other, out of the belly */
'Qi Palm Thrust': { ext: 'h1', T: 12, pre: [[4, V(58, -2, 3, [34], [-26], [-6, 86], [16, 78], { hx: -4, tw: -50, pt: -26, o1: 1, o2: 1 })], [8, V(50, -9, 10, [42, 12], [-20], [-16, 92], [-8, 62], { hx: -10, tw: -64, pt: -30, hy: -10, o1: 1, o2: 1 })]],
  X: [[12, V(47, 14, -6, [52], [-42, 4], [58, 108], [58, 74], { hx: 9, tw: 14, pt: 10, o1: 1, o2: 1 }), hit4]],
  fin: [[0.12, V(43, 16, -8, [53], [-43, 4], [66, 106], [66, 70], { hx: 13, tw: 14, pt: 10, o1: 1, o2: 1 }), settle], [0.46, V(46, 10, -3, [52], [-41, 3], [62, 104], [60, 70], { hx: 11, tw: 12, pt: 8, o1: 1, o2: 1 })], [0.74, V(60, 4, 0, [36], [-24], [44, 104], [22, 98], { hx: 4 })]] },
/* up through the middle onto one leg: knee, hip, fist */
'Rising Upper': { T: 15, pre: [[5, V(54, 10, -3, [30], [-24], [-6, 62], [44, 100], { hx: -2, tw: -56, pt: -30, hy: -8 })], [11, V(38, 24, -10, [26], [-20, 4], [-20, 42], [38, 76], { hx: -4, tw: -84, pt: -50, hy: -16 })]],
  X: [[15, V(78, -2, 8, [26, 40], [-4, 5], [45, 131], [-2, 74], { hx: 4, tw: 76, pt: 50, k1: 0.6 }), hit4, 'h1']],
  fin: [[0.12, V(83, -12, 17, [20, 48], [-3, 7], [30, 164], [-10, 66], { hx: 4, tw: 90, pt: 60, k1: 0.8 }), settle], [0.44, V(82, -10, 15, [18, 46], [-3, 6], [29, 162], [-10, 67], { hx: 3, tw: 86, pt: 56, k1: 0.8 })], [0.72, V(56, 6, -1, [38], [-24], [44, 108], [14, 96], { hx: 5, tw: 24, pt: 8 }), fall]] },
/* SIDE THRUST KICK: knee over the belt, the hip rolls, heel first */
'Stamping Kick': { ext: 'f1', T: 15, kick: 1, pre: [[5, V(66, 4, 0, [16, 24], [-6], [34, 104], [16, 106], { hx: -2, tw: -20, pt: -20 })], [11, V(76, -14, 13, [4, 72], [0], [26, 100], [6, 112], { hx: 0, tw: -58, pt: -50, hy: -12 })]],
  X: [[15, V(76, -54, 46, [72, 94], [-4], [-18, 104], [-64, 92], { hx: -4, tw: -84, pt: -30, hy: -18 }), hit4, 'f1']],
  fin: [[0.12, V(76, -56, 48, [74, 92], [-4], [-20, 102], [-66, 90], { hx: -4, tw: -88, pt: -30, hy: -18 }), settle], [0.3, V(74, -24, 22, [8, 64], [-3], [14, 98], [-20, 100], { hx: -1, tw: -64, pt: -40, hy: -12 })], [0.56, V(44, 6, 0, [52], [-30], [44, 74], [-8, 78], { hx: 8, tw: -40, pt: -40, hy: -10 }), fall], [0.78, V(58, 3, 0, [38], [-24], [44, 104], [18, 104], { hx: 4 })]] },
/* reverse, ELBOW: the near leg steps through and the point of the elbow arrives with it */
'Iron Elbow': { T: 15, pre: [[5, V(56, 0, 2, [-6, 9], [28], [4, 98], [50, 104], { hx: 0, tw: -30, pt: -20 })], [10.6, V(54, -6, 7, [30, 14], [-12], [-14, 112], [54, 100], { hx: -8, tw: -76, pt: -40, hy: -14 })]],
  X: [[15, V(43, 10, -4, [54], [-36, 4], [43, 132], [-8, 76], { hx: 19, tw: 88, pt: 56 }), hit4, 'h1']],
  fin: [[0.12, V(39, 12, -5, [55], [-37, 4], [42, 124], [-12, 72], { hx: 21, tw: 94, pt: 60 }), settle], [0.48, V(42, 9, -3, [54], [-36, 3], [40, 124], [-10, 74], { hx: 18, tw: 88, pt: 54 })], [0.76, V(59, 4, 0, [38], [-24], [46, 112], [12, 98], { hx: 5, tw: 20, pt: 8 })]] },
/* the same leg again without touching down: hip rolled right over, his back shows */
'Quick Kick 2': { ext: 'f1', T: 10, n: 1, kick: 1, pre: [[3, V(68, 6, -1, [10, 28], [-10], [38, 108], [22, 108], { hx: -2, tw: 0 })], [6, V(77, 10, -4, [-22, 62], [-4], [46, 112], [16, 110], { hx: 0, tw: -30, pt: 20 })]],
  X: [[10, V(80, -34, 28, [54, 117], [-20, 6], [26, 112], [-60, 98], { hx: -6, tw: 72, pt: 90, k1: 1, hy: 10 }), hit4, 'f1@54,117']],
  fin: [[0.2, V(79, -36, 30, [54, 118], [-20, 6], [28, 108], [-62, 94], { hx: -6, tw: 78, pt: 92, k1: 1, hy: 10 }), settle], [0.4, V(76, -10, 8, [10, 62], [-18, 3], [34, 108], [-14, 98], { hx: -2, tw: 40, pt: 40 })], [0.66, V(60, 4, 0, [38], [-20], [44, 108], [18, 106], { hx: 4 })]] },
/* HEEL: straight up to the ear, straight down */
'Heel Smash': { ext: 'f1', T: 13, kick: 1, pre: [[4, V(68, 8, -2, [20, 26], [-14], [40, 106], [20, 104], { hx: -4 })], [9.4, V(80, -20, 16, [28, 156], [-4, 5], [34, 100], [-40, 96], { hx: 2, tw: -40, pt: 24 }), hit4]],
  X: [[13, V(76, -14, 12, [54, 94], [-20], [20, 92], [-44, 104], { hx: 0, tw: -34, pt: 30 }), hit4, 'f1@54,94']],
  fin: [[0.12, V(36, 20, -8, [58], [-38, 3], [52, 62], [-26, 82], { hx: 12, tw: -30, pt: -10 }), fall], [0.48, V(38, 16, -6, [57], [-37, 3], [50, 66], [-26, 82], { hx: 11, tw: -32, pt: -12 })], [0.76, V(58, 4, 0, [40], [-24], [46, 104], [18, 102], { hx: 5 })]] },
/* push kick, and the palm falls in behind it */
'Kick-Palm Burst': { ext: 'f1', T: 13, kick: 1, pre: [[4, V(64, 4, 0, [18, 14], [-14], [10, 100], [42, 112], { hx: -2, tw: -36 })], [9, V(77, -4, 5, [12, 68], [-6], [-16, 100], [44, 114], { hx: -2, tw: -56, pt: -10, o1: 1 })]],
  X: [[13, V(80, -14, 12, [62, 108], [-6, 3], [-34, 108], [34, 104], { hx: 2, tw: -50, pt: 30, o1: 1 }), hit4, 'f1']],
  fin: [[0.2, V(42, 8, -3, [56], [-36, 4], [80, 106], [-24, 70], { hx: 16, tw: 82, pt: 50, o1: 1 }), fall], [0.52, V(44, 6, -2, [55], [-35, 3], [76, 104], [-22, 72], { hx: 14, tw: 78, pt: 46, o1: 1 })], [0.76, V(59, 4, 0, [38], [-24], [46, 106], [14, 96], { hx: 5, tw: 16 })]] },
/* CRESCENT HEEL: the leg goes up the outside and falls like an axe, he goes down with it */
'Crescent Heel (overhead)': { T: 17, kick: 1, pre: [[5, V(60, 8, -2, [-18, 5], [8], [40, 100], [16, 92], { hx: 0, tw: 30, pt: -20 })], [10.4, V(81, -26, 21, [20, 158], [-3, 6], [36, 96], [-46, 92], { hx: 2, tw: -44, pt: 30, k1: 0.4 }), hit4], [13.6, V(82, -30, 24, [14, 160], [-3, 7], [38, 94], [-50, 90], { hx: 3, tw: -50, pt: 34, k1: 0.4 })]],
  X: [[17, V(68, 4, 0, [62, 70], [-14, 3], [6, 84], [-46, 100], { hx: 2, tw: -20, pt: 30 }), hit4, 'f1']],
  fin: [[0.1, V(31, 30, -14, [60], [-42, 4], [48, 44], [-36, 82], { hx: 12, tw: 10, pt: 6 }), fall], [0.46, V(33, 26, -11, [59], [-41, 4], [48, 50], [-34, 82], { hx: 11, tw: 6, pt: 4 })], [0.76, V(57, 5, 0, [40], [-24], [46, 102], [18, 100], { hx: 5 })]] } };
/* a straight arm is straight, a kicking leg stretched: the hips give exactly the distance */
for (const n in M) { const K = M[n], ext = (q, j, k) => { for (let c = 0; c < 4; c++) { const arm = j[0] === 'h', J = solve(q), o = J[(arm ? 's' : 'p') + j[1]], P = q.at && q.at[j]; if (!P) return; const dy = P[1] / Z - q.hu - o[1], R = (arm ? SEG.UA + SEG.LA : SEG.TH + SEG.SH) * k, dx = Math.sqrt(Math.max(9, R * R - dy * dy)), w = P[0] / Z - dx - o[0]; q.hx += clamp(w, -26, 26); } for (const h of ['h1', 'h2']) place(q, h, q.at[h][0], q.at[h][1], 1); for (const f of ['f1', 'f2']) { const y = q['y' + f[1]]; if (y <= 12) stand1(q, f, q.at[f][0], y + DOWN); else { q['zl' + f[1]] = 0; place(q, f, q.at[f][0], y + DOWN, 1); } } };
  if (K.ext) for (const x of K.X.concat(K.fin.slice(0, 2))) { const j = K.ext, P = x[1].at[j]; if (j[0] === 'h' ? P[0] >= 56 : P[0] > 50 && (P[1] > 80 || K.cr)) ext(x[1], j, j[0] === 'h' ? 0.965 : 0.985); } }
const LOW = V(44, 14, -5, [32], [-26], [46, 88], [24, 90], { hx: 0, tw: -8 }), REST = V(63, 4, 1, [27], [-25, 2], [48, 108], [22, 114], { tw: -14, pt: -12, hy: -4 });

/* ================= the stance: on the balls of his feet, the lead hand measures, the rear fist waits at the chin ================= */
const stand = (e, wk) => { const w = e.fr * 0.19, b = Math.sin(w), s = Math.sin(w * 0.5), c = (e.fr + e.f.side * 110) % 220, tap = 0 /* (a calm guard: he no longer knocks his fists together) */, apart = c > 12 && c < 18 || c > 24 && c < 30 ? 1 : 0;
  const h1 = [mix(41 + 2 * Math.cos(w * 0.5), 30 + 9 * apart, tap), mix(107 + 2 * Math.sin(w + 0.8), 104, tap)], h2 = [mix(22 + 1.5 * s, 22 - 9 * apart, tap), mix(114 + 1.5 * Math.sin(w + 2), 99, tap)];
  return V(63.5 + 2.6 * b, 4 + (wk ? 2 : 0), 1, [27], [-25, 2.5 + 1.5 * b], h1, h2, { hx: 2.5 * s, tw: -14 + 5 * s - 20 * tap, pt: -12 + 3 * s - 8 * tap, hy: -4 }); };
const walk = e => { const v = clamp(e.vx, -6, 6), w = e.fr * 0.3, q = stand(e, 1); q.hu += (-2.5 + 1.4 * Math.sin(w)) / Z; q.tw += 7 * Math.sin(w * 0.5); q.t += v > 0 ? 3 : -2; q.hd -= v > 0 ? 3 : -2; return q; };

/* ================= playing them ================= */
/* what was drawn last (for starting a blow from the picture before it, and for leaving one without a jump). Drawing memory only. */
const MEM = new WeakMap(), mem = f => { let m = MEM.get(f); if (!m) MEM.set(f, m = { fr: -9, last: null, prev: null, mv: null }); return m; };
const tick0 = (m, e) => { const fr = game.frame; if (m.fr === fr) return; m.gap = fr - m.fr; if (m.gap < 0) m.gap = 99; m.fr = fr; m.prev = m.gap <= 6 ? m.last : null; if (e.mv !== m.mv) { m.mv = e.mv; m.st = m.prev; m.S = e.S; m.t = -1; m.held = 0; m.run = 0; m.hit = 0; m.up = null; m.off0 = null; }
  m.held = e.t === m.t && !(e.hit > 0 && e.hit < 3) ? m.held + 1 : 0; m.t = e.t; m.run = clamp(m.run + (m.held > 1 && e.y <= 4 && Math.abs(e.X - (m.X == null ? e.X : m.X)) > 5 ? 0.2 : -0.2), 0, 1); m.X = e.X; m.fall = e.y > 4 && e.y < (m.y0 || 0) - 1; m.y0 = e.y; if (e.y > 4 && m.up == null) { m.up = fr; m.off0 = m.prev; } if (e.hit > 0) m.hit = e.t; else m.hitT = null; };
/* a low run under the held upper body: the foot on the floor stays where it is */
const legs = (q, d, k) => { const R = 76, st = u => { u = ((u % 2) + 2) % 2; return u < 1 ? [40 - R * u, 0] : [-36 + R * ss(u - 1), 24 * Math.sin(Math.PI * (u - 1))]; }, a = st(d / R), b = st(d / R + 1); place(q, 'f1', a[0], a[1] + DOWN, k); place(q, 'f2', b[0], b[1] + DOWN, k); };
const turned = (q, a) => (a ? { ...q, tw: q.tw + a, hy: (q.hy || 0) + a } : q);
const play = (e, p, K) => { const f = e.f, m = mem(f), at = K.at == null ? 1 : K.at, T = Math.max(3, m.fr === game.frame || e.mv === m.mv ? m.S + at : e.S + at); tick0(m, e); const T0 = Math.max(3, m.S + at), s = T0 / K.T, dT = T0 - K.T, end = Math.max(T0 + 1, e.end), t = e.t; if (t <= T0 + 1 && f.ltL && f.ltL.mv === e.mv) f.ltL.j = null; /* (his qi settles on the hand that strikes, not on the one that sights) */
  const st = full(m.st || p), sp = 360 * (K.spin || 0), rest = turned(K.cr ? LOW : m.idle || REST, sp), X = K.X.map(x => [x[0] + dT, x[1], x[2], x[3]]), last = X[X.length - 1], got = e.hit > 0 && (!K.T2 || t >= K.T2 + dT) && !K.whole;
  if (got && m.hitT == null) m.hitT = t; const fs = got ? Math.max(last[0] + 0.5, Math.min(end, m.hitT + (K.soon ? 0.5 : 3))) : Math.max(end, last[0] + 1), L = Math.max(7, e.end + e.rc - fs);
  /* the floor answers: a touch too far, down into the stance, still */
  const over = { ...last[1] }, hold = { ...last[1] }; over.hx += 2.6; over.hu -= 2.6; over.t += 1.5; hold.hx += 1; hold.hu -= 1.4;
  let keys = [[0, st]].concat(K.pre.map(k => [k[0] * s, k[1], k[2]]), X.map(x => [x[0], x[1], x[2]])); if (fs - last[0] > 4 && !K.whole) keys.push([last[0] + 2.4, over, settle], [last[0] + 6, hold]); if (fs - last[0] > 8) keys.push([fs, hold]); keys = keys.concat(L < 13 && K.fin.length > 1 ? [[fs + 6, K.fin[1][1], ss], [fs + 16, rest]] /* (cut short: the stance takes over) */ : K.fin.map(k => [fs + k[0] * L, k[1], k[2]]), [[fs + L - 1, rest]]).filter((k, i, a) => !i || k[0] > a[i - 1][0]);
  let q, inAir = K.air && e.y > 4 && t <= T0;
  if (inAir) { const n = game.frame - (m.up == null ? game.frame : m.up), dn = m.fall ? clamp((88 - e.y) / 52, 0, 1) : 0; q = track([[0, m.off0 && m.off0.ma ? m.off0 : K.pre[K.pre.length - 1][1]]].concat(K.fly), Math.min(n, 9), { lead: '9' }); if (t >= T0) q = { ...X[0][1] }; else if (dn > 0) q = blendW(q, K.drop, ss(Math.min(1, dn * 1.6))); }
  else q = track(keys, K.air && e.y > 4 ? T0 : t, K);
  if (t < 8 && !inAir && Math.max(st.y1, st.y2) > 20) q = blendW(st, q, ss(t / 8)); /* (out of a kick: the leg comes down first) */
  if (K.mod) K.mod(q, e, K, t <= T0 ? t / s : t > fs ? 42 + (t - fs) : t - dT);
  q.hu -= Math.max(0, e.y > 10 ? 0 : e.y) / Z; const run = K.run && m.run > 0;
  if (run) { q = blendW(q, K.run, ss(m.run)); q.hu = K.run.hu * ss(m.run) + q.hu * (1 - ss(m.run)); }
  if (e.y > 10) { q.hu = Math.max(q.hu, hipFor(q) - e.y / Z); q.fa1 = q.fa2 = null; m.ft = null; } else if (run) { const x = -e.x0; q.fa1 = q.fa2 = null; legs(q, x, ss(m.run)); m.ft = null; q.zl1 = q.zl2 = 0; q.hu = hipFor(q); const J = solve(q); for (const i of ['1', '2']) if ((J['f' + i][1] + q.hu) * Z < 12) q['fa' + i] = 0; } else feet(q, e, m);
  /* the striking joint sits exactly where the game has it */
  let lk = null; for (const x of X) if (t >= x[0]) lk = x; if (lk && lk[3] && t < end && t < fs + 0.6) { const [n, xy] = lk[3].split('@'); if (xy) { const c = xy.split(','); place(q, n, +c[0], +c[1] - e.y, 1); } else { const J = lkJ(f, p, e.y > 0 ? f.hipUp : hipFor(p)); place(q, n, J[n][0], J[n][1] - e.y, 1); } }
  if (sp) { q.tw = n180(q.tw); q.hy = n180(q.hy); } m.last = q; return q; };
/* Iron Brow carries its own pose table further inside (js/armor-break-looks.js): this one replaces it */
if (typeof ablPose === 'function') { const b = ablPose; ablPose = function (f) { return f && f.key === 'brawler' && f.move && f.move.label === 'Iron Brow' ? null : b.apply(this, arguments); }; }
const KS = {}; for (const n of Object.keys(M)) KS[n] = { keep: true, pose: (e, p) => play(e, p, M[n]) };
try { for (const n of Object.keys(M)) if (TELL_MOVE.brawler[n] != null) TELL_MOVE.brawler[n] = ''; TELL_MOVE.brawler['Iron Brow'] = ''; } catch (x) {} /* (the older wind-up shapes would sit on top) */
SP.add('brawler', l => M[l] ? l : null, KS);
/* standing, walking, and leaving a blow: the stance takes over from the picture that was there (not when he is hit: that snaps on purpose) */
{ const b = LOOK.brawler.pose, HURT = { hitstun: 1 }, OK = { hitstun: 1, stand: 1, crouch: 1, guard: 1, blockstun: 1, walk: 1, attack: 1, recover: 1 }, GAIT = { stand: 1, walk: 1 }, TURN = { stand: 1, walk: 1, crouch: 1, guard: 1, blockstun: 1, recover: 1, dash: 1, bdash: 1, jump: 1, hitstun: 1 };
LOOK.brawler.pose = function (e, p) { const f = e.f, m = mem(f), mine = !!(e.mv && !e.sup && !e.mv.lv1 && M[e.label]); if (mine) { m.own = game.frame; m.n0 = null; m.was = 'attack'; return b.apply(this, arguments); }
  let q = b.apply(this, arguments) || p; const s = f.state, fresh = m.fr !== game.frame, from = fresh && game.frame - m.fr <= 3 ? m.last : null; if (fresh) tick0(m, e);
  const gait = GAIT[s] && !e.mv && e.y <= 0, mv = s === 'walk' || s === 'stand' && Math.abs(e.vx) > 0.6; if (gait) q = mv ? walk(e) : stand(e); else if (TURN[s] && (!e.mv || HURT[s]) && !(HURT[s] && e.y > 0)) { q = { ...q, ma: 1 }; q.hu = q.hu == null ? (e.y > 0 ? f.hipUp : hipFor(q)) : q.hu; }
  if (fresh) { if (from && from.ma && q.ma && OK[s] && OK[m.was] && m.was !== s && e.y <= 4) { m.n0 = game.frame; m.off = full(from); m.nn = HURT[s] ? 4 : HURT[m.was] ? 8 : m.was === 'attack' ? 9 : 6; } m.was = s; }
  let r = q; if (m.n0 != null) { const k = (game.frame - m.n0 + 1) / m.nn; if (k >= 1 || !OK[s] || e.y > 4 || !q.ma) m.n0 = null; else r = blendW(m.off, full(q), HURT[s] ? 1 - (1 - k) * (1 - k) * 0.95 : ss(k)); }
  if (r.ma && e.y <= 0 && (gait || m.n0 != null && !HURT[s])) { if (r === q) r = { ...q }; const wk = mv ? clamp(e.vx, -6, 6) * 5 : 0; feet(r, e, m, gait ? { thr: mv ? 13 : 5, v: wk, turn: mv } : { thr: 5 }); }
  if (s === 'stand' && m.n0 == null && e.y <= 0) m.idle = REST; m.last = r.ma ? r : null; return r; }; }
})();
