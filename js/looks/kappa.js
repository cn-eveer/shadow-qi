'use strict';
/* Kappa, film light: THE GREAT WAVE made of light and water. No outlines, no round drops; poses stay the joke. */
(() => {
const P = PAL.kappa, { mix, clamp, eo, ss, rnd, RAD, lerpP } = LK;
const P0 = (t, a, l, hd) => LK.P(t, a.a1u, a.a1l, a.a2u, a.a2l, l[0], l[1], l[2], l[3], { hd });
LK.blobPath = pts => { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], s = m(pts[n - 1], pts[0]); ctx.beginPath(); ctx.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } ctx.closePath(); };
const fill = (pts, col) => { LK.path(pts, true); ctx.fillStyle = col; ctx.fill(); };
const bez = (p, n = 18) => { const r = []; for (let i = 0; i <= n; i++) { const u = i / n, m = 1 - u, c = t => m * m * m * p[0][t] + 3 * m * m * u * p[1][t] + 3 * m * u * u * p[2][t] + u * u * u * p[3][t]; r.push([c(0), c(1)]); } return r; };
const sliver = (x, y, a, len, w = 2.4, col = P.core) => LT.spike(x, y, a, 0, len, w, col);
/* one curling foam claw: from (x,y) out along angle a, hooking over to side d */
const claw = (x, y, a, L, d = 1, al = 1) => { if (L < 3 || al <= .02) return; const c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + c * u * L - s * v * L * d, y + s * u * L + c * v * L * d], pts = bez([q(-.1, 0), q(.75, -.05), q(1.05, .55), q(.55, .8)], 12);
  ctx.save(); ctx.globalAlpha *= al; LK.stroke(pts, u => L * .16 * Math.pow(1 - u, .9), [[1.5, P.mid], [1, P.core]]); ctx.restore(); };
/* a body of water along a centre line: one thin deep edge, deep, turquoise, a thin near-white heart; translucent toward the tail */
const water = (pts, wf, al = 1) => { if (al <= .02 || pts.length < 2) return; const n = pts.length, seg = (k, from) => pts.slice(Math.floor(from * (n - 1))), W = (k, from) => u => wf(from + u * (1 - from)) * k;
  ctx.save(); ctx.globalAlpha *= al; LT.add(.22, () => LK.stroke(pts, u => wf(u) * 1.9, [[1, P.halo]])); ctx.save(); ctx.globalAlpha *= .6; LK.stroke(pts, u => wf(u) + 1.2, [[1, P.deep]]); ctx.restore();
  LK.stroke(seg(1, .25), W(1, .25), [[1, P.deep]]); LK.stroke(seg(1, .35), W(.66, .35), [[1, P.halo]]); LK.stroke(seg(1, .5), W(.42, .5), [[1, P.mid]]); LK.stroke(seg(1, .6), W(.15, .6), [[1, P.core]]); ctx.restore(); };
/* THE strike: a crescent of water whose outer edge breaks into foam claws */
const crest = (cx, cy, rx, ry, a0, a1, W, k, f, o = {}) => { if (k <= 0 || f >= 1) return; LT.cres(cx, cy, rx, ry, a0, a1, W, P, k, f);
  const s0 = mix(0, .82, f), d = Math.sign(a1 - a0), th = Math.pow(1 - f, .7), at = u => mix(a0, a1, mix(s0, k, u)) * RAD;
  { const q = []; for (let i = 0; i <= 20; i++) { const a = at(.12 + .86 * i / 20); q.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } ctx.save(); ctx.globalAlpha *= 1 - f; LK.stroke(q, u => .25 + Math.sin(u * 3.14) * 1.3, [[1, P.core]]); ctx.restore(); } // (one smooth white edge)
  for (const [u, sz] of [[.94, 1.5], [.77, 1.0], [.62, .6]]) { const a = at(u); claw(cx + Math.cos(a) * (rx - 2), cy + Math.sin(a) * (ry - 2), a + d * .45, (W * .62 + 8) * sz * th * k, d, 1 - f); } // (three claws breaking over the leading tip)
  if (f < .8) for (let i = 0; i < 3; i++) { const a = mix(a0, a1, .55 + i * .17) * RAD, r = 1.12 + f * .5 + i * .05; sliver(cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r, a + d * .7, 13 * (1 - f) * k); } };
/* a low wave skimming the floor from x0 to x1, breaking at its front */
const skim = (x0, x1, h, k, al = 1) => { if (k <= .05 || al <= .02) return; const x = mix(x0, x1 - h * .5, k), pts = bez([[x0, 3], [mix(x0, x, .55), 4], [x - h * .1, h * .25], [x + h * .42, h * .78]], 20);
  water(pts, u => h * .34 * Math.pow(u, .7) * (u > .85 ? (1 - u) / .15 * .7 + .3 : 1), al); for (let i = 0; i < 5; i++) { const q = pts[11 + i * 2]; claw(q[0], q[1] + h * .22, 1.35 - i * .25, h * (.32 + .12 * (i % 2)), -1, al); } for (let i = 0; i < 3; i++) sliver(x + h * .5 + i * 6, h * (.5 + .2 * i), .7 - i * .15, 12 * al); };
/* a straight jet with a glowing core */
const jet = (x0, y, x1, W, al, fr) => { if (x1 <= x0 + 8 || al <= .02) return; ctx.save(); ctx.globalAlpha *= al; LT.orbL(x0 + 4, y, W * 2.4, P.halo, .8); LT.lance(x0, y, x1, y, W * 1.9, P, 1, 0, { blunt: true });
  for (const s of [1, -1]) { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push([mix(x0, x1, u), y + s * Math.sin(u * 11 - fr * .7) * W * .55 * (.4 + u * .6)]); } LK.stroke(pts, u => 2.2 * Math.sin(u * 3.14), [[1, s > 0 ? P.core : P.mid]]); }
  for (const d of [1, -1]) { claw(x1 - 8, y + d * W * .45, d * 2.2, W * 1.3, -d); claw(x1 - 2, y + d * W * .15, d * 1.1, W * .8, d); } ctx.restore(); };
/* a column of twisting water with light inside */
const column = (x, h, w, fr, al = 1) => { if (h < 8 || al <= .02) return; ctx.save(); ctx.globalAlpha *= al; LT.orbL(x, h * .35, h * .55, P.halo, .55);
  const strand = (ph, amp, W) => { const pts = []; for (let i = 0; i <= 18; i++) { const u = i / 18; pts.push([x + Math.sin(u * 5.4 - fr * .42 + ph) * amp * (.35 + u * .65), u * h]); } return pts; };
  water(strand(0, w * .5, 0), u => w * .6 * (1 - u * .55), .92); water(strand(2.1, w * .65, 0), u => w * .26 * (1 - u * .4), .9); water(strand(4.2, w * .65, 0), u => w * .22 * (1 - u * .4), .9);
  LT.lance(x, 0, x, h * .96, w * .55, P, 1, 0, { blunt: true }); for (const [d, a, L] of [[1, 1.0, 1], [-1, 2.15, 1], [1, .35, .65], [-1, 2.8, .65], [1, 1.57, .8]]) claw(x + Math.cos(a) * 5, h - 8, a, w * 1.25 * L, -d);
  for (let i = 0; i < 4; i++) sliver(x + (i - 1.5) * w * .7, h + 6 + (i % 2) * 14, 1.57 - (i - 1.5) * .35, 14); LT.floor(x, w * 1.5, P, 4, 3); ctx.restore(); };
/* a ring of water turning flat round (x,y); half = 'back' or 'front' or both */
const whirl = (x, y, rx, ry, rot, al = 1, half) => { if (al <= .02 || rx < 4) return; for (let i = 0; i < 3; i++) { const a0 = rot + i * 120, q = LK.arc(x, y + i * 3 - 3, rx * (1 - i * .08), ry, a0, a0 + 130, 18); const front = Math.sin((a0 + 65) * RAD) < 0; if (half && (half === 'front') !== front) continue;
  water(q, u => ry * .42 * Math.pow(u, .8) * (u > .88 ? (1 - u) / .12 : 1), al); const a = (a0 + 112) * RAD; claw(x + Math.cos(a) * rx, y + Math.sin(a) * ry, a + .2, ry * .9, 1, al); } };
/* his shell: solid matter. one thin edge of its own green, three tones, moon light from the upper left */
const SH = { edge: '#173f22', rim: '#8d9440', rim2: '#6c7530', dome: '#2b6a38', plate: '#3c8643', hi: '#5cab55', moon: '#d2f2b8' };
const hexa = (x, y, rx, ry, col) => { const p = []; for (let i = 0; i < 6; i++) p.push([x + Math.cos(i * 60 * RAD) * rx, y + Math.sin(i * 60 * RAD) * ry]); fill(p, col); };
/* the same shell rolled into a ball */
const shellDisc = (x, y, r, rot) => { ctx.save(); ctx.translate(x, y); LK.disc(0, 0, r + 1.5, SH.edge); LK.disc(0, 0, r, SH.rim); ctx.rotate(rot); for (let i = 0; i < 10; i++) { const a = i * 36 * RAD; LK.stroke([[Math.cos(a) * r * .8, Math.sin(a) * r * .8], [Math.cos(a) * r, Math.sin(a) * r]], () => 1, [[1, SH.rim2]]); }
  LK.disc(0, 0, r * .8, SH.dome); hexa(0, 0, r * .34, r * .34, SH.plate); hexa(-r * .04, r * .05, r * .2, r * .2, SH.hi); for (let i = 0; i < 6; i++) { const a = (i * 60 + 30) * RAD, x = Math.cos(a) * r * .57, y = Math.sin(a) * r * .57; hexa(x, y, r * .2, r * .2, SH.plate); hexa(x - r * .03, y + r * .04, r * .11, r * .11, SH.hi); }
  ctx.rotate(-rot); LK.stroke(LK.arc(0, 0, r * .9, r * .9, 95, 170, 10), u => Math.sin(u * 3.14) * r * .06, [[1, SH.moon]]); ctx.restore(); };
/* the shell on his back, from the side: a dome along the torso, the same in every pose. point(b, a): b = how far behind the spine, a = up along it (-1..1) */
const shellSide = (J, flat) => { const td = J.td, n = [td[1], -td[0]], mx = (J.hip[0] + J.sh[0]) / 2, my = (J.hip[1] + J.sh[1]) / 2, h = clamp(Math.hypot(J.sh[0] - J.hip[0], J.sh[1] - J.hip[1]) * .62, 25, 30), at = (b, a) => [mx + td[0] * a * h - n[0] * b, my + td[1] * a * h - n[1] * b];
  const OUT = [[6, .98], [17, 1.04], [29, .78], [37, .28], [38, -.2], [32, -.7], [20, -1.02], [7, -.94], [4, 0]], shape = (k, col, grow = 0) => { const p = OUT.map(([b, a]) => at(17 + (b - 17) * k + grow * Math.sign(b - 17), a * k + grow / h * Math.sign(a))); LK.blobPath(p); ctx.fillStyle = col; ctx.fill(); };
  if (flat) { shape(1, flat, 1.5); return; }
  shape(1, SH.edge, 1.6); shape(1, SH.rim); for (const [b, a] of [[24, .86], [35, .46], [37.5, .03], [34, -.46], [25, -.86]]) { const q = at(b + 1, a), r = at(b - 5, a * .9); LK.stroke([r, q], () => 1, [[1, SH.rim2]]); }
  shape(.78, SH.dome);
  const hex = (b, a, rb, ra, col) => { const p = []; for (let i = 0; i < 6; i++) p.push(at(b + Math.cos(i * 60 * RAD) * rb, a + Math.sin(i * 60 * RAD) * ra)); fill(p, col); };
  for (const [b, a, z] of [[21, .5, 1], [23, -.03, 1.1], [21, -.55, 1], [30, .25, .65], [30, -.3, .65], [12, .24, .7]]) { hex(b, a, 6.2 * z, .24 * z, SH.plate); hex(b + 1, a + .05 * z, 3.6 * z, .14 * z, SH.hi); }
  LK.stroke([at(8, 1), at(19, 1.03), at(29, .76), at(35.5, .34)], u => .4 + Math.sin(u * 3.14) * 2, [[1, SH.moon]]); };
const boxOf = e => { const f = e.f; if (f.kp2m !== e.mv) { f.kp2m = e.mv; f.kp2b = null; f.kp2p = null; } const h = e.box || (e.mv && e.mv.hitbox); if (h && (e.box || !f.kp2b)) f.kp2b = h.slice(); return f.kp2b; };
const beak = e => e.J.head[0] + 16;
/* normals: [from angle, to angle, width, reach] ; each a different cut */
const CUT = { 'Claw Jab': [[[62, -14, 19, 50]]], 'Rending Claws': [[[68, -20, 22, 62], [-64, 16, 15, 52]]], 'Ankle Claw': [[[52, -28, 17, 52]]], 'Beak Snap': [[[58, 4, 18, 46], [-58, -4, 18, 46]]],
  'Creek Jab': [[[-55, 10, 15, 54]]], 'Surfacing Rake': [[[-62, 66, 28, 62]]], 'Belly Dive': [[[125, -12, 20, 46]]], 'Backhand Claw': [[[-48, 62, 21, 62]]], 'Beak Peck': [[[34, -8, 13, 40]]],
  'Whirlpool Spin': [[[150, -35, 24, 66]]], 'Rising Geyser': null, 'Shell Slam': [[[105, -40, 32, 66]]], 'Air Rake': [[[70, -55, 22, 62]]], 'Air Rending Claws': [[[80, -40, 22, 56], [-90, 30, 18, 50]]], 'Air Claw Drop': [[[60, -75, 24, 62]]], 'Water Drop': [[[110, -80, 26, 54]]] };
const LOW = { 'Shell Sweep': [34, -30], 'Tail Sweep': [30, -30], 'Tail Trip': [26, -20], 'Ankle Claw 2': [24, -6], 'Belly Trip': [30, -30], 'Undertow Rake': [56, -20] };
const beatK = B => ({ k: clamp((B.a + 1) / 3, 0, 1), f: clamp((B.a - 6) / 8, 0, 1) });

function fx(e) {
  const f = e.f, l = e.label, st = e.state, fr = e.fr;
  if (f.y > 0) f.kpAir = fr; else if (f.kpAir === fr - 1 && ['stand', 'jump', 'attack', 'walk'].includes(st)) f.kpLand = fr;
  if (l !== 'Pounce') LT.floor(0, 40, P, fr - (f.kpLand || -99), 5);
  for (const c of f.kpCols || []) { const a = fr - c.fr; if (a < 0 || a >= c.max) continue; column((c.x - f.x) * f.facing, c.h * eo(a / 4 + .25), c.w * .5, fr, a > c.max * .55 ? 1 - (a - c.max * .55) / (c.max * .45) : 1); }
  if (st === 'dash' || st === 'bdash') { const d = st === 'dash' ? 1 : -1; ctx.save(); ctx.scale(d, 1); skim(-92, 34, 26, eo((e.st + 2) / 5)); ctx.restore(); }
  if (st === 'blockstun' && e.st < 6 && f.y <= 0) { const x = Math.max(e.J.h1[0], e.J.head[0] + 16) + 12, y = Math.max(36, e.J.h1[1] - 6), k = 1 - e.st / 7, q = LK.arc(x - 26, y, 32, 44, -62, 62, 18); ctx.save(); ctx.globalAlpha *= k; LT.add(.45, () => LK.stroke(q, u => Math.sin(u * 3.14) * 7, [[1, P.halo]])); LK.stroke(q, u => Math.sin(u * 3.14) * 2.6, [[1, P.mid], [.45, P.core]]); ctx.restore(); }
  if (e.mv) attack(e); else f.kp2b = null;
}
function attack(e) {
  const f = e.f, m = e.mv, l = e.label, fr = e.fr, B_ = boxOf(e), out = e.t - e.end, y0 = e.y, live = e.t >= e.S - 1;
  if (e.sup) return superFx(e);
  if (l === 'Guard Dash') { const k = e.t < e.S ? ss(e.t / e.S) : clamp(1 - out / 10, 0, 1); if (k <= 0) return; crest(20, 46, 62, 50, 82, -48, 30, k, 0); skim(-100, 52, 24, k, .9); LT.rush(e, P, 12, 80, 90); return; }
  if (m.grab || l === 'Grab' || String(m.id).startsWith('grab')) { const k = e.t < e.S ? eo(e.t / e.S) : clamp(1 - (e.t - e.end - 8) / 8, 0, 1), h = e.J.h1; if (e.t < e.S) LT.glint(h[0] + 8, h[1], 14, P, e.wind); else whirl(h[0] + 8, h[1] - 14, 40, 13, e.t * 24, k); return; }
  if (m.id === 'kpShellSpinDash') { if (m.kFeint || !f.kpHide) return; const k = eo((e.t - 2) / 5), R = 27 + 7 * k, a = -e.t * .55, peek = e.t < 9 || e.t > e.end + 3;
    whirl(0, R * .7, R + 34, 15, e.t * 27, k, 'back'); shellDisc(0, R + 8, R + 3, a); whirl(0, R * .7, R + 34, 15, e.t * 27, k, 'front');
    if (peek) { const y = R + 8 + R * .62; LK.ell(20, y, 15, 8, '#0e2f22'); for (const x of [14, 26]) { LK.disc(x, y, 4.6, '#f2fffb'); LK.disc(x + 1.4, y - .4, 2.4, '#0b1a14'); } }
    LK.ell(-2, R * 2 + 12, 12, 3.2, '#dfeee8'); LT.add(.9, () => LK.stroke([[-12, R * 2 + 13], [-3, R * 2 + 16 + Math.sin(fr * .4) * 2], [9, R * 2 + 14]], u => Math.sin(u * 3.14) * 2.6, [[1, P.mid], [.5, P.core]]));
    if (e.live) { const x = B_ ? B_[1] - 26 : 70; skim(-60, x + 26, 34, 1); if (e.hit > 0) LT.burst(x, 26, 46, P, e.hit - 1, 0, 9); } return; }
  if (l === 'Shell Guard') { const k = eo(e.t / 4) * clamp((e.S + e.ac + 6 - e.t) / 6, 0, 1); whirl(0, 16, 62, 14, e.t * 15, k, 'front'); if (f.deflected) LT.burst(48, 48, 46, P, Math.max(0, out + 16) % 14, 0, 4); return; }
  if (l === 'Shell Parry') { const k = eo(e.t / e.S) * clamp((e.end + 8 - e.t) / 8, 0, 1), x = Math.max(36, beak(e) - 6), y = clamp(e.J.head[1] - 14, 40, 64); if (k > 0) { if (!e.live) LT.glint(x + 30, y, 12, P, k); else crest(x, y, 40, 52, -74, 74, 16, k, .08, { n: 6 }); } if (e.hit > 0) LT.burst(x + 42, y, 52, P, e.hit - 1, 0, 6); return; }
  if (l === 'Shell Gate') { const a = e.t - e.S; if (a < -1) { LT.glint(e.J.h1[0], e.J.h1[1], 16, P, clamp((a + 8) / 7, 0, 1)); return; } crest(14, 60, 70, 66, 88, -52, 36, clamp((a + 2) / 3, 0, 1), clamp((a - 6) / 9, 0, 1), { n: 6 }); if (e.hit > 0) LT.burst(Math.min(96, e.dist - 8), 62, 54, P, e.hit - 1, -10, 8); return; }
  if (l === 'Geyser') { const gx = f.kpGx != null ? (f.kpGx - f.x) * f.facing : null; if (gx == null) return; if (e.t < e.S - 2) { if (e.t >= 6) { const k = (e.t - 6) / Math.max(1, e.S - 8); LT.add(.6 * k + .2, () => { ctx.save(); ctx.translate(gx, 3); ctx.scale(1, .2); LT.orbL(0, 0, 56, P.halo, k); LK.stroke(LK.arc(0, 0, 44 - 24 * k, 44 - 24 * k, fr * 14, fr * 14 + 300, 24), u => u * 7, [[1, P.mid], [.4, P.core]]); ctx.restore(); }); } return; }
      if (out < 14) { column(gx, 112 * eo((e.t - e.S + 3) / 3), 26, fr, out > 4 ? 1 - (out - 4) / 10 : 1); if (e.hit > 0) LT.burst(gx, 76, 46, P, e.hit - 1, 90, 2); } return; }
  if (l === 'Water Cannon') { const h = e.J.h1; if (e.t < e.S - 2) { LT.glint(h[0] + 10, h[1], 20, P, clamp(e.wind * 1.2, 0, 1)); return; } if (out < 8) { jet(h[0] + 4, h[1], Math.min(B_ ? B_[1] : 300, h[0] + 8 + (e.t - e.S + 3) * 90), 19 * clamp(1 - out / 8, .2, 1), clamp(1 - out / 8, 0, 1), fr); if (e.hit > 0) LT.burst(Math.min(e.dist - 6, B_ ? B_[1] : 300), h[1], 48, P, e.hit - 1, 0, 1); } return; }
  if (l === 'Belly Slide') { if (!live) return; const k = clamp(1 - out / 9, 0, 1), x1 = e.live && B_ ? B_[1] : 82; skim(-118, x1, 34, clamp((e.t - e.S + 4) / 4, 0, 1), k); LT.rush(e, P, 8, 44, 80); if (e.hit > 0) LT.burst(Math.min(x1 - 8, e.dist - 6), 22, 40, P, e.hit - 1, 30, 7); return; }
  if (l === 'Pounce') { const x1 = B_ ? B_[1] : 90, y = y0 + (B_ ? (B_[2] + B_[3]) / 2 : 40); if (e.t >= e.S - 2 && out < 8) { const a = e.t - e.S; crest(x1 - 58, y, 54, 50, 112, -56, 30, clamp((a + 3) / 3, 0, 1), clamp((out) / 8, 0, 1), { n: 6 }); if (e.hit > 0) LT.burst(Math.min(x1 - 6, e.dist - 6), y, 48, P, e.hit - 1, -60, 5); }
    if (f.y > 8) f.kpUp = m; if (f.y <= 0 && (f.kpUp === m || e.t >= e.S + 6)) { if (f.kpPm !== m) { f.kpPm = m; f.kpPt = e.t; f.kpPx = f.x + f.facing * Math.min(x1 - 20, e.hit > 0 ? e.dist : 90); } LT.floor((f.kpPx - f.x) * f.facing, 74, P, e.t - f.kpPt, 11); } return; }
  if (l === 'Claw Plunge') { const h = e.J.h1; if (!live) { LT.glint(h[0], h[1], 16, P, clamp((e.t - e.S + 8) / 7, 0, 1)); return; } const x = e.live && B_ ? B_[1] - 76 : h[0], y = e.live && B_ ? y0 + B_[2] + 40 : h[1]; const q = clamp(out / 10, 0, 1); crest(x - 14, y + 30, 50, 62, 110, -74, 30, 1, q, { n: 6 }); if (e.hit > 0) { LT.burst(x + 20, y, 52, P, e.hit - 1, -70, 4); } return; }
  if (l === 'Shell Drop') { const c = e.J.hip, x = (c[0] + e.J.sh[0]) / 2, y = (c[1] + e.J.sh[1]) / 2; if (f.y > 0 && e.t < e.end) { whirl(x, y - 6, 58, 17, e.t * 30, clamp(e.t / 4, 0, 1)); LT.lance(x, y + 120, x, y + 30, 34, P, 1, 0); }
    if (f.y <= 0 && e.t >= e.S) { if (f.kpSDm !== m) { f.kpSDm = m; f.kpSD = e.t; } const a = e.t - f.kpSD, k = clamp((a + 1) / 3, 0, 1), q = clamp((a - 5) / 9, 0, 1); LT.floor(20, 84, P, a, 13); crest(26, 4, 60, 52, 6, 100, 24, k, q, { n: 4 }); crest(14, 4, 60, 52, 174, 80, 24, k, q, { n: 4 }); } return; }
  if (l === 'Claw Frenzy') { const x1 = B_ ? B_[1] : 116; const R = LT.strike(e, P, { s: 'none', at: [x1 - 14, 74], k: 1.2 }); if (!R) return; const B = R.B; if (B.a > -2) { const s = B.i % 2 ? -1 : 1, q = beatK(B), rx = 68; crest(Math.max(x1 - rx, e.J.head[0] + 6), 74 + s * 10, rx, 46, s * 92, -s * 40, B.last ? 34 : 25, q.k, q.f, { n: B.last ? 6 : 5 }); } return; }
  if (LOW[l] !== undefined) { const R = LT.strike(e, P, { s: 'none', at: [(B_ ? B_[1] : 100) - 14, 16], k: .9, R: 30 }); if (!R) return; const B = R.B, q = beatK(B); if (B.a > -2 && q.f < 1) skim(LOW[l][1], (B_ ? B_[1] : 100) + 4, LOW[l][0] * 1.4, q.k, 1 - q.f * q.f); return; }
  if (!B_) return; const y = y0 + (B_[2] + B_[3]) / 2, x1 = B_[1];
  if (l === 'Rising Geyser') { if (live && out < 9) column(x1 - 30, 112 * eo((e.t - e.S + 2) / 3), 20, fr, clamp(1 - out / 9, 0, 1)); if (e.hit > 0) LT.burst(x1 - 26, 80, 40, P, e.hit - 1, 90, 2); return; }
  const tech = !m.normal && !m.inString, R = LT.strike(e, P, { s: 'none', at: [x1 - 14, y], k: tech ? 1.25 : .85, R: 32 }); if (!R) return; const B = R.B; if (B.a <= -2) return; const q = beatK(B);
  for (const [a0, a1, W, rx0] of (CUT[l] || [[[70, -35, 22, 56]]])[0]) { const rx = rx0 * (tech ? 1.6 : 1.42), ry = rx * .84; crest(Math.max(x1 - rx + 4, e.J.head[0] - 4), Math.max(y, 26), rx, ry, a0 * 1.18, a1 * 1.18, W * 1.35, q.k, q.f); }
}
/* supers: a crest on every blow, rising in size */
/* Lv2, Rapids Rake: claws in the rapids. Jade, not the wave's deep teal. */
const JD = P; // (clear teal water, no neon)
/* a lighter crescent for the rakes (three plain fills, no added-light layers: it costs a third) */
const slash = (cx, cy, rx, ry, a0, a1, W, k, f) => { const th = Math.pow(1 - f, .8), q = LK.arc(cx, cy, rx, ry, mix(a0, a1, mix(0, .82, f)), mix(a0, a1, k), 16), prof = u => W * .5 * th * Math.pow(u, 1.25) * Math.pow(1 - Math.pow(u, 7), .8) * 1.25;
  LK.stroke(q, prof, [[1.1, P.halo], [.7, P.mid], [.25, P.core]]); };
/* one rake: three parallel tapered crescents. H = its height, rot = tilt, up = drawn from below */
const rake = (x, y, H, rot, up, k, f, dir = 1) => { if (k <= 0 || f >= 1) return; const ry = H * .56, rx = H * .48, a = up ? -1 : 1; ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.rotate(rot * RAD); LT.orbL(0, 0, H * .26, JD.halo, .4 * (1 - f));
  for (const [dx, sz, w] of [[-H * .24, .86, .12], [0, 1, .16], [H * .24, .9, .125]]) slash(dx - rx * .8, 0, rx * sz, ry * sz, 82 * a, -72 * a, H * w * .6, k, f); ctx.restore(); };
/* the river: fast shallow water along the floor, ankle to knee, flowing at them */
const river = (x0, x1, fr, al) => { const span = x1 - x0; if (al <= .02 || span < 30) return; ctx.save(); ctx.globalAlpha *= al;
  for (const [y, col, a2, wob] of [[12, '#063a48', .8, 0], [7, JD.deep, .75, 2]]) { const q = []; for (let i = 0; i <= 24; i++) { const u = i / 24; q.push([mix(x0, x1, u), y + Math.sin(u * 17 - fr * .55 + wob) * 3]); } ctx.save(); ctx.globalAlpha *= a2; LK.stroke(q, u => Math.pow(Math.sin(u * 3.14), .35) * (y + 3), [[1, col]]); ctx.restore(); }
  const ROW = [[4, 34, 190, 4.5, JD.mid], [12, 27, 140, 3, JD.core], [22, 22, 110, 3.4, JD.mid]];
  for (let r = 0; r < ROW.length; r++) { const [y, v, L, W, col] = ROW[r]; for (let i = 0; i < 3; i++) { const h = x0 + ((fr * v + i * span / 3 + r * 67) % span), q = []; for (let n = 0; n <= 10; n++) { const u = n / 10, X = h - L * (1 - u); q.push([Math.max(x0, X), y + Math.sin(X * .045 - fr * .5 + r) * 3]); } LK.stroke(q, u => W * Math.pow(u, .9) * (u > .88 ? (1 - u) / .12 : 1), [[1.6, JD.deep], [1, col], [.4, JD.core]]); } }
  ctx.restore(); };
/* the cue of Lv2 and Lv3: a thin film of water running out along the floor */
const tongue = (x0, x1, fr, al) => { if (x1 - x0 < 20 || al <= .02) return; const top = [], N = 24; // (7 px at most: a hint on the floor, not a blow)
  for (let i = 0; i <= N; i++) { const u = i / N; top.push([mix(x0, x1, u), (.6 + 5.6 * Math.pow(u, 1.5)) * (u > .9 ? Math.max(.1, (1 - u) / .1) : 1) + Math.sin(u * 13 - fr * .8) * .8 * u]); }
  ctx.save(); ctx.globalAlpha *= al * .55; fill(top.concat([[x1, 0], [x0, 0]]), P.mid); LK.stroke(top.slice(8), u => 1.4 * Math.sin(Math.min(.95, u) * 3.14), [[1, P.core]]); ctx.restore(); };
const dishTop = J => { const dx = J.sh[0] - J.hip[0], dy = J.sh[1] - J.hip[1], L = Math.hypot(dx, dy) || 1; return [J.head[0] + dx / L * 22, J.head[1] + dy / L * 22]; };
const missed = e => !!(e.sr && e.sr.miss), guarded = e => e.hitKind === 'block';
const tgt = e => missed(e) ? e.sr.px : e.dist; // (answered: it plays where it was, never after them)
const nowHit = (H, mf) => { let j = -1; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 1) j = i; return j; };
const pop = (e, x, y, R, col, dir, seed) => { if (missed(e) || !(e.hit > 0)) return; LT.burst(x, y, R * (guarded(e) ? .55 : 1), col, e.hit - 1, dir, seed); };
function rapidsFx(e, j, H, mf) { const a = mf - H[j].su, end = j === H.length - 1, u = j / Math.max(1, H.length - 1), g = guarded(e), T = tgt(e), X = Math.max(66, Math.min(T - (g ? 26 : 0), (H[j].a ? H[j].a[1] : 150) + 20)), oy = missed(e) ? 0 : Math.max(0, e.o.y), f = clamp((a - (end ? 10 : 5)) / (end ? 11 : 7), 0, 1);
  if (j === 0) { if (a < 12) { const q = clamp((a - 4) / 8, 0, 1); for (const [dx, y, W, tl] of [[-30, 30, 9, -14], [-8, 20, 13, 9], [16, 9, 10, -4]]) { ctx.save(); ctx.translate(X + dx - 62, y); ctx.rotate(tl * RAD); slash(0, 0, 74, 17, 80, -55, W * .6 * (g ? .8 : 1), 1, q); ctx.restore(); } } pop(e, X - 12, 22, 34, JD, 25, 1); return; }
  const tall = 118 * (1 + .35 * u) * (g ? .82 : 1), y = oy + 62 + tall * .08;
  if (end) { rake(X, y, 180, 40, false, 1, f); rake(X, y, 180, -40, true, 1, f, -1); if (a >= 0 && a < 14) LT.floor(X, 110, JD, a, 21); }
  else { const kind = j % 3; rake(X, y, tall, kind === 2 ? 26 : kind === 1 ? 14 : -20, kind === 1, 1, f, j % 2 ? -1 : 1); }
  pop(e, Math.min(X, T - 6), oy + 66, end ? 46 : 20 + u * 8, JD, j % 2 ? 30 : -30, j * 5); }
function floodFx(e, j, H, mf) { const a = mf - H[j].su, last = H.length - 1, end = j === last, g = guarded(e), T = tgt(e), reach = Math.min(Math.max(T - (g ? 22 : 0), 66), H[j].a ? H[j].a[1] + 20 : 150), oy = missed(e) ? 0 : Math.max(0, e.o.y);
  if (j === 0) { if (a < 12) skim(-60, reach + 18, 36, 1, clamp(1 - (a - 5) / 7, 0, 1)); pop(e, reach - 8, 22, 40, P, 30, 2); return; }
  const grow = 1 + j / last * .25, s = j % 2 ? -1 : 1, y = oy + 52 + rnd(j + 2) * 40, rx = 56 * grow;
  crest(Math.max(reach - rx + 6, e.J.head[0] + 6), y + s * 8, rx, 42 * grow, end ? 118 : s * 96, end ? -52 : -s * 46, (end ? 34 : 18) * grow * (g ? .8 : 1), clamp((a + 2) / 3, 0, 1), clamp((a - (end ? 6 : 3)) / (end ? 10 : 6), 0, 1));
  pop(e, Math.min(reach, T - 6), y, (end ? 54 : 30) * grow, P, -s * 25, j * 5); if (end) LT.floor(reach, 130, P, a, 17); }
/* air Lv2, Skipping Shell: tucked in, flat like a thrown stone at face height, back and forth through them */
const FACE = 117;
function shellX(e, H, mf) { const n = H.length, g = guarded(e), T = Math.max(66, tgt(e)), C = i => H[i].su - 1, at = i => g ? T - 48 : i % 2 ? T + 42 : T - 44, turn = i => g ? T - 116 : i % 2 ? T - 92 : T + 88;
  const K = [[C(0) - 5, 28], [C(0), at(0)]]; for (let i = 0; i < n - 2; i++) K.push([(C(i) + C(i + 1)) / 2, turn(i)], [C(i + 1), at(i + 1)]); K.push([C(n - 2) + 8, turn(n - 2)]);
  if (mf <= K[0][0]) return [K[0][1], 1]; for (let i = 1; i < K.length; i++) if (mf <= K[i][0]) { const u = (mf - K[i - 1][0]) / (K[i][0] - K[i - 1][0]); return [mix(K[i - 1][1], K[i][1], u), Math.sign(K[i][1] - K[i - 1][1]) || 1]; } return [K[K.length - 1][1], 1]; }
const skipper = (x, y, rot, al) => { ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, y); ctx.scale(1.12, .6); shellDisc(0, 0, 27, rot); ctx.restore(); };
/* one flat arc of water behind a blow */
const flatArc = (x, y, dir, age, al) => { if (age < 0 || age > 10) return; const k = clamp((age + 2) / 3, 0, 1), th = 1 - clamp((age - 3) / 7, 0, 1), q = []; for (let i = 0; i <= 18; i++) { const u = mix(clamp((age - 3) / 8, 0, .8), k, i / 18); q.push([x - dir * (1 - u) * 108 + dir * 14 * u, y - 7 + Math.sin(u * 3.14) * 10]); } water(q, u => 8 * th * Math.pow(u, .9) * (u > .9 ? (1 - u) / .1 * .6 + .4 : 1), al); };
function skipFx(e, H, mf) { const n = H.length, C = i => H[i].su - 1, al = missed(e) ? .45 : 1, g = guarded(e), T = Math.max(66, tgt(e)), out = C(n - 2) + 8, cL = C(n - 1);
  if (mf < C(0)) { const k = clamp(mf / (C(0) - 3), 0, 1); const x1 = mix(30, T + 110, eo(k)); if (mf > 1) { LK.stroke([[14, FACE], [mix(14, x1, .5), FACE], [x1, FACE]], u => .2 + .5 * u, [[1, P.core]]); } }
  else if (mf < C(0) + 8) { ctx.save(); ctx.globalAlpha *= al * (1 - (mf - C(0)) / 8); LK.stroke([[14, FACE], [T + 90, FACE]], u => .3 + 1.2 * Math.sin(u * 3.14), [[1, P.mid]]); ctx.restore(); }
  if (mf >= 6 && mf < out) { const q = shellX(e, H, mf), bob = mf > C(0) ? Math.abs(Math.sin((mf - C(0)) / 5 * 3.14)) * 7 : 0, k = ss((mf - 6) / Math.max(1, C(0) - 9)), y = mix(e.y + 56, FACE, k) + bob, x = mix(4, q[0], mf < C(0) - 5 ? k : 1);
    if (mf < C(0) - 5) { LT.glint(x + 34, y, 11, P, k * .8); }
    else { const d = q[1]; LK.stroke([[x - d * 92, y - 2], [x - d * 56, y - 1], [x - d * 24, y]], u => 5 * u * al, [[1, P.mid], [.4, P.core]]); }
    skipper(x, y, -mf * .8, al); }
  for (let i = 0; i < n - 1; i++) { const a = mf - C(i); if (a < 0 || a > 10) continue; const d = g || i % 2 === 0 ? 1 : -1, x = g ? T - 48 : i % 2 ? T + 42 : T - 44; flatArc(x, FACE, d, a, al); }
  const j = nowHit(H, mf); if (j >= 0 && j < n - 1) pop(e, T + (g ? -30 : j % 2 ? 20 : -20), FACE - 6, 23, P, j % 2 && !g ? 180 : 0, j * 7);
  const a = mf - cL; if (j === n - 1) { const x = T - 34, k = clamp((a + 2.4) / 3, 0, 1), q = clamp((a - 5) / 9, 0, 1); ctx.save(); ctx.globalAlpha *= al; LT.floor(x, 96, P, a + 3, 13); crest(x + 6, 4, 62, 54, 6, 102, 22, k, q); crest(x - 6, 4, 62, 54, 174, 78, 22, k, q); ctx.restore(); pop(e, T - 12, 46, 46, P, -70, 9); }
  else if (mf >= out && mf < cL) { sliver(24, 190, 1.57, 24, 3, P.mid); sliver(42, 182, 1.57, 18, 2.4, P.core); } }
/* air Lv3, Cloudburst Bowl: a rain cloud high over the mark, one column of water */
const CLOUD = 244;
const markX = (e, H, mf) => (e.sr && !e.sr.got ? e.sr.x : tgt(e)) - (e.f.animDX || 0) * e.d; // (he stands a little further back in the drawing)
function cloud(x, k, al, fr, flash) { if (k <= .02 || al <= .02) return; ctx.save(); ctx.globalAlpha *= al * k; const s = .55 + .45 * k, B = [[-58, -4, 30, 17], [-30, 8, 36, 24], [6, 13, 42, 28], [40, 5, 34, 21], [66, -5, 26, 14], [0, -7, 68, 16]];
  for (const [dx, dy, rx, ry] of B) LK.ell(x + dx * s + Math.sin(fr * .05 + dx) * 2, CLOUD + dy * s + 1.5, (rx + 2) * s, (ry + 2) * s, '#3d7580'); for (const [dx, dy, rx, ry] of B) LK.ell(x + dx * s + Math.sin(fr * .05 + dx) * 2, CLOUD + dy * s - 1, rx * s, ry * s, '#163440'); LK.ell(x, CLOUD - 12 * s, 54 * s, 7 * s, '#0d222c'); if (flash > 0) LT.orbL(x, CLOUD - 14, 60, P.halo, .7 * flash); ctx.restore(); }
/* where the water lands: the crown of their head, as low as they are bowed (the floor when they got out) */
const crown = e => { if (missed(e) || e.sr && !e.sr.got) return null; const o = e.o, J = o.lkJ || lkJ(o, o.pose, o.hipUp); return [(o.x - e.f.x - (e.f.animDX || 0)) * e.d + J.head[0] * o.facing * e.d, clamp(J.head[1] + 9 * (o.ch.scale || 1), 40, 180)]; };
/* the water breaking there: a low dome and soft drops curving off to both sides */
const spill = (x, y, a, sp, al) => { const t = clamp((a + 5) / 9, 0, 1), fade = clamp(1 - (a - 6) / 5, 0, 1) * al; if (fade <= .02) return; ctx.save(); ctx.globalAlpha *= fade;
  LT.orbL(x, y, 34 * sp, P.halo, .7); LK.ell(x, y, 25 * sp, 6 * sp, P.mid); LK.ell(x, y + 1.5, 15 * sp, 3.2 * sp, P.core);
  for (const d of [1, -1]) for (let i = 0; i < 2; i++) { const R = (48 + i * 30) * sp, up = (30 - i * 14) * sp, drop = (34 + i * 30) * sp, at = u => [x + d * (6 + R * u), y + up * 4 * u * (1 - u) - drop * u * u], u1 = t * (1 - i * .1), u0 = Math.max(0, u1 - .34), q = []; for (let n = 0; n <= 8; n++) q.push(at(mix(u0, u1, n / 8)));
    const W = (6.5 - i * 1.5) * sp; LK.stroke(q, v => W * Math.pow(v, 1.3), [[1.25, P.halo], [.75, P.mid]]); const h = q[q.length - 1]; LK.ell(h[0], h[1], W * .52, W * .52, P.mid); LK.ell(h[0], h[1] + W * .12, W * .24, W * .24, P.core); }
  ctx.restore(); };
function burstBg(e, H, mf) { const n = H.length, C = i => H[i].su - 1, X = markX(e, H, mf), k = clamp((mf - 1) / (C(0) - 3), 0, 1), cL = C(n - 1), fade = clamp(1 - (mf - cL - 12) / 14, 0, 1), al = missed(e) ? .45 : 1, j = nowHit(H, mf), fr = e.fr;
  if (mf <= 1) return; const cr = crown(e); { const g = cr && j >= 0 ? cr[0] : X; if (mf < C(0) - 1 || e.f.clX == null) e.f.clX = g; else e.f.clX += (g - e.f.clX) * .22; } const cX = e.f.clX; const lit = clamp(mf / 4, 0, 1) * fade;
  ctx.save(); ctx.translate(X, 2); ctx.globalAlpha *= lit; LK.ell(0, 0, 62, 10, '#e9fffa'); LK.ell(0, 0, 58.5, 8, k < 1 ? '#2aa99a' : '#1d8a85'); LK.ell(Math.sin(fr * .09) * 14, 1, 26, 2.6, '#7ff0e0'); ctx.restore();
  LT.add(.16 * k * fade, () => { LK.path([[X - 62, 2], [cX - 54, CLOUD - 8], [cX + 54, CLOUD - 8], [X + 62, 2]], true); ctx.fillStyle = P.halo; ctx.fill(); });
  if (j >= 0 && fade > 0) { const end = j === n - 1, a = mf - C(j), u = j / (n - 1), pulse = clamp(1 - a / 7, 0, 1), w = (end ? 92 * clamp(1 - (a - 8) / 12, .25, 1) : 16 + 46 * u) * (.75 + .25 * pulse), top = CLOUD - 10, rows = []; const C2 = crown(e), low = C2 ? C2[1] : 2, lx = cX, front = j === 0 ? mix(top, low, clamp((a + 1.5) / 1.5, 0, 1)) : low;
    for (let i = 0; i <= 14; i++) { const q = i / 14; rows.push([q, mix(top, front, q), lx]); }
    ctx.save(); ctx.globalAlpha *= al * fade; const sheet1 = (wd, col, aa) => { ctx.save(); ctx.globalAlpha *= aa; fill(rows.map(([q, y, X]) => [X - wd * (.55 + .45 * q) - Math.sin(y * .07 + fr * .9) * 2.5, y]).concat(rows.slice().reverse().map(([q, y, X]) => [X + wd * (.55 + .45 * q) + Math.sin(y * .06 + fr * .8 + 2) * 2.5, y])), col); ctx.restore(); };
    sheet1(w * .78, P.deep, .66); sheet1(w * .42, P.halo, .48);
    for (let i = 0; i < 7; i++) { const dx = (rnd(i + 3) - .5) * w, y = top - ((fr * 31 + i * 57) % Math.max(20, top - low)); const sx = lx + dx; LK.stroke([[sx, Math.min(top, y + 30)], [sx, Math.min(top, y + 14)], [sx, Math.max(low + 2, y - 4)]], v => 1.9 * v, [[1, i % 2 ? P.mid : P.core]]); }
    ctx.restore(); }
  cloud(cX, k, fade, fr, j >= 0 ? clamp(1 - (mf - C(j)) / 5, 0, 1) : 0); }
function burstFx(e, H, mf) { const n = H.length, C = i => H[i].su - 1, X = markX(e, H, mf), j = nowHit(H, mf), al = missed(e) ? .45 : 1, g = guarded(e), dish = dishTop(e.J);
  if (mf > 1 && mf < C(0)) { LT.glint(dish[0], dish[1] + 4, 13, P, clamp(mf / C(0), 0, 1)); return; }
  if (j < 0) return; const end = j === n - 1, a = mf - C(j);
  ctx.save(); ctx.globalAlpha *= al;
  if (end) { const k = clamp((a + 2.4) / 3, 0, 1), q = clamp((a - 7) / 11, 0, 1); LT.floor(X, 140, P, a + 3, 23); crest(X + 34, 4, 80, 58, 12, 100, 22, k, q); crest(X - 34, 4, 80, 58, 168, 80, 22, k, q); }
  ctx.restore();
  const c = crown(e); if (c) spill(c[0], c[1], end ? a * .7 : a, (end ? 1.3 : .8 + j * .02) * (g ? .65 : 1), 1);
  if (end && a > 14) { LK.ell(dish[0], dish[1] - 4, 11, 3.6, '#9fb2a4'); LK.ell(dish[0], dish[1] - 4.2, 8, 2.1, '#5d7166'); LK.line([[dish[0] - 3, dish[1] - 3], [dish[0], dish[1] - 5], [dish[0] + 2, dish[1] - 3.6]], .8, '#2c3a33');
    for (let i = 0; i < 2; i++) { const q = ((a - 14 + i * 9) % 18) / 18; LK.alpha((1 - q) * .8, () => sliver(e.J.h1[0] - 6 - q * 16, e.J.h1[1] + 6 - i * 9, 3.14, 8, 1.6, P.mid)); } } }
function superFx(e) { const m = e.mv, H = m.kHits || []; if (!H.length) return; const mf = e.f.mf, h = e.J.h1;
  if (m.id === 'kpLv2Air') return skipFx(e, H, mf);
  if (m.id === 'kpLv3Air') return burstFx(e, H, mf);
  const two = m.id === 'kpRapids', j = nowHit(H, mf), T = tgt(e);
  if (j < 0) { const k = clamp(mf / (H[0].su - 2), 0, 1); if (mf > 0) { const head = mix(48, Math.max(120, T + 62), Math.pow(k, 1.1));
        tongue(two ? -10 : -90, head, e.fr, 1); }
      LT.glint(h[0] + 4, h[1], 16, two ? JD : P, clamp((mf - H[0].su + 9) / 8, 0, 1)); return; }
  ctx.save(); if (missed(e)) ctx.globalAlpha *= .45; (two ? rapidsFx : floodFx)(e, j, H, mf); ctx.restore(); }
/* the giant wave: four dark bands, a few foam claws, a quiet edge; it stays behind them. k = risen, c = crashing */
const greatWave = (x, H, k, c, fr, al) => { if (k <= .04 || al <= .02) return; const h = H * k, W = H, sway = Math.sin(fr * .09) * 5;
  const outer = s => { const bx = x - W * .12, q = (u, v) => [bx + u * W * (.35 + .65 * s), v * h * s];
    const a = q(-1.05, 0), top = [bx + W * (.16 + c * .22) * s, h * s * (1.02 - c * .2) + sway * s], lip = [bx + W * (.66 + c * .2) * s, h * s * (.66 - c * .5) + sway * s];
    const up = bez([a, q(-.42, .08), [top[0] - W * .42 * s, top[1] - h * .02 * s], top], 18), over = bez([top, [top[0] + W * .3 * s, top[1] + h * .03 * s], [lip[0] + W * .12 * s, lip[1] + h * .24 * s], lip], 14), tube = bez([lip, [lip[0] - W * .08 * s, lip[1] + h * .2 * s], [bx + W * .12 * s, h * s * (.86 - c * .3)], [bx + W * .02 * s, h * s * (.52 - c * .2)]], 14), face = bez([tube[14], [bx - W * .08 * s, h * s * .22], [bx + W * .12 * s, h * s * .04], q(.62, 0)], 12); return { up, over, tube, face, lip }; };
  ctx.save(); ctx.globalAlpha *= al; const BAND = [[1, '#063a48', .9], [.8, '#08525e', .85], [.6, '#0b6670', .8], [.42, '#0f7c80', .75]];
  for (let n = 0; n < BAND.length; n++) { const [s, col, aa] = BAND[n], o = outer(s); ctx.save(); ctx.globalAlpha *= aa; fill(o.up.concat(o.over, o.tube, o.face), col); ctx.restore(); ctx.save(); ctx.globalAlpha *= n ? .4 : .75; LK.stroke(o.up.slice(6).concat(o.over.slice(1)), u => Math.sin(u * 3.14) * (n ? 1.6 : 2.6), [[1, P.mid]]); ctx.restore(); }
  const o = outer(1), edge = o.up.slice(12).concat(o.over.slice(1)); ctx.save(); ctx.globalAlpha *= .6;
  for (let i = 0; i < 6; i++) { const n = Math.floor(mix(.2, 1, i / 5) * (edge.length - 1)), q = edge[n], p0 = edge[Math.max(0, n - 1)], p1 = edge[Math.min(edge.length - 1, n + 1)], t = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), L = H * (.055 + .075 * (i / 5)) * k; claw(q[0], q[1], t + .8, L, -1); }
  ctx.restore(); ctx.restore(); };
function bg(e) {
  const f = e.f, m = e.mv;
  if (e.label === 'Shell Guard') { const k = eo(e.t / 4) * clamp((e.S + e.ac + 6 - e.t) / 6, 0, 1); LT.orbL(0, 40, 80, P.halo, .5 * k); whirl(0, 16, 62, 14, e.t * 15, k, 'back'); return; }
  if (!m || !e.sup) return; const H = m.kHits || []; if (!H.length) return; const id = m.id, n = H.length, last = H[n - 1].su, mf = f.mf, T = tgt(e), al = missed(e) ? .5 : 1, fade = clamp(1 - (mf - last - 10) / 16, 0, 1), rise = clamp(e.t / 8 + mf / 8, 0, 1);
  if (id === 'kpLv3Air') { LT.dim(.5 * rise * fade); return burstBg(e, H, mf); }
  if (id === 'kpLv2Air') { LT.dim(.45 * rise * fade); return; }
  if (id === 'kpRapids') { ctx.save(); ctx.globalAlpha = .55 * rise * fade; ctx.fillStyle = '#02100a'; ctx.fillRect(-1600, -200, 3200, 1500); ctx.restore(); if (mf >= H[0].su - 1) river(-230, Math.max(260, T + 150), e.fr, fade * al * clamp((mf - H[0].su + 5) / 5, 0, 1)); return; }
  LT.dim(.45 * rise * fade); if (mf < H[1].su - 6) return;
  const up = .2 + .8 * ss((mf - H[1].su + 6) / Math.max(1, last - H[1].su)), crash = ss((mf - last + 8) / 9);
  greatWave(clamp(T - 190, -20, 140) * crash - 6, 214, up, crash, e.fr, al * clamp(1 - (mf - last - 6) / 16, 0, 1));
}
LOOK.kappa.fx = fx; LOOK.kappa.bg = bg;
/* the body: webbed hands with three claws and toed feet on both sides, the one shell on his back, the dish */
const hand = (h, e, col, nail) => { const dx = h[0] - e[0], dy = h[1] - e[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, p = (a, r) => [h[0] + (ux * Math.cos(a) - uy * Math.sin(a)) * r, h[1] + (ux * Math.sin(a) + uy * Math.cos(a)) * r];
  fill([p(2.3, 4), p(.75, 9), p(.35, 6), p(0, 10), p(-.35, 6), p(-.75, 9), p(-2.3, 4)], col); dot(h, 5.2, col); for (const a of [-.75, 0, .75]) { const b = p(a, 8), c = p(a * 1.12, 15), s = [-(c[1] - b[1]) * .22, (c[0] - b[0]) * .22]; fill([[b[0] + s[0], b[1] + s[1]], c, [b[0] - s[0], b[1] - s[1]]], nail); } };
const toes = (f, col) => { for (const [x, y] of [[7, 3.5], [10.5, .5], [7.5, -2.5]]) { seg([f[0] + 1, f[1]], [f[0] + x, f[1] + y], 3.6, col); dot([f[0] + x, f[1] + y], 2.2, col); } };
DRAWERS.kappa = (J, C, o) => { const f = LKF_NOW, mine = f && f.key === 'kappa'; if (mine && f.kpHide) return; const td = J.td, fr = game.frame, flat = C === FLASH || C.skin === C.belly, nailB = flat ? C.claw : '#d6c99a', nail = flat ? C.claw : '#fbf0c4';
  shellSide(J, flat ? C.skin : null);
  const kq = mine ? f.pose : null, kh = kq && kq.kh != null ? kq.kh : null; if (kq && kq.nk) J = { ...J, head: [J.head[0] + kq.nk, J.head[1] - kq.nk * 0.2] }; // (1.8.8 movement: his neck shoots out and draws in; the face has its own tilt)
  seg(J.hip, J.k2, 10, C.skinB); seg(J.k2, J.f2, 9, C.skinB); foot(J.k2, J.f2, 9, 7, C.skinB); toes(J.f2, C.skinB);
  seg(J.sh, J.e2, 8, C.skinB); seg(J.e2, J.h2, 8, C.skinB); hand(J.h2, J.e2, C.skinB, nailB);
  seg(J.hip, J.sh, 28, C.skin); seg(mid(J.hip, J.sh, 0.1), mid(J.hip, J.sh, 0.9), 18, C.belly);
  if (!flat) { const n = [td[1], -td[0]], q = (u, b) => { const m = mid(J.hip, J.sh, u); return [m[0] - n[0] * b, m[1] - n[1] * b]; }; for (const [a, b] of [[1.08, .84], [-.08, .16]]) LK.stroke([q(a, 6), q((a + b) / 2, 13), q(b, 12)], u => .6 + Math.sin(u * 3.14) * 2.2, [[1, SH.rim]]); } // (the lip of the shell over shoulder and hip: worn, not glued)
  seg(J.hip, J.k1, 10, C.skin); seg(J.k1, J.f1, 9, C.skin); foot(J.k1, J.f1, 9.5, 7, C.skin); toes(J.f1, C.skin);
  seg(J.sh, J.head, 9, C.skin);
  ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(kh != null ? -kh * RAD : -Math.atan2(td[0], td[1])); ctx.scale(typeof KP_PEEK !== 'undefined' && KP_PEEK ? -1.15 : 1.15, 1.15);
  dot([0, 2], 15, C.skin);
  ctx.fillStyle = C.beak; ctx.beginPath(); ctx.moveTo(10, 2); ctx.quadraticCurveTo(22, 0, 20, -4); ctx.quadraticCurveTo(14, -6, 9, -3); ctx.closePath(); ctx.fill();
  const grin = !flat && mine && f.state === 'win' && f.st >= 100;
  if (grin) { LK.stroke([[1.5, 4.5], [5.5, 9], [10, 4.5]], u => .7 + Math.sin(u * 3.14) * 1.2, [[1, '#10231a']]); fill([[9, -3], [13, -5.4], [18.5, -4.6], [15.5, -9.5], [11.5, -8.6]], '#3a1a20'); dot([3, -2], 2.6, 'rgba(255,140,160,.6)'); }
  else { dot([5.5, 6], 6, flat ? C.skin : '#ffffff'); }
  if (!flat && !grin) { dot([7, 5.6], 3.8, '#1a1a1a'); dot([8.2, 7.2], 1.5, '#ffffff'); dot([6.2, 4.2], 0.8, '#ffffff'); dot([3, -2], 2.6, 'rgba(255,140,160,.6)'); }
  for (let i = 0; i < 7; i++) { const x = -11 + i * 3.4; fill([[x - 2, 13], [x, 18 + (i % 2) * 2], [x + 2, 13]], C.hair); }
  if (!o.plateOut) { const v = mine ? clamp((f.vx || 0) * f.facing, -5, 5) : 0, s = Math.sin(fr * .16) * 1.3 + v * .35; ctx.translate(-1, 17); if (kh != null) ctx.rotate(kh * RAD); // (whatever the head does, the water in the dish stays level)
    LK.ell(0, 0, 12, 4.2, flat ? C.plate : '#b9d8d0'); LK.ell(0, .5, 9.6, 2.8, flat ? C.water : P.deep);
    if (!flat) { LT.orbL(0, 2, 15, P.halo, .35); LK.stroke([[-9, 1 - s], [-3, 2.4 + s * .4], [3, 1.6 - s * .4], [9, 1 + s]], u => .4 + Math.sin(u * 3.14) * 1.9, [[1, P.mid], [.5, P.core]]);
      if (mine && f.kAwake > 0) { const al = Math.min(1, f.kAwake / 40), q = (fr % 46) / 46; ctx.save(); ctx.globalAlpha *= al; LT.orbL(0, 3, 21 + Math.sin(fr * .09) * 2, P.halo, .65); LK.stroke(LK.arc(0, .5, 11, 6 + Math.sin(fr * .13), 8, 172, 14), u => .5 + Math.sin(u * 3.14) * 1.7, [[1.4, P.mid], [.7, P.core]]); LT.star4(-4 + Math.sin(fr * .05) * 3, 5.4, 3.5 + 1.5 * Math.sin(fr * .2), 0, P.core, .14);
        LK.stroke([[-10, 1.5], [-13.5, -1], [-14.5, -5 - q * 4]], u => 1.7 * (1 - u * .6), [[1, P.mid], [.45, P.core]]); if (q > .35) sliver(-14.6, -8 - (q - .35) * 30, -1.57, 7 * (1 - q), 1.8, P.core); ctx.restore(); }
      const hurt = mine && (f.state === 'hitstun' || f.state === 'blockstun'), t = mine && f.state === 'attack' ? f.mf : hurt ? f.st : 99; if (t < 12) for (let i = 0; i < 2; i++) sliver(-12 - t * (2 + i), 6 + t * (1.6 - i) - t * t * .14, 2.6 + t * .1, 10 * (1 - t / 12), 2); } }
  ctx.restore();
  seg(J.sh, J.e1, 8, C.skin); seg(J.e1, J.h1, 8, C.skin); hand(J.h1, J.e1, C.skin, nail); };
/* guard and crouch: forearms crossed with the claws up; a frog squat with both hands down */
{ const base = LOOK.kappa.pose; LOOK.kappa.pose = (e, p) => { const q = base(e, p), f = e.f, st = e.state; if (e.mv || f.y > 0) return q; const g = st === 'guard' || st === 'blockstun', low = st === 'crouch' || (st === 'blockstun' && f.cguard) || (g && (f.crouchHeld || f.hfCrouchT != null)); if (!g && !low) return q;
    const k = eo((e.st + 2) / 4), ARMS = { a1u: 52, a1l: 158, a2u: 78, a2l: 136 }, cover = g || f.backHeld; // (crouching with back held is the low guard)
    if (!low) return lerpP(p, P0(-10, ARMS, [62, -4, -56, -8], -6), k);
    if (cover) return lerpP(p, P0(30, ARMS, [96, -30, -52, -66], -34), k);
    return lerpP(p, P0(44, { a1u: 30, a1l: 8, a2u: 8, a2l: -6 }, [104, -26, -60, -64], -28), k); }; }
/* his water shots and bubbles, in light */
{ const base = pjDraw; pjDraw = function (p) { if (!p.owner || p.owner.key !== 'kappa' || !(p.type === 'water' || p.type === 'bubble')) return base.apply(this, arguments);
    ctx.save(); ctx.lineCap = 'round'; ctx.translate(p.x, GROUND - p.y); ctx.scale(1, -1);
    if (p.type === 'bubble') { LT.orbL(0, 0, 30, P.halo, .7); LK.stroke(LK.arc(0, 0, 18, 18, game.frame * 9, game.frame * 9 + 300, 24), u => u * 4, [[1, P.mid], [.4, P.core]]); LK.stroke(LK.arc(0, 0, 12, 12, 100, 165, 8), u => Math.sin(u * 3.14) * 2, [[1, P.core]]); }
    else { const a = Math.atan2(p.vy || 0, p.vx || 1); ctx.rotate(a); LT.lance(-52, 0, 12, 0, 24, P, 1, 0); claw(6, 5, 2.4, 16, -1); claw(6, -5, -2.4, 16, 1); } ctx.restore(); }; }
/* ---------- Round 3: High Tide as his own water, and the polite bow ---------- */
{ const Q = (t, a1u, a1l, a2u, a2l, l, hd = 0) => LK.P(t, a1u, a1l, a2u, a2l, l[0], l[1], l[2], l[3], { hd });
const SQ = [86, -18, -44, -92], WIDE = [44, 2, -40, -18], STR = [12, 4, -12, -4], HALF = [46, -14, -34, -52];
const SCOOP = Q(46, 36, 50, 22, 44, SQ, -8), LIFT = Q(8, 98, 134, 82, 126, HALF, 4), POUR = Q(-4, 114, 164, 106, 156, WIDE, -4), COIL = Q(26, 18, 96, -30, 80, SQ, 8), PROUD = Q(-10, 62, 84, -58, -36, WIDE, -2);
const NEAT = Q(2, 6, 12, -4, 4, STR), BOW = Q(70, 2, 8, -6, 2, STR, 4), OOPS = Q(62, 34, 96, -40, -10, [30, -6, -20, -34], 30), CATCH = Q(52, 50, 82, 36, 76, HALF, -14), BACK = Q(-2, 114, 162, 106, 154, STR, -6), TADA = Q(-9, 78, 122, -34, 58, [34, 4, -30, -8], -4);
{ const base = LOOK.kappa.pose; LOOK.kappa.pose = (e, p) => { const q = base(e, p), f = e.f;
  if (e.id === 'specPower') { const t = f.mf; return LK.keys([[0, p], [8, SCOOP], [17, SCOOP], [24, LIFT], [30, POUR], [39, POUR], [45, COIL], [47, COIL], [50, PROUD], [62, PROUD], [70, p]], t); }
  if (e.state === 'win') { const t = e.st, b = t > 130 ? Math.sin((t - 130) * .07) * 1.6 : 0;
    const k = LK.keys([[0, p], [12, NEAT], [18, NEAT], [32, BOW], [46, BOW], [50, OOPS], [54, OOPS], [61, CATCH], [76, CATCH], [86, LIFT], [93, BACK], [99, BACK], [105, TADA], [170, TADA]], t); return b ? { ...k, t: k.t + b * .5, a1l: k.a1l + b * 2 } : k; }
  return q; }; }
const dishXY = J => { const dx = J.sh[0] - J.hip[0], dy = J.sh[1] - J.hip[1], L = Math.hypot(dx, dy) || 1; return [J.head[0] + dx / L * 22, J.head[1] + dy / L * 22]; };
const cup = J => [(J.h1[0] + J.h2[0]) / 2, (J.h1[1] + J.h2[1]) / 2];
/* a pouring rope of water from a to b, bulging up by h; k0..k1 = the part that has left and not yet arrived */
const pour = (a, b, h, W, fr, k0 = 0, k1 = 1) => { if (k1 - k0 < .06) return; const pts = []; for (let i = 0; i <= 18; i++) { const u = mix(k0, k1, i / 18), m = 1 - u; pts.push([m * m * a[0] + 2 * m * u * (a[0] + b[0]) / 2 + u * u * b[0] + Math.sin(u * 14 - fr * .9) * 1.3, m * m * a[1] + 2 * m * u * (Math.max(a[1], b[1]) + h) + u * u * b[1]]); } water(pts, u => W * (.55 + .45 * Math.sin(u * 3.14)) * (u > .9 ? .6 : 1)); };
/* the water held in his two hands */
const held = (x, y, r, fr) => { if (r < 2) return; LT.orbL(x, y, r * 2.2, P.halo, .65); water(LK.arc(x, y + r * .35, r * 1.25, r * .85, 190, 350, 14), u => r * .42 * Math.sin(u * 3.14)); LK.stroke([[x - r, y + r * .3], [x, y + r * .5 + Math.sin(fr * .5) * 1.5], [x + r, y + r * .3]], u => .3 + Math.sin(u * 3.14) * 2, [[1.4, P.mid], [.7, P.core]]); };
/* the crown: tapered tongues thrown up from the rim of the dish, never down over his face. a = frames since it burst */
const crown = (x, y, a, S) => { if (a < 0 || a > 15) return; const g = eo((a + 1) / 3), th = clamp(1 - (a - 5) / 9, 0, 1); if (th <= 0) return; LT.orbL(x, y + 8, S * 1.5, P.halo, .7 * th); if (a < 3) LT.star4(x, y + 6, S * (1.3 - a * .25), .3, P.core, .1);
  for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1, H = S * (1 - .32 * Math.abs(u) + (i % 2) * .22) * g, W = S * .95 * g, x0 = x + u * 9, pts = bez([[x0, y], [x0 + u * W * .25, y + H * .8], [x0 + u * W * .75, y + H * 1.2], [x0 + u * W * 1.15, y + H * (.8 - .25 * Math.abs(u)) - a * a * .12]], 14), from = Math.floor(clamp((a - 5) / 10, 0, .8) * 14);
    const q = pts.slice(from); water(q, v => S * .14 * th * Math.pow(Math.sin(Math.min(.98, v * .85 + .1) * 3.14), .8) * (v > .85 ? .6 : 1)); const t = pts[14]; sliver(t[0] + u * a, t[1] + 4 + a * (1.2 - Math.abs(u)) - a * a * .1, 1.57 - u * .9, 11 * th, 2.6 * th, P.core); } };
/* the thin sheet lying on the floor round his feet (about 120 px each side), with moving light lines */
const sheet = (w, al, fr) => { if (w < 6 || al <= .02) return; ctx.save(); ctx.globalAlpha *= al;
  const top = [], n = 20; for (let i = 0; i <= n; i++) { const u = i / n * 2 - 1; top.push([u * w, Math.pow(1 - u * u, .35) * (8 + Math.sin(u * 9 - fr * .11) * 1.6)]); }
  ctx.save(); ctx.globalAlpha *= .3; fill(top.concat([[w * .7, -4], [-w * .7, -4]]), P.halo); ctx.restore();
  LK.stroke(top, u => .2 + Math.sin(u * 3.14) * 1.2, [[1, P.mid]]);
  for (let i = 0; i < 3; i++) { const L = w * (.34 - i * .06), span = w * 2 - L, c = -w + L / 2 + span * (.5 + .5 * Math.sin(fr * (.021 + i * .007) + i * 2.3)), y = [4.5, 1, -2][i], pts = []; for (let k = 0; k <= 8; k++) { const X = c - L / 2 + L * k / 8; pts.push([X, y + Math.sin(X * .06 - fr * .13 + i) * .9]); } LK.stroke(pts, u => .1 + Math.sin(u * 3.14) * (1.7 - i * .35), [[1, i === 1 ? P.mid : P.core]]); }
  ctx.restore(); };
/* a drop of light falling from a claw */
const drip = (h, fr, off, al) => { const q = ((fr + off) % 38) / 38; ctx.save(); ctx.globalAlpha *= al; LT.orbL(h[0], h[1], 11, P.halo, .7); LT.star4(h[0] + 4, h[1] - 3, 3 + Math.sin((fr + off) * .25), .4, P.core, .14); if (q > .2) { const y = h[1] - 6 - Math.pow((q - .2) / .8, 2) * Math.min(62, h[1] - 8); if (y > 6) sliver(h[0] + 3, y, 1.57, 5 + q * 7, 2, P.core); } ctx.restore(); };
{ const base = LOOK.kappa.fx; LOOK.kappa.fx = e => { const f = e.f, fr = e.fr, J = e.J;
  if (f.kpAwakeAt == null || !e.awake) f.kpAwakeAt = e.awake ? fr : null;
  if (e.awake) { const al = clamp(f.kAwake / 40, 0, 1); sheet(120 * eo((fr - f.kpAwakeAt + 2) / 10), al, fr); }
  base(e);
  if (e.awake && !e.sup && !['down', 'getup'].includes(e.state)) { const al = clamp(f.kAwake / 40, 0, 1); drip(J.h1, fr, 0, al); drip(J.h2, fr, 19, al * .8); }
  if (e.id === 'specPower') { const t = f.mf, c = cup(J), d = dishXY(J);
    if (t >= 3 && t < 19) { for (let i = 0; i < 6; i++) { const q = ((t * .09 + i / 6) % 1), sx = c[0] + (i % 2 ? 1 : -1) * (30 + i * 13), x = mix(sx, c[0], q), y = mix(2, c[1], q * q), x2 = mix(sx, c[0], Math.max(0, q - .25)), y2 = mix(2, c[1], Math.pow(Math.max(0, q - .25), 2)); LK.stroke([[x2, y2], [(x + x2) / 2, (y + y2) / 2 - 2], [x, y]], u => 2.6 * Math.pow(u, .8), [[1.5, P.mid], [.8, P.core]]); } }
    if (t >= 6 && t < 30) held(c[0], c[1] + 3, 11 * eo((t - 6) / 10), fr);
    if (t >= 28 && t < 43) { const top = [c[0], c[1] + 4]; pour(top, [d[0], d[1] + 3], 8, 7, fr, clamp((t - 37) / 6, 0, .9), eo((t - 27) / 4)); if (t < 36) held(top[0], top[1], 10 * (1 - (t - 28) / 9), fr); }
    if (t >= 32 && t < 48) { const k = clamp((t - 32) / 12, 0, 1); LT.glint(d[0], d[1] + 5, 14, P, k); held(d[0], d[1] + 3, 7 + 5 * k, fr); }
    if (t >= 48) { crown(d[0], d[1] + 2, t - 48, 46); LT.floor(0, 66, P, t - 48, 31); } }
  if (e.state === 'win') { const t = e.st, c = cup(J), d = dishXY(J), lip = [d[0] + 10, d[1] - 4];
    if (t >= 36 && t < 61) { const k1 = eo((t - 36) / 16), end = [lip[0] + 20, mix(Math.max(10, lip[1] - 75), c[1], ss((t - 52) / 9))]; if (t >= 52) end[0] = mix(end[0], c[0], ss((t - 52) / 9)); pour(lip, end, 5, 5.5, fr, clamp((t - 50) / 14, 0, .7), k1); sliver(end[0] + 6, end[1] - 4, -1.3, 8, 2, P.core); }
    if (t >= 58 && t < 90) { held(c[0], c[1] + 4, 12 * eo((t - 56) / 6), fr); if (t < 68) LT.burst(c[0], c[1] + 6, 16, P, t - 60, 90, 3); }
    if (t >= 90 && t < 101) pour([c[0], c[1] + 4], [d[0], d[1] + 3], 8, 6.5, fr, clamp((t - 95) / 6, 0, .9), eo((t - 89) / 4));
    if (t >= 104) { crown(d[0], d[1] + 2, t - 104, 34); if (t >= 112) { drip(J.h1, fr, 0, clamp((t - 112) / 10, 0, 1)); if (!e.awake) { LT.orbL(d[0], d[1], 17, P.halo, .5); LT.star4(d[0] - 3, d[1] + 3, 3 + 2 * Math.sin(t * .13), 0, P.core, .13); } } } } }; }
/* the base game's gathering dots and pillar are not drawn */
{ const base = specPowerMove; specPowerMove = function () { const mv = base.apply(this, arguments), of = mv.onFrame; mv.onFrame = function (f) { const n = parts.length, r = of.apply(this, arguments); if (f.key === 'kappa') { if (parts.length > n) parts.length = n; f.kpCols = []; } return r; }; return mv; }; }
{ const base = floodTick; floodTick = function () { const tide = game.flood && game.flood.tide, n = parts.length, r = base.apply(this, arguments); if (tide && parts.length > n) parts.length = n; return r; }; }
/* the flat column of light and its rings (spec-fx) and the old win dots, pillars and bubbles: not for him */
/* (the game's own 'tell' shape would hold one stiff pose over the whole gathering: off for his power-up only) */
{ const base = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'kappa' || f.state !== 'attack' || !f.move || !f.move.kPower || typeof TELL_ON === 'undefined') return base.apply(this, arguments); const k = TELL_ON; TELL_ON = false; try { return base.apply(this, arguments); } finally { TELL_ON = k; } }; }
{ const b1 = winFX; winFX = function (f) { if (f.key !== 'kappa') return b1.apply(this, arguments); }; const b2 = drawWinFX; drawWinFX = function (f) { if (f.key !== 'kappa') return b2.apply(this, arguments); }; }
/* the tide no longer paints the whole stage: only a slim draining bar under the timer stays */
{ const base = drawFlood; drawFlood = function () { const fl = game.flood; if (!fl || !fl.tide) return base.apply(this, arguments); if (fl.t <= 0) return; const k = clamp(fl.t / FLOOD_T, 0, 1); ctx.save(); ctx.fillStyle = 'rgba(8,24,30,.6)'; ctx.fillRect(W / 2 - 61, 99, 122, 5); ctx.fillStyle = P.mid; ctx.fillRect(W / 2 - 60, 100, 120 * k, 3); ctx.restore(); }; }
/* and the old wire ring round his feet goes */
{ const base = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'kappa' || !(f.kAwake > 0)) return base.apply(this, arguments);
    const own = Object.prototype.hasOwnProperty.call(ctx, 'ellipse'), e0 = ctx.ellipse, s = f.ch.scale;
    ctx.ellipse = function (x, y, rx, ry, ...r) { if (Math.abs(ry - 8 * s) < .5 && rx > 40 * s && rx < 62 * s) return; return e0.call(this, x, y, rx, ry, ...r); };
    try { return base.apply(this, arguments); } finally { if (own) ctx.ellipse = e0; else delete ctx.ellipse; } }; }
}
/* ---------- Round 4: the bodies of the supers ---------- */
{ const Q = (t, a1u, a1l, a2u, a2l, l, hd = 0) => LK.P(t, a1u, a1l, a2u, a2l, l[0], l[1], l[2], l[3], { hd });
const TUCK = Q(78, 22, 148, 8, 140, [118, -58, 96, -80], 34), UPUP = Q(-12, 152, 176, 134, 166, [86, -30, 30, -70], -8), STOMP = Q(14, 66, 30, -70, -40, [34, 8, -30, -16], 4);
const AIM = Q(30, 34, 80, -20, 40, [70, -26, -40, -84], -10), TIP = Q(56, 4, 16, -14, 4, [24, 2, -20, -10], 6), TIP2 = Q(66, -6, 4, -24, -8, [34, -6, -28, -18], 8);
const FAN = Q(8, 74, 138, -36, -12, [30, -8, -24, -14], -10), FAN2 = Q(2, 52, 104, -44, -22, [30, -8, -24, -14], -4), OFF = Q(52, 112, 70, -96, -50, [52, -4, -6, -28], 20), OFF2 = Q(36, 80, 130, -60, -110, [40, 10, -32, -52], -6);
const base = LOOK.kappa.pose; LOOK.kappa.pose = (e, p) => { let q = base(e, p) || p; const f = e.f, m = e.mv; if (!m || !e.sup) return q; const H = m.kHits || []; if (!H.length) return q;
  const mf = f.mf, n = H.length, C = i => H[i].su - 1, cL = C(n - 1), miss = !!(e.sr && e.sr.miss), down = (z, g) => { if (f.y > 0) z = { ...z, hu: hipFor(z) - f.y * clamp(g, 0, 1) }; return z; };
  const off = () => { const w = (Math.sin((mf - cL) * .28) + 1) / 2; return lerpP(OFF, OFF2, w); };
  if (m.id === 'kpLv2Air') { const out = C(n - 2) + 8; f.kpHide = mf >= 6 && mf < out;
    if (mf <= 0) return q; if (mf < out) return lerpP(q, TUCK, ss(mf / 5));
    if (mf < cL - 2) return down(UPUP, 0); if (mf < cL + 14) return down(STOMP, eo((mf - cL + 3) / 3)); return miss ? down(off(), 1) : down(lerpP(STOMP, PROUD4, ss((mf - cL - 14) / 8)), 1); }
  if (m.id === 'kpLv3Air') { f.kpHide = false; if (mf <= 0) return q; const g = ss((mf - 4) / 12);
    if (mf < C(0)) return down(mf < 10 ? lerpP(q, AIM, ss(mf / 10)) : lerpP(AIM, TIP, ss((mf - 10) / 8)), g);
    if (mf < cL) { const j = nowHit4(H, mf), a = mf - C(j); return down(lerpP(TIP2, TIP, ss(a / 7)), 1); }
    if (mf < cL + 15) return down(lerpP(TIP2, AIM, ss((mf - cL - 7) / 7)), 1);
    const w = (Math.sin((mf - cL - 15) * .55) + 1) / 2, sway = Math.sin((mf - cL) * .2) * (miss ? 16 : 9), z = lerpP(FAN, FAN2, w); return down({ ...z, t: z.t + sway }, mf > cL + 24 ? 1 - (mf - cL - 24) / 10 : 1); }
  if (miss && mf > cL + 8) return off();
  return q; };
const PROUD4 = Q(-8, 58, 80, -52, -30, [34, 4, -30, -10], -4);
const nowHit4 = (H, mf) => { let j = 0; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 1) j = i; return j; }; }
/* the game's own drops and slashes are not drawn over his supers (drawing only) */
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!mv || !f || f.key !== 'kappa' || !['kpRapids', 'kpGreatFlood', 'kpLv2Air', 'kpLv3Air'].includes(id)) return mv; const of = mv.onFrame; if (of) mv.onFrame = function () { const n = parts.length, r = of.apply(this, arguments); if (parts.length > n) parts.length = n; if (id === 'kpLv3Air') { const g = arguments[2]; f.animDX = -(f.kDir || f.facing) * 46 * clamp((g - 1) / 14, 0, 1) * clamp((mv.startup + mv.active + mv.recovery - g) / 10, 0, 1); } return r; }; return mv; }; }
{ const base = drawSpecSuperBG; drawSpecSuperBG = function () {
  const held = fighters.filter(f => f.key === 'kappa' && f.kSupT > 0).map(f => [f, f.kSupT]); for (const [f] of held) f.kSupT = 0;
  base.apply(this, arguments);
  for (const [f, v] of held) { f.kSupT = v; ctx.save(); ctx.fillStyle = `rgba(6,4,14,${.42 * Math.min(1, v / 10)})`; ctx.fillRect(-30, -30, W + 60, H + 60); ctx.restore(); } }; }
})();
