'use strict';
/* KAPPA: woodblock water, comic. Thick teal water with curling crests and white foam claws. Drawing only. */
(() => {
const O = '#0b2f3a', B = '#138f89', I = '#bff5ec', W = '#f4fffb', DK = '#0f7a80';
const { P, ss, eo, mix, clamp, rnd, at, stroke, poly, blob, disc, ell, line, curve, arc, lerpP, keys } = LK;
/* ---------- water shapes ---------- */
const norm = (pts, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; };
const hook = (x, y, a, r, side = 1) => at(x, y, a, () => blob([[-r * .5, -r * .34], [r * .25, -r * .42], [r * .85, -r * .08], [r, r * .55], [r * .55, r * .2], [r * .2, r * .25], [-r * .5, r * .34]], W, O, 2), 1, side);
const drop = (x, y, r, a = -Math.PI / 2) => { if (r < 1) return; at(x, y, a, () => { ctx.beginPath(); ctx.moveTo(-r * 2.1, 0); ctx.quadraticCurveTo(-r * .4, r, r * .1, r); ctx.arc(r * .1, 0, r, Math.PI / 2, -Math.PI / 2, true); ctx.quadraticCurveTo(-r * .4, -r, -r * 2.1, 0); ctx.closePath(); ctx.strokeStyle = O; ctx.lineWidth = 4; ctx.stroke(); ctx.fillStyle = B; ctx.fill(); disc(r * .25, r * .2, r * .38, W); }); };
/* a thick band of water along pts: outline, teal body, pale inner band to one side, white core; foam claws on the other side */
const water = (pts, wf, o = {}) => { if (pts.length < 2) return; const n = pts.length, s = o.side || 1; stroke(pts, wf, [[1, O, 3], [1, B]]);
  const off = k => pts.map((p, i) => { const N = norm(pts, i), h = wf(i / (n - 1)) * k * s; return [p[0] + N[0] * h, p[1] + N[1] * h]; });
  stroke(off(.34), u => wf(u) * .42, [[1, I]]); stroke(off(.46), u => wf(u) * .14, [[1, W]]); stroke(off(-.45), u => wf(u) * .16, [[1, DK]]);
  const m = o.foam == null ? 4 : o.foam; for (let q = 0; q < m; q++) { const u = mix(o.f0 || .35, o.f1 || .82, m === 1 ? .5 : q / (m - 1)), i = Math.round(u * (n - 1)), N = norm(pts, i), h = wf(u), a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], dir = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (h > 3) hook(pts[i][0] - N[0] * h * s * 1.02, pts[i][1] - N[1] * h * s * 1.02, dir - s * .7, Math.min(h * .95, o.hk || 18), s); } };
const taper = w => u => w * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, u * .82 + .06))), .8) * (u > .86 ? (1 - u) / .14 * .7 + .3 : 1);
/* a claw cut: a crescent band from angle a0 to a1 */
const cut = (x, y, rx, ry, a0, a1, w, o) => water(arc(x, y, rx, ry, a0, a1, 16), taper(w), { side: a1 < a0 ? 1 : -1, ...(o || {}) });
/* a curling crest: base behind, over the top, curling inwards. d = which way it breaks */
const curlPts = (x, y, R, d, k0 = 0, k1 = 1) => { const r = []; for (let i = 0; i <= 26; i++) { const k = mix(k0, k1, i / 26), a = (215 - 390 * k) * LK.RAD, q = R * (1 - .62 * k); r.push([x + Math.cos(a) * q * d, y + Math.sin(a) * q]); } return r; };
const curl = (x, y, R, d = 1, o = {}) => water(curlPts(x, y, R, d, 0, o.k1 || 1), u => R * (o.th || .34) * (u < .18 ? .35 + u / .18 * .65 : 1 - (u - .18) / .82 * .86), { side: d, foam: o.foam == null ? 4 : o.foam, f0: .2, f1: .62, hk: R * .34 });
/* a row of little crests crawling on the floor */
const crests = (x0, x1, h, n, ph, d = 1) => { for (let i = 0; i < n; i++) { const u = (i + 1) / n, x = mix(x0, x1, u), r = h * (.55 + .45 * u) * (1 + .12 * Math.sin(ph + i * 2)); blob([[x - r * 1.6 * d, 0], [x - r * .5 * d, r * .5], [x, r * 1.5], [x + r * .8 * d, r * 1.45], [x + r * 1.15 * d, r * .7], [x + r * .45 * d, r * .95], [x + r * .2 * d, r * .45], [x + r * .9 * d, 0]], B, O, 2.5); curve([[x - r * d, r * .15], [x - r * .2 * d, r * .7], [x + r * .2 * d, r * 1.15], [x + r * .7 * d, r * 1.1]], r * .22, I); disc(x + r * 1.15 * d, r * .7, r * .2, W, O, 1.5); } };
const splash = (x, y, r, k, n = 7, a0 = 10, a1 = 170) => { if (k <= 0 || k >= 1) return; const e = eo(k); for (let i = 0; i < n; i++) { const a = mix(a0, a1, i / (n - 1)) * LK.RAD, q = r * (.7 + .7 * e), px = x + Math.cos(a) * q, py = y + Math.sin(a) * q * (i % 2 ? .75 : 1) - r * .5 * k * k; drop(px, Math.max(4, py), r * .09 * (1 - k) + 1.5, a); } };
/* a splash crown: a cup of water with foam tips */
const crown = (x, y, r, k) => { if (k <= 0 || k >= 1) return; const h = r * (k < .35 ? eo(k / .35) : 1 - ss((k - .35) / .65) * .8), w = r * (.7 + .6 * eo(k)); const pts = [[x - w * .7, y]]; for (let i = 0; i < 5; i++) { const u = i / 4 - .5, t = h * (1 - Math.abs(u) * .5); pts.push([x + u * w * 1.7 - w * .13, y + t * .35], [x + u * w * 2.3, y + t]); if (i < 4) pts.push([x + u * w * 1.7 + w * .2, y + t * .3]); } pts.push([x + w * .7, y]); poly(pts, B, O, 3); ell(x, y + h * .12, w * .55, h * .14, I);
  for (let i = 0; i < 5; i++) { const u = i / 4 - .5; disc(x + u * w * 2.45, y + h * (1 - Math.abs(u) * .5) + 8 * k, r * .11 * (1 - k * .5), W, O, 2); } };
/* a column of water with a curling cap */
const column = (x, h, w, fr, d = 1) => { if (h < 8) return; const L = [], R = []; for (let i = 0; i <= 8; i++) { const u = i / 8, y = u * h * .86, q = w * (.95 - .42 * Math.sin(u * Math.PI)) + Math.sin(fr * .5 + i * 1.7) * 3; L.push([x - q, y]); R.push([x + q, y]); } poly(L.concat(R.reverse()), B, O, 3.5);
  for (const [dx, c, lw] of [[-.35, I, .22], [.25, I, .14], [.05, W, .07], [.55, DK, .2]]) curve([[x + dx * w, 2], [x + dx * w * .5 + Math.sin(fr * .4) * 3, h * .45], [x + dx * w * .8, h * .82]], w * lw, c);
  curl(x - w * .25 * d, h * .84, w * .78, d, { foam: 3 }); curl(x + w * .3 * d, h * .74, w * .55, -d, { foam: 2 });
  crests(x - w * .4, x - w * 2, 11, 2, fr * .3, -1); crests(x + w * .4, x + w * 2, 11, 2, fr * .3, 1); };
/* a shell disc with solid segments and a water rim */
const shell = (x, y, r, rot, sq = 1) => at(x, y, 0, () => { disc(0, 0, r + 9, B, O, 3); for (let i = 0; i < 6; i++) { const a = rot + i * 60 * LK.RAD; hook(Math.cos(a) * (r + 10), Math.sin(a) * (r + 10), a + 1.25, 15); } disc(0, 0, r + 3, I); disc(0, 0, r, '#245c2c', O, 2);
  at(0, 0, rot, () => { for (let i = 0; i < 6; i++) { const a = i * 60 * LK.RAD, b = a + 52 * LK.RAD; poly([[Math.cos(a) * r * .5, Math.sin(a) * r * .5], [Math.cos(a) * r * .9, Math.sin(a) * r * .9], [Math.cos(b) * r * .9, Math.sin(b) * r * .9], [Math.cos(b) * r * .5, Math.sin(b) * r * .5]], i % 2 ? '#3f8f45' : '#57ad55'); } const h = []; for (let i = 0; i < 6; i++) h.push([Math.cos(i * 60 * LK.RAD) * r * .4, Math.sin(i * 60 * LK.RAD) * r * .4]); poly(h, '#8fd06a', '#245c2c', 1.5); });
  curve(arc(0, 0, r * .75, r * .75, 100, 160, 6), 4, 'rgba(255,255,255,.6)'); }, sq, 1);
const lily = (x, y, r, tilt) => at(x, y, tilt, () => { const pts = []; for (let i = 0; i <= 18; i++) { const a = (25 + i * 310 / 18) * LK.RAD; pts.push([Math.cos(a) * r * .46, Math.sin(a) * r]); } pts.push([0, 0]); poly(pts, '#3fae55', O, 3.5); poly(pts.map(p => [p[0] * .72 + 2, p[1] * .78]), '#6fcf62'); for (const a of [70, 125, 180, 235, 290]) line([[0, 0], [Math.cos(a * LK.RAD) * r * .34, Math.sin(a * LK.RAD) * r * .76]], 3, '#2c7d44'); disc(r * .2, r * .55, 6, W, O, 1.5); disc(r * .24, -r * .4, 4, W, O, 1.5); });
const bubble = (x, y, r, fr) => { if (r < 2) return; ctx.beginPath(); ctx.ellipse(x, y, r * (1 + .04 * Math.sin(fr * .25)), r * (1 - .04 * Math.sin(fr * .25)), 0, 0, 7); ctx.fillStyle = 'rgba(25,167,160,.28)'; ctx.fill(); ctx.lineWidth = r * .16 + 4; ctx.strokeStyle = O; ctx.stroke(); ctx.lineWidth = r * .13 + 1.5; ctx.strokeStyle = B; ctx.stroke(); ctx.lineWidth = Math.max(1.5, r * .05); ctx.strokeStyle = I; ctx.stroke(); curve(arc(x, y, r * .68, r * .68, 100, 170, 6), r * .16, W); disc(x + r * .42, y - r * .46, r * .1, W); };
/* a fish of water: the tail slaps. (x,y) = the fluke, pointing forward */
const fishtail = (x0, x1, y, lift) => { const pts = []; for (let i = 0; i <= 14; i++) { const u = i / 14; pts.push([mix(x0, x1 - 26, u), y + Math.sin(u * Math.PI) * lift]); } water(pts, u => 6 + 9 * Math.sin(u * 2.6), { foam: 3, side: 1, hk: 11 });
  at(x1 - 28, y + 2, 0, () => { blob([[0, 0], [14, 14], [34, 30 + lift * .2], [28, 12], [20, 2], [30, -4], [38, -6], [22, -8], [8, -6]], B, O, 3); curve([[4, 1], [16, 10], [29, 24]], 4, I); curve([[6, -1], [20, -3], [32, -5]], 3, I); }); };
/* a big water paw: fingers ending in foam claws. a = the way it points */
const paw = (x, y, a, r) => at(x, y, a, () => { for (const [an, L] of [[.62, 1], [0, 1.2], [-.62, 1]]) { const pts = []; for (let i = 0; i <= 8; i++) { const u = i / 8; pts.push([Math.cos(an) * r * L * u * 1.4, Math.sin(an) * r * L * u * 1.4 - u * u * r * .3]); } water(pts, u => r * .3 * (1 - u * .65), { foam: 0 }); hook(pts[8][0], pts[8][1], an - .55, r * .55); } disc(0, 0, r * .5, B, O, 3); disc(r * .08, r * .1, r * .24, I); });
const jet = (x0, y, x1, w, fr) => { const pts = []; for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([mix(x0, x1, u), y + Math.sin(u * 9 - fr * .6) * 4 * u]); } water(pts, u => w * (.4 + .5 * u), { foam: 5, side: 1, f0: .2, f1: .9 }); at(x1, y, 0, () => { ell(0, 0, w * .5, w * 1.25, O); ell(0, 0, w * .38, w * 1.1, I); ell(2, 0, w * .2, w * .72, B); }); for (let i = 0; i < 3; i++) drop(x1 + 8 + ((fr * 4 + i * 11) % 24), y + (i - 1) * w * 1.2, 4, (i - 1) * .7); };
/* the great wave: k = how far it has risen, c = how far it has crashed forward */
const greatWave = (bx, H, k, c, fr) => { const h = H * eo(k); if (h < 14) return; const lip = bx + 40 + c * 150, sag = 1 - .35 * c;
  const top = [[bx - 190, 0], [bx - 150, h * .22], [bx - 110, h * .62 * sag], [bx - 55, h * .94 * sag], [bx + 10 + c * 40, h * 1.02 * sag], [lip, h * .9 * sag], [lip + h * .22, h * .66 * sag], [lip + h * .2, h * .46 * sag], [lip + h * .08, h * .58 * sag], [lip - h * .08, h * .7 * sag], [lip - h * .24, h * .62 * sag], [lip - h * .26, h * .4 * sag], [bx + 4 + c * 30, h * .18], [bx + 50 + c * 90, 0]];
  blob(top, B, O, 4);
  for (const [s, col, lw] of [[.82, DK, 12], [.68, I, 9], [.5, W, 4], [.36, I, 7]]) curve([[bx - 170 * s - 10, 6], [bx - 130 * s, h * .45 * s], [bx - 70 * s, h * .86 * s * sag], [bx + 6 + c * 30, h * (.55 + .4 * s) * sag], [lip - h * .02, h * (.5 + .36 * s) * sag]], lw, col);
  for (let i = 0; i < 9; i++) { const j = 3 + i * .62, a = top[Math.floor(j)], b = top[Math.floor(j) + 1], u = j % 1, x = mix(a[0], b[0], u), y = mix(a[1], b[1], u), an = Math.atan2(b[1] - a[1], b[0] - a[0]); hook(x, y + 3, an + .55 + .15 * Math.sin(fr * .2 + i), 30 - Math.abs(i - 5) * 2.2, 1); }
  for (let i = 0; i < 8; i++) disc(lip + h * .22 + rnd(i) * 46 - 10, h * (.35 + rnd(i + 9) * .7) * sag + Math.sin(fr * .15 + i) * 6, 3 + rnd(i + 3) * 5, W, O, 2); };

/* ---------- the dish: his running joke ---------- */
const dishAt = J => { const dx = J.sh[0] - J.hip[0], dy = J.sh[1] - J.hip[1], L = Math.hypot(dx, dy) || 1, u = [dx / L, dy / L]; return [J.head[0] - u[1] * 1.2 + u[0] * 20, J.head[1] + u[0] * 1.2 + u[1] * 20]; };
function dish(e) { // the water itself is part of his head (below); here only the drops it throws, always backwards
  const f = e.f, m = e.mv, hurt = e.state === 'hitstun' || e.state === 'blockstun', spill = m ? e.t : hurt ? e.st : -1; if (f.plateOut || f.kpHide || (m && (m.kRot || m.kSpinH || m.super || m.grab || m.abNew)) || ['knock', 'down', 'getup', 'launched'].includes(e.state)) return;
  const [x, y] = dishAt(e.J);
  if (spill >= 0 && spill < 18) for (let i = 0; i < 3; i++) { const k = (spill + i * 1.5) / 21, sx = [46, 66, 30][i], up = [56, 36, 70][i]; drop(x - 8 - sx * k, y + 6 + up * k - 90 * k * k, (7 - i) * (1 - k * .4), Math.atan2(up - 180 * k, -sx)); }
  if (e.state === 'stand' && Math.abs(e.vx) < .5 && e.fr % 440 < 70) for (let i = 0; i < 2; i++) { const k = ((e.fr + i * 9) % 18) / 18; drop(x - 14 - 24 * k, y + 12 * k - 40 * k * k, 5 * (1 - k * .5), i ? -3 : -2.4); } }
{ const base = DRAWERS.kappa; DRAWERS.kappa = (J, C, o) => { if (LKF_NOW && LKF_NOW.key === 'kappa' && LKF_NOW.kpHide) return; base(J, C, o); if (o.plateOut) return; const td = J.td, fr = game.frame, flat = C === FLASH, a = Math.sin(fr * .17) * 2, b = Math.cos(fr * .23) * 1.6;
    ctx.save(); ctx.translate(J.head[0], J.head[1]); ctx.rotate(-Math.atan2(td[0], td[1])); ctx.scale(typeof KP_PEEK !== 'undefined' && KP_PEEK ? -1.15 : 1.15, 1.15); ctx.translate(-1, 17);
    blob([[-11, -1], [-11, 5 + b * .5], [-5 + a, 10 + b], [3 + a, 10 - b], [10, 5 - b * .5], [11, -1], [0, -3]], flat ? '#fff' : B, O, 1.8); if (!flat) { curve([[-7, 3], [-3 + a, 7 + b * .6], [3 + a, 7]], 2.2, I); disc(6, 4, 1.4, W); } ctx.restore(); }; }

/* ---------- poses ---------- */
const SQ = [68, 0, -68, -2]; // knees bent and turned out, shins upright, feet flat
const IDLE = P(-9, 74, 14, -76, -12, ...SQ), PAT = P(-4, 214, 152, 226, 160, ...SQ);
const TUCK = P(48, 60, 110, 44, 100, 96, -30, -52, -66, { hd: -40 }), GUARD = P(-4, 60, 102, 46, 106, ...SQ, { hd: 2 });
const TIGHT = P(64, 40, 120, 30, 110, 100, -40, 76, -70, { hd: -40 }), POUNCE = P(-8, 112, 128, -118, -152, 96, 22, -72, -124, { hd: 8 });
const SPLAY = P(-6, 122, 158, -112, -146, 92, 12, -66, -112, { hd: 4 }), FLOP = P(34, 112, 126, -100, -124, 62, -2, -44, -100, { hd: -24 });
const SLIDE = P(82, 112, 116, -76, -56, -58, -78, -74, -92, { hd: -52 }), BACKSL = P(-26, 70, 104, -112, -140, 84, 36, 36, -36, { hd: 18 });
const WIN = P(-10, 150, 172, -150, -170, 68, 0, -68, -2, { hd: 6 });
const WIND = { 'Rending Claws': P(-10, 190, 222, 160, 188, 46, -6, -34, -36), 'Surfacing Rake': P(56, 30, 4, -40, -14, 92, -34, -30, -86), 'Shell Sweep': P(30, 120, 150, -90, -60, 70, -20, -30, -80),
  'Claw Frenzy': P(36, -66, 24, -92, -50, 64, -24, -28, -82), 'Belly Slide': P(-16, 150, 170, 130, 160, 70, 6, -24, -46), 'Pounce': P(48, -60, -20, -84, -40, 96, -40, -26, -96), 'Geyser': P(56, 30, 20, 10, 0, 96, -36, 40, -80, { hd: -28 }),
  'Claw Plunge': P(-14, 188, 220, 172, 200, 70, -10, -30, -70), 'Guard Dash': null };
const AFTER = { 'Claw Jab': P(36, 132, 150, -50, -22, 58, -10, -32, -74), 'Ankle Claw': P(52, 130, 160, -60, -30, 84, -26, -34, -84), 'Rending Claws': P(52, 20, -24, 20, -20, 70, -18, -40, -66), 'Beak Snap': P(-12, 80, 120, -80, -44, 60, -4, -30, -54, { hd: 20 }),
  'Creek Jab': P(44, 100, 140, 20, 80, 96, -34, 50, -76), 'Surfacing Rake': P(-10, 190, 210, 150, 172, 46, -4, -30, -46), 'Claw Frenzy': P(30, 120, 160, -130, -150, 72, -12, -40, -62), 'Belly Slide': P(-6, 140, 170, -130, -160, 60, -8, -34, -60),
  'Geyser': P(-8, 168, 196, -60, -30, 46, -2, -36, -46, { hd: 8 }), 'Backhand Claw': P(20, 150, 180, -40, -10, 60, -8, -32, -66), 'Beak Peck': P(-6, 70, 110, -70, -30, 54, -6, -32, -56) };

function pose(e, p) {
  const f = e.f, st = e.state, m0 = e.mv; f.kpHide = !!(m0 && m0.id === 'kpShellSpinDash' && !m0.kFeint && e.t >= 3 && e.t < e.end + e.rc - 7);
  if (e.mv) { const l = e.label;
    if (f.kpHide) return TIGHT;
    if (l === 'Pounce' && e.t < e.S - 1) return keys([[1, p], [5, POUNCE], [e.S - 4, POUNCE], [e.S - 1, p]], e.t);
    if (l === 'Pounce' && e.live && f.y > 0) return { ...p, t: p.t - 9, a2u: -130, a2l: -165, l1u: 112, l1l: 40, l2u: -112, l2l: -150 }; // (legs and far arm splay; the striking arm stays)
    if (e.sup || e.mv.kRot || e.mv.kSpinH || e.mv.abNew || e.mv.grab || l === 'Guard Dash' || e.live) return null;
    const Wd = WIND[l]; if (Wd && e.t < e.S - 1 && e.S >= 8 && !e.air) return keys([[0, p], [Math.max(3, e.S * .4), Wd], [e.S - 4, Wd], [e.S - 1, p]], e.t);
    const k = e.t - e.end - 1; if (k <= 0 || e.air || f.y > 0) return null; const A = AFTER[l], q = A ? lerpP(p, A, ss(k / 3) * ss((e.rc * .8 - k) / 5)) : p;
    return e.crouch ? q : lerpP(q, IDLE, ss((k - e.rc * .3) / (e.rc * .6))); } // (never left folded over: back to the squat)
  if (f.y > 0) { if (st === 'jump') { const v = e.vy; return lerpP(p, lerpP(FLOP, SPLAY, ss((v + 4) / 9)), ss(e.st / 4)); } return null; }
  if (st === 'crouch') return lerpP(p, TUCK, eo(e.st / 4));
  if (st === 'guard' || st === 'blockstun') return lerpP(p, GUARD, st === 'blockstun' ? 1 : eo(e.st / 3));
  if (st === 'dash') return lerpP(p, SLIDE, ss((e.st + 1) / 4));
  if (st === 'bdash') return lerpP(p, BACKSL, ss((e.st + 1) / 4));
  if (st === 'win') return lerpP(p, { ...WIN, a1u: WIN.a1u + Math.sin(e.fr * .2) * 14, a2u: WIN.a2u - Math.sin(e.fr * .2) * 14 }, eo(e.st / 8));
  if (st === 'stand' || st === 'walk') {
    if (st === 'walk' || Math.abs(e.vx) > .4) { const a = f.x * .1 * f.facing, s = Math.sin(a), c = Math.cos(a), u = Math.max(0, c), v = Math.max(0, -c);
      return P(-3 + 10 * s, 74 + 22 * s, 16 + 30 * s, -76 + 22 * s, -12 + 24 * s, 60 + 10 * s + 8 * u, -4 - 26 * u, -60 + 10 * s + 8 * v, -4 - 26 * v, { hd: -7 * s }); }
    const br = Math.sin(e.fr * .09); let q = { ...IDLE, t: IDLE.t + br * 2, l1u: IDLE.l1u + br * 3, l2u: IDLE.l2u - br * 3, a1u: IDLE.a1u + br * 5, a1l: IDLE.a1l + br * 9, a2u: IDLE.a2u - br * 5, a2l: IDLE.a2l - br * 9 };
    const c = e.fr % 440; if (c < 70) { const k = ss(c / 7) * ss((70 - c) / 9), t = Math.sin(e.fr * .5) * 9; q = lerpP(q, { ...PAT, a1l: PAT.a1l + t, a2l: PAT.a2l - t }, k); }
    return lerpP(p, q, ss((e.st + 4) / 6)); }
  return null; }

/* one claw of water: a fist of it at the tip of the reach, three thick talons. x0 = where it may start (ahead of the beak) */
const claw3 = (x0, x1, y, k, s = 1) => { const L = Math.max(36 * s, x1 - x0), bx = x0 + 4, r = 13 * s * (.5 + .5 * k), h0 = LK.ST.halo; LK.ST.halo = .25; for (const d of [1, -1, 0]) { const q = [[bx, y + d * 8 * s], [bx + L * .5 * k, y + d * 27 * s], [bx + (L - (d ? 6 : -4)) * k + 4, y + d * 26 * s]]; water(q, u => 8 * s * (1 - u * .45), { foam: 0 }); hook(q[2][0], q[2][1], -d * .45, 16 * s * (.5 + .5 * k), d > 0 ? -1 : 1); }
  disc(bx, y, r, B, O, 3); disc(bx + 2, y + 3, r * .45, I); LK.ST.halo = h0; };
const beak = e => e.J.head[0] + 30; // (nothing of the water comes back past this)
/* ---------- the effect of each move ---------- */
const boxOf = e => { const f = e.f; if (f.kpBm !== e.mv) { f.kpBm = e.mv; f.kpB = null; } const h = e.box || (e.mv && e.mv.hitbox); if (h && (e.box || !f.kpB)) f.kpB = h.slice(); return f.kpB; };
const NORMAL = {
  'Claw Jab': (e, x0, x1, y, k) => { const a = Math.max(beak(e), x1 - 48); claw3(a, Math.max(a + 34, x1 - 4), y, k); },
  'Ankle Claw': (e, x0, x1, y, k) => { const a = Math.max(beak(e), x1 - 50); claw3(a, Math.max(a + 34, x1 - 6), 21, k); crests(a - 8, a + 26, 10, 2, e.fr * .4); },
  'Rending Claws': (e, x0, x1, y, k) => { if (k < .2) return; const a = Math.min(x0 + 4, x1 - 56), b = mix(a + 10, x1 - 6, k); for (const d of [1, -1]) water([[a, y + d * 46 * k], [mix(a, b, .4), y + d * 24 * k], [mix(a, b, .66), y - d * 6 * k], [b, y - d * 40 * k]], taper(15), { side: d, foam: 2, f0: .5, f1: .82, hk: 17 }); disc(mix(a, b, .55), y, 8 * k, W, O, 2.5); },
  'Beak Snap': (e, x0, x1, y, k) => { const open = e.live ? Math.max(0, 1 - (e.t - e.S) / 3) : e.t <= e.S ? 1 : 0, cx = Math.max(x1 - 22, beak(e) + 30); if (k < .2) return; for (const d of [1, -1]) at(cx, y + d * (4 + open * 22), d * open * .45, () => { blob([[-30, d * 4], [-18, d * 24 * k], [10, d * 22 * k], [36 * k, d * 2], [14, d * 6], [-8, d * 3]], B, O, 3); curve([[-22, d * 8], [-4, d * 17], [20, d * 9]], 4, I); for (let i = 0; i < 3; i++) hook(-6 + i * 14, d * 4, -d * 1.35, 12, d); }); },
  'Creek Jab': (e, x0, x1, y, k) => { const x = mix(x0, x1 - 12, k); water([[x0 - 20, y], [mix(x0, x, .5), y + 3], [x - 8, y]], u => 2 + 7 * u, { foam: 0 }); drop(x, y, 11 * Math.min(1, k + .2), 0); },
  'Surfacing Rake': (e, x0, x1, y, k) => { const x = x1 - 44, h = 108 * k; if (k < .15) return; crests(x - 40, x + 30, 13, 3, e.fr * .4); for (let i = 0; i < 3; i++) { const pts = [[x - 46 + i * 24, 2], [x - 18 + i * 22, h * .25], [x - 4 + i * 20, h * .6], [x - 12 + i * 20, h * (1 - i * .12)]]; const q = []; for (let j = 0; j <= 10; j++) { const u = j / 10, m = 1 - u, c = t => m * m * m * pts[0][t] + 3 * m * m * u * pts[1][t] + 3 * m * u * u * pts[2][t] + u * u * u * pts[3][t]; q.push([c(0), c(1)]); } water(q, u => 9 * (1 - u * .55), { foam: 0 }); hook(q[10][0], q[10][1], 2.2, 20); } },
  'Belly Dive': (e, x0, x1, y, k) => { const x = x1 - 26; if (k < .2) return; curl(x, 17 * k, 23 * k, 1); curl(x - 34, 10, 14 * k, 1, { foam: 2 }); crests(e.J.hip[0] - 10, e.J.hip[0] - 80, 12, 3, e.fr * .5, -1); },
  'Shell Sweep': (e, x0, x1, y, k) => { fishtail(-32, mix(20, x1 - 8, k), 7, 9); if (e.live && e.t - e.S < 7) splash(x1 - 20, 6, 36, (e.t - e.S) / 7, 5); },
  'Backhand Claw': (e, x0, x1, y, k) => { cut(x0 - 14, y - 6, (x1 - x0) * .92 * k + 8, 30, -70, 65, 12, { foam: 3 }); },
  'Beak Peck': (e, x0, x1, y, k) => { for (let i = 0; i < 3; i++) drop(mix(x0, x1 - 12, k) - i * 20, y + i * 9, (10 - i * 2) * k, -.45); },
  'Tail Sweep': (e, x0, x1, y, k) => { fishtail(-26, mix(10, x1 - 6, k), 10, 24); },
  'Tail Trip': (e, x0, x1, y, k) => { fishtail(-14, mix(20, x1 - 6, k), 11, -2); if (k > .6) crests(20, x1 - 40, 9, 3, e.fr * .4); },
  'Ankle Claw 2': (e, x0, x1, y, k) => { cut((x0 + x1) / 2 - 8, 10, (x1 - x0) * .48 * k + 6, 22, 165, 15, 9, { foam: 3 }); },
  'Belly Trip': (e, x0, x1, y, k) => { const x = x1 - 28; curl(x, 16 * k, 24 * k, 1); crests(x - 30, x - 90, 12, 3, e.fr * .5, -1); },
  'Whirlpool Spin': (e, x0, x1, y, k) => { if (k < .2) return; const a = e.t * 26; for (let i = 0; i < 3; i++) water(arc(4, y - 6, (x1 - 10) * k * (1 - i * .16), 30 - i * 5, a + i * 120, a + i * 120 + 150, 14), taper(12 - i * 2), { foam: 2 }); },
  'Undertow Rake': (e, x0, x1, y, k) => { curl(x1 - 44, 34 * k, 42 * k, -1); crests(10, x1 - 80, 12, 3, e.fr * .4); },
  'Rising Geyser': (e, x0, x1, y, k) => { column(x1 - 30, 112 * k, 24, e.fr); },
  'Shell Slam': (e, x0, x1, y, k) => { shell(x1 - 46, y, 26 * k + 4, -e.t * .35); },
  'Air Rake': (e, x0, x1, y, k) => { cut(x0 - 10, y + 10, (x1 - x0) * .8 * k + 8, 38, 60, -70, 12, { foam: 3 }); },
  'Air Rending Claws': (e, x0, x1, y, k) => { const cx = x1 - 56, a = -e.t * 18; for (let i = 0; i < 3; i++) cut(cx, y, 46 * k + 4, 46 * k + 4, a + i * 120 + 100, a + i * 120, 10, { foam: 2 }); disc(cx, y, 8 * k, I, O, 2); },
  'Air Claw Drop': (e, x0, x1, y, k) => { for (let i = 0; i < 3; i++) { const x = mix(x0, x1, .25 + i * .3), yy = y + 14 - i * 18; water([[x - 26, yy + 36], [x - 10, yy + 18 * k], [x + 2, yy - 18 * k]], u => 9 * (1 - u * .5), { foam: 0 }); hook(x + 2, yy - 18 * k, -1.15, 17); } },
  'Water Drop': (e, x0, x1, y, k) => { drop(x1 - 42, y - 20 * k + 6, 24 * k + 3, -1.25); for (let i = 0; i < 2; i++) drop(x1 - 70 + i * 40, y + 30 - i * 8, 6 * k, -1.25); },
};
function fx(e) {
  const f = e.f, l = e.label, st = e.state, fr = e.fr;
  if (f.y > 0) f.kpAir = fr; else if (f.kpAir === fr - 1 && (st === 'stand' || st === 'jump' || st === 'attack' || st === 'walk')) f.kpLand = fr;
  if (l === 'Pounce') f.kpLand = -99; const lk = (fr - (f.kpLand || -99)) / 14; if (lk >= 0 && lk < 1 && l !== 'Pounce') crown(0, 0, 40, lk);
  for (const c of f.kpCols || []) { const a = fr - c.fr; if (a < 0 || a >= c.max) continue; const x = (c.x - f.x) * f.facing; column(x, c.h * eo(a / 4 + .25) * (a > c.max * .55 ? 1 - ei((a - c.max * .55) / (c.max * .45)) : 1), c.w * .66, fr); }
  if (st === 'dash' || st === 'bdash') { const d = st === 'dash' ? -1 : 1, k = eo((e.st + 2) / 5); water([[d * (78 * k + 20), 4], [d * 40, 9], [0, 7], [-d * 34, 6]], u => 3 + 9 * u, { foam: 3, side: d < 0 ? 1 : -1, f0: .2, f1: .7 }); crests(-d * 20, -d * 56, 12 * k, 2, fr * .5, -d); splash(d * 50, 8, 30, ((e.st % 8) + 1) / 9, 4); }
  if (st === 'guard' || st === 'blockstun') { const k = st === 'blockstun' ? 1 : eo(e.st / 3), shake = st === 'blockstun' ? Math.sin(fr * 2) * 3 : 0; const hy = clamp(e.J.head[1] - 50, 40, 62); shell(46 + shake, hy, 25 * k, Math.sin(fr * .05) * .2, .74); cut(46 + shake, hy, 30, 44, 75, -75, 8, { foam: 3 }); if (st === 'blockstun') splash(62, hy, 40, (e.st % 14) / 14, 6); }
  if (st === 'crouch') { const k = eo(e.st / 4), h = e.J.head, top = Math.max(30, h[1] - 11); const d = [[-48, 6], [-46, top * .7], [-24, top + 2], [-6, top + 3], [h[0] - 6, top - 1], [h[0] + 8, h[1] - 18], [h[0] + 10, 6]];
    blob(d.map(p => [p[0], p[1] * k]), '#2f7d32', O, 3); blob(d.map(p => [p[0] * .86 - 2, p[1] * .84 * k + 4]), '#459844'); for (const x of [-30, -8, 16]) line([[x, 8], [x + 5, top * .76 * k]], 3, '#245c2c'); line([[-40, top * .42 * k], [h[0], top * .42 * k]], 3, '#245c2c'); water([[-58, 5], [-30, 8], [6, 6], [h[0] + 36, 5]], u => 4 + 2 * Math.sin(u * 3), { foam: 3, f0: .05, f1: .95, hk: 9 }); }
  if (st === 'jump' && f.y > 0) { if (e.vy > 3) for (let i = 0; i < 3; i++) drop((i - 1) * 24, e.y - 6 - ((fr * 3 + i * 9) % 26), 5, Math.PI / 2); }
  if (st === 'win') { const c = fr % 80; bubble(e.J.head[0] + 46, e.J.head[1] - 2, c < 60 ? 24 * eo(c / 60) : 0, fr); if (c >= 60) splash(e.J.head[0] + 46, e.J.head[1] - 2, 36, (c - 60) / 20, 8); }
  if (st === 'stand' && Math.abs(e.vx) < .5) { const c = fr % 440 - 220; if (c > 0 && c < 70) bubble(e.J.head[0] + 24 + 17 * eo(c / 70), e.J.head[1] - 4, 17 * eo(c / 70), fr); else if (c >= 70 && c < 84) splash(e.J.head[0] + 42, e.J.head[1] - 4, 26, (c - 70) / 14, 8); }
  if (e.mv) attack(e);
  dish(e);
}
function attack(e) {
  const f = e.f, m = e.mv, l = e.label, fr = e.fr, B_ = boxOf(e), y0 = e.y, out = e.t - e.end;
  if (l === 'Guard Dash') { const k = e.t < e.S ? ss(e.t / e.S) * .7 : clamp(1 - out / 12, 0, 1); if (k <= 0) return; curl(58, 44 * k, 52 * k, 1, { th: .3 }); water([[-90 * k, 6], [-30, 10], [30, 8], [62, 4]], u => 3 + 9 * u, { foam: 4, f0: .1, f1: .8 }); crests(-20, -96, 13 * k, 3, fr * .5, -1); return; }
  if (m.grab) { const k = e.t < e.S ? eo(e.t / e.S) : clamp(1 - (e.t - e.end - 8) / 8, 0, 1); if (k <= 0) return; const h = e.J.h1, a = e.t * 22; for (let i = 0; i < 3; i++) water(arc(h[0] + 4, h[1] - 8 - i * 7, 40 * k - i * 9, 14 - i * 3, a + i * 90, a + i * 90 + 230, 16), taper(8 - i), { foam: 2 }); return; }
  if (m.id === 'kpShellSpinDash') { if (m.kFeint || !f.kpHide) return; const k = eo((e.t - 2) / 5), hit = e.live, R = 27 + 7 * k, a = -e.t * .55, peek = e.t < 9 || e.t > e.end + 3;
    shell(0, R + 8, R, a, 1.12); water([[-84 * k, 5], [-30, 10], [12, 8], [58, 5]], u => 4 + 6 * Math.sin(u * 3), { foam: 4, f0: .1, f1: .9, hk: 12 });
    water(arc(0, R + 6, R + 22, 17, 195 + Math.sin(e.t * .6) * 25, 345 + Math.sin(e.t * .6) * 25, 16), taper(10 * k), { foam: 3 });
    if (peek) { const y = R + 8 + R * .55; ell(20, y, 17, 9, O); for (const x of [14, 27]) { disc(x, y, 5.5, '#fff', O, 1.5); disc(x + 1.5, y - .5, 2.8, '#1a1a1a'); } }
    at(-2, R * 2 + 16, Math.sin(e.fr * .3) * .12, () => { ell(0, 0, 13, 4.5, O); ell(0, 0, 11, 3.2, '#f4f7fb'); blob([[-10, 1], [-7, 9], [1, 12 + Math.sin(e.fr * .2) * 2], [8, 8], [10, 1]], B, O, 2); curve([[-5, 5], [0, 8], [4, 7]], 2.2, I); });
    if (hit) curl(B_ ? B_[1] - 30 : 74, 24, 28, 1); return; }
  if (l === 'Shell Guard') { if (f.deflected) splash(30, 50, 70, (out + 20) / 24, 8); return; }
  if (l === 'Shell Parry') { const k = eo(e.t / e.S) * clamp((e.end + 8 - e.t) / 8, 0, 1); const px = Math.max(66, e.J.head[0] + 40), py = clamp(e.J.head[1] - 6, 40, 70); if (k > 0) { lily(px + (e.hit ? Math.sin(e.hit) * 4 : 0), py, 44 * k * (e.live ? 1.04 : .9), -.14); if (e.live) for (let i = 0; i < 2; i++) drop(px + 16 + i * 6, py + 46 - ((fr * 3 + i * 25) % 70), 4.5, -Math.PI / 2); } if (e.hit > 0 && e.hit < 14) crown(px + 8, 0, 52, e.hit / 14); return; }
  if (l === 'Shell Gate') { const k = e.live ? eo((e.t - e.S + 2) / 3) : out >= 0 && out < 10 ? 1 - out / 10 : 0; if (k > 0) { cut(34, 66, 58 * k + 6, 58, 78, -70, 17 * k, { foam: 4 }); curl(78, 14, 20 * k, 1, { foam: 2 }); if (e.hit > 0 && e.hit < 13) splash(104, 66, 52, e.hit / 13, 6); } return; }
  if (l === 'Claw Frenzy') { const x1 = B_ ? B_[1] : 120; if (e.t < e.S) { const q = eo(e.t / e.S); curl(-62, 30 * q, 36 * q, 1); crests(-92, -30, 12 * q, 3, fr * .5, 1); } else if (out < 8) { const k = clamp(1 - out / 8, 0, 1), n = Math.floor((e.t - e.S) / 3); for (let i = 0; i < 3; i++) { const j = n - i; if (j < 0) continue; const s = j % 2 ? 1 : -1; if (i < 2) cut(x1 - 66 - i * 12, 78 + s * 14, (52 - i * 9) * k, (48 - i * 8) * k, s * 115, -s * 50, (15 - i * 4) * k, { foam: 3 }); } paw(x1 - 34, 78 + (n % 2 ? 28 : -24), n % 2 ? .35 : -.35, 17 * k); } return; }
  if (l === 'Belly Slide') { const k = e.t < e.S ? ss(e.t / e.S) : clamp(1 - out / 10, 0, 1); if (k <= 0) return; const x1 = e.live && B_ ? B_[1] : 80; curl(-82, 34 * k, 42 * k, 1); water([[-84, 5], [-30, 5], [x1 - 70, 4], [x1 - 30, 4]], u => (3 + 4 * u) * k, { foam: 3, hk: 9 }); if (e.live) { curl(x1 - 24, 17, 22, 1); splash(x1 - 20, 8, 40, (e.t - e.S) / 12, 5); } return; }
  if (l === 'Pounce') { const c = e.J.hip; if (f.y > 0 && out < 10) { const q = clamp(1 - out / 10, 0, 1); water([[c[0] - 104, c[1] - 44], [c[0] - 78, c[1] - 14], [c[0] - 48, c[1] + 2], [c[0] - 20, c[1]]], u => (3 + 17 * u) * q, { foam: 3, side: -1, f0: .2, f1: .75 }); curl(c[0] - 94, c[1] - 26, 22 * q, -1, { foam: 2 }); } if (e.t > e.S - 3 && out < 9 && B_) paw(B_[1] - 34, y0 + (B_[2] + B_[3]) / 2, e.t <= e.end ? -.25 : -.6, 21 * clamp(1 - out / 9, 0, 1)); if (e.t < e.S && f.y <= 0) crests(-10, -64, 12, 3, fr, -1); if (f.y > 8) f.kpUp = m; if (f.y <= 0 && (f.kpUp === m || e.t >= e.S + 6)) { if (f.kpPm !== m) { f.kpPm = m; f.kpPt = e.t; f.kpPx = f.x + f.facing * (e.hit > 0 ? e.dist : Math.min(B_ ? B_[1] - 30 : 70, 90)); } const q = (e.t - f.kpPt) / 16, x = (f.kpPx - f.x) * f.facing; crown(x, 0, 62, q); splash(x, 8, 70, q, 6); } return; }
  if (l === 'Geyser') { const gx = f.kpGx != null ? (f.kpGx - f.x) * f.facing : null; if (gx != null && e.t >= 6 && e.t < e.S) { const k = (e.t - 6) / Math.max(1, e.S - 6); ell(gx, 4, 40, 9, O); ell(gx, 4, 37, 7.5, B); ell(gx, 4, 36 * (1 - k * .8), 6 * (1 - k * .8), I); for (let i = 0; i < 3; i++) bubble(gx - 24 + i * 24, 8 + ((fr * 2 + i * 13) % 30) * k, 3 + 4 * k, fr); }
      if (e.t < e.S) { const h = e.J.h1; drop((h[0] + e.J.h2[0]) / 2, Math.min(h[1], e.J.h2[1]) - 4, 4 + 8 * e.wind, -1.57); }
      if (gx != null && e.t >= e.S - 1 && out < 14) { column(gx, 112 * eo((e.t - e.S + 2) / 3) * (out > 4 ? 1 - ei((out - 4) / 10) : 1), 30, fr); if (e.live && e.t - e.S < 12) splash(gx, 70, 58, (e.t - e.S + 1) / 13, 7); } return; }
  if (l === 'Water Cannon') { const h = e.J.h1; if (e.t < e.S) { const r = 6 + 20 * e.wind; bubble(h[0] + r * .7, h[1], r, fr); } else if (out < 8) jet(h[0] + 4, h[1], Math.min(B_ ? B_[1] : 300, h[0] + 8 + (e.t - e.S + 1) * 90), 17 * clamp(1 - out / 8, .15, 1), fr); return; }
  if (l === 'Claw Plunge') { const k = e.t < e.S ? ss(e.t / e.S) : clamp(1 - out / 10, 0, 1); if (k <= 0) return; const h = e.J.h1, bx = e.live && B_ ? B_[1] - 40 : h[0], by = e.live && B_ ? y0 + B_[2] + 34 : h[1]; if (e.live) { water([[bx - 46, by + 90], [bx - 30, by + 50], [bx - 10, by + 14]], u => 8 + 14 * u, { foam: 3 }); paw(bx - 8, by + 10, -1.0, 30); } else paw(bx, by, e.t < e.S ? 1.6 : -1.2, 10 + 16 * k); if (e.hit > 0 && e.hit < 14) crown(bx, Math.max(0, by - 30), 46, e.hit / 14); return; }
  if (l === 'Shell Drop') { const c = e.J.hip, x = (c[0] + e.J.sh[0]) / 2, y = (c[1] + e.J.sh[1]) / 2; if (f.y > 0 && e.t < e.end) { water([[x - 30, y + 90], [x - 14, y + 56], [x, y + 26]], u => 2 + 18 * u, { foam: 3 }); cut(x, y, 50, 50, 190 - e.t * 24, 350 - e.t * 24, 11); cut(x, y, 50, 50, 10 - e.t * 24, 170 - e.t * 24, 11); }
      if (f.y <= 0 && e.t >= e.S) { if (f.kpSD == null || f.kpSDm !== m) { f.kpSD = e.t; f.kpSDm = m; } const k = (e.t - f.kpSD) / 18; crown(46, 0, 62, k); splash(46, 6, 80, k, 8); } return; }
  if (e.sup) return superFx(e);
  const fn = NORMAL[l]; if (!fn || !B_) { if (B_ && (e.live || (out >= 0 && out < 8))) curl(B_[1] - 30, y0 + (B_[2] + B_[3]) / 2, 28 * clamp(1 - out / 8, 0, 1), 1); return; }
  const y = y0 + (B_[2] + B_[3]) / 2, x1 = B_[1], hd = e.J.head, x0 = Math.min(Math.max(14, e.J.h1[0], Math.abs(y - hd[1]) < 52 ? hd[0] + 22 : 0), x1 - 24);
  if (e.t <= e.S - 1) { if (e.t >= e.S - 6) { const h = /Sweep|Trip|Dive|Ankle/.test(l) ? [34, 8] : e.J.h1; drop(Math.max(h[0], beak(e)), h[1], 3 + 6 * ss((e.t - e.S + 6) / 5), 0); } return; }
  if (out > 9) return;
  const k = out > 0 ? 1 - ei(out / 9) * .75 : eo((e.t - e.S + 2) / 4);
  if (out > 3) { if (/^(Claw Jab|Ankle Claw|Beak Snap)$/.test(l)) { if (out < 7) claw3(Math.max(beak(e), x1 - 36), x1, /Ankle/.test(l) ? 21 : y, .5, .55); return; } for (let i = 0; i < 4; i++) { const q = (out - 3) / 6; drop(mix(x0 + 20, x1 - 10, i / 3), Math.max(5, y + (i % 2 ? 10 : -6) - 34 * q * q), 7 * (1 - q), -1.3); } return; }
  fn(e, x0, x1, y, k);
  if (e.hit > 0 && e.hit < 13) splash(x1 + 6, y, /Rending|Beak Snap|Slam|Spin/.test(l) ? 54 : 36, e.hit / 13, 4, -45, 75);
}
function ei(k) { return LK.ei(k); }
function superFx(e) { // claws of water on every blow; the last one is the wave coming down
  const f = e.f, m = e.mv, H = m.kHits || [], big = m.id === 'kpGreatFlood'; let k = -1; for (let i = 0; i < H.length; i++) if (e.t - (e.S - (H[0] ? H[0].su : 0)) >= H[i].su - 1) k = i;
  const mf = f.mf, last = H.length - 1; let j = -1; for (let i = 0; i <= last; i++) if (mf >= H[i].su - 1) j = i; if (j < 0) return;
  const age = mf - (H[j].su - 1), o = e.o, reach = Math.min(Math.max(e.dist, 60), (H[j].a ? H[j].a[1] : 120)), oy = Math.max(0, o.y);
  if (j < last && age < 7) { const s = j % 2 ? 1 : -1, q = 1 - age / 9, y = oy + 50 + rnd(j) * 60; cut(reach - 20, y, 58 * q + 6, 52 * q + 6, s * 125, -s * 55, 15 * q, { foam: 3 }); paw(reach - 40, y - s * 14, s * .4, 17 * q); if (e.hit > 0 && e.hit < 8) splash(reach, y, 40, e.hit / 8, 5); }
  if (j === last && age < 22) { const q = age / 22; const cx = Math.max(reach, 118); crown(cx + 16, 0, big ? 68 : 52, q); splash(cx + 10, oy + 70, big ? 130 : 90, q, 9); if (age < 14) curl(cx + 14, oy + 82, (big ? 66 : 50) * (1 - q * .6), 1); } }
function bg(e) {
  if (e.label === 'Shell Guard') { const k = eo(e.t / 4) * clamp((e.S + e.ac + 6 - e.t) / 6, 0, 1); if (k > 0) bubble(2, 46, 68 * k, e.fr); return; }
  if (!e.mv || !e.sup) return; const f = e.f, m = e.mv, H = m.kHits || []; if (!H.length) return; const big = m.id === 'kpGreatFlood', last = H[H.length - 1].su - 1, mf = f.mf;
  const rise = e.t < e.S ? ss(e.t / e.S) * .6 : .6 + .4 * clamp((mf - H[0].su) / Math.max(1, last - H[0].su), 0, 1), crash = ss((mf - last + 8) / 10), gone = clamp(1 - (mf - last - 10) / 18, 0, 1);
  if (gone <= 0) return; greatWave(-20 + clamp(e.dist - 190, -20, 140) * crash, (big ? 290 : 195), rise * (mf > last + 10 ? gone : 1), crash, e.fr);
  crests(-200, -40, 16, 4, e.fr * .3, 1); }
LOOK.kappa = { mute: true, pose, bg, fx };
/* his old dots, thin claw marks and light columns go; a column of water is drawn in its place */
{ const base = parts.push; parts.push = function (...a) { const f = LK_CUR || (typeof fighters !== 'undefined' && fighters.find(q => q && q.key === 'kappa' && q.state === 'attack')); if (f && f.key === 'kappa') a = a.filter(p => { if (f && f.key === 'kappa' && (p.type === 'ring' || p.type === 'ering') && f.move && f.move.label === 'Pounce') return false; if (p.type === 'wcol') { if (f.move && f.move.label === 'Geyser') return false; f.kpCols = (f.kpCols || []).filter(c => game.frame - c.fr < c.max && c.fr <= game.frame); f.kpCols.push({ x: p.x, w: p.w, h: p.h || 150, max: p.max || 20, fr: game.frame }); return false; } return !['aura', 'claw', 'droplet'].includes(p.type); }); return a.length ? base.apply(this, a) : this.length; }; }
{ const base = pjDraw; pjDraw = function (p) { if (!p.owner || p.owner.key !== 'kappa' || !(p.type === 'water' || p.type === 'bubble')) return base.apply(this, arguments);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.translate(p.x, GROUND - p.y); ctx.scale(1, -1);
    if (p.type === 'bubble') bubble(0, 0, 20, game.frame); else { const a = Math.atan2(p.vy || 0, p.vx || 1); drop(0, 0, 13, a); } ctx.restore(); }; }
})();
