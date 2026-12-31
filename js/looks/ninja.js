'use strict';
/* Kuro — crimson-edged black blade-light. Deep = near-black ink pulled at speed, a hot crimson edge, a thin pale core line. */
{
const INK = '#0c0812', CR = '#e0263a', HOT = '#ff5a44', CORE = '#ffe9dc', DK = '#8c0f24';
let RAW = false;
const { clamp, mix, eo, ei, ss, back, rnd, RAD } = LK, PL = PAL.ninja, OLD = LOOK.ninja;
const bez = (a, b, c, n = 16) => { const r = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u; r.push([v * v * a[0] + 2 * v * u * b[0] + u * u * c[0], v * v * a[1] + 2 * v * u * b[1] + u * u * c[1]]); } return r; };
const arcP = (x, y, rx, ry, a0, a1, n = 20) => LK.arc(x, y, rx, ry, a0, a1, n);
// ribbon between two offsets (in units of the local width) of a centre line
const band = (pts, wf, o0, o1, col) => { const n = pts.length, A = [], B = [];
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, w = wf(i / (n - 1)), p = pts[i];
    A.push([p[0] + nx * w * o0, p[1] + ny * w * o0]); B.push([p[0] + nx * w * o1, p[1] + ny * w * o1]); }
  LK.path(A.concat(B.reverse()), true); ctx.fillStyle = col; ctx.fill(); };
/* the blade: pts tail -> head, W = half width, side = which side burns, k grown 0..1, f thinned 0..1 */
const blade = (pts, W, side = 1, k = 1, f = 0, o = {}) => {
  if (f >= 1 || k <= 0) return; const n = pts.length - 1, a = Math.floor(clamp(f * 0.8, 0, 0.8) * n), b = Math.max(a + 3, Math.round(clamp(k, 0, 1) * n)), q = pts.slice(a, b + 1); if (q.length < 3) return;
  const th = W * Math.pow(1 - f, 0.7), wf = u => th * 1.3 * Math.pow(u, 1.1) * Math.pow(Math.max(0, 1 - Math.pow(u, 6)), 0.8), s = side;
  LT.add(0.2 * (1 - f), () => band(q, wf, 1.9 * s, -1.1 * s, CR));
  band(q, wf, 0.95 * s, -1 * s, PL.deep);
  band(q, wf, 1.02 * s, 0.42 * s, CR); band(q, wf, 0.9 * s, 0.6 * s, HOT); band(q, wf, 0.78 * s, 0.64 * s, o.core || CORE);
  // dry brush: two thin slivers torn off the back of the stroke
  const m = Math.max(4, Math.round(q.length * 0.72)), t = q.slice(0, m), sl = (off, w, col) => band(t, u => w * Math.sin(Math.PI * u) * (1 - f), off * th / Math.max(1, w) + 1, off * th / Math.max(1, w) - 1, col);
  sl(-1.45 * s, 1.9, PL.deep); sl(-1.95 * s, 1.1, DK); sl(1.45 * s, 0.8, HOT);
};
const straight = (x0, y0, x1, y1) => bez([x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2], [x1, y1]);

/* ---- steel ---- */
const fp = (pts, col) => { LK.path(pts, true); ctx.fillStyle = col; ctx.fill(); }; // flat, never haloed
const STEEL = '#c9d6ea', EDGE = '#f4f9ff', SP = { halo: '#8fa8d0', deep: '#0c0a12', mid: '#c9d6ea', core: '#ffffff', acc: CR };
const kunai = (x, y, a, k = 1) => LK.at(x, y, a * RAD, () => { fp([[19, 0], [5, 5.5], [-3, 0], [5, -5.5]], '#141826'); fp([[18, 0], [5, 4.4], [-2, 0]], STEEL); LK.line([[-3, 0], [-13, 0]], 3, '#141826'); ctx.strokeStyle = STEEL; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(-17, 0, 3.6, 0, 7); ctx.stroke(); }, k);
const shuriken = (x, y, rad, rot) => { const p = []; for (let i = 0; i < 8; i++) { const a = rot + i * Math.PI / 4, q = i % 2 ? rad * 0.3 : rad; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
  fp(p, '#222a3c'); for (let i = 0; i < 8; i += 2) fp([p[i], p[i + 1], [x, y]], STEEL); LK.line(p.concat([p[0]]), 1, EDGE); LK.disc(x, y, rad * 0.14, '#0c0a12'); };
const wire = (pts, al = 1) => LK.alpha(al, () => LK.line(pts, 1.1, EDGE));
// ink smoke is brush strokes: thick where it starts, curling to a point, one thin violet-grey side
const SMK = '#0c0a14', LIT = '#6a6288';
const wisp = (pts, w, al) => { if (al <= 0.02) return; const wf = u => w * Math.pow(1 - u, 0.85) * (0.55 + 0.45 * Math.min(1, u * 5)); LK.alpha(al, () => { band(pts, wf, 1, -1, SMK); band(pts, wf, 1, 0.62, LIT); }); };
const curl = (x, y, R, a0, sweep, w, al) => { if (al <= 0.02 || R <= 1) return; for (let i = 0; i < 4; i++) { const an = (a0 + i * 90) * RAD, r = R * (1.15 - i * 0.12), px = x + Math.cos(an) * R * 0.6, py = y + Math.sin(an) * R * 0.45, lit = i === 1, c = lit ? '104,96,138' : '20,17,34', A = (lit ? 0.4 : 0.65) * al, g = ctx.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, 'rgba(' + c + ',' + A.toFixed(2) + ')'); g.addColorStop(0.55, 'rgba(' + c + ',' + (A * 0.6).toFixed(2) + ')'); g.addColorStop(1, 'rgba(' + c + ',0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r, 0, 6.2832); ctx.fill(); } }; // soft smoke, no outline
const haze = (x, y, R, al) => { if (al <= 0.02) return; ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.45); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(12,10,20,' + al.toFixed(2) + ')'); g.addColorStop(1, 'rgba(12,10,20,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 6.2832); ctx.fill(); ctx.restore(); };
// he vanishes: five strokes burst off the floor in 3 frames and are gone by 10
const vanish = (x, y, a, big = 1, leaves) => { if (a < 0 || a >= 10) return; const g = eo((a + 1) / 3), al = 1 - clamp((a - 4) / 6, 0, 1), up = Math.max(0, a - 3) * 7;
  // billows of soft ink smoke, no outline: small and dense at first, wide and thin at the end
  for (let i = 0; i < 11; i++) { const an = i * 2.4, q = Math.sqrt(i / 11), R = (24 + 20 * rnd(i + 3)) * big * (0.6 + 0.5 * g) * (1 + a * 0.05), px = x + Math.cos(an) * q * 46 * big * (0.5 + 0.5 * g + a * 0.03), py = 46 * big + Math.sin(an) * q * 44 * big * g + up * 0.7 * (0.5 + rnd(i)); const lit = i % 4 === 1, G0 = ctx.createRadialGradient(px - R * 0.2, py + R * 0.25, 0, px, py, R), c = lit ? '104,96,138' : '20,17,34', A = (lit ? 0.5 : 0.8) * al; G0.addColorStop(0, 'rgba(' + c + ',' + A.toFixed(2) + ')'); G0.addColorStop(0.55, 'rgba(' + c + ',' + (A * 0.62).toFixed(2) + ')'); G0.addColorStop(1, 'rgba(' + c + ',0)'); ctx.fillStyle = G0; ctx.beginPath(); ctx.arc(px, py, R, 0, 6.2832); ctx.fill(); }
  if (leaves) for (const d of [-1, 1]) LK.alpha(al, () => LK.at(x + d * (24 + a * 7), 66 + d * 16 - a * a * 0.3, d * 0.6 + a * 0.3, () => { fp([[-9, 0], [0, 3.2], [10, 0], [0, -3.2]], '#3d5a46'); LK.line([[-8, 0], [8, 0]], 0.8, '#9ab89a'); })); };
const motifOf = l => /Stampede|Tackle|Guard Dash|Desperation|Vanish/i.test(l) ? 'pellet' : /Snake|Rising Fang|Chain/i.test(l) ? 'wire' : /Cross|Dog|Claw|Boar|Tiger/i.test(l) ? 'kunai' : 'shuriken';
// one ninja tool per technique, inside the reach of the blow
function motif(e, kind, x, y, a) {
  if (a < 0 || a > 9) return; const al = 1 - clamp((a - 5) / 4, 0, 1), k = eo((a + 1) / 3);
  LK.alpha(al, () => {
    if (kind === 'shuriken') { const X = x - 30 + k * 40; wire([[X - 70, y + 3], [X - 16, y + 1]], 0.7); shuriken(X, y + 2, 13, a * 0.9); }
    else if (kind === 'kunai') { for (let i = -1; i <= 1; i++) { const X = x - 34 + k * 40 - Math.abs(i) * 10, Y = Math.max(8, y + i * 17); wire([[X - 62, Y - i * 12], [X - 16, Y - i * 2]], 0.6); kunai(X, Y, i * 11, 0.95); } }
    else if (kind === 'wire') { const p = []; for (let i = 0; i <= 20; i++) { const u = i / 20; p.push([x - 90 + u * 100 * k, Math.max(6, y - 34 * (1 - u) + Math.sin(u * 11 - a) * 13 * (1 - u))]); } wire(p); kunai(p[20][0] + 12, p[20][1], 8, 1); }
    else { for (let i = 0; i < 3; i++) curl(x - 46 - i * 34, Math.max(12, e.y + 16 + i * 7), 12 + a * 2, 30 + i * 90 + a * 20, 260, 7 - i, al); shuriken(x - 20, y + 12, 6, a); } });
}


/* ---- the twelve arts: what each animal taught him, done by a man. No beasts: earth, shadow, wind, fire, smoke, paper-thin steel ---- */
const STONE = ['#2b2838', '#3a3650', '#1b1826'];
// OX / BOAR: earth. Slabs of rock punched up through the floor, moonlit on one side, ember light in the cracks
const slabs = (x, a, n, H, w, lean, seed = 0) => { if (a < 0 || a > 20) return; const f = clamp((a - 11) / 9, 0, 1);
  LT.add(.7 * (1 - f), () => { ctx.save(); ctx.translate(x, 2); ctx.scale(1, .16); LT.orbL(0, 0, w * 1.1, CR, 1); ctx.restore(); });
  for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, g = back(clamp((a + 1 - Math.abs(u) * 1.6) / 3, 0, 1)), h = H * (1 - Math.abs(u) * .5) * (.8 + .35 * rnd(seed + i)) * g * (1 - f * f), b = w / n * (1.05 + .4 * rnd(seed + i + 5)), cx = x + u * w * .5, tp = cx + (u * .5 + lean) * h * .55; if (h < 2) continue;
    const L0 = [cx - b, 0], R0 = [cx + b, 0], A = [tp - b * .55, h * .82], T = [tp + b * .12, h], C = [tp + b * .62, h * .66], M = [mix(cx, tp, .55), h * .5];
    fp([L0, A, T, C, R0], STONE[0]); fp([L0, A, T, M, [cx - b * .1, 0]], STONE[1]); fp([[cx + b * .3, 0], M, C, R0], STONE[2]); LK.line([L0, A, T], 1.6, '#b9c0dc'); LK.alpha(.9 * (1 - f), () => LK.line([[cx, 0], [M[0] - 3, M[1] * .6], M, [M[0] + 4, M[1] + h * .18]], 1.5, HOT)); }
  for (let i = 0; i < 8; i++) { const v = 2 + rnd(seed + i) * 5, an = (30 + rnd(seed + i + 3) * 120) * RAD, px = x + (rnd(i + seed + 8) - .5) * w * .7 + Math.cos(an) * v * a, py = 8 + Math.sin(an) * v * a * 1.5 - a * a * .42, r = (2 + rnd(i) * 3.4) * (1 - f); if (py > 0) fp([[px - r, py], [px, py + r], [px + r, py + r * .2], [px + r * .2, py - r]], STONE[i % 2]); } };
// SNAKE: his own shadow leaves him, winds along the floor and stands up as thorns under them
const shadowRun = (x0, x1, a, H = 70) => { if (a < -5 || a > 18) return; const run = clamp((a + 5) / 5, 0, 1), f = clamp((a - 9) / 9, 0, 1), X = mix(x0, x1, eo(run)), q = []; for (let i = 0; i <= 26; i++) { const u = i / 26; q.push([mix(x0, X, u), 2 + Math.sin(u * 13 - a * .45) * 2.2 * (1 - u * .4) + 2]); }
  const w = u => (1 + 4.2 * Math.pow(u, .8)) * (1 - f); LT.add(.4 * (1 - f), () => band(q, w, 1.7, -1.7, CR)); band(q, w, 1, -1, '#07050c'); band(q, w, 1.12, .82, CR);
  if (a >= 0) for (let i = 0; i < 5; i++) { const u = (i - 2) / 2, g = eo((a + 2 - Math.abs(u)) / 3), h = H * (1 - .42 * Math.abs(u)) * g * (1 - f), bx = x1 + u * 25, c = bez([bx, 0], [bx - 10 + u * 6, h * .55], [bx + 12 + u * 10, h]), wt = v => (7 - Math.abs(u) * 2) * (1 - v) * (1 - f * .6); if (h < 3) continue; LT.add(.45, () => band(c, wt, 1.9, -1.9, CR)); band(c, wt, 1, -1, '#07050c'); band(c, wt, 1.15, .7, HOT); } };
// HORSE: wind. Thin pale crescents thrown off the heel, dust and leaves carried along
const gust = (x, y, a, R = 60) => { if (a < 0 || a > 13) return; const f = clamp((a - 5) / 8, 0, 1); for (let i = 0; i < 3; i++) { const g = eo((a + 1 - i) / 4), X = x - 40 + i * 13 + a * 1.6, r = R * (1 - i * .16); if (g <= 0) continue; const q = arcP(X, y, r * .72, r, -72 + i * 8, -72 + i * 8 + 144 * g, 24); LT.add(.9 * (1 - f), () => LK.stroke(q, u => (6.5 - i * 1.7) * Math.sin(Math.PI * u) * (1 - f) + .2, [[1, i ? '#aebfe6' : '#f2f6ff']])); } leafs(x - 20, y, a, 5, 5); };
const leaf = (x, y, r, k, c) => LK.at(x, y, r, () => { fp([[-8, 0], [-1, 3], [9, 0], [-1, -3]], c); LK.line([[-8, 0], [8, 0]], .7, '#ff9a8a'); }, k);
const leafs = (x, y, a, n, v = 4, seed = 0) => { if (a < 0 || a > 18) return; const al = 1 - clamp((a - 9) / 9, 0, 1); LK.alpha(al, () => { for (let i = 0; i < n; i++) { const an = rnd(seed + i * 3) * 6.28, s = v * (.5 + rnd(seed + i)); leaf(x + Math.cos(an + a * .09) * (8 + s * a), Math.max(3, y + Math.sin(an + a * .09) * (6 + s * a * .7) - a * a * .06), an + a * .35, .9, i % 3 ? '#a11a30' : '#e0263a'); } }); };
// DRAGON: fire. A column of crimson flame drawn down behind the falling heel
const fall = (x, y, a, L = 150) => { if (a < -6 || a > 14) return; const f = clamp((a - 5) / 9, 0, 1), g = eo((a + 7) / 6); for (const [w0, c, k] of [[25, '#6e0b1c', 1], [17, '#d8283a', .88], [10, '#ff7a34', .72], [4.5, '#fff0d0', .52]]) for (const s of [-1, 1]) { const q = []; for (let i = 0; i <= 18; i++) { const u = i / 18; q.push([x - u * L * .5 * g * k + s * Math.sin(u * 7 - a * .8) * 9 * u, y + u * L * g * k + s * 5 * u]); } LK.alpha((w0 > 20 ? .55 : .9) * (1 - f), () => LK.stroke(q, u => w0 * Math.pow(1 - u, .8) * Math.min(1, .55 + u * 4) * (1 - f), [[1, c]])); } };
// RAT: the split. Upright shadow doubles run ahead of the real one
const split = (e, a) => { if (a < 0 || a > 16) return; const al = .62 * (1 - clamp((a - 8) / 8, 0, 1)); for (const [dx, k] of [[34, 1], [-36, .7], [64, .5]]) ghost(e, dx * eo((a + 2) / 5), e.y, 1, RUNP(a * .7 + dx), al * k); };
// BIRD: a fan of feather-thin blades
const fan = (x, y, a) => { if (a < 0 || a > 11) return; const g = eo((a + 1) / 5), al = 1 - clamp((a - 6) / 5, 0, 1); LK.alpha(al, () => { for (let i = 0; i < 5; i++) { const an = -78 + i * 22, r = 10 + 34 * g, X = x - 18 + Math.cos(an * RAD) * r, Y = y + 10 + Math.sin(an * RAD) * r; LT.add(.8, () => LK.stroke([[X - Math.cos(an * RAD) * 34, Y - Math.sin(an * RAD) * 34], [X, Y]], u => 2.6 * u, [[1, CR]])); kunai(X, Y, an, .8); } }); };
// SHEEP: the substitution. A log wearing his scarf stands where he stood
const logWood = (x, y, rot, al) => LK.alpha(al, () => LK.at(x, y, rot, () => { fp([[-15, -38], [15, -38], [14, 38], [-14, 38]], '#5a3a28'); fp([[2, -38], [15, -38], [14, 38], [4, 38]], '#3c2519'); LK.line([[-9, -30], [-8, 2], [-10, 30]], 1.4, '#7c5338'); LK.line([[-3, -20], [-4, 24]], 1.1, '#7c5338'); ctx.save(); ctx.translate(0, 38); ctx.scale(1, .34); LK.disc(0, 0, 14.5, '#c99a68', '#e9c79a', 1.4); LK.disc(0, 0, 7, '#a87848'); ctx.restore(); fp([[-16, 14], [16, 17], [16, 26], [-16, 23]], CR); fp([[-14, 18], [-52, 24 + Math.sin(game.frame * .3) * 5], [-46, 12], [-14, 12]], '#b5182c'); }));
function jutsu(e, B, a) { const l = B.label || '', J = e.J, L = LT.limb(e, B), p = L.p || J.h1, tx = clamp(e.dist, 40, 150), X = Math.min(p[0] + 14, Math.max(40, e.dist));
  if (/Guard Dash/i.test(l)) { gust(p[0] + 8, p[1], a, 64); return 1; }
  if (/Ox Horn/i.test(l)) { slabs(X, a, 5, 104, 74, .1, 3); return 1; }
  if (/Stampede/i.test(l)) { for (let i = 0; i < 4; i++) slabs(p[0] - 128 + i * 42, a + 5 - i * 2, 3, 26 + i * 15, 40, .35, i * 7); return 1; }
  if (/Boar Stomp/i.test(l)) { slabs(X, a, 5, 40, 84, 0, 11); return 1; }
  if (/Tail|Snake Strike|Snake Fang/i.test(l)) { shadowRun(J.hip[0] - 20, X, a, /Tail/.test(l) ? 34 : 50); return 1; }
  if (/Rising Fang/i.test(l)) { shadowRun(J.hip[0] - 90, X + 4, a, 84); return 1; }
  if (/Horse|Back Kick|Ram/i.test(l)) { gust(p[0] + 4, p[1], a, 58); return 1; }
  if (/Dragon Drop/i.test(l)) { fall(p[0], p[1], a); if (a >= 0 && e.y < 60) leafs(p[0], 12, a, 7, 6); return 1; }
  if (/Talon/i.test(l)) { fan(p[0], p[1], a); return 0; }
  if (/Stoop|Monkey/i.test(l)) { leafs(J.hip[0] - 20, J.hip[1], a + 3, 12, 6, 4); return 1; }
  if (/Rat (Low|Heel|Feint)/i.test(l)) return 1;
  if (/Moon (Leap|Kick|Heel)/i.test(l)) return 1;
  return 0; }

/* ---- which shape ---- */
const SH = [ // [label, kind, width]
  [/Rat Low Sweep|Rat Heel|Rat Feint/i, 'sweep', 11], [/Kunai/i, null], [/Stoop/i, 'drop', 15], [/Rebound|Back-flip Dive/i, 'dive', 13], [/Back Kick/i, 'two', 9], [/Claw Descent/i, 'cut', 20], [/Wheel/i, 'wheel', 16], [/Clone/i, 'cut', 13],
  [/Rising Fang/i, null], [/Cross Fang/i, 'cross', 13], [/Stampede/i, null], [/Dragon Drop/i, null], [/Moon Leap|Moon Kick|Moon Heel/i, 'moon', 18], [/Vanish Strike/i, 'auto', 12], [/Chain Kick/i, 'auto', 13], [/Boar Tusk/i, 'cross', 13], [/Guard Dash/i, null], [/Desperation|Tackle/i, 'charge', 17],
  [/Tail/i, 'sweep', 10], [/Ox Horn/i, null], [/Dog Nip|Dog Bite/i, 'two', 9], [/Snake/i, 'auto', 9], [/Rat/i, 'lance', 9], [/Tiger/i, 'cut', 21], [/Talon/i, 'cut', 13], [/Boar/i, null], [/Horse|Ram/i, null], [/Rabbit/i, 'auto', 13]];
const shapeOf = l => { for (const [re, k, w] of SH) if (re.test(l || '')) return k ? [k, w] : null; return ['auto', 11]; };
const tipOf = (e, L) => L.p || e.J.h1;
function strike(e) {
  const B = LT.beat(e); if (!B || !B.label) return; const mv = e.mv, L = LT.limb(e, B), a = B.a, got = shapeOf(B.label); const jut = !e.sup && jutsu(e, B, a); if (!got) { if (e.hit > 0 && e.hit < 14 && !mv.grab && !/Kunai/i.test(B.label)) { const p = tipOf(e, L); LT.burst(Math.max(p[0] + 4, Math.min(e.dist - 14, p[0] + 40)), p[1], (mv.normal ? 20 : 30) * (e.hitKind === 'block' ? .55 : 1), SP, e.hit - 1, -18, e.f.hitCount || 0); } return; } const [kind, W0] = got;
  const tech = !mv.normal && !mv.inString, sz = e.sup ? 1 : tech ? 0.9 : 0.7, W = W0 * sz;
  if (a <= 0) return;
  const k = clamp((a + 1) / 3, 0, 1), f = clamp((a - 5) / 8, 0, 1), p = tipOf(e, L), x = p[0], y = p[1], J = e.J, gy = e.y;
  if (mv.grab || mv.kGrab) { if (e.hit > 0 && e.hit < 14) LT.burst(Math.min(e.dist - 4, x + 20), J.hip[1], 34, SP, e.hit - 1, -40, 3); return; }
  if (f < 1) {
    if (kind === 'auto') { const piv = L.piv || J.sh, dx = x - piv[0], dy = y - piv[1], r = Math.hypot(dx, dy) || 1, aS = Math.atan2(dy, dx) / RAD, aW = L.w ? Math.atan2(L.w[1] - piv[1], L.w[0] - piv[0]) / RAD : aS; let d = ((aS - aW + 540) % 360) - 180;
      if (LT.KICK.test(B.label) || (Math.abs(d) > 55 && !e.crouch && !e.air && tech)) { d = Math.sign(d || 1) * clamp(Math.abs(d), 100, 155); const R = r + 12; blade(arcP(piv[0], piv[1], R, R, aS + Math.sign(d) * 8 - d, aS + Math.sign(d) * 8), W * 1.1, d > 0 ? -1 : 1, k, f); }
      else { const uy = clamp(dy / r, -0.22, 0.22), ux = dx < -20 ? -Math.sqrt(1 - uy * uy) : Math.sqrt(1 - uy * uy), len = (tech ? 140 : 88); blade(bez([x - ux * len, y - uy * len - 16], [x - ux * len * 0.4, y - uy * len * 0.4 + 3], [x + ux * 20, y + uy * 20]), W, 1, k, f); } }
    else if (kind === 'lance') { blade(bez([x - 78, y - 30], [x - 34, y - 8], [x + 22, y]), W, 1, k, f); }
    else if (kind === 'cut') { const pv = [x - 30, y - 6]; blade(arcP(pv[0], pv[1], 50, 62, 128, -46, 24), W, -1, k, f, { core: '#ffffff' }); }
    else if (kind === 'claws') { for (let i = 0; i < 3; i++) { const d = (i - 1) * 17; blade(bez([x - 46 + d * 0.3, y + 34 + d], [x - 2, y + 20 + d], [x + 16 - Math.abs(d) * 0.4, y - 20 + d * 0.7]), W * (i === 1 ? 1 : 0.68), 1, k, clamp((a - 5 - i) / 8, 0, 1)); } }
    else if (kind === 'sweep') blade(bez([x - 120, gy + 30], [x - 40, gy - 4], [x + 18, gy + 10]), W, 1, k, f);
    else if (kind === 'horns') { blade(bez([x - 46, y - 52], [x + 26, y - 30], [x + 10, y + 34]), W, -1, k, f); blade(bez([x - 66, y - 34], [x - 6, y - 16], [x - 14, y + 22]), W * 0.5, -1, k, f); }
    else if (kind === 'two') { for (const d of [1, -1]) blade(bez([x - 56, y + d * 30], [x - 4, y + d * 22], [x + 18, y + d * 3]), W, -d, k, f); }
    else if (kind === 'hoof') blade(arcP(x - 42, y - 30, Math.max(52, 58), 58, 112, -26), W, -1, k, f);
    else if (kind === 'drop') blade(arcP(x - 34, y + 10, 52, 62, 118, -62), W, -1, k, f);
    else if (kind === 'fall') blade(bez([x - 70, y + 130], [x - 6, y + 86], [x + 6, y - 14]), W, 1, k, f);
    else if (kind === 'dive') blade(bez([x - 112, y + 82], [x - 40, y + 44], [x + 16, y - 12]), W, 1, k, f);
    else if (kind === 'moon') blade(arcP(x - 36, y, 62, 62, 215, -48), W, -1, k, f);
    else if (kind === 'wheel') { const h = J.hip; blade(arcP(h[0], h[1] + 6, 68, 68, 100 + a * 26, -190 + a * 26), W, -1, 1, clamp((a - 12) / 10, 0, 1)); }
    else if (kind === 'wave') { const p2 = []; for (let i = 0; i <= 24; i++) { const u = i / 24; p2.push([mix(x - 150, x + 18, u), gy + 16 + Math.sin(u * 9 - a * 0.5) * 13 * (1 - u) + Math.pow(u, 2.6) * Math.max(0, y - gy - 16)]); } blade(p2, W, 1, k, f); }
    else if (kind === 'cross') { blade(bez([x - 66, y + 50], [x - 16, y + 10], [x + 24, y - 36]), W, 1, k, f); if (a > 2) blade(bez([x - 62, y - 38], [x - 10, y - 2], [x + 26, y + 42]), W * 0.8, -1, clamp((a - 2) / 3, 0, 1), f); }
    else if (kind === 'charge') { const cy = Math.max(y, gy + 56); blade(bez([x - 175, cy - 6], [x - 70, cy + 6], [x + 14, cy]), W, 1, k, f); blade(bez([x - 130, cy + 30], [x - 60, cy + 34], [x - 6, cy + 20]), W * 0.32, 1, k, f); blade(bez([x - 120, cy - 30], [x - 60, cy - 30], [x - 10, cy - 20]), W * 0.32, -1, k, f); }
  }
  if (tech && !e.sup && !jut && !/Kunai|Clone/i.test(B.label)) motif(e, motifOf(B.label), x, y, a);
  if (a >= 0 && a < 5) LT.star4(x + 6, y + 2, 11 - a * 1.8, 0.5 + a * 0.2, EDGE, 0.1);
  if (e.hit > 0 && e.hit < 14) { const X = Math.max(x + 4, Math.min(e.dist - 14, x + 40)), R = (e.sup ? 34 : tech ? 30 : 20) * (e.hitKind === 'block' ? 0.55 : 1); LT.burst(X, y - 2, R, SP, e.hit - 1, -18, (B.i || 0) * 7 + (e.f.hitCount || 0)); }
}

/* ---- the zodiac animals: one big fast ink silhouette behind both fighters ---- */
function animal(z, x, y, sc, t, al) {
  const A = ZOD_ART[z]; if (!A || al <= 0.02) return; const P = zodPaths(z), thin = clamp((t - 4) / 4, 0, 1);
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, -sc); ctx.rotate(-0.08); ctx.globalAlpha *= al;
  if (thin > 0) { ctx.beginPath(); for (let i = 0; i < 15; i++) { const h = 9 * (1 - thin * (0.75 + rnd(i) * 0.25)); ctx.rect(-110 - thin * rnd(i + 4) * 30, -68 + i * 9, 190 + thin * rnd(i + 9) * 40, h); } ctx.clip(); }
  ctx.lineJoin = ctx.lineCap = 'round'; ctx.strokeStyle = CR; ctx.lineWidth = 1.8; ctx.stroke(P.b); if (P.s) ctx.stroke(P.s);
  ctx.fillStyle = INK; ctx.fill(P.b); if (P.s) { ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke(P.s); }
  ctx.save(); ctx.clip(P.b); ctx.translate(4, 5); ctx.strokeStyle = '#4a0f22'; ctx.lineWidth = 16; ctx.stroke(P.b); ctx.restore(); // (moon light inside the upper left)
  const [ex, ey] = A.e; LK.poly([[ex - 8, ey - 1.5], [ex + 1, ey - 2.4], [ex + 7, ey + 1], [ex, ey + 1.8]], HOT); LK.line([[ex - 3, ey - 0.6], [ex + 4, ey + 0.4]], 1.1, CORE);
  ctx.restore();
}
function zodiac() {}
{ const base = drawAura; drawAura = function (J, key) { if (key === 'ninja') return; return base.apply(this, arguments); }; } // (no pale bubble round him)
drawZodArt = function () {}; drawZodMotif = function () {}; // the old glowing wallpaper and marks
{ const base = drawSpecSuperBG; drawSpecSuperBG = function () { const k = fighters.filter(f => f.key === 'ninja').map(f => [f, f.kSupT]); for (const [f] of k) f.kSupT = 0; try { return base.apply(this, arguments); } finally { for (const [f, v] of k) f.kSupT = v; } }; }
drawRabbit = function (x, y, k, t, d) { ctx.save(); ctx.translate(x, y - 6); ctx.scale(d, 1); // no rabbit: he somersaults inside the curve of a thin moon
  LT.add(.5, () => { ctx.fillStyle = '#ffd9d0'; ctx.beginPath(); ctx.arc(0, 0, 46, 0, 6.2832); ctx.arc(13, -7, 41, 0, 6.2832, true); ctx.fill('evenodd'); }); ctx.rotate(t * .42); RAW = true; try { drawBody('ninja', TUCK, 0, 26, 1, 0, { scale: .95 }); } finally { RAW = false; } ctx.restore(); };

/* ---- the thunder ball: a smoke pellet crackling white ---- */
const pellet = (x, y, r, fr) => { for (let i = 0; i < 3; i++) curl(x - r * (0.6 + i), y + Math.sin(fr * 0.3 + i) * 3, r * (0.9 - i * 0.15), fr * 14 + i * 120, 240, r * (0.42 - i * 0.09), 1);
  LK.disc(x, y, r * 0.7, '#141220', '#8a96b4', 1.5); for (let i = 0; i < 3; i++) { const a = i * 2.1 + Math.floor(fr / 2) * 1.7, p = [[x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5], [x + Math.cos(a + 0.5) * r, y + Math.sin(a + 0.5) * r], [x + Math.cos(a + 0.15) * r * 1.6, y + Math.sin(a + 0.15) * r * 1.6]]; wire(p); } LK.disc(x - r * 0.2, y + r * 0.22, r * 0.12, '#fff'); };
{ const base = drawProjBase; drawProjBase = function (p) { if (!p || !p.owner || p.owner.key !== 'ninja' || p.type !== 'homing') return base.apply(this, arguments);
  ctx.save(); ctx.translate(p.x, GROUND - p.y); ctx.scale(Math.sign(p.vx || p.owner.facing) || 1, -1); ctx.lineCap = ctx.lineJoin = 'round'; pellet(0, 0, (p.r || 16) * 0.85, game.frame); ctx.restore(); }; }
/* ---- nothing of ours at his neck: no motes, no puffs of colour, no tinted light round him ---- */
{ const b = parts.push; parts.push = function (...a) { const f = LK_CUR; if (f && f.key === 'ninja') a = a.filter(p => !['aura', 'slashx', 'hex', 'ring', 'ering', 'spark', 'star'].includes(p.type)); return a.length ? b.apply(this, a) : this.length; }; }
let DROP = false; const dropped = (fn, z, a) => { DROP = true; try { return fn.apply(z, a); } finally { DROP = false; } }; // (it still runs, so the game's random numbers stay in step; nothing is drawn)
{ const b = parts.push; parts.push = function (...a) { return DROP ? parts.length : b.apply(this, a); }; }
{ const b = armorPuff; armorPuff = function (f) { return f.key === 'ninja' ? dropped(b, this, arguments) : b.apply(this, arguments); }; }
{ const b = auraParticle; auraParticle = function (f) { return f.key === 'ninja' ? dropped(b, this, arguments) : b.apply(this, arguments); }; }
{ const b = drawSuperFX; drawSuperFX = function () { const f = game.superFlash && game.superFlash.f; if (!f || f.key !== 'ninja') return b.apply(this, arguments); const c = f.ch.auraCol, n = f.ch.bannerCol; f.ch.auraCol = '10,8,16'; f.ch.bannerCol = 'rgba(122,14,34,.92)'; try { return b.apply(this, arguments); } finally { f.ch.auraCol = c; f.ch.bannerCol = n; } }; }
ARMOR_FX.ninja = { col: '150,165,195', col2: '235,242,255', shape: 'none' }; // (armor still reads, in plain steel)
// in a super he is always to be seen, and the game's own after-images, turns and slides of the move are off (drawing only)
{ const base = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'ninja') return base.apply(this, arguments); const s = f.kSupT, w = f.kAwake; f.kSupT = 0; f.kAwake = 0;
  const m = f.state === 'attack' && f.move, sup = m && m.super && m.kSeq && m.kSeq.sup && m.kHits; let keep = null, dx = 0;
  if (sup) { keep = [m.drawFX, m.kRot, m.kSpinH, f.animDX, f.kDashTrail]; m.drawFX = null; m.kRot = null; m.kSpinH = null; f.animDX = 0; f.kDashTrail = null;
    if (m.id === 'kLv3' && f.lkMv === m && f.lkX0 != null) { const u = clamp((f.mf - m.kHits[0].su + 4) / 3, 0, 1); dx = (f.lkX0 - f.x) * (1 - u); f.animDX = dx; } }
  if (sup) f.kHold = dx * f.facing; // (he stands still with his hand on the hilt; the draw carries him in)
  try { return base.apply(this, arguments); } finally { if (sup) [m.drawFX, m.kRot, m.kSpinH, f.animDX, f.kDashTrail] = keep; f.kSupT = s; f.kAwake = w; } }; }
// the pale moon turns red for the great ones (multiply: only what is bright)
const bloodMoon = al => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = al; ctx.fillStyle = '#ff5058'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore(); }; // (multiply: only what is bright, the moon, turns red)
const sliver = (x, y, rot, k) => LK.at(x, y, rot, () => { LK.poly([[-14, 0], [-3, 4], [13, 0], [-3, -2.4]], INK); LK.line([[-13, 0.4], [-3, 4], [13, 0]], 1.1, CR); }, k);

/* ---- the supers ---- */
// draw a slim dark copy of him somewhere (layer coords), facing the victim
function ghost(e, x, y, face, pose, al) { const f = e.f, p = { ...(typeof pose === 'object' ? pose : POSES[pose] || f.pose) }; ctx.save(); ctx.scale(f.facing, -1); ctx.translate(-(f.x + (f.animDX || 0)), -GROUND);
  RAW = true; try { drawBody(f.key, p, f.x + (f.animDX || 0) + x * f.facing, GROUND - Math.max(0, y), f.facing * face, y > 2 ? f.hipUp : hipFor(p), { scale: (f.ch.scale || 1) * 0.95, tint: glowTint('128,34,58'), alpha: al }); } finally { RAW = false; } ctx.restore(); }
/* ---- the supers. Each has ONE answer and shows it: Lv2 jump (two shadows sweep in low), Lv3 duck (one line at face height), air Lv2 step (a mark), air Lv3 jump (his shadow races the floor) ---- */
const BLK = '#07050c', P0 = LK.P;
const flat = (x0, y0, x1, y1, w, col) => band(straight(x0, y0, x1, y1), u => w * Math.sin(Math.PI * clamp(u * 0.96 + 0.02, 0, 1)), 1, -1, col);
// a shadow of him: ink body, thin crimson rim; sy squashes it to the floor
function shade(e, x, y, face, pose, al, sy = 1) { if (al <= .03) return; const f = e.f, p = { ...pose }, s = (f.ch.scale || 1) * .96, X = f.x + (f.animDX || 0), Y = GROUND - Math.max(0, y), d = f.facing * face, h = y > 2 ? f.hipUp : hipFor(p);
  ctx.save(); ctx.scale(1, sy); ctx.scale(f.facing, -1); ctx.translate(-X, -GROUND); const PX = X + x * f.facing; RAW = true;
  try { drawBody(f.key, p, PX - d * 2, Y - 2, d, h, { scale: s, tint: flatT(CR), alpha: al * .9 }); drawBody(f.key, p, PX, Y, d, h, { scale: s, tint: flatT(BLK), alpha: al }); } finally { RAW = false; ctx.restore(); } }
/* his poses */
const SWEEPW = P0(34, 40, 90, -40, 20, 92, -20, -6, -112), SWEEP = P0(30, 66, 60, -96, -84, 86, 84, -8, -122);
const HILT = P0(12, -14, 70, 18, 82, 34, -2, -30, -44), CUTW = P0(16, 6, 88, 26, 104, 46, -6, -36, -52), CUT = P0(6, 96, 98, -66, -58, 54, 2, -38, -44), BACKCUT = P0(10, -62, -88, 40, 70, 48, -2, -36, -48);
const SHEATH = P0(5, 10, 92, 24, 112, 22, -6, -22, -30), GREAT = P0(14, 104, 100, -80, -70, 70, 6, -46, -52);
const STRIKES = [CUT, P0(12, 80, 86, -40, -20, 54, -8, -36, -48), P0(4, 150, 130, -40, -10, 40, -6, -30, -40), P0(14, 60, 70, -60, -50, 60, 0, -40, -52)];
const THROWW = P0(-10, 150, 196, 30, 80, 64, -40, -10, -70), THROW = P0(26, 52, 40, -70, -50, 56, -30, -20, -80), LAND = P0(24, 30, 80, -30, 10, 80, -12, -10, -102), SEAL = P0(16, 70, 66, 46, 60, 58, -10, -30, -58), GRAB = P0(46, 40, 22, 30, 12, 84, -18, -14, -96), HEAVE = P0(-16, 156, 170, 140, 158, 44, -4, -32, -44);
// a seated slide: hips at the floor, one leg straight ahead, the other knee up, torso back, head level
const SLIDE = P0(-38, -62, -48, 44, 112, 82, 86, 128, 4, { hd: 40 }), PULLW = P0(40, 46, 30, 26, 14, 72, -12, -20, -88), PULL = P0(-8, 118, 158, 96, 142, 46, -4, -32, -46);
// a deep low run (blade held low in front), the shin cut, and rising after it
const RUNA = P0(50, 46, 34, -72, -88, 84, -6, -12, -96, { hd: -46 }), RUNB = P0(50, 46, 34, -72, -88, 34, -68, 50, -38, { hd: -46 }), SHINCUT = P0(46, -30, -22, 60, 70, 86, -8, -24, -92, { hd: -42 }), UP = P0(8, -34, -20, 14, 40, 22, -4, -22, -24, { hd: -6 });
let SHIN = false;
// Lv3: four upright cuts, and the line of the sword (degrees) that goes with each
const L3 = [P0(14, 92, 94, -54, -40, 58, -4, -42, -48), P0(2, 118, 136, -30, -10, 34, -6, -30, -36), P0(16, 58, 84, -70, -60, 72, 6, -26, -62), P0(4, -74, -88, 56, 84, 40, -4, -34, -40)], L3A = [8, 42, -10, 172];
const OFF = P0(36, 38, 16, -72, -46, 64, 24, -46, -78), OFF2 = P0(30, 24, 8, -50, -20, 58, 18, -40, -70);
const lvl = e => (e.sup && e.mv && e.mv.kSeq && e.mv.kSeq.sup) || 0;
const whichS = e => !lvl(e) ? '' : /^kLv(2|3)(Air)?$/.test(e.mv.id || '') ? e.mv.id : lvl(e) >= 3 ? 'kLv3' : 'kLv2';
const HS = e => e.mv.kHits || [];
const supPose = (e, p) => { const id = whichS(e), H = HS(e), mf = e.f.mf; if (!H.length) return { ...p }; const n = H.length, su = H[0].su, z = H[n - 1].su; let i = 0; while (i + 1 < n && mf >= H[i + 1].su - 4) i++; const a = mf - H[i].su, miss = e.sr && e.sr.miss;
  if (miss && mf > z + 5) { const q = LK.keys([[z + 5, OFF], [z + 16, OFF2], [z + 26, OFF]], mf); return id === 'kLv3Air' ? { ...q, hu: hipFor(q) - e.y / (e.f.ch.scale || 1) } : q; }
  if (id === 'kLv2') { if (i === 0) return mf < su - 3 ? LK.lerpP(HILT, SWEEPW, ss(mf / 9)) : a <= 6 ? LK.lerpP(SWEEPW, SWEEP, eo((a + 4) / 4)) : LK.lerpP(SWEEP, STRIKES[1], ss((a - 6) / 6)); const q = i === n - 1 ? GREAT : STRIKES[i % 4]; return LK.lerpP(STRIKES[(i + 3) % 4], q, eo((a + 3) / 4)); }
  if (id === 'kLv3') { if (mf < su - 3) return { ...HILT, t: HILT.t + 5 * ss(mf / su) };
    if (mf >= H[n - 2].su + 6 && mf < z - 2) return LK.lerpP(CUT, SHEATH, ss((mf - H[n - 2].su - 6) / 5));
    if (mf >= z - 2) return mf < z + 16 ? LK.lerpP(SHEATH, GREAT, eo((mf - z + 3) / 3)) : LK.lerpP(GREAT, SHEATH, ss((mf - z - 16) / 10));
    return LK.lerpP(i ? L3[(i + 3) % 4] : CUTW, L3[i % 4], eo((a + 3) / 3)); }
  if (id === 'kLv3Air') { let q; if (mf <= 2) q = THROWW; else if (mf < 16) q = LK.keys([[2, THROWW], [6, THROW], [10, THROW], [16, LAND]], mf); else if (mf < z - 14) q = mf < su - 4 ? LK.lerpP(LAND, PULLW, ss((mf - 16) / 4)) : a < 3 ? LK.lerpP(PULLW, PULL, eo((a + 2) / 3)) : LK.lerpP(PULL, PULLW, ss((a - 2) / 3));
    else q = LK.keys([[z - 14, PULLW], [z - 9, GRAB], [z - 5, GRAB], [z - 1, HEAVE], [z + 18, HEAVE], [z + 30, LAND]], mf);
    const u = mf <= 4 ? 0 : ss((mf - 4) / 10); return { ...q, hu: hipFor(q) - e.y * u / (e.f.ch.scale || 1) }; }
  // air Lv2: he hangs low and throws the fall down with one arm
  if (e.y > 14) return LK.keys([[0, RISE], [6, THROWW], [su - 1, THROW]], mf); return LK.lerpP(HILT, a >= -3 && a < 8 ? STRIKES[(i + 1) % 4] : SEAL, eo((a + 3) / 3)); };
/* where the blows are: on him, or where he was answered, or the mark */
const tgt = e => { const s = e.sr; if (!s) return e.dist - 4; if (s.miss) return s.px; if (!s.got && s.a === 'step') return s.x; return e.dist - 4; };
const cueK = e => { const f = e.f, mv = e.mv; if (game.superFlash) { f.kCue = null; return -1; } if (!f.kCue || f.kCue.mv !== mv) f.kCue = { mv, t0: game.frame }; return clamp((game.frame - f.kCue.t0 + 1) / 20, 0, 1); };
const moonDim = (e, k) => { if (lvl(e) >= 3) { LT.dim(0.42 * k); bloodMoon(.85 * k); } else LT.dim(0.36 * k); };
// the twelve hours: a quiet dial of small flames behind them
const hours = (e, B, H, k) => { const n = B && B.a >= 0 ? B.i + 1 : B ? B.i : 0, mf = e.f.mf, q = H.length > 1 ? H[H.length - 2].su + 6 : 1e9, z = H[H.length - 1].su, lit = mf >= q ? Math.round(12 * (1 - clamp((mf - q) / Math.max(1, z - 3 - q), 0, 1))) : Math.round(12 * n / Math.max(1, H.length)), X = tgt(e) * .5, Y = 128, R = 142;
  for (let i = 0; i < 12; i++) { const an = (90 - i * 30) * RAD, x = X + Math.cos(an) * R, y = Y + Math.sin(an) * R; if (y < 14) continue; const on = i < lit; LK.alpha(k * .55, () => { LK.disc(x, y, 2.4, on ? '#c8475a' : '#3a1220'); if (on) { const h = 13 + 3 * Math.sin(e.fr * .4 + i * 2), q = bez([x, y - 3], [x + 4, y + h * .4], [x + Math.sin(e.fr * .3 + i) * 2, y + h]); band(q, u => 3.6 * (1 - u), 1, -1, '#9a1c30'); } }); } };
function superBG(e) {
  const id = whichS(e), B = LT.beat(e), H = HS(e), mf = e.f.mf, mv = e.mv; if (!H.length) return;
  const k = eo(e.t / 8) * clamp((e.end + e.rc - e.t) / 14, 0, 1), n = H.length, su = H[0].su, z = H[n - 1].su, X = tgt(e), miss = e.sr && e.sr.miss, A = miss ? .45 : 1, c = cueK(e), pre = mf < su && c >= 0;
  if (id === 'kLv2Air' && e.sr) { // the mark: a lit patch with hard edges, darker outside
    const M = e.sr.x, end = e.sr.got ? su + 6 : z + 6, al = k * clamp(1 - (mf - end) / 10, 0, 1) * A, g = c < 0 ? 0 : eo(c * 1.4);
    const oval = (rx, ry, a0 = 0, a1 = 360) => LK.arc(M, -2, rx, ry, a0, a1, 30);
    ctx.save(); ctx.globalAlpha *= .4 * k; ctx.fillStyle = '#04030c'; ctx.beginPath(); ctx.rect(-1600, -200, 3200, 1500); if (g > 0) ctx.ellipse(M, -2, 62, 11, 0, 0, 6.2832); ctx.fill('evenodd'); ctx.restore();
    if (g > 0) LK.alpha(al * g, () => { LT.add(.55, () => { ctx.save(); ctx.translate(M, -2); ctx.scale(1, .2); LT.orbL(0, 0, 80, CR, 1); ctx.restore(); }); fp(oval(62, 11), '#4a0e20'); const r = pre ? mix(56, 30, clamp(c, 0, 1)) : 40; fp(oval(r, r * .14), '#14050c'); LK.line(oval(61, 10.5, 196, 344), 1.6, '#ff9a8a'); }); }
  else moonDim(e, k);
  if (lvl(e) >= 3 && id === 'kLv3') hours(e, B, H, k);
  if (id === 'kLv2' && pre) { // two shadows skim in from both sides, lower than a knee
    const M = e.sr ? e.sr.x : e.dist, u = ei(c) * .5 + c * .5;
    for (const d of [-1, 1]) { const x = M + d * mix(250, 66, u), tail = x + d * mix(40, 120, c);
      LK.alpha(.8 * c, () => { flat(x + d * 16, 4, tail, 5, 3.2, '#1a1018'); flat(x + d * 30, 11, tail - d * 30, 13, 1.4, '#2c1c26'); }); SHIN = true; shade(e, x, 0, -d, LK.lerpP(RUNA, RUNB, .5 + .5 * Math.sin(e.fr * .8 + d)), .65 + .35 * c); SHIN = false; } }
  if (id === 'kLv3' && pre) { // a hairline at face height, full length only as the cut comes
    const M = e.sr ? e.sr.x : e.dist, x0 = (e.f.kHold || 0) + 26, x1 = mix(x0 + 24, M + 130, clamp(mf / (su - 1), 0, 1));
    LK.alpha(.5, () => LK.line([[x0, 120], [x1, 120]], 1.5, CR)); }
  if (id === 'kLv3Air') shadowFloor(e, B, H, X, A, k, c);
}
/* air Lv3: his shadow along the floor, from the kunai to them */
const KX = e => e.J.hip[0] + 58;
function shadowFloor(e, B, H, X, A, k, c) { const mf = e.f.mf, n = H.length, su = H[0].su, z = H[n - 1].su; if (mf < 9) return; const x0 = -20, x1 = mix(KX(e), X + 46, ei(clamp((mf - 9) / (su - 11), 0, 1)) * .4 + .6 * clamp((mf - 9) / (su - 11), 0, 1)), al = (mf < z + 22 ? 1 : clamp(1 - (mf - z - 22) / 12, 0, 1)) * A;
  const pts = []; for (let i = 0; i <= 28; i++) { const u = i / 28; pts.push([mix(x0, x1, u), 6 + Math.sin(u * 11 - e.fr * .25) * 1.6]); } const w = u => 4 + 8 * Math.pow(u, .7) * (u > .92 ? (1 - u) / .08 * .7 + .3 : 1);
  LK.alpha(al, () => { LT.add(.5, () => band(pts, w, 1.9, -1.4, CR)); band(pts, w, 1.35, -1, CR); band(pts, w, .95, -.95, BLK);
    if (mf < su) { flat(x1 - 70, 13, x1 + 6, 9, 4, '#ff6a5a'); for (let i = 1; i <= 3; i++) flat(x1 - 40 - i * 34, 18 + i * 4, x1 - 14 - i * 34, 18 + i * 4, 1.6, CR); }
    else { const g = eo((mf - su + 2) / 5), q = []; for (let i = 0; i <= 20; i++) { const u = i / 20; q.push([X - 56 + u * 112, 5]); } band(q, u => 11 * g * Math.sin(Math.PI * clamp(u, .04, .96)), 1.2, -.9, CR); band(q, u => 9 * g * Math.sin(Math.PI * clamp(u, .04, .96)), 1, -1, BLK); } }); }
/* a flat blade of shadow rising out of the floor */
const thorn = (x, h, w, lean, al, hot) => { if (h < 6 || al <= .02) return; const c = bez([x - lean * .5, 2], [x + lean * 1.5, h * .5], [x - lean * .55, h], 22), wf = u => w * Math.pow(Math.max(0, 1 - u), .6) * (.6 + .4 * Math.min(1, u * 4)); LK.alpha(al, () => { band(c, wf, 1.2, -1.2, CR); band(c, wf, .92, -.82, BLK); if (hot) band(c, u => wf(u) * .9, -.8, -1.12, '#ffd0c4'); }); };
const pow = (e, x, y, R, dir, seed) => { if (e.sr && e.sr.miss) return; if (e.hit > 0 && e.hit < 12) { const g = e.hitKind === 'block'; LT.burst(x - (g ? 20 : 4), y, R * (g ? .5 : 1), SP, e.hit - 1, dir, seed); } };
/* a drawn-steel stroke: a slim crimson edge and a white core, sharp at both ends, a little bowed; grows from p0 to p1, thins out over `life` frames */
const streak = (p0, p1, W, bow, a, life = 5) => { const k = eo((a + 1.5) / 2.5), f = clamp((a - 2) / life, 0, 1); if (f >= 1 || k <= 0) return; const tail = f * .7, at = u => [mix(p0[0], p1[0], u), mix(p0[1], p1[1], u)], A = at(tail), B = at(Math.max(tail + .05, k)), P = bez(A, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 + bow], B, 20), w = u => W * (1 - f) * Math.pow(Math.sin(Math.PI * clamp(u * .94 + .02, 0, 1)), .7) * (.45 + .55 * u);
  LT.add(.35 * (1 - f), () => band(P, w, 1.6, -1.6, CR)); band(P, w, .9, -.9, CR); band(P, w, .46, -.3, '#ffffff'); };
/* one level cut at height y, going way d (1 = away from him) */
const cut = (e, x0, x1, y, W, d, a, life = 5) => (y > 100 && (x0 = Math.max(x0, e.J.head[0] + 18)), streak([d > 0 ? x0 : x1, y - d * 3], [d > 0 ? x1 : x0, y + d * 3], W * .72, 7, a, life));
function superFX(e) {
  const id = whichS(e), B = LT.beat(e), H = HS(e), mf = e.f.mf; if (!H.length) return; const n = H.length, su = H[0].su, z = H[n - 1].su, X = tgt(e), miss = e.sr && e.sr.miss, A = miss ? .45 : 1, J = e.J, hand = J.h1[0] >= J.h2[0] ? J.h1 : J.h2;
  if (game.superFlash || mf < su - 2) { // only the body and light gathering in his hand
    const c = game.superFlash ? .45 : .5 + .5 * clamp(mf / su, 0, 1);
    if (id === 'kLv3') { const h = [J.h1[0] + (e.f.kHold || 0), J.h1[1]]; LK.at(h[0], h[1], 22 * RAD, () => { fp([[-50, -3], [2, -3], [2, 2.6], [-50, 1]], '#141022'); LK.line([[-48, 1], [0, 2.6]], 1, CR); LK.line([[3, -5], [3, 5]], 3, '#8a96b4'); LK.line([[4, 0], [17, 0]], 3.6, '#8c0f24'); }); LT.star4(h[0] + 4, h[1] + 1, 4 + 5 * c, .3 + c * .5, '#ffe9dc', .1); }
    else if (id !== 'kLv3Air') LT.glint(hand[0] + 4, hand[1], 8, SP, c * .8); }
  if (id === 'kLv3Air') { const kx = KX(e); // the kunai: from his hand into the floor
    if (mf < 2 || game.superFlash) { kunai(J.h1[0] + 6, J.h1[1], -20, .85); LT.glint(J.h1[0] + 12, J.h1[1], 9, SP, game.superFlash ? .6 : 1); }
    else if (mf < 9) { const u = (mf - 2) / 6, x = mix(J.sh[0] + 30, kx, u), y = mix(J.sh[1], 14, u), an = Math.atan2(14 - J.sh[1], kx - J.sh[0] - 30) / RAD; flat(x - Math.cos(an * RAD) * 46, y - Math.sin(an * RAD) * 46, x, y, 2.4, '#ffd9d0'); kunai(x, y, an, .9); }
    else if (mf < z + 4) { LK.alpha(A, () => kunai(kx, 16, -74, .9)); if (mf < 15) LT.star4(kx + 2, 6, 20 - (mf - 9) * 2.6, .4, '#ffe0d6', .1); } }
  if (id === 'kLv2Air') { // the clones drop one after the other: left of them, right of them, in front
    for (let j = 0; j < n; j++) { const age = mf - H[j].su, lst = j === n - 1, lead = j ? 5 : 3; if (age < -lead || age > 8) continue; const spot = lst ? 2 : j % 3, sd = spot === 1 ? 1 : -1, x = X + [-60, 60, -12][spot], u = clamp((age + lead) / lead, 0, 1), h = 170 * (1 - u * u), f = clamp((age - 3) / 5, 0, 1);
      shade(e, x, h, -sd, h > 16 ? FALLP : LAND, .95 * A * (1 - f));
      LK.alpha(A, () => streak([x + sd * 8, h + 190], [x - sd * (lst ? 30 : 18), Math.max(6, h + 14)], lst ? 8 : 4.5, sd * 10, age, 4)); }
    if (B && B.a >= 0) pow(e, X, B.last ? 40 : 66, B.last ? 16 : 22, -80, B.i * 9);
    return; }
  if (id === 'kLv3Air') { // a chest-high blade of shadow rises at three places through them in turn; the last over their head
    for (let j = 0; j < n; j++) { const age = mf - H[j].su, lst = j === n - 1; if (age < -2 || age > (lst ? 30 : 12)) continue; const g = eo((age + 3) / 4), sink = clamp((age - (lst ? 16 : 6)) / (lst ? 14 : 6), 0, 1), spot = lst ? 1 : j % 3, x = X + (lst ? 24 : [-30, 2, 34][spot]), h = (lst ? 245 : [112, 122, 116][spot]) * g * (1 - sink);
      thorn(x, h, lst ? 30 : 21, lst ? 26 : [22, -20, 24][spot], A, sink < .5);
      if (age >= -1 && age < (lst ? 16 : 6)) LK.alpha(A * .7, () => { for (const [hd, o] of [[J.h1, 0], [J.h2, 9]]) { const q = bez([hd[0], hd[1]], [mix(hd[0], x, .7), 24 + o], [x - 8 + o, 8]); band(q, u => .8 + 1.4 * u, 1.3, -1.3, CR); band(q, u => .8 + 1.4 * u, .7, -.7, BLK); } }); }
    if (B && B.a >= 0) pow(e, X, B.last ? 110 : 82, B.last ? 40 : 24, -90, B.i * 3);
    return; }
  if (id === 'kLv3' && mf >= su - 2 && !game.superFlash) { // the sword is in his hand, a short straight light behind the blade
    let j = 0; while (j + 1 < n && mf >= H[j + 1].su - 4) j++; const age = mf - H[j].su + 1, q = H[n - 2].su + 6, sheathed = mf >= q && mf < z - 2, ang = j === n - 1 ? mix(28, -18, ss((mf - z - 14) / 10)) : mix(j ? L3A[(j + 3) % 4] : -6, L3A[j % 4], eo((age + 3) / 3)), h = [J.h1[0] + (e.f.kHold || 0), J.h1[1]];
    if (sheathed) LK.at(h[0], h[1], 22 * RAD, () => { fp([[-50, -3], [2, -3], [2, 2.6], [-50, 1]], '#141022'); LK.line([[-48, 1], [0, 2.6]], 1, CR); LK.line([[3, -5], [3, 5]], 3, '#8a96b4'); LK.line([[4, 0], [17, 0]], 3.6, '#8c0f24'); });
    else if (mf < z + 30) LK.at(h[0], h[1], ang * RAD, () => { if (age >= 0 && age < 6 && j < n - 1) LK.alpha(1 - age / 6, () => flat(6, -8, 62, -4, 3, '#ffb3a8')); fp([[3, 2], [46, 2.6], [54, -1], [3, -2]], '#dfe8f8'); LK.line([[3, 2], [46, 2.6], [54, -1]], 1.2, '#ffffff'); LK.line([[3, -5], [3, 5]], 3, '#8a96b4'); LK.line([[-10, 0], [2, 0]], 3.6, '#8c0f24'); }); }
  if (!B || B.a < -3) return; const a = B.a, i = B.i, last = B.last;
  if (id === 'kLv2') {
    const a0 = mf - su + 1;
    if (a0 >= 0 && a0 < 13) { const f = clamp((a0 - 8) / 5, 0, 1); LK.alpha(A, () => { for (const d of [-1, 1]) { const x = X + d * mix(56, -54, eo(clamp(a0 / 5, 0, 1))); SHIN = true; shade(e, x, 0, -d, a0 < 5 ? LK.lerpP(RUNA, SHINCUT, eo((a0 + 1) / 3)) : LK.lerpP(SHINCUT, UP, ss((a0 - 4) / 4)), .95 * A * (1 - f)); SHIN = false; streak([X + d * 52, 22 + d * 3], [X - d * 34, 16 - d * 3], 4, -6, a0, 4); } }); }
    if (i === 0) { if (a >= 0) pow(e, X, 22, 28, -10, 3); return; }
    const d = i % 2 ? 1 : -1, f = clamp((a - 3) / 6, 0, 1);
    if (!last) { if (f < 1) shade(e, X + d * mix(120, 56, eo((a + 3) / 4)), 0, -d, STRIKES[i % 4], .85 * A * (1 - f)); LK.alpha(A, () => { const y = [0, 74, 40, 86, 58][i % 5]; cut(e, X - 76, X + 70, y, 12, -d, a + 1, 6); }); if (a >= -1) pow(e, X, [0, 74, 40, 86, 58][i % 5], 30, -20 * d, i * 5); }
    else { LK.alpha(A, () => streak([X - 74, 150], [X + 56, 22], 17, 46, a, 10)); if (a >= 0) pow(e, X + 12, 78, 62, -14, 11); }
    return; }
  if (id === 'kLv3') {
    const Y = j => [120, 84, 56, 104, 68, 94, 50, 112, 74, 60, 100, 82][j % 12], TILT = [0, -12, 8, -6, 12, -9, 5, -11, 10, -4, 12, -8];
    if (last) { const g = clamp((a - 3) / 12, 0, 1), h = J.h1, x0 = h[0] + (e.f.kHold || 0) + 34; // from his blade, forward through them
      LK.alpha(A, () => { if (a >= -1 && g < 1) { const k = eo((a + 3) / 3), x1 = mix(x0 + 40, X + (e.sr && e.sr.far ? 60 : 200), k), P = straight(mix(x0, x1, g * .7), mix(h[1], 98, clamp(g * 2, 0, 1)), x1, 92), w = u => 11 * (1 - g) * Math.pow(Math.sin(Math.PI * clamp(u * .94 + .03, 0, 1)), .6); LT.add(.35 * (1 - g), () => band(P, w, 1.7, -1.7, CR)); band(P, w, 1, -1, CR); band(P, w, .55, -.4, '#ffffff'); } }); if (a >= 0) pow(e, X, 95, 66, -6, 17); return; }
    LK.alpha(A, () => { for (const j of [i - 1, i]) { if (j < 0) continue; const age = mf - H[j].su + 1; if (age < 0 || age >= 6) continue;
      const y = Y(j), m = Math.tan(TILT[j % 12] * RAD), x0 = Math.max(X - 130, e.J.head[0] + 20), x1 = e.sr && e.sr.far ? Math.max(x0 + 50, X + 60) : x0 + 260, k = 1, th = 1 - clamp((age - 2) / 4, 0, 1);
      const d = j % 2 ? -1 : 1, p0 = [d > 0 ? x0 : x1, 0], p1 = [d > 0 ? x1 : x0, 0]; for (const p of [p0, p1]) p[1] = y + (p[0] - X) * m;
      const P = straight(p0[0], p0[1], mix(p0[0], p1[0], k), mix(p0[1], p1[1], k)), w = u => 3.9 * (.35 + .65 * th) * Math.pow(Math.sin(Math.PI * clamp(u * .94 + .03, 0, 1)), .5);
      LK.alpha(th, () => { LT.add(.4, () => band(P, w, 1.7, -1.7, CR)); band(P, w, 1, -1, CR); band(P, w, .52, -.44, '#ffffff'); }); } });
    if (a >= -1) pow(e, X, Y(i), 18, i % 2 ? 180 : 0, i * 7); return; }
}

/* ---- the man: he stands, runs, lunges and kicks like a trained human. Back straight, head level, closed hands ---- */
const P = LK.P, lvlHead = q => { q.hd = clamp(-((q.t || 0) + (q.c || 0)) + 4, -40, 40); return q; };
const IDLE = P(7, 34, 112, -26, 64, 30, -10, -26, -40), TUCK = P(30, 70, 150, 50, 130, 118, -24, 96, -40);
const RISE = P(10, 52, 128, -46, -8, 92, -8, -6, -58), FALLP = P(6, 74, 116, -64, -30, 46, -26, -14, -74);
const RUNP = ph => { const c = Math.sin(ph); return lvlHead(P(32, -46, -30, -58, -44, 26 + 44 * c, 4 + 30 * c - 34, 26 - 44 * c, 4 - 30 * c - 34)); };
// [label, wind-up, blow, follow-through]
const MOVES = [
  [/^Tiger Claw Slash/i, P(-16, 150, 205, 128, 190, 40, -14, -30, -36), P(20, 104, 96, 88, 92, 54, -2, -40, -48), P(30, 42, 24, 30, 26, 58, -2, -44, -54)],
  [/^Ox Horn/i, P(30, 14, 66, -16, 52, 70, -26, -12, -76), P(-2, 150, 168, 128, 160, 26, -6, -26, -38), P(-10, 162, 176, 60, 120, 22, -6, -26, -38)],
  [/^Snake Rising Fang/i, P(28, -34, 52, -56, 14, 66, -24, -26, -82), P(42, 66, 70, -66, -52, 88, -10, -52, -72), P(30, 92, 104, -60, -40, 80, -10, -46, -66)],
];
// a super is seven clean sword and kick forms, never a crawl
const FORMS = [P(26, 78, 70, -60, -44, 72, -4, -46, -54), P(14, 128, 104, 60, 84, 44, -4, -36, -44), P(8, 88, 90, -40, 10, 40, -4, -34, -42), P(22, 46, 30, -50, -20, 60, -2, -44, -52)];
const pose = (e, p) => { if (RAW) return null; const f = e.f, st = e.state; if (st !== f.lkSt) { f.lkSt = st; f.lkStFr = e.fr; }
  const k = clamp((e.fr - f.lkStFr + 1) / 4, 0, 1), into = q => LK.lerpP(p, q, ss(k)); let q = null;
  if (st === 'stand' || st === 'idle') { const b = Math.sin(e.fr * .075) * 2; q = into({ ...IDLE, t: IDLE.t + b * .4, a1l: IDLE.a1l + b, a2l: IDLE.a2l - b }); }
  else if (st === 'walk') q = into({ ...p, t: 8, a1u: 26, a1l: 100, a2u: -30, a2l: 50 });
  else if (st === 'jump' && f.y > 0) q = into(e.vy > -1 ? RISE : LK.lerpP(RISE, FALLP, clamp((-1 - e.vy) / 6, 0, 1)));
  else if (st === 'dash') q = into(RUNP(f.st * .62));
  else if (st === 'win') q = LK.keys(WIN, f.st);
  else if (st === 'attack' && e.mv && /Guard Dash/i.test(e.mv.label || '')) q = e.t < e.S ? LK.lerpP(p, { ...RUNP(e.t * .62), t: 30, a1u: 58, a1l: 150, a2u: 40, a2l: 128 }, clamp(e.t / 4, 0, 1)) : LK.keys([[e.S, P(26, 88, 92, 74, 84, 56, -2, -46, -54)], [e.S + 6, P(22, 84, 88, 70, 80, 54, -2, -44, -52)], [e.end + e.rc, IDLE]], e.t);
  else if (e.id === 'specPower') q = LK.lerpP(p, LK.keys([[0, IDLE], [8, P(16, 20, 96, 8, 84, 40, -16, -30, -52)], [28, P(22, 8, 100, -2, 92, 46, -20, -32, -58)], [31, P(-10, -58, -40, -74, -56, 30, -6, -30, -36)], [42, P(-6, -50, -30, -64, -44, 28, -6, -28, -36)], [50, IDLE]], e.t), clamp(e.t / 3, 0, 1));
  else if (e.sup) q = supPose(e, p);
  else if (st === 'attack' && e.mv && !e.sup && !e.mv.grab && !e.mv.kGrab) { const m = !e.air && MOVES.find(m => m[0].test(e.mv.label || ''));
    if (m) { let [, w, h, fl] = m; const S = e.S; if (/Rising/.test(e.mv.label)) w = { ...RUNP(e.t * .62), t: 34, a1u: -40, a1l: 30 }; q = LK.keys([[0, p], [Math.max(3, S * .45), w], [Math.max(4, S - 3), w], [S, h], [S + 3, h], [S + 9, fl], [Math.max(S + 11, e.end + e.rc * .3), fl], [Math.max(S + 13, e.end + e.rc), IDLE]], e.t); }
    else if (e.id === 'kuroParry' && !e.mv.kHits) q = LK.lerpP(p, P(0, 46, 140, 20, 118, 12, -2, -14, -10), clamp(e.t / 5, 0, 1) * clamp((e.end + e.rc - e.t) / 6, 0, 1));
    else if (/Rat Feint/i.test(e.mv.label || '') && (f.shadowRun || e.t < 14)) q = LK.lerpP(p, RUNP(e.t * .62), clamp(e.t / 4, 0, 1));
    else if (/Cross Fang/i.test(e.mv.label || '') && e.t < e.S - 1) q = LK.lerpP(p, { ...RUNP(e.t * .62), a1u: -30, a1l: 40, a2u: 20, a2l: 70 }, clamp(e.t / 4, 0, 1));
    else q = { ...p, t: clamp(p.t || 0, -26, e.crouch ? 36 : e.air ? 40 : 28), c: clamp(p.c || 0, -10, 10) }; }
  else if (st === 'attack' && e.mv && (e.mv.grab || e.mv.kGrab) && !(f.thS || (typeof thOf === 'function' && thOf(f))) && e.t < e.end) q = LK.lerpP(p, LK.keys([[0, IDLE], [6, P(-6, 30, 118, -10, 96, 26, -14, -26, -40)], [Math.max(8, e.S - 3), P(-6, 30, 118, -10, 96, 26, -14, -26, -40)], [Math.max(9, e.S), P(16, 82, 92, 66, 88, 44, -4, -36, -46)]], e.t), clamp(e.t / 3, 0, 1));
  if (!q) return null; return lvlHead(q); };
/* the short sword / kunai in his closed hand */
const held = e => { const l = (e.mv && e.mv.label) || '', J = e.J; if (e.sup) return; const dir = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD; const sword = /Tiger Claw|Rising Fang/i.test(l) && !e.air; if (!sword) return;
  const al = clamp(e.t / 4, 0, 1) * clamp((e.end + e.rc - e.t) / 5, 0, 1), a = dir(J.e1, J.h1) + (/Tiger/.test(l) ? (e.t < e.S ? 40 : 22) : e.t > e.end + 3 ? 180 : 0); /* (Rising Fang ends with the blade reversed along the forearm) */ LK.alpha(al, () => LK.at(J.h1[0], J.h1[1], a * RAD, () => { const len = /Tiger/.test(l) ? 46 : 26; fp([[3, 1.8], [len - 7, 2.4], [len, -1], [3, -1.8]], '#dfe8f8'); LK.line([[3, 1.8], [len - 7, 2.4], [len, -1]], 1.1, '#ffffff'); LK.line([[3, -4.5], [3, 4.5]], 2.6, '#8a96b4'); LK.line([[-9, 0], [2, 0]], 3.4, '#8c0f24'); })); };

/* ---- behind ---- */
const hid = e => e.f.shadow || e.f.kRabbit;
// Dog Cross Fang: one long thin cut through them as he passes, a second as he turns
function dogCuts(e) { const f = e.f, mv = e.mv; if (!mv || !/Cross Fang/i.test(mv.label || '') || mv.super) return; const B = LT.beat(e); if (!B) return;
  const line = (t, y, sl) => { if (t < 0 || t > 14) return; const k = eo((t + 1) / 3), th = 1 - clamp((t - 6) / 8, 0, 1), X = e.dist, x0 = X - 46, x1 = X - 46 + 92 * k, P = straight(x0, y - sl * 40, x1, y - sl * 40 + 2 * sl * 40 * k), w = u => Math.max(0.2, Math.sin(Math.PI * u)) * 5 * th;
    LT.add(0.3 * th, () => band(P, w, 2.6, -2.6, CR)); band(P, w, 1.25, -1.25, CR); band(P, w, 0.6, -0.6, '#ffffff'); };
  if (e.hit > 0 && f.mf < 31) line(e.hit - 1, 70, 0.06); if (f.mf >= 31 && f.lastResult) line(f.mf - 31, 86, -0.14); }

const bg = e => {
  const st = e.state, J = e.J, f = e.f;
  if (lvl(e)) superBG(e);
  else if (e.mv && !e.mv.normal && !e.mv.inString && !e.air && e.t < 16 && Math.abs(e.x0) > 24) vanish(e.x0, 55, e.t - 3, 0.75); // smoke left where the dash began
  awakeBG(e);
  if (e.mv && /Guard Dash/i.test(e.mv.label || '') && e.t > 2 && e.t < e.end) { const k = clamp((e.t - 2) / 4, 0, 1) * clamp((e.end - e.t) / 5, 0, 1), h = J.hip; for (let i = 0; i < 5; i++) { const y = 18 + i * 26, L = (70 + 34 * rnd(i + Math.floor(e.fr / 3))) * k; band(straight(h[0] - 14 - L, y, h[0] - 6, y + 2), u => (7 - Math.abs(i - 2)) * u, 1, -1, INK); band(straight(h[0] - 14 - L * .8, y + 5, h[0] - 6, y + 6), u => 1.6 * u, 1, -1, CR); } }
  if (hid(e)) return;
  if (e.mv && /Rat (Feint|Low|Heel)/i.test(e.mv.label || '')) { if (f.shadowRun) f.kSpl = game.frame; const a = game.frame - (f.kSpl || -99); if (a < 12) split(e, a + 4); }
  if (e.id === 'kuroParry') { if (!e.mv.kHits) { const k = clamp(e.t / 6, 0, 1) * clamp((e.end + 8 - e.t) / 8, 0, 1); for (let i = 0; i < 7; i++) { const an = i * .9 + e.fr * .11, r = 38 + 8 * Math.sin(i * 3); LK.alpha(k, () => leaf(J.hip[0] + Math.cos(an) * r, J.hip[1] + 14 + (i - 3) * 13 + Math.sin(an * 1.3) * 5, an * 2, .8, i % 3 ? '#a11a30' : CR)); } } else if (e.t < 46) { const a = e.t, x = e.dist + 62; vanish(x, 0, a, .9, true); logWood(x, 38 + Math.max(0, 16 - (a - 8) * (a - 8) * .25), a < 14 ? 0 : -Math.min(1.45, (a - 14) * .12), 1 - clamp((a - 36) / 10, 0, 1)); } }
  if (st === 'jump' && f.y > 0) { const h = J.hip, g = eo(f.st / 6), up = clamp(e.vy / 12, -1, 1), p = [];
    for (let i = 0; i <= 12; i++) { const u = i / 12; p.push([h[0] - 2 - u * 78 * g, h[1] - u * u * up * 34 + Math.sin(u * 6 - e.fr * 0.35) * 7 * u]); }
    band(p, u => 9 * (1 - u * u), 1.15, -1.15, '#4a5470'); band(p, u => 9 * (1 - u * u), 1, -1, '#0e0c16');
    for (let i = 0; i < 2; i++) { const age = f.st - 2 - i * 5; if (age > 0 && age < 22) sliver(h[0] - 46 - i * 26 - age * 1.8, h[1] - 8 - i * 14 - age * 1.3, 0.3 + Math.sin(age * 0.25 + i * 2) * 0.6, 1.2 * clamp((22 - age) / 8, 0, 1)); } }
};

/* ---- in front ---- */
const fx = e => {
  const J = e.J, st = e.state, f = e.f;
  if (hid(e) && !e.sup) return;
  if (st === 'dash' || st === 'bdash') { // vanishing steps: two smoke curls left at the start, thin lines while he runs low
    const d = st === 'dash' ? 1 : -1, a = f.st, al = 1 - clamp((a - 6) / 9, 0, 1);
    curl(J.hip[0] - d * (46 + a * 7), e.y + 26, 16 + a * 2.2, 20 + a * 18, 260 * d, 9, al); curl(J.hip[0] - d * (74 + a * 9), e.y + 52, 10 + a * 1.6, 160 - a * 14, -240 * d, 6, al);
    for (let i = 0; i < 3; i++) { const y = J.hip[1] - 24 + i * 30, x = J.hip[0] - d * (40 + i * 9); LK.alpha(0.7 * clamp((14 - a) / 6, 0, 1), () => band(straight(x - d * (60 + i * 14), y, x, y), u => 1.6 * u, 1, -1, STEEL)); }
    return;
  }
  if (st === 'guard' || st === 'blockstun') { // an arc of black blade-light held before the forearms
    const k = clamp((f.st + 1) / 4, 0, 1), jolt = st === 'blockstun' ? Math.max(0, 8 - f.st) : 0, x = Math.max(J.h1[0], J.h2[0], J.head[0] + 6) + 15 - jolt, y1 = J.head[1] + 20, y0 = Math.max(4, J.hip[1] - 24), ym = (y0 + y1) / 2, hh = (y1 - y0) / 2;
    const pts = bez([x - 16, ym - hh], [x + 24 + jolt, ym], [x - 12, ym + hh]); LK.alpha(st === 'blockstun' ? 1 : 0.7, () => { blade(pts, 5 + jolt * 0.5, -1, k, 0, { core: EDGE }); }); if (f.st % 48 < 6) LT.star4(x + 6, ym + hh * 0.4, 9 - (f.st % 48), 0.6, EDGE, 0.1);
    if (jolt) LT.burst(x + 14, ym + 8, 20, SP, 8 - jolt, 180, 5); return;
  }
  if (st === 'stand' || st === 'idle') { // spins a shuriken off two fingers
    const c = e.fr % 210; if (c >= 16 && c < 46) { const h = J.h1[0] >= J.h2[0] ? J.h1 : J.h2, up = Math.sin((c - 16) / 30 * Math.PI) * 20; shuriken(h[0] + 8, h[1] + 4 + up, 8, c * 0.8); if (c > 40) LT.star4(h[0] + 8, h[1] + 4, 46 - c + 4, 0.5, EDGE, 0.1); }
    return;
  }
  if (st === 'win') { winFx(e); return; }
  const mv = e.mv; if (!mv) return;
  if (e.id === 'specPower') { powerFX(e); return; }
  if (e.id === 'fireballs') { if (e.t < e.S) { const h = J.h1[0] >= J.h2[0] ? J.h1 : J.h2; pellet(h[0] + 8, h[1], 4 + 8 * eo(e.t / e.S), e.fr); } return; }
  if (e.sup) { superFX(e); return; }
  held(e);
  if (e.id === 'kuroParry' && !mv.kHits) return;
  strike(e);
  dogCuts(e);
};
// the game's own start-up shapes (crawls, hooked hands) are not his any more
{ const base = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'ninja') return base.apply(this, arguments); const t = TELL_ON, l = LK_ON; TELL_ON = false; LK_ON = false; const m = f.state === 'attack' && f.move, tk = m && m.kTackle; if (tk) m.kTackle = false; try { return base.apply(this, arguments); } finally { if (tk) m.kTackle = tk; TELL_ON = t; LK_ON = l; } }; }
{ const base = DRAWERS.ninja; DRAWERS.ninja = (J, C, o) => { const m = LKF_NOW && LKF_NOW.move; base(J, C, o && o.blade && m && /Tiger Claw S|Rising Fang/i.test(m.label || '') ? { ...o, blade: false } : o); if (SHIN) { const h = J.h1; LK.line([[h[0] - 4, h[1] + 1], [h[0] + 30, h[1] - 3]], 3.2, '#8a96b4'); LK.line([[h[0] + 2, h[1] + 2], [h[0] + 30, h[1] - 3]], 1.2, '#ffffff'); } }; }
/* ---- power-up: the shadow stands up. Win: the sword goes home ---- */
const powerFX = e => { const J = e.J, a = e.t - 30, k = clamp(e.t / 26, 0, 1);
  if (a < 0) { const q = []; for (let i = 0; i <= 14; i++) { const u = i / 14; q.push([-u * 170 * eo(k), 3 + Math.sin(u * 6 + e.fr * .3) * 2]); } band(q, u => 9 * Math.sin(Math.PI * Math.min(1, u + .12)), 1, -1, '#07050c'); band(q, u => 9 * Math.sin(Math.PI * Math.min(1, u + .12)), 1.1, .8, CR); ghost(e, -96 + 40 * k * k, 0, 1, IDLE, .75 * ss((k - .35) / .65)); }
  else if (a < 14) { const g = eo((a + 1) / 4), al = 1 - clamp((a - 4) / 10, 0, 1); LT.orbL(J.hip[0], J.hip[1] + 14, 80 * g, CR, .6 * al); LT.star4(J.sh[0] + 4, J.sh[1] - 12, 46 * al, .1, '#ffffff', .05); vanish(J.hip[0] - 10, 0, a, .9); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const x = J.hip[0] + d * (22 + i * 20 * g), h = (120 - i * 34) * g, q = bez([x, 2], [x + d * 16, h * .45], [x + d * (4 + i * 8), h]); band(q, u => (9 - i * 2) * (1 - u) * al, 1, -1, '#07050c'); band(q, u => (9 - i * 2) * (1 - u) * al, 1.12, .72, CR); } leafs(J.hip[0], J.hip[1] + 20, a, 12, 9, 2); } };
const awakeBG = e => { if (!e.awake || e.sup || hid(e)) return; if (e.state === 'attack' || e.state === 'stand' || e.state === 'walk') ghost(e, -20 - 5 * Math.sin(e.fr * .07), e.y, 1, { ...(e.f.lkLastP || e.f.pose) }, .5); };
const WIN = [[0, IDLE], [12, P(-8, 96, 100, -20, 60, 26, -4, -24, -34)], [30, P(-8, 96, 100, -20, 60, 26, -4, -24, -34)], [36, P(12, 34, 20, -40, 10, 34, -4, -34, -44)], [50, P(12, 34, 20, -40, 10, 34, -4, -34, -44)], [66, P(2, 150, 214, -10, 40, 14, 0, -14, -8)], [84, P(2, 150, 206, -10, 40, 14, 0, -14, -8)], [98, P(-3, 26, 112, 18, 104, 12, 0, -12, -6)]];
const winFx = e => { const J = e.J, t = e.st; if (t < 84) { const h = J.h1, an = (t < 58 ? Math.atan2(h[1] - J.e1[1], h[0] - J.e1[0]) / RAD + (t < 33 ? 78 : 4) : mix(150, 238, ss((t - 58) / 10))), hide = clamp((t - 70) / 13, 0, 1), len = 50 * (1 - hide); if (len > 3) LK.at(h[0], h[1], an * RAD, () => { fp([[3, 1.8], [len - 5, 2.4], [len, -1], [3, -1.8]], '#dfe8f8'); LK.line([[3, 1.8], [len - 5, 2.4], [len, -1]], 1.1, '#ffffff'); LK.line([[3, -4.5], [3, 4.5]], 2.6, '#8a96b4'); LK.line([[-9, 0], [2, 0]], 3.4, '#8c0f24'); }); }
  if (t >= 33 && t < 44) blade(arcP(J.sh[0], J.sh[1] - 6, 66, 72, 88, -52, 22), 12, -1, clamp((t - 32) / 3, 0, 1), clamp((t - 37) / 7, 0, 1), { core: '#ffffff' });
  if (t >= 83 && t < 92) LT.star4(J.sh[0] - 12, J.sh[1] + 12, 20 - (t - 83) * 2.2, .5, '#ffffff', .09);
  const lt = t - 6; if (lt > 0) { const X = 74 - lt * .16, cutAt = 28, fall = Math.max(6, 150 - lt * 1.35); if (lt < cutAt) leaf(X, fall, lt * .1, 1.3, CR); else for (const d of [-1, 1]) { const Y = Math.max(5, fall - (d > 0 ? 6 : 0)); LK.at(X + d * (lt - cutAt) * .45, Y, Y > 6 ? lt * .1 * d : 0, () => fp(d < 0 ? [[-10, 0], [-1, 3.6], [0, -3.4]] : [[0, 3.6], [11, 0], [1, -3.4]], d < 0 ? CR : '#a11a30')); } } };
LOOK.ninja = { mute: true, pose: (e, p) => { const q = pose(e, p); if (!RAW && e.state !== 'attack') e.f.lkLastP = q || p; else if (!RAW) e.f.lkLastP = q || p; return q; }, bg, fx };
}
