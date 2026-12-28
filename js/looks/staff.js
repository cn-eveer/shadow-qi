'use strict';
/* MEI v2: SPEED AND CLOUD. A clean stick (nothing tied to it), film-light strikes anchored at the tip, painted mist, a golden dragon. Drawing only. */
{
const { clamp, mix, eo, ei, ss, lerpP, rnd, RAD } = LK, TAU = Math.PI * 2, P = PAL.staff;
const EDGE = '#a9581a', CORAL = '#ff6f61', CREAM = '#fff3c4';
const WIND = { halo: '#3f8dff', deep: '#4c86c6', mid: '#bfe4ff', core: '#ffffff', acc: '#9fe8c4' };
const palOf = e => e.id === 'mLv2Air' ? { halo: '#35c99a', deep: '#2b8a70', mid: '#a9ecd0', core: '#f6fffb', acc: '#fff1b8' } : e.sup && !/Lv3/.test(e.label || '') ? WIND : P;
const tipOf = e => { const f = e.f; return f.rbTip && e.fr - f.rbTipF < 3 ? f.rbTip : [e.J.h1[0], e.J.h1[1] + 40]; };
const spline = (C, n = 8) => { const r = [], g = i => C[clamp(i, 0, C.length - 1)]; for (let i = 0; i < C.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, A = g(i - 1), B = g(i), D = g(i + 1), E = g(i + 2); r.push([0, 1].map(k => 0.5 * (2 * B[k] + (D[k] - A[k]) * t + (2 * A[k] - 5 * B[k] + 4 * D[k] - E[k]) * t * t + (3 * B[k] - A[k] - 3 * D[k] + E[k]) * t * t * t))); } r.push(C[C.length - 1]); return r; };

/* ---------- mist: low flat curls with a spiral end, two tones ---------- */
const curl = (x, y, s, d, col, wk) => { const p = []; for (let i = 0; i <= 8; i++) { const u = i / 8; p.push([x - d * s * 2.3 * (1 - u), y + Math.sin(u * 2.6) * s * 0.14]); }
  for (let i = 1; i <= 18; i++) { const t = i / 18, a = -Math.PI / 2 + t * 1.75 * Math.PI, r = s * 0.46 * (1 - 0.68 * t); p.push([x + d * Math.cos(a) * r * 1.15, y + s * 0.46 + Math.sin(a) * r]); }
  LK.stroke(p, u => s * 0.3 * wk * Math.min(1, u * 1.8) * (1 - 0.7 * u), [[1, col]]); };
const mist = (x, y, s, k) => { if (k <= 0.06) return; s *= 0.45 + 0.55 * k; LK.stroke([[x - s * 2.6, y + 3], [x - s, y + 3 + s * 0.1], [x + s, y + 3 + s * 0.1], [x + s * 2.6, y + 3]], u => s * 0.13 * k * Math.sin(u * 3.14), [[1, '#e9cfa6']]); for (const [dx, dy, q, d] of [[-0.9, 0, 1, -1], [1.0, 0, 0.85, 1], [-0.1, 0.28, 0.62, -1], [0.45, -0.06, 0.55, 1]]) { curl(x + dx * s, y + dy * s + 1, s * q, d, '#d9b98c', k); curl(x + dx * s, y + dy * s + 2.5, s * q * 0.94, d, '#fff3d6', k * 0.62); } };

/* ---------- how each blow is lit ---------- */
const MOVE = { 'Staff Tap': ['lance', 92, 20], 'Low Tap': ['lance', 80, 18], 'Long Staff Thrust': ['lance', 185, 32, 13], 'Butt Strike': ['cres', [128, -6], 26], 'Windmill Swing': ['mill'], 'Rising Staff': ['up', 100, 36], 'Low Sweep': ['low', 24], 'Long Low Sweep': ['low', 38],
  'Cloud Rush': ['lance', 170, 34, 16], 'Long Staff Lunge': ['lance', 210, 38, 18], 'Sliding Staff Sweep': ['low', 34], 'Cyclone Cartwheel': ['turn', 150, 34], 'Cloud Somersault': ['foot'], 'Back Vault Smash': ['down', 150, 42], 'Cloud Rising Upper': ['up', 130, 46], 'Cloud Toss': ['none'], 'Guard Dash': ['lance', 190, 46, 20], 'Whirling Guard': ['guard'],
  'Air Tap': ['lance', 92, 20], 'Air Long Thrust': ['lance', 175, 30, 12], 'Air Butt Strike': ['cres', [128, -30], 28], 'Air Staff Drop': ['down', 140, 38], 'Staff Pogo Strike': ['pogo', 130, 30], 'Staff Vault Smash': ['down', 165, 46], 'Cloud Kick Dive': ['dive', 150, 36], 'Cloud Dive': ['pogo', 150, 40, 18], 'Cloud Rising Thrust': ['up', 165, 42, 15], 'Cloud Hop Strike': ['auto'] };
const specOf = l => MOVE[l] || (/Thrust|Drive|Lunge/.test(l) ? ['lance', 150, 30, 10] : /Sweep|Low/.test(l) ? ['low', 30] : /Rising|Upper/.test(l) ? ['up', 130, 36] : ['auto']);
const isCloud = l => /Cloud/.test(l || '');
/* big crescents: behind her, so her face stays clear */
function backBlow(e) { const B = LT.beat(e); if (!B || e.sup) return; const f = e.f, t = e.t, tip = tipOf(e), h = e.J.h1, kind = specOf(B.label)[0];
  if (kind === 'mill') { const ang = (3.0 - 0.32 * (f.mf - e.mv.startup)) / RAD, k = clamp((t - (e.S - 3)) / 3, 0, 1), fd = clamp((t - (e.end - 1)) / 9, 0, 1), R = clamp(Math.hypot(tip[0] - h[0], tip[1] - h[1]), 90, 165); if (k <= 0) return; const cy = Math.max(h[1], R * 0.55 + 4), ry = Math.min(R, cy - 4);
    LT.cres(h[0], cy, R, ry, ang + 150, ang - 4, 25, P, k, fd); LT.cres(h[0], cy, R * 0.6, ry * 0.6, ang + 300, ang + 176, 12, P, k, fd); }
  if (kind === 'guard') { const k = clamp((t - 2) / 4, 0, 1), fd = clamp((t - e.end) / 8, 0, 1), a = -t * 24; if (k <= 0) return; for (const o of [0, 180]) LT.cres(h[0], Math.max(62, h[1]), 58, 58, a + o + 115, a + o, 13, P, k, fd, { thin: true }); } }
function blow(e) { const B = LT.beat(e); if (!B) return; const f = e.f, tip = tipOf(e), S = specOf(B.label), kind = S[0], h = e.J.h1, a = B.a, kk = clamp((a + 1) / 3, 0, 1), fd = clamp((a - 5) / 8, 0, 1);
  const aS = Math.atan2(tip[1] - e.J.sh[1], tip[0] - e.J.sh[0]) / RAD, o = { noBurst: true, k: e.sup ? 1.1 + Math.min(0.5, B.i * 0.05) : 1 }; let hitAt = tip;
  if (kind === 'lance') Object.assign(o, { s: 'lance', at: tip, len: S[1], W: S[2], ext: 16, ang: Math.atan2(tip[1] - e.J.h2[1], tip[0] - e.J.h2[0]) / RAD * 0.35 });
  else if (kind === 'cres') Object.assign(o, { s: 'cres', at: tip, arc: S[1], W: S[2] });
  else if (kind === 'up') Object.assign(o, { s: 'cres', at: tip, arc: [aS - S[1], aS + 6], W: S[2], ext: 8 });
  else if (kind === 'down') Object.assign(o, { s: 'cres', at: tip, arc: [aS + S[1], aS - 6], W: S[2], ext: 8 });
  else if (kind === 'turn') Object.assign(o, { s: 'cres', at: tip, arc: [aS + S[1], aS + 4], W: S[2], ext: 6 });
  else if (kind === 'pogo') Object.assign(o, { s: 'lance', at: tip[1] < e.J.hip[1] ? tip : e.J.f1, len: S[1], W: S[2], ext: 12 });
  else if (kind === 'dive') Object.assign(o, { s: 'lance', at: f.rbFoot || e.J.f1, len: S[1], W: S[2], ext: 14 });
  else if (kind === 'foot') Object.assign(o, { s: 'cres', at: f.rbFoot || e.J.f1, W: 34, ext: 6, arc: [aS + 160, aS - 40] });
  else if (kind === 'low' || kind === 'mill' || kind === 'guard' || kind === 'none') o.s = 'none';
  if (e.sup) { delete o.len; o.W = 30; if (o.s === 'lance') o.len = 150; }
  const PP = palOf(e), R = LT.strike(e, PP, o); if (!R) return;
  if (kind === 'low' && a >= 0) { const x0 = h[0] - 40, rx = Math.max(60, tip[0] - x0 + 8), cy = clamp(tip[1] + 8, 24, 60); LT.cres(x0, cy, rx, Math.min(cy - 4, 30), -195, -6, S[1], P, kk, fd); if (e.hit > 0) LT.floor(Math.min(tip[0], e.dist), S[1] * 1.6, P, e.hit - 1, 3); }
  if ((kind === 'down' || kind === 'pogo') && e.y < 8 && e.hit > 0) LT.floor(tip[0], 62, P, e.hit - 1, 5);
  if (B.label === 'Guard Dash' && a > -4 && a < 14) LT.rush(e, P, 30, 130, 110);
  if (e.hit > 0 && e.hit < 14) { const x = clamp(e.dist - 10, 30, Math.max(34, hitAt[0] + 14)), low = kind === 'low', y = low ? clamp(tip[1], 14, 45) : clamp(hitAt[1], 16, e.J.head[1] + 40), R0 = (e.sup ? 50 + B.i * 2 : e.mv.normal || e.mv.inString ? 38 : 56) * (e.hitKind === 'block' ? 0.55 : 1);
    LT.burst(x, y, R0, e.hitKind === 'block' ? { ...PP, acc: PP.core } : PP, e.hit - 1, kind === 'up' ? 60 : kind === 'down' || kind === 'pogo' ? -50 : low ? 20 : 0, B.i * 7 + (f.hitCount || 0)); } }

/* ---------- the golden dragon (Lv3) and the storm (Lv2) ---------- */
const ribbonAt = (pts, off) => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / L * off(i / (pts.length - 1)), p[1] + (b[0] - a[0]) / L * off(i / (pts.length - 1))]; });
const flow = (x, y, ang, len, w, col, fr, ph, bend = 0) => { const p = [], c = Math.cos(ang), s = Math.sin(ang); for (let i = 0; i <= 12; i++) { const u = i / 12, q = Math.sin(u * 5 - fr * 0.25 + ph) * len * 0.08 * u + bend * u * u * len; p.push([x + c * len * u - s * q, y + s * len * u + c * q]); } LK.stroke(p, u => w * (1 - u), [[1, col, 0.3]]); };
function head(x, y, ang, s, fr, open) { LK.at(x, y, ang, () => { const up = Math.cos(ang) < 0 ? -1 : 1; ctx.scale(1, up);
  LT.orbL(s * 0.4, 0, s * 2.6, P.halo, 0.25);
  for (let i = 0; i < 3; i++) flow(-s * 0.55, s * (0.5 - i * 0.55), Math.PI - 0.42 + i * 0.42, s * (2.7 - i * 0.25), s * 0.3, i === 1 ? CORAL : i ? P.deep : P.mid, fr, i * 2);
  for (const [dy, col, k] of [[0.62, P.deep, 0.82], [0.78, CREAM, 1]]) { const bx = -s * 0.25, p = [[bx, s * dy * 0.8], [bx - s * 0.9 * k, s * (dy + 0.55)], [bx - s * 1.8 * k, s * (dy + 0.85)], [bx - s * 2.7 * k, s * (dy + 1.45)]]; LK.stroke(spline(p, 6), u => s * 0.14 * (1 - u * 0.95), [[1, col]]); LK.stroke([p[1], [p[1][0] - s * 0.15, p[1][1] + s * 0.45], [p[1][0] - s * 0.65, p[1][1] + s * 0.85]], u => s * 0.09 * (1 - u), [[1, col]]); }
  const jaw = open * s * 0.42;
  const low = [[-s * 0.6, -s * 0.2], [s * 0.3, -s * 0.28], [s * 1.25, -s * 0.3 - jaw], [s * 1.45, -s * 0.42 - jaw], [s * 0.75, -s * 0.62 - jaw * 0.7], [-s * 0.55, -s * 0.62]];
  const top = [[-s * 0.75, s * 0.12], [-s * 0.4, s * 0.62], [s * 0.15, s * 0.72], [s * 0.6, s * 0.4], [s * 1.35, s * 0.3], [s * 1.78, s * 0.5], [s * 1.95, s * 0.18], [s * 1.55, 0], [s * 0.45, -s * 0.06], [-s * 0.55, -s * 0.3]];
  LK.poly(low, P.deep, '#5a2408', 2.5); LK.poly(top, P.mid, '#5a2408', 2.5);
  LK.stroke(spline([[-s * 0.5, s * 0.45], [s * 0.12, s * 0.58], [s * 0.7, s * 0.26], [s * 1.6, s * 0.3]], 6), u => s * 0.09 * Math.sin(u * 3.1), [[1, CREAM]]);
  LK.path([[s * 0.1, s * 0.34], [s * 0.78, s * 0.2], [s * 0.3, s * 0.15]], true); ctx.fillStyle = P.core; ctx.fill(); LK.line([[-s * 0.05, s * 0.5], [s * 0.85, s * 0.24]], 2, '#6a3410');
  for (const fx of [0.95, 1.4]) LK.poly([[s * fx, s * 0.02], [s * (fx + 0.08), -s * 0.3], [s * (fx + 0.22), s * 0.02]], P.core);
  flow(s * 1.65, s * 0.3, Math.PI - 0.55, s * 4.2, s * 0.085, CREAM, fr, 0, 0.14); flow(s * 1.55, s * 0.05, Math.PI + 0.3, s * 3.4, s * 0.07, P.mid, fr, 3, -0.1);
  for (let i = 0; i < 2; i++) flow(s * (0.1 - i * 0.4), -s * 0.55, Math.PI + 0.5 + i * 0.2, s * 1.4, s * 0.17, i ? P.deep : P.mid, fr, i); }); }
const hitsOf = e => { const H = (e.mv && e.mv.kHits) || [], last = H.length ? H[H.length - 1].su : e.S + e.ac, r = H.find(h => !/Thrust/.test(h.l || '')); return { H, last, rise: r ? r.su : Math.round(last * 0.45) }; };
const tint = (col, al) => { if (al <= 0) return; ctx.save(); ctx.globalAlpha = al; ctx.fillStyle = col; ctx.fillRect(-1600, -200, 3200, 1500); ctx.restore(); };
const claw = (p, ang, r, s, fr) => { const c = Math.cos(ang), sn = Math.sin(ang), el = [p[0] + c * s * 1.1, p[1] + sn * s * 1.1], h = [el[0] + Math.cos(ang + 1.1) * s, el[1] + Math.sin(ang + 1.1) * s];
  LK.stroke([p, el, h], u => r * (1 - u * 0.5), [[1, EDGE, 1.2], [1, P.deep], [0.5, P.mid]]); for (const d of [-0.75, 0, 0.75]) { const a = ang + 1.1 + d, t = [h[0] + Math.cos(a) * s * 0.75, h[1] + Math.sin(a) * s * 0.75]; LK.stroke([h, t, [t[0] + Math.cos(a + 0.9) * s * 0.35, t[1] + Math.sin(a + 0.9) * s * 0.35]], u => s * 0.14 * (1 - u), [[1, CREAM, 0.4]]); } };
/* ---------- the two layers ---------- */
function bg(e) { const f = e.f, fr = e.fr, air = f.y > 9, B = e.mv ? LT.beat(e) : null;
  if (f.s2AirF !== fr) { if ((f.s2Air && !air) || (!f.s2Air && air && f.vy > 0)) { f.s2Puff = fr; f.s2Px = f.x; } f.s2Air = air; f.s2AirF = fr; }
  const age = fr - (f.s2Puff ?? -99); if (age >= 0 && age < 18) mist((f.s2Px - e.X) * e.d, 1, 19 + 8 * eo(age / 7), 1 - ei((age - 7) / 11));
  if ((e.state === 'dash' || e.state === 'bdash') && f.y <= 1) { const d = e.state === 'bdash' ? -1 : 1; mist(-26 * d + Math.sin(fr * 0.7) * 2, 1, 24, 1); }
  if (e.mv && isCloud(e.label) && !e.sup) { const k = clamp(e.t / 6, 0, 1) * e.late(8); if (e.y > 14) mist(e.J.f2[0] - 16, Math.max(2, e.J.f2[1] - 24), 19, k); else mist(-22, 1, 25, k); }
  if (e.mv) backBlow(e); }
function fx(e) { const f = e.f, fr = e.fr;
  if (!e.mv) return; const t = e.t;
  const l = e.label || '';
  blow(e); }
LOOK.staff = { mute: true, pose: LOOK.staff.pose, bg, fx };
const windy = f => !!(f && f.key === 'staff' && f.state === 'attack' && f.move && f.move.super && !/Lv3/.test(f.move.label || ''));
{ const base = drawSuperFX; drawSuperFX = function (front) { const sf = game.superFlash, f = sf && sf.f; if (!windy(f)) return base.apply(this, arguments); const ch = f.ch, a = ch.auraCol, b = ch.bannerCol; ch.auraCol = '96,170,255'; ch.bannerCol = 'rgba(40,104,190,.88)'; try { return base.apply(this, arguments); } finally { ch.auraCol = a; ch.bannerCol = b; } }; }
{ const base = drawAura; drawAura = function () { if (windy(LKF_NOW)) return; return base.apply(this, arguments); }; }

/* ---------- the plait: solid and glossy, no beads ---------- */
{ const base = drawBao; const solid = function (J, C, o) { const f = LKF_NOW; if (!f || f.key !== 'staff' || typeof C.hair !== 'string') return base.apply(this, arguments);
  const keepSeg = seg, keepDot = dot, gl = [];
  seg = function (a, b, w, col) { if (col === C.hair && Math.abs(((10.5 - w) / 0.65) % 1) < 0.01 && w > 5 && w <= 10.5) { gl.push([a, b, w]); } return keepSeg.apply(this, arguments); };
  dot = function (p, r, col) { if (col === '#6a4636') return; if (col === '#ff6f61' && r === 3.4) for (const [a, b, w] of gl) keepSeg([a[0] - w * 0.2, a[1] + w * 0.12], [b[0] - w * 0.2, b[1] + w * 0.12], w * 0.2, '#6b4658'); return keepDot.apply(this, arguments); };
  try { return base.apply(this, arguments); } finally { seg = keepSeg; dot = keepDot; } };
  // the old loose ponytail never shows, not even as the white rim-light copy
  drawBao = function (J, C, o) { const f = LKF_NOW; if (!f || f.key !== 'staff') return solid.apply(this, arguments);
    const keep = seg; let at = [J.head[0] - 8, J.head[1] + 4], n = 0;
    seg = function (a, b, w, col) { if (n < 6 && Math.abs(a[0] - at[0]) < 0.01 && Math.abs(a[1] - at[1]) < 0.01 && Math.abs(w - (7.5 - n * 0.95)) < 0.01) { n++; at = b; return; } return keep.apply(this, arguments); };
    try { return solid.apply(this, arguments); } finally { seg = keep; } }; }

/* ====================== round 3: power-up, win, the two air supers ====================== */
{
const OLD = { pose: LOOK.staff.pose, bg: LOOK.staff.bg, fx: LOOK.staff.fx };
const JADE = { halo: '#35c99a', deep: '#2b8a70', mid: '#a9ecd0', core: '#f6fffb', acc: '#fff1b8' };
const isA2 = e => e.id === 'mLv2Air', isA3 = e => e.id === 'mLv3Air', isPow = e => e.id === 'specPower';
const SC3 = f => f.ch.scale || 1;
const Q = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, x) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, c: 0, hd: 0, ...(x || {}) });
const lift3 = f => typeof winCloudLift === 'function' ? winCloudLift(f) : 0;
/* her staff where we want it: ends in pose units (x forward, y above her own floor) */
const hold = (f, A, B, H, back) => { f.s3 = { fr: game.frame, A, B, H, back }; };
const joint = (f, q, hu, k) => { const J = lkJ(f, q, hu), s = SC3(f); return [J[k][0] / s, (J[k][1] - f.y) / s]; };
const wood = (A, B, w = 1) => { seg(A, B, 5.2 * w, '#6a3f18'); seg(A, B, 3.6 * w, '#b9813a'); const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = [(B[0] - A[0]) / d, (B[1] - A[1]) / d]; seg(A, [A[0] + u[0] * 9 * w, A[1] + u[1] * 9 * w], 6 * w, '#ffd65a'); seg([B[0] - u[0] * 9 * w, B[1] - u[1] * 9 * w], B, 6 * w, '#ffd65a'); };
/* ---------- win: spin it across her back, plant it, vault up, stand on its end like a crane ---------- */
const CRANE = Q(-3, 96, 128, -100, -128, 14, 6, 92, -12, { hd: 4 });
const SPINP = Q(8, -34, 52, -68, -18, 36, 4, -26, -30);
const PLANT = Q(18, 58, 92, 34, 96, 56, -18, -34, -50);
const TUCK = Q(26, 40, 70, 20, 60, 100, -20, 70, -50);
const START = Q(-4, 20, 66, -42, 48, 30, 10, -8, -12);
const TOP = 126;
function winGeo(f) { const s = SC3(f), crane = joint(f, CRANE, hipFor(CRANE), 'f1'); return { x: crane[0], s }; }
function winPose(e) { const f = e.f, t = f.st, g = winGeo(f);
  let q, H;
  if (t < 50) { q = lerpP(START, SPINP, ss(t / 12)); H = hipFor(q); }
  else if (t < 72) { q = lerpP(SPINP, PLANT, eo((t - 50) / 9)); H = hipFor(q); }
  else if (t < 92) { const u = (t - 72) / 20; q = u < 0.55 ? lerpP(PLANT, TUCK, ss(u / 0.55)) : lerpP(TUCK, CRANE, ss((u - 0.55) / 0.45)); H = mix(hipFor(PLANT), TOP + hipFor(CRANE), eo(u)) + Math.sin(u * Math.PI) * 34; }
  else { const w = Math.sin((t - 92) * 0.07) * 2.6 * (1 + 2 * Math.exp(-(t - 92) / 14)); q = { ...CRANE, t: CRANE.t + w, a1u: CRANE.a1u - w * 2, a2u: CRANE.a2u + w * 2.4 }; H = TOP + hipFor(CRANE) + (t < 100 ? -7 * Math.sin((t - 92) / 8 * Math.PI) : 0); }
  const sh = joint(f, q, H, 'sh'), c = [sh[0] - 13, sh[1] - 12];
  const ang = -0.35 - 2.5 * TAU * (1 - Math.pow(1 - clamp((t - 4) / 46, 0, 1), 2)), R = 84;
  const spinA = [c[0] - Math.cos(ang) * R, c[1] - Math.sin(ang) * R], spinB = [c[0] + Math.cos(ang) * R, c[1] + Math.sin(ang) * R];
  if (t < 50) hold(f, spinA, spinB, H, true);
  else if (t < 62) { const k = eo((t - 50) / 11); hold(f, [mix(spinA[0], g.x, k), mix(spinA[1], TOP, k)], [mix(spinB[0], g.x, k), mix(spinB[1], 0, k)], H, k < 0.6); }
  else hold(f, [g.x + (t > 92 ? Math.sin(t * 0.07) * 1.2 : 0), TOP], [g.x, 0], H, t > 86);
  f.s3W = { t, c, ang, R, x: g.x };
  return { ...q, hu: H - lift3(f) / g.s };
}
let GC = null; const goldCloud = (x, y, k) => { if (k <= 0) return; if (!GC) { GC = document.createElement('canvas'); GC.width = 180; GC.height = 90; const g = GC.getContext('2d'), blob = (col, dy, q) => { g.fillStyle = col; g.beginPath(); for (const [cx, cy, r] of [[52, 56, 20], [78, 44, 27], [110, 50, 23], [134, 60, 15], [96, 62, 20], [66, 63, 16]]) { g.moveTo(cx + r * q, cy + dy); g.arc(cx, cy + dy, r * q, 0, 7); } g.moveTo(6, 70 + dy); g.quadraticCurveTo(48, 62 + dy, 70, 66 + dy); g.lineTo(70, 76 + dy); g.quadraticCurveTo(40, 72 + dy, 6, 70 + dy); g.fill(); }; blob('#c98a34', 2, 1.03); blob('#f4c861', 0, 1); blob('#fff0c2', -5, 0.74); g.strokeStyle = '#c98a34'; g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(80, 50, 12, 3.4, 7.2); g.arc(83, 51, 5, 0.9, 4); g.stroke(); }
  ctx.save(); ctx.globalAlpha *= k; ctx.translate(x, y); ctx.scale(1, -1); ctx.drawImage(GC, -52, -30, 104, 52); ctx.restore(); };
function winBg(e) { const f = e.f, t = f.st, W = f.s3W, s = SC3(f), y0 = f.y; if (!W) return;
  const S = f.s3;
  if (t > 6 && t < 58) { const k = clamp((t - 6) / 8, 0, 1), fd = clamp((t - 46) / 12, 0, 1), deg = W.ang / RAD; for (const o of [0, 180]) LT.cres(W.c[0] * s, W.c[1] * s + y0, W.R * s, W.R * s, deg + o + 105, deg + o, 11, P, k, fd, { thin: true }); }
  if (S && S.back && t < 92) wood([S.A[0] * s, S.A[1] * s + y0], [S.B[0] * s, S.B[1] * s + y0]);
  if (S && S.back && t >= 86) wood([S.A[0] * s, S.A[1] * s + y0], [S.B[0] * s, S.B[1] * s + y0]);
  /* one small golden cloud drifts in and stays */
  if (t > 92) { const k = eo((t - 92) / 34), x = mix(W.x - 190, W.x - 66, k), y = 70 + Math.sin(t * 0.05) * 5; goldCloud(x, y, clamp((t - 92) / 14, 0, 1)); } }
function winFx(e) { const f = e.f, t = f.st, W = f.s3W, s = SC3(f); if (!W) return;
  if (t >= 61 && t < 76) { LT.floor(W.x * s, 52, P, t - 61, 4); LT.burst(W.x * s, 6, 30, P, t - 61, 90, 3); }
  if (t > 98) { const g = Math.max(0, Math.sin((t - 98) * 0.075)); if (g > 0.6) LT.star4(W.x * s + 3, TOP * s * 0.62, 13 * (g - 0.6) / 0.4, 0.2, P.core, 0.1); LT.orbL(W.x * s, TOP * s - 4, 20 + g * 8, P.halo, 0.5); } }
/* ---------- power-up: cloud light climbs the staff from the floor, then both ends stay burning ---------- */
const GATHER = Q(6, 74, 104, 40, 100, 52, -6, -40, -32);
const PROUD = Q(-6, 62, 90, -30, 44, 24, 8, -20, -16, { hd: 6 });
const bAt = mv => Math.round((mv.startup || 56) * 48 / 56);
function powPose(e, p) { const f = e.f, mf = f.mf, B = bAt(e.mv), end = (e.mv.startup || 56) + (e.mv.recovery || 14);
  let q = mf < B ? lerpP(START, GATHER, eo(mf / 14)) : lerpP(GATHER, PROUD, eo((mf - B) / 4));
  if (mf > end - 8) q = lerpP(q, START, ss((mf - (end - 8)) / 8));
  const H = hipFor(q), h = joint(f, q, H, 'h1'); const x = h[0] + 2;
  hold(f, [x, 0], [x, 188], H, false); f.s3.hand = mf >= B ? 10 * eo((mf - B) / 4) : 0; f.s3P = f.s3Pf === e.mv ? f.s3P : x; f.s3Pf = e.mv;
  return { ...q, hu: H }; }
function powBg(e) { const f = e.f, mf = f.mf, B = bAt(e.mv), s = SC3(f), x = (f.s3P || 34) * s, k = clamp(mf / B, 0, 1);
  LT.orbL(x, 8, 60 + 30 * k, P.halo, 0.45 * k * (mf < B ? 1 : clamp(1 - (mf - B) / 12, 0, 1)));
  if (mf >= B) { const h = mf - B, o = eo(h / 14), a = clamp(1 - (h - 6) / 14, 0, 1); if (a > 0) { mist(x - 30 - 90 * o, 1, 17, a); mist(x + 26 + 80 * o, 1, 14, a); } } }
function powFx(e) { const f = e.f, mf = f.mf, B = bAt(e.mv), s = SC3(f), x = (f.s3P || 34) * s, L = 188 * s;
  if (mf < B) { const k = ss((mf - 8) / (B - 10)), y = Math.max(6, L * k);
    LT.add(0.3, () => LK.stroke([[x, 1], [x, y * 0.5], [x, y]], u => 8 * (0.5 + 0.5 * u), [[1, P.halo]]));
    LK.stroke([[x, 1], [x, y * 0.5], [x, y]], u => 3.4 * Math.min(1, 0.25 + u), [[1, P.mid], [0.4, P.core]]);
    LT.orbL(x, y, 18 + 10 * k, P.halo, 0.9); LT.star4(x, y, 9 + 4 * Math.sin(mf * 0.9), mf * 0.1, P.core, 0.14);
    for (let i = 0; i < 7; i++) { const q = (mf / 17 + rnd(i)) % 1, a = i * 2.3 + 0.4, r = 130 * (1 - q) + 8, px = x + Math.cos(a) * r, py = Math.max(3, y * 0.7 + Math.sin(a) * r * 0.75), c = Math.cos(a), sn = Math.sin(a), len = 30 * Math.sin(q * Math.PI); if (mf < 6 || len < 3) continue;
      LK.stroke([[px + c * len, py + sn * len], [px + c * len * 0.5, py + sn * len * 0.5], [px, py]], u => 2.6 * u, [[1, i % 3 ? P.mid : P.core]]); } }
  else { const h = mf - B, a = clamp(1 - (h - 5) / 9, 0, 1);
    if (a > 0) LK.stroke([[x, 1], [x + 5, L * 0.5], [x + 10 * s, L]], u => 9 * a * (0.35 + 0.65 * Math.sin(Math.PI * clamp(u, 0.05, 0.95))), [[1.8, P.halo], [1, P.mid], [0.4, '#ffffff']]);
    LT.burst(x + 10 * s, L, 52, P, h, 90, 7); LT.floor(x, 96, P, h, 2); } }
const flame = (x, y, fr, ph, k) => { LT.orbL(x, y, 17 * k, P.halo, 0.75); for (const [dx, H, W, c] of [[0, 27, 6, P.mid], [-4, 18, 4, '#ff9a2e'], [0, 15, 3, P.core]]) { const w = Math.sin(fr * 0.23 + ph + dx) * 4.5, h = H * k * (0.85 + 0.15 * Math.sin(fr * 0.41 + ph * 2 + H)); LK.stroke([[x + dx, y - 3], [x + dx * 0.6 - w * 0.3, y + h * 0.35], [x + w * 0.4, y + h * 0.7], [x - w * 0.5, y + h]], u => W * k * Math.min(1, u * 4 + 0.45) * (1 - u), [[1, c]]); } };
function awakeFx(e) { const f = e.f, E = f.s3E; if (!(f.kAwake > 0) || !E || e.fr - f.s3Ef > 2 || /hitstun|knock|down|getup/.test(e.state) || e.state === 'win' || e.sup) return;
  const k = Math.min(1, f.kAwake / 40);
  E.forEach((q, i) => { if (Math.hypot(q[0] - e.J.head[0], q[1] - e.J.head[1]) < 34) return; flame(q[0], q[1], e.fr, i * 2.4, k); }); }
const hitsA = e => (e.mv.kHits || []).map(h => h.su);
function a2Pose(e) { const f = e.f; const q = Q(20, 76, 96, -112, -96, 62, -30, 4, -74, { hd: -6 }); const H = f.hipUp; const a = joint(f, q, H, 'f1'), b = joint(f, q, H, 'f2');
  f.s3R = [a, b]; hold(f, [b[0] - 62, b[1] + 16], [a[0] + 74, a[1] - 22], H, true); return { ...q, hu: H }; }
/* ---------- the four supers. Each shows its answer before the first blow, then ONE shape per blow, all behind the fighters.
   Lv2 DUCK: a level blue whirl at face height. Lv3 JUMP: the golden dragon runs along the floor, then rises.
   air Lv2 STEP: a lit mark, jade cuts fall on it. air Lv3 JUMP: her pillar strikes beside them, a flat gold wave runs out. ---------- */
const SUPS = { mLv2: { lv: 2 }, mLv3: { lv: 3 }, mLv2Air: { lv: 2, air: 1 }, mLv3Air: { lv: 3, air: 1 } };
const supOf = e => e.mv && SUPS[e.id];
const age = e => { const f = e.f; if (f.s2Mv !== e.mv) { f.s2Mv = e.mv; f.s2S0 = globalT; } return globalT - f.s2S0; };
const STUMBLE = Q(44, 34, 14, -34, -18, 58, -34, -28, -66, { hd: 18 });
/* where the super is played: the mark / the place it was answered; never after an opponent who got out */
function place(e) { const R = e.sr, x = R && R.miss && R.px != null ? R.px : R && R.a === 'step' && !R.got ? R.x : e.dist; return clamp(x, 70, 340); }
function clockS(e) { const f = e.f, hs = hitsA(e), su = hs[0] || e.mv.startup, mf = f.mf, ttb = (f.pre || 0) + su - mf;
  if (f.s4Mv !== e.mv) { f.s4Mv = e.mv; f.s4S = null; f.s4A = 0; }
  if (!game.superFlash) { if (f.s4S == null) f.s4S = globalT; f.s4A = globalT - f.s4S; }
  return { hs, su, last: hs[hs.length - 1] || su, mf, ttb, free: !game.superFlash, k: game.superFlash ? 0 : clamp(f.s4A / 20, 0.05, 1), live: mf >= su - 2, cue: game.superFlash ? 0 : clamp(1 - (mf - su - 3) / 6, 0, 1), miss: !!(e.sr && e.sr.miss) }; }
const A2W = [[Q(-24, 165, 200, 140, 190, 34, -8, -30, -44), Q(-12, 74, 84, 44, 92, 60, -20, -36, -62, { hd: 6 })],
  [Q(-14, -50, -16, -76, -40, 44, -24, -26, -44), Q(-22, 46, 54, 12, 62, 84, -8, -48, -52, { hd: 8 })],
  [Q(-26, 26, 116, -36, 84, 96, -36, -6, -10), Q(-16, 112, 116, -70, -34, 30, 6, -52, -54, { hd: 6 })]];
function a2Ground(e, p, c) { const mf = e.f.mf; let i = -1; c.hs.forEach((h, j) => { if (mf >= h - 6) i = j; }); if (i < 2 || i >= c.hs.length - 1) return p; const P2 = A2W[(i - 2) % 3], a = mf - c.hs[i], q = lerpP(P2[0], P2[1], eo(clamp((a + 4) / 3, 0, 1))); q.hu = hipFor(q); return q; }
function supPose(e, p) { const c = clockS(e), end = c.last + (e.rc || 30), mf = e.f.mf;
  if (!c.miss || e.f.y > 30 || mf <= c.last + 4) return !isA2(e) ? p : e.f.y > 14 ? a2Pose(e) : a2Ground(e, p, c);
  const k = ss((mf - c.last - 4) / 8) * ss((end - mf) / 6); if (k <= 0) return p; const q = lerpP(p, STUMBLE, k); q.hu = e.f.y > 0 ? e.f.hipUp : hipFor(q); return q; }
const band = (x0, x1, y0, y1, cols) => { if (x1 - x0 < 4) return; const n = 16; for (const [w, col] of cols) { const A = [], B = []; for (let i = 0; i <= n; i++) { const u = i / n, x = mix(x0, x1, u), h = (y1 - y0) / 2 * w * Math.min(1, u * 2.5 + 0.15, (1 - u) * 14 + 0.25); A.push([x, (y0 + y1) / 2 + h]); B.push([x, (y0 + y1) / 2 - h]); } LK.path(A.concat(B.reverse()), true); ctx.fillStyle = col; ctx.fill(); } };
/* gold dust racing along the floor to the opponent: at most 8 high, a point at both ends */
function dust(x0, x1, c, fr) { const k = c.k, head = mix(x0 + 40, x1, eo(k)), tail = Math.max(x0, head - 190); ctx.save(); ctx.globalAlpha *= 0.55;
  for (const [h, col] of [[4, P.mid], [1.6, P.core]]) { const A = [], B = []; for (let i = 0; i <= 14; i++) { const u = i / 14, x = mix(tail, head, u), w = h * (0.35 + 0.65 * k) * Math.pow(Math.sin(Math.PI * u), 0.8) * (0.4 + 0.6 * u); A.push([x, 6 + w]); B.push([x, 6 - w]); } LK.path(A.concat(B.reverse()), true); ctx.fillStyle = col; ctx.fill(); }
  for (let i = 0; i < 12; i++) { const q = (rnd(i) + fr * 0.045) % 1, x = mix(tail, head, q), y = 3 + rnd(i + 5) * 8, r = 1.6 * Math.sin(Math.PI * q); if (r > 0.3) LK.path([[x - r * 3, y], [x, y + r], [x + r, y], [x, y - r]], true), ctx.fillStyle = i % 3 ? P.mid : P.core, ctx.fill(); }
  ctx.restore(); }
const cueing = c => c.free && c.mf < c.su - 1;
/* ---- Lv2 ---- */
function lv2Bg(e, c, F) { const mf = c.mf;
  if (cueing(c)) { ctx.save(); ctx.globalAlpha *= 0.5; LK.path([[-20, 120.75], [mix(30, F + 70, eo(c.k)), 120.75], [mix(30, F + 70, eo(c.k)), 119.25], [-20, 119.25]], true); ctx.fillStyle = '#d8f0ff'; ctx.fill(); ctx.restore(); }
  c.hs.forEach((h, i) => { const a = mf - h, fin = i === c.hs.length - 1; if (a < -1 || a > (fin ? 16 : 10)) return; const next = c.hs[i + 1]; if (next != null && mf >= next - 2) return;
    const k = clamp((a + 3) / 2, 0, 1), fd = clamp((a - (fin ? 6 : 3)) / (fin ? 10 : 8), 0, 1), cx = F * 0.5, rx = F * 0.5 + 58;
    if (fin) LT.cres(F - 66, 118, 96, 104, -18, 84, 34, WIND, k, fd);
    else LT.cres(cx, 120, rx, i === 0 ? 17 : 23, i % 2 ? 190 : 170, i % 2 ? 368 : -8, i === 0 ? 34 : 29, WIND, k, fd); }); }
/* ---- Lv3 ---- */
function lv3Bg(e, c, F) { const mf = c.mf, fr = e.fr;
  if (cueing(c)) dust(-60, F + 70, c, fr);
  if (mf < c.su - 1) return;
  const C = [[-300, 16], [-210, 30], [-120, 14], [-40, 30], [(F - 40) * 0.5, 16], [F - 30, 30], [F + 70, 22], [F + 150, 80], [F + 130, 190], [F * 0.6, 252], [-30, 226], [-110, 150], [-90, 240], [F * 0.25, 282], [F - 30, 232], [F + 4, 140], [F + 16, 52]].map(q => [q[0], q[1]]);
  const full = spline(C, 9), n = full.length, hitI = 5 * 9 + 4, a = mf - c.su, dv = clamp((mf - (c.last - 18)) / 18, 0, 1);
  let idx = a < 3 ? mix(2 * 9, hitI, clamp((a + 2) / 4, 0, 1)) : mix(hitI, 10 * 9, ss((a - 3) / 46));
  if (mf > c.su + 49) idx = mix(10 * 9, 13 * 9, clamp((mf - c.su - 49) / Math.max(1, c.last - 18 - c.su - 49), 0, 1)); if (dv > 0) idx = mix(13 * 9, n - 1, dv * dv);
  idx = Math.round(idx); const out = clamp(1 - (mf - c.last - 6) / 16, 0, 1); if (out <= 0.03) return;
  const rest = 50, i0 = Math.max(0, idx - rest + Math.round((1 - out) * rest * 0.9)); if (idx - i0 < 8) return;
  const low = 1 - ss((a - 6) / 14), body = full.slice(i0, idx + 1), L = body.length, W = mix(17, 14, 1 - low) * (0.4 + 0.6 * out), w = u => W * Math.min(1, 0.05 + u * 1.35) * (u > 0.86 ? 1 - (u - 0.86) * 3.4 : 1);
  ctx.save(); ctx.globalAlpha *= mix(0.62, 1, Math.max(low, dv)) * out;
  for (let i = 6; i < L - 8; i += 7) { const u = i / (L - 1), p = body[i], q = body[i + 2], an = Math.atan2(q[1] - p[1], q[0] - p[0]), r = w(u); flow(p[0] - Math.sin(an) * r * 0.8, p[1] + Math.cos(an) * r * 0.8, an + Math.PI - 0.55, r * 1.6, r * 0.4, P.deep, fr, i); }
  LK.stroke(body, w, [[1, '#4a1e08', 2], [1, P.deep]]); LK.stroke(ribbonAt(body, u => w(u) * 0.2), u => w(u) * 0.68, [[1, low > 0.5 || dv > 0 ? P.mid : '#e8a828']]); LK.stroke(ribbonAt(body, u => -w(u) * 0.55), u => w(u) * 0.28, [[1, '#f6dd9a']]);
  const p = body[L - 1], q = body[L - 5]; head(p[0], Math.max(24, p[1]), Math.atan2(p[1] - q[1], p[0] - q[0]), 22, fr, dv > 0 || Math.abs(a) < 8 ? 1 : 0.4);
  ctx.restore();
  if (a >= 0 && a < 18) mist(F - 30, 1, 22, 1 - a / 18); }
/* ---- air Lv2 ---- */
function mark(e, c) { const R = e.sr; if (!R || game.superFlash) return; const X = R.x, fade = R.got ? clamp(1 - (c.mf - c.su) / 14, 0, 1) : clamp(1 - (c.mf - c.last - 4) / 12, 0, 1); if (fade <= 0) return; const k = R.got ? 1 : c.k;
  ctx.save(); ctx.globalAlpha *= fade;
  const arc = (a0, a1, rx, ry) => { const q = []; for (let i = 0; i <= 28; i++) { const a = mix(a0, a1, i / 28); q.push([X + Math.cos(a) * rx, 3 + Math.sin(a) * ry]); } return q; };
  for (const [rx, al] of [[62, 0.34], [50, 0.3], [34, 0.34]]) { LK.path(arc(0, TAU, rx, 7 * rx / 62), true); ctx.fillStyle = 'rgba(110,235,190,' + al * (0.4 + 0.6 * k) + ')'; ctx.fill(); }
  LK.stroke(arc(Math.PI, TAU, 62, 7), u => (0.4 + 0.8 * k) * Math.pow(Math.sin(Math.PI * u), 0.5), [[1, JADE.core]]); ctx.restore(); }
function a2Bg(e, c, F) { const f = e.f, mf = c.mf, s = SC3(f);
  mark(e, c);
  c.hs.forEach((h, i) => { const a = mf - h, fin = i === c.hs.length - 1; if (a < -2 || a > (fin ? 16 : 10)) return; const next = c.hs[i + 1]; if (next != null && mf >= next - 2) return;
    const side = i % 2 ? -1 : 1, k = clamp((a + 3) / 2, 0, 1), fd = clamp((a - 3) / (fin ? 12 : 8), 0, 1), rx = fin ? 74 : 66, ry = fin ? 170 : 140, cx = F - side * (rx - 14), cy = fin ? 150 : 126;
    if (side > 0) LT.cres(cx, cy, rx, ry, 100, -44, fin ? 40 : 29, JADE, k, fd); else LT.cres(cx, cy, rx, ry, 80, 224, fin ? 40 : 29, JADE, k, fd);
    if (a >= 0) LT.floor(F, fin ? 62 : 38, JADE, a, i * 3); }); }
function a2Staff(e) { const f = e.f, S = f.s3, s = SC3(f); if (!(S && f.y > 14 && game.frame - S.fr < 3)) return; const P0 = [S.A[0] * s, S.A[1] * s + f.y], P1 = [S.B[0] * s, S.B[1] * s + f.y], dx = P1[0] - P0[0], dy = P1[1] - P0[1];
  if (e.vy < -1 || Math.abs(e.vx) > 2) LK.stroke([[P0[0] - dx * 0.25, P0[1] - dy * 0.25 + 2], P0], u => 5 * u, [[1, JADE.mid]]); wood(P0, P1, 1.15); }
/* ---- air Lv3 ---- */
/* her staff grown huge: a gold pole with a capped foot */
let PIL = null; const pillarPic = () => { if (PIL) return PIL; const c = document.createElement('canvas'); c.width = 120; c.height = 800; const g = c.getContext('2d'); const G = g.createLinearGradient(30, 0, 90, 0); G.addColorStop(0, '#fff3b8'); G.addColorStop(0.3, '#ffd23c'); G.addColorStop(0.72, '#d9861c'); G.addColorStop(1, '#8a4a10');
  g.fillStyle = G; g.fillRect(30, 0, 60, 800); g.fillStyle = 'rgba(255,255,240,.8)'; g.fillRect(39, 0, 6, 800);
  for (const [y, h] of [[742, 58], [712, 10]]) { g.fillStyle = G; g.fillRect(20, y, 80, h); g.fillStyle = '#7a3a0c'; g.fillRect(20, y, 80, 4); g.fillRect(20, y + h - 4, 80, 4); g.fillStyle = 'rgba(255,255,240,.85)'; if (h > 20) g.fillRect(31, y + 6, 7, h - 12); } return PIL = c; };
const pillar = (x, y0, W, al) => { if (al <= 0.02) return; if (!PIL) pillarPic(); ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, y0); ctx.scale(1, -1); const h = 800 * W / 120; ctx.drawImage(pillarPic(), -W / 2, -h, W, h); ctx.restore(); };
const wave = (x0, d, a) => { if (a < 0 || a > 20) return; const k = eo((a + 2) / 12), fd = clamp((a - 8) / 12, 0, 1), x1 = x0 + d * 250 * k, x2 = x0 + d * 250 * Math.max(0, k - 0.6 - fd * 0.4); ctx.save(); ctx.globalAlpha *= 1 - fd;
  for (const [h, col] of [[1, P.deep], [0.66, P.mid], [0.3, P.core]]) LK.poly([[x2, 1], [mix(x2, x1, 0.55), 10 * h], [x1 - d * 22, 34 * h], [x1 + d * 14 * h, 1], [mix(x2, x1, 0.55), 0]], col); ctx.restore(); };
function a3Bg(e, c, F) { const f = e.f, mf = c.mf, beside = F + 84;
  if (cueing(c)) dust(F - 180, F + 110, c, e.fr);
  if (mf < c.su - 1) return;
  c.hs.forEach((h, i) => { const a = mf - h, fin = i === c.hs.length - 1; if (a < -1 || a > (fin ? 22 : 10)) return; const next = c.hs[i + 1]; if (next != null && mf >= next - 2) return;
    const drop = mix(150, 0, clamp(a + 2, 0, 1)), al = clamp(1 - (a - (fin ? 9 : 4)) / (fin ? 12 : 6), 0, 1);
    if (i === 0) { pillar(beside, drop, 54, al); if (a >= 0) { wave(beside - 14, -1, a); wave(beside + 14, 1, a); LT.floor(beside, 60, P, a, 3); } }
    else { pillar(F + 30, drop, fin ? 92 : 34, al * (fin ? 1 : 0.8)); if (a >= 0) LT.floor(F + 30, fin ? 120 : 46, P, a, i); if (fin) { wave(F - 10, -1, a); wave(F + 70, 1, a); } } }); }
/* ---- wiring of the supers ---- */
const COL = { mLv2: ['#06184a', 0.52, WIND], mLv3: ['#2a1002', 0.55, P], mLv2Air: ['#031a1c', 0.56, JADE], mLv3Air: ['#0b0620', 0.6, P] };
function supBg(e) { const f = e.f, c = clockS(e), F = place(e), [col, al, pal] = COL[e.id], A = age(e);
  tint(col, al * clamp((A + 3) / 8, 0, 1) * clamp((e.end + e.rc - e.t) / 10, 0, 1));
  ctx.save(); if (c.miss) ctx.globalAlpha *= 0.45; ({ mLv2: lv2Bg, mLv3: lv3Bg, mLv2Air: a2Bg, mLv3Air: a3Bg })[e.id](e, c, F); ctx.restore();
  if (isA2(e)) a2Staff(e);
  if (SUPS[e.id].lv === 3 && !c.miss && e.hitKind !== 'block' && c.mf >= c.last - 1 && e.hit > 0 && e.hit <= 3) { if (f.s4Cm !== e.mv) { f.s4Cm = e.mv; f.s4C = 0; } if (f.s4C++ < 3) LT.card(e, Math.min(e.dist, 300), 95); } }
function supFx(e) { const c = clockS(e), pal = COL[e.id][2], tip = tipOf(e), F = place(e);
  if (c.free && !c.live) LT.glint(tip[0], tip[1], 13, pal, c.k);
  if (c.miss || !c.live || !(e.hit > 0 && e.hit < 14)) return;
  let i = 0; c.hs.forEach((h, j) => { if (c.mf >= h - 1) i = j; }); const fin = i === c.hs.length - 1, blk = e.hitKind === 'block';
  const y = e.id === 'mLv2' ? 118 : e.id === 'mLv3' && i === 0 ? 28 : e.id === 'mLv3Air' && i === 0 ? 24 : e.id === 'mLv3' && !fin ? [44, 82, 62][i % 3] : [88, 62, 104][i % 3];
  LT.burst(clamp(e.dist - 26, 30, 340), y + (e.oy || 0), (fin ? 46 : 28) * (blk ? 0.6 : 1), blk ? { ...pal, acc: pal.core } : pal, e.hit - 1, 0, i * 7); }
/* ---------- wiring ---------- */
const stub = f => { f.s2H = null; };
LOOK.staff = { mute: true,
  pose: (e, p) => { const f = e.f;
    if (e.state === 'win') { f.rbSA = null; return winPose(e); }
    if (e.mv && isPow(e)) { f.rbSA = null; return powPose(e, p); }
    if (e.mv && isA2(e) && f.y > 14) { f.rbSA = null; return a2Pose(e); }
    if (supOf(e)) return supPose(e, OLD.pose(e, p) || p);
    return OLD.pose(e, p); },
  bg: e => { const f = e.f;
    if (e.state === 'win') { stub(f); return winBg(e); }
    if (e.mv && isPow(e)) { stub(f); return powBg(e); }
    if (supOf(e)) { stub(f); return supBg(e); }
    OLD.bg(e); },
  fx: e => { if (e.state === 'win') return winFx(e);
    if (e.mv && isPow(e)) return powFx(e);
    if (supOf(e)) return supFx(e);
    OLD.fx(e); awakeFx(e); } };
}

/* her staff where the look puts it, its two ends remembered (they burn while she is powered up); the game's column of light, aura and win cloud are off for her */
{ const base = drawStaff; drawStaff = function (J, C, o) { const f = LKF_NOW; if (!f || f.key !== 'staff') return base.apply(this, arguments);
  const ghost = o && (o.tint || o.ghost || (o.alpha != null && o.alpha < 1)), V = f.s3 && f.s3.fr === game.frame ? f.s3 : null, ends = [], keep = seg;
  if (ghost) return V ? undefined : base.apply(this, arguments);
  seg = function (a, b, w, col) { if (col === C.cap && w === 6) ends.push(ends.length ? b : a); return keep.apply(this, arguments); };
  try { if (V) { if (!V.back) { if (V.hand != null) { const x = Math.max(J.h1[0], J.h2[0]) + 1; V.A = [x, 0]; V.B = [x + V.hand, 188]; f.s3P = x; } const A = [V.A[0], V.A[1] - V.H], B = [V.B[0], V.B[1] - V.H]; seg(A, B, 5.2, C.staffB); seg(A, B, 3.6, C.staff); const d = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, u = [(B[0] - A[0]) / d, (B[1] - A[1]) / d]; seg(A, [A[0] + u[0] * 9, A[1] + u[1] * 9], 6, C.cap); seg([B[0] - u[0] * 9, B[1] - u[1] * 9], B, 6, C.cap); } }
    else base.apply(this, arguments); }
  finally { seg = keep; }
  if (f.rbM0 && ends.length >= 2) { const M = f.rbM0.inverse().multiply(ctx.getTransform()); f.s3E = ends.slice(0, 2).map(q => { const w = M.transformPoint({ x: q[0], y: q[1] }); return [(w.x - f.x - (f.animDX || 0)) * f.facing, GROUND - w.y]; }); f.s3Ef = game.frame; } }; }
{ const base = drawFighter; drawFighter = function (f) { const mv = f && f.key === 'staff' && f.state === 'attack' && f.move; if (!mv || !mv.kPower) return base.apply(this, arguments);
  mv.kPower = false; try { return base.apply(this, arguments); } finally { mv.kPower = true; } }; }
{ const base = drawWinFX; drawWinFX = function (f) { if (f && f.key === 'staff') return; return base.apply(this, arguments); }; }
{ const base = winFX; winFX = function (f) { if (f && f.key === 'staff') return; return base.apply(this, arguments); }; }
{ const base = drawAura; drawAura = function (J, key) { if (LKF_NOW && LKF_NOW.key === 'staff') return; return base.apply(this, arguments); }; }
{ const base = drawSuperFX; drawSuperFX = function (front) { const sf = game.superFlash, f = sf && sf.f; if (!f || f.key !== 'staff' || !f.move || f.move.id !== 'mLv2Air') return base.apply(this, arguments); const ch = f.ch, a = ch.auraCol, b = ch.bannerCol; ch.auraCol = '96,210,170'; ch.bannerCol = 'rgba(30,120,96,.88)'; try { return base.apply(this, arguments); } finally { ch.auraCol = a; ch.bannerCol = b; } }; }
/* the game's sunburst and glowing outlines behind her supers: off (the look has its own stage, and they cost a third of the frame) */
{ const b = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'staff' || !f.kSupT) return b.apply(this, arguments); const k = f.kSupT; f.kSupT = 0; try { return b.apply(this, arguments); } finally { f.kSupT = k; } }; }
{ const b = drawSpecSuperBG; drawSpecSuperBG = function () { const F = fighters.filter(f => f.key === 'staff'), k = F.map(f => f.kSupT); F.forEach(f => f.kSupT = 0); try { return b.apply(this, arguments); } finally { F.forEach((f, i) => f.kSupT = k[i]); } }; }
}
