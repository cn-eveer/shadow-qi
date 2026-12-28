'use strict';
/* JESSE: sunset western. Solid sheriff-star muzzle flames, tumbling brass, tapered bullet lines, a coat that is a second character. Drawing only. */
{
const O = '#3a1a0a', OR = '#ff9a2e', CR = '#fff3cf', RD = '#e0522a', BR = '#e8b24a', TAN = '#d9a86a', TAN2 = '#b98550';
const { mix, clamp, ss, eo, back, rnd, lerpP, P, poly, disc, stroke, at, alpha, arc, line, curve } = LK;
const TAU = Math.PI * 2, rot = (x, y, a, fn, s = 1) => at(x, y, a, fn, s);

/* ---------- the shapes ---------- */
const starPts = (n, R, r, a0 = Math.PI / 2) => { const q = []; for (let i = 0; i < n * 2; i++) { const a = a0 + i * Math.PI / n, v = i % 2 ? r : R; q.push([Math.cos(a) * v, Math.sin(a) * v]); } return q; };
function badge(x, y, R, a = 0, n = 5, tips = 1) { if (R < 2) return; at(x, y, a, () => {
  poly(starPts(n, R, R * 0.5), OR, O, 2.5); if (tips) for (let i = 0; i < n; i++) { const b = Math.PI / 2 + i * TAU / n; disc(Math.cos(b) * R, Math.sin(b) * R, R * 0.13, OR, O, 1.6); disc(Math.cos(b) * R, Math.sin(b) * R, R * 0.13, OR); }
  poly(starPts(n, R * 0.62, R * 0.34), CR); }); }
/* a tongue of flame from the origin, pointing along +x */
function tongue(len, w, wob = 0) { const pts = k => [[0, w * 0.5 * k], [len * 0.28, w * k], [len * 0.45, w * 0.42 * k + wob], [len * (k < 1 ? 0.8 : 1), wob], [len * 0.5, -w * 0.4 * k + wob], [len * 0.3, -w * 0.9 * k], [0, -w * 0.5 * k]];
  poly(pts(1), OR, O, 2.5); poly(pts(0.52), CR); }
const fan = (n, spread, len, w) => { for (let i = 0; i < n; i++) at(0, 0, (i - (n - 1) / 2) * spread, () => tongue(len * (i % 2 ? 0.75 : 1), w, (i % 2 ? 3 : -3))); };
const dirt = (x, s, n = 3, dir = 1) => { for (let i = 0; i < n; i++) { const h = s * (1 - i * 0.22), bx = x - dir * i * s * 0.75; poly([[bx + dir * s * 0.5, 0], [bx - dir * s * 1.1, h * 0.9], [bx - dir * s * 0.5, h * 0.3], [bx - dir * s * 1.5, 0]], i % 2 ? TAN2 : TAN, O, 2); } };
function cylinder(R, a, lit = -1) { disc(0, 0, R, '#8d93a6', O, 3); disc(0, 0, R * 0.86, '#59607a'); for (let i = 0; i < 6; i++) { const b = a + i * TAU / 6; disc(Math.cos(b) * R * 0.56, Math.sin(b) * R * 0.56, R * 0.22, i === lit ? CR : BR, O, 2); disc(Math.cos(b) * R * 0.56, Math.sin(b) * R * 0.56, R * 0.09, i === lit ? OR : '#8a5a1e'); } disc(0, 0, R * 0.15, CR, O, 2); }
function card(x, y, a, s, suit) { at(x, y, a, () => { poly([[-13, -19], [13, -19], [13, 19], [-13, 19]], CR, O, 2.5); const c = suit % 2 ? '#1d1626' : '#c23a26';
  if (suit % 2) { poly([[0, 11], [9, -1], [5, -6], [1, -3], [3, -10], [-3, -10], [-1, -3], [-5, -6], [-9, -1]], c); } else poly([[0, 11], [8, 0], [0, -11], [-8, 0]], c); }, s); }
function chip(x, y, a, r = 11) { at(x, y, a, () => { disc(0, 0, r, RD, O, 2.5); for (let i = 0; i < 4; i++) at(0, 0, i * Math.PI / 2, () => poly([[r * 0.6, -r * 0.22], [r, -r * 0.22], [r, r * 0.22], [r * 0.6, r * 0.22]], CR)); disc(0, 0, r * 0.45, CR); poly(starPts(5, r * 0.36, r * 0.16), OR); }); }
function rope(pts, w = 3.5) { curve(pts, w + 3.5, O); curve(pts, w, '#e6c27e'); }
function loop(x, y, rx, ry, a = 0) { at(x, y, a, () => { rope(arc(0, 0, rx, ry, 0, 360, 18)); disc(-rx, 0, 4, '#e6c27e', O, 2); }); }

/* ---------- the coat: a second character (drawn inside her body, hip = origin, y up) ---------- */
function jv(f) { return f.jv || (f.jv = { tr: 0, lf: 0, vt: 0, vl: 0, fr: -1 }); }
const walking = e => e.state === 'walk' || (e.state === 'stand' && !e.air && Math.abs(e.vx) > 0.6);
function coatStep(f, e) { const v = jv(f); if (v.fr === e.fr) return v; v.fr = e.fr; let tr = 6, lf = 0; const s = walking(e) ? 'walk' : e.state;
  if (s === 'walk') { tr = e.vx >= 0 ? 16 : -6; lf = 3 + Math.sin(e.fr * 0.28) * 4; }
  else if (s === 'dash' || s === 'bdash') { tr = s === 'dash' ? 52 : -26; lf = 30; }
  else if (s === 'jump') { tr = e.vx > 0 ? 24 : 6; lf = e.vy > 2 ? 26 : e.vy > -5 ? 38 : 48; }
  else if (s === 'hitstun' || s === 'knock') { tr = -24; lf = 26; }
  else if (s === 'attack') { tr = e.t <= e.S ? -4 : 22; lf = e.t <= e.S ? 2 : 14 * clamp((e.end + 10 - e.t) / 12, 0, 1); if (e.air) { tr = 20; lf = 36; } if (e.sup) { tr = 30 + Math.sin(e.fr * 0.35) * 8; lf = 24 + Math.sin(e.fr * 0.5) * 8; } }
  v.vt = (v.vt + (tr - v.tr) * 0.16) * 0.76; v.vl = (v.vl + (lf - v.lf) * 0.18) * 0.74; v.tr += v.vt; v.lf += v.vl; return v; }
const coatKick = (f, a, b) => { const v = jv(f); v.vt += a; v.vl += b; };
function capeBack(J, C, f) { const v = jv(f), n = [J.td[1], -J.td[0]], fr = game.frame, fl = Math.sin(fr * 0.19) * (2 + Math.abs(v.tr) * 0.06), fl2 = Math.sin(fr * 0.27 + 2) * 3;
  const floor = Math.min(J.f1[1], J.f2[1]) + 9, knee = Math.min(J.k1[1], J.k2[1]) - 14, hem = Math.max(floor, knee), tr = v.tr, lf = v.lf;
  const sb = [J.sh[0] - n[0] * 7, J.sh[1] - n[1] * 7 - 2], hb = [J.hip[0] - n[0] * 11, J.hip[1] - n[1] * 11];
  const t1 = [J.hip[0] - 30 - tr + fl, Math.min(Math.max(floor, hem + lf * 0.9 + fl2), sb[1] - 8)], t2 = [J.hip[0] - 16 - tr * 0.5 - fl, Math.max(floor, hem - 7 + lf * 0.35)], t3 = [J.hip[0] + 6 - tr * 0.2, Math.max(floor, hem - 2 + lf * 0.2)], bellF = [J.hip[0] + 20 + Math.max(0, lf - 16) * 0.45, Math.max(floor, hem - 6 + Math.max(0, lf - 12) * 0.7)];
  const x = ctx; x.beginPath(); x.moveTo(sb[0], sb[1]); x.quadraticCurveTo(hb[0] - 10 - tr * 0.45, hb[1] + lf * 0.45, t1[0], t1[1]); x.quadraticCurveTo((t1[0] + t2[0]) / 2 + 8, Math.max(t1[1], t2[1]) - 2, t2[0], t2[1]); x.quadraticCurveTo((t2[0] + t3[0]) / 2, t2[1] + 12, t3[0], t3[1]); x.quadraticCurveTo((t3[0] + bellF[0]) / 2, t3[1] + 10, bellF[0], bellF[1]); x.lineTo(J.hip[0] + 7, J.hip[1] + 4); x.lineTo(J.sh[0] + n[0] * 5, J.sh[1] + n[1] * 5); x.closePath();
  x.strokeStyle = O; x.lineWidth = 4; x.lineJoin = 'round'; x.stroke(); x.fillStyle = C.coatB; x.fill();
  // the red lining shows where it flares, and a lit seam along the outer edge
  if (Math.abs(tr) + lf > 16) poly([[hb[0] - 2, hb[1] - 4], [mix(hb[0], t1[0], 0.82), mix(hb[1], t1[1], 0.86)], [mix(hb[0], t2[0], 0.85), mix(hb[1], t2[1], 0.86)]], '#b8432c');
  x.beginPath(); x.moveTo(sb[0], sb[1]); x.quadraticCurveTo(hb[0] - 10 - tr * 0.45, hb[1] + lf * 0.45, t1[0], t1[1]); x.strokeStyle = '#e39a62'; x.lineWidth = 2; x.stroke(); }
function capeGuard(J, C, f) { // swept across like a matador's cape, under the chin
  const floor = Math.min(J.f1[1], J.f2[1]) + 8, h = J.h1, top = Math.min(h[1] + 3, J.sh[1] - 7), fl = Math.sin(game.frame * 0.2) * 2;
  const x = ctx, a = [h[0] + 7, top], b = [J.sh[0] - 9, J.sh[1] - 8]; x.beginPath(); x.moveTo(b[0], b[1]); x.quadraticCurveTo((a[0] + b[0]) / 2, top - 9, a[0], a[1]); x.quadraticCurveTo(a[0] + 12 + fl, (top + floor) / 2, a[0] + 3, floor + 8); x.quadraticCurveTo(a[0] - 10, floor + 17, a[0] - 20, floor + 4); x.quadraticCurveTo(a[0] - 30, floor + 16, J.hip[0] - 18, floor + 6); x.quadraticCurveTo(J.hip[0] - 22, J.hip[1], b[0], b[1]); x.closePath();
  x.strokeStyle = O; x.lineWidth = 4; x.stroke(); x.fillStyle = C.coat; x.fill(); line([[a[0] - 2, a[1] - 3], [a[0] + 6, (top + floor) / 2], [a[0] - 2, floor + 9]], 3, '#e39a62'); line([b, [a[0] - 16, (top + floor) / 2], [J.hip[0] - 4, floor + 10]], 3, C.coatB); dot(h, 5, C.skin); }
function heldGun(h, a, C) { at(h[0], h[1], a, () => { poly([[-3, -10], [3, -9], [5, 0], [-1, 1]], C.grip || '#5a3420', O, 1.6); poly([[-1, -1], [22, 0], [22, 5], [-1, 6]], '#c9d0dc', O, 1.6); disc(6, 2, 5, '#9aa2b6', O, 1.4); }); }
{ const b = drawGunman; drawGunman = function (J, C, o) { const f = LKF_NOW; if (!f || f.key !== 'gunman') return b.apply(this, arguments);
  const ghost = o && (o.tint || o.ghost || (o.alpha != null && o.alpha < 1)); if (ghost) return b.apply(this, arguments);
  capeBack(J, C, f); const q = f.jq || null; let o2 = o; if (q && q.spin != null) o2 = { ...o, gunOut: false };
  b.call(this, J, C, o2);
  if (f.state === 'guard' || f.state === 'blockstun') capeGuard(J, C, f);
  if (q && q.spin != null) { heldGun(J.h1, q.spin, C); dot(J.h1, 4.8, C.skin); } }; }

/* ---------- what she records when she fires ---------- */
const FL = f => f.jfl || (f.jfl = []);
{ const b = shoot; shoot = function (f, o) { if (!f || f.key !== 'gunman' || !LOOK.gunman) return b.apply(this, arguments);
  const n = parts.length, m = projs.length; const r = b.apply(this, arguments);
  for (let i = parts.length - 1; i >= n; i--) if (parts[i].type === 'aura') parts.splice(i, 1);
  if (projs.length > m) { const p = projs[projs.length - 1]; p.jeX0 = p.x; p.jeY0 = p.y; const mv = f.state === 'attack' && f.move, label = mv ? mv.label : '';
    (f.jtr || (f.jtr = [])).push({ p, x0: p.x, y0: p.y, fr: game.frame, end: 0, big: !!(p.h && p.h.kd), bx: null });
    const last = FL(f)[FL(f).length - 1]; if (!last || last.fr !== game.frame) FL(f).push({ fr: game.frame, x: p.x, y: p.y, label, vx: p.vx, vy: p.vy, air: f.y > 6, seed: FL(f).length + game.frame });
    else last.two = [p.x, p.y];
    coatKick(f, 7, 6); if (f.jfl.length > 8) f.jfl.shift(); if (f.jtr.length > 16) f.jtr.shift(); }
  return r; }; }
{ const b = pjExplode; pjExplode = function (p) { const f = p.owner; if (!f || f.key !== 'gunman' || p.type !== 'dyna') return b.apply(this, arguments);
  const n = parts.length; const r = b.apply(this, arguments); for (let i = parts.length - 1; i >= n; i--) if (/spark|ring|dust|puff|smoke/.test(parts[i].type)) parts.splice(i, 1);
  f.jboom = { x: p.x, y: Math.max(20, p.y), r: (p.explode && p.explode.r) || 74, fr: game.frame }; return r; }; }
{ const b = pjDraw; pjDraw = function (p) { const f = p.owner; if (!f || f.key !== 'gunman' || (p.type !== 'bullet' && p.type !== 'dyna')) return b.apply(this, arguments);
  const x = p.x, y = GROUND - p.y; ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (p.type === 'dyna') { ctx.rotate(game.frame * 0.22 * (f.facing || 1)); dynStick(1.15); }
  else { ctx.rotate(Math.atan2(-p.vy, p.vx)); const s = 1 + (p.lvl || 0) * 0.35; ctx.scale(s, s); poly([[-9, -5], [2, -5], [9, -2.5], [11, 0], [9, 2.5], [2, 5], [-9, 5]], BR, O, 2.2); poly([[2, -4], [9, -1.5], [10, 0], [9, 1.5], [2, 4]], CR); poly([[-9, -5], [-6, -5], [-6, 5], [-9, 5]], '#8a5a1e'); }
  ctx.restore(); }; }
function dynStick(s) { at(0, 0, 0, () => { poly([[-19, -8], [15, -8], [19, -4], [19, 4], [15, 8], [-19, 8]], '#e2432c', O, 2.8); poly([[-19, 2], [19, 2], [19, 4], [15, 8], [-19, 8]], '#a92a1c'); line([[-14, -5], [10, -5]], 3, '#ff8a68'); for (const bx of [-9, 6]) poly([[bx, -8], [bx + 5, -8], [bx + 5, 8], [bx, 8]], BR, O, 1.4);
    curve([[19, 0], [27, 5], [27, 13], [34, 16]], 5, O); curve([[19, 0], [27, 5], [27, 13], [34, 16]], 2.4, '#e6c27e'); badge(35, 17, 8 + 3 * rnd(game.frame), game.frame * 0.5, 6, 0); }, s); }
jeTracers = function () {}; // (the old thin tracers: her supers draw their own, below)
{ const b = abnFX; abnFX = function (f) { return f && f.key === 'gunman' ? undefined : b.apply(this, arguments); }; }

/* ---------- acting ---------- */
const IDLE = P(-4, -52, 46, -22, -6, 30, 4, -18, -18, { hd: 8 });
const SPIN = P(-2, 46, 100, -12, 2, 22, -2, -10, -14), TIP = P(3, 98, 176, -30, 20, 22, -2, -10, -14, { hd: 6 }), SPUR = P(-5, -34, 58, -20, 4, 44, -8, -10, -14);
const NOKICK = /Jump Shot|Backflip|Roll Shot|Showdown|Dynamite|Breech|Pistol|Grab|Rain of|Ricochet Dive|Dead|Draw!/;
function quirk(fr) { const c = fr % 640; if (c < 46) return ['spin', c / 46]; if (c >= 220 && c < 262) return ['tip', (c - 220) / 42]; if (c >= 430 && c < 462) return ['spur', (c - 430) / 32]; return null; }
const bump = (k, a = 0.22) => ss(Math.min(k / a, (1 - k) / a));
function pose(e, p) { const f = e.f; coatStep(f, e); f.jq = {}; const s = walking(e) ? 'walk' : e.state, st = e.st;
  const inK = ss(Math.min(1, (st + 1) / 6));
  if (s === 'stand' && !e.air) { let q = lerpP(p, IDLE, 1); q.t += Math.sin(e.fr * 0.05) * 1.2; q.a2u += Math.sin(e.fr * 0.05) * 3; const Q = quirk(e.fr);
    if (Q) { const [n, k] = Q; q = lerpP(q, n === 'spin' ? SPIN : n === 'tip' ? TIP : SPUR, bump(k)); if (n === 'spin' && k > 0.08 && k < 0.92) f.jq.spin = ss(k) * TAU * 4; if (n === 'spur') { f.jq.spur = k; if (k > 0.4 && k < 0.62) q.l1l -= 8; } if (n === 'tip') f.jq.tip = k; }
    return st < 6 ? lerpP(p, q, inK) : q; }
  if (s === 'walk' && !e.air) { const q = { ...p }, fw = e.vx >= 0; q.t = (fw ? -11 : -14) + Math.sin(e.fr * 0.28) * 3; q.hd = fw ? 12 : 16;
    if (fw) { q.a1u = -50; q.a1l = 48; q.a2u = -16 - Math.sin(e.fr * 0.14) * 18; q.a2l = -2 - Math.sin(e.fr * 0.14) * 14; } else { q.a1u = -4; q.a1l = 46; q.a2u = -36; q.a2l = 24; }
    q.l1u = p.l1u * 1.22; q.l2u = p.l2u * 1.22; delete q.hu; return lerpP(p, q, inK); }
  if ((s === 'dash' || s === 'bdash') && !e.air) { const q = s === 'dash' ? P(-22, 64, 92, -142, 138, 72, 66, -22, -88, { hd: 20, c: 0 }) : P(-18, 70, 96, -142, 138, 46, 8, 12, -70, { hd: 12 }); return lerpP(p, q, ss(Math.min(1, (st + 1) / 3))); }
  if (s === 'jump') { const vy = e.vy, k = ss(Math.min(1, st / 5)) * (vy < -9 && e.y < 60 ? clamp(e.y / 60, 0, 1) : 1), fw = e.vx > 0.5, bw = e.vx < -0.5;
    const q = fw ? P(-8, 44, 96, -140, 142, 74, 22, 34, -52, { hd: 8 }) : bw ? P(-18, 66, 108, -140, 142, 88, 62, 58, 6, { hd: 16 }) : P(-3, -48, -6, -140, 142, 56, -14, 30, -76, { hd: 2 });
    q.c = 0; q.tw = 0; q.pt = 0; return lerpP(p, q, k); }
  if (s === 'win') { if (st < 50) { f.jq.spin = st * 0.5; return lerpP(p, SPIN, inK); } return lerpP(SPIN, TIP, ss(clamp((st - 50) / 14, 0, 1))); }
  if (s === 'attack' && e.mv && !e.sup && !e.air && !e.crouch && !e.mv.kPower && !NOKICK.test(e.label)) { const d = e.t - e.end; // the recoil is acting: shoulders thrown back, one boot slides
    if (d > 0 && !e.live) { const k = d < 3 ? eo(d / 3) : clamp(1 - (d - 3) / 11, 0, 1); if (k <= 0) return null; const q = { ...p }; q.t = (p.t || 0) - 17 * k; q.hd = (p.hd || 0) + 10 * k; q.a1u = p.a1u + 44 * k; q.a1l = p.a1l + 58 * k; q.a2u = p.a2u - 26 * k; q.l1u = p.l1u + 10 * k; q.l2u = p.l2u - 14 * k; q.l2l = p.l2l - 6 * k; return q; }
    if (e.mv.normal && e.t < e.S - 2) { const k = Math.sin(Math.PI * clamp(e.t / (e.S - 2), 0, 1)); const q = { ...p }; q.t = (p.t || 0) + 10 * k; q.hd = (p.hd || 0) - 6 * k; q.a1u = p.a1u - 14 * k; q.a2u = p.a2u - 20 * k; return q; } }
  return null; }

/* ---------- the flashes ---------- */
const DUR = 13;
function flash(e, F) { const age = e.fr - F.fr; if (age < 0 || age > DUR) return; const f = e.f;
  if (F.mz == null) { const J = e.J, h = J.h1[0] > J.h2[0] ? J.h1 : J.h2, el = h === J.h1 ? J.e1 : J.e2, dx = h[0] - el[0], dy = h[1] - el[1], L = Math.hypot(dx, dy) || 1, m = [h[0] + dx / L * 22, h[1] + dy / L * 22], sp = [(F.x - e.X) * e.d - 10, F.y];
    F.mz = Math.hypot(m[0] - sp[0], m[1] - sp[1]) < 46 ? m : sp; F.ang = Math.atan2(F.vy, Math.abs(F.vx)); if ((F.vx * e.d) < 0) F.ang = Math.PI - F.ang; }
  let [x, y] = F.mz; const hd = e.J.head; if (/Sky Shot|Ricochet Launcher/.test(F.label)) { x = Math.max(x, hd[0] + 34); y = Math.min(y, hd[1] - 24); } else if (Math.abs(y - hd[1]) < 38) x = Math.max(x, hd[0] + 42);
  const k = age < 3 ? 0.55 + 0.5 * back(age / 2) : age < 7 ? 1.05 : 1 - (age - 7) / 6.5, a = F.ang, sd = F.seed, L = F.label, sp = age * 0.05;
  if (k <= 0.05) return; const fl = (len, w, da = 0, ox = 0, oy = 0) => at(x + ox, y + oy, a + da, () => tongue(len * k, w * k, age % 4 < 2 ? 2 : -2));
  if (L === 'Hip Shot') { fl(34, 9); badge(x + 8, y, 21 * k, sp); }
  else if (L === 'Second Shot') { fl(40, 8, 0.12); badge(x + 10, y, 18 * k, sp + 0.6, 4, 0); badge(x + 26, y + 16, 9 * k, -sp); }
  else if (L === 'Cross Draw') { fl(52, 9, 0.55); fl(52, 9, -0.55); badge(x + 4, y, 16 * k, sp, 4, 0); }
  else if (L === 'Spin Shot') { at(x + 6, y, age * 0.3, () => { for (let i = 0; i < 5; i++) at(0, 0, i * TAU / 5, () => poly([[0, -6], [20 * k, -10 * k], [34 * k, 8 * k], [12 * k, 3], [0, 6]], OR, O, 2)); disc(0, 0, 9 * k, CR, O, 2); }); }
  else if (L === 'Twin Shot') { const y2 = F.two ? F.two[1] : y - 10; badge(x + 4, y + 16, 19 * k, sp); badge(x + 18, y2 - 12, 19 * k, -sp + 0.3); fl(44, 7, 0.1, 6, 12); fl(44, 7, -0.1, 6, -12); }
  else if (L === 'Heavy Shot' || L === 'Draw!') { for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + sp; at(x + 10 + Math.cos(b) * 40 * k, y + Math.sin(b) * 40 * k, b, () => tongue(20 * k, 9 * k)); } fl(78, 17); badge(x + 10, y, 36 * k, sp, 7); badge(x + 10, y, 17 * k, -sp * 2, 5, 0); }
  else if (/Shin|Low Shot/.test(L)) { at(x + 8, y, a, () => { poly(starPts(4, 30 * k, 7 * k, 0).map(q => [q[0] * 1.35, q[1] * 0.6]), OR, O, 2.5); poly(starPts(4, 17 * k, 5 * k, 0).map(q => [q[0] * 1.35, q[1] * 0.6]), CR); }); dirt((e.J.f1[0]) - 6, 15 * k, 3); }
  else if (L === 'Snap Shot') { at(x + 10, y, a, () => { poly([[30 * k, 0], [3, 17 * k], [-10 * k, 0], [3, -17 * k]], OR, O, 2.5); poly([[18 * k, 0], [3, 9 * k], [-4 * k, 0], [3, -9 * k]], CR); }); badge(x + 34 * k, y + 14 * k, 7 * k, sp * 3); }
  else if (L === 'Crouch Shot') { at(x, y, a, () => { const c = arc(6, 0, 26 * k, 26 * k, -105, 105, 14); stroke(c, u => 11 * k * Math.sin(Math.PI * u) + 1, [[1, O, 2.5], [1, OR], [0.5, CR]]); }); fl(30, 6); badge(x + 34 * k, y, 9 * k, sp); }
  else if (/Sky Shot|Ricochet Launcher/.test(L)) { const gx = x + 46; stroke([[x, y], [x + 24, y * 0.55], [gx, 4]], u => 3 + 10 * Math.sin(Math.PI * Math.min(1, u * 0.9 + 0.1)) * k, [[1, O, 2.5], [1, OR], [0.45, CR]]); badge(x + 2, y, 16 * k, sp); if (age > 1) { at(gx, 6, 0, () => { poly(starPts(7, 30 * k, 12 * k).map(q => [q[0] * 1.3, Math.max(-3, q[1] * 0.6)]), OR, O, 2.5); }); dirt(gx - 8, 17 * k, 2); dirt(gx + 8, 17 * k, 2, -1); } }
  else if (/Ground Shot|Gutter/.test(L)) { at(x, y, a, () => tongue(88 * k, 14 * k, 3)); badge(x + 6, y, 20 * k, sp, 6, 0); for (let i = 0; i < 4; i++) { const bx = x + 14 + i * 22, h = (22 - i * 3) * k * clamp(age - i, 0, 2) / 2; poly([[bx - 10, 0], [bx + 6, h], [bx + 8, 0]], i % 2 ? TAN2 : TAN, O, 2); } }
  else if (/Fan/.test(L)) { at(x, y, a, () => fan(5, 0.3, 82 * k, 9 * k)); badge(x + 4, y, 24 * k, sp * 2, 6); }
  else if (L === 'Quick Draw') { fl(128, 7); fl(70, 12); badge(x + 6, y, 17 * k, sp, 4, 0); badge(x + 122 * Math.min(1, age / 3), y, 15 * k, age * 0.4); }
  else if (L === 'Roll Shot') { at(x + 12, y, 0, () => { const c = arc(0, 0, 12 + age * 1.5, 24 + age * 2, 0, 360, 20); stroke(c, 7 * k, [[1, O, 2.5], [1, OR], [0.45, CR]]); for (let i = 0; i < 8; i++) { const b = i * TAU / 8 + 0.3; at(Math.cos(b) * (14 + age * 1.5), Math.sin(b) * (26 + age * 2), b, () => tongue(17 * k, 6 * k)); } }); badge(x + 16, y, 18 * k, sp); }
  else if (L === 'Jump Shot') { fl(80, 14); badge(x + 8, y, 27 * k, sp, 8, 0); for (let i = 0; i < 3; i++) card(x - 10 - age * (3 + i), y + 8 + i * 16 - age * age * 0.12, age * 0.3 + i, 0.6 * Math.min(1, k + 0.2), i); }
  else if (L === 'Backflip Shot') { at(x, y, a, () => fan(3, 0.2, 70 * k, 10 * k)); badge(x + 8, y, 22 * k, sp); }
  else if (/Dance/.test(L)) { fl(40, 9); badge(x + 6, y, 16 * k, sp); }
  else if (/Blast/.test(L)) { at(x, y, a, () => { poly([[0, -8], [96 * k, -44 * k], [78 * k, -18 * k], [118 * k, -6], [80 * k, 6], [108 * k, 30 * k], [70 * k, 22 * k], [84 * k, 48 * k], [0, 8]], OR, O, 3); poly([[0, -5], [66 * k, -24 * k], [54 * k, -6], [80 * k, 3], [52 * k, 12 * k], [58 * k, 30 * k], [0, 5]], CR); }); badge(x + 8, y, 24 * k, sp); }
  else if (F.air) { fl(36, 8); badge(x + 6, y, 17 * k, sp + (sd % 3)); }
  else { fl(34, 8); badge(x + 6, y, 17 * k, sp); }
}
function casings(e) { for (const F of FL(e.f)) { const age = e.fr - F.fr; if (age < 0 || age > 46) continue; let x = (F.x - e.X) * e.d - 40, y = F.y - 6, vx = -2.6 - rnd(F.seed) * 1.6, vy = 5.5 + rnd(F.seed + 1) * 2, a = 0, va = 0.42;
  for (let i = 0; i < age; i++) { vy -= 0.62; x += vx; y += vy; a += va; if (y < 4) { y = 4; vy = -vy * 0.48; vx *= 0.65; va *= 0.6; } }
  alpha((46 - age) / 8, () => at(x, y, a, () => { poly([[-7, -3.5], [6, -3.5], [6, 3.5], [-7, 3.5]], BR, O, 2); poly([[-7, -3.5], [-4, -3.5], [-4, 3.5], [-7, 3.5]], '#8a5a1e'); line([[-2, 1.5], [5, 1.5]], 1.6, CR); })); } }
function tracers(e) { const T = e.f.jtr; if (!T) return; for (const r of T) { const p = r.p, live = projs.includes(p); if (!live && !r.end) r.end = e.fr; const gone = r.end ? e.fr - r.end : 0; if (gone > 9 || e.fr < r.fr) continue;
  const L = q => [(q[0] - e.X) * e.d, q[1]]; if (live && r.vy != null && Math.sign(r.vy) !== Math.sign(p.vy) && !r.bx) r.bx = [r.lx, r.ly]; r.vy = p.vy; r.lx = p.x; r.ly = p.y;
  const pts = [L([r.x0, r.y0])]; if (r.bx) pts.push(L(r.bx)); pts.push(L([p.x, p.y])); const fade = 1 - gone / 10, w = (r.big ? 6 : 3.8) * fade;
  const q = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 6; j++) q.push([mix(pts[i][0], pts[i + 1][0], j / 6), mix(pts[i][1], pts[i + 1][1], j / 6)]); q.push(pts[pts.length - 1]); const from = Math.floor(gone / 10 * (q.length - 1));
  if (q.length - from > 1) stroke(q.slice(from), u => 0.4 + w * u * u * 0.6 + w * 0.4 * u, [[1, O, 1.6], [1, OR], [0.42, CR]]); } }

/* ---------- objects of the moves ---------- */
const hitsAt = e => { const H = e.mv.kHits || []; return H.map(h => h.su - 1); };
function tech(e) { const m = e.mv; return m && !m.normal && !m.inString && !e.sup && !m.kTackle && !m.grab && !m.kGrab && !m.parry && !m.kPower && !e.air && !/Dynamite|Showdown|Breech/.test(e.label) && e.S > 6; }
function bg(e) { const f = e.f, m = e.mv;
  if (e.state === 'dash' || e.state === 'bdash') { const d = e.state === 'dash' ? 1 : -1, k = clamp(e.st / 3, 0, 1); for (let i = 0; i < 2; i++) { const L = (90 - i * 34) * k, h = 26 - i * 9, bx = -d * (8 + i * 30); poly([[bx, 0], [bx - d * L, h + Math.sin(e.fr * 0.8 + i) * 3], [bx - d * L * 0.62, h * 0.35], [bx - d * L * 1.15, 0]], i ? TAN2 : TAN, O, 2.5); } }
  if (m && e.sup && !m.kPower) { const three = /Noon/.test(e.label), H = hitsAt(e), mf = f.mf, endF = (H[H.length - 1] || 60) + 22, k = back(clamp(mf / 16, 0, 1)) * clamp((endF - mf) / 8, 0, 1), R = (three ? 126 : 100) * k, cx = -14, cy = three ? 112 : 92;
    if (R > 4) { ctx.save(); ctx.beginPath(); ctx.rect(-400, -2, 800, 600); ctx.clip();
      if (three) for (let i = 0; i < 12; i++) at(cx, cy, i * TAU / 12 + e.fr * 0.012, () => poly([[R * 1.08, -13], [R * (i % 2 ? 1.34 : 1.55), 0], [R * 1.08, 13]], '#e2702a', O, 2));
      disc(cx, cy, R, '#8e2a2c', O, 3); disc(cx, cy, R * 0.8, '#bd4426'); disc(cx, cy, R * 0.56, '#e2702a'); if (!three) for (let i = 0; i < 4; i++) { const y = cy - R * 0.2 - i * R * 0.2, h = 3 + i * 2, w = Math.sqrt(Math.max(0, R * R - (y - cy) * (y - cy))); poly([[cx - w - 4, y], [cx + w + 4, y], [cx + w + 4, y - h], [cx - w - 4, y - h]], '#3a1030'); } ctx.restore();
      let n = 0; for (const t of H) if (mf >= t) n++; const last = n >= H.length; for (let i = 0; i < 6; i++) { const b = Math.PI / 2 - i * TAU / 6, x = cx + Math.cos(b) * R * 0.93, y = cy + Math.sin(b) * R * 0.93, on = n > 0 && (last || (n - 1) % 6 === i); if (y < 8) continue; disc(x, y, 14 * k, BR, O, 3); disc(x, y, 8 * k, on ? CR : '#4a2a20'); if (on) badge(x, y, (last ? 17 : 24) * k, mf * 0.1); } } }
  if (m && tech(e) && e.t < e.S + 9) { const k = back(clamp(e.t / 7, 0, 1)) * clamp((e.S + 9 - e.t) / 7, 0, 1), J = e.J, step = Math.floor(Math.min(e.t, e.S) / 4), sn = clamp((Math.min(e.t, e.S) % 4) / 2, 0, 1), a = (step + sn) * TAU / 6 + 0.2;
    if (k > 0.05) { const cx = J.sh[0] - 40, cy = J.sh[1] + 2; at(cx, cy, 0, () => cylinder(30 * k, a, e.t >= e.S ? 0 : -1)); if (e.t < e.S && e.t % 4 < 2) poly([[cx - 6, cy + 30 * k + 16], [cx + 6, cy + 30 * k + 16], [cx, cy + 30 * k + 2]], CR, O, 2.5); } }
  if (m && /Showdown/.test(e.label)) { const k = back(clamp(e.t / 6, 0, 1)) * clamp((30 - e.t) / 6, 0, 1); for (let i = 0; i < 4; i++) { const b = e.t * 0.09 + i * TAU / 4; card(Math.cos(b) * 58 * k, 70 + Math.sin(b) * 20 + i * 4, Math.sin(b) * 0.5, k * 1.05, i); } if (e.t >= 4 && e.t < 27) { const g = e.t < 9 ? (e.t - 4) / 5 : 1; badge(-44, e.J.sh[1] + 6, 30 * back(g), e.t * 0.05); } }
  if (m && m.kPower) { const t = f.mf, k = back(clamp((t - 6) / 16, 0, 1)) * clamp((64 - t) / 8, 0, 1); if (k > 0.02) { const y = 198, R = 34 * k, sx = t < 46 ? Math.cos(t * 0.25) : 1; at(-6, y, 0, () => badge(0, 0, R, 0), Math.max(0.15, Math.abs(sx)), 1); if (t >= 46) for (let i = 0; i < 10; i++) at(-6, y, i * TAU / 10, () => poly([[R * 1.25, -5], [R * (1.6 + (t - 46) * 0.03), 0], [R * 1.25, 5]], CR, O, 2)); } }
}
function fx(e) { const f = e.f, m = e.mv, J = e.J, q = f.jq || {};
  tracers(e); casings(e); for (const F of FL(f)) flash(e, F);
  if (walking(e)) { const c = Math.floor(e.fr / 11) % 2, a = e.fr % 11; if (a < 6) { const ft = J.f1[0] < J.f2[0] ? J.f1 : J.f2; if (ft[1] < 14) badge(ft[0] - 10, ft[1] + 4, 7 * (1 - a / 6) + 2, c, 6, 0); } }
  if (e.state === 'stand' && !walking(e) && q.spur != null && q.spur > 0.45 && q.spur < 0.75) { const k = 1 - Math.abs(q.spur - 0.6) / 0.15, x = J.f1[0] - 10; badge(x, J.f1[1] + 3, 11 * k, q.spur * 9, 6, 0); for (let i = 0; i < 3; i++) badge(x - 10 - i * 7, J.f1[1] + 6 + i * 6 * k, 3.5 * k, i, 4, 0); }
  if (e.state === 'stand' && !walking(e) && q.spin != null) { const c = J.h1; for (let i = 0; i < 2; i++) { const a0 = q.spin / LK.RAD + i * 180; stroke(arc(c[0], c[1], 24, 24, a0 - 130, a0, 9), u => u * 4.5, [[1, O, 1.5], [1, OR], [0.4, CR]]); } }
  if (e.state === 'stand' && !walking(e) && q.tip != null && q.tip > 0.3 && q.tip < 0.75) badge(J.head[0] + 27, J.head[1] + 18, 9 * Math.sin(Math.PI * (q.tip - 0.3) / 0.45), e.fr * 0.1, 4, 0);
  if (e.state === 'jump' && !m && e.st < 9 && e.vy > 0) { const k = 1 - e.st / 9, x0 = -10; for (const d of [-1, 1]) dirt(x0 + d * 14, 16 * k, 2, d); }
  if (!m) return;
  if (e.label === 'Dynamite') { if (e.t < e.S) { const h = J.h1[0] < J.h2[0] || J.h1[1] > J.h2[1] ? J.h1 : J.h2; at(h[0], h[1] + 4, 0.5, () => dynStick(back(clamp(e.t / 6, 0, 1)) * 1.15)); } }
  if (/Breech/.test(e.label)) { const t = e.t - e.S, b = m.abBox; if (t >= -1 && t < 14 && b) { const k = t < 1 ? 0.7 : t < 5 ? 1.05 : clamp(1 - (t - 5) / 9, 0, 1), y = (b[2] + b[3]) / 2, x1 = b[1] + (e.hit > 0 && t < 10 ? 22 : 0), x0 = Math.min(x1 - 70, Math.max(J.h1[0], J.h2[0]) + 16);
      at(x0, y, 0, () => { const L = x1 - x0; poly([[0, 13 * k], [L * 0.55, 9 * k], [L * 0.5, 26 * k], [L * 1.02, 0], [L * 0.5, -26 * k], [L * 0.55, -9 * k], [0, -13 * k]], OR, O, 3.5); poly([[0, 6 * k], [L * 0.68, 4 * k], [L * 0.68, 10 * k], [L * 0.93, 0], [L * 0.68, -10 * k], [L * 0.68, -4 * k], [0, -6 * k]], CR); }); badge(x0, y + 9, 17 * k, t * 0.1); badge(x0, y - 9, 17 * k, -t * 0.1); } }
  if (/Dance/.test(e.label)) { const d = clamp(e.dist, 60, 240); for (let i = 0; i < 6; i++) { const t0 = e.S - 14 + i * 3, a = e.t - t0; if (a < 0 || a > 11) continue; const x = d + (rnd(i + 3) - 0.5) * 66, k = a < 3 ? eo(a / 3) : 1 - (a - 3) / 8; at(x, 0, Math.PI / 2, () => fan(3, 0.45, 34 * k, 7 * k)); chip(x + (rnd(i) - 0.5) * 30, 6 + Math.sin(Math.PI * a / 11) * 36, a * 0.6 + i, 8); } }
  if (m.kTackle) { const t = e.t, k = clamp((t - 3) / 6, 0, 1) * clamp((e.end + 8 - t) / 8, 0, 1); if (k > 0) { const x = Math.min(e.box ? e.box[1] : 92, 110); at(x - 26, 82, 0, () => { const c = arc(0, 0, 26, 56 * k, -82, 82, 16); stroke(c, u => 13 * Math.sin(Math.PI * u) * k + 0.5, [[1, O, 3], [1, OR], [0.5, CR]]); }); dirt(J.f2[0] - 6, 22 * k, 3); if (e.live) badge(x, 92, 24, t * 0.2, 6); } }
  if ((m.grab || m.kGrab) && e.t < e.end + 6) { const S = e.S; if (e.t < S - 4) loop(-14, J.head[1] + 38, 30 * clamp(e.t / 8, 0.2, 1), 10 + Math.sin(e.fr * 0.5) * 3, Math.sin(e.fr * 0.4) * 0.2); else { const k = clamp((e.t - (S - 4)) / 5, 0, 1), x = mix(20, clamp(e.dist, 55, 90), k), y = mix(J.head[1] + 30, 70, k), h = J.h1[0] > J.h2[0] ? J.h1 : J.h2; rope([h, [(h[0] + x) / 2, e.t < S ? Math.max(h[1], y) + 14 : Math.min(h[1], y) - 16], [x - 14, y]]); loop(x, y, 17, 24 - 8 * k, 0.3); } }
  if (e.sup && !m.kPower && m.kHits) { const H = hitsAt(e), mf = f.mf, T = fxOn(f, e.o), tx = (T.x - e.X) * e.d, three = /Noon/.test(e.label);
    for (let i = 0; i < H.length; i++) { const a = mf - H[i]; if (a < 0 || a > 9) continue; const last = i === H.length - 1, hd = J.h1[0] > J.h2[0] ? J.h1 : J.h2, mx = hd[0] + 20 + (i % 2) * 4, my = hd[1] + (i % 2 ? -6 : 6), ty = T.y + (last ? 90 : 72 + (i % 3) * 18), k = a < 2 ? 0.8 : 1 - (a - 2) / 8;
      if (a < 6) stroke([[mx, my], [mix(mx, tx, 0.5), mix(my, ty, 0.5)], [tx, ty]], u => (last ? 13 : 3.6) * (0.2 + u) * k, [[1, O, 2], [1, OR], [0.45, CR]]);
      if (last) { const g = a < 3 ? back(a / 3) : 1 - (a - 3) / 8; for (let j = 0; j < 10; j++) at(mx, my, (j - 4.5) * 0.24, () => at(46 * g, 0, 0, () => tongue(34 * g, 9 * g))); badge(mx + 8, my, (three ? 66 : 52) * g, a * 0.08, 7); badge(tx, ty, (three ? 54 : 40) * g, -a * 0.1, 5); }
      else { badge(mx + 6, my, 21 * k, i * 0.9 + a * 0.1); badge(tx + (rnd(i) - 0.5) * 30, ty, 15 * k, i, i % 2 ? 5 : 6, 0); chip(mx - 46 - a * 7, my + 10 + (i % 3) * 8 - a * a * 0.5, a * 0.5 + i, 6 * Math.min(1, k + 0.3)); } } }
  if (e.air && /Rain|Ricochet Dive/.test(e.label)) { const a = e.t - e.S; if (a >= -1 && a < 14) { const k = a < 2 ? 0.8 : 1 - (a - 2) / 12, hy = J.h1[1], d = clamp(e.dist, -20, 120);
      if (/Rain/.test(e.label)) { for (let i = 0; i < 5; i++) { const x = d + (i - 2) * 26, y = Math.max(8, e.y - 40 - ((a + i * 2) % 7) * 16); stroke([[J.h1[0], hy], [x, y]], u => 0.5 + 4 * u * k, [[1, O, 1.6], [1, OR], [0.4, CR]]); badge(x, y, 13 * k, i + a * 0.3); } badge(J.h1[0] + 6, hy - 8, 22 * k, a * 0.2, 8, 0); }
      else { const bx = d * 0.55 + 10, by = 4; stroke([[J.h1[0], hy], [bx, by], [d + 20, Math.max(40, e.oy + 70)]], u => 0.5 + 6 * k * u, [[1, O, 2], [1, OR], [0.4, CR]]); badge(bx, by + 4, 24 * k, a * 0.2, 7, 0); chip(d + 20, Math.max(40, e.oy + 70), a * 0.7, 14 * k); } } }
}
{ const b = kuroSeq; kuroSeq = function (id, f) { const mv = b.apply(this, arguments); if (mv && f && f.key === 'gunman' && (id === 'jeBarrage' || id === 'jeNoon')) mv.drawFX = () => {}; return mv; }; } // (the old white noon glow: the sunset replaces it)
LOOK.gunman = { mute: true, pose, bg, fx };
}
