'use strict';
/* Miles, film light: STRAIGHT LINES. Thin cyan lines where he has been, orange heat in the soles, at most two torn afterimages. */
(() => {
const P = PAL.miles, { mix, clamp, eo, ss, rnd, RAD } = LK, ORG = '#ff9a3c', HOT = '#ffe2b0';
const O = { ...P, halo: '#ff6a1f', deep: '#b9400f', mid: ORG, core: '#fff3da', acc: P.mid };
const Q = (t, a, b, c, d, e, f, g, h, x) => LK.P(t, a, b, c, d, e, f, g, h, x);
/* one tapered light line: thick in the middle (or at its head), white heart */
const ln = (x0, y0, x1, y1, w, al = 1, col = P, head = .5) => { if (al <= .02 || w <= .1) return; const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([mix(x0, x1, u), mix(y0, y1, u)]); }
  const prof = u => w * .5 * Math.pow(Math.max(0, u < head ? u / head : (1 - u) / (1 - head)), .6);
  ctx.save(); ctx.globalAlpha *= clamp(al, 0, 1); LT.add(.35, () => LK.stroke(pts, u => prof(u) * 2.8, [[1, col.halo]])); LK.stroke(pts, prof, [[1, col.mid], [.45, col.core]]); ctx.restore(); };
const sliver = (x, y, a, len, w, col) => LT.spike(x, y, a, 0, len, w, col);
/* torn wind: a few short straight tears flying back from (x,y) */
const tear = (x, y, fr, seed, al = 1, dir = 1, col = P.mid) => { if (al <= .02) return; ctx.save(); ctx.globalAlpha *= al; for (let i = 0; i < 4; i++) { const q = ((fr * .11 + rnd(seed + i)) % 1), X = x - dir * (10 + q * 70), Y = y + (i - 1.5) * 11 + rnd(seed + i + 9) * 6; ln(X, Y, X - dir * 30 * (1 - q), Y + (i - 1.5) * 1.5, 3.2 * (1 - q), 1 - q, { halo: P.halo, mid: col, core: P.core }, .25); } ctx.restore(); };
/* heat under a shoe */
const sole = (p, k, fr, al = 1, flick = 1) => { if (al <= .02 || k <= 0) return; const [x, y] = p; ctx.save(); ctx.globalAlpha *= al; ln(x - 15 * k, y - 6, x + 17 * k, y - 6, 6.5 * k, 1, O, .6);
  if (flick) for (let i = 0; i < 2; i++) { const q = (fr * .09 + i * .5) % 1; ln(x - 6 - q * 16, y - 4 + q * 9, x - 13 - q * 22, y - 3 + q * 14, 2.6 * (1 - q) * k, 1 - q, O, .2); } ctx.restore(); };
const feet = e => [e.J.f1, e.J.f2];
const missed = e => !!(e.sr && e.sr.miss), guarded = e => e.hitKind === 'block';
/* his impact: two straight cuts crossing, no star */
const cut = (x, y, R, a, h, col = P, al = 1) => { if (h < 0 || h > 11) return; const g = eo((h + 1) / 3), f = clamp((h - 2) / 9, 0, 1); LT.orbL(x, y, R * .9, col.halo, .8 * (1 - f) * al); if (h < 3) LT.orbL(x, y, R * .45, col.core, .9 * al);
  for (const [d, L, W] of [[a, 1.5, .24], [a + 68, .95, .17]]) { const c = Math.cos(d * RAD), s = Math.sin(d * RAD), r = R * L * g; ln(x - c * r * mix(1, -.1, f), y - s * r * mix(1, -.1, f), x + c * r, y + s * r, R * W * (1 - f), al, col); } };
/* a silhouette of him, torn by thin slits */
let EC = null; const echo = (f, h, col, al) => { if (al <= .03 || !h) return; const W = 360, H = 330; if (!EC) { EC = document.createElement('canvas'); EC.width = W; EC.height = H; } const g = EC.getContext('2d'), main = ctx, kf = LKF_NOW; g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.clearRect(0, 0, W, H);
  ctx = g; LKF_NOW = null; try { drawBody(f.key, h.p, W / 2, H - 40, h.d, h.hu, { scale: f.ch.scale, tint: flatT(col), alpha: 1, ghost: true }); } finally { ctx = main; LKF_NOW = kf; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 4; i++) { const y = H - 40 - 30 - i * 33 - (i % 2) * 9; g.fillRect(h.d > 0 ? 0 : W / 2 - 4, y, W / 2 + 4, 2 + (i % 2) * 2); } g.globalCompositeOperation = 'source-over';
  ctx.save(); ctx.scale(f.facing, -1); ctx.translate(-(f.x + (f.animDX || 0)), -GROUND); ctx.globalAlpha *= al; ctx.drawImage(EC, h.x - W / 2, GROUND - h.y - (H - 40)); ctx.restore(); };
const echoes = (e, al = 1) => { const f = e.f, T = f.mlkH || []; if (T.length < 3) return; const now = T[T.length - 1]; let last = now, n = 0;
  for (let i = T.length - 3, most = game.lite || game.liteM ? 1 : 2; i >= 0 && n < most; i -= 2) { const h = T[i]; if (e.fr - h.fr > 12) break; if (Math.abs(h.x - last.x) + Math.abs(h.y - last.y) < 46) continue; echo(f, h, n ? P.halo : P.mid, al * (n ? .26 : .45)); last = h; n++; } };
const off = e => LOOK.miles.back ? LOOK.miles.back(e.f) : 0; /* how far back he is drawn (js/looks/show/miles.js) */
const lx = (f, wx) => (wx - f.x - (f.animDX || 0)) * f.facing;
const SUP = /^mlLv[23]/;

/* ================= bodies ================= */
const SKATE = Q(56, -46, -12, 86, 128, 88, 78, -46, -64, { hd: -30 }), SKATE2 = Q(50, 80, 118, -40, -8, 70, -20, -66, -80, { hd: -26 });
const SPRINT = Q(58, 104, 160, -56, 6, 84, -6, -34, -46, { hd: -34 }), COILST = Q(62, 20, 60, 20, 60, 92, -24, -10, -92, { hd: -38 });
const BLOCKS = Q(74, 14, 22, 2, 14, 86, -34, -22, -96, { hd: -48 }), PROUD = Q(-6, -12, 38, -30, 16, 22, 6, -18, -30, { hd: -4 });
const SKID = Q(-18, 66, 108, -58, -26, 56, 44, -10, -74, { hd: 8 }), GOGG = Q(4, 108, 196, -20, 40, 14, 0, -16, -24, { hd: -6 }), TOE = Q(2, 40, 130, -34, 20, 36, -34, -12, -20, { hd: 4 }), HERO = Q(-9, 140, 176, -26, 54, 24, 12, -24, -30, { hd: -8 });
function pose(e, p) { const f = e.f, m = e.mv; let q = p;
  if (e.id === 'specPower') { const t = f.mf; q = LK.keys([[0, p], [8, COILST], [16, BLOCKS], [28, { ...BLOCKS, t: 79, l1l: -44 }], [33, SPRINT], [37, { ...PROUD, t: -12 }], [44, PROUD], [60, PROUD], [72, p]], t); }
  else if (e.state === 'win') { const t = e.st, b = t > 100 ? Math.sin((t - 100) * .12) * 1.4 : 0; q = LK.keys([[0, p], [8, SKID], [26, SKID], [38, GOGG], [52, GOGG], [60, TOE], [66, { ...TOE, l1l: -4 }], [72, TOE], [78, { ...HERO, a1u: 160, t: -14 }], [88, HERO]], t); if (t > 100) q = { ...q, l2l: q.l2l + b * 3, t: q.t + b }; }
  else if (m && e.sup && SUP.test(m.id || '')) q = superPose(e, p);
  else if (m && !e.sup && !m.mlPlan && !m.grab && e.ac && m.id !== 'mlTackle' && !e.air) { // coil before, carry through after (the blow itself is the game's)
    if (e.t < e.S - 3) { const k = ss(e.t / Math.max(3, e.S - 4)) * (1 - clamp((e.t - e.S + 6) / 3, 0, 1)); q = { ...p, t: p.t - 13 * k, a2u: p.a2u + 14 * k }; }
    else if (e.t > e.end && e.t < e.end + 9) { const k = Math.sin((e.t - e.end) / 9 * 3.14); q = { ...p, t: p.t + 7 * k, a2u: p.a2u - 18 * k }; } }
  if (m && /Knee/.test(e.label) && !e.air && !e.sup) { const k = ss((e.t - e.S + 5) / 4) * (1 - clamp((e.t - e.end) / 6, 0, 1)); if (k > 0) q = LK.lerpP(q, { ...q, t: -10, l1u: 104, l1l: -16, l2u: -6, l2l: -14 }, k); }
  // the history the afterimages are made of
  const T = f.mlkH = f.mlkH || [], hu = q.hu != null ? q.hu : f.y > 0 ? f.hipUp : hipFor(q); if (!T.length || T[T.length - 1].fr !== game.frame) { const low = q.hu != null && f.y > 0; T.push({ fr: game.frame, x: f.x, y: low ? 0 : f.y, d: f.facing, p: { ...q }, hu: low ? hu + f.y : hu }); if (T.length > 16) T.shift(); }
  return q; }
/* where he is DRAWN in a super (air supers: on the floor, or on the face-high track) */
function superPose(e, p) { const f = e.f, m = e.mv, H = m.kHits || []; if (!H.length) return p; const mf = f.mf, C = i => H[i].su - 1, cL = C(H.length - 1), id = m.id;
  if (mf < C(0) - 12) { const k = ss((mf - 2) / 8); return id === 'mlLv2' || id === 'mlLv3' ? LK.lerpP(p, id === 'mlLv3' ? BLOCKS : COILST, k) : LK.lerpP(p, Q(36, -40, 0, -56, -20, 74, -10, 30, -70, { hd: -20 }), k); }
  if (mf > cL + 10) return missed(e) ? LK.lerpP(p, Q(34, 96, 120, -80, -50, 40, -10, -30, -40, { hd: 10 }), Math.sin(clamp((mf - cL - 10) / 26, 0, 1) * 3.14)) : p;
  const g = ss((mf - 2) / Math.max(1, C(0) - 6)) * (1 - ss((mf - cL - 2) / 8));
  if (id === 'mlLv3' && mf < C(1) + 4) return mf < C(0) - 3 ? SPRINT : SKATE;
  if (id === 'mlLv2Air') { const z = mf < C(0) - 3 ? SPRINT : (H.filter((h, i) => mf >= C(i) - 3).length % 2 ? SKATE : SKATE2); return { ...z, hu: hipFor(z) - f.y * g }; }
  if (id === 'mlLv3Air') { const z = H.filter((h, i) => mf >= C(i) - 3).length % 3 === 0 ? SKATE : p; return { ...z, hu: (z.hu != null ? z.hu : f.hipUp) - Math.max(0, f.y - 52) * g }; }
  return p; }

/* ================= the runs ================= */
const RUNH = { mlCutting: 108, mlLowPass: 11, mlStraight: 82, mlCharge: 80, mlAirSlash: 66, mlAirSide: 62, mlAirLineK: 50, mlAirRebSlash: 66, mlAirFlip: 70, mlAirBackK: 62 };
/* the line he leaves: from where the run began to where he is, thinning when it is over */
function runFx(e, bgLayer) { const f = e.f, m = e.mv, pl = m.mlPlan, mf = f.mf, c = pl.c, i = Math.min(mf, pl.n - 1);
  if (c.k === 'vert') { const x = lx(f, pl.X[i]), D0 = pl.D0, s2 = pl.s2; if (!bgLayer) return; if (mf >= 9 && mf < D0 + 6) ln(x - 6, 8, x - 6, Math.max(30, mf < D0 ? f.y + 70 : 290), 9 * clamp(1 - (mf - 20) / 14, .2, 1), clamp(1 - (mf - 22) / 12, 0, 1), P, .9);
    if (mf >= D0) { const X = x + 14, a = mf - s2; ln(X, 300, X, mf < s2 ? Math.max(4, f.y + 20) : 2, 13 * clamp(1 - a / 12, 0, 1), clamp(1 - (a - 2) / 10, 0, 1), O, .88); LT.floor(X, 70, O, a, 3); } return; }
  const out = mf - (c.nohit ? pl.re : m.startup + m.active), h = (c.air ? 0 : 0), H = c.nohit ? (c.k === 'sky' ? 80 : 66) : RUNH[pl.id] || 76;
  if (c.k === 'sky') { if (bgLayer && mf >= pl.rs) { const al = clamp(1 - (mf - pl.re - 2) / 10, 0, 1), x0 = lx(f, pl.x0), x1 = lx(f, pl.X[i]); ln(x0 + 8, pl.y0 + 8, x1, pl.Y[i] + 20, 8, al, P, .9); LT.floor(x0, 56, O, mf - pl.rs, 8); tear(x0 + 4, 40, e.fr, 4, al); } return; }
  const x0w = c.k === 'wall' ? pl.bx : pl.x0, x0 = lx(f, x0w), x1 = lx(f, pl.X[i]), y0 = c.air ? pl.Y[Math.min(pl.rs, pl.n - 1)] + H : H, y1 = c.air ? pl.Y[i] + H : H, al = clamp(1 - out / 12, 0, 1), d = Math.sign(x1 - x0) || 1;
  if (mf >= pl.rs && Math.abs(x1 - x0) > 12) { if (bgLayer) { const W = m.mlArmor ? 12 : c.nohit ? 5 : 9.5; ln(x0, y0, x1 + d * 8, y1, W * (.4 + .6 * al), al, P, .88); ln(mix(x0, x1, .15), y0 + 9, mix(x0, x1, .8), y1 + 9, 2.2, al * .8, P, .7); ln(mix(x0, x1, .35), y0 - 12, mix(x0, x1, .96), y1 - 12, 3.4 * al, al * .9, O, .8);
      if (!c.air && H < 20) for (let k = 0; k < 5; k++) { const x = mix(x0, x1, .15 + k * .19); ln(x, 3, x - d * 16, 3 + 12 * al + (k % 2) * 6, 2.8 * al, al, P, .2); } } }
  if (!bgLayer) return;
  if (mf >= pl.rs - 1 && mf < pl.rs + 7) { const a = mf - pl.rs + 1; LT.floor(x0, 44, O, a, 5); tear(x0 + 12, Math.max(20, y0), e.fr, 12, 1 - a / 8, d); }
  if (c.k === 'wall' && pl.kickF > 0) { const a = mf - pl.kickF; if (a >= 0 && a < 11) { const wx = lx(f, pl.touchW ? pl.wall : pl.bx - pl.dir * 26), yy = (c.air ? pl.Y[pl.kickF] : 0) + 66, s = Math.sign(x1 - wx) || d; cut(wx, yy, 30, 90, a, O); for (let k = -1; k <= 1; k++) sliver(wx, yy + k * 20, k * .35 + (s > 0 ? 0 : 3.14), 46 * (1 - a / 11), 3.2 * (1 - a / 11), k ? O.mid : O.core); } } }
/* normals: each its own small thing */
function normalFx(e) { const f = e.f, m = e.mv, l = e.label, J = e.J, a = e.t - e.S - 1;
  const fwd = (p, q) => J[p][0] >= J[q][0] ? J[p] : J[q], foot = fwd('f1', 'f2');
  if (l === 'Flash Jab' || l === 'Air Snap Kick' || l === 'Flash Cross' || l === 'Blink Jab') { const R = LT.strike(e, P, { s: 'lance', W: 17, len: 96, ext: 26, R: 25 }); if (R && R.B.a > 0 && R.B.a < 9) ln(R.p[0] - 60, R.p[1] + 10, R.p[0] + 4, R.p[1] + 8, 3, 1 - R.B.a / 9, P, .8); return; }
  if (l === 'Sprint Hook' || l === 'Back Hook') { LT.strike(e, P, { s: 'cres', W: 22, arc: [48, -34], ext: 22, R: 34 }); return; }
  if (/Knee/.test(l)) { const bx = m.hitbox || e.f.mlkB, x = bx ? bx[1] - 16 : 60, y = bx ? (bx[2] + bx[3]) / 2 : 56; if (m.hitbox) e.f.mlkB = m.hitbox; if (a < 0) { if (a > -7) LT.glint(x - 24, y - 14, 13, O, (a + 7) / 6); return; } const k = clamp((a + 1) / 3, 0, 1), q = clamp((a - 5) / 8, 0, 1);
    ln(x - 40 * k, y - 40, x - 40 + 54 * k, y - 40 + 62 * k, 17 * (1 - q), 1 - q, O, .84); ln(x - 52, y - 20, x - 10, y + 26 * k, 4.5 * (1 - q), 1 - q, P, .8); if (e.hit > 0) cut(Math.min(x + 8, e.dist - 8), y, 30, -35, e.hit - 1, O); return; }
  if (/Sweep|Ankle|Shin/.test(l)) { const R = LT.strike(e, P, { s: 'none', R: 28, at: foot, from: foot }); if (!R || R.B.a <= 0) return; const q = clamp((R.B.a - 5) / 9, 0, 1), k = clamp((R.B.a + 1) / 3, 0, 1), x = foot[0] + 14, y = Math.max(7, foot[1] - 3);
    if (l === 'Slide Sweep') { LT.cres(x - 58, y + 6, 66, 24, 165, -8, 27, P, k, q); ln(x - 140, 3, x - 8, 3, 6 * (1 - q), 1 - q, O, .9); }
    else if (l === 'Ankle Flick') LT.cres(x - 30, y + 14, 36, 24, 200, 345, 18, O, k, q);
    else ln(x - 92, y + 4, mix(x - 60, x + 8, k), y, 11 * (1 - q), 1 - q, P, .88);
    sole(foot, 1 - q, e.fr, 1 - q, 0); return; }
  if (l === 'Rising Heel') { const R = LT.strike(e, P, { s: 'cres', W: 28, arc: [-30, 80], ext: 18, R: 38 }); if (R && R.B.a > 0) { const q = clamp((R.B.a - 4) / 9, 0, 1); ln(R.p[0] - 12, R.p[1] - 74, R.p[0] + 4, R.p[1] + 24, 6 * (1 - q), 1 - q, O, .85); } return; }
  if (/Roundhouse/.test(l)) { const R = LT.strike(e, P, { s: 'cres', W: 38, arc: [-35, 30], ext: 18, fl: .8, R: 36 }); if (R && R.B.a > 0) { const q = clamp((R.B.a - 5) / 9, 0, 1), rx = 62; LT.cres(R.p[0] - rx - 12, R.p[1] - 10, rx, 34, -70, 18, 13, O, clamp(R.B.a / 3, 0, 1), q); sole(R.p, 1 - q, e.fr, 1 - q, 0); } return; }
  if (e.air) { const heel = /Heel|Dive|Meteor/.test(l), R = LT.strike(e, heel ? O : P, heel ? { s: 'cres', W: 30, ext: 16 } : { s: 'lance', W: 20, len: 92, ext: 24 }); if (R && R.B.a > 0 && R.B.a < 9) ln(R.p[0] - 56, R.p[1] + (heel ? 56 : 26), R.p[0] - 8, R.p[1] + 8, 3, 1 - R.B.a / 9, heel ? P : O, .8); return; }
  LT.strike(e, P, { W: 24, R: 32 }); }
function moveFx(e) { const f = e.f, m = e.mv, l = e.label, J = e.J;
  if (m.id === 'mlTackle') { const k = e.t < e.S ? ss(e.t / e.S) : clamp(1 - (e.t - e.end) / 10, 0, 1); if (k <= 0) return; const [x, y] = J.sh; if (e.t < e.S - 2) { LT.glint(x + 16, y, 12, P, k); } else { ln(x - 130, y + 6, x + 34, y - 12, 11 * k, k, P, .9); ln(x - 100, y - 54, x + 34, y - 18, 9 * k, k, P, .9); ln(x - 130, y - 30, x - 26, y - 30, 3, k, O, .8); tear(x - 20, y, e.fr, 30, k); }
    for (const p of feet(e)) if (p[1] < 20) sole(p, k, e.fr, k); if (e.hit > 0) cut(Math.min(x + 40, e.dist - 8), y, 44, 20, e.hit - 1, P); return; }
  if (m.grab || l === 'Grab' || String(m.id).startsWith('grab')) { const h = J.h1; if (e.t < e.S) LT.glint(h[0] + 8, h[1], 12, P, e.wind); else if (e.t < e.end + 34) { const a = e.t - e.S; ln(h[0] - 80, h[1] - 22, h[0] + 10, h[1] - 12, 6, clamp(1 - a / 12, 0, 1), P, .85); for (const p of feet(e)) if (p[1] < 22) sole(p, clamp(1 - a / 16, 0, 1), e.fr); } return; }
  const pl = m.mlPlan;
  if (pl) { const c = pl.c; if (e.t < pl.su && f.mf < 3) for (const p of feet(e)) sole(p, clamp(e.t / 5, 0, 1), e.fr);
    if (c.nohit) return;
    if (c.k !== 'vert') { const x = J.f1[0] > J.f2[0] ? J.f1 : J.f2; if (e.live && f.mf > m.startup) { const kick = !/Cut Kick|Rebound/.test(l); if (kick && l !== 'Low Pass') { const R = LT.strike(e, P, { s: 'lance', W: 20, len: 104, ang: l === 'Air Line Kick' ? -38 : 0, ext: 30, noBurst: true }); void R; sole(x, 1, e.fr); } else if (l === 'Low Pass') { ln(x[0] - 90, 9, x[0] + 34, 8, 12, 1, P, .85); sole(x, 1, e.fr); } else LT.strike(e, P, { s: 'cres', W: 32, arc: [-60, 66], ext: 18, noBurst: true }); }
        else if (f.mf <= m.startup && f.mf > m.startup - 7) LT.glint(x[0] + 6, x[1], 14, c.charge ? O : P, clamp((f.mf - m.startup + 7) / 6, 0, 1)); }
    else if (e.live) sole(J.f1, 1, e.fr, 1, 0);
    if (e.hit > 0) cut(Math.min(e.box ? e.box[1] - 10 : 60, Math.abs(e.dist)) * (e.dist < 0 ? -.6 : 1), l === 'Low Pass' ? 16 : clamp(J.sh[1] - 6, 40, 200), guarded(e) ? 30 : 48, l === 'Vertical Liner' ? 90 : l === 'Cutting Line' ? 34 : 6, e.hit - 1, c.charge ? O : P);
    return; }
  if (l === 'Top Pace (power-up)' || l === 'Pace Burst') return;
  normalFx(e); }

/* ================= supers ================= */
const FACE = 108;
const hitN = (H, mf) => { let j = -1; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 1) j = i; return j; };
const mark = e => { const f = e.f, m = e.mv; if (f.mlkM !== m) { f.mlkM = m; f.mlkX = []; f.mlkW = null; } return f.mlkX; };
/* the place a blow is aimed at, in the world (kept per blow, so the figure stands still) */
const aim = (e, i) => { const X = mark(e); if (X[i] == null) { const sr = e.sr, f = e.f, x = sr && sr.miss && sr.px != null ? f.x + sr.px * f.facing : e.o.x; X[i] = clamp(x, WALL_L + 40, WALL_R - 40); } return X[i]; };
/* one straight line of the figure, broken in three after the last blow */
const figLine = (cx, cy, ang, half, w, al, brk, i, col = P, grow = 1) => { if (al <= .02 || grow <= 0) return; const c = Math.cos(ang * RAD), s = Math.sin(ang * RAD), x0 = cx - c * half, y0 = cy - s * half, L = half * 2 * grow;
  if (brk <= 0) return ln(x0, y0, x0 + c * L, y0 + s * L, w, al, col, .5);
  for (let k = 0; k < 3; k++) { const u0 = k / 3 + brk * .1, u1 = (k + 1) / 3 - brk * .14, d = (k - 1) * brk * 22 + (i % 2 ? 1 : -1) * brk * 9 * (k === 1 ? 1.4 : -1); if (u1 > u0) ln(x0 + c * L * u0 - s * d, y0 + s * L * u0 + c * d, x0 + c * L * u1 - s * d, y0 + s * L * u1 + c * d, w * (1 - brk * .6), al * (1 - brk), col, .5); } };
const ANG2 = [0, 7, -7, 3.5, -10, 10, -3.5, 5.5, -5.5, 1.5, -8.5, 8.5];
function lv2Fx(e, H, mf, back) { const f = e.f, n = H.length, C = i => H[i].su - 1, cL = C(n - 1), al = missed(e) ? .6 : 1, brk = clamp((mf - cL - 7) / 14, 0, 1), j = hitN(H, mf);
  if (mf < C(0) - 2) return;
  for (let i = 0; i < n; i++) { if (mf < C(i) - 2) break; const X = lx(f, aim(e, i)), age = mf - C(i), now = i === j && age < 9, y = FACE + [0, 6, -5, 2, -2, 4, -4, 1][i % 8];
    if (back && !now) figLine(X, y, ANG2[i % 12], 215, 3, al * .75, brk, i); else if (!back && now) figLine(X, y, ANG2[i % 12], 260, mix(8, 3, clamp(age / 8, 0, 1)) * (guarded(e) ? .7 : missed(e) ? .6 : 1), al, brk, i, i === n - 1 ? { ...P, mid: '#fff', halo: P.halo } : P, clamp((age + 3) / 3, 0, 1)); }
  if (!back && j >= 0 && !missed(e) && e.hit > 0) cut(lx(f, aim(e, j)) - (guarded(e) ? 16 : 0), FACE, (j === n - 1 ? 60 : 36) * (guarded(e) ? .6 : 1), ANG2[j % 12] + (j % 2 ? 35 : -35), e.hit - 1, j === n - 1 ? O : P); }
/* Lv3: low lines on the floor, a star map behind */
const STARS = [[-250, 170], [-165, 262], [-70, 208], [12, 300], [105, 232], [196, 286], [262, 178], [160, 142], [48, 172], [-58, 138], [-150, 160], [-214, 250], [-40, 320], [120, 330], [235, 236]];
function starMap(e, H, mf) { const n = H.length, C = i => H[i].su - 1, cL = C(n - 1), j = hitN(H, mf); if (j < 2) return; const f = e.f; if (f.mlkW == null) f.mlkW = aim(e, 2); const X = lx(f, f.mlkW), al = (missed(e) ? .25 : .42) * (mf >= cL - 1 ? 0 : 1 - .7 * ss((mf - cL + 22) / 12)), fl = 0; /* (thin, and gone for the last blow: the floodlights have it) */ if (al <= .02) return;
  const N = Math.min(STARS.length, j - 1 + Math.round((STARS.length - n + 2) * clamp((mf - C(2)) / Math.max(1, cL - C(2)), 0, 1))), pt = i => [X + STARS[i][0], STARS[i][1] * .8];
  for (let i = 0; i < N; i++) { const q = pt(i); if (i) { const p = pt(i - 1); ln(p[0], p[1], q[0], q[1], 1.3, al * .7, P, .5); } const r = (i % 3 ? 4 : 6) * (1 + fl); if (!(mf >= cL && mf < cL + 5)) LT.orbL(q[0], q[1], r * 1.7, P.halo, al * .8); else continue; ctx.save(); ctx.globalAlpha *= al; LT.star4(q[0], q[1], r, 0, i % 4 === 3 ? HOT : P.core, .13); ctx.restore(); }
  if (N === STARS.length) { const a = pt(N - 1), b = pt(3); ln(a[0], a[1], b[0], b[1], 2, al * .5); } }
/* the tape: one thin white ribbon over his chest, both ends streaming back; low lines on the floor under it */
function tape(e, a, al) { const s = e.J.sh, x = s[0] + 9 + off(e), y = s[1] - 20, q = 1 - ss((a - 5) / 7), t = e.fr * .22; if (q <= .02) return; ctx.save(); ctx.globalAlpha *= al * q; for (const [d, L] of [[1, 150], [-1, 118]]) { const P0 = []; for (let i = 0; i <= 12; i++) { const u = i / 12; P0.push([x - L * u, y + d * (4 + 30 * u * u) + Math.sin(u * 6 - t + d) * 6 * u]); } LK.stroke(P0, u => 2.6 * (1 - u * .5), [[1, '#ffffff']]); } LK.stroke([[x, y + 6], [x + 2, y], [x, y - 6]], u => 3.4, [[1, '#ffffff']]); ctx.restore(); }
function lv3Fx(e, H, mf, back) { const f = e.f, n = H.length, C = i => H[i].su - 1, cL = C(n - 1), al = missed(e) ? .6 : 1, j = hitN(H, mf); if (mf < C(0) - 2) return; /* the last blow: the tape and nothing on the bodies */
  if (back) { starMap(e, H, mf); if (j === n - 1 && mf < cL + 12) { const w = 1 - (mf - cL) / 12, X = lx(f, aim(e, j)); for (const [y, l, c] of [[5, 330, P], [13, 250, O], [58, 300, P], [112, 220, P]]) ln(off(e) - l, y, y < 20 ? X + 60 : off(e) - 26, y, 3 * w, al * w, c, .85); } for (let i = 0; i <= j; i++) { const age = mf - C(i); if (age < 8 || age > 34) continue; const X = lx(f, aim(e, i)); ln(X - 190, 5 + (i % 3) * 8, X + 190, 5 + ((i + 1) % 3) * 8, 2.4, al * (1 - (age - 8) / 26) * .7, P, .5); } return; }
  if (j < 0) return; if (j === n - 1) { tape(e, mf - cL, al); return; } const age = mf - C(j), X = lx(f, aim(e, j)), vert = j >= n - 3, d = j % 2 ? -1 : 1;
  if (j === 0 && age < 16) { const k = clamp((age + 3) / 3, 0, 1), q = clamp((age - 4) / 12, 0, 1); ln(X - 200, 12, mix(X - 120, X + 80, k), 10, 19 * (1 - q), al * (1 - q), P, .88); ln(X - 170, 3, X + 30, 3, 8 * (1 - q), al * (1 - q), O, .8); }
  if (!vert) { if (age < 9) { const y0 = [10, 34, 6, 26][j % 4], y1 = [30, 8, 24, 6][j % 4]; ln(X - d * 205, y0, X + d * 205, y1, mix(14, 3, age / 8), al * (1 - age / 11), P, .7); ln(X - d * 120, 3, X + d * 40, 3, 5, al * (1 - age / 9), O, .75); } }
  else if (age < 12) { ln(X - 14, 4, X + 12, 230, mix(9, 2, clamp(age / 10, 0, 1)), al * (1 - age / 12), P, .85); }
  if (!missed(e) && e.hit > 0) cut(X - (guarded(e) ? 16 : 0), vert ? 80 : 30, (j === n - 1 ? 66 : 34) * (guarded(e) ? .6 : 1), [18, -32, 52, -8][j % 4], e.hit - 1, j === n - 1 ? O : P); }
/* air Lv2: down on the floor, skimming: every pass a skid mark of heat and a low line */
function lv2AirFx(e, H, mf, back) { const f = e.f, n = H.length, C = i => H[i].su - 1, al = missed(e) ? .6 : 1, j = hitN(H, mf); if (mf < C(0) - 2) return;
  for (let i = 0; i <= j; i++) { const age = mf - C(i), X = lx(f, aim(e, i)), d = i % 2 ? -1 : 1, end = i === n - 1;
    if (back) { if (age >= 7 && age < 40) ln(X - d * 200, 3 + (i % 3) * 3, X + d * 110, 3 + (i % 3) * 3, 3, al * .7 * (1 - (age - 7) / 33), O, .8); continue; }
    if (age >= 11) continue; const k = clamp((age + 3) / 3, 0, 1), q = clamp((age - 2) / 9, 0, 1), W = (end ? 26 : 16) * (guarded(e) ? .7 : 1);
    ln(X - d * 215, 26 + (i % 2) * 8, X + d * mix(-20, 110, k), 20 - (i % 2) * 6, W * (1 - q), al * (1 - q), P, .88); ln(X - d * 190, 5, X + d * mix(-40, 80, k), 4, W * .5 * (1 - q), al * (1 - q), O, .85);
    for (let s = 0; s < 4; s++) { const x = X - d * (20 + s * 38); ln(x, 4, x - d * 16, 22 + (s % 2) * 16 + age * 1.5, 3.4 * (1 - q), al * (1 - q), s % 2 ? O : P, .2); }
    if (end) LT.floor(X, 130, O, age, 13); }
  if (!back) { for (const p of feet(e)) if (p[1] < 30 && mf < C(n - 1) + 10) sole(p, 1.3, e.fr, al); if (j >= 0 && !missed(e) && e.hit > 0) cut(lx(f, aim(e, j)) - (guarded(e) ? 16 : 0), 26, (j === n - 1 ? 62 : 32) * (guarded(e) ? .6 : 1), j % 2 ? 24 : -18, e.hit - 1, j % 2 ? O : P); } }
/* air Lv3: a running track of light at face height round the whole stage; he laps it */
function track(e, H, mf, back) { const f = e.f, n = H.length, C = i => H[i].su - 1, cL = C(n - 1), al = missed(e) ? .6 : 1, j = hitN(H, mf); if (mf < C(0) - 2) return;
  const x0 = lx(f, WALL_L + 24), x1 = lx(f, WALL_R - 24), L = Math.min(x0, x1), R = e.sr && e.sr.far ? Math.max(Math.min(x0, x1) + 60, e.sr.px + 60) : Math.max(x0, x1), g = eo((mf - C(0) + 3) / 6), brk = clamp((mf - cL - 6) / 14, 0, 1), here = lx(f, f.x), mid = clamp(here, L, R), a = mix(mid, L, g), b = mix(mid, R, g), yN = 112, yF = 146, fade = 1 - brk;
  const rail = (y, w, o) => { if (brk <= 0) return ln(a, y, b, y, w, o, P, .5); for (let k = 0; k < 7; k++) { const u = mix(a, b, (k + brk * .3) / 7), v = mix(a, b, (k + 1 - brk * .5) / 7), dy = (k % 2 ? 1 : -1) * brk * 16; ln(u, y + dy, v, y + dy * .4, w * fade, o * fade, P, .5); } };
  const end = j === n - 1, low = end ? .3 : 1 - .5 * ss((mf - cL + 20) / 12);
  if (back) { if (end && mf < cL + 9) { const w = 1 - (mf - cL) / 9, q = e.J.head, s = Math.sin(.5), c = Math.cos(.5); for (const [o, l] of [[0, 300], [14, 200], [-14, 230]]) ln(q[0] + off(e) - c * l - 40, q[1] + s * (l + 34) + o, q[0] + off(e) - 34, q[1] + s * 34 + o * .5, o ? 2.4 : 5, al * w, o ? O : P, .95); } /* (the line of his body, drawn on behind him) */
    ctx.globalAlpha *= low; rail(yF, 2.6, al * .55); ctx.save(); ctx.globalAlpha *= al * .6 * fade; for (const [X, s] of [[a, -1], [b, 1]]) { if (g < 1) continue; const q = []; for (let i = 0; i <= 14; i++) { const t = -90 + i / 14 * 180; q.push([X + s * Math.cos(t * RAD) * 34, (yN + yF) / 2 + Math.sin(t * RAD) * (yF - yN) / 2]); } LK.stroke(q, u => 1.6, [[1, P.mid]]); }
      for (let k = 0; k < 9; k++) { const x = mix(a, b, (k + .5) / 9); ln(x, yN, x + 12, yF, 1.8, .7, P, .5); } ctx.restore(); rail(yN, 3.4, al * .85); return; }
  // the lap: a long bright run of line behind him on the near rail
  const d = (f.kDir || f.facing) * f.facing || 1, age = j >= 0 ? mf - C(j) : 99;
  if (mf < cL) { ctx.globalAlpha *= .6 + .4 * low; ln(here - d * 210, yN, here + d * 26, yN, 11 * fade, al, P, .9); ln(here - d * 130, yN - 9, here - d * 6, yN - 9, 3.6, al, O, .85); }
  if (end) { if (!missed(e) && e.hit > 0 && age < 9) { const p = e.J.f1; for (let i = -1; i <= 1; i++) sliver(p[0] + off(e) + 6, p[1], -.5 + i * .95, 40 * (1 - age / 9), 5 * (1 - age / 9), i ? P.mid : P.core); } return; }
  if (age < 8 && j >= 0) { const X = lx(f, aim(e, j)), W = (j === n - 1 ? 24 : 12) * (guarded(e) ? .7 : 1); ln(X - 175, yN + 4, X + 175, yN + 4, mix(W, 2, age / 8), al * (1 - age / 10), P, .5); }
  if (j >= 0 && !missed(e) && e.hit > 0) cut(lx(f, aim(e, j)) - (guarded(e) ? 16 : 0), FACE, (j === n - 1 ? 62 : 32) * (guarded(e) ? .6 : 1), [72, -64, 30][j % 3], e.hit - 1, j === n - 1 ? O : P); }
const SFX = { mlLv2: lv2Fx, mlLv3: lv3Fx, mlLv2Air: lv2AirFx, mlLv3Air: track };
/* before the first blow: light in the soles, and the one thin cue that says how to get out of it */
function cue(e, H, mf) { const f = e.f, C0 = H[0].su - 1; if (mf >= C0 + 6 || game.superFlash) return; if (f.mlkC !== e.mv) { f.mlkC = e.mv; f.mlkT0 = game.frame; } const ct = game.frame - f.mlkT0, k = clamp(ct / 14, 0, 1), al = 1 - clamp((mf - C0) / 6, 0, 1);
  for (const p of feet(e)) sole(p, k * 1.25, e.fr, al); if (mf < C0 - 8) LT.glint(e.J.f1[0], e.J.f1[1], 13, O, k);
  const duck = e.id === 'mlLv2' || e.id === 'mlLv3Air', t = e.sr && e.sr.px != null ? e.sr.px : e.dist, x0 = 26, x1 = mix(x0 + 40, Math.max(170, Math.abs(t) + 120), eo(clamp(ct / 16, 0, 1)));
  const n = 16, q = y => Array.from({ length: n + 1 }, (_, i) => [mix(x0, x1, i / n), y]), tip = u => Math.min(1, u * 5) * Math.min(1, (1 - u) * 6);
  ctx.save(); ctx.globalAlpha *= al;
  if (duck) { ctx.globalAlpha *= .6; LK.stroke(q(FACE), u => .8 * tip(u), [[1, P.core]]); }
  else { ctx.globalAlpha *= .55; LK.stroke(q(4), u => 3.4 * Math.pow(u, .8) * tip(u), [[1, P.mid], [.35, P.core]]); }
  ctx.restore(); }

/* ================= layers ================= */
function bg(e) { const f = e.f, m = e.mv;
  if (e.sup && m && SFX[m.id]) { const H = m.kHits || []; if (!H.length) return; const mf = f.mf, cL = H[H.length - 1].su - 1;
    LT.dim(.34 * clamp(e.t / 8, 0, 1) * clamp(1 - (mf - cL - 14) / 14, 0, 1));
    if (m.id === 'mlLv3' && mf >= cL && mf < cL + 3 && !missed(e) && !guarded(e)) LT.card(e, lx(f, aim(e, H.length - 1)), 90);
    SFX[m.id](e, H, mf, true); if (mf > 2 && mf < cL + (/Lv3/.test(m.id) ? 0 : 8)) echoes(e, missed(e) ? .7 : 1); return; }
  if (m && m.mlPlan) { runFx(e, true); echoes(e); return; }
  if (m && m.id === 'mlTackle') echoes(e);
  else if (e.state === 'dash' || e.state === 'bdash') echoes(e, .8); }
function fx(e) { const f = e.f, m = e.mv, st = e.state, fr = e.fr, J = e.J;
  if (f.y > 0) f.mlkAir = fr; else if (f.mlkAir === fr - 1 && ['stand', 'jump', 'attack', 'walk', 'land'].includes(st)) f.mlkLand = fr;
  if (!off(e)) LT.floor(0, 34, P, fr - (f.mlkLand || -99), 5);
  if (st === 'dash' || st === 'bdash') { const d = st === 'dash' ? 1 : -1, k = clamp((e.st + 2) / 4, 0, 1); ln(-d * 120, 34, -d * 16, 40, 3.4 * k, .9, P, .85); ln(-d * 96, 82, -d * 24, 80, 2.4 * k, .8, P, .85); ln(-d * 80, 4, 0, 4, 4.5 * k, 1, O, .9); }
  if (st === 'jump' && e.st < 9 && f.vy > 0) { ln(-4, 0, J.hip[0] - 6, Math.max(8, J.hip[1] - 20), 5 * (1 - e.st / 9), 1 - e.st / 9, P, .85); }
  if (st === 'blockstun' && e.st < 7) { const k = 1 - e.st / 7, x = Math.max(J.h1[0], J.head[0] + 14) + 12, y = J.h1[1] - 8; ln(x + 8, y - 36, x - 4, y + 34, 7 * k, k, P, .5); ln(x + 1, y - 22, x - 6, y + 22, 3 * k, k, O, .5); }
  if (m) { if (e.sup && SFX[m.id]) { const H = m.kHits || []; if (H.length) { cue(e, H, f.mf); SFX[m.id](e, H, f.mf, false); } }
    else if (e.sup) { if (e.live) LT.strike(e, P, { W: 30 }); }
    else if (e.id !== 'specPower') moveFx(e); }
  /* power-up: heat drawn in along the floor to the soles, then it lets go both ways */
  if (e.id === 'specPower') { const t = f.mf;
    if (t < 30) { const k = clamp(t / 26, 0, 1); for (let i = 0; i < 6; i++) { const q = (t * .075 + rnd(i)) % 1, s = i % 2 ? 1 : -1, x = s * mix(120, 16, q); ln(x + s * 46 * (1 - q), 3 + (i % 3) * 5, x, 3 + (i % 3) * 4, 4 * q * k, q * k, i % 3 ? O : P, .15); } for (const p of feet(e)) sole(p, .4 + k, fr); if (t > 20) LT.glint((J.f1[0] + J.f2[0]) / 2, 6, 16, O, (t - 20) / 9); }
    else if (t < 46) { const a = t - 30, q = clamp((a - 3) / 12, 0, 1), k = clamp((a + 1) / 3, 0, 1); ln(-10, 8, -10 - 190 * k, 6, 16 * (1 - q), 1 - q, O, .12); ln(14, 8, 14 + 190 * k, 6, 16 * (1 - q), 1 - q, O, .12); ln(-4, 20, -8, 20 + 190 * k, 10 * (1 - q), 1 - q, P, .2); LT.floor(0, 90, P, a, 6); } }
  /* Top Pace: hot soles, and heat that stays behind when he moves */
  if (e.awake && !['down', 'getup', 'ko'].includes(st) && !(e.sup && f.mf < 2)) { const al = clamp(f.kAwake / 40, 0, 1); for (const p of feet(e)) sole(p, 1.25, fr + (p === J.f2 ? 7 : 0), al); for (const [i, p] of feet(e).entries()) { const T = LK.trail(e, i ? 'f2' : 'f1', 7); if (T.length > 2) { const a = T[0]; if (Math.hypot(a[0] - p[0], a[1] - p[1]) > 26) ln(a[0], a[1] - 4, p[0], p[1] - 4, 4, al * .85, O, .9); } } }
  /* win: he stops, sets his goggles, taps his toe; then his own wind catches up with him */
  if (st === 'win') { const t = e.st;
    if (t >= 6 && t < 30) { const a = t - 6; for (let i = 0; i < 3; i++) ln(-10 - i * 20, 4 + i * 2, -80 - i * 34, 4 + i * 2, 5 * (1 - a / 24), 1 - a / 24, i ? P : O, .1); }
    if (t >= 40 && t < 52) LT.glint(J.head[0] + 16, J.head[1] + 8, 9, P, Math.sin((t - 40) / 12 * 3.14));
    if (t >= 66 && t < 80) { const a = t - 66; LT.floor(J.f1[0] + 6, 30, O, a, 2); }
    if (t >= 84 && t < 104) { const a = t - 84, x = mix(-330, 260, eo(a / 14)), q = clamp((a - 9) / 10, 0, 1); ln(x - 260, 74, x, 76, 9 * (1 - q), 1 - q, P, .88); ln(x - 200, 112, x - 40, 114, 3.6 * (1 - q), 1 - q, P, .88); ln(x - 170, 36, x - 60, 36, 3 * (1 - q), 1 - q, O, .85); tear(x - 40, 66, fr, 40, 1 - q); }
    if (t >= 90) { const al = clamp((t - 90) / 14, 0, 1); for (const p of feet(e)) sole(p, .85 + .2 * Math.sin(t * .2 + p[0]), fr, al); } } }
LOOK.miles = { mute: true, pose, bg, fx };
/* ---- the game's own glows, rings, rays and ghosts for him are not drawn (drawing only; every flag is put back at once) ---- */
mlSuperFX = function () {};
{ const base = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'miles') return base.apply(this, arguments);
  const sup = f.kSupT; f.kSupT = 0; const tr = f.mlTrail, g = f.mlGhost, on = g && g.on, m = f.state === 'attack' && f.move, arm = m && m.mlArmor, al = f.mlAlpha; const armed = arm && mlArmored(f);
  f.mlTrail = []; if (g) g.on = false; if (arm) m.mlArmor = false; if (al != null) f.mlAlpha = Math.max(al, m && m.super ? .92 : .45); LOOK.miles.rimT = armed ? flatT(ORG) : null; LOOK.miles.rimW = armed ? 3 : 1.8;
  try { return base.apply(this, arguments); } finally { f.kSupT = sup; f.mlTrail = tr; if (g) g.on = on; if (arm) m.mlArmor = arm; f.mlAlpha = al; } }; }
{ const base = DRAWERS.miles; DRAWERS.miles = function (J, C, o) { const f = NF.cur; if (!f || f.key !== 'miles' || !(f.kAwake > 0)) return base.apply(this, arguments); const k = f.kAwake; f.kAwake = 0; try { return base.apply(this, arguments); } finally { f.kAwake = k; } }; }
{ const base = drawAura; drawAura = function (J, key) { if (key === 'miles') return; return base.apply(this, arguments); }; }
{ const base = kuroSeqFrame; kuroSeqFrame = function (f) { const n = parts.length, r = base.apply(this, arguments); if (f && f.key === 'miles' && parts.length > n) parts.length = n; return r; }; }
{ const base = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'miles' || f.state !== 'attack' || !f.move || !f.move.kPower || typeof TELL_ON === 'undefined') return base.apply(this, arguments); const k = TELL_ON; TELL_ON = false; try { return base.apply(this, arguments); } finally { TELL_ON = k; } }; }
{ const base = update; update = function (f) { const n = parts.length, r = base.apply(this, arguments); if (f && f.key === 'miles' && f.state === 'attack') for (let i = parts.length - 1; i >= n; i--) if (parts[i] && parts[i].type === 'aura') parts.splice(i, 1); return r; }; }
/* the flash of his super: a quiet darkening instead of the ball of light and stage-wide lines (the name band stays) */
{ const base = drawSuperFX; drawSuperFX = function (front) { const f = game.superFlash && game.superFlash.f; if (!front && f && f.key === 'miles') { ctx.fillStyle = 'rgba(4,10,28,.55)'; ctx.fillRect(-20, -20, W + 40, H + 40); return; } return base.apply(this, arguments); }; }
{ const base = drawSpecSuperBG; drawSpecSuperBG = function () { const held = fighters.filter(f => f.key === 'miles' && f.kSupT > 0).map(f => [f, f.kSupT]); for (const [f] of held) f.kSupT = 0; base.apply(this, arguments);
  for (const [f, v] of held) { f.kSupT = v; ctx.save(); ctx.fillStyle = `rgba(4,8,22,${.3 * Math.min(1, v / 10)})`; ctx.fillRect(-30, -30, W + 60, H + 60); ctx.restore(); } }; }
})();
LOOK.miles.upright = 48; // (no crawling)
