'use strict';
/* Kuro — INK: fat tapered brush slashes (vermilion edge, pale rim, drips), solid ink zodiac animals, a red scarf that is a second character. */
{
const INK = '#0c0812', VER = '#ff4527', PALE = '#f6ead9', SCARF = '#e3262f', SCARFD = '#8c0f24', VIO = '#2a0f4e', VIOR = '#a97bff';
const { clamp, mix, eo, ss, back, rnd, P, lerpP } = LK;
/* ---- brush ---- */
// a brush stroke along pts (tail -> head): wide W, pale rim, vermilion edge on one side, ink body, dry bristles at the tail, drips
const brush = (pts, W, o = {}) => {
  if (pts.length < 2 || W <= 0.5) return; const rim = o.rim || PALE, ver = o.ver || VER, ink = o.ink || INK;
  const w = o.w || (u => W * Math.pow(Math.sin(Math.PI * clamp(u * 0.82 + 0.02, 0, 1)), 0.75));
  const n = pts.length, N = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; });
  LK.stroke(pts, w, [[1, rim, 3.6]]);
  LK.stroke(pts, w, [[1, ver, 1.6]]);
  LK.stroke(pts.map((p, i) => { const k = w(i / (n - 1)) * 0.22 * (o.side || 1); return [p[0] + N[i][0] * k, p[1] + N[i][1] * k]; }), w, [[0.8, ink]]);
  if (!o.dry) for (const s of [-0.55, 0.6]) { const m = Math.max(3, n * 0.55 | 0); LK.line(pts.slice(0, m).map((p, i) => { const k = W * s * (1.25 - i / m * 0.6); return [p[0] + N[i][0] * k, p[1] + N[i][1] * k]; }), 2.4, ink); }
  for (let d = 0; d < (o.drip || 0); d++) { const i = 1 + Math.floor(rnd(d + (o.seed || 3)) * (n - 2)), p = pts[i], h = w(i / (n - 1)), len = 6 + rnd(d * 7 + 2) * 16 + (o.age || 0) * 1.2;
    drop(p[0], p[1] - h * 0.7, len, 2.4 + rnd(d + 9) * 2); }
};
const drop = (x, y, len, r) => { LK.poly([[x - 1.4, y], [x + 1.4, y], [x + r * 0.45, y - len], [x - r * 0.45, y - len]], INK); LK.disc(x, y - len, r, INK, VER, 1.1); };
// an ink blot: spiky, with flung dots
const splat = (x, y, r, seed, col = INK, edge = VER) => { const pts = []; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, q = r * (i % 2 ? 0.55 + rnd(seed + i) * 0.2 : 0.8 + rnd(seed + i * 3) * 0.75); pts.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
  LK.poly(pts, col, PALE, 3); LK.poly(pts, null, edge, 1.6); LK.poly(pts, col);
  for (let i = 0; i < 6; i++) { const a = rnd(seed + i * 11) * 6.283, q = r * (1.55 + rnd(seed + i * 5) * 0.8); LK.disc(x + Math.cos(a) * q, y + Math.sin(a) * q, 2 + rnd(seed + i) * r * 0.13, col, edge, 1.2); } };
const A = (x, y, rx, ry, a0, a1) => LK.arc(x, y, rx, ry, a0, a1, 16);
const bez = (a, b, c, n = 14) => { const r = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; r.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]); } return r; };
// only the part of a stroke that has been painted (k head) and not yet dried away (k0 tail)
const part = (pts, k0, k) => { const n = pts.length - 1, a = Math.floor(clamp(k0, 0, 0.8) * n), b = Math.max(a + 2, Math.ceil(clamp(k, 0, 1) * n)); return pts.slice(a, b + 1); };

/* ---- one shape per move. c = { x0, x1, y, y0, y1 (the live box), tx, ty (the striking joint), g (painted 0..1), t0 (dried), age, J, gy (floor) } ---- */
const S = (c, pts, W, o) => brush(part(pts, c.t0, c.g), W, { age: c.age, ...(o || {}), ...(c.age > 9 ? { drip: 0 } : {}) });
const FX = {
  // normals
  rat: c => { S(c, bez([c.tx - 46, c.ty - 6], [c.tx - 4, c.ty + 9], [c.x1 + 12, c.ty]), 9, { drip: 1 }); LK.disc(c.x1 + 16, c.ty + 9, 3.4 * c.g, INK, VER); },
  tiger: c => { for (let i = 0; i < 3; i++) { const d = (i - 1) * 19; S(c, bez([c.tx - 44 - d * 0.6, c.ty + 40 + d * 0.8], [c.tx + 2 - d * 0.5, c.ty + 22 + d], [c.x1 + 2 - d * 0.6, c.ty - 24 + d * 0.8]), 8.5 - Math.abs(i - 1) * 1.5, { drip: i === 0 ? 2 : 0, seed: i, dry: 1 }); } },
  boar: c => { S(c, bez([c.tx - 38, c.ty + 46], [c.x1 - 8, c.ty + 40], [c.x1, c.ty]), 14, { drip: 2 }); if (c.g > 0.8) splat(c.x1 + 2, c.ty, 14 * (1 - c.t0 * 0.6), 4); },
  horse: c => { S(c, A(c.tx - 40, c.ty - 34, Math.max(50, c.x1 - c.tx + 46), 58, -38, 108), 18, { drip: 3 }); },
  fang: c => { const p = []; for (let i = 0; i <= 18; i++) { const u = i / 18; p.push([mix(c.tx - 70, c.x1 - 4, u), c.ty + Math.sin(u * 9.4) * 9 * (1 - u)]); } S(c, p, 9, { drip: 1 });
    if (c.g > 0.7) for (const s of [1, -1]) LK.poly([[c.x1 - 10, c.ty + s * 12], [c.x1 + 16, c.ty + s * 2], [c.x1 - 3, c.ty + s * 3]], PALE, INK, 2); },
  horns: c => { for (const [d, W] of [[0, 14], [-24, 10]]) S(c, bez([c.tx - 30 + d, c.ty - 76], [c.x1 + 26 + d, c.ty - 44], [c.x1 - 8 + d * 0.5, c.ty + 30 + d * 0.4]), W, { drip: d ? 0 : 3 }); },
  jaws: c => { const x = c.x1 - 14, y = c.ty + 6; for (const s of [1, -1]) { S(c, bez([x - 30, y + s * 6], [x - 4, y + s * 34], [x + 26, y + s * 7]), 8, { dry: 1 });
      if (c.g > 0.6) for (let i = 0; i < 3; i++) { const q = x - 8 + i * 11; LK.poly([[q - 4, y + s * 17], [q + 4, y + s * 17], [q + 1, y + s * 5]], PALE, INK, 1.5); } } },
  tail: c => { S(c, bez([c.tx - 88, c.ty + 30], [c.x1 - 36, c.gy - 8], [c.x1 + 8, c.gy + 12]).concat(bez([c.x1 + 8, c.gy + 12], [c.x1 + 26, c.gy + 24], [c.x1 + 2, c.gy + 30], 6).slice(1)), 12, { drip: 0 }); },
  monkey: c => S(c, A(c.tx - 16, c.ty, 30, 26, 130, -55), 9, { drip: 1 }),
  bird: c => { for (let i = 0; i < 3; i++) S(c, bez([c.tx - 52 + i * 6, c.ty + 34 - i * 8], [c.tx - 8, c.ty + 26 - i * 14], [c.x1 + 12 - i * 9, c.ty + 2 - i * 13]), 7.5 - i, { dry: i > 0 }); },
  dart: c => { S(c, bez([c.tx - 62, c.ty + 38], [c.tx - 14, c.ty + 6], [c.x1 + 10, c.ty - 6]), 10, { drip: 1 }); },
  hoofdrop: c => S(c, A(c.tx - 26, c.ty + 16, 46, 52, 100, -70), 14, { drip: 2 }),
  // techniques
  serpent: c => { const x = c.J.sh[0], p = []; for (let i = 0; i <= 22; i++) { const u = i / 22; p.push([mix(x - 130, c.x1 + 10, u), c.gy + 24 + Math.sin(u * 11 - c.age * 0.5) * 16 * (1 - u) + Math.pow(u, 3) * (c.ty - c.gy - 24)]); } S(c, p, 16, { drip: 3 }); },
  cross: c => { const x = (c.x0 + c.x1) / 2 - 8, y = c.y; S(c, bez([x - 52, y + 50], [x, y + 9], [x + 46, y - 44]), 13, { drip: 2 }); if (c.age > 2) S(c, bez([x - 48, y - 40], [x + 5, y - 2], [x + 50, y + 46]), 13, { drip: 2, seed: 8, side: -1 }); },
  stampede: c => { const x = c.x1, y = Math.max(c.ty, c.gy + 58); // speed bristles that thin away behind a horn-shaped head
    for (const [d, len, W] of [[0, 130, 15], [25, 90, 5], [-24, 70, 5]]) S(c, bez([x - len, y + d], [x - len * 0.4, y + d * 1.2], [x + 6 - Math.abs(d) * 0.7, y + d * 0.3]), W, { w: u => 1 + W * Math.pow(u, 1.5) * (u > 0.95 ? 0.6 : 1), dry: 1 });
    if (c.g > 0.7) for (const s of [1, -1]) S(c, bez([x - 10, y + s * 8], [x + 20, y + s * 16], [x + 8, y + s * 40]), 7, { dry: 1 });
    for (let i = 0; i < 3; i++) splat(c.J.hip[0] - 30 - i * 34, c.gy + 5, (8 - i * 1.6) * (1 - c.t0), 20 + i); },
  dragon: c => { const x = c.tx, y = c.ty, p = []; for (let i = 0; i <= 22; i++) { const u = i / 22; p.push([x - 52 * (1 - u) + Math.sin(u * 8) * 22 * (1 - u), y + 104 * (1 - u)]); } S(c, p, 17, { drip: 3 });
    for (const s of [1, -1]) S(c, bez([x, y + 6], [x + s * 30, y + 34], [x + s * 56, y + 12]), 6, { dry: 1 }); },
  ratsweep: c => { S(c, bez([c.tx - 110, c.gy + 34], [c.tx - 40, c.gy - 10], [c.x1 + 10, c.gy + 12]), 7, { drip: 0 }); splat(c.J.hip[0] - 40, c.gy + 10, 11 * (1 - c.t0), 6); },
  moon: c => { const x = c.tx - 26, y = c.ty + 4; S(c, A(x, y, 56, 56, 200, -70), 19, { drip: 3, ver: '#ffb23e' }); },
  wheel: c => { const h = c.J.hip; S(c, A(h[0], h[1] + 6, 66, 66, 100 + c.age * 30, -200 + c.age * 30), 16, { drip: 2 }); for (let i = 0; i < 4; i++) { const a = c.age * 0.5 + i * 1.57; feather(h[0] + Math.cos(a) * 80, h[1] + 6 + Math.sin(a) * 80, a + 1.8, 1.1); } },
  zig: c => { S(c, [[c.tx - 90, c.ty + 66], [c.tx - 66, c.ty + 44], [c.tx - 70, c.ty + 26], [c.tx - 46, c.ty + 34], [c.tx - 22, c.ty + 16], [c.tx - 26, c.ty + 2], [c.tx, c.ty + 6], [c.x1 + 8, c.ty - 12]], 11, { drip: 2 }); },
  twohoof: c => { for (const d of [15, -15]) { S(c, bez([c.tx - 54, c.ty + d * 1.7], [c.tx - 10, c.ty + d], [c.x1, c.ty + d]), 8, {}); if (c.g > 0.8) splat(c.x1 + 2, c.ty + d, 10 * (1 - c.t0), 9 + d); } },
  claws: c => { for (let i = 0; i < 3; i++) S(c, bez([c.tx - 40 + i * 22, c.ty + 70 + i * 4], [c.tx + i * 22, c.ty + 34], [c.x1 - 30 + i * 20, c.ty - 26 + i * 5]), 8, { drip: i === 1 ? 2 : 0 }); },
  burst: c => { splat((c.x0 + c.x1) / 2, c.y, 26 * eo(c.g), 31); },
  charge: c => { const x = c.J.head[0] + 22, y = (c.J.sh[1] + c.J.hip[1]) / 2; S(c, A(x - 44, y, 56, 58, -82, 82), 16, { drip: 2 }); for (const d of [34, 0, -34]) S(c, bez([x - 150, y + d], [x - 90, y + d * 1.1], [x - 30, y + d]), 7, {}); },
};
const PICK = [[/Rat Low Sweep|Rat Heel|Rat Feint/i, 'ratsweep'], [/Kunai/i, null], [/Stoop/i, 'hoofdrop'], [/Rebound|Back-flip Dive/i, 'zig'], [/Back Kick/i, 'twohoof'], [/Claw Descent/i, 'claws'], [/Wheel/i, 'wheel'], [/Clone/i, 'tiger'],
  [/Rising Fang/i, 'serpent'], [/Cross Fang/i, 'cross'], [/Stampede/i, 'stampede'], [/Dragon Drop/i, 'dragon'], [/Moon Leap/i, 'moon'], [/Vanish Strike/i, 'monkey'], [/Chain Kick/i, 'zig'], [/Moon Kick|Moon Heel/i, 'moon'], [/Roar/i, 'burst'], [/Boar Tusk/i, 'cross'], [/Desperation|Tackle|Guard Dash/i, 'charge'],
  [/Snake Fang|Snake Strike/i, 'fang'], [/Snake Tail/i, 'tail'], [/Ox Horn/i, 'horns'], [/Dog Nip|Dog Bite/i, 'jaws'], [/Monkey/i, 'monkey'], [/Bird/i, 'bird'], [/Rabbit Flying/i, 'dart'], [/Hoof Drop/i, 'hoofdrop'],
  [/Rat/i, 'rat'], [/Tiger/i, 'tiger'], [/Boar/i, 'boar'], [/Horse|Ram/i, 'horse'], [/Rabbit/i, 'moon'], [/Dragon/i, 'dragon']];
const pick = l => { for (const [re, k] of PICK) if (re.test(l || '')) return k; return null; };
const KICK = /Kick|Sweep|Heel|Dive|Hoof|Drop|Stampede|Leap|Wheel/i;

// the blows of the move that is running: the one being painted now
function beatOf(e) {
  const mv = e.mv; if (!mv) return null; const mf = e.f.mf, H = mv.kHits && mv.kHits.length ? mv.kHits : null;
  let B = null;
  if (H) { for (let i = 0; i < H.length; i++) { const h = H[i], a = h.su, b = h.su + (h.act || 4); if (mf >= a && mf <= b + 8) B = { a, b, label: h.l || mv.label, i }; } }
  else if (mf >= (mv.startup || 0) && mf <= (mv.startup || 0) + (mv.active || 0) + 8) B = { a: mv.startup || 0, b: (mv.startup || 0) + (mv.active || 0), label: mv.label, i: 0 };
  if (!B) return null; B.age = mf - B.a; return B;
}
function cOf(e, label) {
  const J = e.J, gy = e.y, js = KICK.test(label) ? ['f1', 'f2'] : ['h1', 'h2']; let j = J[js[0]][0] >= J[js[1]][0] ? J[js[0]] : J[js[1]];
  const bx = e.box; let x0 = bx ? bx[0] : j[0] - 20, x1 = bx ? bx[1] : j[0] + 24, y0 = bx ? e.y + bx[2] : j[1] - 12, y1 = bx ? e.y + bx[3] : j[1] + 12;
  x1 = clamp(x1, j[0] + 6, j[0] + 60); return { x0, x1, y0, y1, y: (y0 + y1) / 2, tx: j[0], ty: j[1], J, gy };
}

/* ---- the zodiac animals: solid ink ---- */
drawZodMotif = function () {};
// the animal rears up BEHIND him (never over a body) and, when the blow lands, leaps on through the victim
const zodInk = e => { const f = e.f; if (!f.kMot || !f.kMot.length || e.state !== 'attack' || e.mv && e.mv.normal) return; const m = f.kMot[f.kMot.length - 1], z = m.z, A0 = ZOD_ART[z], t = game.frame - m.t0; if (!A0 || t < 0 || t > 26) return;
  const J = e.J, Pa = zodPaths(z), g = back(clamp(t / 7, 0, 1)), h = e.hit > 0 ? eo(e.hit / 12) : 0, al = 1 - clamp((t - 19) / 7, 0, 1), sc = (e.sup ? 1.75 : 1.6) * g, x = mix(J.hip[0] - 34, J.hip[0] + 6, eo(t / 9)) + h * 120, y = Math.max(74, J.hip[1] + 62) + Math.sin(clamp(e.hit / 14, 0, 1) * 3.14) * 22;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, -sc); ctx.rotate(-0.1 + h * 0.16); ctx.globalAlpha *= al; const st = (p, w, col) => { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(p); };
  ctx.fillStyle = INK; ctx.strokeStyle = VER; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-20, -14); ctx.quadraticCurveTo(-60, -18, -96 - t, 2); ctx.quadraticCurveTo(-66, 0, -58, 8); ctx.quadraticCurveTo(-70, 12, -82, 22); ctx.quadraticCurveTo(-46, 26, -18, 16); ctx.closePath(); ctx.stroke(); ctx.fill();
  st(Pa.b, 7, PALE); if (Pa.s) st(Pa.s, 7, PALE); st(Pa.b, 3.8, VER); if (Pa.s) st(Pa.s, 3.8, INK); ctx.fillStyle = INK; ctx.fill(Pa.b);
  if (z === '亥') st(new Path2D('M40,6 C46,2 48,-4 46,-10 M36,8 C40,4 42,-2 40,-6'), 3.6, PALE);
  if (z === 'B' || z === '丑') { ctx.fillStyle = PALE; ctx.fill(new Path2D(z === 'B' ? 'M38,-10 C36,-22 46,-28 56,-24 C50,-22 44,-18 43,-10 Z M45,-8 C48,-18 58,-20 66,-14 C60,-14 54,-10 50,-5 Z' : 'M36,-12 C30,-14 24,-22 28,-30 C32,-24 36,-20 42,-18 Z M40,-12 C44,-20 52,-24 60,-22 C54,-20 48,-16 46,-10 Z')); }
  ctx.fillStyle = VER; ctx.beginPath(); ctx.arc(A0.e[0], A0.e[1], 4, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(A0.e[0] + 0.8, A0.e[1], 1.8, 0, 7); ctx.fill(); ctx.restore(); };
// the rabbit he turns into: an ink rabbit
drawRabbit = function (x, y, k, t, d) { ctx.save(); ctx.translate(x, y - Math.abs(Math.sin(t * 0.5)) * 5); ctx.scale(d * 0.95, 0.95); const Pa = zodPaths('卯'); ctx.lineJoin = 'round';
  ctx.strokeStyle = PALE; ctx.lineWidth = 8; ctx.stroke(Pa.b); ctx.strokeStyle = VER; ctx.lineWidth = 4; ctx.stroke(Pa.b); ctx.fillStyle = INK; ctx.fill(Pa.b);
  ctx.strokeStyle = SCARF; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(16, 0); ctx.quadraticCurveTo(-20, -12 + Math.sin(t * 0.6) * 8, -52, -4); ctx.stroke(); ctx.fillStyle = VER; ctx.beginPath(); ctx.arc(32, -8, 3.4, 0, 7); ctx.fill(); ctx.restore(); };

/* ---- the scarf ---- */
const N = 9;
const feather = (x, y, rot, k = 1) => LK.at(x, y, rot, () => { LK.blob([[-12, 0], [-4, 5.5], [8, 3.5], [13, 0], [4, -4], [-5, -4]], INK, PALE, 1); LK.line([[-13, 0], [9, 0]], 1.2, VER); }, k);
function scarfTarget(e, i) {
  const u = i / (N - 1), fr = e.fr, st = e.state, wave = (a, f, ph = 0) => Math.sin(fr * f - u * 5 + ph) * a * u;
  if (st === 'walk') return e.vx >= 0 ? [-92 * u, 10 * u + wave(12, 0.3)] : [-40 * u + 8 * Math.sin(u * 3), -30 * u + wave(8, 0.2)];
  if (st === 'dash' || st === 'bdash') { const d = st === 'dash' ? -1 : 1; return [d * 130 * u, 4 * u + wave(6, 0.7)]; }
  if (st === 'crouch') return [-70 * u - 10 * Math.sin(u * 6), -Math.min(1, u * 1.8) * 34 + wave(5, 0.15)];
  if (st === 'guard' || st === 'blockstun') return [-58 * u, -8 * u + Math.sin(u * 4) * 12 + wave(5, 0.2)];
  if (st === 'hitstun' || st === 'knock') return [34 * u * u - 30 * u, 62 * u + wave(14, 0.6)];
  if (st === 'down' || st === 'getup') return [-70 * u, -12 * u];
  if (st === 'jump') return [-62 * u, (e.vy > 0 ? -34 : 36) * u + wave(10, 0.35)];
  if (st === 'win') return [-34 * u + Math.sin(u * 7 - fr * 0.08) * 22 * u, 70 * u];
  if (st === 'attack' && e.mv) {
    if (e.t <= e.S) return [-34 * u - Math.sin(u * 6.3) * 24, 40 * Math.sin(u * 3.6) + wave(6, 0.5)];  // coils
    const k = clamp((e.t - e.S) / 7, 0, 1); return [-118 * u, Math.sin(u * 9 - e.t * 0.9) * 22 * (1 - k * 0.6) * u + 12 * u]; // snaps
  }
  // idle: a cat's tail, flicking
  const fl = Math.max(0, Math.sin((fr % 90) / 18 * Math.PI)) * ((fr % 90) < 18 ? 1 : 0);
  return [-78 * u + 16 * Math.pow(u, 3), 4 * u + Math.sin(u * 4.2 - fr * 0.07) * 14 * u + Math.pow(u, 3) * (26 + fl * 34)];
}
function scarf(e) {
  const f = e.f, root = [e.J.sh[0] - 4, e.J.sh[1] + 3]; let s = f.lkSc;
  if (!s || e.fr - s.fr > 6 || e.fr < s.fr) s = f.lkSc = { fr: e.fr, p: Array.from({ length: N }, (_, i) => scarfTarget(e, i)) };
  else if (s.fr !== e.fr) { s.fr = e.fr; s.p.forEach((p, i) => { const q = scarfTarget(e, i), k = 0.55 - i * 0.035; p[0] += (q[0] - p[0]) * k; p[1] += (q[1] - p[1]) * k; }); }
  const floor = e.y + 4, pts = s.p.map(p => [root[0] + p[0], Math.max(floor, root[1] + p[1])]), w = u => mix(5.5, 7.5, Math.sin(u * 3.14)) * (1 - u * 0.45);
  // a second, shorter tail
  const two = pts.slice(0, 7).map((p, i) => [p[0] + i * 1.4, Math.max(floor, p[1] - i * 3.4)]);
  const sc = e.f.alt ? '#2a6bd8' : SCARF;
  LK.stroke(two, w, [[1, INK, 2], [0.8, e.f.alt ? '#153a7c' : SCARFD]]);
  LK.stroke(pts, w, [[1, INK, 2.4], [1, sc]]); LK.line(pts.slice(0, 8).map((p, i) => [p[0], p[1] + w(i / 8) * 0.45]), 1.5, e.f.alt ? '#9ac4ff' : '#ff9a7a');
  const a = pts[N - 2], b = pts[N - 1], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
  LK.poly([[b[0] - uy * 4.5, b[1] + ux * 4.5], [b[0] + ux * 16 - uy * 7, b[1] + uy * 16 + ux * 7], [b[0] + ux * 5, b[1] + uy * 5], [b[0] + ux * 13 + uy * 8, b[1] + uy * 13 - ux * 8], [b[0] + uy * 4.5, b[1] - ux * 4.5]], sc, INK, 1.4);
}
// crow wings: the scarf spread in the jump
function wings(e, k) {
  const r = [e.J.sh[0] - 4, e.J.sh[1] + 2], flap = clamp(e.vy / 14, -1, 1);
  for (const [base, len, col] of [[128 + flap * -24, 92, e.f.alt ? '#2a6bd8' : SCARF], [186 + flap * -30, 74, e.f.alt ? '#153a7c' : SCARFD]]) {
    const a = base * LK.RAD, at = (ang, d) => [r[0] + Math.cos(a + ang) * d * k, r[1] + Math.sin(a + ang) * d * k];
    LK.poly([r, at(-0.12, len * 0.6), at(0, len), at(0.16, len * 0.62), at(0.3, len * 0.86), at(0.42, len * 0.5), at(0.62, len * 0.66), at(0.72, len * 0.36), at(1.0, len * 0.42), at(1.1, 12)], col, INK, 2.6);
    LK.line([r, at(0, len * 0.86)], 2, '#ff9a7a');
  }
}

/* ---- poses ---- */
const IDLE = P(48, 26, 6, -52, 26, 66, -4, -36, -80, { hd: -44 });
const FLICKW = P(34, 30, 150, -48, 30, 62, -4, -36, -78, { hd: -30 }), FLICK = P(30, 84, 92, -52, 26, 60, -6, -34, -74, { hd: -24 });
const TUCK = P(34, -34, 6, -62, -26, 112, -18, 86, -44, { hd: -18 }), FALL = P(16, -52, -30, -84, -50, 74, -24, 26, -54, { hd: -8 });
const RUN = P(46, -38, -8, -62, -30, 50, -10, -20, -70, { hd: -36 });
const DASH = P(70, -60, -50, -76, -60, 66, -18, -52, -90, { hd: -58 });
const pose = (e, p) => {
  const f = e.f, st = e.state;
  if (st !== f.lkSt) { f.lkSt = st; f.lkStFr = e.fr; f.lkFrom = f.lkLast || p; }
  const k = clamp((e.fr - f.lkStFr + 1) / 4, 0, 1), into = q => lerpP(p, q, ss(k));
  let q = null;
  if (st === 'stand' || st === 'idle') {
    const c = e.fr % 210, br = Math.sin(e.fr * 0.09) * 3; q = { ...IDLE, t: IDLE.t + br * 0.6, a1l: IDLE.a1l + br };
    if (c < 40) q = LK.keys([[0, q], [10, FLICKW], [15, FLICKW], [18, FLICK], [28, FLICK], [40, q]], c);
    q = into(q);
  } else if (st === 'walk' && e.vx > 0) { q = { ...p, t: (p.t || 0) + 14, hd: (p.hd || 0) - 12, a1u: -34, a1l: -4, a2u: -56, a2l: -26 }; q = into(q); }
  else if (st === 'jump' && f.y > 0) q = into(e.vy > -2 ? TUCK : lerpP(TUCK, FALL, clamp((-2 - e.vy) / 6, 0, 1)));
  else if (st === 'dash') q = into(DASH);
  else if (st === 'win') q = into(LK.keys([[0, FLICKW], [20, FLICKW], [26, FLICK]], e.fr % 80));
  else if (st === 'attack' && e.mv && !e.sup && !e.air && e.mv.normal && !e.live) {
    // normals: a short coil before, a long follow-through after (legs that carry him stay)
    const kick = KICK.test(e.label);
    if (e.t < e.S - 1 && e.S >= 5) { const w = Math.sin(Math.PI * e.t / (e.S - 1)) * 0.8; q = lerpP(p, { ...p, t: (p.t || 0) + (kick ? -14 : -18), a1u: kick ? 40 : -50, a1l: kick ? 120 : 70, a2u: kick ? -60 : 70, a2l: kick ? -30 : 120 }, w); }
    else if (e.t > e.end) { const w = clamp((e.t - e.end) / 3, 0, 1) * clamp((e.end + e.rc - e.t) / 5, 0, 1); q = lerpP(p, { ...p, t: (p.t || 0) + (kick ? -6 : 10), a2u: -66, a2l: -44 }, w); }
  }
  f.lkLast = q || p; return q;
};

/* ---- behind ---- */
const spikes = (x, gy, k, n, spread, high, seed, fr) => { for (let i = 0; i < n; i++) { const u = i / (n - 1) - 0.5, bx = x + u * spread, h = high * k * (0.55 + rnd(seed + i) * 0.6) * (1 - Math.abs(u) * 0.7) * (0.9 + 0.1 * Math.sin(fr * 0.4 + i * 2)), lean = u * 40 + Math.sin(fr * 0.2 + i) * 5;
    LK.blob([[bx - 13, gy], [bx - 6 + lean * 0.4, gy + h * 0.55], [bx + lean, gy + h], [bx + 3 + lean * 0.3, gy + h * 0.45], [bx + 13, gy]], VIO, VIOR, 1.8); } };
const bg = e => {
  const st = e.state, J = e.J;
  if (e.mv && (e.sup || e.id === 'specPower')) { const k = eo(e.t / 10) * (e.id === 'specPower' ? 1 : clamp((e.end + e.rc - e.t) / 14, 0, 1)); spikes(J.hip[0] - 8, 0, k, 11, 210, e.id === 'specPower' ? 150 : 200, 4, e.fr); }
  zodInk(e);
  if (f_hidden(e)) return;
  if (st === 'jump' && e.f.y > 0) { const k = back(clamp(e.f.st / 8, 0, 1)); wings(e, Math.max(0.2, k));
    for (let i = 0; i < 5; i++) { const age = e.f.st - i * 3; if (age > 0 && age < 30) feather(J.hip[0] - 26 - i * 12 - age * 1.6, J.hip[1] + 34 - i * 17 - age * 1.4 + Math.sin(age * 0.3 + i) * 7, Math.sin(age * 0.25 + i * 2), 2.2); } }
  scarf(e);
};
const f_hidden = e => e.f.shadow || e.f.kRabbit;

/* ---- in front ---- */
const sizeOf = e => e.sup ? 1.25 : e.mv && !e.mv.normal && !e.mv.inString ? 1.12 : 1;
const fx = e => {
  const J = e.J, st = e.state;
  if (st === 'dash' || st === 'bdash') { // one flat stroke of ink with eyes
    const d = st === 'dash' ? 1 : -1, k = clamp((e.f.st + 1) / 3, 0, 1), h = J.head, y = (h[1] + J.hip[1]) / 2 - 4, hx = d > 0 ? h[0] + 4 : h[0], len = 150 * k;
    // body of the smear: a round heavy front, a ragged tail that tapers away behind
    const q = (x, dy) => [hx - d * x, y + dy], wv = i => Math.sin(e.fr * 0.8 + i) * 3;
    const shape = [q(-14, 14), q(-19, 30), q(-6, 40), q(16, 36), q(40, 20), q(80, 16 + wv(1)), q(len + 26, 13 + wv(2)), q(96, 6), q(len, -1 + wv(3)), q(84, -8), q(len + 40, -16 + wv(4)), q(58, -18), q(30, -26), q(2, -20), q(-10, -4)];
    LK.poly(shape, INK, PALE, 4); LK.poly(shape, null, VER, 2); LK.poly(shape, INK);
    for (const [dy, a, b] of [[30, 34, 120], [-30, 26, 96], [2, 110, 190]]) { LK.line([q(a * k, dy), q(b * k, dy - 3)], 4.6, VER); LK.line([q(a * k, dy), q(b * k, dy - 3)], 2.6, INK); }
    for (const [ex, W] of [[-2, 7], [17, 5.5]]) { const c = q(ex, h[1] - y - 2); LK.poly([[c[0] - d * W, c[1] + 4], [c[0] + d * W, c[1]], [c[0] + d * W * 0.2, c[1] - 4], [c[0] - d * W * 0.8, c[1] - 1]], '#fff', VER, 1.4); LK.disc(c[0] + d, c[1] - 0.5, 1.8, VER); }
    return;
  }
  if (st === 'guard' || st === 'blockstun') { // a splash of ink thrown up in front of the forearms
    const k = back(clamp((e.f.st + 1) / 5, 0, 1)), jolt = st === 'blockstun' ? Math.max(0, 8 - e.f.st) : 0;
    const x = Math.max(J.h1[0], J.h2[0], J.head[0] + 6) + 15 - jolt, y1 = J.head[1] + 16, y0 = Math.max(4, J.hip[1] - 26), ym = (y0 + y1) / 2, hh = (y1 - y0) / 2 * Math.max(0.1, k);
    brush(bez([x - 12, ym - hh], [x + 22 + jolt, ym], [x - 8, ym + hh]), 14 + jolt, { drip: 3, age: Math.min(10, e.f.st * 0.4) });
    for (let i = 0; i < 5; i++) { const a = -1 + i * 0.5; LK.poly([[x + 8, ym + a * hh * 0.7 - 5], [x + 26 + rnd(i) * 14 + jolt, ym + a * hh], [x + 8, ym + a * hh * 0.7 + 5]], INK, VER, 1.4); }
    if (jolt) splat(x + 16, ym + 8, 6 + jolt, e.f.st);
    return;
  }
  if (st === 'stand' || st === 'idle') { // flicks the ink off two fingers
    const c = e.fr % 210; if (c >= 18 && c < 40) { const a = c - 18, h = J.h1[0] >= J.h2[0] ? J.h1 : J.h2;
      if (a < 7) brush(A(h[0] - 14, h[1] - 6, 24, 20, 110, -10), 5, { dry: 1 });
      for (let i = 0; i < 4; i++) { const x = h[0] + 8 + a * (3 + i * 1.3), y = Math.max(3, h[1] + 6 + a * (1.6 - i * 0.7) - a * a * 0.18); LK.disc(x, y, 3.6 - i * 0.5, INK, VER, 1.2); } }
    return;
  }
  const mv = e.mv; if (!mv) return;
  // the super / thunder wind-up: a violet-black orb
  if ((e.sup || e.id === 'fireballs' || e.id === 'specPower') && e.t <= e.S + 2 && e.id !== 'fireballs') { const k = eo(e.t / Math.max(8, e.S)), h = J.h1[0] >= J.h2[0] ? J.h1 : J.h2; orb(h[0] + 10, h[1], 8 + 18 * k, e.fr); }
  const B = e.id === 'fireballs' || e.id === 'kuroParry' || e.id === 'kKunaiRain' ? null : beatOf(e);
  if (B) { const kind = pick(B.label); if (kind) { const sz = sizeOf(e), c = cOf(e, B.label);
      c.age = B.age; c.g = eo((B.age + 1) / 3); const out = Math.max(0, B.age - 6); c.t0 = clamp(out / 12, 0, 0.85);
      const al = 1 - clamp((e.f.mf - B.b) / 8, 0, 1), thin = 1 - clamp((B.age - 12) / 14, 0, 1);
      if (B.age >= 0 && al * thin > 0.02) LK.alpha(Math.min(al, thin * 1.6), () => { ctx.save(); ctx.translate(c.tx, c.ty); ctx.scale(sz, sz); ctx.translate(-c.tx, -c.ty); FX[kind](c); ctx.restore(); }); } }
  // it landed: ink bursts past them
  if (e.hit > 0 && e.hit < 14) { const c = cOf(e, mv.label || ''), big = e.sup ? 20 : mv.normal && !/Claw|Horn|Hoof/.test(mv.label) ? 9 : 13;
    if (e.hitKind !== 'block') { const x = Math.min(c.x1, e.dist - 26), y = c.ty - 6, g = eo(e.hit / 4), al = 1 - clamp((e.hit - 7) / 7, 0, 1);
      LK.alpha(al, () => { splat(x, y, big * (0.55 + g * 0.6), 40 + (e.f.hitCount || 0)); for (let i = 0; i < 4; i++) { const a = -0.9 + i * 0.6 + rnd(i) * 0.3, r0 = big * g, r1 = r0 + big * 1.8 * g; brush([[x + Math.cos(a) * r0, y + Math.sin(a) * r0], [x + Math.cos(a) * (r0 + r1) / 2, y + Math.sin(a) * (r0 + r1) / 2], [x + Math.cos(a) * r1, y + Math.sin(a) * r1]], big * 0.24, { dry: 1 }); }
        LK.disc(x, y, big * 0.3 * (1 - g * 0.5), PALE); }); } }
};
const orb = (x, y, r, fr) => { for (let i = 0; i < 5; i++) { const a = fr * 0.22 + i * 1.256; LK.poly([[x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8], [x + Math.cos(a + 0.55) * r * 1.75, y + Math.sin(a + 0.55) * r * 1.75], [x + Math.cos(a + 0.8) * r * 0.8, y + Math.sin(a + 0.8) * r * 0.8]], VIO, VIOR, 1.6); }
  LK.disc(x, y, r, VIO, VIOR, 3.4); LK.disc(x, y, r * 0.66, '#12051f'); LK.line(LK.arc(x, y, r * 0.45, r * 0.45, fr * 14, fr * 14 + 210), r * 0.16, '#d9c2ff'); LK.disc(x - r * 0.2, y + r * 0.24, r * 0.12, '#fff'); };
// his thunder ball: the same orb, ink and violet
{ const base = drawProjBase; drawProjBase = function (p) { if (!p || !p.owner || p.owner.key !== 'ninja' || p.type !== 'homing') return base.apply(this, arguments);
  ctx.save(); ctx.translate(p.x, GROUND - p.y); ctx.scale(Math.sign(p.vx || p.owner.facing) || 1, -1); ctx.lineCap = ctx.lineJoin = 'round';
  const r = (p.r || 16) * 0.85; if (!p.hold) brush(bez([-r * 5, 6], [-r * 2.4, -5], [-r * 0.6, 0]), r * 0.75, { ver: VIOR, drip: 2 }); orb(0, 0, r, game.frame); ctx.restore(); }; }
// no coloured flames round him except for a super
{ const base = drawFlameAura; drawFlameAura = function (X, Y, s, rgb, k, hot) { if (LKF_NOW && LKF_NOW.key === 'ninja') return; return base.apply(this, arguments); }; }

LOOK.ninja = { mute: true, pose, bg, fx };
}
