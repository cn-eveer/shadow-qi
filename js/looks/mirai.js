'use strict';
/* MIRAI, film light: glossy gadgets, thin neon (pink with a cyan split), hot jet flame. Drawing only. */
(() => {
const { mix, clamp, eo, ei, ss, rnd, RAD, lerpP, stroke, path, arc, alpha } = LK, TAU = Math.PI * 2;
const PK = PAL.mirai;
const CY = { halo: '#24c8ff', deep: '#155fc4', mid: '#6fe6ff', core: '#f4feff', acc: '#ff6fc8' };
const FL = { halo: '#ff6a2a', deep: '#c8441c', mid: '#ffa63c', core: '#fff6dc', acc: '#5fe6ff' };
const fill = (pts, col) => { path(pts, true); ctx.fillStyle = col; ctx.fill(); };
const unit = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1; return [dx / L, dy / L]; };
const along = (p, u, d, s = 0) => [p[0] + u[0] * d - u[1] * s, p[1] + u[1] * d + u[0] * s];
const sliver = (x, y, a, len, w = 2.2, col = PK.core) => LT.spike(x, y, a, 0, len, w, col);
/* thin neon: a soft body of its colour and a white hair inside */
const neon = (pts, w, P, al = 1) => { if (al <= .02 || pts.length < 2) return; ctx.save(); ctx.globalAlpha *= al; const t = u => .25 + Math.sin(Math.PI * clamp(u, .03, .97)); LT.add(.3, () => stroke(pts, u => t(u) * w * 2.6, [[1, P.halo]])); stroke(pts, u => t(u) * w, [[1, P.mid], [.4, P.core]]); ctx.restore(); };
/* a jet of flame: from the nozzle (x,y) along angle a */
const flame = (x, y, a, L, w, fr, al = 1) => { if (L < 5 || al <= .02) return; const j = 1 + Math.sin(fr * 1.7 + x * .1) * .1; L *= j; ctx.save(); ctx.globalAlpha *= al;
  LT.add(.35, () => LT.spike(x, y, a, -w * .5, L * 1.15, w * 1.7, FL.halo)); LT.spike(x, y, a, -w * .3, L, w, FL.halo); LT.spike(x, y, a, -w * .2, L * .72, w * .66, FL.mid); LT.spike(x, y, a, 0, L * .42, w * .36, FL.core);
  LT.spike(x + Math.cos(a) * L * .62, y + Math.sin(a) * L * .62, a, 0, L * .16, w * .18, CY.mid); LT.orbL(x, y, w * 2.2, FL.mid, .5); ctx.restore(); };
/* a bolt of plasma: pink with a cyan hair beside it */
const bolt = (x0, y0, x1, y1, W, k = 1, f = 0, P = PK) => { if (f >= 1 || k <= 0) return; LT.lance(x0, y0, x1, y1, W, P, k, f); const u = unit([x0, y0], [x1, y1]), L = Math.hypot(x1 - x0, y1 - y0); alpha(1 - f, () => { const q = along([x0, y0], u, L * .2, W * .55), r = along([x0, y0], u, L * .93, W * .42); neon([q, along(q, u, L * .4), r], 1.1, P === PK ? CY : PK); }); };
/* a small glossy drone: a real object (one thin edge, three tones, light from above) */
const drone = (x, y, s, dir, fr, al = 1) => { if (al <= .02 || s <= .05) return; ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, y); ctx.scale(s * dir, s);
  for (const d of [-1, 1]) { LK.line([[d * 9, 4], [d * 15, 9]], 2.4, '#7a84a4'); const c = Math.abs(Math.cos(fr * .9 + d)) * 9 + 3; neon([[d * 15 - c, 10], [d * 15, 10.6], [d * 15 + c, 10]], .9, CY, .9); }
  const body = [[-13, 0], [-9, 6], [2, 8], [11, 5], [15, 0], [9, -5], [-4, -6]]; LK.blob(body, '#d9dff0', '#4a5378', 1.4); LK.blob([[-11, -1], [-4, -5], [8, -4.4], [13, -1], [2, -2.4]], '#8b95b8'); neon([[-8, 4], [-2, 6], [6, 5]], .8, { halo: '#ffffff', mid: '#ffffff', core: '#ffffff' }, .9);
  LK.blob([[4, 2.6], [12, 2], [13.6, -.6], [6, -.4]], '#2a2448'); neon([[6, 1.2], [9, 1.5], [12.6, .8]], 1, PK); ctx.restore(); };
/* a holo pane: a slanted, thin-edged sheet of light with one scan line */
const pane = (x, y0, y1, w, fr, al = 1, P = CY) => { if (al <= .02 || y1 - y0 < 6) return; const h = y1 - y0, Q = [[x - w, y0 + h * .08], [x - w * .25, y0], [x + w, y0 + h * .2], [x + w, y1 - h * .2], [x - w * .25, y1], [x - w, y1 - h * .08]];
  ctx.save(); ctx.globalAlpha *= al; LT.add(.17, () => fill(Q, P.halo)); neon([Q[1], Q[2], Q[3], Q[4]], 1.5, P); neon([Q[4], Q[5], Q[0], Q[1]], .8, PK, .8); const s = y0 + h * ((fr * .045) % 1); neon([[x - w * .8, s - 3], [x, s], [x + w * .9, s + 3]], .9, P, .8); ctx.restore(); };
const floorStreak = (x0, x1, al, fr) => { if (al <= .02 || Math.abs(x1 - x0) < 24) return; const q = []; for (let i = 0; i <= 14; i++) { const u = i / 14; q.push([mix(x0, x1, u), 1 + 2.8 * u + Math.sin(u * 17 - fr) * .5]); } ctx.save(); ctx.globalAlpha *= .55 * al; stroke(q, u => 3.5 * Math.pow(u, 1.2), [[1, FL.mid], [.35, FL.core]]); ctx.restore(); };
const pool = (x, al, fr) => { if (al <= .02) return; ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, 2); LT.add(.45, () => LK.ell(0, 0, 62, 7, CY.deep)); LT.add(.3, () => LK.ell(Math.sin(fr * .12) * 8, 0, 36, 4, CY.halo)); neon(arc(0, 0, 62, 7, 195, 345, 16), 1.1, CY); ctx.restore(); };
const hair = (x0, x1, y, al) => { if (al <= .02 || x1 - x0 < 20) return; ctx.save(); ctx.globalAlpha *= .5 * al; LK.line([[x0, y], [x1, y]], 1.5, '#ffd7ee'); ctx.restore(); };
/* a sonic cone: two tapered arcs thrown off a point going forward */
const cone = (x, y, r, al, P = CY, tilt = 0) => { if (al <= .02 || r < 4) return; ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.globalAlpha *= al; for (const s of [1, -1]) neon([[0, s * 3], [-r * .22, s * r * .45], [-r * .55, s * r * .8], [-r, s * r]], 2.2, P); ctx.restore(); };
const phase = e => { const a = e.t - e.S; return { a, k: clamp((a + 2) / 3, 0, 1), f: clamp((a - 6) / 9, 0, 1) }; };

/* ---------------------------------------------------------------- normals, techniques, air ---------------------------------------------------------------- */
const gun = J => J.h1[0] >= J.h2[0] ? [J.h1, J.e1] : [J.h2, J.e2];
const lead = J => J.f1[0] >= J.f2[0] ? [J.f1, J.k1] : [J.f2, J.k2];
function baton(e, J) { const a = e.t - e.S; if (a < -8 || e.t > e.end + 9) return null; const h = J.h1, u = unit(J.e1, J.h1), L = 12 + 34 * clamp((a + 8) / 8, 0, 1) * clamp((e.end + 9 - e.t) / 6, 0, 1), tip = along(h, u, L);
  LK.line([h, along(h, u, 11)], 5.4, '#3a4266'); LK.line([along(h, u, 2), along(h, u, 9)], 1.4, '#dfe6ff'); LT.lance(...along(h, u, 8), ...tip, 12, PK, 1, 0, { blunt: true }); neon([along(h, u, 12, 3.6), along(h, u, L * .6, 3.6), along(h, u, L - 3, 3)], .8, CY); return tip; }
function normals(e, l) {
  const J = e.J, B = e.t - e.S, fr = e.fr, f = e.f, S = (P, o) => LT.strike(e, P, o);
  const tipFist = (h, el, ext) => along(h, unit(el, h), ext);
  if (l === 'Clockwork Punch' || l === 'Clockwork Punch 2') { const two = l.endsWith('2'), h = two ? J.h2 : J.h1, el = two ? J.e2 : J.e1, t = tipFist(h, el, 40), u = unit(el, h); S(two ? CY : PK, { s: 'lance', at: t, ang: Math.atan2(u[1], u[0]) / RAD, len: 92, W: 19, ext: 8, k: .7, R: 20 }); if (B >= -1 && B < 7) cone(t[0] + 8, t[1], 14 + B * 3, 1 - B / 7, two ? PK : CY, Math.atan2(u[1], u[0])); return true; }
  if (l === 'Jet Heel' || l === 'Air Heel') { const [ft] = lead(J); S(FL, { s: 'cres', W: 22, k: .9, at: ft, ext: 8, R: 30, from: ft }); return true; }
  if (l === 'Laser Baton' || l === 'Air Baton') { const tip = baton(e, J); if (tip) S(PK, { s: 'cres', W: l === 'Air Baton' ? 20 : 27, k: 1, at: tip, arc: l === 'Air Baton' ? [-85, 25] : [95, -22], ext: 6, from: tip }); return true; }
  if (l === 'Roller Kick' || l === 'Booster Finish') { const [ft, kn] = lead(J), big = l !== 'Roller Kick'; S(FL, { s: 'cres', W: big ? 34 : 28, k: big ? 1.2 : 1, at: ft, ext: 10, from: ft }); if (B >= -1 && B < 9) { const u = unit(kn, ft); for (const s of [-7, 6]) neon([along(ft, u, -38, s + 6), along(ft, u, -18, s + 2), along(ft, u, 4, s)], 1.5, CY, 1 - B / 9); } return true; }
  if (l === 'Mini Drone') { const k = eo((B + 9) / 8), gone = clamp((e.t - e.end - 6) / 8, 0, 1), x = mix(20, 58, k) + gone * 30, y = mix(46, 36, k) + Math.sin(fr * .3) * 2 + gone * 40; drone(x, y, 1, 1, fr, 1 - gone);
    if (B >= -1) { const q = phase(e); bolt(x + 6, y - 5, 74, 6, 11, q.k, q.f); if (B < 10) LT.floor(72, 28, PK, B, 3); if (e.hit > 0) LT.burst(Math.min(72, e.dist - 8), 18, 26, PK, e.hit - 1, 40, 5); } else LT.glint(x + 8, y, 10, PK, clamp((B + 8) / 7, 0, 1)); return true; }
  if (l === 'Ankle Snap') { const [ft] = lead(J); S(CY, { s: 'lance', at: [Math.max(ft[0], 78), 15], ang: -4, len: 88, W: 17, ext: 10, k: .9, R: 28, from: ft }); if (B >= 0 && B < 10) flame(ft[0] - 6, ft[1] + 3, Math.PI - .1, 30 * (1 - B / 10), 7, fr); return true; }
  if (l === 'Heart Balloon') { const h = J.h1, q = phase(e); if (B < -1) { LT.glint(h[0] + 8, h[1], 16, CY, clamp((B + 9) / 8, 0, 1)); return true; }
    const top = mix(h[1], 172, eo((B + 3) / 7)), x = Math.max(46, h[0] + 6); if (q.f < 1) { LT.lance(x, h[1] - 14, x + 6, top, 30, CY, q.k, q.f); for (const s of [0, Math.PI]) { const pts = []; for (let i = 0; i <= 22; i++) { const u = i / 22; pts.push([x + 6 * u + Math.sin(u * 9 + s - B * .6) * (8 + 12 * u), mix(h[1] - 8, top, u)]); } neon(pts, 1.7, s ? PK : CY, 1 - q.f); } }
    if (B < 14) { const y = top + 6; LK.blob([[x - 3, y], [x + 6, y + 6], [x + 15, y], [x + 6, y - 6]], '#e4e9fb', '#4a5378', 1.3); neon([[x, y], [x + 6, y - 1], [x + 12, y]], 1, PK); }
    if (e.hit > 0) LT.burst(Math.min(x + 6, e.dist - 6), 116, 26, CY, e.hit - 1, 90, 2); return true; }
  if (l === 'Jet Slide') { const [ft] = lead(J); if (B > -8 && e.t < e.end + 6) { flame(J.hip[0] - 14, J.hip[1] - 6, Math.PI - .08, 56 * clamp((B + 8) / 6, 0, 1) * clamp((e.end + 6 - e.t) / 7, 0, 1), 12, fr); floorStreak(-90, ft[0], clamp((e.end + 6 - e.t) / 8, 0, 1), fr); }
    S(FL, { s: 'lance', at: [Math.max(ft[0], 92), 14], ang: 0, len: 100, W: 22, ext: 10, k: 1, R: 30, from: ft }); return true; }
  if (l === 'Jet Dive') { const [h, el] = gun(J); if (B > -4 && e.t < e.end) { flame(J.hip[0] - 14, J.hip[1] + 4, Math.PI - .25, 50 * clamp((B + 4) / 4, 0, 1), 11, fr); } S(PK, { s: 'lance', at: along(h, unit(el, h), 14), W: 22, len: 100, ext: 16 }); return true; }
  if (l === 'Rocket Stomp') { const [ft] = lead(J); if (B > -4 && e.t < e.end) flame(ft[0] - 2, ft[1] + 14, Math.PI * .62, 52 * clamp((B + 4) / 4, 0, 1), 12, fr); S(FL, { s: 'lance', at: [ft[0] + 8, ft[1] - 6], ang: -55, len: 90, W: 26, ext: 10, from: ft }); return true; }
  if (l === 'Updraft Burst') { const q = phase(e), h = J.h1, x = Math.max(48, h[0] + 8); if (B < -1) { LT.glint(x, h[1], 14, CY, clamp((B + 9) / 8, 0, 1)); return true; } if (q.f < 1) { LT.lance(x, 30, x + 12, mix(60, 162, q.k), 36, CY, q.k, q.f); for (const d of [-1, 1]) neon(arc(x - d * 10, 92, 30, 74, d > 0 ? -70 : 250, d > 0 ? mix(-70, 66, q.k) : mix(250, 114, q.k), 14), 1.6, d > 0 ? PK : CY, 1 - q.f); } if (e.hit > 0) LT.burst(Math.min(x + 10, e.dist - 6), 118, 38, CY, e.hit - 1, 80, 4); return true; }
  if (l === 'Twin Blaster') { const h = J.h1, q = phase(e); if (B < -1) { LT.glint(h[0] + 10, h[1], 15, PK, clamp((B + 9) / 8, 0, 1)); return true; } for (const [d, P] of [[9, PK], [-9, CY]]) bolt(h[0] + 10, h[1] + d * .4, 112, h[1] + d, 14, q.k, q.f, P); if (B < 8) cone(h[0] + 24, h[1], 16 + B * 3, 1 - B / 8, PK); if (e.hit > 0) LT.burst(Math.min(e.dist - 8, 104), h[1], 40, PK, e.hit - 1, 0, 6); return true; }
  return false; }

const beat = e => { const m = e.mv, mf = e.f.mf, H = m.kHits && m.kHits.length ? m.kHits : [{ su: m.startup || 0, l: m.label }]; let i = 0; while (i + 1 < H.length && mf >= H[i + 1].su - 2) i++; return { a: mf - H[i].su, i, label: H[i].l || m.label || '' }; };
function tech(e, l, id) {
  const J = e.J, B = e.t - e.S, fr = e.fr, f = e.f, out = e.t - e.end, ramp = clamp((B + 7) / 7, 0, 1), dies = clamp(1 - out / 10, 0, 1);
  if (l === 'Boost Tackle') { const k = e.t < e.S ? ramp : clamp(1 - out / 10, 0, 1); if (k <= 0) return; flame(J.hip[0] - 16, J.hip[1] + 8, Math.PI - .12, 96 * k, 17, fr); flame(J.hip[0] - 20, J.hip[1] - 10, Math.PI + .1, 56 * k, 9, fr); if (B > -3) { const x = Math.max(J.head[0], J.sh[0]) + 26; cone(x, J.sh[1] - 14, 46, k * dies, CY); cone(x - 16, J.sh[1] - 14, 34, k * .7 * dies, PK); LT.rush(e, CY, 10, 120, 90); } if (e.hit > 0) LT.burst(Math.min(e.dist - 8, 104), 84, 50, PK, e.hit - 1, 0, 3); return; }
  if (e.mv.grab || /^grab|Grab$/.test(l)) { if (id === 'mrAirCatch') { const h = J.h1; if (B < 0) { LT.glint(h[0] + 8, h[1], 14, CY, ramp); return; } const k = clamp(B / 4, 0, 1), al = clamp(1 - (B - 14) / 8, 0, 1), x = h[0] + 14; for (const s of [1, -1]) neon([[x - 24, h[1] + s * mix(46, 20, k)], [x + 4, h[1] + s * mix(52, 24, k)], [x + 16, h[1] + s * mix(34, 10, k)]], 2, s > 0 ? CY : PK, al); return; }
    const h = J.h1; if (e.t < e.S) { LT.glint(h[0] + 6, h[1], 13, CY, e.wind); return; } const k = clamp((e.end + 6 - e.t) / 8, 0, 1); for (const s of [1, -1]) neon([[h[0] - 14, h[1] + s * 16], [h[0] + 8, h[1] + s * 19], [h[0] + 18, h[1] + s * 7]], 1.6, s > 0 ? CY : PK, k); return; }
  if (l === 'Pocket Rocket') { const x = J.hip[0] - 8, y = J.sh[1] + 16; if (B < 0) { LT.glint(x, y + 8, 13, FL, ramp); return; } if (B < 9) { flame(x - 6, y - 2, Math.PI + .5, 52 * (1 - B / 9), 11, fr); cone(x + 34 + B * 3, y + 8, 14 + B * 2, 1 - B / 9, CY); } return; }
  if (l === 'Jet Knuckle') { const h = J.h1, u = unit(J.e1, J.h1), k = ramp * dies; if (B > -6 && out < 10) { flame(J.hip[0] - 14, J.sh[1] - 16, Math.PI - .06, 84 * k, 14, fr); flame(h[0] - 20, h[1] - 7, Math.PI + .14, 36 * k, 7, fr); LT.rush(e, PK, 20, 120, 80); } LT.strike(e, PK, { s: 'lance', at: along(h, u, 30), ang: 0, len: 120, W: 28, ext: 14, k: 1.1 }); if (B >= 0 && B < 10) cone(h[0] + 36, h[1], 18 + B * 3, 1 - B / 10, CY); return; }
  if (l.startsWith('Gatling')) { const R = beat(e), h = R.i % 2 ? J.h2 : J.h1, a = R.a, P = R.i % 2 ? CY : PK; if (B < -2) { LT.glint(J.h1[0] + 10, J.h1[1], 16, PK, clamp((B + 12) / 10, 0, 1)); return; } if (a < -1) return; const last = /5/.test(R.label), dy = [6, -8, 10, -4, 0][Math.min(4, +R.label.slice(-1) - 1)], x1 = Math.max(h[0] + 74, Math.min(125, e.dist + 20)), y = J.h1[1] + dy, f0 = clamp((a - (last ? 5 : 1)) / (last ? 9 : 5), 0, 1);
    bolt(h[0] + 8, h[1], x1, y, last ? 30 : 15, clamp((a + 2) / 2, 0, 1), f0, P); if (a < 4) { LT.star4(h[0] + 12, h[1], (last ? 24 : 15) - a * 2, a, PK.core, .14); sliver(h[0] + 12, h[1], 1.9 + a * .1, 20, 2, P.mid); sliver(h[0] + 12, h[1], -1.9, 17, 2, P.mid); }
    if (e.hit > 0) LT.burst(x1 - 6, y, last ? 48 : 24, P, e.hit - 1, dy * 2, R.i * 9); return; }
  if (l === 'Rocket Kick') { const [ft] = lead(J), k = ramp * dies; if (B > -5 && out < 10) { flame(J.sh[0] - 14, J.sh[1] + 4, Math.PI - .06, 88 * k, 15, fr); floorStreak(-110, J.hip[0], k, fr); LT.rush(e, FL, 12, 90, 80); neon([[ft[0] - 34, ft[1] + 24], [ft[0] + 6, ft[1] + 16], [ft[0] + 24, ft[1]]], 2.4, PK, k); neon([[ft[0] - 34, ft[1] - 20], [ft[0] + 6, ft[1] - 12], [ft[0] + 24, ft[1]]], 1.8, CY, k); } LT.strike(e, PK, { s: 'none', at: [ft[0] + 16, ft[1]], k: 1.1 }); if (e.hit > 0) LT.burst(Math.min(e.dist - 6, ft[0] + 20), ft[1] + 6, 46, PK, e.hit - 1, 0, 8); return; }
  if (l === 'Jet Charge') { const R = beat(e), up = f.y > 6 && e.t > e.S; if (B < -2) { LT.glint(J.hip[0] - 16, J.hip[1] + 8, 15, FL, ramp); if (B > -9) flame(J.hip[0] - 18, J.hip[1], Math.PI - .1, 30 * ramp, 8, fr); return; }
    const k = up ? clamp(1 - (e.t - e.S - 16) / 12, 0, 1) : dies; if (k <= 0) return; if (up) { for (const q of [J.f1, J.f2]) flame(q[0], q[1] - 3, -Math.PI / 2 - .12, 58 * k, 10, fr); } else { flame(J.hip[0] - 16, J.hip[1] + 8, Math.PI - .1, 100 * k, 18, fr); floorStreak(-120, J.hip[0], k, fr); }
    const x = J.h1[0] + 24, y = J.h1[1]; cone(x, y, 48, k, CY, up ? .7 : 0); cone(x - 15, y - 2, 36, k * .7, PK, up ? .7 : 0); if (R && R.a >= -1 && R.a < 6) bolt(x - 70, y - (up ? 40 : 0), x + 14, y + (up ? 14 : 0), 24, 1, clamp((R.a - 2) / 4, 0, 1)); if (e.hit > 0) LT.burst(Math.min(e.dist - 6, 100), y, 46, PK, e.hit - 1, up ? 60 : 0, R ? R.i * 6 : 1); return; }
  if (id === 'mrParry') { const k = eo(e.t / Math.max(1, e.S)) * clamp((e.end + 8 - e.t) / 8, 0, 1), x = Math.max(44, J.h1[0] + 16); pane(x, 26, mix(60, 134, k), 13, fr, k * (e.live ? 1 : .5)); if (e.live) neon([[x + 22, 44], [x + 27, 80], [x + 22, 116]], 1.2, PK, .5 * k); return; }
  if (l === 'Holo Shield') { const q = phase(e), h = J.h1; if (B < -1) { pane(Math.max(44, h[0] + 16), 26, 134, 13, fr, .8); return; } bolt(h[0], h[1], 112, h[1], 26, q.k, q.f, CY); for (let i = 0; i < 7; i++) { const a = -1.3 + i * .43, r = 20 + B * 7; if (B < 12) sliver(52 + Math.cos(a) * r, 82 + Math.sin(a) * r, a, 20 * (1 - B / 12), 4 * (1 - B / 12), i % 2 ? CY.mid : PK.mid); } if (e.hit > 0) LT.burst(Math.min(e.dist - 8, 104), h[1], 46, CY, e.hit - 1, 0, 2); return; }
  if (l === 'Typhoon Core') { const c = [(J.h1[0] + J.h2[0]) / 2 + 16, (J.h1[1] + J.h2[1]) / 2]; if (B < 0) { const w = clamp(e.wind * 1.2, 0, 1); LT.glint(c[0], c[1], 17, CY, w); for (let i = 0; i < 3; i++) { const r = mix(46, 14, w), a = fr * .28 + i * 2.1; neon(arc(c[0], c[1], r, r * .8, a / RAD, a / RAD + 70, 9), 1.5, i === 1 ? PK : CY, w); } } else if (B < 9) cone(c[0] + 20 + B * 4, c[1], 20 + B * 3, 1 - B / 9, CY); return; }
  if (l === 'Drone Launcher') { if (B < 0) { const k = eo((e.t) / Math.max(1, e.S - 2)); drone(mix(J.hip[0] - 14, J.h1[0] + 24, k), mix(J.sh[1] + 10, 80, k) + Math.sin(k * Math.PI) * 26, .5 + .5 * k, 1, fr, clamp(e.t / 4, 0, 1)); LT.glint(J.h1[0] + 8, J.h1[1], 10, PK, ramp); } else if (B < 8) cone(J.h1[0] + 34 + B * 3, 78, 12 + B * 3, 1 - B / 8, PK); return; }
  if (l.startsWith('Propeller Kick')) { const R = beat(e); if (B > -6 && out < 8) { flame(J.hip[0] - 8, J.hip[1], -Math.PI / 2 - .3, 30 * ramp * dies, 8, fr); } LT.strike(e, /2/.test(R.label) ? PK : FL, { s: 'cres', W: /2/.test(R.label) ? 36 : 28, arc: /2/.test(R.label) ? [-60, 80] : [115, -10], ext: 18, k: 1.15 }); return; }
  if (l.startsWith('Meteor Punch') || l.startsWith('Jet Plunge') || l.startsWith('Jet Heel Dive')) { const heel = !l.startsWith('Meteor'), p = heel ? lead(J)[0] : gun(J)[0], R = LT.beat(e);
    if (f.y > 6 && B > -6) { const k = clamp((B + 6) / 5, 0, 1); flame(p[0] - 3, p[1] + 16, Math.PI / 2 + .1, 100 * k, 18, fr); for (const d of [-1, 1]) neon([[p[0] + d * 30, p[1] + 50], [p[0] + d * 20, p[1] + 6], [p[0] + d * 3, p[1] - 16]], 2, d > 0 ? PK : CY, k); }
    else if (B < -6) LT.glint(p[0], p[1], 15, FL, clamp((B + 14) / 8, 0, 1));
    if (f.y <= 0 && e.t >= e.S - 4) { if (f.mrLm !== e.mv) { f.mrLm = e.mv; f.mrLt = e.t; } const a = e.t - f.mrLt; LT.floor(30, 84, FL, a, 7); if (a < 10) for (const d of [-1, 1]) flame(26 + d * 8, 4, d > 0 ? .25 : Math.PI - .25, 62 * (1 - a / 10), 9, fr); }
    if (e.hit > 0) LT.burst(Math.min(e.dist - 6, p[0] + 14), p[1], 46, FL, e.hit - 1, -75, 5); return; }
  if (l.startsWith('Loop Boost')) { const [ft] = lead(J); if (B > -5 && out < 8) flame(ft[0], ft[1], Math.atan2(J.hip[1] - ft[1], J.hip[0] - ft[0]) + 1.4, 44 * ramp * dies, 10, fr); LT.strike(e, FL, { s: 'cres', W: 32, at: ft, ext: 12, arc: l.includes('loop') ? [-70, 130] : [170, -5], k: 1.1, from: ft }); return; }
  if (l.startsWith('Jet Rush')) { const h = J.h1, R = LT.beat(e), k = ramp * dies; if (B > -5 && out < 10) { flame(J.f1[0], J.f1[1], Math.PI + .05, 70 * k, 12, fr); flame(J.f2[0], J.f2[1], Math.PI - .12, 52 * k, 10, fr); LT.rush(e, PK, J.hip[1] - 40, J.hip[1] + 40, 90); cone(h[0] + 30, h[1], 34, k, CY); } if (R && R.a >= -1 && R.a < 9) bolt(h[0] - 60, h[1], h[0] + 52, h[1], 26, clamp((R.a + 2) / 2, 0, 1), clamp((R.a - 2) / 7, 0, 1), R.i ? CY : PK); else if (B < -2) LT.glint(h[0] + 8, h[1], 14, PK, ramp); if (e.hit > 0) LT.burst(Math.min(e.dist - 6, h[0] + 46), h[1], 40, PK, e.hit - 1, 0, R ? R.i * 8 : 1); return; }
  if (l === 'Reverse Jet') { const [ft] = lead(J), q = phase(e); if (B > -4 && B < 14) { flame(J.sh[0] + 10, J.sh[1] - 6, .15, 74 * clamp((B + 4) / 4, 0, 1) * clamp(1 - (B - 6) / 8, 0, 1), 14, fr); flame(ft[0] + 2, ft[1], -.2, 56 * clamp((B + 4) / 4, 0, 1) * clamp(1 - (B - 6) / 8, 0, 1), 11, fr); } else if (B <= -4) LT.glint(ft[0], ft[1], 14, FL, ramp); LT.strike(e, FL, { s: 'none', at: [ft[0] + 24, ft[1]], k: 1 }); if (B >= -1 && q.f < 1) cone(J.h1[0] + 46, J.sh[1] - 14, 30 + B * 2, 1 - q.f, CY); return; }
  if (l === 'Air Typhoon Core') { const c = [J.h1[0] + 14, J.h1[1]]; if (B < 0) LT.glint(c[0], c[1], 16, CY, clamp(e.wind * 1.2, 0, 1)); else if (B < 9) cone(c[0] + 20 + B * 3, c[1] - 14 - B * 2, 22 + B * 2, 1 - B / 9, CY, -.66); return; }
  if (l === 'Sky Flare') { const c = [(J.h1[0] + J.h2[0]) / 2, (J.h1[1] + J.h2[1]) / 2], q = phase(e); if (B < -1) { LT.glint(c[0] + 8, c[1], 17, PK, ramp); return; } if (q.f < 1) { for (const [a, P, L] of [[-.25, PK, 110], [-.75, CY, 150], [-1.2, PK, 130]]) bolt(c[0], c[1], c[0] + Math.cos(a) * L, c[1] + Math.sin(a) * L, 19, q.k, q.f, P); LT.cres(c[0] - 10, c[1], 90, 90, 40, -95, 26, PK, q.k, q.f, { thin: true }); } if (e.hit > 0) LT.burst(Math.min(e.dist - 6, c[0] + 60), c[1] - 50, 44, PK, e.hit - 1, -50, 5); return; }
  const [h] = gun(J); LT.strike(e, PK, { s: 'lance', W: 24 }); if (B < 0) LT.glint(h[0], h[1], 12, PK, ramp); }

/* ---------------------------------------------------------------- the four supers ---------------------------------------------------------------- */
const info = e => { const H = e.mv.kHits, mf = e.f.mf, G = []; for (const h of H) if (!G.length || G[G.length - 1].l !== h.l) G.push({ l: h.l, su: h.su }); let j = -1; for (let i = 0; i < G.length; i++) if (mf >= G[i].su - 1) j = i;
  const miss = !!(e.sr && e.sr.miss), blk = e.hitKind === 'block', T = miss ? e.sr.px : (e.sr && !e.sr.got ? (e.sr.a === 'step' ? e.sr.x : e.dist) : e.dist), first = G[0].su - 1, last = G[G.length - 1].su - 1;
  return { G, j, a: j < 0 ? -99 : mf - G[j].su, mf, miss, blk, T: Math.max(56, T), first, last, pre: clamp((e.t - 8) / 40, 0, .75) + .25 * clamp(mf / Math.max(1, first), 0, 1), al: miss ? .55 : 1, fade: clamp(1 - (mf - last - 14) / 16, 0, 1) }; };
const pop = (e, c, x, y, R, P, dir, seed) => { if (c.miss || !(e.hit > 0)) return; LT.burst(x, y, R * (c.blk ? .55 : 1), c.blk ? { ...P, acc: P.core } : P, e.hit - 1, dir, seed); };
const FY = 118; // (face height)
/* her gadget at full size, built behind her: three glossy sleeves that lock together */
const bigGadget = (x, y, k, fr, al) => { if (k <= .02 || al <= .02) return; ctx.save(); ctx.globalAlpha *= al;
  [[-150, -96, 46], [-92, -44, 36], [-40, 6, 27]].forEach(([a, b, h], i) => { const q = eo(clamp(k * 1.7 - i * .3, 0, 1)); if (q <= 0) return; const dy = (1 - q) * (i % 2 ? -70 : 70), x0 = x + a - (1 - q) * 40, x1 = x + b - (1 - q) * 40, Y = y + dy, S = [[x0, Y - h * .7], [x0 + 12, Y - h], [x1 - 8, Y - h * .86], [x1, Y - h * .5], [x1, Y + h * .5], [x1 - 8, Y + h * .86], [x0 + 12, Y + h], [x0, Y + h * .7]];
    ctx.save(); ctx.globalAlpha *= .62 * q; fill(S, '#1d1c4a'); fill([[x0 + 4, Y + h * .3], [x0 + 14, Y + h * .84], [x1 - 9, Y + h * .72], [x1 - 3, Y + h * .34]], '#3a3f86'); ctx.restore();
    neon([S[0], S[1], S[2], S[3]], 1.3, CY, q * .85); neon([S[4], S[5], S[6], S[7]], .9, PK, q * .6); neon([[x0 + 12, Y - h * .3], [(x0 + x1) / 2, Y - h * .3], [x1 - 8, Y - h * .3]], 1.6, PK, q * (.45 + .3 * Math.sin(fr * .3 + i))); });
  ctx.restore(); };
function lv2(e, c) { const J = e.J, fr = e.fr, h = J.h1, x0 = h[0] + 14, end = c.G.length - 1;
  if (c.j < 0) { LT.glint(x0, h[1], 19, PK, c.pre); for (const s of [1, -1]) { const k = eo(c.pre * 1.3); drone(mix(-70, -14 + s * 26, k), mix(230, s > 0 ? 190 : 62, k) + Math.sin(fr * .2 + s) * 3, .9, 1, fr, clamp(c.pre * 3, 0, 1)); } hair(x0 + 8, c.T + 40, FY, c.pre); return; }
  ctx.save(); ctx.globalAlpha *= c.al; const fin = c.j === end, a = c.a;
  const dPos = s => [-14 + s * 26 + (fin ? 10 : 0), (s > 0 ? 190 : 62) + e.y * .3 + Math.sin(fr * .2 + s) * 4];
  for (const s of [1, -1]) { const [dx, dy] = dPos(s); drone(dx, dy, .9, 1, fr, c.fade); }
  if (c.j === 0) { if (a < 18) { const k = clamp((a + 2) / 3, 0, 1), f = clamp((a - 8) / 9, 0, 1), x1 = Math.min(430, c.T + 50); for (const s of [1, -1]) { const [dx, dy] = dPos(s); bolt(dx + 12, dy, x1, FY + s * 7, 13, k, f, s > 0 ? PK : CY); } pop(e, c, Math.min(c.T - 4, 420), FY, 26, PK, 0, 3); } }
  else if (!fin) { const x1 = Math.min(420, c.T), s = c.j % 2 ? 1 : -1;
    if (a >= -1 && a < 12) { const k = clamp((a + 2) / 3, 0, 1), f = clamp((a - 3) / 8, 0, 1); bolt(x0, h[1], x1, FY + s * 5, 17, k, f, c.j % 2 ? PK : CY);
      if (a < 5) { LT.star4(x0, h[1], 18 - a * 2, a, PK.core, .14); cone(x0 + 30 + a * 14, mix(h[1], FY, .4), 18 + a * 4, 1 - a / 6, PK); }
      for (let i = 0; i < 6; i++) { const an = i * 1.05 + c.j, r = 10 + a * 6; if (a >= 0 && a < 10) sliver(x1 + Math.cos(an) * r, FY + Math.sin(an) * r * .8, an, 22 * (1 - a / 10), 4 * (1 - a / 10), i % 2 ? PK.mid : CY.mid); } }
    const nx = c.G[c.j + 1].su - c.mf; if (nx > 3 && nx < 20) { const u = 1 - nx / 20; LK.blob([[x0 + 2, h[1] + 4], [x0 + 12 + u * 4, h[1] + 8], [x0 + 22 + u * 4, h[1]], [x0 + 10, h[1] - 5]], '#e4e9fb', '#4a5378', 1.3); LT.glint(x0 + 12, h[1], 14, c.j % 2 ? CY : PK, u); }
    pop(e, c, Math.min(c.T - 4, 420), FY, 30, c.j % 2 ? PK : CY, 0, c.j * 7); }
  else { const q = clamp((a + 2) / 4, 0, 1), f = clamp((a - 12) / 12, 0, 1), th = 1 - f, x1 = x0 + mix(60, e.sr && e.sr.far ? clamp(c.T, 70, 360) : Math.max(360, Math.min(420, c.T)), q), y = mix(h[1], FY, .7), w = 33 * th * (1 + .08 * Math.sin(fr * 1.9));
    if (th > 0) { const beam = (W, col, al) => { const top = [], bot = []; for (let i = 0; i <= 20; i++) { const u = i / 20, X = mix(x0, x1, u), g = Math.min(1, .3 + u * 5) * (u > .9 ? Math.sqrt(Math.max(0, (1 - u) / .1)) : 1), wob = Math.sin(u * 22 - fr * 1.3) * 1.4; top.push([X, mix(h[1], y, Math.min(1, u * 4)) + W * g + wob]); bot.push([X, mix(h[1], y, Math.min(1, u * 4)) - W * g + wob]); } LT.add(al, () => fill(top.concat(bot.reverse()), col)); };
      LT.behind(() => { beam(w * .74, PK.deep, .75); beam(w * .55, PK.halo, .9); beam(w * .34, PK.mid, 1); ctx.save(); ctx.globalAlpha *= .95; beam(w * .17, '#ffffff', 1); ctx.restore(); });
      for (const s of [1, -1]) { const pts = []; for (let i = 0; i <= 30; i++) { const u = i / 30; pts.push([mix(x0 + 20, x1 - 8, u), y + Math.sin(u * 15 - fr * .9 + (s > 0 ? 0 : Math.PI)) * (w * .78) * Math.min(1, u * 4)]); } neon(pts, 1.3 * th, CY, th * .9); }
      for (const s of [1, -1]) { const [dx, dy] = dPos(s); bolt(dx + 12, dy, x0 + 34, y + s * w * .5, 9, q, f, CY); }
      for (const u of [.3, .62]) cone(mix(x0, x1, (u + (fr % 9) / 40)), y, w + 14, .7 * th, PK);
      LT.star4(x0 + 6, h[1], 26 * th, fr * .3, PK.core, .15); LT.orbL(x0 + 6, h[1], 40 * th, PK.halo, .7); }
    pop(e, c, Math.min(c.T - 4, 420), FY, 56, PK, 0, 31); }
  ctx.restore(); }
function lv3(e, c) { const J = e.J, fr = e.fr, G = c.G, end = G.length - 1, a = c.a, j = c.j;
  if (j < 0) { LT.glint(J.sh[0] - 18, J.sh[1] - 10, 18, FL, c.pre); if (c.pre > .25) flame(J.sh[0] - 22, J.sh[1] - 16, Math.PI - .3, 34 * c.pre, 9, fr); floorStreak(20, mix(40, Math.min(300, c.T + 40), c.pre), c.pre, fr); return; }
  ctx.save(); ctx.globalAlpha *= c.al; const L = G[j].l, X = Math.min(c.T, 150), oy = c.miss ? 0 : Math.max(0, e.oy);
  if (L === 'Catch Rush') { const k = clamp((a + 2) / 3, 0, 1), f = clamp((a - 8) / 6, 0, 1), x1 = Math.min(135, c.T + 20); flame(J.sh[0] - 12, 18, Math.PI - .02, 130 * k * (1 - f), 18, fr); floorStreak(-160, J.hip[0], 1 - f, fr);
    LT.lance(-90, 17, x1 + 24, 17, 34, FL, k, f); neon([[-70, 36], [x1 * .4, 34], [x1 + 14, 24]], 1.8, PK, 1 - f); neon([[x1 - 26, 40], [x1 + 16, 28], [x1 + 34, 8]], 2.4, CY, 1 - f); LT.floor(x1 - 20, 66, FL, a, 2); pop(e, c, Math.min(c.T - 6, x1), 42, 36, FL, 25, 1); }
  else if (L.startsWith('Jet Climb')) { for (const q of [J.f1, J.f2]) flame(q[0], q[1] - 3, -Math.PI / 2 - .08, 60 + 4 * j, 12, fr); const y = J.sh[1], x = J.h1[0] + 16; const s = j % 2 ? 1 : -1;
    if (a >= -1 && a < 12) { LT.cres(x - 34, y - 12, 62, 74, -80, 62, 28, s > 0 ? PK : CY, clamp((a + 2) / 3, 0, 1), clamp((a - 3) / 8, 0, 1)); cone(x + 6, y + 10 + a * 7, 26, 1 - a / 12, FL, Math.PI / 2 - .2); }
    for (let i = 0; i < 4; i++) { const yy = ((fr * 17 + i * 83) % 190); neon([[-44 + i * 31, yy + 46], [-44 + i * 31, yy + 24], [-44 + i * 31, yy]], .8, CY, .45); }
    pop(e, c, Math.min(c.T - 6, 130), oy + 60, 28, PK, 75, j * 7); }
  else if (L === 'Sky Spin') { const k = eo((a + 2) / 4), f = clamp((a - 8) / 7, 0, 1), cy = J.hip[1] + 4; for (const q of [J.f1, J.f2]) flame(q[0], q[1] - 3, -Math.PI / 2, 40, 9, fr);
    for (const s of [1, -1]) for (let i = 0; i < 3; i++) { const an = (s > 0 ? 24 + i * 22 : 156 - i * 22) * RAD, len = (96 - i * 20) * k; if (f < 1) LT.lance(J.sh[0] - 10 + Math.cos(an) * 14, J.sh[1] - 16 + Math.sin(an) * 14, J.sh[0] - 10 + Math.cos(an) * (30 + len), J.sh[1] - 16 + Math.sin(an) * len, 13 - i * 2, s > 0 ? CY : PK, k, f); }
    LT.cres(14, cy, 84, 34, 190, -15, 26, CY, k, f); LT.cres(14, cy - 6, 96, 40, 10, -185, 20, PK, k, f); pop(e, c, Math.min(c.T - 6, 110), oy + 62, 34, CY, 0, 9); }
  else if (L === 'Dive Kick' || L === 'Full Dive') { const [ft] = lead(J), u = [-.55, .83]; flame(ft[0] - 6, ft[1] + 12, Math.atan2(u[1], u[0]), 140, 24, fr); for (const s of [-24, 24]) neon([along(ft, u, 130, s), along(ft, u, 50, s * .7), along(ft, u, -18, s * .1)], 2.2, s > 0 ? PK : CY);
    cone(ft[0] + 10, ft[1] - 14, 40, .9, CY, -.98); pop(e, c, Math.min(c.T - 6, 120), oy + 62, 34, FL, -55, j * 7); }
  else if (L === 'Impact') { const f = clamp((a - 4) / 10, 0, 1); LT.floor(X * .6, 150, FL, a, 5); for (const d of [-1, 1]) { LT.cres(X * .6 + d * 10, 0, 112 * (1 + a * .02), 78, d > 0 ? 92 : 88, d > 0 ? 6 : 174, 30, d > 0 ? PK : CY, clamp((a + 2) / 3, 0, 1), f); flame(X * .6 + d * 30, 5, d > 0 ? .5 : Math.PI - .5, 90 * (1 - f), 14, fr); }
    pop(e, c, Math.min(c.T - 6, 120), 40, 48, FL, -90, 11); }
  else if (L.startsWith('Boost Stomp')) { const [ft] = lead(J), s = L.endsWith('2'); if (a >= -1 && a < 14) { LT.cres(16, 70, 82, 76, 112, -38, 34, s ? CY : FL, clamp((a + 2) / 3, 0, 1), clamp((a - 3) / 9, 0, 1)); flame(ft[0] - 4, ft[1] + 4, Math.PI * .8, 46 * clamp(1 - a / 14, 0, 1), 11, fr); LT.floor(Math.max(70, ft[0]), 70, FL, a - 1, j); }
    pop(e, c, Math.min(c.T - 6, 110), 56, 38, s ? CY : PK, -40, j * 7); }
  else { // Grand Cyclone: two ribbons of light and fire go up round the place where they are
    const f = clamp((a - 14) / 16, 0, 1), k = eo((a + 3) / 7), x = clamp(c.T + 8, 90, 138), H = 270 * k, th = 1 - f;
    if (th > 0) { LT.behind(() => { LT.lance(x, 0, x, H * .96, 46 * th, CY, 1, f, { blunt: true });
      for (const [ph, P, W] of [[0, PK, 17], [2.1, CY, 13], [4.2, FL, 15]]) { const pts = []; for (let i = 0; i <= 34; i++) { const u = i / 34; pts.push([x + Math.sin(u * 9 - fr * .55 + ph) * (14 + 46 * u) * (.4 + .6 * k), u * H]); } stroke(pts, u => W * th * Math.sin(Math.PI * clamp(u * .94 + .03, 0, 1)), [[1.3, P.deep], [.8, P.mid], [.28, P.core]]); } });
      for (let i = 0; i < 6; i++) sliver(x + Math.sin(i * 2.4 + fr * .3) * 50, H * (.45 + .1 * i), 1.57 - Math.sin(i * 2.4 + fr * .3) * .7, 24 * th, 3.4 * th, i % 2 ? PK.mid : CY.mid);
      LT.floor(x, 150, CY, a, 41); for (const q of [J.f1, J.f2]) flame(q[0], q[1] - 3, -Math.PI / 2, 40 * th, 8, fr); }
    pop(e, c, Math.min(c.T - 6, 125), oy + 72, 62, PK, 80, 23); }
  ctx.restore(); }
/* air Lv2: the drones' fire from high over the spot */
const HIGH = 254;
const spot = (e, c) => e.sr && (e.sr.miss || !e.sr.got) ? [e.sr.miss ? e.sr.px : e.sr.x, 6] : [e.dist, clamp(e.oy + 74, 20, 200)];
function a2(e, c) { const J = e.J, fr = e.fr, mx = e.sr && !e.sr.got ? e.sr.x : c.T, p = spot(e, c);
  if (c.j < 0) { pool(e.sr ? e.sr.x : c.T, c.pre, fr); LT.glint(J.h1[0] + 8, J.h1[1], 15, CY, c.pre); const k = eo(c.pre * 1.15); for (let i = 0; i < 3; i++) { const x = mix(J.sh[0] - 20, mx + (i - 1) * 54, k), y = mix(J.sh[1] + 20, HIGH - (i === 1 ? 0 : 18), k) + Math.sin(fr * .2 + i * 2) * 3; drone(x, y, .9, i === 2 ? -1 : 1, fr, clamp(c.pre * 4, 0, 1)); if (c.pre > .55) neon([[x, y - 12], [mix(x, mx, .5), y * .55], [mx + (i - 1) * 30, 6]], .45, CY, (c.pre - .55) * .8); } return; }
  const end = c.G.length - 1, L = c.G[c.j].l, a = c.a, D = i => [p[0] + (i - 1) * 62 + Math.sin(fr * .07 + i) * 6, HIGH - (i === 1 ? 0 : 20) + Math.sin(fr * .16 + i * 2) * 4];
  ctx.save(); ctx.globalAlpha *= c.al;
  const rain = (i, W, hold, P) => { if (a < -1 || a > hold + 9) return; const [x, y] = D(i), k = clamp((a + 2) / 2.4, 0, 1), f = clamp((a - hold) / 8, 0, 1); bolt(x, y - 8, p[0] + (i - 1) * 9, p[1], W, k, f, P); if (a < 4) LT.star4(x, y - 9, 16 - a * 2, a, PK.core, .14); };
  if (c.j === 0) { for (let i = 0; i < 3; i++) rain(i, 16, 4, i === 1 ? CY : PK); LT.floor(p[0], 66, PK, a, 3); }
  else if (L.startsWith('Jet Lift')) { for (const q of [J.f1, J.f2]) flame(q[0], q[1] - 3, -Math.PI / 2 - .1, 58, 11, fr); rain((c.j - 1) % 3, 20, 3, c.j % 2 ? CY : PK); if (a >= -1 && a < 10) LT.cres(J.h1[0] - 24, J.h1[1] - 10, 54, 66, -70, 66, 24, c.j % 2 ? PK : CY, clamp((a + 2) / 3, 0, 1), clamp((a - 3) / 7, 0, 1)); }
  else if (L.startsWith('Drone Strike')) { const n = (+L.slice(-1) - 1) % 3; rain(n, 30, 6, n % 2 ? CY : PK); rain((n + 1) % 3, 12, 3, CY); }
  else if (L.startsWith('Meteor Dive')) { const [ft] = lead(J); if (e.f.y > 6) flame(ft[0] - 4, ft[1] + 20, Math.PI / 2 + .25, 120, 22, fr); for (let i = 0; i < 3; i++) rain(i, 18, 4, i === 1 ? PK : CY); cone(ft[0], ft[1] - 18, 40, .8, PK, -1.3); }
  else if (L === 'Floor Impact') { const x = p[0]; for (let i = 0; i < 3; i++) rain(i, 26, 5, PK); LT.floor(x, 140, CY, a, 9); for (const d of [-1, 1]) LT.cres(x + d * 6, 0, 100, 66, d > 0 ? 92 : 88, d > 0 ? 8 : 172, 28, d > 0 ? PK : CY, clamp((a + 2) / 3, 0, 1), clamp((a - 4) / 10, 0, 1)); }
  else { const q = clamp((a + 2) / 3, 0, 1), f = clamp((a - 8) / 12, 0, 1), th = 1 - f, x = p[0]; // all three pour down at once, and her own shot along the floor line
    if (th > 0) { for (let i = 0; i < 3; i++) { const [dx, dy] = D(i); bolt(dx, dy - 8, x + (i - 1) * 4, 12, 22, q, f, i === 1 ? CY : PK); } LT.behind(() => LT.lance(x, HIGH - 14, x, 0, 74 * th, PK, q, f, { blunt: true })); const h = J.h1; bolt(h[0] + 8, h[1], x + 20, clamp(p[1], 20, 90), 24, q, f, CY); LT.floor(x, 160, PK, a, 51); for (const d of [-1, 1]) flame(x + d * 20, 4, d > 0 ? .3 : Math.PI - .3, 100 * th, 15, fr); } }
  for (let i = 0; i < 3; i++) { const [x, y] = D(i); drone(x, y, .95, i === 2 ? -1 : 1, fr, c.fade / c.al); }
  if (L !== 'Meteor Dive 1') pop(e, c, clamp(p[0], 40, 330), p[1] + (p[1] < 20 ? 30 : 0), c.j === end ? 60 : 30, c.j % 2 ? CY : PK, -80, c.j * 7);
  ctx.restore(); }
/* air Lv3: straight passes at face height */
function a3(e, c) { const J = e.J, fr = e.fr, h = J.h1, G = c.G, j = c.j, end = G.length - 1, a = c.a;
  if (j < 0) { LT.glint(J.sh[0] + 4, J.sh[1] - 8, 18, CY, c.pre); if (c.pre > .3) for (const q of [J.f1, J.f2]) flame(q[0], q[1], Math.PI + .1, 36 * c.pre, 8, fr); hair(Math.max(30, h[0] + 20), c.T + 60, FY, c.pre); return; }
  ctx.save(); ctx.globalAlpha *= c.al; const L = G[j].l, X = clamp(c.T, e.sr && e.sr.far ? -60 : 70, 340);
  const pass = (x0, x1, y, W, P, hold) => { if (a < -1 || a > hold + 9) return; const k = clamp((a + 2) / 2.5, 0, 1), f = clamp((a - hold) / 9, 0, 1); LT.behind(() => LT.lance(x0, y, x1, y, W, P, k, f)); for (const s of [1, -1]) neon([[x0 + 20, y + s * W * .7], [mix(x0, x1, .5), y + s * W * .55], [x1 - 22, y + s * W * .42]], 1, s > 0 ? PK : CY, 1 - f); };
  if (L === 'Gate Pass') { pass(-60, X + 70, FY + 6, 30, CY, 4); cone(X + 40 + a * 8, FY + 6, 30 + a * 3, 1 - a / 14, CY); pop(e, c, X - 8, FY, 38, CY, 0, 2); }
  else if (L.startsWith('Sonic Dive')) { const s = L.endsWith('2') ? 1 : -1; pass(X - 190, X + 80, FY + s * 10, 22, s > 0 ? PK : CY, 2); cone(X + 50 + a * 7, FY + s * 10, 26 + a * 2, 1 - a / 10, s > 0 ? PK : CY); if (e.f.y > 6) for (const q of [J.f1, J.f2]) flame(q[0], q[1], Math.atan2(.8, -.6), 70, 12, fr); pop(e, c, X - 8, FY + s * 8, 30, CY, s * 20, j * 7); }
  else if (L === 'Sonic Impact') { for (const s of [1, -1]) cone(X + 22 + a * 3 * s, FY, 42 + a * 5, clamp(1 - a / 18, 0, 1), s > 0 ? CY : PK); pass(X - 150, X + 100, FY, 42, CY, 5); LT.floor(X, 110, CY, a, 6); pop(e, c, X - 6, FY, 52, CY, 0, 12); }
  else if (L.startsWith('Dive Rush')) { const n = +L.slice(-1), s = n % 2 ? 1 : -1; const x1 = X + 60; pass(s > 0 ? -40 : x1 + 90, s > 0 ? x1 : X - 110, FY + [8, -8, 2][n - 1], 24 + n * 3, n === 2 ? PK : CY, 3);
    if (a >= -1 && a < 14) { const [ft] = lead(J); LT.cres(14, 66, 76, 70, 100, -30, 24, n % 2 ? FL : PK, clamp((a + 2) / 3, 0, 1), clamp((a - 3) / 9, 0, 1)); flame(ft[0], ft[1], Math.PI + .2, 40 * clamp(1 - a / 12, 0, 1), 10, fr); }
    cone(X + s * (30 + a * 6), FY + [8, -8, 2][n - 1], 24 + a * 2, clamp(1 - a / 12, 0, 1), n === 2 ? PK : CY, s > 0 ? 0 : Math.PI); pop(e, c, X - 8, FY + [6, -6, 0][n - 1], 36, n === 2 ? PK : CY, s * 10, j * 9); }
  else { const q = clamp((a + 2) / 3.5, 0, 1), f = clamp((a - 14) / 14, 0, 1), th = 1 - f, x1 = mix(h[0] + 40, e.sr && e.sr.far ? X : 420, q);
    if (th > 0) { LT.behind(() => { LT.lance(-180, FY, x1 + 30, FY, 62 * th, CY, 1, f, { blunt: true }); LT.lance(h[0], FY, x1, FY, 30 * th, PK, q, f, { blunt: true }); });
      for (let i = 0; i < 4; i++) { const u = (i + (a % 6) / 6) / 4; cone(mix(X - 150, X + (e.sr && e.sr.far ? 40 : 190), u), FY, (30 + 60 * u) * (.6 + .4 * q), th * (1 - u * .5), i % 2 ? PK : CY); }
      for (const s of [1, -1]) neon([[-150, FY + s * 40 * th], [X, FY + s * 30 * th], [x1 + 20, FY + s * 16]], 1.4, CY, th);
      if (e.f.y > 6) for (const q2 of [J.f1, J.f2]) flame(q2[0], q2[1], Math.PI, 70 * th, 12, fr); }
    pop(e, c, X - 6, FY, 66, CY, 0, 47); }
  ctx.restore(); }
/* a holo gate: two slim posts and short corner bars, standing behind */
const gate = (x, y, al, fr) => { if (al <= .02) return; const H = 66; ctx.save(); ctx.globalAlpha *= al; for (const [dx, P, s] of [[-13, CY, 1], [15, PK, .82]]) { neon([[x + dx - 3, y - H * s], [x + dx + 3, y], [x + dx - 3, y + H * s]], 2.6, P); for (const d of [1, -1]) neon([[x + dx - 3, y + d * H * s], [x + dx + 8, y + d * (H * s + 7)], [x + dx + 24, y + d * (H * s + 4)]], 1.4, P); }
  LT.add(.14, () => fill([[x - 16, y - 60], [x + 13, y - 50], [x + 13, y + 50], [x - 16, y + 60]], CY.halo)); ctx.restore(); };
const rails = (x, k, al, fr) => { if (k <= .02 || al <= .02) return; const H = 330 * eo(k); for (const d of [-1, 1]) { neon([[x + d * 80, 0], [x + d * 62, H * .5], [x + d * 50, H]], 1.2, d > 0 ? PK : CY, al * .55); for (let i = 0; i < 6; i++) { const y = ((i * 56 + fr * 4) % 320); if (y < H) { const X = x + d * mix(80, 50, y / H); neon([[X, y], [X - d * 9, y + 7], [X - d * 18, y + 9]], 1, CY, al * .5); } } } };
const SUPS = ['mrLv2', 'mrLv3', 'mrLv2Air', 'mrLv3Air'];
function supBg(e) { const c = info(e), id = e.id, rise = clamp(e.t / 8 + c.mf / 8, 0, 1), fr = e.fr;
  LT.dim((id === 'mrLv3' || id === 'mrLv3Air' ? .46 : .42) * rise * c.fade);
  const al = c.al * c.fade;
  if (id === 'mrLv2') bigGadget(e.J.sh[0] - 4, clamp(e.J.sh[1] - 4, 80, 150), c.j < 0 ? 0 : clamp(.34 + c.j * .2 + c.a * .02, 0, 1), fr, al * .95);
  if (id === 'mrLv3') { if (c.j >= 0 && c.mf >= c.G[1].su - 8) rails(Math.min(c.T, 150) * .55, clamp((c.mf - c.G[1].su + 8) / 40, 0, 1), al, fr); }
  if (id === 'mrLv2Air' && c.j >= 0) { const p = spot(e, c); for (const d of [-1, 1]) neon([[p[0] + d * 62, 4], [p[0] + d * 70, HIGH * .5], [p[0] + d * 78, HIGH - 14]], .6, CY, al * .4); }
  if (id === 'mrLv3Air') { const G0 = e.mv.mrsG, t = c.first; if (c.pre > .5) gate((G0 && G0.ax != null ? (G0.ax - e.f.x) * e.d + 20 : 40), 150, clamp((c.pre - .5) * 1.4, 0, .7) * clamp((t + 12 - c.mf) / 8, 0, 1), fr); if (G0 && G0.ex != null) gate((G0.ex - e.f.x) * e.d, 190, clamp((t + 26 - c.mf) / 10, 0, 1), fr);
    if (c.j >= 0) { const X = clamp(c.T, 70, 340); gate(X + 112, FY, al * (c.j >= 3 ? 1 : .8), fr); gate(X - 150, FY, al * clamp(c.j / 3, 0, 1) * .8, fr); } }
  if (c.j === c.G.length - 1 && (id === 'mrLv3' || id === 'mrLv3Air') && !c.miss && !c.blk && e.hit > 0 && e.hit <= 3) { const f = e.f; if (f.mrCm !== e.mv) { f.mrCm = e.mv; f.mrC = 0; } if (f.mrC++ < 3) LT.card(e, Math.min(e.dist, 240), id === 'mrLv3' ? 90 : FY, '#2a1140'); } }
function supFx(e) { const c = info(e); ({ mrLv2: lv2, mrLv3: lv3, mrLv2Air: a2, mrLv3Air: a3 })[e.id](e, c); }

/* ---------------------------------------------------------------- power-up, win, the quiet sign ---------------------------------------------------------------- */
const P0 = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, hd = 0) => LK.P(t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, { hd });
const COIL = P0(30, 18, 96, -6, 84, 66, -30, -20, -66, 6), COIL2 = P0(38, 30, 116, 14, 104, 78, -40, -26, -76, 8), BURST = P0(-10, -34, -10, -48, -26, 24, 4, -22, -10, -10), PROUD = P0(-7, 108, 150, -40, 46, 22, 2, -18, -6, -6);
const W_WIND = P0(26, -30, 6, -44, -14, 60, -20, -20, -64, 8), W_HOP = P0(-6, 144, 164, -70, -40, 70, -40, -6, -96, -8), W_LAND = P0(20, 70, 120, 30, 90, 52, -18, -30, -52, 4), W_END = P0(-9, 160, 172, -46, 62, 8, 2, -10, -118, -8);
const P_TOP = [16, 0];
function win(e) { const t = e.st, k = LK.keys([[0, W_LAND], [10, W_WIND], [18, W_WIND], [30, W_HOP], [46, W_HOP], [56, W_LAND], [62, W_LAND], [72, W_END], [170, W_END]], t), q = { ...k }; delete q.hu;
  const lift = t > 18 && t < 54 ? Math.sin((t - 18) / 36 * Math.PI) * 62 : 0; if (t > 74) { q.t += Math.sin(t * .09) * 1.6; q.a1l += Math.sin(t * .09 + 1) * 2.5; } q.hu = hipFor(q) + lift / (e.f.ch.scale || 1); return q; }
function winFx(e) { const t = e.st, J = e.J, fr = e.fr;
  if (t > 16 && t < 52) for (const q of [J.f1, J.f2]) flame(q[0], q[1] - 3, -Math.PI / 2, 40 * Math.sin((t - 16) / 36 * Math.PI), 9, fr);
  if (t >= 16 && t < 30) LT.floor(0, 60, CY, t - 18, 3);
  if (t >= 76 && t < 116) { const h = J.h1, a = t - 76, x = h[0] + 4, y = h[1] + 8; if (a < 12) { const top = mix(y, y + 52, eo(a / 10)); LT.lance(x, mix(y, y + 30, clamp((a - 4) / 8, 0, 1)), x + 3, top, 11, PK, 1, 0); }
    const b = a - 11; if (b >= 0 && b < 26) { const cx = x + 3, cy = y + 52, g = eo(b / 10), f = clamp((b - 9) / 16, 0, 1); for (let i = 0; i < 12; i++) { const an = i / 12 * TAU, r = (i % 2 ? 26 : 38) * g; neon([[cx + Math.cos(an) * r * mix(.1, .8, f), cy + Math.sin(an) * r * mix(.1, .8, f) - f * f * 16], [cx + Math.cos(an) * r * .75, cy + Math.sin(an) * r * .75 - f * 9], [cx + Math.cos(an) * r, cy + Math.sin(an) * r - f * 16]], 1.3 * (1 - f) + .2, i % 2 ? CY : PK, 1 - f); } if (b < 3) LT.star4(cx, cy, 26, 0, PK.core, .12); } }
  if (t > 60) { const k = eo((t - 60) / 16), a = t * .045; drone(mix(-120, -44, k) + Math.sin(a) * 5, mix(230, 128, k) + Math.sin(a * 2) * 6, .9, 1, fr); }
  if (t > 116) LT.star4(J.h1[0] + 4, J.h1[1] + 9, 5 + 3 * Math.sin(t * .14), t * .02, PK.core, .12); }
function powPose(e, p) { const t = e.f.mf, q = LK.keys([[0, p], [8, COIL], [26, COIL2], [44, COIL2], [50, BURST], [56, PROUD], [66, PROUD], [70, p]], t), r = { ...q }; delete r.hu; if (t > 49) r.hu = hipFor(r) + 14 * clamp(1 - Math.abs(t - 56) / 9, 0, 1); return r; }
function powFx(e) { const t = e.f.mf, J = e.J, fr = e.fr, h = [(J.h1[0] + J.h2[0]) / 2, (J.h1[1] + J.h2[1]) / 2];
  if (t < 48) { const w = clamp(t / 40, 0, 1); for (let i = 0; i < 6; i++) { const u = (t * .045 + i / 6) % 1, sx = (i % 2 ? 1 : -1) * (46 + i * 13), pt = v => [mix(sx, h[0], ei(v)), mix(2 + (i % 3) * 8, h[1], v)]; neon([pt(Math.max(0, u - .26)), pt(Math.max(0, u - .13)), pt(u)], 1.7, i % 2 ? CY : PK, w); }
    const k = eo(t / 30); for (const s of [1, -1]) { const a = t * .13 + (s > 0 ? 0 : Math.PI), r = mix(80, 30, k); drone(h[0] - 6 + Math.cos(a) * r, h[1] - 26 + Math.sin(a) * r * .35 + s * 8, .75, Math.cos(a) > 0 ? -1 : 1, fr, clamp(t / 8, 0, 1)); } LT.glint(h[0] + 8, h[1], 17, PK, w); }
  else { const a = t - 48; LT.floor(0, 104, CY, a, 9); if (a < 14) for (const q of [J.f1, J.f2]) flame(q[0], q[1] - 2, -Math.PI / 2, 66 * (1 - a / 14), 14, fr);
    for (const [d, P] of [[1, PK], [-1, CY]]) for (let i = 0; i < 2; i++) { if (a < 12) { const an = Math.PI / 2 + d * (1.0 + i * .34), r = 20 + a * 8; LT.lance(J.sh[0] + Math.cos(an) * r, J.sh[1] - 12 + Math.sin(an) * r, J.sh[0] + Math.cos(an) * (r + 66 - i * 18), J.sh[1] - 12 + Math.sin(an) * (r + 66 - i * 18), 13 - i * 3, P, 1, clamp(a / 12, 0, 1)); } } } }
/* while Full Boost runs: heel pips and one little drone at her shoulder */
function awake(e) { const J = e.J, fr = e.fr, al = clamp(e.f.kAwake / 40, 0, 1); if (['down', 'getup', 'knock'].includes(e.state)) return;
  for (const q of [J.f1, J.f2]) { flame(q[0] - 5, q[1], Math.PI + .55, 17, 4.6, fr + q[0], al * .9); }
  drone(J.sh[0] - 42 + Math.sin(fr * .05) * 4, J.sh[1] + 22 + Math.sin(fr * .11) * 4, .62, 1, fr, al); }

/* ---------------------------------------------------------------- wiring ---------------------------------------------------------------- */
const coil = (e, p) => { const m = e.mv, B = e.t - e.S; if (!m || e.sup || m.kPower || m.grab || e.S < 6 || m.parryInto) return p; const q = { ...p };
  if (B < 0) { const k = ss(e.t / Math.max(1, e.S - 2)) * clamp(-B / 4, 0, 1); q.t -= 10 * k; q.a2u -= 14 * k; } else if (B < 12) { const k = clamp((B + 1) / 3, 0, 1) * clamp((12 - B) / 7, 0, 1); q.t += 5 * k; q.a2u -= 16 * k; q.a2l -= 10 * k; }
  return q; };
LOOK.mirai = { mute: true, rimW: 1.4,
  pose: (e, p) => { if (e.state === 'win') return win(e);
    const m = e.mv; if (!m) return p; if (m.kPower) return powPose(e, p);
    if (e.id === 'mrLv3') { const H = m.kHits, mf = e.f.mf, k = ss((mf - H[0].su + 9) / 6) * clamp((H.find(h => h.l !== H[0].l).su - 4 - mf) / 4, 0, 1); if (k > 0) { const q = lerpP(p, POSES.mrJetLow, k); delete q.hu; return q; } return p; }
    return coil(e, p); },
  bg: e => { if (e.mv && SUPS.includes(e.id)) return supBg(e); if (e.label === 'Full Boost' || (e.mv && e.mv.kPower)) { const t = e.f.mf; LT.dim(.22 * clamp(t / 12, 0, 1) * clamp((66 - t) / 10, 0, 1)); } },
  fx: e => { if (e.state === 'win') return winFx(e);
    if (e.mv && e.mv.kPower) return powFx(e);
    if (e.mv && SUPS.includes(e.id)) return supFx(e);
    if (e.awake) awake(e);
    const d = e.state === 'dash' || e.state === 'bdash';
    if (d) { const s = e.state === 'dash' ? 1 : -1; flame(e.J.hip[0] - s * 14, e.J.hip[1] + 6, s > 0 ? Math.PI - .12 : .12, 46 * clamp(1 - (e.st - 8) / 8, 0, 1) * clamp((e.st + 2) / 4, 0, 1), 9, e.fr); }
    if (e.state === 'blockstun' && e.st < 7) pane(Math.max(40, e.J.h1[0] + 14), Math.max(14, e.J.h1[1] - 46), e.J.h1[1] + 40, 9, e.fr, 1 - e.st / 7);
    if (!e.mv) return; const l = e.label; if (!normals(e, l)) tech(e, l, e.id); } };

/* her body: the boots, the pack, the spring fist and the rockets stay the game's; its blasters, rings, hearts, balls of wind and big wings do not (the light above takes their place) */
{ const MINE = new Set(['bolt', 'cannon', 'cyclone', 'shield', 'core', 'palms', 'heart', 'updraft', 'baton', 'rod', 'drone', 'prop', 'meteor', 'wings']), base = DRAWERS.mirai;
  DRAWERS.mirai = function (J, C, o) { const f = NF.cur; if (!f || f.key !== 'mirai') return base.apply(this, arguments);
    const A = nfAct(f), X = A ? MR_FX[A.l] : null, hide = X && MINE.has(X.g), k = f.kAwake; if (hide) MR_FX[A.l] = undefined; f.kAwake = 0;
    try { return base.apply(this, arguments); } finally { f.kAwake = k; if (hide) MR_FX[A.l] = X; } }; }
/* the gadgets that fly */
{ const base = pjDraw; pjDraw = function (p) { if (!p.owner || p.owner.key !== 'mirai' || !['mrmissile', 'mrdrone', 'mrtyphoon'].includes(p.type)) return base.apply(this, arguments);
    const t = game.frame, d = Math.sign(p.vx) || 1; ctx.save(); ctx.lineCap = 'round'; ctx.translate(p.x, GROUND - p.y); ctx.scale(d, -1);
    if (p.type === 'mrdrone') { neon([[-46, 3], [-26, 2], [-10, 0]], 2, PK); drone(0, 0, 1.05, 1, t); }
    else if (p.type === 'mrmissile') { ctx.rotate(Math.atan2(-(p.vy || 0), Math.abs(p.vx || 1))); flame(-10, 0, Math.PI, 56, 10, t); LK.blob([[-11, -5], [4, -5], [14, 0], [4, 5], [-11, 5]], '#e4e9fb', '#4a5378', 1.3); LK.poly([[-12, -9], [-5, -4], [-11, -3]], '#ff5f9e'); LK.poly([[-12, 9], [-5, 4], [-11, 3]], '#ff5f9e'); LK.line([[-3, -4.4], [-3, 4.4]], 2.4, '#3fd8ff'); }
    else { const r = (p.r || 30) * 1.05; LT.orbL(0, 0, r * 1.2, CY.halo, .6); ctx.rotate(Math.atan2(-(p.vy || 0), Math.abs(p.vx || 1))); for (let i = 0; i < 3; i++) { const pts = [], a0 = -t * .34 + i * 2.1; for (let s = 0; s <= 14; s++) { const u = s / 14, a = a0 + u * 3.4, R = r * (.14 + .9 * u); pts.push([Math.cos(a) * R - u * u * 9, Math.sin(a) * R]); } stroke(pts, u => r * .2 * Math.sin(Math.PI * clamp(u * .9 + .06, 0, 1)), [[1.2, CY.deep], [.8, i === 1 ? PK.mid : CY.mid], [.28, '#ffffff']]); }
      LT.star4(0, 0, r * .5, t * .2, '#ffffff', .16); for (let i = 0; i < 3; i++) sliver(-r - i * 8, (i - 1) * r * .5, Math.PI, 18, 2.2, CY.mid); }
    ctx.restore(); }; }
/* the game's drones and wire gates inside her air supers, its sunburst, aura, column and win cloud: off for her */
{ const base = drawFighter; drawFighter = function (f) { const q = f && (f.key === 'mirai' ? f : other(f)), m = q && q.key === 'mirai' && q.state === 'attack' && q.move;
    if (!m) return base.apply(this, arguments);
    if (m.id === 'mrLv3Air' && f === q) { const G = m.mrsG; m.mrsG = null; const kk = f.kSupT; f.kSupT = 0; try { return base.apply(this, arguments); } finally { m.mrsG = G; f.kSupT = kk; } }
    if (m.id === 'mrLv2Air' && f !== q) { const hc = q.hitCount; q.hitCount = 99; try { return base.apply(this, arguments); } finally { q.hitCount = hc; } }
    const k = f.kSupT, pw = f === q && m.kPower; if (f === q) f.kSupT = 0; if (pw) m.kPower = false; const tl = typeof TELL_ON === 'undefined' ? null : TELL_ON; if (pw && tl !== null) TELL_ON = false; try { return base.apply(this, arguments); } finally { if (pw && tl !== null) TELL_ON = tl; if (f === q) f.kSupT = k; if (pw) m.kPower = true; } }; }
{ const base = drawSpecSuperBG; drawSpecSuperBG = function () { const F = fighters.filter(f => f.key === 'mirai'), k = F.map(f => f.kSupT); F.forEach(f => f.kSupT = 0); try { return base.apply(this, arguments); } finally { F.forEach((f, i) => f.kSupT = k[i]); } }; }
{ const base = drawAura; drawAura = function () { if (LKF_NOW && LKF_NOW.key === 'mirai') return; return base.apply(this, arguments); }; }
{ const base = drawWinFX; drawWinFX = function (f) { if (f && f.key === 'mirai') return; return base.apply(this, arguments); }; }
{ const base = winFX; winFX = function (f) { if (f && f.key === 'mirai') return; return base.apply(this, arguments); }; }
{ const base = specPowerMove; specPowerMove = function () { const mv = base.apply(this, arguments), of = mv.onFrame; mv.onFrame = function (f) { const n = parts.length, r = of.apply(this, arguments); if (f.key === 'mirai' && parts.length > n) parts.length = n; return r; }; return mv; }; }
/* her throw: the game's painted horseshoe magnets become two thin holo claws */
if (typeof LK_FRONT !== 'undefined') LK_FRONT.mirai = function (J, C, o, L) { if (L.k !== 'throw' || L.held || !L.show || o.lkGhost) return; const s = clamp(L.e / 5, 0, 1); for (const [h, el, P] of [[J.h2, J.e2, PK], [J.h1, J.e1, CY]]) { const u = unit(el, h); for (const d of [1, -1]) neon([along(h, u, 1, d * 4), along(h, u, 9, d * 13 * s), along(h, u, 21 * s, d * 10), along(h, u, 26 * s, d * 3)], 2, P, s); } };
})();
