'use strict';
/* Lyra, direction CRYSTAL: hard straight facets, violet to magenta, deep plum outline, white edges.
   Every spell grows fast on the game's own spot, holds through the live frames and breaks into a few big shards. Drawing only. */
{
const C = { ol: '#240836', d: '#6d24a8', m: '#a83fdc', p: '#e061f0', l: '#f4a8ff', w: '#ffffff' };
const { clamp, mix, eo, ss, back, poly, line, curve, at, alpha, stroke, P, lerpP, keys, rnd, RAD } = LK;
const unit = (a) => [Math.cos(a * RAD), Math.sin(a * RAD)];

/* a crystal prism: foot at (x,y), grows toward ang (degrees, 90 = up) */
const xtal = (x, y, len, w, ang, o = {}) => { if (len < 2) return; const [ux, uy] = unit(ang), nx = -uy, ny = ux, q = (a, b) => [x + ux * a + nx * b, y + uy * a + ny * b];
  const f0 = q(0, w * .55), f1 = q(len * .7, w), tip = q(len, 0), g1 = q(len * .7, -w), g0 = q(0, -w * .55), mid = q(len * .66, w * .12), m0 = q(0, w * .1);
  poly([f0, f1, tip, g1, g0], C.ol, C.ol, o.ol || 3);
  poly([f0, f1, mid, m0], o.lo || C.p); poly([f1, tip, mid], C.l); poly([m0, mid, g1, g0], o.hi || C.m); poly([mid, tip, g1], o.top || C.p);
  line([f0, f1, tip], 1.8, C.w); line([m0, mid, tip], 1.2, C.l); };
/* a cut gem (octahedron) */
const gem = (x, y, rx, ry, rot = 0) => { if (rx < 2) return; at(x, y, rot, () => { const T = [0, ry], B = [0, -ry], L = [-rx, 0], R = [rx, 0], M = [-rx * .18, ry * .12];
  poly([T, R, B, L], C.ol, C.ol, 3); poly([T, L, M], C.l); poly([T, M, R], C.p); poly([L, B, M], C.m); poly([M, B, R], C.d); line([L, T, R], 1.8, C.w); line([T, M, B], 1.2, C.l); }); };
/* a few big shards flying apart: u 0..1 */
const shatter = (x, y, R, u, n = 7, seed = 1) => { if (u <= 0 || u >= 1) return; alpha(1 - u * u, () => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + rnd(seed + i), d = R * (.35 + eo(u) * (.8 + rnd(seed + i * 3) * .5)), s = R * (.26 + rnd(seed + i * 7) * .22) * (1 - u * .6);
  at(x + Math.cos(a) * d, y + Math.sin(a) * d - 40 * u * u, a + u * (i % 2 ? 4 : -4), () => { poly([[s, 0], [-s * .5, s * .55], [-s * .3, -s * .5]], i % 2 ? C.p : C.m, C.ol, 2.5); line([[s, 0], [-s * .5, s * .55]], 1.5, C.w); }); } }); };
/* a sharp eight-ray flash (white core) */
const flash = (x, y, R, rot = 0, col = C.p) => { if (R < 3) return; const pts = []; for (let i = 0; i < 16; i++) { const a = rot + i * Math.PI / 8, r = i % 2 ? R * .2 : i % 4 ? R * .55 : R; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); } poly(pts, col, C.ol, 2.5); poly(pts.map(q => [mix(x, q[0], .5), mix(y, q[1], .5)]), C.w); };
/* HER one circle: the six-pointed star */
const star = (x, y, R, rot, a = 1) => { if (R < 4) return; alpha(a, () => { const tri = k => [0, 1, 2].map(i => { const q = rot + k + i * 2.0944; return [x + Math.cos(q) * R, y + Math.sin(q) * R]; });
  const path = () => { ctx.beginPath(); ctx.arc(x, y, R * 1.06, 0, 7); for (const T of [tri(1.5708), tri(-1.5708)]) { T.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.closePath(); } };
  ctx.lineJoin = 'miter'; path(); ctx.strokeStyle = C.ol; ctx.lineWidth = R > 90 ? 11 : 8; ctx.stroke(); ctx.strokeStyle = C.p; ctx.lineWidth = R > 90 ? 6 : 4; ctx.stroke(); ctx.strokeStyle = '#ffe4ff'; ctx.lineWidth = 1.4; ctx.stroke();
  for (let i = 0; i < 6; i++) { const q = rot + 1.5708 + i * 1.0472; gem(x + Math.cos(q) * R * 1.06, y + Math.sin(q) * R * 1.06, R * .045 + 1.5, R * .08 + 2, q - 1.5708); } }); };
const floorPlate = (x, w, h = 7) => poly([[x - w, 2], [x - w * .55, h], [x + w * .6, h], [x + w, 2], [x + w * .5, -h * .7], [x - w * .6, -h * .7]], C.d, C.ol, 2.5);

/* ---------- the objects: each gets (x, y, R, g = growth 0..1.1, a = frames since live, e) ---------- */
const OBJ = {
  bud(x, y, R, g) { for (const [d, k] of [[0, 1], [180, .7], [90, .62], [-90, .62]]) xtal(x, y, R * 1.15 * k * g, R * .24 * g, d); gem(x, y, R * .34 * g, R * .34 * g, .78); },
  spark(x, y, R, g) { for (const d of [35, 145, -35, -145]) xtal(x, y, R * 1.2 * g, R * .17 * g, d); gem(x, y, R * .28 * g, R * .28 * g); },
  needle(x, y, R, g) { xtal(x - R * 1.4, y - R * .8, R * 3 * g, R * .22, 30); xtal(x - R * .9, y - R * .9, R * 1.6 * g, R * .14, 48); xtal(x - R, y, R * 1.6 * g, R * .14, 14); },
  flower(x, y, R, g, a) { const op = eo(a / 5); for (let i = 0; i < 6; i++) { const d = 90 + i * 60 + op * 14; const [ux, uy] = unit(d); xtal(x + ux * R * .12, y + uy * R * .12, R * 1.15 * g, R * .34 * g, d); }
    for (let i = 0; i < 6; i++) xtal(x, y, R * .66 * g, R * .17 * g, 120 + i * 60 - op * 10, { lo: C.l, hi: C.p, top: C.l }); gem(x, y, R * .26 * g, R * .26 * g); },
  jaws(x, y, R, g, a) { const gap = R * (1.25 * (1 - eo(a / 3)) + .06); for (const s of [1, -1]) { const b = y + s * (gap + R * .95); for (const [dx, k, w] of [[-.55, .66, .3], [0, 1, .42], [.55, .72, .3]]) xtal(x + dx * R, b, R * .98 * k * g + 1, R * w * g, s > 0 ? -90 - dx * 8 : 90 + dx * 8);
      poly([[x - R * 1.0, b - s * 2], [x - R * .5, b + s * R * .3], [x + R * .55, b + s * R * .28], [x + R * 1.0, b - s * 2], [x, b - s * R * .14]], C.d, C.ol, 3); line([[x - R * 1.0, b - s * 2], [x - R * .5, b + s * R * .3], [x + R * .55, b + s * R * .28]], 1.8, C.l); }
    if (a >= 3) flash(x, y, R * .6 * (1 - clamp((a - 3) / 8, 0, 1)), .4); },
  urchin(x, y, R, g, a) { for (let i = 0; i < 9; i++) xtal(x, y, R * (i % 2 ? .8 : 1.25) * g, R * .2 * g, i * 40 + a * 4); gem(x, y, R * .4 * g, R * .4 * g, a * .1); },
  wheel(x, y, R, g, a, e) { for (let i = 0; i < 4; i++) { const q = e.t * 24 + i * 90; xtal(x, y, R * 1.5 * g, R * .24, q); xtal(x + Math.cos(q * RAD) * R * .9 * g, y + Math.sin(q * RAD) * R * .9 * g, R * .8 * g, R * .18, q + 100); } gem(x, y, R * .3, R * .3, 0); },
  mallet(x, y, R, g, a, e) { const d = eo(a / 3), top = y + R * 2.6 * (1 - d * .7); xtal(x, top + R * .9, R * 1.9 * g, R * .62, -90); xtal(x - R * .55, top + R * .5, R * g, R * .24, -108); xtal(x + R * .55, top + R * .5, R * g, R * .24, -72); },
  prism(x, y, R, g, a, e) { const d = [-55, 215, 250, -20, 180 + 55][Math.floor(e.t / 6) % 5], [ux, uy] = unit(d); xtal(x - ux * R * 2.3, y - uy * R * 2.3, R * 3.1 * g, R * .46, d); shatter(x, y, R * .9, clamp(a / 10, .05, .9), 5, e.t | 0); },
  heart(x, y, R, g) { gem(x, y, R * .8 * g, R * 1.15 * g); },
  /* floor things */
  teeth(x, y, R, g) { floorPlate(x, R * 1.1); for (const [dx, h, w, d] of [[-.62, .8, .2, 108], [.62, .72, .2, 68], [-.18, 1.25, .25, 96], [.24, 1.0, .22, 80]]) xtal(x + dx * R, 0, R * h * g, R * w, d); },
  caltrop(x, y, R, g, a) { floorPlate(x, R); xtal(x - R * .5, 5, R * 1.5 * g, R * .2, 14); xtal(x + R * .5, 5, R * 1.5 * g, R * .2, 166); xtal(x, 4, R * .85 * g, R * .3, 90); gem(x, 9, R * .26 * g, R * .22); },
  scythe(x, y, R, g, a) { const k = eo(a / 4), a0 = mix(170, 20, k); const pts = []; for (let i = 0; i <= 8; i++) { const q = (a0 + 100 * (1 - i / 8)) * RAD; pts.push([x + Math.cos(q) * R * 1.45, 16 + Math.sin(q) * R * .5]); }
    stroke(pts, u => R * .3 * u * g, [[1, C.ol, 3], [1, C.p], [.45, C.l], [.14, C.w]]); const t = pts[8]; xtal(t[0], t[1], R * 1.0 * g, R * .26, a0 - 75); for (let i = 1; i < 8; i += 2) xtal(pts[i][0], pts[i][1], R * .5 * g * i / 8, R * .11, a0 + 100 * (1 - i / 8) + 25); },
  slab(x, y, R, g) { floorPlate(x, R * 1.1); at(x, 0, 0, () => { poly([[-R * .5, 0], [-R * .35, R * 1.2 * g], [R * .15, R * 1.45 * g], [R * .55, 0]], C.m, C.ol, 3); poly([[-R * .35, R * 1.2 * g], [R * .15, R * 1.45 * g], [R * .05, 0], [-R * .5, 0]], C.p); line([[-R * .5, 0], [-R * .35, R * 1.2 * g], [R * .15, R * 1.45 * g]], 2, C.w); }); },
  pillars(x, y, R, g, a, e) { const s = e.f.ch.scale || 1, hi = Math.min(215, 240 * s) * g; floorPlate(x, 52, 10); xtal(x - 30, 0, hi * .62, 13, 97); xtal(x + 30, 0, hi * .72, 14, 83); xtal(x, 0, hi, 22, 90); xtal(x - 48, 0, hi * .28, 9, 114); xtal(x + 48, 0, hi * .32, 9, 66); },
  /* the big ones */
  hand(x, y, R, g, a) { for (const q of [-1, 1]) xtal(x - R * .9, y + q * R * .62, R * 1.5, R * .12, 180); // wake
    at(x, y, 0, () => { const k = g * R / 34; if (k < .1) return; ctx.scale(k, k); poly([[-52, -20], [-20, -34], [22, -32], [40, -18], [40, 26], [20, 36], [-22, 32], [-52, 18]], C.m, C.ol, 3.5);
      poly([[-52, -20], [-20, -34], [22, -32], [8, -6], [-30, -4]], C.d); poly([[-52, 18], [-22, 32], [20, 36], [8, 14], [-30, 8]], C.l);
      for (let i = 0; i < 4; i++) { const yy = 27 - i * 17; poly([[18, yy + 8], [42, yy + 10], [54, yy + 1], [44, yy - 8], [20, yy - 7]], i % 2 ? C.p : C.l, C.ol, 2.5); line([[18, yy + 8], [42, yy + 10], [54, yy + 1]], 1.6, C.w); }
      poly([[-12, -30], [14, -42], [34, -30], [28, -14], [2, -18]], C.p, C.ol, 2.5); line([[-52, -20], [-20, -34], [8, -36]], 2, C.w); line([[-52, 18], [-22, 32], [20, 36]], 2, C.w); }); },
  spire(x, y, R, g, a) { const base = Math.max(0, y - R * 2.6); xtal(x, base, (y - base + R * 1.5) * g, R * .5, 90); xtal(x - R * .5, base, (y - base) * .9 * g, R * .24, 104); xtal(x + R * .5, base, (y - base + R * .5) * g, R * .24, 76);
    for (let i = 0; i < 2; i++) { const yy = base + (y - base) * (.45 + i * .5); xtal(x, yy, R * 1.1 * g, R * .13, 30); xtal(x, yy, R * 1.1 * g, R * .13, 150); } floorPlate(x, R * .9); },
  claws(x, y, R, g, a) { const k = eo(a / 4), gap = mix(90, 20, k); for (const s of [-1, 1]) { const bx = x + s * gap; for (let i = -1; i <= 1; i++) { xtal(bx + s * 30, y + i * 20, 44 * g, 8, s > 0 ? 180 - i * 18 : i * 18); } gem(bx + s * 36, y, 14 * g, 30 * g); } },
  detonate(x, y, R, g, a) { for (let i = 0; i < 12; i++) { const [ux, uy] = unit(i * 30 + 15); xtal(x + ux * R * .3, y + uy * R * .3, R * (i % 2 ? .8 : 1.4) * g, R * .2, i * 30 + 15); } flash(x, y, R * .9 * g, .2); },
  crush(x, y, R, g, a) { const gap = mix(80, 26, eo(a / 4)); for (const s of [-1, 1]) at(x + s * gap, y, 0, () => { poly([[0, -62 * g], [s * 20, -40 * g], [s * 24, 44 * g], [s * 4, 66 * g], [-s * 6, 0]], s > 0 ? C.m : C.p, C.ol, 3); line([[0, -62 * g], [-s * 6, 0], [s * 4, 66 * g]], 2.4, C.w); }); },
  crown(x, y, R, g, a) { const k = eo(a / 5), top = y + mix(170, 0, k); for (let i = -2; i <= 2; i++) xtal(x + i * 24, top + 70 + Math.abs(i) * 8, (105 - Math.abs(i) * 22) * g, 13, -90 + i * 6); poly([[x - 62, top + 76], [x + 62, top + 76], [x + 54, top + 94], [x - 54, top + 94]], C.d, C.ol, 3); line([[x - 54, top + 94], [x + 54, top + 94]], 2, C.w); if (a > 4) floorPlate(x, 60, 10); },
  ladder(x, y, R, g, a) { for (let i = 0; i < 5; i++) { const k = clamp((a + 4 - i * 1.2) / 3, 0, 1); xtal(80 + i * 58, 0, (50 + i * 34) * k, 10 + i * 2.4, 96 - i * 4); } },
  stars(x, y, R, g, a) { const Q = [[100, 60], [160, 108], [215, 70], [270, 130], [330, 82]]; const k = clamp((a + 3) / 3, 0, 1); line(Q.slice(0, 1 + Math.round(4 * k)), 5, C.ol); line(Q.slice(0, 1 + Math.round(4 * k)), 2.4, C.l); Q.forEach((q, i) => OBJ.spark(q[0], q[1], 17 + i * 3, clamp((a + 4 - i) / 3, 0, 1))); },
};
const PSY = { 'Ripple': 'bud', 'Glyph Spark': 'spark', 'Crystal Needle': 'needle', 'Glyph Burst': 'flower', 'Gravity Well': 'jaws', 'Starburst': 'urchin', 'Echo Ripple': 'bud', 'Echo Ripple 2': 'spark', 'Prism Barrage': 'prism', 'Air Glyph Spin': 'wheel', 'Air Glyph Drop': 'mallet', 'Desperate Staff Ram': null, 'Crystal Smash': null, 'Shard Smash': null };
const FLOOR = { 'Floor Glyph': 'teeth', 'Crouch Floor Glyph': 'caltrop', 'Glyph Trip': 'scythe', 'Floor Rune': 'slab', 'Floor Glyph 2': 'caltrop', 'Echo Glyph': 'teeth', 'Echo Glyph 2': 'slab' };
const FISTL = { 'Sky Fist': 'spire', 'Violet Fist': 'hand' };
const HAND = { 'Grasping Hands': 'claws', 'Glyph Detonation': 'detonate', 'Gravity Crush': 'crush', 'Zenith Fall': 'crown', 'Violet Fist': 'hand' };
const STR = { 'Crystal Ascension': 'ladder', 'Constellation Burst': 'stars' };
const LIGHT = new Set(['Ripple', 'Floor Glyph', 'Crouch Floor Glyph', 'Glyph Spark', 'Crystal Needle', 'Floor Rune', 'Floor Glyph 2', 'Echo Glyph', 'Echo Ripple', 'Echo Glyph 2', 'Echo Ripple 2', 'Air Tap']);

/* where the spell of this move is, in her coordinates */
const spotOf = e => { const f = e.f, mv = e.mv, s = f.ch.scale || 1, wx = lx => (lyWallX(f.x + f.facing * lx * s) - f.x) * f.facing, L = mv.label, big = mv.lnBig || 1;
  if (HAND[L] && !mv.lyNotRoute && mv.lyRoute) return { o: HAND[L], x: e.dist, y: Math.max(0, e.oy) + 78, R: 40 };
  if (STR[L]) return { o: STR[L], x: 200, y: 80, R: 30 };
  if (mv.giantFist) { const [gx, gy, sc] = mv.giantFist; return { o: FISTL[L] || 'hand', x: wx(gx), y: e.y + gy * s, R: 29 * (sc || 1) * s }; }
  if (mv.floorGlyph && FLOOR[L] !== null) return { o: FLOOR[L] || 'teeth', x: wx(mv.floorGlyph), y: 0, R: 36 * big * (L === 'Glyph Trip' ? 1.12 : 1) };
  if (mv.groundBurst) return { o: 'pillars', x: wx(mv.groundBurst), y: 0, R: 40 };
  if (mv.psyFist && PSY[L] !== null) { const [px, py, sc] = mv.psyFist; return { o: PSY[L] || 'heart', x: wx(px), y: e.y + py * s, R: Math.max(26, 30 * (sc || 1) * s) * (LIGHT.has(L) ? 1 : 1.12) * Math.min(1.25, big) }; }
  return null; };

/* ---------- body ---------- */
const floatHu = (q, n) => { q.hu = hipFor(q) + n; return q; };
const conduct = (p, a2u, a2l, more) => ({ ...p, a2u, a2l, ...more });
const pose = (e, p) => { const f = e.f, t = e.fr;
  if (e.mv && e.mv.abNew) return null;
  if (e.state === 'attack' && e.mv) { const mv = e.mv; if (mv.kTackle || mv.grab) return null;
    const S = Math.max(2, e.S), inK = clamp(e.t / 4, 0, 1), out = clamp((e.S + e.ac + e.rc - e.t) / 7, 0, 1), k = Math.min(inK, out); if (k <= 0) return null;
    const hit = clamp((e.t - e.S + 2) / 3, 0, 1); // the finger snaps down toward the spot
    const a2u = mix(mix(70, 40, ss(e.wind)), 88, hit) + (hit ? 0 : Math.sin(e.t * .5) * 8), a2l = mix(mix(130, 165, ss(e.wind)), 96, hit);
    const q = lerpP(p, conduct(p, a2u, a2l, { hd: (p.hd || 0) - (hit ? 4 : 14), t: (p.t || 0) + mix(-7, 5, hit) }), k);
    if (e.air) return q; q.hu = hipFor(q) + 5 * k; return q; }
  if (e.state === 'stand') { const cyc = t % 210, sw = cyc > 150 && cyc < 196 ? Math.sin(Math.PI * clamp((cyc - 168) / 18, 0, 1)) : 0;
    const q = { ...p, t: -4, hd: -5 + (cyc > 150 && cyc < 180 ? 14 : 0), l1u: 10, l1l: -6, l2u: -2, l2l: -30, a2u: mix(32, 115, sw), a2l: mix(105, 100, sw) };
    return floatHu(q, 10 + 4 * Math.sin(t * .06)); }
  if (e.state === 'walk') return floatHu({ ...p, t: -22, hd: 10, l1u: 26, l1l: 6, l2u: -6, l2l: -44, a2u: -40, a2l: -10 }, 11 + 3 * Math.sin(t * .12));
  if (e.state === 'jump' || (e.state === 'bdash')) { if (e.state === 'bdash') return floatHu({ ...p, t: -16, l1u: 38, l1l: 16, l2u: -8, l2l: -56, a2u: 70, a2l: 120 }, 12);
    const k = clamp(e.st / 5, 0, 1); return lerpP(p, { ...p, t: -6, hd: -4, l1u: 92, l1l: -62, l2u: 68, l2l: -96, a2u: 58, a2l: 142 }, k); }
  if (e.state === 'dash') { const k = clamp(e.st / 3, 0, 1); const q = lerpP(p, { ...p, t: 20, hd: -6, l1u: 62, l1l: 30, l2u: -42, l2l: -52, a2u: -75, a2l: -55 }, k); q.hu = hipFor(q); return q; }
  return null; };

/* ---------- idle shards, hair, finger ---------- */
const orbit = (e, front) => { const f = e.f; if (!['stand', 'walk', 'jump', 'guard', 'crouch', 'win', 'dash', 'bdash'].includes(e.state) || e.awake) return; const t = e.fr, cyc = t % 210;
  for (let i = 0; i < 3; i++) { let a = t * .028 + i * 2.094, x = Math.cos(a) * 62, y = e.y + 58 + i * 7 + Math.sin(a) * 10 + Math.sin(t * .07 + i) * 4, sc = 1 + Math.sin(a) * -.18, rot = Math.sin(t * .05 + i * 2) * .4, fr = Math.sin(a) < 0;
    if (e.state === 'win') { a = t * .03 + i * 2.094; x = Math.cos(a) * 30; y = e.y + 200 + Math.sin(a) * 7; fr = true; }
    if (i === 0 && e.state === 'stand' && cyc > 140 && cyc < 200) { fr = true; const h = e.J.h2; // one wanders off: she swats it home
      if (cyc < 172) { const k = ss((cyc - 140) / 32); x = mix(x, 68, k); y = mix(y, e.y + 118, k); rot = k * 1.6; }
      else { const k = eo((cyc - 176) / 16); x = mix(68, x, k); y = mix(e.y + 118, y, k); rot = 1.6 + k * 9; if (cyc > 175 && cyc < 185) flash(68, e.y + 118, 16); } }
    if (fr === front) gem(x, y, 6 * sc, 10.5 * sc, rot); } };
const hairTail = (e) => { const J = e.J; if (!J.head) return; const t = e.fr, air = e.state === 'jump', fast = e.state === 'dash' || e.state === 'walk' || e.state === 'bdash', casting = e.state === 'attack' && e.mv;
  if (!air && !fast) return; const hx = J.head[0] - 8, hy = J.head[1] + 2, vy = e.vy || 0;
  const ex = air ? -34 - Math.abs(e.vx) : fast ? -70 : -60, ey = air ? clamp(-vy * 5, -70, 60) : fast ? -34 : -46 + 10 * Math.sin(t * .1);
  const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([hx + ex * u + Math.sin(u * 7 - t * .18) * 8 * u, hy + ey * u * u - 6 * u]); }
  stroke(pts.slice().reverse(), u => 8 * u + 1, [[1, '#c9c2e8'], [.55, '#f1eefc']]); stroke(pts.map(([x, y], i) => [x + i, y - i * 2.2]).reverse(), u => 4 * u + 1, [[1, '#c9c2e8']]);
  if (!casting) { const h = J.hip; const r = []; for (let i = 0; i <= 6; i++) { const u = i / 6; r.push([h[0] - 6 + (air ? -26 : -60) * u, h[1] - 8 + (air ? clamp(-vy * 4, -50, 40) : -22) * u + Math.sin(u * 4 - t * .2) * 5 * u]); }
    stroke(r.reverse(), u => 12 * u + .5, [[1, C.ol, 2.5], [1, '#4a2370'], [.3, C.m]]); } };
const staffTop = e => { const Z = typeof lyStaffAt === 'function' && lyStaffAt(e); if (Z) return Z; const J = e.J, s = e.f.ch.scale || 1; let ux = J.h1[0] - J.e1[0], uy = J.h1[1] - J.e1[1] + 9 * s; const L = Math.hypot(ux, uy) || 1; ux /= L; uy /= L; return [J.h1[0] + ux * 163 * s, J.h1[1] + uy * 163 * s, Math.atan2(uy, ux)]; };

/* ---------- layers ---------- */
const supK = e => { const tot = e.S + e.ac + e.rc; return { in: eo(e.t / 16), brk: clamp((e.t - (e.S + e.ac - 2)) / 16, 0, 1), tot }; };
const bg = e => { const f = e.f, mv = e.state === 'attack' && e.mv;
  lyBack(e);
  orbit(e, false); hairTail(e);
  if (e.state === 'dash' || e.state === 'bdash') { const d = e.state === 'dash' ? -1 : 1; for (let i = 0; i < 5; i++) { const x = d * (18 + i * 30), k = 1 - i / 6; floorPlate(x, 17 * k, 6 * k); if (i % 2 === 0) xtal(x, 1, 36 * k, 7 * k, 90 - d * 40); } }
  if (mv && mv.super) { const K = supK(e), lv3 = !/Prism/.test(mv.label), R = (lv3 ? 132 : 104) * K.in;
    // the cathedral
    if (K.brk <= 0) { const n = lv3 ? 4 : 3; for (let i = n; i >= 1; i--) for (const s of [-1, 1]) { const g = clamp((e.t - i * 3) / 9, 0, 1); xtal(s * (38 + i * 44) - 10, -4, (lv3 ? 300 - i * 48 : 225 - i * 45) * back(g), 14 - i, 90 + s * (i * 3 - 2), { lo: C.d, hi: '#4c1680', top: C.d }); } }
    else for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, n = 1 + (i >> 1); shatter(s * (38 + n * 44) - 10, 190 - n * 30, 46, K.brk, 5, i * 9); }
    if (K.brk < 1) star(-22, e.y + 118, R * (1 + K.brk * .25), e.t * .015, .75 * (1 - K.brk));
  } else if (mv && !LIGHT.has(mv.label) && !mv.kTackle && !mv.grab && !mv.air && !e.air && !mv.abNew && !mv.lyRoute && !mv.inString && !mv.normal) { const k = Math.min(eo(e.t / Math.max(6, e.S * .8)), clamp((e.S + e.ac + 10 - e.t) / 8, 0, 1)); if (k > .05) star(-6, 110, 58 * k, e.t * .025, k); }
};
const fx = e => { const f = e.f, mv = e.state === 'attack' && e.mv, s = f.ch.scale || 1;
  if (!f.hidden) orbit(e, true);
  if (f.lyFXk && game.frame - f.lyFXk.t0 < 0) f.lyFXk = null;
  // the crystal on her staff
  if (!(mv && mv.kTackle) && e.J.h1 && !['down', 'getup', 'knock'].includes(e.state)) { const [x, y, a] = staffTop(e); gem(x, y, 7, 14, a - 1.5708); if (mv && !mv.grab) { const g = eo(e.t / 6) * clamp((e.S + e.ac + 6 - e.t) / 6, 0, 1) * (LIGHT.has(mv.label) ? .7 : 1); for (const d of [40, 140, -40, -140]) xtal(x, y, 30 * g, 5 * g, a / RAD - 90 + d, { ol: 2 }); } }
  // her free hand conducting
  if (mv && !mv.kTackle && !mv.grab && e.J.h2) { const [hx, hy] = e.J.h2, [ex, ey] = e.J.e2, L = Math.hypot(hx - ex, hy - ey) || 1, ux = (hx - ex) / L, uy = (hy - ey) / L; line([[hx, hy], [hx + ux * 10, hy + uy * 10]], 4, '#f3d6c8'); if (e.t <= e.S + 2) gem(hx + ux * 17, hy + uy * 17, 4, 7, -.3); }
  // ---- the spell ----
  if (mv && mv.lySmash) lySmashDraw(e);
  else if (mv && mv.kTackle) { const g = back(clamp(e.t / 7, 0, 1)), y = 70; if (e.t < e.S + e.ac) { // a crystal prow she rides behind
    for (const q of [-1, 1]) { xtal(92, y, 80 * g, 14, 180 - q * 34, { lo: C.m, hi: C.d, top: C.m }); xtal(80, y, 74 * g, 8, 180 - q * 58); } xtal(34, y, 82 * g, 20 * g, 0); if (e.live) { flash(114, y, 30, e.t * .3, C.l); for (let i = -1; i <= 1; i++) xtal(-10, y + i * 40, 66 + (i ? 0 : 30), 5, 180, { ol: 2 }); } }
    else shatter(80, y, 60, clamp((e.t - e.S - e.ac) / 10, 0, 1), 7, 4); }
  else if (mv && mv.grab) { if (e.t > e.S) { const k = eo((e.t - e.S) / 6), a = e.t - e.S; for (let i = 0; i < 5; i++) { const q = a * .16 + i * 1.2566; xtal(e.dist + Math.cos(q) * 56 * (1.6 - k * .6), e.oy + 70 + Math.sin(q) * 56 * (1.6 - k * .6), 30 * k, 8, q / RAD + 180); } } }
  else if (mv && mv.abNew) oar(e);
  else if (mv && !mv.grab) { const S = spotOf(e);
    if (S && mv.super && S.o === 'prism') f.lyPr = { wx: f.x + f.facing * S.x, y: S.y, R: S.R * 1.25, fr: game.frame };
    if (S && S.o !== 'prism') { const a = e.t - e.S, rep = mv.super || /Prism/.test(mv.label);
      if (a <= 0) { // the seed: it says where
        const k = clamp((e.t - 1) / Math.max(1, e.S - 1), 0, 1); if (k > 0 && !STR[mv.label]) { const fl = S.y <= e.y + 2, r = S.R * (.2 + .22 * k); if (fl) { floorPlate(S.x, S.R * (.4 + .7 * k), 5); xtal(S.x, 0, r, r * .3, 90); } else { gem(S.x, S.y, r * .6, r, k * 6.28); for (let i = 0; i < 3; i++) { const q = i * 2.094 + e.t * .2, d = S.R * (1.3 - k); gem(S.x + Math.cos(q) * d, S.y + Math.sin(q) * d, 4, 8, q); } } } }
      else { const hold = e.ac + (LIGHT.has(mv.label) ? 0 : 2);
        if (a <= hold || rep && e.t <= e.S + e.ac) { const g = rep ? 1 : back(clamp((a + .5) / 3, 0, 1)); OBJ[S.o](S.x, S.y, S.R, g, a, e); if (a <= 2) flash(S.x, S.y || 14, S.R * (1.15 - a * .2), .2 * a, C.l); }
        if (e.hit > 0 && e.hit < 14 && !rep) { shatter(S.x, S.y || 24, S.R * 1.6, e.hit / 14, 7, 3); if (e.hit < 4) flash(S.x, S.y || 24, S.R * (.8 - e.hit * .15), e.hit * .2); }
        f.lyFXk = { wx: f.x + f.facing * S.x, y: S.y || S.R * .5, R: S.R, t0: game.frame + Math.max(0, hold - a) + 1 }; } } }
  if (f.lyPr) { const P = f.lyPr, age = game.frame - P.fr; if (age > 9 || !mv) f.lyPr = null; else { const x = (P.wx - f.x) * f.facing;
    if (age < 2) { OBJ.prism(x, P.y, P.R, 1, e.t - e.S, e); flash(x, P.y, P.R * 1.2, age * .3, C.l); } else shatter(x, P.y, P.R * 1.7, age / 9, 6, P.fr % 11); } }
  if (mv && mv.label === 'Crystal Shard') { const a = e.t - e.S; if (a >= 0 && a < 12) { const end = clamp(e.dist + 10, 90, 320), y = e.y + 80, k = eo((a + 1) / 3), u = clamp((a - 4) / 8, 0, 1);
    if (!u) { const tip = 40 + (end - 40) * k; xtal(34, y, tip - 34 - 34, 6, 0, { ol: 2.5 }); xtal(tip - 58, y, 58, 17, 0); xtal(tip - 46, y, 30, 7, 146); xtal(tip - 46, y, 30, 7, -146); } else for (let i = 0; i < 4; i++) shatter(60 + (end - 60) * i / 3, y, 24, u, 3, i * 3); } }
  if (f.lyStarAt && game.frame - f.lyStarAt.fr > 1) { const S = f.lyStarAt, u = (game.frame - S.fr - 1) / 14, x = (S.x - f.x) * f.facing; if (u >= 1) f.lyStarAt = null; else { if (u < .55) { const g = back(clamp(u * 5 + .5, 0, 1)) * (1 - clamp((u - .3) / .25, 0, 1) * .4); floorPlate(x, 56, 11); for (const [dx, h, d] of [[-40, 70, 128], [-18, 105, 104], [18, 95, 74], [42, 66, 52]]) xtal(x + dx, 0, h * g, 13, d); flash(x, S.y, 52 * (1 - u)); } shatter(x, Math.max(30, S.y), 70, u, 8, 2); } }
  // the spell breaks into big shards, also after the move is over
  const B = f.lyFXk; if (B) { const u = (game.frame - B.t0) / 11; if (u > 1) f.lyFXk = null; else if (u > 0) shatter((B.wx - f.x) * f.facing, B.y, B.R, u, 6, 5); }
  lyFront(e);
  // guard: a standing pane of crystal
  if (e.state === 'guard' || e.state === 'blockstun') { const k = e.state === 'guard' ? eo(e.st / 4) : 1, jolt = e.state === 'blockstun' ? Math.max(0, 6 - e.st) : 0, x = 56 - jolt;
    alpha(.82 * k, () => { poly([[x - 4, 6], [x - 16, 46], [x - 6, 122 * k], [x + 4, 140 * k], [x + 18, 104 * k], [x + 14, 30]], C.p, C.ol, 3.5); poly([[x - 4, 6], [x - 16, 46], [x - 6, 122 * k], [x, 64]], C.l); poly([[x, 64], [x + 18, 104 * k], [x + 14, 30]], C.m); });
    line([[x - 16, 46], [x - 6, 122 * k], [x + 4, 140 * k], [x + 18, 104 * k]], 2.6, C.w); line([[x - 4, 6], [x, 64], [x + 4, 140 * k]], 1.4, C.w); floorPlate(x + 2, 24); if (jolt) { flash(x + 6, 100, 26 + jolt * 3); shatter(x + 6, 96, 40, e.st / 12, 5, 8); } }
};

/* the armor break (Crystal Oar): a broad blade of crystal rows along the game's own box; the white cracks of armor breaks stay */
const oar = e => { const mv = e.mv, b = mv.abBox; if (!b) return; const s = e.J.h1, y = (b[2] + b[3]) / 2, far = b[1], t = e.f.mf - e.mv.startup, [tx, ty] = staffTop(e);
  if (t < 0) { const g = eo(e.f.mf / 6); gem(tx, ty, 9 * g, 22 * g, .5); return; }
  if (t > 12) return; const u = clamp((t - 3) / 9, 0, 1), k = back(clamp((t + 1) / 3, 0, 1));
  if (!u) { stroke(arc0(far * .5, y, far * .5, 46, 195, 345), q => 17 * q, [[1, C.ol, 3], [1, C.m], [.5, C.p], [.18, C.w]]);
    xtal(22, y, (far - 22) * .62 * k, 7, 0); xtal(far - 92, y, 96 * k, 34, 0); xtal(far - 84, y + 8, 60 * k, 11, 26); xtal(far - 84, y - 8, 60 * k, 11, -26); if (t < 3) flash(far - 10, y, 46 - t * 8, .2 * t, C.l);
    const cr = [[far - 82, y + 4], [far - 64, y - 6], [far - 52, y + 5], [far - 34, y - 4], [far - 18, y + 3]]; line(cr, 5, '#7a0f2c'); line(cr, 2.2, C.w); line([cr[1], [far - 60, y - 17]], 3, '#7a0f2c'); line([cr[2], [far - 44, y + 18]], 3, '#7a0f2c'); }
  else shatter(far - 44, y, 62, u, 8, 17); };
const arc0 = (x, y, rx, ry, a0, a1) => LK.arc(x, y, rx, ry, a0, a1, 14);
/* ---------- air smashes ---------- */
const lySmashDraw = e => { const f = e.f, mv = e.mv, H = mv.kHits && mv.kHits[0]; if (!H) return; const SU = H.su, k = f.mf - (SU - 1), c = mv.lySmash === 'c', FL = Math.max(6, Math.min(c ? 10 : 26, SU - 1)); if (k < -FL || k > 9) return;
  const tx = (rlX(f, e.o, RL_TECH) - f.x) * f.facing, ty = e.oy + 4, fall = clamp((k + FL) / FL, 0, 1), y = ty + 300 * (1 - fall * fall);
  if (k <= 2) { if (c) { xtal(tx, y + 150, 150, 34, -90); xtal(tx - 24, y + 160, 80, 13, -105); xtal(tx + 24, y + 160, 80, 13, -75); xtal(tx, y + 146, 40, 24, 90); }
    else for (let i = 0; i < 5; i++) { const d = clamp((k + FL - i * 1.5) / FL, 0, 1), o = i - 2; xtal(tx + o * 36, ty + 300 * (1 - d * d) + 70 + Math.abs(o) * 6, 74, 9, -90 - o * 9, { lo: C.l, hi: C.p, top: C.l }); } }
  if (k >= 0) { floorPlate(tx, 44 + k * 4, 10); if (k > 1) shatter(tx, ty + 40, c ? 70 : 50, (k - 1) / 9, 8, 11); if (k < 4) flash(tx, ty + 46, (c ? 70 : 48) * (1 - k * .18)); }
  f.lyFXk = null; };

/* ---------- traps, well, field, orbs ---------- */
const lyBack = e => { const f = e.f, t = e.fr, toX = x => (x - f.x) * f.facing;
  if (f.lyTrap) for (const k of Object.keys(f.lyTrap)) { const T = f.lyTrap[k], g = back(clamp(T.t / LY_TRAP_FORM, 0, 1)), x = toX(T.x), end = LY_TRAP_LIFE - T.t; if (end < 40 && end % 6 < 2) continue;
    floorPlate(x, 34, 9);
    if (k === 'g') { xtal(x - 20, 0, 40 * g, 9, 116); xtal(x + 20, 0, 40 * g, 9, 64); xtal(x - 8, 0, 54 * g, 10, 100); xtal(x + 8, 0, 54 * g, 10, 80); gem(x, 66 * g + Math.sin(t * .09) * 3, 11 * g, 18 * g, Math.sin(t * .04) * .3); } // a closed bud with a heart
    else { at(x, 0, 0, () => { poly([[-18, 4], [-26, 70 * g], [0, 118 * g], [26, 70 * g], [18, 4]], C.d, C.ol, 3); poly([[-13, 10], [-19, 68 * g], [0, 106 * g], [19, 68 * g], [13, 10]], C.m); poly([[-19, 68 * g], [0, 106 * g], [-4, 26], [-13, 10]], C.p); line([[-10, 40], [8, 82 * g]], 3, C.w); line([[-26, 70 * g], [0, 118 * g], [26, 70 * g]], 2, C.l); }); gem(x, 134 * g + Math.sin(t * .09) * 3, 7, 12); } } // a mirror pane
  for (const F of f.lyFX || []) { if (F.done == null) F.done = game.frame; const u = game.frame - F.done, x = toX(F.x); if (u < 26) { const g = back(clamp(u / 4, 0, 1)) * (1 - clamp((u - 18) / 8, 0, 1)); xtal(x, 0, 150 * g, 22, 90); xtal(x - 24, 0, 100 * g, 14, 104); xtal(x + 24, 0, 110 * g, 14, 74); if (u > 14) shatter(x, 90, 60, (u - 14) / 12, 7, 4); } }
  const W = f.lyWell; if (W) { const x = toX(W.x), k = eo((W.max - W.life + 4) / 8) * clamp(W.life / 10, 0, 1);
    floorPlate(x, 70 * k, 11); for (const q of [-1, 1]) xtal(x + q * 34, 0, 44 * k, 10, 90 + q * 34); gem(x, 62 + Math.sin(t * .1) * 4, 22 * k, 36 * k, Math.sin(t * .07) * .25);
    for (let i = 0; i < 8; i++) { const u = (t * .022 + i / 8) % 1, r = W.r * (1 - u * .85), q = i * 2.4 + u * 2.6, px = x + Math.cos(q) * r, py = 26 + Math.sin(q) * r * .16 + u * 22; xtal(px, py, (52 - u * 20) * k, 10 * k, Math.atan2(62 - py, x - px) / RAD); } }
  if (e.awake) { const R = Math.min(1, (SPEC_POWER.psychic.t - f.kAwake) / 14) * Math.min(1, f.kAwake / 30) * LY_FIELD;
    for (let i = 0; i < 12; i++) { const q = i * .5236 + t * .006, x = Math.cos(q) * R, y = Math.sin(q) * R * .06; if (Math.abs(x) > 30) xtal(x, y - 2, 22 + 6 * Math.sin(t * .08 + i), 7, 90 - x / R * 26, { lo: C.m, hi: C.d, top: C.m }); }
    const n = 3; for (let i = 0; i < n; i++) { const q = t * .04 + i * 2.094; if (Math.sin(q) >= 0) gem(Math.cos(q) * 62, e.y + 120 + Math.sin(q) * 16, 9, 17, Math.sin(t * .05 + i) * .3); } } };
const lyFront = e => { const t = e.fr; if (e.awake) for (let i = 0; i < 3; i++) { const q = t * .04 + i * 2.094; if (Math.sin(q) < 0) gem(Math.cos(q) * 62, e.y + 120 + Math.sin(q) * 16, 11, 20, Math.sin(t * .05 + i) * .3); } };

LOOK.psychic = { mute: true, pose, bg, fx };

/* ---------- her old circles and glows, off (for her only) ---------- */
const mine = f => f && f.key === 'psychic';
{ const b = drawHeavyFX; drawHeavyFX = function (f) { if (!mine(f)) return b.apply(this, arguments); }; }
{ const b = lyraGroundCrystal; lyraGroundCrystal = function (f) { if (!mine(f)) return b.apply(this, arguments); }; }
{ const b = drawGiantFistTop; drawGiantFistTop = function (f) { if (!mine(f)) return b.apply(this, arguments); }; }
lySmashFX = function () {}; lyDrawField = function () {};
if (typeof drawOrbs === 'function') { const b = drawOrbs; drawOrbs = function (f) { if (!mine(f)) return b.apply(this, arguments); }; }
drawTriCircle = function (x, y, R, a, spin) { star(x, y, R * .9, spin, a); };
if (typeof drawCrystal === 'function') drawCrystal = function (x, y, r, a, rot) { alpha(a, () => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(1, -1); gem(0, 0, r * .66, r * 1.6); ctx.restore(); }); };
{ const b = drawFighter; drawFighter = function (f) { if (!mine(f)) return b.apply(this, arguments);
  if (!(f.move && f.move.kTackle)) f.lyTr = null;
  const T = f.lyTrap, W = f.lyWell, mv = f.state === 'attack' && f.move, fx0 = mv && mv.drawFX; f.lyTrap = null; f.lyWell = null; if (mv && (STR[mv.label] || mv.lySmash)) mv.drawFX = null;
  try { return b.apply(this, arguments); } finally { f.lyTrap = T; f.lyWell = W; if (mv) mv.drawFX = fx0; } }; }
{ const b = parts.push; parts.push = function (...a) { const f = LK_CUR; if (mine(f)) a = a.filter(p => p.type !== 'lbeam' && p.type !== 'aura'); return a.length ? b.apply(this, a) : this.length; }; }

{ const b = lyRaiseOn; lyRaiseOn = function (f) { return f && f.move && f.move.abNew && mine(f) ? false : b.apply(this, arguments); }; } // (the oar is drawn by its own sweep, where its box is)
{ const b = abnFX; abnFX = function (f) { if (!mine(f)) return b.apply(this, arguments); }; }
/* ---------- her projectiles ---------- */
{ const b = drawProjBase; drawProjBase = function (p) { if (!mine(p.owner) || !['pfist', 'crush', 'lift'].includes(p.type)) return b.apply(this, arguments);
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (p.type === 'pfist') { ctx.translate(p.x, GROUND - p.y); ctx.scale(Math.sign(p.vx) || p.dir, -1); const k = Math.min(1.25, Math.max(.95, p.sc || 1)), a = Math.atan2(p.vy || 0, Math.abs(p.vx) || 1) / RAD;
    ctx.rotate(a * RAD); // a long spear
    xtal(-66 * k, 0, 74 * k, 5 * k, 0, { ol: 2.5 }); xtal(-4 * k, 0, 50 * k, 16 * k, 0); xtal(2 * k, 0, 30 * k, 7 * k, 148); xtal(2 * k, 0, 30 * k, 7 * k, -148); xtal(-52 * k, 0, 22 * k, 6 * k, 160); xtal(-52 * k, 0, 22 * k, 6 * k, -160); }
  else if (p.type === 'crush') { // a falling star of crystal
    p.owner.lyStarAt = { x: p.x, y: p.y, fr: game.frame };
    const al = Math.min(1, p.t / 5), x = p.x, y = GROUND - p.y; if (p.t <= p.hold + 2) { ctx.save(); ctx.translate(x, GROUND); ctx.scale(1, -1); floorPlate(0, 42 * al, 8); ctx.restore(); }
    ctx.translate(x, y); ctx.scale(p.dir, -1); const a = p.juggle ? Math.atan2(-p.vy, p.vx * p.dir) / RAD : -90, R = 40 * al;
    xtal(0, 0, R * 2.6, R * .34, a + 180, { lo: C.m, hi: C.d, top: C.m }); xtal(0, 0, R * 1.7, R * .2, a + 156); xtal(0, 0, R * 1.7, R * .2, a + 204);
    for (let i = 0; i < 6; i++) xtal(0, 0, R * (i ? i === 3 ? .8 : 1.0 : 1.35), R * .3, a + i * 60); gem(0, 0, R * .42, R * .42, p.t * .2); }
  else { const x = p.x, hw = p.hw || 34, k = p.t / p.erupt; ctx.translate(x, GROUND); ctx.scale(1, -1); // a cage
    floorPlate(0, hw * clamp(k * 1.3, 0, 1), 9);
    const H = p.hw && !p.juggle && !p.home ? LY_LIFT_H : 230;
    if (p.t < p.erupt - 1) for (const dx of [-1, -.5, 0, .5, 1]) xtal(dx * hw, 0, 22 * k, 6, 90);
    else { const e = back(clamp((p.t - p.erupt + 2) / 4, 0, 1)), out = 1 - clamp(p.life / 9, 0, 1);
      if (p.life > 6) { const n = p.hw ? 5 : 3; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; xtal(u * hw, 0, H * e * (1 - Math.abs(u) * .14), p.hw ? 9 : 7, 90 + u * 9 * e); }
        for (const yy of [.34, .68]) line([[-hw * .98, H * yy * e - 8], [-hw * .4, H * yy * e + 6], [hw * .5, H * yy * e - 4], [hw * .98, H * yy * e + 6]], 4, C.l); }
      else for (let i = 0; i < 3; i++) shatter((i - 1) * hw * .7, H * (.35 + i * .12), 40, out, 4, i * 5); } }
  ctx.restore(); }; }
}
