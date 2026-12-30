'use strict';
/* Uru's Lv1 attack: b Bent Spear Vault. Drawing only; Don, Garu and Sora are the game's own drawings (js/tamer-draw.js). */
(() => {
const { mix, clamp, eo, ei, ss, rnd, RAD, P } = LK, SC = .84, TAU = Math.PI * 2;
const seg01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const inOut = (t, a, b, i = 6, o = 7) => Math.min(seg01(t, a, a + i), 1 - seg01(t, b - o, b));
const EASE = { s: ss, o: eo, i: k => k * k, l: k => k, b: k => LK.back(k) };
/* a path in keys: [[t, x, y, ..., ease?], ...] */
const along = (K, t) => { if (t <= K[0][0]) return K[0].slice(1); for (let i = 1; i < K.length; i++) if (t <= K[i][0]) { const a = K[i - 1], b = K[i], e = typeof b[b.length - 1] === 'string' ? b[b.length - 1] : 's', k = EASE[e]((t - a[0]) / (b[0] - a[0])); return b.slice(1).filter(v => typeof v === 'number').map((v, j) => mix(a[j + 1], v, k)); } return K[K.length - 1].slice(1).filter(v => typeof v === 'number'); };

/* ---------- poses: keys with their own easing, his way over the floor (gx, px), hip height (hu), spear angle (sp) ---------- */
const near = (a, ref) => { while (a - ref > 180) a -= 360; while (a - ref < -180) a += 360; return a; };
/* two bones from (0,0) to (x, y); bend +1 = the lower bone turns forward (elbow), -1 = back (knee) */
const ik = (x, y, A, B, bend, ru, rl) => { const D = clamp(Math.hypot(x, y), Math.abs(A - B) + 1, A + B - .3), dir = Math.atan2(x, -y) / RAD, u = Math.acos(clamp((A * A + D * D - B * B) / (2 * A * D), -1, 1)) / RAD, l = Math.acos(clamp((B * B + D * D - A * A) / (2 * B * D), -1, 1)) / RAD; return [near(dir - bend * u, ru), near(dir + bend * l, rl)]; };
const shoulder = p => solve(p).sh;
/* the second hand holds the shaft too */
const grip = (p, g) => { const J = solve(p), a = p.sp * RAD, x = J.h1[0] - Math.cos(a) * g - J.sh[0], y = J.h1[1] - Math.sin(a) * g - J.sh[1]; const [u, l] = ik(x, y, SEG.UA, SEG.LA, 1, p.a2u, p.a2l); p.a2u = u; p.a2l = l; if (p.hu == null) p.hu = hipFor(p); const Q = solve(p), sn = Math.sin(a), hy = Q.h1[1] + p.hu, by = Q.h2[1] + p.hu; if (sn < -.05) p.sl = Math.max(-62, Math.min(p.sl || 0, (hy - 3) / -sn - 100)); else if (sn > .05) p.sl = Math.max(p.sl || 0, 52 - (by - 3) / sn); return p; };
const IDLE = () => ({ ...POSES.urIdle });
function sample(K, t) { let i = 1; while (i < K.length - 1 && t > K[i][0]) i++; const [ta, a] = K[i - 1], [tb, b, e] = K[i], k = EASE[e || 's'](clamp((t - ta) / (tb - ta), 0, 1)), p = LK.lerpP(a, b, k); delete p.hu; if (a.hu != null || b.hu != null) p.hu = mix(a.hu ?? hipFor(a), b.hu ?? hipFor(b), k); return p; }
const lowest = p => hipFor(p);
/* bake: one pose for every frame */
const bake = (K, end, post) => { for (const q of K) if (q[1].t == null) q[1] = { ...IDLE(), ...q[1] }; K[0][1] = { ...IDLE(), gx: 0, ...K[0][1] }; K[K.length - 1][1] = { ...IDLE(), gx: K[K.length - 1][1].gx || 0 }; const R = []; for (let t = 0; t <= end; t++) { let p = sample(K, t); p = post ? post(p, t) || p : p; if (p.hu == null) p.hu = hipFor(p); R.push(p); } return R; };
const table = R => R.map((p, t) => [t, p]).slice(3);
const goOf = R => t => R[clamp(Math.round(t), 0, R.length - 1)].gx || 0;
/* joints in px from the press point */
const joints = (R, t) => { const p = R[clamp(Math.round(t), 0, R.length - 1)], J = solve(p), o = {}; for (const k in J) if (Array.isArray(J[k]) && k !== 'td') o[k] = [J[k][0] * SC + (p.gx || 0), (J[k][1] + p.hu) * SC]; o.p = p; return o; };
const spearAt = (R, t) => { const J = joints(R, t), a = (J.p.sp || 0) * RAD, d = [Math.cos(a), Math.sin(a)], L = (100 + (J.p.sl || 0)) * SC, B = (52 - (J.p.sl || 0)) * SC; return { tip: [J.h1[0] + d[0] * L, J.h1[1] + d[1] * L], butt: [J.h2[0] - d[0] * B, J.h2[1] - d[1] * B], d, J }; };
/* the sweep of the spear's point (or butt) between two frames as a tapering blade of air */
const smear = (R, t0, t1, t, end = 'tip', W = 15, cols = ['#2f5578', '#bfe6ff', '#fbfeff']) => { if (t < t0 || t > t1 + 8) return; const f = seg01(t, t1 + 1, t1 + 8), hd = Math.min(t, t1), pts = []; const a = mix(t0, t1, f * .8); const S = q => { const i = Math.floor(q), A = spearAt(R, i)[end], B = spearAt(R, i + 1)[end], k = q - i; return [mix(A[0], B[0], k), mix(A[1], B[1], k)]; };
  if (hd - a < .4) return; const raw = []; for (let i = Math.floor(a); i <= Math.ceil(hd); i++) raw.push(spearAt(R, i)); const piv = q => { const i = Math.floor(q), A = spearAt(R, i).J.sh, B = spearAt(R, i + 1).J.sh; return [mix(A[0], B[0], q - i), mix(A[1], B[1], q - i)]; };
  const N = 18; for (let i = 0; i <= N; i++) { const q = mix(a, hd, i / N), i0 = Math.floor(q), A = spearAt(R, i0), B = spearAt(R, i0 + 1), k = q - i0, c = piv(q), pa = A[end], pb = B[end], ca = A.J.sh, cb = B.J.sh, ra = Math.hypot(pa[0] - ca[0], pa[1] - ca[1]), rb = Math.hypot(pb[0] - cb[0], pb[1] - cb[1]), aa = Math.atan2(pa[1] - ca[1], pa[0] - ca[0]); let ab = Math.atan2(pb[1] - cb[1], pb[0] - cb[0]); const ds = Math.sign((B.J.p.sp || 0) - (A.J.p.sp || 0)) || 1; while ((ab - aa) * ds < -.2) ab += TAU * ds; while (Math.abs(ab - aa) > TAU) ab -= TAU * ds; const an = mix(aa, ab, k), r = mix(ra, rb, k); pts.push([c[0] + Math.cos(an) * r, Math.max(3, c[1] + Math.sin(an) * r)]); }
  const th = Math.pow(1 - f, .8); LK.stroke(pts, u => W * th * Math.pow(u, 1.2) * Math.pow(1 - Math.pow(u, 8), .7), [[1, cols[0]], [.72, cols[1]], [.34, cols[2]]]); };

/* ---------- matter ---------- */
const smooth = pts => { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pts[n - 1], pts[0]); ctx.beginPath(); ctx.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } ctx.closePath(); };
const DIRT = ['#5d4330', '#7b5a3e', '#3b2a1e', '#9a7a58'], WOOD = ['#d9b27a', '#a8763f', '#6a4526', '#efd6a4'], FUR = ['#d99a45', '#f0d6a0', '#7b4a1c', '#f0d6a0'], FEA = ['#7d5b3a', '#f6f1e6', '#5e4129', '#f6f1e6'], ICE = ['#bfe6ff', '#fbfeff', '#7fb4d8', '#fbfeff'];
/* solid pieces flying off: a = frames since, dir (deg), spread */
const chips = (x, y, a, o = {}) => { const n = o.n || 8, L = o.life || 22, S = o.S || 5, col = o.col || DIRT; if (a < 0 || a > L + 6) return; for (let i = 0; i < n; i++) { const r1 = rnd(i * 3.1 + (o.seed || 0)), r2 = rnd(i * 5.7 + 9 + (o.seed || 0)), r3 = rnd(i * 2.3 + 40 + (o.seed || 0)), an = ((o.dir ?? 90) + (r1 - .5) * (o.spread ?? 110)) * RAD, v = S * (.55 + r2 * .9), G = o.g ?? .38; let X = x + Math.cos(an) * v * a, Y = y + Math.sin(an) * v * a - G * a * a / 2; const z = (o.z || 5) * (.55 + r3 * .9); if (Y < z * .4) { const stop = z * .4; Y = stop; } const al = 1 - seg01(a, L * (.6 + r2 * .3), L + 5); if (al <= .02) continue; const rot = r1 * 6 + a * (r2 - .5) * .7 * (Y > z ? 1 : 0), c = Math.cos(rot), s = Math.sin(rot), W = z * (o.long || 1.15), H = z * (o.long ? .42 : .8), q = (u, w) => [X + u * W * c - w * H * s, Y + u * W * s + w * H * c]; ctx.save(); ctx.globalAlpha *= al;
    LK.path([q(-1, -.5), q(-.3, -1), q(.9, -.7), q(1, .4), q(.1, 1), q(-.8, .6)], true); ctx.fillStyle = col[i % 3]; ctx.fill(); if (z > 3.4) { LK.path([q(-.8, .6), q(.1, 1), q(1, .4), q(.1, .2)], true); ctx.fillStyle = col[3]; ctx.fill(); } ctx.restore(); } };
/* a rolling skirt of dust along the floor: lumpy solid puffs, darker below */
const dust = (x, a, S = 60, o = {}) => { const L = o.life || 22; if (a < 0 || a > L) return; const q = a / L, g = eo(q * 1.3), al = (1 - ss((q - .35) / .65)) * (o.al || .55); if (al <= .02) return; ctx.save(); ctx.globalAlpha *= al; const n = o.n || 6; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, sd = o.seed || 0, r = S * (.13 + .13 * rnd(i + sd)) * (.55 + g * .75) * (1 - Math.abs(u) * .3), X = x + (o.one ? (u * .5 + .5) * o.one : u) * S * g, Y = r * .45 + S * .16 * g * rnd(i + 7 + sd); const pts = []; for (let j = 0; j < 9; j++) { const an = j / 9 * TAU + i, k = r * (.86 + .26 * rnd(i * 9 + j + sd)); pts.push([X + Math.cos(an) * k * 1.25, Math.max(0, Y + Math.sin(an) * k * .85)]); } smooth(pts, true); ctx.fillStyle = o.dark || '#8d7867'; ctx.fill(); smooth(pts.map(p => [mix(p[0], X - r * .15, .24), mix(p[1], Y + r * .38, .3)]), true); ctx.fillStyle = o.lite || '#a89482'; ctx.fill(); } ctx.restore(); };
/* the contact itself: a hard four-pointed crack, slivers along the blow, then the stuff that flies */
const crack = (x, y, a, dir, R, col = ['#fffdf2', '#ffe2a6', '#e39a3f'], seed = 0) => { if (a < 0 || a > 9) return; const f = seg01(a, 2, 9), g = eo((a + 1.4) / 4), d = dir * RAD; for (let i = 0; i < 9; i++) { const an = d + (i / 9) * TAU + (rnd(seed + i) - .5) * .45, fw = .6 + .5 * Math.cos(an - d), L = R * (.6 + rnd(seed + i + 20) * .6) * (.6 + fw * .8); LT.spike(x, y, an, L * mix(.12, .9, f), L * mix(.5, 1.35, g), R * .1 * (1 - f) * (i % 3 ? .75 : 1.3), col[i % 3]); } if (a < 3) { LT.star4(x, y, R * (1.05 - a * .22), d + .3, col[1], .2); LT.star4(x, y, R * (.75 - a * .18), d + .3, col[0], .22); } };

/* ---------- the three friends (the game's own drawings) ---------- */
const palOf = f => (f.variant >= 2 && typeof huePal === 'function' && huePal(CHARS.tamer, f.variant)) || (f.alt && CHARS.tamer.altColors) || CHARS.tamer.colors;
const withPack = (f, fn) => { const k = [UR_ALT, UR_POW, UR_BACK, UR_SABM, UR_WALK, UR_TRUNK, UR_MOUNT_M, UR_TIGER_THUNK, urSabFX]; UR_ALT = palOf(f).animal === 'alt'; UR_POW = false; UR_BACK = null; UR_MOUNT_M = null; UR_TIGER_THUNK = null; UR_TRUNK = null; urSabFX = () => {}; try { ctx.save(); fn(); ctx.restore(); } finally { [UR_ALT, UR_POW, UR_BACK, UR_SABM, UR_WALK, UR_TRUNK, UR_MOUNT_M, UR_TIGER_THUNK, urSabFX] = k; } };
const furCols = f => palOf(f).animal === 'alt' ? ['#f08a1c', '#fff0d8', '#a85410', '#fff0d8'] : FUR, feaCols = f => palOf(f).animal === 'alt' ? ['#6b819a', '#dfe8f0', '#43566c', '#f3ead8'] : FEA;
/* Don: x = where his middle stands, s = size in px per unit, rot = rearing about his hind feet; no slanted floor shadow while he rears */
const HIND = -40;
const don = (f, o) => { if ((o.al ?? 1) <= .02) return; withPack(f, () => { const s = o.s; ctx.globalAlpha *= o.al ?? 1; ctx.translate(o.x + HIND * s, o.y || 0); ctx.rotate(o.rot || 0); ctx.translate(-HIND * s, 0); if (o.sq) { ctx.scale(1 + o.sq * .5, 1 - o.sq); } if (o.trunk) UR_TRUNK = { reach: o.trunk.reach, hold: o.trunk.hold, wrap: 0, tipS: o.trunk.tip };
  let first = true; const c = ctx, own = c.ellipse; if (o.noShadow) c.ellipse = function () { if (first) { first = false; return; } return own.apply(c, arguments); }; try { urMammoth(null, 0, 0, 1, o.sw ?? .3, s, o.walk || 0, o.stomp || 0, 0, o.hr || 0, 0); } finally { if (o.noShadow) delete c.ellipse; } }); };
const donPoint = (o, lx, ly) => { const s = o.s, c = Math.cos(o.rot || 0), n = Math.sin(o.rot || 0), x = (lx - HIND) * s, y = ly * s; return [o.x + HIND * s + x * c - y * n, (o.y || 0) + x * n + y * c]; };
/* Garu: x, y = under his middle; m = the way he strikes */
const garu = (f, x, y, o = {}) => { if ((o.al ?? 1) <= .02) return; withPack(f, () => { const s = o.s || 1.05; ctx.globalAlpha *= o.al ?? 1; ctx.translate(x, y); ctx.translate(0, 28 * s); ctx.rotate(o.rot || 0); ctx.scale(o.dir || 1, 1); ctx.translate(0, -28 * s); UR_SABM = o.m || 'dash'; UR_WALK = 0; urSaber(null, 0, 0, o.k ?? .3, 0, s, 0); }); };
/* Sora: flap = wing angle in radians of her beat (PI/2 up, -PI/2 down) */
const sora = (f, x, y, o = {}) => { if ((o.al ?? 1) <= .02) return; withPack(f, () => { ctx.globalAlpha *= o.al ?? 1; ctx.translate(x, y); ctx.rotate(o.rot || 0); urEagle(null, 0, 0, o.k || 0, (o.flap ?? globalT * .4) - globalT * .4, o.s || 2, false, o.dir || 1); }); };

const struck = e => e.landed || !!(e.mv && e.mv.lvRes);

/* ---------- log and rock ---------- */
const LH = 122, LR = 12;
const drawLog = (x, y, ang, o = {}) => { const al = o.al ?? 1; if (al <= .02) return; ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, y); ctx.rotate(ang); const a = o.from ?? -LH, b = o.to ?? LH, up = [], lo = []; const wob = u => Math.sin(u * .061) * 1.6 + Math.sin(u * .17 + 1) * .9;
  for (let i = 0; i <= 16; i++) { const u = mix(a, b, i / 16); up.push([u, LR + wob(u)]); lo.push([u, -LR + wob(u + 60) * .8]); }
  const brk = (u, s) => s ? [[u + 7, 6], [u - 5, 2], [u + 10, -3], [u - 2, -8]] : []; const body = up.concat(o.jagB ? brk(b, 1) : [], lo.slice().reverse(), o.jagA ? brk(a, 1).reverse() : []);
  LK.path(body, true); ctx.fillStyle = '#6a4526'; ctx.fill(); ctx.strokeStyle = '#2b1a0e'; ctx.lineWidth = 2; ctx.stroke();
  LK.path(lo.concat(up.slice().reverse().map(p => [p[0], p[1] - LR * 1.35])), true); ctx.fillStyle = '#432a17'; ctx.fill(); LK.path(up.concat(up.slice().reverse().map(p => [p[0], p[1] - 6])), true); ctx.fillStyle = '#94653a'; ctx.fill();
  LK.stroke(up.map(p => [p[0], p[1] - 1]), u => .5 + Math.sin(u * 3.14) * 1.1, [[1, '#d9ecff']]);
  ctx.strokeStyle = '#2f1c0f'; ctx.lineWidth = 1.5; for (let i = 0; i < 11; i++) { const u = mix(-LH + 8, LH - 30, i / 10); if (u < a + 4 || u + 22 > b) continue; const v = -7 + (i * 5.3 % 15); LK.path([[u, v], [u + 9, v + 1.6], [u + 20 + (i % 3) * 5, v - .6]]); ctx.stroke(); }
  for (const [u, v] of [[-52, 2], [46, -1]]) if (u > a && u < b) { LK.ell(u, v, 7, 5, '#2f1c0f'); LK.ell(u + .6, v + .6, 4.6, 3, '#80532d'); LK.ell(u + .4, v + .4, 1.8, 1.2, '#2f1c0f'); }   // knots
  if (a < -70 && b > 20) { LK.path([[-14, LR + 1], [-10, LR + 5], [-2, LR + 3], [4, LR + 7], [12, LR + 3], [20, LR + 5], [25, LR], [14, LR - 5], [2, LR - 3], [-8, LR - 6]], true); ctx.fillStyle = '#5f7d3c'; ctx.fill(); LK.line([[-9, LR + 3], [2, LR + 4], [13, LR + 3]], 1.6, '#a5c46a'); }   // moss
  if (b > 70 && !o.jagB) { LK.path([[70, LR - 2], [78, LR + 14], [83, LR + 15], [82, LR - 2]], true); ctx.fillStyle = '#6a4526'; ctx.fill(); LK.ell(80.5, LR + 14.5, 3, 1.8, '#e2bd86'); }   // the stub of a branch
  const cap = u => { LK.ell(u, wob(u), 5.6, LR, '#3a2413'); LK.ell(u + .8, wob(u), 4.6, LR - 1.6, '#e2bd86'); ctx.strokeStyle = '#a8763f'; ctx.lineWidth = 1.1; for (const k of [.68, .36]) { ctx.beginPath(); ctx.ellipse(u + .8, wob(u), 4.6 * k, (LR - 1.6) * k, 0, 0, 7); ctx.stroke(); } LK.ell(u + .8, wob(u), .9, 1.6, '#8a5a2c'); };
  if (!o.jagB) cap(b); if (o.jagA || o.jagB) { const u = o.jagB ? b : a, d = o.jagB ? 1 : -1; for (let i = 0; i < 4; i++) { const v = 8 - i * 5; LK.path([[u - d * 8, v + 3], [u + d * (9 + rnd(i) * 9), v + 1], [u - d * 8, v - 2]], true); ctx.fillStyle = i % 2 ? '#efd6a4' : '#c99658'; ctx.fill(); } }
  ctx.restore(); };
const drawRock = (x, y, rot, al = 1) => { if (al <= .02) return; ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, y); ctx.rotate(rot); const O = [[-31, -10], [-27, 8], [-13, 19], [6, 21], [22, 13], [32, -4], [27, -17], [8, -21], [-18, -20]]; LK.path(O, true); ctx.fillStyle = '#566270'; ctx.fill(); ctx.strokeStyle = '#1f262e'; ctx.lineWidth = 2; ctx.stroke();
  LK.path([[-27, 8], [-13, 19], [6, 21], [2, 6], [-12, 3]], true); ctx.fillStyle = '#93a3b2'; ctx.fill(); LK.path([[6, 21], [22, 13], [14, 2], [2, 6]], true); ctx.fillStyle = '#75848f'; ctx.fill(); LK.path([[2, 6], [14, 2], [27, -17], [8, -21], [-4, -8]], true); ctx.fillStyle = '#434e5a'; ctx.fill(); LK.path([[-31, -10], [-12, 3], [-4, -8], [-18, -20]], true); ctx.fillStyle = '#38424d'; ctx.fill(); LK.line([[-26, 9], [-13, 18.5], [6, 20.5]], 1.8, '#e3f1ff'); LK.line([[-8, 14], [-3, 8], [-6, 2]], 1.2, '#38424d'); ctx.restore(); };
/* slabs of torn floor heaved up round a hole */
const slabs = (x, a, W, H, n = 6, seed = 0, life = 34) => { if (a < 0 || a > life) return; const g = eo((a + 1) / 4), dn = ss((a - life * .55) / (life * .45)); for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, h = H * (.55 + rnd(i + seed) * .6) * (1 - Math.abs(u) * .45) * g * (1 - dn), w = W / n * 1.5, X = x + u * W * .5, k = u * .55 + (rnd(i + seed + 4) - .5) * .3; if (h < 2) continue; const q = (a0, b0) => [X + a0 + k * b0, b0]; LK.path([q(-w * .5, 0), q(-w * .42, h * .72), q(-w * .08, h), q(w * .4, h * .8), q(w * .5, 0)], true); ctx.fillStyle = i % 2 ? '#5d4330' : '#6d5038'; ctx.fill(); ctx.strokeStyle = '#24180f'; ctx.lineWidth = 1.6; ctx.stroke(); LK.path([q(-w * .42, h * .72), q(-w * .08, h), q(w * .4, h * .8), q(w * .34, h * .62), q(-w * .06, h * .8), q(-w * .38, h * .54)], true); ctx.fillStyle = '#dcebf6'; ctx.fill(); LK.path([q(w * .1, 0), q(w * .16, h * .66), q(w * .4, h * .8), q(w * .5, 0)], true); ctx.fillStyle = '#3b2a1e'; ctx.fill(); } };

/* =====================================================================================================================
   b. BENT SPEAR VAULT: the spear is planted and hauled into a deep bow, throws him feet first at the foe, two level kicks round the pole, then a last heave and Don's tusks break out of the floor under them
   ===================================================================================================================== */
const TIP = [40, -12], LEN = 172, OFF = 5000;
const bowPts = (H, gs, sag, side = 1) => { const dx = H[0] - TIP[0], dy = H[1] - TIP[1], c = Math.hypot(dx, dy) || 1, g = Math.max(gs, c), h = Math.sqrt(Math.max(0, 3 * c * (g - c) / 8)) * side + (sag || 0), C = [(TIP[0] + H[0]) / 2 + dy / c * h * 2, (TIP[1] + H[1]) / 2 - dx / c * h * 2], Q = u => [(1 - u) * (1 - u) * TIP[0] + 2 * u * (1 - u) * C[0] + u * u * H[0], (1 - u) * (1 - u) * TIP[1] + 2 * u * (1 - u) * C[1] + u * u * H[1]]; const tx = H[0] - C[0], ty = H[1] - C[1], tl = Math.hypot(tx, ty) || 1, rest = Math.max(18, LEN - g); return { Q, C, g, end: [H[0] + tx / tl * rest, H[1] + ty / tl * rest], d: [tx / tl, ty / tl] }; };
const gsB = t => along([[3, 118], [9, 142], [12, 140], [16, 124], [44, 124], [49, 124], [55, 146], [56, 146]], t)[0];
const sagB = t => t > 14 && t < 30 ? 13 * Math.exp(-(t - 14) / 5) * Math.cos((t - 14) * 1.25) : t >= 30 && t < 44 ? 4 * Math.sin(t * 1.3) * Math.exp(-((t - 30) % 12) / 4) : 0;
const phiB = t => t < 16 ? 0 : t < 30 ? 360 * mix(ss((t - 16) / 14), (t - 16) / 14, .75) : t < 42 ? 360 + 360 * mix(ss((t - 30) / 12), (t - 30) / 12, .85) : 720;
const setArms = (p, H1, H2) => { p.hu = p.hu ?? hipFor(p); const S = solve(p).sh, w = (H, u, l) => ik((H[0] - (p.gx || 0)) / SC - S[0], H[1] / SC - p.hu - S[1], SEG.UA, SEG.LA, 1, u, l); if (H1) [p.a1u, p.a1l] = w(H1, p.a1u, p.a1l); if (H2) [p.a2u, p.a2l] = w(H2, p.a2u, p.a2l); return p; };
const orbit = t => { const f = phiB(t) * RAD, c = Math.cos(f), s = Math.sin(f), m = Math.abs(s), k = t < 23 ? 0 : t < 36 ? 1 : 2, w = Math.max(0, c);
  const A = [[95, 90, 86, 82], [101, 99, 132, 30], [118, 113, 66, -28]][k], L = c >= 0 ? A : [92, 88, 84, 64], g = Math.abs(c), sg = c >= 0 ? 1 : -1, near0 = 62, sh0 = -38;
  const p = P(-(74 + [0, 6, -14][k]) * c, 90, 120, 70, 100, L[0] * sg * g + near0 * m, L[1] * sg * g + sh0 * m, L[2] * sg * g + (near0 - 16) * m, L[3] * sg * g + (sh0 - 16) * m, { hd: 34 * w, gx: 40 + 22 * c, hu: along([[16, 106], [23, 118], [30, 118], [36, 128], [42, 124]], t)[0], sp: -80, sl: OFF });
  p.l1l = Math.min(p.l1l, p.l1u); p.l2l = Math.min(p.l2l, p.l2u); const y = (solve(p).sh[1] + p.hu) * SC, lean = 5 * c, H1 = [40 + lean, y + 15], H2 = [40 + lean * .8, y - 10]; p.s = s; return setArms(p, H1, H2); };
const Rb = bake([
  [0, {}],
  [3, P(-4, 96, 140, 74, 116, 40, -22, -20, -42, { sp: -84, sl: OFF, gx: -4, hd: 4 })],
  [6, P(4, 58, 104, 40, 84, 56, -8, -30, -48, { sp: -80, sl: OFF, gx: -20, hd: 2 }), 'i'],
  [8, P(-38, 86, 92, 70, 80, 92, 6, 60, -46, { sp: -80, sl: OFF, gx: -30, hd: 24 }), 'o'],
  [9, P(-44, 88, 92, 72, 80, 94, 8, 62, -46, { sp: -80, sl: OFF, gx: -33, hd: 28 }), 'l'],
  [12, P(-52, 100, 122, 84, 104, 118, 26, 96, 0, { sp: -80, sl: OFF, gx: 8, hd: 32, hu: 74 }), 'l'],
  [16, orbit(16), 'l'],
  [44, orbit(44)],
  [49, P(24, 62, 96, 44, 80, 84, -30, 6, -84, { sp: -80, sl: OFF, gx: -4, hd: -8 }), 's'],
  [54, P(-40, 84, 90, 66, 78, 88, 0, 46, -52, { sp: -80, sl: OFF, gx: -26, hd: 24 }), 'o'],
  [55, P(-42, 86, 90, 68, 78, 90, 2, 48, -52, { sp: -80, sl: OFF, gx: -28, hd: 26 }), 'l'],
  [56, P(-6, 92, 104, 70, 84, 58, -20, -8, -46, { sp: -46, sl: OFF, gx: -20, hd: 6 }), 'l'],
  [58, P(6, 132, 146, 108, 126, 34, -10, -32, -40, { sp: 34, sl: 0, gx: 8, hd: 6 }), 'l'],
  [60, P(-10, 158, 172, 136, 156, 26, -14, -28, -38, { sp: 88, sl: 0, gx: 34, hd: 14 }), 'o'],
  [64, P(-8, 150, 168, 128, 152, 28, -16, -28, -38, { sp: 82, sl: 0, gx: 42, hd: 10 })],
  [84, P(-6, 130, 162, 106, 142, 32, -26, -22, -42, { sp: 72, sl: 0, gx: 42, hd: 4 })],
  [98, { gx: 42 }]
], 98, (p, t) => { if (t >= 16 && t <= 44) return orbit(t); if (t >= 3 && t <= 56) { if (p.hu == null) p.hu = hipFor(p); p.sl = OFF; const h = solve(p).h1, H = [h[0] * SC + p.gx, (h[1] + p.hu) * SC], B = bowPts(H, gsB(t), sagB(t)); return setArms(p, null, B.Q(1 - 26 / B.g)); } if (t < 3) { p.sl = OFF; return p; } p.sl = Math.min(p.sl, 0); return grip(p, 26); });
/* the boy's spear while it is bent: tapered shaft, lashings, feathers, the leaf buried in the floor */
const drawBow = (f, t) => { if (t > 56) return; const c = palOf(f), q = clamp(t, 0, 56), J = joints(Rb, q); let pts = [], d, end;
  if (t < 6) { const i = POSES.urIdle, a0 = near(i.sp || 0, -60), H = J.h1, k = ss(t / 6), an = mix(a0, near(Math.atan2(TIP[1] - H[1], TIP[0] - H[0]) / RAD, a0), k) * RAD, L = mix(106, Math.hypot(TIP[0] - H[0], TIP[1] - H[1]), k), tp = [H[0] + Math.cos(an) * L, H[1] + Math.sin(an) * L]; end = [tp[0] - Math.cos(an) * LEN, tp[1] - Math.sin(an) * LEN]; for (let j = 0; j <= 12; j++) pts.push([mix(tp[0], end[0], j / 12), mix(tp[1], end[1], j / 12)]); d = [-Math.cos(an), -Math.sin(an)]; }
  else { const B = bowPts(J.h1, gsB(t), sagB(t)); for (let j = 0; j <= 16; j++) pts.push(B.Q(j / 16)); d = B.d; end = B.end; pts.push([mix(J.h1[0], end[0], .5), mix(J.h1[1], end[1], .5)], end); }
  ctx.save(); if (t >= 5) { ctx.beginPath(); ctx.rect(-600, 1, 1600, 900); ctx.clip(); } const n = pts.length - 1, sd = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]], sl = Math.hypot(sd[0], sd[1]) || 1, u = [sd[0] / sl, sd[1] / sl], v = [-u[1], u[0]], T0 = pts[0], sh = pts.slice(); sh[0] = [T0[0] + u[0] * 18, T0[1] + u[1] * 18]; while (sh.length > 2 && (sh[1][0] - sh[0][0]) * u[0] + (sh[1][1] - sh[0][1]) * u[1] < 0) sh.splice(1, 1);
  LK.line(sh, 6.4, '#21160d'); LK.line(sh, 4.4, c.shaft); LK.line(sh.map(p => [p[0] + v[0], p[1] + v[1]]), 1.3, '#f0dcb0');
  LK.path([T0, [T0[0] + u[0] * 14 + v[0] * 6.4, T0[1] + u[1] * 14 + v[1] * 6.4], [T0[0] + u[0] * 23 + v[0] * 3.6, T0[1] + u[1] * 23 + v[1] * 3.6], [T0[0] + u[0] * 23 - v[0] * 3.6, T0[1] + u[1] * 23 - v[1] * 3.6], [T0[0] + u[0] * 14 - v[0] * 6.4, T0[1] + u[1] * 14 - v[1] * 6.4]], true); ctx.fillStyle = c.stone; ctx.fill(); for (const k of [24, 27.5, 31]) LK.line([[T0[0] + u[0] * k + v[0] * 3.4, T0[1] + u[1] * k + v[1] * 3.4], [T0[0] + u[0] * (k + 1) - v[0] * 3.4, T0[1] + u[1] * (k + 1) - v[1] * 3.4]], 2, '#a8844a');
  const e = pts[n], w = [-d[1], d[0]]; for (const [b, k, col] of [[-7, 5, '#efe6cf'], [-8, -5, '#d9a050']]) LK.line([[e[0] + d[0] * b, e[1] + d[1] * b], [e[0] + d[0] * (b - 13) + w[0] * k, e[1] + d[1] * (b - 13) + w[1] * k]], 2.6, col); LK.ell(e[0], e[1], 2.8, 2.8, c.bone); ctx.restore();
  for (const h of ['h2', 'h1']) { LK.ell(J[h][0], J[h][1], 4.3, 4.3, c.skin); LK.ell(J[h][0] + 1, J[h][1] - 1.2, 2.6, 2, '#b97a52'); } };
/* the air his feet cut, as a flat ring round the pole: the near half is drawn in front, the far half behind */
const ringB = (t, front) => { for (const [h, W] of [[30, 17], [42, 21]]) { const a = t - h; if (a < -8 || a > 8) continue; const f = seg01(a, 1, 8), p1 = phiB(Math.min(t, h)), p0 = mix(p1 - 250, h === 30 ? 360 : 720, f * .85), y0 = joints(Rb, h).f1[1], R = 104; if (p1 - p0 < 4) continue;
  const N = 26, th = Math.pow(1 - f, .8); let run = [], prev = 0, last = null; const runs = []; for (let i = 0; i <= N; i++) { const u = i / N, an = mix(p0, p1, u) * RAD, s = Math.sin(an), P0 = [40 + Math.cos(an) * R, y0 - s * 21 - 4 * (1 - u), W * th * Math.pow(u, 1.15) * Math.pow(1 - Math.pow(u, 9), .7) * (1 + s * .3)]; if (i && (prev > 0) !== (s > 0)) { if (run.length) { run.push(P0); runs.push(run); } run = (s > 0) === front ? [last] : []; } if ((s > 0) === front) run.push(P0); prev = s; last = P0; } if (run.length > 1) runs.push(run);
  for (const q of runs) LK.stroke(q, u => q[Math.round(u * (q.length - 1))][2], [[1, '#2f5578'], [.72, '#bfe6ff'], [.34, '#fbfeff']]); } };
const TUSK = [124, 14], ROT = 58 * RAD, DS = 1.75;
const riseB = t => along([[53, -170], [56, 0, 'i'], [58, 16, 'o'], [62, 4], [72, 0], [82, -210, 'i']], t)[0];
const tusks = (f, t) => { if (t < 53 || t > 82) return; const y = riseB(t), wob = t > 58 && t < 72 ? Math.sin((t - 58) * .7) * .05 * (1 - seg01(t, 58, 72)) : 0; ctx.save(); ctx.beginPath(); ctx.rect(-500, 2, 1500, 1000); ctx.clip(); withPack(f, () => { ctx.translate(TUSK[0], TUSK[1] + y); ctx.rotate(ROT + wob); ctx.scale(DS, DS); ctx.translate(-106, -82); for (const [dy, w, col] of [[0, 12, '#6d5c44'], [-1, 8.6, '#cdbc97']]) urTaper(urBez([82, 112 + dy], [114, 72 + dy], [154, 78 + dy], [162, 132 + dy], 16), w, 3, col); let first = true; const c = ctx, own = c.ellipse; c.ellipse = function () { if (first) { first = false; return; } return own.apply(c, arguments); }; try { urMammoth(null, 0, 0, 1, .5, 1, 0, 0, 0, 0, 0); } finally { delete c.ellipse; } }); ctx.restore(); };
const hopAt = (t, a0, n, h) => t >= a0 && t < a0 + n ? h * Math.sin(seg01(t, a0, a0 + n) * Math.PI) : 0, pushAt = (t, a0, d) => t >= a0 ? d * Math.exp(-(t - a0) / 5) : 0;
const inFront = t => !(t >= 16 && t <= 44 && Rb[Math.round(t)].s > .25);
const b = { n: 'Bent Spear Vault', j: '棒高跳び', hits: [16, 30, 42, 56], end: 98, reach: 260, vy: 13, K: table(Rb), go: goOf(Rb),
  foe: t => ({ x: along([[16, 162], [20, 178, 'o'], [25, 176], [30, 160], [42, 146], [47, 158, 'o'], [56, 160]], t)[0] + pushAt(t, 30, 8), y: 4 + hopAt(t, 16, 12, 26) + hopAt(t, 30, 10, 30) + hopAt(t, 42, 11, 34) }),
  bg(e) { const t = e.t, f = e.f; ctx.save(); ctx.translate(e.x0, 0); ringB(t, false); if (!inFront(t)) drawBow(f, t);
    if (t >= 49 && t < 57) { const g = ss((t - 48) / 8), sk = Math.sin(t * 2.4) * 2 * g; LK.path([[30 + sk, 0], [58, 9 * g], [84 + sk, 24 * g], [112, 17 * g], [138 + sk, 30 * g], [166, 14 * g], [198 + sk, 0]], true); ctx.fillStyle = '#5d4330'; ctx.fill(); ctx.strokeStyle = '#24180f'; ctx.lineWidth = 1.6; ctx.stroke(); LK.line([[58, 9 * g], [84 + sk, 24 * g], [100, 12 * g], [112, 17 * g], [124, 8 * g], [138 + sk, 30 * g], [166, 14 * g]], 2.4, '#dcebf6'); }
    slabs(TUSK[0] - 12, t - 56, 210, 62, 9, 5, 34); tusks(f, t); dust(TUSK[0], t - 56, 130, { n: 9, life: 26, seed: 7 }); ctx.restore(); },
  fx(e) { const t = e.t, f = e.f, hit = struck(e); ctx.save(); ctx.translate(e.x0, 0); ringB(t, true);
    if (t <= 56 && inFront(t)) drawBow(f, t);
    if (t >= 6 && t < 60) { LK.path([[26, 0], [30, 5], [37, 9], [44, 8], [52, 4], [56, 0]], true); ctx.fillStyle = '#5d4330'; ctx.fill(); LK.line([[30, 5], [37, 9], [44, 8]], 1.8, '#dcebf6'); }
    chips(40, 4, t - 6, { n: 6, dir: 90, spread: 120, S: 3.4, z: 4, seed: 2 }); dust(-14, t - 9, 34, { life: 13, n: 5 });
    // the throw of the bow: his heels' way
    if (t >= 11 && t < 23) { const g = seg01(t, 16, 23), p = []; for (let i = 0; i <= 12; i++) { const q = mix(10 + g * 4, Math.min(t, 16), i / 12), i0 = Math.floor(q), A = joints(Rb, i0).f1, B = joints(Rb, i0 + 1).f1; p.push([mix(A[0], B[0], q - i0), mix(A[1], B[1], q - i0)]); } LK.stroke(p, u => 14 * (1 - g) * Math.pow(u, 1.1) * Math.pow(1 - Math.pow(u, 8), .7), [[1, '#2f5578'], [.72, '#bfe6ff'], [.34, '#fbfeff']]); }
    if (hit) { const X0 = clamp(e.ox - e.x0, 70, 250); crack(t < 20 ? X0 - 12 : 146, 98, t - 16, 0, 42, undefined, 3); chips(142, 92, t - 16, { n: 6, dir: 60, spread: 120, S: 4, z: 3.6, col: ICE, seed: 4 }); crack(146, 108, t - 30, 5, 40, undefined, 8); crack(146, 122, t - 42, 20, 46, undefined, 13); chips(148, 116, t - 42, { n: 7, dir: 60, spread: 120, S: 5, z: 3.6, col: ICE, seed: 6 }); dust(166, t - 30, 34, { life: 13, n: 5 }); dust(166, t - 42, 38, { life: 13, n: 5, seed: 3 }); crack(162, 66, t - 56, 88, 50, undefined, 21); }
    chips(TUSK[0], 8, t - 56, { n: 16, dir: 90, spread: 130, S: 8.5, z: 9, life: 28, seed: 12 });
    if (t >= 74) dust(TUSK[0], t - 78, 80, { life: 18, seed: 9 }); ctx.restore(); } };


LV1.tamer = { b };
})();
