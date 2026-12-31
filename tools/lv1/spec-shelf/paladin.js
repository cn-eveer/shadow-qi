'use strict';
/* ALDRIC's ground specials: HIS OWN SWORD AND SHIELD, MADE GIANT. Engraved steel, gold and gold light; the blue panes are the heraldry on a hilt or a shield. The arms close plate by plate, strike with him and break on the blow.
   Rampart Charge = fortress shield with battlements and ram studs, Judgement Thrust = layered sword whose leaves open at the point, Crouching Slash = three broad blades sweeping the floor, Crusader Leap = huge greatsword point first, Rising Blade = leaf blade bursting out of the ground,
   Bulwark Parry = tall wall shield, Riposte Parry = round spiked buckler and its long spike, Aegis = small shields locked into a dome, Floor Breaker = shield edge in the floor, slabs and light come up.
   DRAWING ONLY: frames, reach and damage are the game's. a = frames since the blow goes live. */
(() => {
const { clamp, mix, eo, ei, ss, back, rnd, RAD } = LK, { lin, near } = SP;
const LEAD = '#131a33', RIM = '#fff1c4';
/* three tones each: P steel to the light, S steel in shade, N the fuller, G gold, A gold in shade, C blue pane, D blue in shade, R ruby, L light, K floor stone, Q stone in shade */
const COL = { P: ['#a9bbd8', '#d3dff1', '#f6faff'], S: ['#60759f', '#8298c0', '#aebfdc'], N: ['#37466f', '#4d618f', '#6f86b4'], G: ['#b57a16', '#eab22f', '#ffe48a'], A: ['#74490c', '#ab741d', '#d69c37'], C: ['#1b3b8f', '#2c5cc6', '#6d9dfa'], D: ['#10235e', '#1c3d8e', '#3663bd'], R: ['#7d0d22', '#cb2440', '#ff8088'], L: ['#ffc94a', '#ffedaa', '#ffffff'], K: ['#4a3a44', '#6d5862', '#927b80'], Q: ['#281f2b', '#3d3140', '#57475a'] };

/* ================= metal ================= */
const mid = p => { let x = 0, y = 0; for (const q of p) { x += q[0]; y += q[1]; } return [x / p.length, y / p.length]; };
// the part of a plate on the light's side of a line (up and left)
const facet = (p, c, off, z) => { const r = [], d = q => (q[0] - c[0]) * -0.5 + (q[1] - c[1]) * 0.86 + off; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], A = d(a), B = d(b); if (A >= 0) r.push(a); if ((A >= 0) !== (B >= 0)) { const u = A / (A - B); r.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } } return r.map(q => [c[0] + (q[0] - c[0]) * z, c[1] + (q[1] - c[1]) * z]); };
const put = (Q, p) => { if (p.length < 3) return; Q.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length; i++) Q.lineTo(p[i][0], p[i][1]); Q.closePath(); };
const size = (p, c) => { let r = 0; for (const q of p) r += Math.hypot(q[0] - c[0], q[1] - c[1]); return r / p.length; };
const face = (k, p) => { const c = mid(p), s = size(p, c); return { k, p, c, s, b: facet(p, c, s * 0.3, 1), l: facet(p, c, -s * (0.16 + 0.16 * rnd(c[0] * 0.7 + c[1])), 0.8) }; };
const parse = s => typeof s === 'string' ? s.trim().split('\n').map(l => { const q = l.trim().split(/\s+/); return [q[0], q.slice(1).map(v => v.split(',').map(Number))]; }) : s;
// long plates snap into pieces when the arm breaks: halve across the longer side until they are small
const cut = (p, ax, v, s) => { const r = [], d = q => (q[ax] - v) * s; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], A = d(a), B = d(b); if (A >= 0) r.push(a); if ((A >= 0) !== (B >= 0)) { const u = A / (A - B); r.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]); } } return r; };
const snap = (k, p, max, out) => { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const v of p) { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); } const w = x1 - x0, h = y1 - y0; if (Math.max(w, h) <= max) { out.push(face(k, p)); return out; } const ax = w >= h ? 0 : 1, v = ax ? mix(y0, y1, 0.42 + 0.16 * rnd(x0 + y1)) : mix(x0, x1, 0.42 + 0.16 * rnd(x1 + y0)); for (const s of [1, -1]) { const q = cut(p, ax, v, s); if (q.length > 2) snap(k, q, max, out); } return out; };
// a rigid part: faces 'P x,y x,y ...' (one plate a line); marks = engraving [colour, points, width?]: with a width a line, without a small filled shape
const part = (s, marks = [], max = 40) => { const F = parse(s).map(([k, p]) => face(k, p)), all = new Path2D(), by = {}, S = []; for (const f of F) { put(all, f.p); const g = by[f.k] = by[f.k] || [new Path2D(), new Path2D(), new Path2D()]; put(g[0], f.p); put(g[1], f.b); put(g[2], f.l); snap(f.k, f.p, max, S); } return { F, S, all, by, marks }; };
const T = (x, y, r = 0, s = 1) => ({ x, y, r, s }), pt = (t, x, y) => { const c = Math.cos(t.r * RAD) * t.s, n = Math.sin(t.r * RAD) * t.s; return [t.x + x * c - y * n, t.y + x * n + y * c]; }, sub = (t, x, y, r = 0, s = 1) => { const q = pt(t, x, y); return T(q[0], q[1], t.r + r, t.s * s); };
const I = (p, t, L = 1, dim = 0) => ({ p, t, L, dim }); // one part in its place; L 1 = behind both fighters, 2 = in front; dim = the far side
const LW = 1.7, OW = 5.6, RES = 1.6, SHINE = 'CDRL';
const paint = (c, p, z, dim, r) => { c.lineJoin = 'round'; c.lineCap = 'round'; if (!dim) { c.save(); const C = Math.cos(r * RAD) * z * 1.6, S = Math.sin(r * RAD) * z * 1.6; c.translate(-C + S, S + C); c.strokeStyle = RIM; c.lineWidth = OW * z; c.stroke(p.all); c.restore(); }
  c.strokeStyle = LEAD; c.lineWidth = OW * z; c.stroke(p.all); for (const k in p.by) for (let i = 0; i < (dim || SHINE.indexOf(k) < 0 ? 2 : 3); i++) { c.fillStyle = COL[k][i]; c.fill(p.by[k][i]); }
  c.lineWidth = LW * z; c.stroke(p.all); for (const [col, q, w] of p.marks) { c.beginPath(); q.forEach((v, i) => i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])); if (w) { c.strokeStyle = col; c.lineWidth = w; c.stroke(); } else { c.closePath(); c.fillStyle = col; c.fill(); } }
  if (dim) { c.fillStyle = 'rgba(14,20,56,0.42)'; c.fill(p.all); } };
/* every part is a stiff piece of metal: it is painted once (per eighth of a turn, so that the rim light stays up and left) and then only laid in place */
const solid = it => { const { p, t } = it, z = Math.round((it.w || 1) / t.s * 4) / 4 || 0.25, turn = it.dim ? 0 : Math.round(t.r / 45), key = z + '|' + (it.dim ? 1 : 0) + '|' + (((turn % 8) + 8) % 8); p.pic = p.pic || {}; let q = p.pic[key];
  if (!q) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const f of p.F) for (const v of f.p) { x0 = Math.min(x0, v[0]); x1 = Math.max(x1, v[0]); y0 = Math.min(y0, v[1]); y1 = Math.max(y1, v[1]); } const m = 6 * z + 1, cv = document.createElement('canvas'); x0 -= m; y0 -= m; cv.width = Math.ceil((x1 + m - x0) * RES); cv.height = Math.ceil((y1 + m - y0) * RES); const c = cv.getContext('2d'); c.scale(RES, RES); c.translate(-x0, -y0); paint(c, p, z, it.dim, turn * 45); q = p.pic[key] = { cv, x: x0, y: y0, w: cv.width / RES, h: cv.height / RES }; }
  const k = ctx.imageSmoothingQuality; ctx.save(); ctx.imageSmoothingQuality = 'low'; ctx.translate(t.x, t.y); ctx.rotate(t.r * RAD); ctx.scale(t.s, t.s); ctx.drawImage(q.cv, q.x, q.y, q.w, q.h); ctx.restore(); ctx.imageSmoothingQuality = k; };
/* plates on the way: mode 1 = closing up (k 0..1), mode 2 = broken (k = frames), from = where the blow was, push = speed forward */
const loose = (its, mode, k, o = {}) => { const all = new Path2D(), by = {}; let any = 0, n = 0; const from = o.from || [0, 60], push = o.push == null ? 3 : o.push, life = o.life || 13;
  for (const it of its) if (!it.dim || o.all) for (const f of it.p.S) { n++; const c = pt(it.t, f.c[0], f.c[1]), r1 = rnd(n * 1.3 + 3), r2 = rnd(n * 2.7 + 11); let x = c[0], y = c[1], rot = it.t.r, z = it.t.s;
    if (mode === 1) { const u = eo(clamp(k * 1.6 - r1 * 0.6, 0, 1)); if (u < 0.05) continue; const q = 1 - u; x += (-30 + 36 * (r2 - 0.5)) * q; y += (r1 - 0.4) * 60 * q; rot += (r2 - 0.5) * 110 * q; z *= 0.3 + 0.7 * u; }
    else { const dx = c[0] - from[0], dy = c[1] - from[1], D = Math.hypot(dx, dy) || 1, kk = k - Math.min(4, D / 46); if (kk > 0) { if (kk > life) continue; const v = 1.6 + 3.4 * r1; x += (dx / D * v + push * (0.5 + r2)) * kk; y += (dy / D * v * 0.7 + 2.2 + 2.4 * r2) * kk - 0.4 * kk * kk; rot += (r2 - 0.5) * 34 * kk; z *= 1 - Math.pow(kk / life, 2); if (y < 3) { y = 3; z *= 0.8; } } }
    if (z < 0.08) continue; const C = Math.cos(rot * RAD) * z, S = Math.sin(rot * RAD) * z, m = p => p.map(q => { const X = q[0] - f.c[0], Y = q[1] - f.c[1]; return [x + X * C - Y * S, y + X * S + Y * C]; }); const g = by[f.k] = by[f.k] || [new Path2D(), new Path2D()]; put(all, m(f.p)); put(g[0], m(f.p)); put(g[1], m(f.b)); any = 1; }
  if (!any) return; ctx.lineJoin = 'bevel'; ctx.strokeStyle = LEAD; ctx.lineWidth = 3.6; ctx.stroke(all); for (const q in by) { ctx.fillStyle = COL[q][0]; ctx.fill(by[q][0]); ctx.fillStyle = COL[q][mode === 1 ? 1 : 2]; ctx.fill(by[q][1]); } };
// the whole picture: closed over frames b0..b1, broken from frame br on
const show = (e, its, b0, b1, br, o) => { its = its.filter(i => i.L === SP.part); const t = e.t; if (!its.length || t < b0) return; if (t >= br) return loose(its, 2, t - br + 0.5, o); if (t < b1) return loose(its, 1, lin(t, b0 - 1, b1)); for (const i of its) solid(i); };
// chips of steel, gold and blue from where it struck
const chips = (x, y, a, n, seed, ang, sz = 1, sp = 62, K = 'PGLSPG') => { if (a < 0 || a > 13) return; const by = {}, all = new Path2D(), f = 1 - (a / 13) ** 2; for (let i = 0; i < n; i++) { const q = (ang + (rnd(seed + i * 1.9) - 0.5) * 2 * sp) * RAD, v = sz * (3 + 7 * rnd(seed + i * 2.3)), t = a + 1.2, px = x + Math.cos(q) * v * t, py = Math.max(2, y + Math.sin(q) * v * t - 0.34 * t * t), r = sz * (3.4 + 5.5 * rnd(seed + i * 3.7)) * f, w = i * 2 + a * 0.35 * (i % 2 ? 1 : -1), p = [0, 2.3, 3.6].map((d, j) => [px + Math.cos(w + d) * r * (j ? 1 : 1.7), py + Math.sin(w + d) * r * (j ? 1 : 1.7)]); put(all, p); const k = K[i % K.length]; put(by[k] = by[k] || new Path2D(), p); }
  ctx.lineJoin = 'round'; ctx.strokeStyle = LEAD; ctx.lineWidth = 3; ctx.stroke(all); for (const k in by) { ctx.fillStyle = COL[k][a < 3 ? 2 : 1]; ctx.fill(by[k]); } };
const strike = (e, x, y, ang, seed, sz = 1) => { if (!(e.hit > 0)) return; const b = e.hitKind === 'block' ? 0.7 : 1; chips(x, y, e.hit - 1, 14, seed, ang, sz * b, 80); if (e.hit < 10) star(x, y, e.hit - 1, ang, seed, sz * b); };
// the break itself: a white-gold star of splinters
const star = (x, y, a, ang, seed, sz) => { const g = eo((a + 1.6) / 4.5), f = 1 - ss((a - 2) / 6); if (f <= 0) return; for (const [n, col, L, w, of] of [[8, '#ffcf4e', 46, 6, 3], [7, '#fffdf4', 40, 3.2, 0]]) { ctx.beginPath(); for (let i = 0; i < n; i++) { const q = (ang + (i / (n - 1) - 0.5) * 170 + (rnd(seed + i + of) - 0.5) * 14) * RAD, r1 = sz * L * (0.5 + 0.7 * rnd(seed + i * 2)) * g + 4, r0 = r1 * 0.55 * lin(a, 1, 7), c = Math.cos(q), s = Math.sin(q), h = w * sz * f, m = mix(r0, r1, 0.35); ctx.moveTo(x + c * r1, y + s * r1); ctx.lineTo(x + c * m - s * h, y + s * m + c * h); ctx.lineTo(x + c * r0, y + s * r0); ctx.lineTo(x + c * m + s * h, y + s * m - c * h); ctx.closePath(); } ctx.fillStyle = col; ctx.fill(); } };
const flip = s => parse(s).map(([k, p]) => [k === 'P' ? 'P' : k, p.map(q => [q[0], -q[1]])]), fm = m => m.map(([c, p, w]) => [c, p.map(q => [q[0], -q[1]]), w]);
const INK = '#3b4a75', GOLD = '#f0bd3c', WHITE = '#ffffff', PALE = 'rgba(255,255,255,0.85)';
// a rivet and a cross, engraved or laid on
const oct = (x, y, r) => [0, 1, 2, 3, 4, 5, 6, 7].map(i => [x + Math.cos((i + 0.5) * 45 * RAD) * r, y + Math.sin((i + 0.5) * 45 * RAD) * r]);
const rivet = (x, y, r = 3) => [[LEAD, oct(x, y, r + 1.1)], ['#d9a02a', oct(x, y, r)], ['#fff0b4', oct(x - r * 0.25, y + r * 0.3, r * 0.45)]];
const cross = (x, y, h, w, t) => { const v = (a, b, col) => [col, [[x - a, y - h * 0.62], [x + a, y - h * 0.62], [x + a, y + h * 0.38], [x - a, y + h * 0.38]]], u = (a, col) => [col, [[x - w, y - a], [x + w, y - a], [x + w, y + a], [x - w, y + a]]]; return [v(t + 1.5, 0, LEAD), u(t + 1.5, LEAD), v(t, 0, '#c98a1c'), u(t, '#c98a1c'), [GOLD, [[x - t, y - h * 0.62], [x + t * 0.3, y - h * 0.62], [x + t * 0.3, y + h * 0.38], [x - t, y + h * 0.38]]], [GOLD, [[x - w, y - t * 0.4], [x + w, y - t * 0.4], [x + w, y + t], [x - w, y + t]]]]; };

/* ================= swords (the point is 0,0, the hilt lies toward -x) ================= */
// the huge greatsword
const GSs = `P -152,16 -30,13 0,0 -56,0 -64,5 -152,5
S -152,-16 -30,-13 0,0 -56,0 -64,-5 -152,-5
N -152,5 -64,5 -56,0 -64,-5 -152,-5
G -150,7 -150,40 -157,46 -163,38 -161,12 -161,0 -150,0
A -150,-7 -150,-40 -157,-46 -163,-38 -161,-12 -161,0 -150,0
C -142,0 -156,14 -170,0
D -142,0 -170,0 -156,-14
A -166,6 -178,5 -178,-5 -166,-6
D -178,5 -190,5 -190,-5 -178,-5
A -190,5 -202,5 -202,-5 -190,-5
G -202,8 -212,11 -220,0 -202,0
A -202,-8 -212,-11 -220,0 -202,0`;
const GSm = [[GOLD, [[-140, 0], [-76, 0]], 2.2], [GOLD, [[-128, 3.4], [-122, 0], [-128, -3.4]], 1.6], [GOLD, [[-112, 3.4], [-106, 0], [-112, -3.4]], 1.6], [GOLD, [[-96, 3.4], [-90, 0], [-96, -3.4]], 1.6], [PALE, [[-140, 13.4], [-34, 10.8], [-34, 9.2], [-140, 10.8]]], [INK, [[-138, -9], [-124, -11.5], [-112, -8.6]], 1.2], ...cross(-156, 0.6, 13, 4.6, 1.5), ['#ff8088', oct(-211, 1, 3.6)]];
const GREAT = part(GSs, GSm), GREATd = part(flip(GSs).map(([k, p]) => [({ P: 'S', S: 'P', G: 'A', A: 'G', C: 'D', D: 'C' })[k] || k, p]).map(([k, p]) => [k === 'P' ? 'P' : k, p]), fm(GSm).filter((m, i) => i !== 4));
// the layered sword of light: a spine and two pairs of leaves that open at the point
const SPINE = part(`L -120,5 -30,4.6 0,0 -120,0
G -120,-5 -30,-4.6 0,0 -120,0`, [[WHITE, [[-116, 2.6], [-26, 2.2]], 1.4]]);
const LEAF = s => { const S = `${s > 0 ? 'P' : 'S'} -124,4 -124,15 -104,19 -44,15 -12,2 -46,6 -104,6
${s > 0 ? 'G' : 'A'} -124,15 -122,21 -100,25 -42,20 -12,2 -44,15 -104,19`; return part(s > 0 ? S : flip(S), (s > 0 ? m => m : fm)([[GOLD, [[-114, 11], [-92, 13], [-54, 10.6]], 1.6], [INK, [[-104, 9], [-98, 12.6], [-90, 9.4]], 1.2], [INK, [[-84, 9.4], [-78, 12.6], [-70, 9.2]], 1.2]])); };
const LEAFU = LEAF(1), LEAFD = LEAF(-1), COLLAR = part(`G -112,0 -116,18 -126,30 -138,24 -134,0
A -112,0 -116,-18 -126,-30 -138,-24 -134,0
C -118,0 -126,12 -140,0
D -118,0 -140,0 -126,-12
N -140,5 -166,4 -166,-4 -140,-5
G -166,8 -176,0 -166,-8`, cross(-128, 0.6, 11, 4, 1.3));
const thrust = (x, y, r, op, L) => { const t = T(x, y, r, 1.08), up = sub(t, -96, 10, 26 * op), dn = sub(t, -96, -10, -26 * op); const D = L => I(LEAFD, sub(dn, 96, 10), L), S = L => I(SPINE, t, L), q = [I(LEAFU, sub(up, 96, -10), 1), D(1), S(1), I(COLLAR, t, 1)]; return L > 1 ? q.concat(D(2), S(2)) : q; };
// the broad floor blade: the hand is 0,0, the cutting edge is -y (it leads the sweep)
const FALC = part(`G 6,12 40,20 84,20 122,8 84,12 40,11 8,4
S 8,4 40,11 84,12 122,8 84,-2 40,-4 10,-4
P 10,-4 40,-4 84,-2 122,8 146,-14 118,-24 78,-30 38,-24 12,-12
L 12,-12 38,-24 78,-30 118,-24 146,-14 116,-32 76,-40 34,-32 10,-17`, [[GOLD, [[26, 3.4], [50, 5], [78, 5.4]], 2], [INK, [[34, -12], [44, -16], [56, -12], [68, -17], [80, -13]], 1.6], [PALE, [[24, -8], [74, -9], [112, -4], [74, -6.4], [24, -6]]]]);
// the leaf blade that comes out of the ground (point up = along +x again)
const LEAFs = `P 0,0 -30,15 -70,25 -108,22 -150,15 -178,15 -178,5 -84,5 -62,0
S 0,0 -30,-15 -70,-25 -108,-22 -150,-15 -178,-15 -178,-5 -84,-5 -62,0
N -62,0 -84,5 -178,5 -178,-5 -84,-5`;
const RISE = part(LEAFs, [[GOLD, [[-70, 0], [-178, 0]], 2.2], ...cross(-112, 0, 1, 1, 0.1).slice(0, 0), [GOLD, [[-92, 4], [-84, 0], [-92, -4]], 1.6], [GOLD, [[-108, 4], [-100, 0], [-108, -4]], 1.6], [GOLD, [[-124, 4], [-116, 0], [-124, -4]], 1.6], [PALE, [[-14, 5], [-34, 12.4], [-70, 21.6], [-100, 19.6], [-70, 19], [-36, 9.8]]], [INK, [[-74, 10], [-90, 16], [-106, 10], [-122, 14]], 1.4], [INK, [[-74, -10], [-90, -16], [-106, -10], [-122, -14]], 1.4], ['#d9a02a', oct(-68, 0, 0.1)]]);

/* ================= shields ================= */
// the fortress shield: battlements, a gold rim with rivets, his cross on blue panes, a thick leading side with three ram studs
const FORT = part(`P -44,54 -44,70 -28,70 -28,54
P -18,54 -18,72 -2,72 -2,54
P 8,54 8,72 24,72 24,54
S -46,44 -46,56 30,56 30,44
G -46,44 -46,-6 -36,-34 -8,-66 -8,-54 -28,-30 -36,-6 -36,44
G -46,44 30,44 22,35 -36,35
A 30,44 30,-6 22,-34 -8,-66 -8,-54 14,-30 21,-6 21,35
C -36,35 -8,35 -8,2 -36,2
D -8,35 21,35 21,2 -8,2
D -36,2 -8,2 -8,-54 -28,-30 -36,-6
C -8,2 21,2 21,-6 14,-30 -8,-54
N 30,56 40,50 40,-6 30,-36 -8,-66 22,-34 30,-6
P 38,44 41,24 60,34
S 38,24 41,24 60,34 39,34
P 38,20 41,-2 64,9
S 38,-2 41,-2 64,9 39,9
P 36,-6 36,-26 54,-17
S 34,-26 36,-26 54,-17 37,-17`, [...cross(-8, 2, 74, 22, 5), ...rivet(-41, 38), ...rivet(-41, 16), ...rivet(-41, -6), ...rivet(-31, -32), ...rivet(26, 38), ...rivet(26, 16), ...rivet(26, -6), ...rivet(16, -32), [INK, [[-36, 63], [-36, 58]], 1.6], [INK, [[-10, 64], [-10, 58]], 1.6], [INK, [[16, 64], [16, 58]], 1.6], [PALE, [[-33, 32], [-20, 32], [-33, 14]]]]);
// the tall wall shield in three sections that slide apart
const WALL = [part(`P -24,40 -16,48 0,52 0,0 -24,0
S 24,40 16,48 0,52 0,0 24,0
G -30,40 -20,54 0,59 0,51 -16,46 -23,38 -23,0 -30,0
A 30,40 20,54 0,59 0,51 16,46 23,38 23,0 30,0
C -15,34 0,40 0,6 -15,6
D 15,34 0,40 0,6 15,6`, [...cross(0, 25, 26, 9, 2.6), ...rivet(-26.5, 32, 2.4), ...rivet(26.5, 32, 2.4), ...rivet(-26.5, 8, 2.4), ...rivet(26.5, 8, 2.4)]), part(`P -23,42 0,42 0,0 -23,0
S 23,42 0,42 0,0 23,0
G -30,42 -23,42 -23,0 -30,0
A 30,42 23,42 23,0 30,0
G -32,46 0,46 0,38 -32,38
A 32,46 0,46 0,38 32,38`, [...rivet(-26, 42, 2.8), ...rivet(26, 42, 2.8), ...rivet(0, 42, 2.8), [INK, [[-16, 6], [-16, 32], [-6, 32]], 1.6], [INK, [[16, 6], [16, 32], [6, 32]], 1.6], [GOLD, [[0, 8], [0, 32]], 2.4], [GOLD, [[-6, 14], [0, 8], [6, 14]], 2]]), part(`P -23,44 0,44 0,-2 -10,2 -23,12
S 23,44 0,44 0,-2 10,2 23,12
G -30,44 -23,44 -23,12 -10,2 0,-2 0,-10 -14,-5 -30,8
A 30,44 23,44 23,12 10,2 0,-2 0,-10 14,-5 30,8
G -32,48 0,48 0,40 -32,40
A 32,48 0,48 0,40 32,40`, [...rivet(-26, 44, 2.8), ...rivet(26, 44, 2.8), ...rivet(0, 44, 2.8), [INK, [[-16, 34], [-16, 14], [-6, 8]], 1.6], [INK, [[16, 34], [16, 14], [6, 8]], 1.6], [GOLD, [[0, 10], [0, 34]], 2.4]])];
const wall = (x, y, r, k, s, L) => { const t = T(x, y, r, s); return [I(WALL[2], sub(t, 0, 0), L), I(WALL[1], sub(t, 0, mix(8, 44, k)), L), I(WALL[0], sub(t, 0, mix(16, 86, k)), L)]; };
// the round buckler, seen from the front
const BUCK = (() => { const P = (r, a) => [Math.cos(a * RAD) * r, Math.sin(a * RAD) * r], F = []; for (let i = 0; i < 8; i++) { const a = i * 45; F.push([i < 3 || i === 7 ? 'S' : 'P', [P(37, a + 12), P(37, a + 33), P(52, a + 22.5)]]); }
  for (let i = 0; i < 8; i++) { const a = i * 45, lit = i > 0 && i < 5; F.push([lit ? 'G' : 'A', [P(40, a), P(40, a + 22.5), P(40, a + 45), P(31, a + 45), P(31, a + 22.5), P(31, a)]], [i % 2 ? (lit ? 'P' : 'S') : (lit ? 'C' : 'D'), [P(31, a), P(31, a + 22.5), P(31, a + 45), P(13, a + 45), P(13, a)]]); } F.push(['G', [P(14, 45), P(14, 90), P(14, 135), P(14, 180), P(14, 225), [0, 0]]], ['A', [P(14, 225), P(14, 270), P(14, 315), P(14, 0), P(14, 45), [0, 0]]]);
  const m = []; for (let i = 0; i < 8; i++) { const p = P(35.5, i * 45); m.push(...rivet(p[0], p[1], 2.3)); if (i % 2) { const q = P(26, i * 45 + 22.5), o = P(17, i * 45 + 22.5), l = P(21.5, i * 45 + 13), r = P(21.5, i * 45 + 32); m.push([INK, [q, l, o, r, q], 1.3]); } else { const q = P(27, i * 45 + 22.5), o = P(16, i * 45 + 22.5); m.push([GOLD, [q, o], 2.4]); } } m.push(['#fff0b4', [P(9, 100), P(9, 170), P(3, 135)]]); return part(F, m, 30); })();
// the same buckler edge-on, its spike grown to a lance (the point is 0,0)
const SPIKE = part(`P 0,0 -84,9 -84,0
S 0,0 -84,-9 -84,0
G -80,13 -92,16 -92,0 -80,0
A -80,-13 -92,-16 -92,0 -80,0
C -90,34 -100,36 -106,20 -106,0 -86,0 -86,20
D -90,-34 -100,-36 -106,-20 -106,0 -86,0 -86,-20
G -98,44 -106,42 -112,20 -112,0 -104,0 -103,22 -96,38
A -98,-44 -106,-42 -112,-20 -112,0 -104,0 -103,-22 -96,-38
P -92,42 -100,46 -90,58
S -92,-42 -100,-46 -90,-58`, [[PALE, [[-10, 0.8], [-80, 6.4], [-80, 4]]], [GOLD, [[-78, -4], [-40, -2.2]], 1.6], ...rivet(-100, 28, 2), ...rivet(-100, -28, 2), ...rivet(-103, 0, 2)]);
// a small kite of his, for the dome
const KITE = part(`G -15,17 0,19 0,13 -10,12 -10,-3 0,-17 0,-24 -15,-5
A 15,17 0,19 0,13 10,12 10,-3 0,-17 0,-24 15,-5
C -10,12 0,13 0,-17 -10,-3
D 10,12 0,13 0,-17 10,-3`, [[GOLD, [[0, 9], [0, -9]], 3], [GOLD, [[-5.6, 3], [5.6, 3]], 3], [PALE, [[-8.6, 10], [-4, 10.6], [-8.6, 3]]]], 24);
// the edge that opens the floor: his kite shield grown, seen from the side of its rim, point down (the point is 0,0)
const EDGE = part(`G -8,2 0,-8 6,6 10,40 10,92 2,108 -2,92 -2,40
P -8,2 -2,40 -2,92 2,108 -14,102 -20,88 -20,42
C -20,42 -20,88 -14,102 -30,96 -38,82 -36,48
A -36,48 -38,82 -30,96 -36,98 -46,84 -44,48 -8,2 -20,42`, [...rivet(4, 88, 2.6), ...rivet(4, 64, 2.6), ...rivet(4, 40, 2.6), [INK, [[-11, 40], [-12, 88]], 1.6], [GOLD, [[-28, 58], [-29, 86]], 3], [GOLD, [[-34, 74], [-23, 75]], 3]]);
/* floor slabs and wedges of light (the floor is y 0) */
const SLAB = [part('K -15,-8 -17,24 -6,34 0,-8\nQ -6,34 13,22 15,-8 0,-8', [['#a8929a', [[-14, 23], [-6, 31], [-5, 28], [-12, 20]]]]), part('K -13,-8 -10,30 2,-8\nQ -10,30 8,38 14,-8 2,-8', [['#a8929a', [[-8, 29], [6, 35], [5, 32], [-7, 26]]]]), part('K -18,-8 -12,17 6,21 3,-8\nQ 6,21 18,10 19,-8 3,-8', [['#a8929a', [[-11, 15.4], [5, 19], [5, 16.6], [-10, 13]]]])];
const WEDGE = part('L -9,-8 -3,44 1,-8\nG -3,44 10,-8 1,-8');
// slabs thrown up round a spot: k = height 0..1.1
const slabs = (x, k, s, seed, n = 4, w = 26) => { const its = []; if (k > 0.04) for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0; its.push(I(SLAB[(i + seed) % 3], T(x + u * w, -4 - 40 * s * (1 - k), -u * 34 + (rnd(seed + i) - 0.5) * 16, s * (0.8 + 0.3 * rnd(seed + i * 3))), 2)); } return its; };
const crack = (x0, x1, k, al) => { if (k <= 0 || al <= 0) return; const q = []; for (let i = 0; i <= 12; i++) q.push([mix(x0, mix(x0, x1, k), i / 12), -3 + (i % 2 ? 3 : -2) * (0.5 + rnd(i))]); LK.alpha(al, () => { LK.line(q, 7, LEAD); LK.line(q, 2.6, COL.L[0]); }); };

/* ================= the moves ================= */
const KS = {};
/* RAMPART CHARGE: the fortress shield closes in front of his own and rams, studs first */
KS.fort = { beast(e) { const t = e.t, a = t - e.S, low = other(e.f), tx = near(e, low && low.state !== 'attack' && /crouch/.test(low.state) || low && low.crouching ? 26 : 14, 88, 134), sz = mix(0.72, 0.94, lin(tx, 92, 124)), run = Math.min(118, tx - 12), x = a < -3 ? run - 12 * Math.sin(lin(a, -9, -3) * Math.PI) : mix(run - 14, tx, eo(lin(a, -3, 0))) - (e.hit ? 8 * Math.sin(lin(a, 1, 7) * Math.PI) : 0), r = a < 0 ? mix(5, -7, ss(lin(a, -4, 0))) : mix(-7, 2, lin(a, 1, 7)), y = mix(58, 66, lin(tx, 92, 124)) + (a < -1 ? 2.4 * Math.abs(Math.sin(t * 0.6)) : 0);
    show(e, [I(FORT, sub(T(x, y, r, sz), -62, 0), a < -3 ? 1 : 2)], 3, 9, e.S + 8, { from: [tx, 70], push: e.hit ? 1 : 2 }); if (SP.part === 2) strike(e, tx, 80, 20, 5, 1.2); },
  fx(e) { SP.dust(-40, e.t - e.S + 1, 7, 3, -1); } };
/* JUDGEMENT THRUST: the sword of light is drawn back over his shoulder, shoots along his blade; its leaves open at the point */
KS.thrust = { beast(e) { const t = e.t, a = t - e.S, tx = near(e, 8, 84, 186), y1 = clamp(e.J.h1[1], 86, 112), d = ei(lin(a, -4, 0)), x = mix(74 - 16 * ss(lin(a, -11, -5)), tx, d), y = mix(150, y1, ss(lin(a, -6, -1))), r = mix(-9, 0, ss(lin(a, -7, -1))), op = a < 0 ? 0.25 * (1 - lin(a, -8, -3)) : back(lin(a, 0, 4));
    ctx.save(); if (SP.part === 2) { ctx.beginPath(); ctx.rect(e.J.h1[0] + 5, -50, 400, 400); ctx.clip(); } show(e, thrust(x, y, r, op, a < -2 ? 1 : 2), 4, 10, e.S + 8, { from: [tx, y1], push: 2.4 }); ctx.restore(); if (SP.part === 2) strike(e, tx + 4, y1, 0, 12, 1.2); } };
/* CROUCHING SLASH: three broad blades swing round over the floor, one behind the other, edge first */
KS.sweep = { beast(e) { const t = e.t, a = t - e.S, hx = 14, tx = near(e, 0, 84, 148), s = clamp((tx - hx) / 142, 0.55, 1), w = a < 0 ? mix(mix(176, 188, ss(lin(a, -10, -4))), 8, ei(lin(a, -4, 0))) : mix(8, -6, eo(lin(a, 0, 4))), fan = a < -4 ? 0.25 : a < 0 ? 1 : 1 - 0.5 * lin(a, 2, 8), front = w < 40, its = [];
    if (SP.part !== (front ? 2 : 1)) return; for (let i = 2; i >= 0; i--) { const q = T(0, 0, w + i * 24 * fan, s * (1 - 0.06 * i)); if (i) its.push(I(FALC, q, SP.part, 1)); else its.push(I(FALC, q, SP.part)); }
    ctx.save(); ctx.translate(hx, 15); ctx.scale(1, 0.46); show(e, its, 4, 9, e.S + 8, { from: [tx - hx, 20], push: 2, all: 1 }); ctx.restore(); if (SP.part === 2) strike(e, tx, 24, 40, 21, 0.95); },
  fx(e) { SP.dust(40, e.t - e.S + 1, 6, 9, 1); } };
/* CRUSADER LEAP: the huge greatsword turns over above him and falls point first */
KS.fall = { beast(e) { const t = e.t, a = t - e.S, tx = near(e, 12, 66, 140), dn = ei(lin(a, -5, 0)), up = ss(lin(t, 8, 16)), r = mix(mix(20, -58, up), -66, dn), x = mix(mix(46, 58, up), tx, dn), y = mix(e.y + mix(120, 96, up), a > 0 ? -8 : 2, dn), L = 1; const k = back(lin(a, 0, 3)) * (1 - 0.3 * lin(a, 5, 9));
    show(e, [I(GREATd, T(x, y, r, 0.96), L)], 3, 10, e.S + 9, { from: [tx, 20], push: 1 }); if (SP.part === 2) { SP.above(() => show(e, slabs(tx, k, 0.95, 4, 4, 30), 0, 0, e.S + 8, { from: [tx, 0], push: 0.6 })); strike(e, tx, 48, 60, 31, 1.2); } },
  fx(e) { SP.dust(near(e, 12, 66, 140), e.t - e.S, 8, 6, 1); } };
/* RISING BLADE: the point shows in the floor, then the leaf blade bursts out along his cut; it rises on through the hit pause (its own clock, for drawing only) */
KS.rise = { beast(e) { const f = e.f, t = e.t, a = t - e.S; if (!f.agG || f.agG.mv !== e.mv) f.agG = { mv: e.mv, g: null, a: 0 }; const G = f.agG; if (e.hit > 0 && G.g == null) { G.g = globalT; G.a = Math.max(0, a); } const c = G.g == null ? a : G.a + globalT - G.g;
    const tx = near(e, 34, 70, 154), peek = eo(lin(t, 4, 11)), sg = eo(lin(a, -3, 0)), up = back(lin(c, 0, 4)), h = 22 * peek + 66 * sg + 108 * up, r = 82 - 6 * up, bx = tx - 6 - 10 * (1 - sg), br = c >= 13 ? Math.min(t, e.S + 13) - (c - 13) * (G.g == null ? 0 : 1) : 1e9, o = { from: [tx, 60], push: 1, all: 1 }, k = 0.4 * peek + 0.65 * sg - 0.3 * lin(c, 8, 13);
    if (SP.part === 1) crack(24, bx + 34, peek, 1 - lin(c, 9, 15)); SP.above(() => show(e, [I(RISE, T(bx + Math.cos(r * RAD) * h, h, r, 1.06), 1), ...slabs(bx, k, 0.86, 2, 4, 32)], 0, 0, br, o)); if (SP.part === 2) strike(e, tx + 20, 88, 78, 41, 1); },
  fx(e) { SP.dust(near(e, 34, 70, 154), e.t - e.S + 1, 7, 12, 1); } };
/* FLOOR BREAKER: the grown shield comes down on its point; the floor opens and slabs and wedges of light stand up one after another */
KS.edge = { beast(e) { const t = e.t, a = t - e.S, x0 = 86, x1 = near(e, -4, 112, 192), n = clamp(Math.round((x1 - x0) / 25) + 1, 3, 6), dn = ei(lin(a, -6, -2)), sx = 80;
    if (SP.part === 1) { SP.above(() => show(e, [I(EDGE, T(mix(sx - 26, sx, dn), mix(70 + 6 * Math.sin(lin(t, 8, 14) * Math.PI), -14, dn), mix(-16, 4, dn), 1.08), 1)], 3, 9, e.S + 11, { from: [sx, 30], push: 0.4 })); crack(sx, x1 + 8, lin(a, -3, 0), 1 - lin(a, 13, 20)); return; }
    const its = []; for (let i = 0; i < n; i++) { const u = i / (n - 1), g = back(lin(a, -2.6 + 1.6 * u, -0.6 + 1.8 * u)) * (1 - 0.25 * lin(a, 6, 11)); if (g <= 0.05) continue; const s = 0.86 + 0.2 * u, x = mix(x0 + 8, x1, u); its.push(I(i % 2 ? WEDGE : SLAB[i % 3], T(x, -46 * s * (1 - Math.min(1.06, g)), (i % 2 ? -8 : 12) - 14 * u, s), 2)); }
    SP.above(() => show(e, its, 0, 0, e.S + 11, { from: [x0, 0], push: 1.2 })); strike(e, x1 - 2, 34, 90, 51, 1); },
  fx(e) { SP.dust(80, e.t - e.S + 3, 7, 15, 1); } };
/* BULWARK PARRY: the wall shield drops open in three sections in front of his own; the shove drives it into them */
const stance = (e, its, from) => show(e, its, 1, Math.max(3, e.S - 1), e.end + 1, { from, push: -0.6, life: 10 });
KS.wall = { beast(e) { if (SP.part !== 2) return; const x = clamp(e.J.h2[0] + 24, 48, 62), k = back(lin(e.t, 2, e.S)); stance(e, wall(x, 9 + 60 * (1 - Math.min(1, k)), -2, k, 0.88, 2), [x, 80]); } };
KS.shove = { beast(e) { const a = e.t - e.S, tx = near(e, 24, 64, 112), x = mix(Math.min(54, e.dist - 32), tx - 22, eo(lin(a, -2, 1))); SP.above(() => show(e, wall(x, 12, -9 * lin(a, -2, 1), 1, 0.8, a < 0 ? 1 : 2), 0, 0, e.S + 4, { from: [x - 40, 80], push: 4 })); if (SP.part === 2) strike(e, tx + 10, 92, 0, 61, 1.1); } };
/* RIPOSTE PARRY: the round spiked buckler turns and locks; the answer is its spike */
KS.buckler = { beast(e) { if (SP.part !== 2) return; const x = clamp(e.J.h2[0] + 24, 50, 64), y = clamp(e.J.h2[1] - 14, 74, 90); stance(e, [I(BUCK, T(x, y, -130 * (1 - eo(lin(e.t, 1, e.S))), 0.92), 2)], [x, y]); } };
KS.answer = { beast(e) { if (SP.part !== 2) return; const a = e.t - e.S, tx = near(e, 4, 100, 172), y = clamp(e.J.h1[1], 78, 104), x = mix(104, tx, ei(lin(a, -3, 0))); show(e, [I(SPIKE, T(x, y, 0, 0.94), 2)], 0, 0, e.S + 6, { from: [tx, y], push: 2 }); strike(e, tx + 2, y, 0, 71, 1.15); } };
/* AEGIS: small kites fly out of his shield and lock into a dome: an arch behind him, a low row in front. They stay while the Aegis lasts */
const NB = 9, dome = i => { const u = i / (NB - 1), an = mix(-8, 188, u) * RAD; return T(-2 + Math.cos(an) * 66, 62 + Math.sin(an) * 82, an / RAD - 90, i % 2 ? 1.02 : 1.12); }, row = i => T(mix(-46, 46, i / 3), 24 - 5 * Math.sin(i / 3 * Math.PI), mix(-14, 14, i / 3), 0.98);
const aegis = (o, wob, h) => ({ back: Array.from({ length: NB }, (_, j) => (j * 2) % NB).map(i => { const q = dome(i), k = clamp(o * 1.7 - Math.abs(i - 1) * 0.09, 0, 1), s = 1 + 0.06 * h * (i < 3 ? 1 : 0); return k <= 0.02 ? null : I(KITE, T(mix(30, q.x * s, back(k)), mix(84, q.y + wob * (i % 2 ? 1 : -1), back(k)), q.r * k + 200 * (1 - k), q.s * (0.4 + 0.6 * k)), 1); }).map(i => (i && (i.w = 0.7), i)).filter(Boolean), front: [0, 3, 1, 2].map(i => { const q = row(i), k = clamp(o * 1.7 - 0.5 - i * 0.06, 0, 1); return k <= 0.02 ? null : I(KITE, T(mix(30, q.x, back(k)), mix(84, q.y + wob * (i % 2 ? 0.6 : -0.6), back(k)), q.r + 160 * (1 - k), q.s * (0.4 + 0.6 * k)), 2); }).map(i => (i && (i.w = 0.7), i)).filter(Boolean) });
KS.aegis = { beast(e) { if (e.f.aegisT > 0) return; const o = lin(e.t, 1, 9) * 0.62, g = aegis(o, 0, 0); (SP.part === 1 ? g.back : g.front).forEach(solid); } };
const ward = (f, side) => { const age = 240 - f.aegisT, h = f.aegisHitT != null ? clamp(1 - (game.frame - f.aegisHitT) / 9, 0, 1) : 0, g = aegis(Math.min(1, 0.6 + age / 14), Math.sin(game.frame * 0.09) * 1.2, h)[side]; ctx.save(); ctx.translate(f.x, GROUND - f.y); ctx.scale(f.facing, -1); try { if (f.aegisT < 14) loose(g, 2, 14 - f.aegisT, { from: [0, 70], push: 0, life: 12 }); else g.forEach(solid); if (h > 0 && side === 'front') chips(66, 88, (1 - h) * 9, 7, f.aegisHitT, 20, 0.8); } finally { ctx.restore(); } };
{ const base = drawAegis; drawAegis = function (f) { if (f.key !== 'paladin') return base.apply(this, arguments); if (f.aegisT > 0) ward(f, 'front'); }; }
{ const base = drawFighter; drawFighter = function (f) { if (f && f.key === 'paladin' && f.aegisT > 0) ward(f, 'back'); return base.apply(this, arguments); }; }

const NAME = { 'Rampart Charge': 'fort', 'Judgement Thrust': 'thrust', 'Crouching Slash': 'sweep', 'Crusader Leap': 'fall', 'Rising Blade': 'rise', 'Floor Breaker': 'edge', 'Bulwark Parry': 'wall', 'Shield Shove': 'shove', 'Riposte Parry': 'buckler', 'Aegis': 'aegis' };
SP.add('paladin', (l, id) => id === 'plRiposte' ? 'answer' : NAME[l] || null, KS);
})();
