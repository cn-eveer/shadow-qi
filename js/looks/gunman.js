'use strict';
/* JESSE, final pass: real gunfire at sunset. Light and motion only; keeps the pose and body work of gunman.js. Drawing only. */
{
const { mix, clamp, ss, eo, ei, rnd, stroke, arc, path, at, alpha, RAD } = LK, TAU = Math.PI * 2;
const PL = () => PAL.gunman;
const walking = e => e.state === 'walk' || (e.state === 'stand' && !e.air && Math.abs(e.vx) > 0.6);
const fill = (pts, col) => { path(pts, true); ctx.fillStyle = col; ctx.fill(); };
const dirOf = (e, vx, vy) => { let a = Math.atan2(vy, Math.abs(vx)); if (vx * e.d < 0) a = Math.PI - a; return a; };
const gunHand = J => J.h1[0] > J.h2[0] ? [J.h1, J.e1] : [J.h2, J.e2];
function muzzle(J) { const [h, el] = gunHand(J), dx = h[0] - el[0], dy = h[1] - el[1], L = Math.hypot(dx, dy) || 1; return [h[0] + dx / L * 22, h[1] + dy / L * 22]; }

/* one long tapered flame tongue: orange skirt, amber body, white-hot root */
function flame(x, y, a, L, w, seed) { const P = PL(); if (L < 4) return; const j = (rnd(seed) - .5) * .1; a += j;
  LT.add(.35, () => LT.spike(x, y, a, -w * .6, L * 1.14, w * 1.9, P.halo)); LT.spike(x, y, a, -w * .3, L, w, P.halo); LT.spike(x, y, a, -w * .2, L * .8, w * .68, P.mid); LT.spike(x, y, a, 0, L * .5, w * .38, P.core); }
/* a muzzle flash. T = [[angle offset, length, width, dx, dy]] tongues. age in frames: 3 full, gone by 8 */
function blast(x, y, a, T, age, S, seed, vent = 1) { if (age < 0 || age > 8) return; const P = PL(), g = age < 1 ? .8 : 1, f = clamp((age - 3) / 5, 0, 1), th = Math.pow(1 - f, 1.2) * S, len = S * g * (1 + f * .25);
  LT.orbL(x + Math.cos(a) * 16 * S, y + Math.sin(a) * 16 * S, 52 * S * (1 - f * .4), P.halo, .85 * (1 - f));
  T.forEach((t, i) => flame(x + (t[3] || 0), y + (t[4] || 0), a + t[0], t[1] * len * (age % 2 ? .93 : 1), t[2] * th, seed + i));
  if (vent) for (const d of [-1, 1]) flame(x, y, a + d * 1.45, 25 * len * vent, 4.2 * th * vent, seed + 7 + d);
  if (age < 3) { LT.orbL(x, y, 17 * S, P.core, .95); LT.star4(x, y, 13 * S, a, P.core, .2); } }
const SINGLE = [[0, 70, 8], [.2, 34, 5], [-.24, 29, 4.5]], BIG = [[0, 108, 13], [.15, 70, 8], [-.17, 64, 8], [.42, 36, 5], [-.45, 32, 5]], FAN = [[0, 80, 8], [.28, 66, 7], [-.28, 66, 7], [.58, 46, 5.5], [-.58, 46, 5.5]];
function shotStyle(F) { const L = F.label, o = { T: SINGLE, S: 1, smoke: 0, floor: 0, ring: 0, vent: 1 };
  if (L === 'Hip Shot') { o.T = [[0, 62, 8], [.26, 30, 4.5], [-.2, 24, 4]]; }
  else if (L === 'Second Shot') { o.T = [[.07, 74, 7.5], [-.2, 40, 5], [.36, 26, 4]]; }
  else if (L === 'Cross Draw') { o.T = [[.3, 66, 7], [-.3, 66, 7], [0, 36, 6]]; o.vent = 0; }
  else if (L === 'Twin Shot') { const dy = F.two ? clamp(F.two[1] - F.y, -16, 16) : -13; o.T = [[.03, 82, 7.5, 0, 7], [-.03, 82, 7.5, 0, dy < 0 ? -9 : -7], [0, 32, 5]]; o.smoke = 1; }
  else if (/Heavy Shot|Draw!/.test(L)) { o.T = BIG; o.S = 1.1; o.smoke = 1; o.vent = 1.4; }
  else if (/Shin|Low Shot/.test(L)) { o.T = [[0, 90, 6.5], [.14, 34, 4]]; o.floor = .8; }
  else if (/Ground Shot|Gutter/.test(L)) { o.T = [[0, 118, 9], [.1, 66, 6], [.3, 34, 4]]; o.floor = 1.3; o.smoke = 1; }
  else if (L === 'Snap Shot') { o.T = [[.16, 56, 7], [-.3, 34, 4.5], [.45, 24, 4]]; }
  else if (L === 'Crouch Shot') { o.T = [[0, 66, 7], [.34, 26, 4], [-.34, 26, 4]]; }
  else if (/Sky Shot|Ricochet Launcher/.test(L)) { o.T = [[0, 92, 10], [.2, 50, 6], [-.2, 46, 6]]; o.smoke = 1; o.floor = 1; }
  else if (/Fan/.test(L)) { o.T = FAN; o.smoke = 1; }
  else if (L === 'Quick Draw') { o.T = [[0, 150, 7.5], [.02, 84, 11], [.22, 36, 4], [-.22, 36, 4]]; o.smoke = 1; }
  else if (L === 'Roll Shot') { o.T = [[0, 78, 9], [.2, 40, 5]]; o.ring = 1; o.smoke = 1; }
  else if (L === 'Jump Shot') { o.T = BIG; o.smoke = 1; }
  else if (L === 'Backflip Shot') { o.T = FAN.slice(0, 3); o.S = 1.1; o.smoke = 1; }
  else if (/Blast/.test(L)) { o.T = FAN; o.S = 1.3; o.smoke = 1; o.vent = 1.5; }
  return o; }
function place(e, F) { if (F.mz) return; const m = muzzle(e.J), sp = [(F.x - e.X) * e.d - 10, F.y]; F.mz = Math.hypot(m[0] - sp[0], m[1] - sp[1]) < 46 ? m : sp; F.ang = dirOf(e, F.vx * 1, F.vy);
  const hd = e.J.head; if (/Sky Shot|Ricochet Launcher/.test(F.label)) { F.mz = [Math.max(F.mz[0], hd[0] + 34), Math.min(F.mz[1], hd[1] - 24)]; } else if (Math.abs(F.mz[1] - hd[1]) < 38) F.mz = [Math.max(F.mz[0], hd[0] + 40), F.mz[1]]; }
/* thin gun smoke: one pale tapered S, rising, thinning away */
function smoke(x, y, t, seed) { if (t < 0 || t > 30) return; const k = eo(t / 14), f = clamp((t - 10) / 20, 0, 1), pts = [];
  for (let i = 0; i <= 16; i++) { const u = i / 16 * mix(.35, 1, k); pts.push([x + Math.sin(u * 7 + seed + t * .09) * 10 * u - 8 * u * u, y + 4 + u * 66 + t * .9]); }
  alpha(.5, () => stroke(pts.slice(Math.floor(f * 12)), u => .3 + 3.4 * Math.sin(Math.PI * clamp(u, .02, .98)) * (1 - f), [[1, '#d9d2d8'], [.4, '#fff8ee']])); }
function casings(e, L) { for (const F of L.slice(-2)) { const age = e.fr - F.fr; if (age < 0 || age > 34) continue; let x = (F.x - e.X) * e.d - 42, y = F.y - 4, vx = -2.4 - rnd(F.seed) * 1.4, vy = 6 + rnd(F.seed + 1) * 2, a = 1, va = .5;
  for (let i = 0; i < age; i++) { vy -= .62; x += vx; y += vy; a += va; if (y < 3) { y = 3; vy = -vy * .42; vx *= .6; va *= .6; } }
  const s = clamp((34 - age) / 8, 0, 1); at(x, y, a, () => { fill([[-4.5, -2], [4, -2], [4, 2], [-4.5, 2]], '#8a5a1e'); fill([[-3.5, -.4], [4, -.4], [4, 2], [-3.5, 2]], '#e8b24a'); fill([[-1, .6], [3, .6], [3, 1.5], [-1, 1.5]], '#fff6d8'); }, s);
  if (age % 9 === 2) LT.star4(x, y, 5, age, '#fff6d8', .14); } }
/* the shot lights her own front: coat, collar, edge of face and hat */
function rim(e, k) { if (k <= 0) return; const J = e.J, P = PL(), sh = J.sh, hp = J.hip, hd = J.head;
  LT.add(k, () => { stroke([[sh[0] + 9, sh[1] - 2], [mix(sh[0], hp[0], .5) + 10, mix(sh[1], hp[1], .5)], [hp[0] + 9, hp[1] - 6], [hp[0] + 6, hp[1] - 24]], u => .2 + 2 * Math.sin(Math.PI * u), [[1.5, P.deep], [.6, P.mid]]);
    stroke(arc(hd[0], hd[1], 12.5, 12.5, -55, 50, 9), u => .3 + 2 * Math.sin(Math.PI * u), [[1.5, P.halo], [.7, P.acc]]); });
  LT.orbL(sh[0] + 8, sh[1] - 16, 34, P.halo, .28 * k); }
function tracer(e, x0, y0, x1, y1, W, f) { const P = PL(); if (f >= 1) return; const s = f * .8, ax = mix(x0, x1, s), ay = mix(y0, y1, s), th = 1 - f, line = (w, col) => stroke([[ax, ay], [mix(ax, x1, .5), mix(ay, y1, .5)], [x1, y1]], u => w * (.25 + u * .75) * th, [[1, col]]);
  LT.add(.45, () => line(W * 3, P.halo)); line(W * 1.15, P.mid); line(W * .55, P.core); }
function tracers(e) { const T = e.f.jtr; if (!T || e.sup) return; for (const r of T) { const p = r.p, live = projs.includes(p); if (!live && !r.end) r.end = e.fr; const gone = r.end ? e.fr - r.end : 0; if (gone > 12 || e.fr < r.fr) continue;
  if (live) { if (r.vy != null && Math.sign(r.vy) !== Math.sign(p.vy) && !r.bx) r.bx = [r.lx, r.ly]; r.vy = p.vy; r.lx = p.x; r.ly = p.y; }
  const F = (e.f.jfl || []).find(q => Math.abs(q.fr - r.fr) <= 0), L = q => [(q[0] - e.X) * e.d, q[1]]; let A = F && F.mz ? [F.mz[0] + (F.X != null ? (F.X - e.X) * e.d : 0), F.mz[1]] : L([r.x0, r.y0]); const B = L([r.lx == null ? r.x0 : r.lx, r.ly == null ? r.y0 : r.ly]), f = clamp((gone - 1) / 8, 0, 1), W = r.big ? 2.6 : 1.9;
  if (r.bx) { const M = L(r.bx); tracer(e, A[0], A[1], M[0], M[1], W, f); if (e.fr - r.fr < 20) LT.floor(M[0], 34, PL(), e.fr - r.fr - 2, 3); A = M; }
  if (B[0] > A[0] - 4 || r.bx) tracer(e, A[0], A[1], B[0], B[1], W, f);
  if (r.end) LT.burst(B[0], B[1], r.big ? 30 : 20, PL(), gone, 0, Math.floor(r.x0) % 90); } }
function shots(e) { const L = e.f.jfl || []; let lit = 0; if (!e.sup) for (const F of L) { const age = e.fr - F.fr; if (age < 0 || age > 40) continue; place(e, F); if (F.X == null) F.X = e.X; const st = shotStyle(F), P = PL(); let [x, y] = F.mz; if (age > 8) x += (F.X - e.X) * e.d;
    if (age < 4) lit = Math.max(lit, age < 3 ? 1 : .5);
    if (st.floor && age < 14) LT.floor(x + Math.cos(F.ang) * 46, 46 * st.floor, P, age, F.seed % 40);
    if (st.ring && age < 9) { const r = 16 + age * 5, f = clamp((age - 2) / 7, 0, 1); LT.cres(x + 8, y, r * .5, r, 250, -70, 13, P, 1, f); }
    blast(x, y, F.ang, st.T, age, st.S, F.seed % 50, st.vent);
    if (st.smoke) smoke(x + 4, y, age - 6, F.seed % 6); }
  casings(e, L); rim(e, lit); }

/* dynamite: three slim sticks, a band, a sparking fuse */
function bundle(s, fr) { const P = PL(); at(0, 0, 0, () => { for (const [dy, c] of [[5, '#a8301f'], [-5, '#b83822'], [0, '#d8492c']]) { fill([[-17, dy - 3.6], [17, dy - 3.6], [17, dy + 3.6], [-17, dy + 3.6]], '#6c1a12'); fill([[-16, dy - 2.6], [16, dy - 2.6], [16, dy + 2.6], [-16, dy + 2.6]], c); fill([[-15, dy + .8], [15, dy + .8], [15, dy + 2], [-15, dy + 2]], '#ff9a72'); }
    fill([[-5, -9.5], [1, -9.5], [1, 9.5], [-5, 9.5]], '#5a3a22'); fill([[-4, -8.5], [-1, -8.5], [-1, 8.5], [-4, 8.5]], '#c99a58');
    LK.curve([[17, 0], [23, 3], [23, 10], [29, 13]], 2, '#e6d3a4'); LT.orbL(29, 13, 17, P.halo, .9); for (let i = 0; i < 6; i++) LT.spike(29, 13, i * 1.05 + fr * .7, 1, 6 + rnd(fr + i) * 9, 1.3, i % 2 ? P.core : P.mid); LT.star4(29, 13, 6, fr, P.core, .2); }, s); }
{ const b = pjDraw; pjDraw = function (p) { const f = p.owner; if (!f || f.key !== 'gunman' || !LOOK.gunman || (p.type !== 'bullet' && p.type !== 'dyna')) return b.apply(this, arguments);
  ctx.save(); ctx.translate(p.x, GROUND - p.y); if (p.type === 'dyna') { ctx.rotate(game.frame * .22 * (f.facing || 1)); bundle(1.05, game.frame); }
  else { ctx.rotate(Math.atan2(-p.vy, p.vx)); const P = PL(), s = 1 + (p.lvl || 0) * .3; ctx.scale(s, s); LT.orbL(2, 0, 17, P.halo, .8); LT.lance(-30, 0, 9, 0, 9, P, 1, 0, { blunt: 1 }); fill([[1, -2.6], [7, -1.6], [10, 0], [7, 1.6], [1, 2.6]], P.core); }
  ctx.restore(); }; }
function boom(e) { const B = e.f.jboom; if (!B) return; const h = e.fr - B.fr; if (h < 0 || h > 40) return; const P = PL(), x = (B.x - e.X) * e.d, y = B.y, R = B.r;
  if (h < 14) { LT.orbL(x, y, R * 2.1, P.halo, .8 * (1 - h / 14)); LT.burst(x, y, R * 1.15, P, h, 90, 11); const g = eo((h + 1) / 4), f = clamp((h - 3) / 10, 0, 1); LT.cres(x, y, R * g, R * g, 250, 80, 26, P, 1, f); LT.cres(x, y, R * .9 * g, R * .9 * g, -70, 100, 24, P, 1, f); LT.floor(x, R * 1.2, P, h, 23); }
  smoke(x - 14, y - 20, h - 8, 1); smoke(x + 16, y - 26, h - 11, 4); }

/* ---------- supers (round 4): one answer each, nothing of the attack before its blow ---------- */
/* one brass case thrown high out of the gun, raining down and bouncing */
function rain(e, x, y, age, seed) { if (age < 0 || age > 48) return; let vx = -4.6 + rnd(seed) * 6, vy = 7 + rnd(seed + 1) * 6, a = seed, va = .3 + rnd(seed + 2) * .3; for (let i = 0; i < age; i++) { vy -= .72; x += vx; y += vy; a += va; if (y < 3) { y = 3; vy = -vy * .4; vx *= .6; va *= .6; } }
  const s = clamp((48 - age) / 10, 0, 1); at(x, y, a, () => { fill([[-5, -2.3], [5, -2.3], [5, 2.3], [-5, 2.3]], '#8a5a1e'); fill([[-4, -.4], [5, -.4], [5, 2.3], [-4, 2.3]], '#e8b24a'); }, s); if ((age + seed) % 7 < 2) LT.star4(x, y, 6 * s, a, '#fff6d8', .13); }
const hitsAt = e => (e.mv.kHits || []).map(h => h.su - 1);
const isSup = e => e.mv && e.sup && !e.mv.kPower;
const P4 = LK.P, AIRL = [100, 10, 60, -30], STANDL = [34, 4, -36, -14];
const UPRIGHT = P4(-3, 90, 92, 8, 26, 17, 3, -19, -5, { hd: 3 });
const LEVEL = P4(-3, 101, 102, 30, 66, 34, 4, -36, -14, { hd: 2 }), LOWAIM = P4(9, 72, 70, 26, 70, 38, 4, -36, -14, { hd: 6 }),
  STUMBLE = P4(32, 26, 14, -62, -30, 66, -6, -14, -52, { hd: 10 }), FLIP = P4(-8, 128, 165, 30, 70, ...AIRL, { hd: 2 }),
  SWING = P4(2, 52, 80, 205, 165, ...AIRL, { hd: 4 }), THROW = P4(10, 40, 66, 98, 94, ...AIRL, { hd: 3 }),
  PULL = P4(-11, 92, 94, 28, 66, 40, 6, -40, -14, { hd: 5 }), YANK = P4(-22, 92, 96, -55, 10, 48, 8, -44, -18, { hd: 8 });
const kindOf = id => /jeLv2Air/.test(id) ? 'coin' : /jeLv3Air/.test(id) ? 'lasso' : /Noon/.test(id) ? 'noon' : 'hail';
const headOf = (e, o) => { const J = lkJ(o, o.pose || POSES[o.ch.idle || 'idle'], o.hipUp); return J; };
/* where the super is in time, what became of it, and where it is aimed */
function S4(e) { const f = e.f, o = e.o, H = hitsAt(e), mf = f.mf, N = H.length, first = H[0], last = H[N - 1];
  if (f.jx4m !== e.mv) { f.jx4m = e.mv; f.jx4g = 0; }
  if (e.hit > 0 && e.hitKind === 'block') f.jx4g = 1; else if (e.hit > 0 && e.hitKind === 'hit') f.jx4g = 0;
  const rem = (f.pre || 0) + first - mf, miss = !!(e.sr && e.sr.miss), got = !miss && (e.sr ? e.sr.got : mf >= first), guard = got && !!f.jx4g;
  let tx, ty; if (miss) { tx = e.sr.px; ty = 0; } else if (e.sr && !e.sr.got) { tx = e.sr.x; ty = 0; } else { tx = (o.x - e.X) * e.d; ty = o.y; } tx -= f.joff || 0; /* (she may be drawn a little behind her place: js/looks/show/gunman.js) */
  let chest = 92, sh = 112; if (got) { const J = headOf(e, o); sh = J.sh[1]; chest = Math.max(40, sh - 20); }
  const k = ss(clamp(mf / 12, 0, 1)) * clamp((last + 26 - mf) / 10, 0, 1), cue = e.sr && !miss && !got && mf < first + 3 ? clamp((19.5 - rem) / 16, 0, 1) : 0;
  return { far: !!(e.sr && e.sr.far), H, mf, N, first, last, rem, miss, got, guard, tx, ty, chest, sh, k, cue, cx: tx - (guard ? 27 : 15), a0: mf - first }; }
/* the gun hand's muzzle, never in front of her own face */
function mzOf(J) { let [x, y] = muzzle(J); if (Math.abs(y - J.head[1]) < 34) x = Math.max(x, J.head[0] + 40); return [x, y]; }
/* where a shot left the gun: kept, so that line and flame stay there while the arm goes up. Turned round (back to them) her picture is mirrored */
const mzE = e => { const J = e.J; if (!e.f.jback) return mzOf(J); const r = p => [-p[0], p[1]], h = -J.h1[0] > -J.h2[0] ? [J.h1, J.e1] : [J.h2, J.e2]; return muzzle({ h1: r(h[0]), e1: r(h[1]), h2: [-999, 0], e2: [-998, 0] }); };
function shotFrom(e, S, i, keep) { const f = e.f; if (f.jszM !== e.mv) { f.jszM = e.mv; f.jsz = []; } const d = e.d, X = e.X + (f.joff || 0) * d; if (!f.jsz[i]) { const q = mzE(e); if (!keep) return q; f.jsz[i] = [X + q[0] * d, q[1]]; } return [(f.jsz[i][0] - X) * d, f.jsz[i][1]]; }
/* the line through the muzzle and what it is aimed at, as far as x */
const thru = (m, x, y, far) => m[1] + (y - m[1]) * (far - m[0]) / Math.max(50, x - m[0]);
const faded = (S, fn) => { ctx.save(); if (S.miss) ctx.globalAlpha *= .45; fn(); ctx.restore(); };
/* a small ring of sparks on a guard or a body */
function sparks(x, y, h, R, seed, back = 0) { if (h < 0 || h > 12) return; const P = PL(); if (h < 3) { LT.orbL(x, y, R * 1.4, P.halo, .7); LT.star4(x, y, R * (1 - h * .2), seed, P.core, .1); }
  for (let i = 0; i < 5; i++) { const a = back ? 1.7 + rnd(seed + i) * 2.6 : -1.2 + rnd(seed + i) * 2.8, v = R * (.22 + rnd(seed + i + 9) * .25), d = h + 1, px = x + Math.cos(a) * v * d, py = Math.max(2, y + Math.sin(a) * v * d - .55 * d * d), th = 1 - h / 13; LT.spike(px, py, Math.atan2(Math.sin(a) * v - 1.1 * d, Math.cos(a) * v), -R * .55 * th, 2, 1.8 * th, i % 3 ? P.mid : P.core); } }
function impact(x, y, R, h, seed) { if (h < 0 || h > 9) return; const P = PL(), f = clamp((h - 2) / 7, 0, 1); LT.orbL(x, y, R * .9, P.halo, .55 * (1 - f)); if (h < 3) LT.star4(x, y, R * (.75 - h * .18), .35, P.core, .11);
  for (let i = 0; i < 4; i++) { const a = -.9 + i * .72 + (rnd(seed + i) - .5) * .5, g = eo((h + 1) / 4); LT.spike(x, y, a, R * (.25 + .5 * f), R * (.55 + .5 * g), R * .085 * (1 - f), i % 2 ? P.core : P.mid); } }
function ring(x, y, h) { if (h < 0 || h > 11) return; const P = PL(), g = eo((h + 1) / 7), f = clamp((h - 3) / 8, 0, 1), r = 9 + 25 * g; alpha(1 - f, () => stroke(arc(x, y, r * .7, r, 0, 360, 24), () => 1.7 * (1 - f) + .3, [[1.6, P.halo], [.8, P.core]])); }
const hitFx = (S, x, y, a, R, seed) => { if (!S.got || a < 0) return; if (S.guard) sparks(x, y, a, R * .9, seed, 1); else impact(x, y, R, a, seed); };
/* one tapered flame at the gun, never long enough to reach into the opponent */
function muz(S, mz, ang, a, k, seed) { const L = Math.min(62, Math.max(30, (S.tx - mz[0]) * .55)) * k; blast(mz[0], mz[1], ang, [[0, L, 7 * k]], a, .9, seed, 0); }
function dust(x, a, seed) { if (a < 0 || a > 22) return; const g = eo(a / 9), f = clamp((a - 6) / 16, 0, 1); for (let i = 0; i < 5; i++) { const u = i / 4 * 2 - 1, r = (7 + rnd(seed + i) * 7) * (.5 + g), px = x + u * 34 * g, py = 5 + rnd(seed + i + 3) * 16 * g + a * .5; alpha(.4 * (1 - f), () => disc3(px, py, r, '#a98c72')); } }
/* what a sliding heel throws up: low, flat, ahead of it */
function skid(x, k, w, seed) { ctx.fillStyle = `rgba(201,169,138,${(.3 * w).toFixed(3)})`; ctx.beginPath(); for (let i = 0; i < 2; i++) { const l = (34 + rnd(seed + i) * 26) * k, h = (4 + rnd(seed + i + 4) * 5) * k * (1.3 - .3 * w), px = x + 4 + i * 9 * k; ctx.moveTo(px, 1); ctx.quadraticCurveTo(px + l * .4, 1 + h * .2, px + l, 1 + h); ctx.quadraticCurveTo(px + l * .9, 1 + h * .3, px + l * 1.15, 1); ctx.closePath(); } ctx.fill(); }
/* the low sun: a quiet, dark half disc standing on the floor line */
function sun(x, R, k, rim0, fill0) { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= k; ctx.beginPath(); ctx.rect(x - R * 2, 2, R * 4, R * 2); ctx.clip();
  const g = ctx.createRadialGradient(x, 0, 0, x, 0, R * 1.5); g.addColorStop(0, fill0 + 'b0'); g.addColorStop(.6, fill0 + '80'); g.addColorStop(.68, rim0 + '48'); g.addColorStop(1, rim0 + '00'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, 0, R * 1.5, 0, TAU); ctx.fill(); ctx.restore(); }
/* ANSWER CUES (in bg: behind both fighters, so no face is covered) */
function lineCue(x0, x1, y, k, fr) { if (k <= 0) return; const end = mix(x0, x1, eo(k)); if (end <= x0 + 2) return; alpha(.5 * clamp(k * 5, 0, 1), () => LK.line([[x0, y], [end, y]], 1.5, PL().core)); }
function lowCue(x1, k, fr) { if (k <= 0) return; const end = mix(30, x1, eo(k));
  alpha(.65 * clamp(k * 4, 0, 1), () => stroke([[0, 4], [end * .5, 3], [end, 4]], u => .2 + 2.8 * u * u * (1 - Math.pow(u, 12)), [[1, '#d8a878']]));
  for (let i = 0; i < 6; i++) { const x = end - 8 - ((fr * 7 + i * 29) % 130); if (x > 10) alpha(.35 * k, () => disc3(x, 2.5 + rnd(i) * 1.5, 1.2 + rnd(i + 2) * 1.3, '#e8c9a0')); } }
function markCue(x, k, on) { if (on <= 0) return; const rx = 62 * (.55 + .45 * eo(clamp(k * 1.6, 0, 1))), ry = 7;
  ctx.save(); ctx.globalAlpha *= on; alpha(.45 * k, () => { ctx.save(); ctx.translate(x, 0); ctx.scale(1, .3); const g = ctx.createRadialGradient(0, 0, rx, 0, 0, rx * 3.4); g.addColorStop(0, '#000000'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx * 3.4, 0, TAU); ctx.fill(); ctx.restore(); });
  ctx.save(); ctx.translate(x, -1); ctx.scale(1, ry / rx); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, 'rgba(255,246,216,' + (.55 + .3 * k).toFixed(2) + ')'); g.addColorStop(.65, 'rgba(226,214,180,' + (.4 + .2 * k).toFixed(2) + ')'); g.addColorStop(1, 'rgba(210,200,190,.22)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fill(); ctx.restore();
  LK.curve(arc(x, -1, rx, ry, 182, 358, 22), 1.4, '#fff6d8'); ctx.restore(); }

/* ---- Lv2 BULLET HAIL (duck) ---- */
const HIGH = 3;
function hailBg(e, S) { const P = PL(); if (S.k <= 0) return; alpha(.6 * S.k, () => fill([[-1600, -200], [1600, -200], [1600, 1300], [-1600, 1300]], '#040818'));
  if (S.cue > 0) { const m = mzOf(e.J); lineCue(m[0], S.far ? S.tx + 60 : Math.max(S.tx + 200, 440), clamp(m[1], 108, 128), S.cue, e.fr); }
  if (S.a0 < 0) return; faded(S, () => { const mz = mzE(e); let lit = 0; for (const t of S.H) { const a = S.mf - t; if (a >= 0 && a < 3) lit = 1 - a / 3; } if (lit) at(mz[0], 2, 0, () => { ctx.scale(1, .15); LT.orbL(0, 0, 150, P.halo, .8 * lit); });
    for (let i = 0; i < HIGH; i++) { const a = S.mf - S.H[i]; if (a >= 0 && a < 11) { const m = shotFrom(e, S, i), far = S.far ? S.tx + 60 : Math.max(S.tx + 240, 480); tracer(e, m[0], m[1], far, Math.min(190, thru(m, S.tx, 118, far)), 2.2, clamp((a - 3) / 8, 0, 1)); } }
    const a = S.mf - S.last; if (a > 0 && a < 22) { const k = eo(a / 9), w = 1 - clamp((a - 12) / 10, 0, 1), x0 = 16 * (1 - k); for (const [x, l] of [[46, 26], [-26, 22]]) stroke([[x + 2, 1.5], [x + 2 + l * k, 1.5]], () => 2.6 * w, [[1, '#c9a98a']]); skid(46, k, w, 3); skid(-26, k, w * .8, 6); } }); } /* (her heels plough the floor) */
function hailFx(e, S) { const P = PL(), { H, mf, N, tx } = S, m0 = mzE(e); let lit = 0; if (S.a0 < 0) { if (S.rem < 16) LT.glint(m0[0], m0[1], 9, P, 1 - S.rem / 16); return; }
  faded(S, () => { for (let i = 0; i < N; i++) { const a = mf - H[i]; if (a < 0 || a > 48) continue; const fin = i === N - 1, high = i < HIGH, mz = shotFrom(e, S, i, 1); if (a < 3) lit = 1;
      const far = S.got ? S.cx : S.far ? tx + 60 : Math.max(tx + 220, 480), y = high ? 118 : S.got ? S.ty + (fin ? 92 : 88) : 90, ang = Math.atan2(y - mz[1], Math.max(50, tx - mz[0]));
      if (!high && a < (fin ? 11 : 7)) { const ye = Math.max(8, thru(mz, tx, y, far)); tracer(e, mz[0], mz[1], far, ye, fin ? 3 : 1.7, clamp((a - 2) / (fin ? 9 : 5), 0, 1)); if (fin) tracer(e, mz[0] - 6, mz[1] + 9, far, ye + 5, 3, clamp((a - 2) / 9, 0, 1)); }
      if (fin) { muz(S, mz, ang, a * .85, 1.7, 40); muz(S, [mz[0] - 6, mz[1] + 9], ang + .06, a * .85, 1.5, 44); hitFx(S, S.cx, y, a, 32, 5); } else { muz(S, mz, ang, a, 1, i * 3); hitFx(S, S.cx - (high ? 8 : 0), high ? S.sh - 4 : y, a, high ? 11 : 13, i * 7 + 1); }
      rain(e, mz[0] - 40, mz[1] + 2, a, i * 5 + 1); } });
  if (mf - S.last > 8) smoke(m0[0] + 4, m0[1], mf - S.last - 8, 2); rim(e, lit && !e.f.jback ? .8 : 0); }

/* ---- Lv3 HIGH NOON (jump) ---- */
function noonBg(e, S) { const P = PL(); if (S.k <= 0 && S.cue <= 0) return; LT.dim(.52 * S.k);
  if (S.cue > 0) lowCue(Math.max(S.tx + 40, 160), S.cue, e.fr);
  if (S.a0 < 0) return; faded(S, () => { 
     for (let i = 1; i < S.N; i++) { const a = S.mf - S.H[i], last = i === S.N - 1; if (a < 0 || a > 16) continue; const y = last ? (S.got ? S.chest : 92) : S.got ? [S.chest, S.chest - 30, S.chest - 12][i % 3] : [92, 60, 108][i % 3], far = S.far ? S.tx + 60 : Math.max(S.tx + 230, 460), mz = shotFrom(e, S, i);
      tracer(e, mz[0], mz[1], far, mz[1] + (y - mz[1]) * (far - mz[0]) / Math.max(60, S.tx - mz[0]) * .55, last ? 3.4 : 1.8, clamp((a - 5) / 11, 0, 1)); }
    if (S.a0 < 12) { const x = S.got ? S.cx : S.tx; LT.floor(x, 56, P, S.a0, 9); dust(x, S.a0, 3); } }); }
const noonDark = S => !S.miss && S.mf >= S.last && S.mf < S.last + 6 ? 1 - Math.max(0, S.mf - S.last - 3) / 3 : 0;
function noonFx(e, S) { const P = PL(), J = e.J, { H, mf, N, tx } = S, mz = mzOf(J); let lit = 0; if (S.a0 < 0) { if (S.rem < 16) LT.glint(mz[0], mz[1], 10, P, 1 - S.rem / 16); return; }
  faded(S, () => { for (let i = 0; i < N; i++) { const a = mf - H[i]; if (a < 0 || a > 40) continue; const last = i === N - 1, mz = shotFrom(e, S, i, 1); if (a < 3) lit = 1;
      if (i === 0) { const x = S.got ? S.cx : tx; if (a < 11) tracer(e, mz[0], mz[1], x, 6, 1.8, clamp((a - 3) / 8, 0, 1)); muz(S, mz, Math.atan2(6 - mz[1], Math.max(30, x - mz[0])), a, 1.1, 1); hitFx(S, x, 12, a, 16, 2); }
      else if (last) { const y = S.got ? S.chest : 92; muz(S, mz, Math.atan2(y - mz[1], Math.max(60, tx - mz[0])) * .4, a * .65, 1.4, i); hitFx(S, S.cx, y, a, 30, 5); smoke(mz[0] + 6, mz[1], a - 8, 2); }
      else { const y = S.got ? [S.chest, S.chest - 30, S.chest - 12][i % 3] : [92, 60, 108][i % 3]; muz(S, mz, Math.atan2(y - mz[1], Math.max(40, tx - mz[0])) * .6, a, 1, i * 3); hitFx(S, S.cx, y, a, 14, i * 7); }
      rain(e, mz[0] - 40, mz[1] + 2, a, i * 5 + 1); } });
  rim(e, lit && !noonDark(S) ? .9 : 0); }

/* ---- air Lv2 SILVER DOLLAR (step) ---- */
const COINY = 198;
const coinX = S => S.tx;
function coinJump(S) { let a = 99; for (const t of S.H) if (S.mf >= t) a = S.mf - t; return 13 * Math.exp(-a / 3.5); }
function coinPos(e, S) { const cx = coinX(S), cy = COINY + coinJump(S), h = gunHand(e.J)[0], after = S.mf - S.last - 3;
  if (S.a0 < 0) { const u = clamp((17 - S.rem) / 13, 0, 1); if (S.rem > 17) return null; return { x: mix(h[0] + 8, cx, u), y: mix(h[1] + 8, cy, eo(u)) + Math.sin(u * Math.PI) * 22, spin: (17 - S.rem) * .9, up: u }; }
  if (after < 0) return { x: cx, y: cy, spin: S.mf * .28, up: 1 };
  const y = cy - .55 * after * after; if (y > 9) return { x: cx + after * 1.1, y, spin: after * .7, up: 1 };
  const landed = Math.sqrt((cy - 9) / .55), b = after - landed; return { x: cx + landed * 1.1, y: 5 + Math.abs(Math.sin(b * .35)) * 14 * Math.exp(-b / 8), spin: b * .55, floor: b }; }
function coin(c) { const r = 11.5; LT.orbL(c.x, c.y, 24, '#9fb8e8', .55);
  at(c.x, c.y, 0, () => { if (c.floor != null && c.floor > 6) { ctx.rotate(Math.sin(c.spin) * .28 * Math.exp(-c.floor / 30)); ctx.scale(1, .3 + Math.abs(Math.cos(c.spin)) * .18); } else ctx.scale(.16 + .84 * Math.abs(Math.cos(c.spin)), 1);
    disc3(0, 0, r, '#59627a'); disc3(-.6, .6, r * .84, '#c3ccdc'); disc3(-1.2, 1.2, r * .58, '#96a2b8'); fill(arc(-1, 1, r * .72, r * .72, 100, 190, 8).concat(arc(-1, 1, r * .46, r * .46, 190, 100, 8)), '#ffffff'); });
  if (Math.cos(c.spin) > .93 || Math.cos(c.spin) < -.93) LT.star4(c.x - 4, c.y + 5, 9, .3, '#ffffff', .08); }
/* the bullet's way down off the coin: a straight tapered streak */
function down(e, x0, y0, x1, y1, W, a) { if (a < 0 || a > 10) return; const P = PL(), f = clamp((a - 2) / 8, 0, 1), th = 1 - f, s = f * .7, ax = mix(x0, x1, s), ay = mix(y0, y1, s), L = (w, col) => stroke([[ax, ay], [mix(ax, x1, .5), mix(ay, y1, .5)], [x1, y1]], u => w * (1 - .65 * u) * th, [[1, col]]); LT.add(.45, () => L(W * 2.6, P.halo)); L(W, P.mid); L(W * .45, P.core); }
const coinEnds = (S, i, fin) => { const cx = S.tx; if (fin) return [-44, 0, 44].map(d => [cx + d, 2]); return S.got ? [[S.cx + (i % 3 - 1) * 7, S.guard ? S.sh - 10 : S.sh - 8 - (i % 2) * 18]] : [[cx + [-30, 18, -8, 40, -44, 4][i % 6], 2]]; };
function coinBg(e, S) { const P = PL(); if (S.k <= 0 && S.cue <= 0) return; alpha(.56 * S.k, () => fill([[-1600, -200], [1600, -200], [1600, 1300], [-1600, 1300]], '#040818'));
  if (e.sr && !S.miss && !S.got && S.mf < S.first + 3) markCue(e.sr.x, S.cue, clamp(S.cue * 3, 0, 1));
  if (S.a0 < 0) return; faded(S, () => { markCue(S.tx, .35, .5 * clamp((S.last + 16 - S.mf) / 10, 0, 1));
    const cy = COINY + coinJump(S); for (let i = 0; i < S.N; i++) { const a = S.mf - S.H[i]; if (a < 0 || a > 14) continue; const fin = i === S.N - 1; for (const [x, y] of coinEnds(S, i, fin)) { down(e, S.tx, cy, x, y, fin ? 3 : 2, a); if (y < 8) { LT.floor(x, fin ? 50 : 34, P, a, i * 3); } } } }); }
function coinFx(e, S) { const P = PL(), J = e.J, mz = mzOf(J), c = coinPos(e, S); let lit = 0;
  if (S.a0 < 0) { if (c) { coin(c); if (S.rem < 9) LT.glint(mz[0], mz[1], 9, P, 1 - S.rem / 9); } else { const h = gunHand(J)[0]; if (S.rem < 30) LT.glint(h[0] + 8, h[1] + 8, 7, P, clamp((30 - S.rem) / 12, 0, 1)); } return; }
  faded(S, () => { const cx = S.tx, cy = COINY + coinJump(S); for (let i = 0; i < S.N; i++) { const a = S.mf - S.H[i]; if (a < 0 || a > 48) continue; const fin = i === S.N - 1; if (a < 3) lit = 1;
      if (a < 9) tracer(e, mz[0], mz[1], cx - 6, cy - 4, fin ? 2.6 : 1.4, clamp((a - 2) / 6, 0, 1));
      blast(mz[0], mz[1], Math.atan2(cy - mz[1], Math.max(30, cx - mz[0])), [[0, fin ? 70 : 50, fin ? 9 : 6.5]], a, .9, i * 3, 0);
      if (a < 4) { LT.star4(cx, cy, (fin ? 46 : 26) - a * 5, i, '#ffffff', .08); }
      if (fin) hitFx(S, S.cx, S.chest, a, 28, i * 7 + 1); else for (const [x, y] of coinEnds(S, i, fin)) hitFx(S, x, y < 8 ? 6 : y, a, 13, i * 7 + 1);
      rain(e, mz[0] - 34, mz[1] + 2, a, i * 5 + 1); }
    if (c) coin(c); if (c && c.floor != null && c.floor < 8) LT.floor(c.x, 20, P, c.floor, 4); });
  rim(e, lit ? .7 : 0); }

/* ---- air Lv3 SUNDOWN LASSO (duck) ---- */
const FACEY = 121;
const ropeHand = J => J.h1[0] > J.h2[0] ? J.h2 : J.h1;
function rope(q, k = 1) { if (k <= 0) return; const P = PL(); ctx.save(); ctx.globalAlpha *= k; LT.add(.35, () => LK.curve(q, 9, P.halo)); LK.curve(q, 5, P.deep); LK.curve(q, 3.3, P.acc); LK.curve(q, 1.3, P.core); ctx.restore(); }
function loopAt(e, S) { const J = e.J, hd = J.head;
  if (S.a0 < 0) { if (S.rem > 26) return null; const over = [hd[0] - 6, hd[1] + 36], u = clamp((12 - S.rem) / 12, 0, 1), k = clamp((26 - S.rem) / 10, 0, 1);
    if (u <= 0) return { x: over[0] + Math.cos(e.fr * .55) * 7, y: over[1] + Math.sin(e.fr * .55) * 3, rx: 34 * k, ry: 9 * k, spin: e.fr * .55, al: 1 };
    return { x: mix(over[0], S.tx, eo(u)), y: mix(over[1], FACEY, u * u), rx: mix(34, 40, u), ry: mix(9, 2.6, u), spin: e.fr * .55, al: 1, fly: u }; }
  const a = S.a0;
  if (S.miss) { const u = clamp(a / 12, 0, 1); /* (nobody caught: the loop keeps sweeping at face height, over a crouch, and closes on whoever stands up) */ return { x: S.tx + 26 * u * Math.sin(a * .24), y: FACEY + 4 * u + 2.5 * u * Math.sin(a * .48), rx: 40, ry: 2.6 + 2.4 * u, al: clamp((S.last + 18 - S.mf) / 10, 0, 1) }; }
  if (!S.got) return { x: S.tx, y: FACEY, rx: 40, ry: 2.6, al: 1 };
  if (S.guard) { if (a > 22) return null; return { x: S.tx - 26 - a * 5, y: S.chest + 14 + a * 7 - .26 * a * a, rx: 30, ry: 4 + Math.abs(Math.sin(a * .45)) * 20, al: clamp((22 - a) / 10, 0, 1), free: 1 }; }
  const u = eo(a / 6); let tw = 0; for (const t of S.H) { const b = S.mf - t; if (b >= 0 && b < 5) tw = 1 - b / 5; } const tight = clamp((S.mf - (S.last - 9)) / 6, 0, 1);
  return { x: S.tx, y: mix(FACEY, S.chest, u), rx: mix(40, 27, u) - 2.5 * tw - 4 * tight, ry: mix(2.6, 8, u), al: clamp((S.last + 18 - S.mf) / 10, 0, 1), tw }; }
function ropeLine(e, S, L) { const h = S.a0 < 0 ? (e.J.h1[1] > e.J.h2[1] ? e.J.h1 : e.J.h2) : ropeHand(e.J), end = [L.x - L.rx, L.y], mid = [mix(h[0], end[0], .5), mix(h[1], end[1], .5)];
  if (S.a0 < 0) { if (!L.fly) return [h, [mix(h[0], L.x - L.rx * .6, .5), h[1] + 8], [L.x - L.rx * .8, L.y - L.ry * .5]]; return [h, [mix(h[0], end[0], .3), mix(h[1], end[1], .3) - 10], [mix(h[0], end[0], .7), mix(h[1], end[1], .7) - 4], end]; }
  if (L.free) return [h, [mid[0], mid[1] - S.a0 * 3], [mix(mid[0], end[0], .6), Math.max(4, mid[1] - S.a0 * 6)], end];
  if (S.miss) return [h, [mix(h[0], end[0], .35), Math.max(mix(h[1], end[1], .7), 112)], end]; const sag = Math.sin(S.a0 * 1.9) * 4 * (L.tw || 0); return [h, [mid[0], mid[1] - sag], end]; }
/* the rope and the loop's near side go in front; its far side goes behind the body it holds */
const halfLoop = (L, near) => arc(L.x, L.y, L.rx, L.ry, near ? 180 : 0, near ? 360 : 180, 16);
function lassoBg(e, S) { const P = PL(); if (S.k <= 0 && S.cue <= 0) return; LT.dim(.52 * S.k);
  if (S.cue > 0) { const x0 = e.J.head[0] + 24; lineCue(x0, Math.max(S.tx + 90, 260), FACEY, S.cue * (S.rem < 12 ? 1 : .75), e.fr); }
  const L = loopAt(e, S); if (S.a0 < 0) { if (L && L.fly > .5) { rope(ropeLine(e, S, L)); rope(halfLoop(L, 0)); rope(halfLoop(L, 1)); } return; } faded(S, () => { if (L) alpha(L.al, () => rope(halfLoop(L, 0))); }); }
function lassoFx(e, S) { const P = PL(), J = e.J, mz = mzOf(J), L = loopAt(e, S), { H, mf, N, tx } = S; let lit = 0;
  faded(S, () => {     const gy = S.got ? S.chest - 6 : S.miss ? 142 : 110, far = tx + 230; if (S.a0 >= 0) {
    if (S.guard && S.a0 < 12) sparks(S.cx, S.chest + 8, S.a0, 26, 3, 1);
    for (let i = 0; i < N; i++) { const a = mf - H[i]; if (a < 0 || a > 40) continue; const last = i === N - 1; if (a < 3) lit = 1;
      if (i === 0) { if (!S.guard) hitFx(S, S.cx, S.chest, a, 14, 4); continue; }
      const y = S.got ? gy + [0, -14, 8][i % 3] : S.miss ? [138, 146, 142][i % 3] : [112, 98, 122][i % 3];
      if (last) { if (a < 14) tracer(e, mz[0], mz[1], S.got ? S.cx : S.miss ? far : tx + 260, gy, 2.8, clamp((a - 4) / 10, 0, 1)); muz(S, mz, Math.atan2(gy - mz[1], Math.max(60, tx - mz[0])) * .5, a * .65, 1.4, i); hitFx(S, S.cx, gy, a, 28, 5); smoke(mz[0] + 6, mz[1], a - 8, 2); }
      else { if (a < 9) tracer(e, mz[0], mz[1], S.got ? S.cx : far, y, 1.4, clamp((a - 2) / 7, 0, 1)); muz(S, mz, Math.atan2(y - mz[1], Math.max(40, tx - mz[0])), a, 1, i * 3); hitFx(S, S.cx, y, a, 12, i * 7); }
      rain(e, mz[0] - 40, mz[1] + 2, a, i * 5 + 1); } }
    if (L && !(S.a0 < 0 && L.fly > .5)) { if (S.a0 < 0) rope(halfLoop(L, 0)); alpha(L.al, () => { rope(ropeLine(e, S, L)); rope(halfLoop(L, 1)); });
      if (S.a0 < 0 && !L.fly) LT.star4(L.x + Math.cos(L.spin) * L.rx, L.y + Math.sin(L.spin) * L.ry, 9, L.spin, P.core, .1); } });
  if (S.a0 < 0 && S.rem < 10) LT.glint(mz[0], mz[1], 9, P, 1 - S.rem / 10); rim(e, lit ? .8 : 0); }

const SUPD = { hail: [hailBg, hailFx], noon: [noonBg, noonFx], coin: [coinBg, coinFx], lasso: [lassoBg, lassoFx] };
function bg(e) { const P = PL();
  if (e.state === 'dash' || e.state === 'bdash') { LT.add(.8, () => LT.rush(e, P, 8, 66, e.state === 'dash' ? 90 : -90)); LT.floor(0, 44, P, clamp(e.st, 0, 9), 5); }
  if (!isSup(e)) return; const S = S4(e); SUPD[kindOf(e.id)][0](e, S);
  }
/* her body through the four supers: the aim that is the cue, the coin flick, the rope; off balance after a miss */
function supPose(e, p) { const f = e.f, S = S4(e), K = kindOf(e.id), near = (a, b, n = 4) => clamp((S.mf - a + n) / n, 0, 1) * clamp((b + n - S.mf) / n, 0, 1); let q = null;
  const toward = (A, w) => { if (w > 0) q = LK.lerpP(q || p, A, ss(w)); }, pre = x => S.a0 < 0 ? clamp((x - S.rem) / 7, 0, 1) : 0;
  if (K === 'hail') { toward(LEVEL, S.a0 < 0 ? pre(28) : near(S.first, S.H[HIGH - 1] + 3)); }
  if (K === 'noon') { if (S.a0 < 0) toward(LOWAIM, pre(28)); else if (S.mf < S.last + 16) { let a = 99; for (const t of S.H) if (S.mf >= t) a = S.mf - t; q = { ...(S.mf < S.first + 6 ? LOWAIM : UPRIGHT) }; if (S.mf >= S.first + 6 && a < 9) { const r = a < 2 ? 1 : 1 - (a - 2) / 7; q.a1u += 9 * r; q.a1l += 26 * r; q.t -= 5 * r; } if (a === 0 && f.jqS !== e.fr) { f.jqS = e.fr; kick(f, 5, 4); } } }
  if (K === 'coin') { const up = P4(-6, 0, 0, 24, 60, ...AIRL, { hd: -2 }); const sh = e.J.sh, ang = Math.atan2(COINY - sh[1], Math.max(30, S.tx - sh[0])) / RAD; up.a1u = up.a1l = 90 + ang;
    if (S.a0 < 0) { toward(FLIP, pre(26)); toward(up, clamp((9 - S.rem) / 6, 0, 1)); } else if (S.mf < S.last + 14) { q = { ...up }; let a = 99; for (const t of S.H) if (S.mf >= t) a = S.mf - t; if (a < 5) { q.a1l += 16 - a * 3; q.t -= 5 - a; } } }
  if (K === 'lasso') { if (S.a0 < 0) { toward(SWING, pre(34)); toward(THROW, clamp((12 - S.rem) / 6, 0, 1)); } else if (S.mf < S.last + 14) { const y = S.got && !S.guard ? clamp((S.mf - (S.last - 11)) / 6, 0, 1) : 0; q = { ...LK.lerpP(PULL, YANK, ss(y)) }; let a = 99; for (const t of S.H) if (S.mf >= t) a = S.mf - t; if (a < 5 && a >= 0) { q.a1l += 18 - a * 3.6; q.t -= 4 - a * .8; } toward(THROW, clamp((5 - S.a0) / 5, 0, 1)); } }
  if (S.miss) { const w = clamp((S.mf - S.last - 5) / 8, 0, 1); if (w > 0) { toward(STUMBLE, w); q = { ...q }; q.t += Math.sin(e.fr * .28) * 5 * w; q.a2u += Math.sin(e.fr * .28 + 1) * 14 * w; } }
  if (!q) return null;
  if ((K === 'coin' || K === 'lasso') && f.y > 0) { const w = K === 'lasso' ? clamp((S.a0 - 1) / 8, 0, 1) : clamp((S.mf - S.last) / 10, 0, 1); if (w > 0 && f.y < 90) { q = LK.lerpP(q, { ...q, l1u: STANDL[0], l1l: STANDL[1], l2u: STANDL[2], l2l: STANDL[3] }, w); const s = f.ch.scale || 1, air = f.hipUp || 0; q.hu = mix(air, hipFor(q) - f.y / s, w); } }
  return q; }
{ const b = LOOK.gunman.pose; LOOK.gunman.pose = function (e, p) { const r = b(e, p); if (isSup(e) && e.state === 'attack') { const q = supPose(e, r || p); if (q) return q; } return r; }; }
{ const b = drawGunman; drawGunman = function (J, C, o) { const f = LKF_NOW; if (f && f.key === 'gunman' && f.state === 'attack' && f.move && /Noon/.test(f.move.id) && !(o && o.tint) && noonDark(S4(f.lkE || lkEnv(f))) > .3 && (f.jdk = game.frame)) return b.call(this, J, flatT('#1a0906'), o); return b.apply(this, arguments); }; }
{ const b = parts.push; parts.push = function (...a) { const f = LK_CUR; if (f && f.key === 'gunman' && LOOK.gunman && f.move && f.move.super) a = a.filter(p => !p || !['spark', 'star', 'ray', 'flare', 'glow', 'speed', 'streak'].includes(p.type)); return a.length ? b.apply(this, a) : this.length; }; }
/* the game's own drawings for these two are off: her light is the only one */
{ const b = kuroSeq; kuroSeq = function (id, f) { const mv = b.apply(this, arguments); if (mv && f && f.key === 'gunman' && /^jeLv[23]Air$/.test(id)) mv.drawFX = () => {}; return mv; }; }

/* ---------- foreground ---------- */
const NOGUN = /Pistol|Grab|Dynamite|Showdown/;
function fx(e) { const f = e.f, m = e.mv, J = e.J, q = f.jq || {}, P = PL();
  tracers(e); shots(e); boom(e);
  if (walking(e)) { const a = e.fr % 22; if (a < 5) { const ft = J.f1[0] < J.f2[0] ? J.f1 : J.f2; if (ft[1] < 14) LT.star4(ft[0] - 11, ft[1] + 3, 7 - a, a, P.core, .13); } }
  if (e.state === 'stand' && !walking(e)) { if (q.spur != null && q.spur > .45 && q.spur < .75) LT.burst(J.f1[0] - 10, J.f1[1] + 4, 10, P, (q.spur - .45) * 34 | 0, 150, 3);
    if (q.spin != null) { const c = J.h1, a0 = q.spin / RAD; LT.add(.55, () => stroke(arc(c[0], c[1], 23, 23, a0 - 150, a0, 12), u => u * 3, [[1.7, P.halo], [.6, P.core]])); }
    if (q.tip != null && q.tip > .35 && q.tip < .7) LT.star4(J.head[0] + 25, J.head[1] + 17, 9 * Math.sin(Math.PI * (q.tip - .35) / .35), e.fr * .08, P.core, .1); }
  if (e.state === 'jump' && !m && e.vy > 0 && e.st < 12) LT.floor(-4, 36, P, e.st, 9);
  if (!m) return;
  if (isSup(e)) { SUPD[kindOf(e.id)][1](e, S4(e)); return; }
  if (e.t > e.S - 7 && e.t < e.S && !m.kPower && !NOGUN.test(e.label) && !m.grab && !m.kGrab) { let [x, y] = muzzle(J); if (Math.abs(y - J.head[1]) < 30) x = Math.max(x, J.head[0] + 34); LT.glint(x, y, 8, P, clamp((e.t - e.S + 7) / 6, 0, 1)); }
  if (e.label === 'Dynamite' && e.t < e.S) { const h = J.h1[0] < J.h2[0] || J.h1[1] > J.h2[1] ? J.h1 : J.h2; at(h[0], h[1] + 4, .5, () => bundle(clamp(e.t / 5, 0, 1), e.fr)); }
  if (/Breech/.test(e.label)) { const t = e.t - e.S, b = m.abBox; if (b && t > -7 && t < 0) LT.glint(Math.max(J.h1[0], J.h2[0]) + 22, (b[2] + b[3]) / 2, 14, P, (t + 7) / 6);
    if (b && t >= 0 && t < 13) { const y = (b[2] + b[3]) / 2, x1 = b[1] + (e.hit > 0 && t < 10 ? 16 : 0), x0 = Math.min(x1 - 80, Math.max(J.h1[0], J.h2[0]) + 16), f2 = clamp((t - 4) / 8, 0, 1);
      LT.lance(x0, y, x1, y, 40, P, clamp((t + 1) / 2, 0, 1), f2, { blunt: 0 }); blast(x0, y, 0, [[.5, 52, 7], [-.5, 52, 7], [.9, 30, 5], [-.9, 30, 5]], t, 1.1, 13, 1.3); if (t < 4) rim(e, 1); smoke(x0 + 6, y, t - 6, 3);
      if (e.hit > 0) LT.burst(Math.min(x1, e.dist - 6), y, 52, P, e.hit - 1, 0, 8); } }
  if (/Dance/.test(e.label)) { const d = clamp(e.dist, 60, 240); for (let i = 0; i < 6; i++) { const a = e.t - (e.S - 14 + i * 3); if (a < 0 || a > 13) continue; const x = d + (rnd(i + 3) - .5) * 70; if (a < 6) tracer(e, ...muzzle(J), x, 4, 1.7, clamp((a - 1) / 5, 0, 1)); LT.floor(x, 30, P, a, i * 9); LT.burst(x, 6, 20, P, a, 90, i * 5); } }
  if (m.kTackle) { const t = e.t - e.S, p = e.box ? [Math.min(e.box[1], 108), 84] : [J.sh[0] + 40, J.sh[1] - 14]; if (t < 0 && t > -12) { LT.glint(gunHand(J)[0][0] + 10, gunHand(J)[0][1], 12, P, clamp((t + 12) / 8, 0, 1)); }
    if (e.t > 4 && e.t < e.end) LT.add(.7, () => LT.rush(e, P, 14, 100, 90));
    if (t >= 0 && t < 13) { const f2 = clamp((t - 4) / 8, 0, 1); LT.cres(J.sh[0] - 6, J.sh[1] - 16, p[0] - J.sh[0] + 14, 62, 74, -42, 26, P, clamp((t + 1) / 3, 0, 1), f2); LT.floor(J.f2[0] + 20, 40, P, t, 17); }
    if (e.hit > 0 && e.hit < 14) LT.burst(Math.min(e.dist - 8, p[0] + 16), p[1], 58, P, e.hit - 1, 10, 4); }
  if ((m.grab || m.kGrab) && e.t < e.end + 6) { const S = e.S, h = gunHand(J)[0]; let pts, lp = null;
    if (e.t < S - 4) { const k = clamp(e.t / 7, 0, 1), cx = -16, cy = J.head[1] + 40; lp = [cx, cy, 30 * k, 9 + Math.sin(e.fr * .5) * 2, Math.sin(e.fr * .4) * .18]; pts = [h, [mix(h[0], cx, .5), h[1] + 26], [cx + 28 * k, cy]]; }
    else { const k = clamp((e.t - (S - 4)) / 5, 0, 1), x = mix(20, clamp(e.dist, 55, 90), k), y = mix(J.head[1] + 30, 70, k); lp = [x, y, 17, 24 - 8 * k, .3]; pts = [h, [(h[0] + x) / 2, e.t < S ? Math.max(h[1], y) + 14 : Math.min(h[1], y) - 16], [x - 15, y]]; }
    const rope = q => { LK.curve(q, 3.6, '#7a5226'); LK.curve(q, 2.2, '#d9ab64'); LK.curve(q, .8, '#fff1cc'); };
    rope(pts); at(lp[0], lp[1], lp[4], () => rope(arc(0, 0, lp[2], lp[3], 0, 360, 20))); if (e.t >= S) LT.burst(lp[0], lp[1], 26, P, e.t - S, 0, 2); }
  if (m.kPower) { const t = f.mf; let [x, y] = muzzle(J); y = Math.max(y, J.head[1] + 34); x = Math.max(x, J.head[0] + 26); if (t > 4 && t < 16) LT.glint(x, y, 13, P, (t - 4) / 11);
    if (t >= 16 && t < 26) { blast(x, y, Math.PI / 2, BIG, t - 16, 1.15, 9, 1.4); rim(e, t < 20 ? 1 : 0); LT.floor(0, 110, P, t - 16, 41); } smoke(x, y, t - 24, 2); }
  if (/Showdown/.test(e.label)) { const h = gunHand(J)[0]; if (e.t >= 6 && e.t < e.S + e.ac + 2) LT.star4(h[0] + 8, h[1], 9 + Math.sin(e.fr * .6) * 2, .2, P.core, .08); LT.floor(0, 60, P, clamp(e.t - 4, 0, 13), 12); }
  if (e.air && /Rain|Ricochet Dive/.test(e.label)) { const a = e.t - e.S; if (a >= -1 && a < 14) { const d = clamp(e.dist, -20, 120), h = gunHand(J)[0];
      if (/Rain/.test(e.label)) { for (let i = 0; i < 5; i++) { const x = d + (i - 2) * 30, b = a - i; if (b < 0 || b > 10) continue; tracer(e, h[0] + 12, h[1] - 8, x, Math.max(6, e.y - 110), 1.8, clamp((b - 2) / 6, 0, 1)); LT.burst(x, Math.max(6, e.y - 110), 22, P, b, -90, i * 6); if (b < 3) blast(h[0] + 14, h[1] - 8, -1.1 + i * .12, [[0, 60, 7]], b, .9, i, 0); } }
      else { const bx = d * .55 + 10, ty = Math.max(40, e.oy + 70); tracer(e, h[0] + 12, h[1] - 8, bx, 4, 2.6, clamp((a - 3) / 8, 0, 1)); tracer(e, bx, 4, d + 20, ty, 2.6, clamp((a - 3) / 8, 0, 1)); LT.floor(bx, 56, P, a, 7); LT.burst(bx, 6, 30, P, a, 80, 2); LT.burst(d + 20, ty, 26, P, a - 1, 30, 9); blast(h[0] + 14, h[1] - 8, -.9, SINGLE, a, 1, 3); } } }
}
LOOK.gunman.bg = bg; LOOK.gunman.fx = fx;
// Lv2 is a night gunfight: the engine's coloured glow and turning rays stay off for it
{ const b = drawSpecSuperBG; drawSpecSuperBG = function () { const h = fighters.filter(f => f.key === 'gunman' && f.move && f.move.super && !/Noon/.test(f.move.label)), v = h.map(f => f.kSupT); h.forEach(f => f.kSupT = 0); try { return b.apply(this, arguments); } finally { h.forEach((f, i) => f.kSupT = v[i]); } }; }

/* ---------- round 3: Dead-Eye power-up, the awake sign, the win ---------- */
const P3 = LK.P, LG = [34, 4, -34, -12], LOW = [46, -6, -30, -56];
const COIL = P3(17, 36, 104, -44, 14, ...LOW, { hd: 6 }), FLICK = P3(6, 68, 150, -40, 24, ...LOW, { hd: 2 }), PROUD = P3(-9, 34, 64, -48, -12, 36, 14, -36, -14, { hd: 0 }), REST = P3(1, 14, 34, -16, -2, ...LG, { hd: 6 });
const W0 = P3(5, 56, 96, -36, 32, ...LG, { hd: 6 }), WSPIN = P3(0, 44, 102, -46, 34, ...LG, { hd: 4 }), WSNAP = P3(-6, 58, 178, -46, 34, ...LG, { hd: 2 }), WBLOW = P3(4, 30, 134, -46, 34, ...LG, { hd: 9 }),
  WHOL = P3(5, -2, 34, -40, 26, ...LG, { hd: 10 }), WLIFT = P3(0, 62, 120, -46, 34, ...LG, { hd: 4 }), WTIP = P3(-3, 95, 173, -46, 34, 24, 2, -36, -8, { hd: 13 }), WEND = P3(-8, 95, 173, -46, 34, 24, 18, -14, -10, { hd: -2 });
const PWK = [[0, REST], [10, COIL], [43, COIL], [46, FLICK], [47, FLICK], [50, PROUD], [58, PROUD], [70, REST]];
const WK = [[0, REST], [8, W0], [14, WSPIN], [50, WSPIN], [54, WSNAP], [58, WBLOW], [86, WBLOW], [96, WHOL], [102, WHOL], [108, WLIFT], [114, WTIP], [122, WTIP], [132, WEND], [170, WEND]];
const kick = (f, a, b) => { const v = f.jv; if (v) { v.vt += a; v.vl += b; } };
{ const b = LOOK.gunman.pose; LOOK.gunman.pose = function (e, p) { const r = b(e, p), f = e.f; f.jqW = null;
  if (e.state === 'win') { const st = e.st; f.jq = {}; if (f.jqK !== e.fr && (st === 52 || st === 101 || st === 114)) { f.jqK = e.fr; kick(f, st === 114 ? 6 : 3, 7); }
    const q = { ...LK.keys(WK, st) }; if (st > 130) { q.t += Math.sin(st * .07) * 1.1; q.a2u += Math.sin(st * .07) * 2; }
    let g = 0; if (st >= 12 && st < 52) g = TAU * 5 * ss((st - 12) / 40); else if (st >= 52 && st < 90) g = Math.PI * .71 * eo((st - 51) / 3); else if (st >= 90) g = mix(Math.PI * .71, -TAU - Math.PI * .5, ss((st - 90) / 10));
    f.jqW = { gun: st < 101 ? g : null, flip: st >= 53 && st < 92 }; return q; }
  if (e.id === 'specPower') { const t = f.mf; if (f.jqK !== e.fr && t === 48) { f.jqK = e.fr; kick(f, 17, 17); } if (t >= 46 && t < 62) kick(f, t < 52 ? 3 : .6, t < 52 ? 3 : .6); return LK.keys(PWK, t); }
  return r; }; }
const revolver = (h, a, flip, col) => at(h[0], h[1], a, () => { if (flip) ctx.scale(1, -1); fill([[-4, -11], [3, -10], [5, 0], [-1, 1]], '#4a2a18'); fill([[-2, -1.6], [23, -.6], [23, 4.6], [-2, 6]], '#4b5266'); fill([[-1, .4], [22, 1], [22, 3.6], [-1, 4.4]], '#c9d0dc'); fill([[0, 3], [21, 2.8], [21, 3.6], [0, 4]], '#f4f6ff'); disc3(6, 2, 5, '#9aa2b6'); });
const disc3 = (x, y, r, col) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = col; ctx.fill(); };
{ const b = drawGunman; drawGunman = function (J, C, o) { const f = LKF_NOW, ghost = o && (o.tint || o.ghost || (o.alpha != null && o.alpha < 1)); if (!f || f.key !== 'gunman' || f.state !== 'win' || !f.jqW) return b.apply(this, arguments);
  b.call(this, J, C, { ...o, gunOut: false }); const w = f.jqW; if (w.gun == null || ghost) return; revolver(J.h1, w.gun, w.flip); disc3(J.h1[0], J.h1[1], 4.8, C.skin); }; }
/* the engine's light column, sight ring, body outline and floating motes are off for her: her own light replaces them */
{ const b = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'gunman' || !LOOK.gunman) return b.apply(this, arguments);
  const m = f.move, kp = m && m.kPower && f.state === 'attack', a = f.kAwake, s = f.kSupT, T = TELL_ON; if (kp) { m.kPower = false; TELL_ON = false; } f.kAwake = 0; f.kSupT = 0; try { return b.apply(this, arguments); } finally { if (kp) { m.kPower = true; TELL_ON = T; } f.kAwake = a; f.kSupT = s; } }; } // (the game's start-up shape would replace the gathering pose)
{ const b = parts.push; parts.push = function (...a) { const f = LK_CUR; if (f && f.key === 'gunman' && LOOK.gunman) a = a.filter(p => !p || p.type !== 'aura'); return a.length ? b.apply(this, a) : this.length; }; }
{ const b = drawSpecSuperBG; drawSpecSuperBG = function () { const h = fighters.filter(f => f.key === 'gunman'), v = h.map(f => f.kSupT); h.forEach(f => f.kSupT = 0); try { return b.apply(this, arguments); } finally { h.forEach((f, i) => f.kSupT = v[i]); } }; }
/* the open cylinder: brass, six chambers, lit ones glow */
function drum(x, y, n, spin, sx, fr) { const P = PL(); at(x, y, 0, () => { ctx.scale(sx, 1); disc3(0, 0, 10.5, '#3a2210'); disc3(0, 0, 9.4, '#a8742c'); disc3(-1, 1, 7.6, '#d9a447');
  for (let i = 0; i < 6; i++) { const a = spin + i * TAU / 6, px = Math.cos(a) * 5.7, py = Math.sin(a) * 5.7; disc3(px, py, 2.5, '#2a1408'); if (i < n) { LT.orbL(px, py, 7, P.halo, .9); disc3(px, py, 2, P.mid); disc3(px, py, .9, P.core); } } disc3(0, 0, 2, '#fff1cc'); }); }
const seatT = i => 15 + i * 5;
function cylAt(J) { const [h] = gunHand(J); return [h[0] + 9, h[1] - 9]; }
function powerFx(e) { const P = PL(), J = e.J, t = e.f.mf, [cx, cy] = cylAt(J);
  if (t >= 8 && t < 48) { const n = Array.from({ length: 6 }, (_, i) => t >= seatT(i)).filter(Boolean).length, open = eo((t - 8) / 4), shut = clamp((t - 43) / 4, 0, 1), [h] = gunHand(J);
    for (let i = 0; i < 22; i++) { const born = 10 + i * 1.45, a = t - born, D = 11; if (a < 0 || a > D) continue; const u = a / D, q = (-175 + rnd(i * 3) * 215) * RAD, R = 80 + rnd(i + 5) * 75, r = R * (1 - u * u), r2 = Math.min(R, r + 14 + 30 * u), bend = (1 - u) * .5;
      const x0 = cx + Math.cos(q + bend) * r, y0 = Math.max(4, cy + Math.sin(q + bend) * r), x1 = cx + Math.cos(q + bend * 1.3) * r2, y1 = Math.max(4, cy + Math.sin(q + bend * 1.3) * r2);
      LT.orbL(x0, y0, 9, P.halo, .7 * clamp(u * 3, 0, 1)); stroke([[x1, y1], [mix(x0, x1, .5), mix(y0, y1, .5) + 2], [x0, y0]], v => .2 + 2.4 * v, [[1, P.halo], [.5, i % 3 ? P.mid : P.core]]); }
    LT.orbL(cx, cy, 22 + n * 4, P.halo, .3 + n * .08);
    if (shut < 1) { stroke([[h[0] + 3, h[1] - 1], [cx - 4, cy + 4]], () => 1.6, [[1, '#4b5266']]); drum(mix(h[0] + 6, cx, open * (1 - shut)), mix(h[1], cy, open * (1 - shut)), n, t * .02 + shut * 3, 1 - shut * .75, e.fr); }
    for (let i = 0; i < 6; i++) { const a = t - seatT(i); if (a >= 0 && a < 4) LT.star4(cx, cy, 14 - a * 2.5, i, P.core, .12); }
    if (t >= 46) LT.star4(h[0] + 6, h[1] + 4, 22, .3, P.core, .09); }
  if (t >= 48 && t < 66) { const a = t - 48, [h] = gunHand(J), g = eo((a + 1) / 3), f = clamp((a - 3) / 10, 0, 1), th = 1 - f;
    if (a < 14) { LT.orbL(h[0], h[1], 75 * (1 - f * .5), P.halo, .9 * th); if (a < 3) { LT.orbL(h[0] + 4, h[1], 30, P.core, .95); LT.star4(h[0] + 4, h[1], 46 - a * 8, .2, P.core, .1); }
      for (let i = 0; i < 5; i++) { const q = (-62 + i * 31 + rnd(i) * 12) * RAD, L = 36 + rnd(i + 2) * 30; LT.spike(h[0], h[1], q, L * g * .45, L * (.5 + g), 3.6 * th, i % 3 === 0 ? P.core : i % 3 === 1 ? P.mid : P.halo); } }
    if (a < 14) at(0, 3, 0, () => { ctx.scale(1, .13); LT.orbL(0, 0, 100 + 70 * g, P.halo, .9 * th); LT.orbL(0, 0, 60 + 40 * g, P.mid, .6 * th); }); rim(e, a < 3 ? 1 : a < 8 ? .5 : 0); smoke(h[0] + 14, h[1] + 2, a - 3, 2); } }
/* the release: flame tongues leap from the floor BEHIND her and lick away */
function powerBg(e) { const P = PL(), t = e.f.mf;
  if (t >= 8 && t < 50) { const k = clamp((t - 8) / 30, 0, 1) * clamp((50 - t) / 3, 0, 1); LT.dim(.34 * k); at(0, 4, 0, () => { ctx.scale(1, .16); LT.orbL(0, 0, 80 + 70 * k, P.halo, .8 * k); }); }
  if (t >= 48 && t < 64) { const a = t - 48, g = eo((a + 1) / 3), f = clamp((a - 3) / 12, 0, 1);
    [[-58, 120, 9, .3], [-36, 178, 14, .12], [-12, 140, 10, .02], [34, 96, 8, -.2], [-84, 70, 7, .5]].forEach(([x, L, w, da], i) => { const y = 3 + f * f * 70; flame(x - a * 1.2, y, Math.PI / 2 + da, L * g * (1 - f * .35) * (a % 2 ? .92 : 1), w * Math.pow(1 - f, 1.1), 30 + i); });
    for (let i = 0; i < 4; i++) { const x = -90 + rnd(i) * 80, y = 20 + rnd(i + 4) * 60 + a * (4 + rnd(i + 8) * 3); if (x > 0 && y > 100) continue; LT.spike(x, y, Math.PI / 2, -9 * (1 - f), 4, 2 * (1 - f), i % 2 ? P.core : P.mid); } } }
/* awake: the barrels run ember-hot with a thin heat haze, the coat hem glows */
function heat(x, y, seed, fr, al, hd) { if (Math.abs(x - hd[0]) < 24 && y < hd[1] + 6 && y > hd[1] - 46) return;
  for (let j = 0; j < 2; j++) { const u0 = ((fr + j * 13 + seed * 7) % 26) / 26, pts = []; for (let i = 0; i <= 8; i++) { const v = i / 8, yy = y + 2 + u0 * 16 + v * 17; pts.push([x + Math.sin(v * 6 + fr * .2 + j * 3 + seed) * 3.2 * (v + .2) - u0 * 5, yy]); }
    alpha(al * (1 - u0) * clamp(u0 * 5, 0, 1), () => stroke(pts, v => Math.sin(Math.PI * clamp(v, .04, .96)) * 1.7, [[1, '#ffd9b0']])); } }
function awakeFx(e) { const f = e.f, J = e.J, P = PL(); if (!e.awake || e.state === 'down' || e.state === 'knock' || e.id === 'specPower' || e.state === 'win') return; const fl = .85 + .15 * Math.sin(e.fr * .37);
  const out = e.state === 'attack' || (f.gunOutT || 0) > 0;
  if (out) { for (const [n, [h, el]] of [[J.h1, J.e1], [J.h2, J.e2]].entries()) { const dx = h[0] - el[0], dy = h[1] - el[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L], a = [h[0] + u[0] * 6, h[1] + u[1] * 6 + 1.5], z = [h[0] + u[0] * 23, h[1] + u[1] * 23 + 1.5];
      LT.orbL(mix(a[0], z[0], .6), mix(a[1], z[1], .6), 16, P.halo, .75 * fl); stroke([a, [mix(a[0], z[0], .5), mix(a[1], z[1], .5)], z], v => .6 + 2.2 * v, [[1, P.halo], [.6, P.mid], [.25, P.core]]); if (!e.mv) heat(z[0], z[1], n, e.fr, .5, J.head); else if (e.t > e.S) heat(z[0], z[1], n, e.fr, .35, J.head); } }
  else for (const [n, [x, y]] of [[J.hip[0] + 8, J.hip[1] - 9], [J.hip[0] - 6, J.hip[1] - 11]].entries()) { LT.orbL(x, y, 13, P.halo, .8 * fl); LT.spike(x, y + 2, -Math.PI / 2 + (n ? -.25 : .15), -3, 9, 2.6, P.mid); LT.spike(x, y + 1, -Math.PI / 2 + (n ? -.25 : .15), -2, 5, 1.2, P.core); heat(x + 2, y + 6, n, e.fr, .55, J.head); }
}
function hemGlow(e) { const f = e.f, J = e.J, P = PL(), v = f.jv; if (!v || !e.awake || e.state === 'down' || e.state === 'knock' || e.id === 'specPower' || e.state === 'win') return; const fl = .85 + .15 * Math.sin(e.fr * .37);
  const floor = Math.min(J.f1[1], J.f2[1]) + 9, knee = Math.min(J.k1[1], J.k2[1]) - 14, hem = Math.max(floor, knee), tr = v.tr, lf = v.lf, wv = Math.sin(e.fr * .19) * (2 + Math.abs(tr) * .06), wv2 = Math.sin(e.fr * .27 + 2) * 3, sy = J.sh[1] - 8;
  const t1 = [J.hip[0] - 30 - tr + wv, Math.min(Math.max(floor, hem + lf * .9 + wv2), sy)], t2 = [J.hip[0] - 16 - tr * .5 - wv, Math.max(floor, hem - 7 + lf * .35)], t3 = [J.hip[0] + 6 - tr * .2, Math.max(floor, hem - 2 + lf * .2)];
  const Q = (a, c, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1] - 3], c1 = [(t1[0] + t2[0]) / 2 + 8, Math.max(t1[1], t2[1]) - 2], c2 = [(t2[0] + t3[0]) / 2, t2[1] + 12];
  const line = []; for (let i = 0; i <= 8; i++) line.push(Q(t1, c1, t2, i / 8)); for (let i = 1; i <= 8; i++) line.push(Q(t2, c2, t3, i / 8));
  LT.add(.5 * fl, () => stroke(line, q => 1 + 6 * Math.sin(Math.PI * clamp(q, .03, .97)), [[1, P.halo]])); stroke(line, q => .2 + 1.9 * Math.sin(Math.PI * clamp(q, .03, .97)), [[1, P.mid], [.35, P.core]]);
  for (let i = 0; i < 3; i++) { const u = ((e.fr + i * 14) % 40) / 40, p = line[[1, 8, 14][i]], x = p[0] - u * 12, y = p[1] + u * 30; alpha(1 - u, () => LT.spike(x, y, 1.9, -5 * (1 - u), 3, 1.5, i % 2 ? P.core : P.mid)); } }
/* the win: spin, snap, blow the smoke, holster, two fingers to the brim */
function winFx(e) { const P = PL(), J = e.J, st = e.st, h = J.h1, hd = J.head, w = e.f.jqW || {};
  if (st > 13 && st < 50 && w.gun != null) { const a0 = w.gun / RAD, k = Math.sin(Math.PI * (st - 12) / 40); for (const d of [0, 180]) LT.add(.6 * k, () => stroke(arc(h[0], h[1], 24, 24, a0 + d - 140 * k, a0 + d, 12), u => u * 3.2, [[1, P.halo], [.55, P.core]])); }
  if (st >= 53 && st < 61) LT.star4(h[0] - 9, h[1] + 20, 13 - (st - 53) * 1.4, .3, P.core, .1);
  if (st >= 57) { const m = [h[0] - 9, h[1] + 20], a = st - 62; if (st < 62) smoke(m[0], m[1], st - 54, 3);
    else if (a < 30) { const k = eo(a / 9), f = clamp((a - 10) / 20, 0, 1), pts = []; for (let i = 0; i <= 18; i++) { const u = i / 18 * k; pts.push([m[0] + u * 58 + Math.sin(u * 8 - a * .2) * 7 * u, m[1] + 3 + u * u * 24 + a * .35 + Math.sin(u * 5 + a * .15) * 4 * u]); }
      alpha(.75 * (1 - f), () => stroke(pts.slice(Math.floor(f * 10)), u => .4 + 5 * Math.sin(Math.PI * clamp(u, .03, .97)) * (.4 + u), [[1, '#d9d2d8'], [.45, '#fff8ee']])); } }
  if (st >= 101 && st < 109) { LT.star4(J.hip[0] + 9, J.hip[1] - 2, 12 - (st - 101) * 1.3, .4, P.core, .11); LT.orbL(J.hip[0] + 9, J.hip[1] - 2, 18, P.halo, .7 * (1 - (st - 101) / 8)); }
  if (st >= 108) { const bx = hd[0] + 20, by = hd[1] + 8.5; if (st >= 112) for (const d of [0, 3]) { stroke([[h[0] - 1, h[1] + d - 1], [bx - 1, by + d - 2]], () => 1.5, [[1, '#e8b48c']]); }
    if (st >= 116 && st < 124) LT.star4(bx + 2, by + 1, 11 - (st - 116) * 1.2, .5, P.core, .11); }
  if (st >= 112) { const a = st - 112, x = 62 - a * .35 + Math.sin(a * .09) * 9, y = 196 - a * 1.9; if (y > 6) { LT.orbL(x, y, 14, P.halo, .8); LT.spike(x, y, 1.75 + Math.sin(a * .2) * .4, -7, 3, 2.3, P.mid); disc3(x, y, 1.5, P.core); } } }
{ const b = LOOK.gunman.fx; LOOK.gunman.fx = function (e) { if (e.id === 'specPower') return powerFx(e); if (e.state === 'win') return winFx(e); b(e); awakeFx(e); }; }
{ const b = LOOK.gunman.bg; LOOK.gunman.bg = function (e) { if (e.id === 'specPower') return powerBg(e); b(e); hemGlow(e); }; }
}
