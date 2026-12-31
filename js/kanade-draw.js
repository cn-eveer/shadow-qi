'use strict';
/* ================= Kanade: how he and his band are drawn (1.8.6) =================
   DRAWERS.kanade = the body and the guitar (its angle comes from the pose table KNX, by the move's own frame). FX = one effect per move: its shape is the instrument's
   (guitar = arcs of sound, drums = cymbals and bursts, bass = things on the floor, piano = keys, voice = rings) and it is as big as the hit box of js/kanade-data.js.
   The band-mates and the stage of the LIVE Concert are drawn BEHIND both fighters (knBack, called with drawGolemBack), the effects in front (knFront, after him).
   Everything here is drawing only: no fight state is changed and no shared random number is used. */
const KND = (() => {
const RAD = Math.PI / 180, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k;
const eo = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3), ei = k => Math.pow(clamp(k, 0, 1), 2), ss = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
let c = null, KC = CHARS.kanade.colors; // (the canvas in use; his colours)
let SIL = null; // a colour while a black silhouette is drawn
const F = col => SIL || col;
const line = (pts, w, col) => { c.strokeStyle = F(col); c.lineWidth = w; c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.stroke(); };
const poly = (pts, col) => { c.fillStyle = F(col); c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
const blob = (pts, col) => { c.fillStyle = F(col); c.beginPath(); const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let s = m(pts[n - 1], pts[0]); c.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); c.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } c.fill(); };
const disc = (x, y, r, col) => { c.fillStyle = F(col); c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); };
const ell = (x, y, a, b, col, w) => { c.beginPath(); c.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, 0, 7); if (w) { c.strokeStyle = F(col); c.lineWidth = w; c.stroke(); } else { c.fillStyle = F(col); c.fill(); } };
const taper = (a, b, wa, wb, col) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; poly([[a[0] + nx * wa, a[1] + ny * wa], [b[0] + nx * wb, b[1] + ny * wb], [b[0] - nx * wb, b[1] - ny * wb], [a[0] - nx * wa, a[1] - ny * wa]], col); disc(a[0], a[1], wa, col); disc(b[0], b[1], wb, col); };
const at = (x, y, r, fn, sx = 1, sy = 1) => { c.save(); c.translate(x, y); c.rotate(r); c.scale(sx, sy); fn(); c.restore(); };
const alpha = (a, fn) => { c.save(); c.globalAlpha *= clamp(a, 0, 1); fn(); c.restore(); };
const off = (a, d, l, s = 0) => [a[0] + d[0] * l + d[1] * s, a[1] + d[1] * l - d[0] * s];
function guitar(live) { // origin = the middle of the body, the neck runs along +x
  line([[8, 0], [62, 0]], 5, '#5a3520'); line([[10, 1], [60, 1]], 1.6, '#e9dcc0');
  poly([[60, -4], [76, -8], [72, 1], [78, 7], [60, 4]], KC.g2);
  blob([[14, 4], [16, 16], [2, 15], [-10, 24], [-26, 20], [-20, 6], [-28, -8], [-20, -22], [-6, -17], [6, -14], [20, -17], [15, -4]], live ? '#7dffe9' : KC.g1);
  blob([[6, 2], [2, 9], [-10, 11], [-16, 2], [-10, -10], [2, -8]], KC.g2); line([[-14, -5], [-14, 6]], 3, '#fff'); disc(-2, 0, 3, KC.gold);
}
/* the hands on the guitar while it hangs on its strap (1.8.6, owner: 'the hand should come from under the neck'): the FAR hand frets, palm below and behind the neck, thumb behind it,
   fingertips curling up over the lower edge onto the strings; the NEAR hand strums, or does what the pose says when it leaves the strings. Only the picture: boxes come from js/kanade-data.js */
const reachTo = (S, T, u, l, low) => { const dx = T[0] - S[0], dy = T[1] - S[1], D = Math.hypot(dx, dy) || 1, d = clamp(D, Math.abs(u - l) + 1, u + l - .5), a = Math.atan2(dy, dx), g = Math.acos(clamp((u * u + d * d - l * l) / (2 * u * d), -1, 1)), E = [a - g, a + g].map(q => [S[0] + Math.cos(q) * u, S[1] + Math.sin(q) * u]), e = low ? (E[0][1] < E[1][1] ? E[0] : E[1]) : (E[0][0] < E[1][0] ? E[0] : E[1]); return [e, [S[0] + Math.cos(a) * d, S[1] + Math.sin(a) * d]]; };
const lp2 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)], len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function hands(J, p, gx, gy, t) {
  const ga = (p.ga == null ? 22 : p.ga) * RAD, on = (d, o) => [gx + Math.cos(ga) * d - Math.sin(ga) * o, gy + Math.sin(ga) * d + Math.cos(ga) * o], rel = q => [(q[0] - gx) * Math.cos(ga) + (q[1] - gy) * Math.sin(ga), (q[1] - gy) * Math.cos(ga) - (q[0] - gx) * Math.sin(ga)];
  const a = rel(J.h1), w = 1 - ss((Math.hypot(a[0] - clamp(a[0], 14, 62), a[1]) - 13) / 12); // 1 = the pose has a hand on the neck
  const act = Math.max(ss((J.h2[1] - J.sh[1] + 4) / 14), ss((J.h2[0] - J.sh[0] - 26) / 14)), b1 = Math.max(ss((J.h1[1] - J.sh[1] + 4) / 14), ss((J.h1[0] - J.sh[0] - 40) / 12)), fr = p.loose ? 0 : 1 - (1 - w) * act * b1; // (both arms busy elsewhere: he lets go of the neck)
  const u = len(J.sh, J.e1), l = len(J.e1, J.h1), fd = 33 + 5 * ss(Math.sin(t * .045) * 2 + .5), S2 = [J.sh[0] + 3, J.sh[1] - 2], F1 = reachTo(S2, on(fd, -6.5), u, l, true);
  const b = rel(J.h2), away = ss((Math.hypot(b[0] - 10, b[1]) - 30) / 16), st = lp2(on(1, 1 + Math.sin(t * .16) * 3.5), J.h2, away), sw = p.loose ? 0 : Math.max(w, act * (1 - b1)), N1 = reachTo(J.sh, st, u, l, false);
  return { on, fd, fr, far: [lp2(J.e2, F1[0], fr), lp2(J.h2, F1[1], fr)], near: [lp2(J.e1, away > .5 ? J.e2 : N1[0], sw), lp2(J.h1, away > .5 ? J.h2 : N1[1], sw)], pick: sw * (1 - away) };
}
function fretHand(H, front) { if (H.fr < .6) return; const { on, fd } = H, sk = KC.skin, dk = '#a8674f';
  if (!front) { line([on(fd - 3, -5), on(fd - 4, 4.6)], 4.6, KC.skin2); return; } // the thumb: up behind the neck, only its tip shows above it
  for (const [w, col] of [[4.6, dk], [3.3, sk]]) for (let i = 0; i < 4; i++) { const d = fd - 6 + i * 4; if (w > 4 || !SIL) line([on(d + 1.6, -7), on(d + .8, -3.4), on(d - .4, 1.4 - (i % 2) * 1.2)], w, col); } }
function body(J, p, KC, sw, live, flat) {
  const D = (a, b) => [b[0] - a[0], b[1] - a[1]];
  const strap = p.gh == null, gx = J.waist[0] + 10, gy = J.waist[1] - 2, H = strap ? hands(J, p, gx, gy, p.t || 0) : null;
  const e2 = H ? H.far[0] : J.e2, h2 = H ? H.far[1] : J.h2, e1 = H ? H.near[0] : J.e1, h1 = H ? H.near[1] : J.h1, up = H && h1[1] > J.sh[1] && (h1[0] < J.head[0] + 16 || h1[1] > J.head[1] - 2);
  // the coat tails, split like a swallow's
  const hb = off(J.hip, J.td, 6, -9);
  blob([hb, [hb[0] - 12 - sw * .3, -16], [-26 - sw, -44], [-34 - sw * 1.2, -58], [-14 - sw * .6, -46], [2, -18]], KC.coat2);
  // back arm
  if (!strap) at(J.h1[0], J.h1[1], p.gh * RAD, () => { const k = flat ? 0 : p.axe || 0; if (k > 0) at(90 - 28 * (1 + .3 * k), 0, Math.PI, () => axe(k)); else at(62, 0, Math.PI, () => guitar(live)); });
  taper(J.sh, e2, 7, 6, KC.coat2); taper(e2, h2, 6, 4.6, KC.coat2); disc(h2[0], h2[1], 5.4, KC.skin2);
  for (const [k, f, col] of [[J.k2, J.f2, KC.trou2], [J.k1, J.f1, KC.trou]]) { taper([0, 2], k, 9.5, 7.5, col); const d = D(k, f), L = Math.hypot(...d), n = [-d[1] / L, d[0] / L]; poly([[k[0] + n[0] * 7, k[1] + n[1] * 7], [f[0] + n[0] * 12, f[1] + n[1] * 12], [f[0] - n[0] * 12, f[1] - n[1] * 12], [k[0] - n[0] * 7, k[1] - n[1] * 7]], col); line([[k[0] + n[0] * 1, k[1]], [f[0] + n[0] * 2, f[1]]], 1.5, KC.line); poly([[f[0] - 7, f[1] - 4], [f[0] + 15, f[1] - 4], [f[0] + 11, f[1] + 3], [f[0] - 6, f[1] + 6]], KC.boot); }
  // torso: a shirt under an open coat
  const s = J.sh, n = [J.td[1], -J.td[0]];
  poly([[n[0] * 9, n[1] * 9 - 3], [s[0] + n[0] * 13, s[1] + n[1] * 13], [s[0] - n[0] * 14, s[1] - n[1] * 14], [-n[0] * 10, -n[1] * 10 - 3]], KC.coat);
  poly([[n[0] * 8, n[1] * 8], [s[0] + n[0] * 10, s[1] + n[1] * 10], [s[0] + n[0] * 1, s[1] + n[1]], [n[0] * 3, n[1] * 3]], KC.shirt);
  line([[n[0] * 3, n[1] * 3], [s[0] + n[0] * 1, s[1] + n[1]]], 2, KC.line); disc(s[0], s[1], 8, KC.coat);
  if (strap) { line([[s[0] - 6, s[1] + 4], [gx - 14, gy + 4]], 3, '#5a3520'); fretHand(H, false); at(gx, gy, (p.ga == null ? 22 : p.ga) * RAD, () => guitar(live)); fretHand(H, true); }
  if (up) nearArm(); // (a raised arm goes behind his head, never over his face)
  // head
  const h = J.head; line([s, h], 8, KC.skin2);
  at(h[0], h[1], -J.ha, () => {
    for (const [x, y, X, Y] of [[-6, 10, -34, 20], [-10, 5, -42, 7], [-10, -1, -40, -8], [-8, -6, -32, -22]]) { const e = [X - sw * .7, Y - sw * .15]; poly([[x + 4, y + 8], e, [x + 4, y - 7]], KC.hair2); poly([[mix(x, e[0], .62), mix(y, e[1], .62) + 3], e, [mix(x, e[0], .62), mix(y, e[1], .62) - 3]], KC.line); }
    blob([[9, 9], [12, 0], [9, -9], [1, -12], [-8, -8], [-10, 3], [-5, 11]], KC.skin); poly([[11, 2], [15, -2], [11, -3]], KC.skin);
    if (!flat) { p.shut ? line([[5, 0], [10, 1]], 1.8, '#3a2618') : (disc(7.5, 1, 1.9, '#12343a')); line([[3, 5], [11, 5]], 1.6, '#c9b48d'); line([[6, -6], [10, -6]], 1.4, '#a8674f'); }
poly([[10, 5], [13, 9], [8, 13], [12, 20], [2, 17], [-1, 25], [-8, 17], [-18, 21], [-14, 10], [-20, 5], [-13, 0], [-15, -8], [-8, -4], [-6, 5], [2, 8]], KC.hair); poly([[-1, 13], [9, 13], [17, 3], [8, 7], [4, 5]], KC.hair); disc(-9, -8, 2.2, KC.gold);
  });
  if (!up) nearArm();
  function nearArm() { taper(J.sh, e1, 7.5, 6, KC.coat); taper(e1, h1, 6, 5, KC.coat); line([e1, h1], 1.5, KC.line); const L = len(e1, h1) || 1, d = [(h1[0] - e1[0]) / L, (h1[1] - e1[1]) / L]; disc(h1[0], h1[1], 5.2, KC.skin);
    if (H && H.pick > .6) { poly([off(h1, d, 3, 2), off(h1, d, 11, -1), off(h1, d, 3, -5)], KC.gold); line([off(h1, d, 0, 1), off(h1, d, 6, -1)], 3.4, KC.skin); } }
}
const COL = { guitar: '#2fe6cf', drums: '#ff9a3d', bass: '#5b8cff', piano: '#fff7e6', voice: '#ff8fc7' };
const arcW = (x, y, r, col, w = 6, a0 = -1, a1 = 1) => { for (const [k, q] of [[1, w * 2.2], [.45, w]]) alpha(k === 1 ? .28 : 1, () => { c.strokeStyle = F(k === 1 ? col : '#fff'); c.lineWidth = q; c.beginPath(); c.arc(x, y, Math.max(1, r), a0, a1); c.stroke(); }); c.strokeStyle = F(col); c.lineWidth = w * .5; c.beginPath(); c.arc(x, y, Math.max(1, r) + w * .7, a0, a1); c.stroke(); };
const wave = (x0, x1, h, t, col) => { const top = (z, p) => { const r = []; for (let i = 0; i <= 18; i++) { const k = i / 18, e = Math.sin(k * Math.PI) ** .5; r.push([mix(x0, x1, k), 3 + h * z * e * (.72 + .28 * Math.sin(k * 16 - t * .7 + p))]); } return r; }; const lay = (z, p, q, a) => alpha(a, () => poly([...top(z, p), [x1, 0], [x0, 0]], q)); lay(1.25, 1.6, col, .28); lay(1, 0, col, .6); lay(.6, .8, '#c3d5ff', .5); line(top(1, 0).slice(1, -1), 2.4, '#fff'); };
const key = (x, y, h, blk, v = 0) => { const m = blk ? '#1b1626' : '#fff9ee', d = blk ? '#07060c' : '#c9bda4', l = blk ? '#6a5c92' : '#fff'; if (v) alpha(.3, () => { poly([[x - 8, y + h], [x + 8, y + h], [x + 3, y + h + 64], [x - 3, y + h + 64]], blk ? '#8f7bd0' : '#fff3d6'); }); poly([[x - 9, y], [x + 11, y], [x + 11, y + h - 3], [x - 7, y + h - 3]], d); poly([[x - 9, y + 5], [x + 8, y + 5], [x + 8, y + h], [x - 9, y + h]], m); poly([[x - 9, y + 5], [x + 8, y + 5], [x + 8, y], [x - 9, y]], blk ? '#3b3158' : '#e6dac0'); line([[x - 7, y + 9], [x - 7, y + h - 3]], 2, l); };
const note = (x, y, s, col, r = 0) => at(x, y, r, () => { ell(0, 0, 5 * s, 3.8 * s, col); line([[4.4 * s, 1], [4.4 * s, 17 * s]], 2 * s, col); line([[4.4 * s, 17 * s], [11 * s, 12 * s]], 3 * s, col); });
const burst = (x, y, k, col) => { if (k < 0 || k > 1) return; alpha(1 - k, () => { ell(x, y, 14 + 38 * k, 14 + 38 * k, col, 5 * (1 - k) + 1); for (let i = 0; i < 9; i++) { const a = i * .698 + .3, r = 12 + 44 * eo(k); line([[x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6], [x + Math.cos(a) * r, y + Math.sin(a) * r]], 4 * (1 - k) + 1, i % 2 ? '#fff' : col); } }); };
const floorRing = (x, r, col, w = 3) => ell(x, 3, r, r * .17, col, w);
const NIL = new Proxy(function () {}, { get: () => () => NIL, set: () => true });
let REAL = null, PASS = 1; // pass 0 = only the band (behind the fighters), 1 = only the effects
let GX = 0, GD = 1, KB = true; // KB: the pianist brings the keyboard
function ghost(kind, x, y, k, a, t = 0) { if (a <= 0 || PASS === 1) return; x = (clamp(GX + GD * x, WALL_L - 10, WALL_R + 10) - GX) * GD; const keep = c; c = REAL; ghost1(kind, x, y, k, a, t); c = keep; }
/* the band (1.8.6): four people with real instruments, each in the colour of the instrument (d deep, m cloth, l lit edge, s skin, h hair); k = 0 waiting .. 1 striking */
const BAND = { drums: { d: '#8f4214', m: '#e8822e', l: '#ffd9a6', s: '#f2c79c', h: '#4a1d0a' }, bass: { d: '#243f8c', m: '#466fe0', l: '#c3d5ff', s: '#dfb999', h: '#152457' }, piano: { d: '#5b5270', m: '#f3ead9', l: '#ffffff', s: '#ecc8a6', h: '#3c3350' }, voice: { d: '#9c3266', m: '#f07ab4', l: '#ffd6ea', s: '#f2c5a6', h: '#5f1a42' } };
const limb = (a, e, h, w, col, skin) => { taper(a, e, w, w * .84, col); disc(e[0], e[1], w * .84, col); taper(e, h, w * .84, w * .66, col); if (skin) disc(h[0], h[1], w * .74, skin); };
const leg = (h, k, f, col, boot) => { taper(h, k, 9, 7.4, col); disc(k[0], k[1], 7.4, col); taper(k, [f[0], f[1] + 5], 7.4, 7, col); poly([[f[0] - 7, f[1]], [f[0] + 14, f[1]], [f[0] + 11, f[1] + 7], [f[0] - 6, f[1] + 9]], boot); };
const face = (x, y, q, mouth) => { blob([[x + 9, y + 9], [x + 12, y], [x + 9, y - 9], [x + 1, y - 12], [x - 8, y - 8], [x - 10, y + 3], [x - 5, y + 11]], q.s); poly([[x + 11, y + 2], [x + 15, y - 2], [x + 11, y - 3]], q.s); if (mouth) ell(x + 8.5, y - 6.5, 2, 1.4 + mouth * 2.2, '#6d1f33'); else line([[x + 6, y - 6], [x + 10, y - 5.6]], 1.4, '#a8604a'); };
const eye = (x, y) => { disc(x + 7.5, y + 1, 1.8, '#22182a'); line([[x + 4, y + 5], [x + 11, y + 5.4]], 1.5, '#6b4634'); };
const cym = (x, y, r, tilt) => at(x, y, tilt, () => { ell(0, 0, r, r * .2, '#a8741c'); ell(0, 1.2, r * .97, r * .15, '#ffd35a'); ell(-r * .25, 2, r * .5, r * .05, '#fff6cf'); ell(0, 2.6, r * .2, r * .13, '#ffe9a0'); });
const HEAD = {
  drums(x, y, q, k) { face(x, y, q, k * .8); eye(x, y); const b = [[-11, 3], [-27, 7], [-15, 12], [-23, 24], [-8, 18], [-4, 31], [4, 19], [14, 24], [12, 9], [3, 10], [-4, 5], [-8, -7]]; poly(b.map(p => [x + p[0], y + p[1]]), q.h); line([[x - 10, y + 7], [x + 11, y + 9]], 4.5, '#fff1d2'); line([[x - 10, y + 7], [x - 21 - k * 4, y]], 3, '#fff1d2'); },
  bass(x, y, q, k) { face(x, y, q, 0); poly([[x + 1, y + 4], [x + 13, y + 4], [x + 11, y - 2], [x + 4, y - 2]], '#10131f'); line([[x - 9, y + 3], [x + 3, y + 3]], 1.6, '#10131f');     blob([[x - 11, y + 9], [x - 14, y - 8], [x - 17, y - 22], [x - 6, y - 16], [x - 5, y + 2]], q.h); poly([[x - 17, y + 8], [x + 19, y + 7], [x + 18, y + 10], [x + 10, y + 11], [x + 8, y + 22], [x - 9, y + 22], [x - 11, y + 11], [x - 17, y + 11]], q.h); line([[x - 10, y + 12.5], [x + 9, y + 12.5]], 3, q.l); },
  piano(x, y, q, k) { face(x, y, q, 0); eye(x, y); ell(x + 7, y + 1, 4.4, 4, '#4a4060', 1.3); line([[x - 8, y + 2], [x + 3, y + 1.5]], 1.2, '#4a4060');     blob([[x + 12, y + 9], [x + 7, y + 16], [x - 6, y + 16], [x - 13, y + 6], [x - 11, y - 6], [x - 6, y - 1], [x - 2, y + 7]], q.h); blob([[x - 11, y + 7], [x - 22, y + 5 + k * 9], [x - 30, y - 12 + k * 14], [x - 19, y - 5 + k * 7], [x - 10, y + 1]], q.h); },
  voiceBack(x, y, q, k, sw = 0) { blob([[x - 4, y + 12], [x - 17, y + 2], [x - 24 - sw, y - 24], [x - 34 - sw * 1.4 - k * 8, y - 52], [x - 18 - sw, y - 46], [x - 6, y - 24], [x - 2, y]], q.h); },
  voice(x, y, q, k) { face(x, y, q, .35 + k * .65); eye(x, y); blob([[x + 13, y + 6], [x + 8, y + 16], [x - 6, y + 16], [x - 13, y + 5], [x - 12, y - 11], [x - 6, y - 3], [x + 1, y + 9]], q.h); disc(x - 6, y - 8, 2, '#ffe9a0'); } };
const MATE = {
  drums(q, k, t) { const b = Math.sin(t * .35) * 1.4; // stool, floor tom, player, then the kit in front of him
    line([[-24, 0], [-14, 40], [-4, 0]], 3, '#5d6470'); blob([[-28, 38], [-28, 46], [0, 46], [0, 38]], '#2a2f3a'); line([[-50, 0], [-50, 72]], 2.5, '#8d95a3'); cym(-50, 74 - k * 3, 20, -.08 + k * .16);
    leg([-12, 50], [16, 52], [18, 0], q.d, '#241a1c'); const sh = [-8, 96 + b], hd = [1, 119 + b];
    for (const [s0, w] of [[1, q.d]]) { const u = (128 - 104 * k - 10) * RAD, e = [sh[0] + 6 + Math.cos(u) * 22, sh[1] - 5 + Math.sin(u) * 20], h = [e[0] + Math.cos(u - .25) * 20, e[1] + Math.sin(u - .25) * 18]; limb([sh[0] + 6, sh[1] - 4], e, h, 6.4, w, q.s); line([h, [h[0] + Math.cos(u - .5) * 34, h[1] + Math.sin(u - .5) * 32]], 3.2, '#fff1d2'); }
    poly([[-23, 46], [-24, 90 + b], [-15, 100 + b], [3, 99 + b], [8, 88 + b], [2, 46]], q.m); poly([[-23, 46], [-24, 90 + b], [-15, 100 + b], [-12, 46]], q.d); poly([[-3, 99 + b], [3, 99 + b], [3, 74], [-1, 80]], '#fff1d2'); line([[-6, 100 + b], [0, 110 + b]], 8, q.s);
    HEAD.drums(hd[0], hd[1], q, k);
    { const u = (138 - 112 * k) * RAD, e = [sh[0] + Math.cos(u) * 22, sh[1] - 6 + Math.sin(u) * 20], h = [e[0] + Math.cos(u - .3) * 20, e[1] + Math.sin(u - .3) * 18]; limb([sh[0], sh[1] - 5], e, h, 6.8, q.m, q.s); line([h, [h[0] + Math.cos(u - .55) * 35, h[1] + Math.sin(u - .55) * 33]], 3.4, '#fff1d2'); }
    line([[58, 0], [50, 98]], 2.8, '#8d95a3'); cym(50, 100 - k * 4, 25, .16 - k * .34); // the crash
    poly([[8, 58], [10, 74], [40, 72], [38, 55]], q.m); poly([[8, 58], [10, 74], [17, 73.5], [15, 57]], q.d); ell(25, 73, 15.5, 3.2, '#fff6e2'); // the tom
    const r = 27 + k * 1.2; disc(24, 27, r + 2.5, '#3a1c0c'); disc(24, 27, r, q.m); disc(24, 27, r - 5, '#fff1d8'); disc(24, 27, r - 5, 'rgba(232,130,46,.18)'); star(24, 27, 13, q.m); for (let i = 0; i < 6; i++) { const a = i * 1.047 + .5; line([[24 + Math.cos(a) * (r - 3), 27 + Math.sin(a) * (r - 3)], [24 + Math.cos(a) * (r + 3), 27 + Math.sin(a) * (r + 3)]], 3, '#ffe2b0'); } },
  bass(q, k, t) { const b = Math.sin(t * .3) * 1.2 - k * 5, sh = [-1 + k * 3, 97 + b], hd = [8 + k * 4, 118 + b];
    leg([-3, 60 + b], [-16, 32], [-26, 0], q.d, '#111a33'); leg([4, 60 + b], [16, 34], [20, 0], q.m, '#111a33');
    blob([[-12, 56 + b], [-22, 40], [-27, 26], [-10, 34], [0, 54 + b]], q.d); limb([sh[0] + 7, sh[1] - 5], [30, 78 + b], [55, 80 + b - k * 22], 6, q.d, q.s);
    poly([[-13, 55 + b], [-16, 90 + b], [-8, 102 + b], [9, 101 + b], [14, 88 + b], [11, 55 + b]], q.m); poly([[-13, 55 + b], [-16, 90 + b], [-8, 102 + b], [-3, 55 + b]], q.d); poly([[3, 101 + b], [9, 101 + b], [9, 60 + b], [5, 60 + b]], '#e9f0ff'); line([[sh[0], sh[1] + 3], [hd[0] - 3, hd[1] - 8]], 8, q.s);
    HEAD.bass(hd[0], hd[1], q, k);
    line([[-13, 92 + b], [12, 66 + b]], 3.4, '#10183a'); at(4, 64 + b, .46 - k * .52, () => { blob([[-32, -7], [-31, 11], [-16, 17], [-8, 11], [2, 14], [13, 19], [17, 12], [10, 6], [10, -5], [15, -13], [5, -17], [-8, -11], [-22, -17]], '#eef3ff'); blob([[-30, -6], [-20, -14], [-8, -10], [4, -14], [6, -7], [-10, -3], [-26, 0]], '#9db4ee'); poly([[-4, 8], [8, 8], [4, -8], [-6, -7]], '#1a2550'); poly([[6, 3.4], [86, 2.6], [86, -2.6], [6, -3.4]], '#5a3520'); for (let i = 0; i < 7; i++) line([[18 + i * 9.5, 3], [18 + i * 9.5, -3]], 1, '#d9c39a'); for (const y of [-1.5, 1.2]) line([[-20, y], [90, y * .8]], .8, '#fff'); poly([[84, -4], [103, -6], [106, 3], [88, 5]], '#eef3ff'); for (const x of [90, 96, 102]) disc(x, 7, 2, '#c9d3ea'); for (const [w, col] of [[4.4, '#8d5638'], [3.1, q.s]]) for (let i = 0; i < 4; i++) line([[46 + i * 3.9, -7.5], [45 + i * 3.9, -3], [43.8 + i * 3.9, .8 + (i % 2)]], w, col); });
    limb([sh[0] - 5, sh[1] - 5], [-22, 76 + b], [-2 + Math.sin(t * 1.3) * 3, 63 + b], 6.8, q.m, q.s); },
  piano(q, k, t) { const b = Math.sin(t * .25) * 1.2, ln = k * 5, sh = [1 + ln, 98 + b - k * 2], hd = [11 + ln * 1.6, 119 + b - k * 5], y = 62;
    leg([-3, 60], [-8, 32], [-18, 0], q.d, '#2a2436'); leg([3, 60], [10, 32], [6, 0], '#7a7092', '#2a2436');
    limb([sh[0] + 6, sh[1] - 5], [28, 84 + 10 * (1 - k)], [56, y + 9 + 24 * (1 - k)], 6, '#cfc4b2', q.s);
    blob([[-9, 60], [-20, 44], [-24, 30], [-12, 36], [2, 58]], q.m); poly([[-12, 57], [-14 + ln, 91 + b], [-6 + ln, 103 + b], [10 + ln, 102 + b], [15 + ln, 90 + b], [11, 57]], q.m); poly([[-12, 57], [-14 + ln, 91 + b], [-6 + ln, 103 + b], [-3, 57]], '#cfc4b2'); poly([[6 + ln, 102 + b], [12 + ln, 98 + b], [11, 62], [6, 70]], '#4a4060'); poly([[6 + ln, 100 + b], [12 + ln, 103 + b], [12 + ln, 95 + b]], '#d8415a');
    line([[sh[0] + 1, sh[1] + 3], [hd[0] - 3, hd[1] - 8]], 8, q.s); HEAD.piano(hd[0], hd[1], q, k);
    if (KB) { for (const [x0, x1] of [[36, 78], [78, 36]]) line([[x0, 0], [x1, y - 9]], 3.4, '#3a3448'); poly([[24, y - 10], [96, y - 10], [96, y + 1], [24, y + 1]], '#1d1928'); poly([[24, y - 10], [96, y - 10], [96, y - 7.5], [24, y - 7.5]], '#d8415a'); poly([[27, y - 2], [94, y - 2], [94, y + 5], [27, y + 5]], '#fffaf0'); for (let i = 0; i < 11; i++) { line([[33 + i * 5.6, y - 2], [33 + i * 5.6, y + 5]], .8, '#a59b88'); if (i % 7 !== 2 && i % 7 !== 6) poly([[31.6 + i * 5.6, y + 1], [34.6 + i * 5.6, y + 1], [34.6 + i * 5.6, y + 5.6], [31.6 + i * 5.6, y + 5.6]], '#17131f'); } }
    limb([sh[0] - 3, sh[1] - 5], [16, 78 + 10 * (1 - k)], [42, y + 8 + 22 * (1 - k)], 6.6, q.m, q.s); },
  voice(q, k, t) { const b = Math.sin(t * .22) * 1.3, sw = Math.sin(t * .16) * 3, sh = [0, 98 + b], hd = [8, 119 + b + k * 1.5];
    HEAD.voiceBack(hd[0], hd[1], q, k, sw);
    leg([3, 58], [7, 30], [10, 0], q.s, q.d); blob([[-9, 66], [-14, 44], [-32 - sw, 6], [-10, 12], [4, 7], [18, 14], [30 + sw, 8], [15, 44], [9, 66]], q.m); blob([[-9, 66], [-14, 44], [-32 - sw, 6], [-14, 11], [-6, 40], [-3, 66]], q.d); line([[-9, 65], [10, 65]], 5, q.d);
    poly([[-9, 64], [-12, 90 + b], [-6, 100 + b], [8, 100 + b], [12, 89 + b], [9, 64]], q.m); poly([[-9, 64], [-12, 90 + b], [-6, 100 + b], [-3, 64]], q.d); line([[sh[0] + 1, sh[1] + 2], [hd[0] - 3, hd[1] - 8]], 7, q.s); disc(3, 95 + b, 2.6, '#ffe9a0');
    HEAD.voice(hd[0], hd[1], q, k);
    line([[31, 0], [28, 104 + b]], 2.8, '#8d95a3'); line([[20, 1.5], [42, 1.5]], 3.4, '#8d95a3'); at(26, 109 + b, .5, () => { line([[-1, -9], [0, 0]], 4.5, '#2a2f3a'); disc(0, 4, 5, '#dfe5ee'); disc(-1, 5, 2, '#fff'); });
    limb([sh[0] + 6, sh[1] - 4], [18, 82 + b], [27, 93 + b], 5.4, q.s, q.s); limb([sh[0] - 5, sh[1] - 4], [-22 - 4 * k, 88 + b + 12 * k], [-34 - 2 * k, 100 + b + 30 * k], 5.4, q.s, q.s); },
};
const star = (x, y, r, col) => { const p = []; for (let i = 0; i < 10; i++) { const a = 1.571 + i * .6283, z = i % 2 ? r * .42 : r; p.push([x + Math.cos(a) * z, y + Math.sin(a) * z]); } poly(p, col); };
function ghost1(kind, x, y, k, a, t) { const q = BAND[kind], M = MATE[kind], col = COL[kind], z = .94; alpha(a, () => at(x, y, 0, () => {
  { const g = c.createLinearGradient(0, 430, 0, 0); g.addColorStop(0, col + '00'); g.addColorStop(.35, col + '40'); g.addColorStop(1, col + '1c'); poly([[-10, 430], [20, 430], [68, 0], [-58, 0]], g); } // the spotlight on whoever plays
  if (y > 14) { ell(6, -4, 62, 7, 'rgba(12,10,24,.75)'); ell(6, -2, 62, 6, col, 2.4); } else ell(6, 1, 58, 5, 'rgba(8,6,18,.5)'); // in the air each has a small stage
  c.scale(z, z); SIL = q.l; at(-1.7, 1.6, 0, () => M(q, k, t)); SIL = null; M(q, k, t); })); }
const gA = (e, lead = 6) => Math.min(clamp((e.t - 1) / lead, 0, 1), clamp((e.m.su + e.m.ac + 9 - e.t) / 9, 0, 1)); // a band-mate is there by frame 3 and gone after the blow
const gK = e => e.t < e.m.su ? ei((e.t - e.m.su + 5) / 5) : 1;
const FX = {
  knU(e) { if (e.on) arcW(e.x + 46, 74, 42 + 22 * e.q, COL.guitar, 7 * (1 - e.q * .6), -1.1, 1); },
  knI(e) { const L = e.form ? 1.25 : 1; if (e.t >= e.m.su && e.t < e.m.su + e.m.ac + 4) for (let i = 0; i < 3; i++) arcW(e.x + (62 + i * 48 + e.q * 26) * L - 30, 76, 34 + i * 7, COL.guitar, 6 - i, -.75, .75); },
  knJ(e) { ghost('bass', e.x - 62, 0, gK(e), gA(e, 5), e.t); if (e.on) { const x1 = e.x0 + mix(70, e.form ? 212 : 172, eo(e.q * 2)); const pts = []; for (let x = e.x0 + 20; x <= x1; x += 6) pts.push([x, 12 + Math.sin((x - e.x0) * .12 - e.t) * 9 * Math.sin((x - e.x0 - 20) / (x1 - e.x0 - 20 + .1) * 3.14)]); if (pts.length > 1) { alpha(.35, () => line(pts, 16, COL.bass)); line(pts, 5, '#fff'); } } },
  knK(e) { ghost('drums', e.x + 24, 0, gK(e), gA(e), e.t); const fz = e.form ? 1.22 : 1, x = e.x + 128 * fz; if (e.t > 3 && e.t < e.m.su + e.m.ac + 6) at(x, 128, e.on ? Math.sin(e.t * 1.6) * .22 : -.14, () => { ell(0, 0, 36, 8, '#ffd35a'); ell(0, 2, 12, 4, '#fff1b8'); }); if (e.on) { alpha(1 - e.q, () => { ell(x, 128, 40 + 22 * e.q, 12 + 12 * e.q, COL.drums, 5); }); } },
  kndU(e) { ghost('bass', e.x - 58, 0, gK(e), gA(e, 5) * .9, e.t); if (e.on) { arcW(e.x + 50, 20, 26 + 16 * e.q, COL.bass, 5, -.8, .8); } },
  kndI(e) { ghost('drums', e.x + 34, 0, 1 - gK(e), gA(e), e.t); act(e, 'kndI'); },
  kndJ(e) { ghost('bass', e.x - 58, 0, gK(e), gA(e, 5) * .9, e.t); if (e.on) for (let i = 0; i < 3; i++) if (e.q * 4 > i * .7) { const h = 26 * Math.sin(clamp(e.q * 4 - i * .7, 0, 1) * 3.14 * .8 + .5); blob([[e.x0 + 34 + i * 36, 0], [e.x0 + 44 + i * 36, h + 8], [e.x0 + 62 + i * 36, h + 8], [e.x0 + 72 + i * 36, 0]], COL.bass); } },
  kndK(e) { ghost('bass', e.x - 66, 0, gK(e), gA(e), e.t); if (e.on) { const r = mix(40, 90, eo(e.q)); alpha(1 - e.q * .5, () => { for (let i = 0; i < 9; i++) { const x = e.x0 + 40 + i * 18, h = 34 * Math.abs(Math.sin(i * 1.3 + e.t * .55)); poly([[x - 7, 0], [x + 7, 0], [x + 7, h + 6], [x - 7, h + 6]], i % 2 ? COL.bass : '#a9c3ff'); } }); floorRing(e.x0 + 112, r, '#fff', 3); } },
  knWave(e) { act(e, 'knWave'); },
  knLid(e) { KB = false; ghost('piano', e.x - 26, 0, gK(e), gA(e), e.t); KB = true; act(e, 'knLid'); },
  knSlide(e) { if (e.t < e.m.su) ghost('bass', e.x0 - 62, 0, 1, clamp(e.t / 5, 0, .9), e.t); act(e, 'knSlide'); },
  knRoll(e) { const s = e.t < 18 ? 0 : e.t < 27 ? (e.t - 18) / 5 : e.t < 37 ? (e.t - 27) / 5 : 1 - (e.t - 37) / 4; ghost('drums', e.x - 74, 0, clamp(s, 0, 1), gA(e), e.t); act(e, 'knRoll'); },
  knSing(e) { ghost('voice', e.x + 30, 0, gK(e), gA(e), e.t); act(e, 'knSing'); },
  knDrop(e) { ghost('piano', e.x - 52, 0, gK(e), gA(e), e.t); act(e, 'knDrop'); },
  knRest(e) { act(e, 'knRest'); },
  knSmash(e) { act(e, 'knSmash'); },
  knaU(e) { if (e.on) arcW(e.x + 40, e.y + 30, 40 + 16 * e.q, COL.guitar, 6, -1.4, .3); },
  knaI(e) { if (e.on) for (let i = 0; i < 3; i++) arcW(e.x + 34 + i * 26 + e.q * 14, e.y + 34 - i * 26, 26 + i * 6, COL.guitar, 5, -1.4, .1); },
  knaJ(e) { if (e.on) for (let i = 0; i < 3; i++) ell(e.x + 12, e.y - 8 - i * 20 - e.q * 12, 30 + i * 9, 8, i ? COL.bass : '#fff', 4); },
  knaK(e) { if (e.on) arcW(e.x + 20, e.y + 46, 84, COL.guitar, 8 * (1 - e.q) + 1, -1.2, .8 - e.q); },
  knRain(e) { ghost('piano', e.x - 44, e.y, gK(e), gA(e), e.t); if (e.t > 5 && e.t < e.m.su + 18) for (let i = 0; i < 4; i++) key(e.x0 + 50 + i * 34, e.t < e.m.su ? e.y + 70 + i * 8 : Math.max(0, e.y + 60 - (e.t - e.m.su) * 17 - i * 6), 54, i % 2); },
  knTom(e) { ghost('drums', e.x + 28, e.y - 6, e.t < 16 ? 0 : e.t < 24 ? 1 : 1 - (e.t - 24) / 4, gA(e), e.t); for (const h of [16, 24]) burst(e.x + 72, e.y + 74, (e.t - h) / 10, COL.drums); },
  knStage(e) { if (e.on) for (const s of [-1, 1]) wave(e.x + s * 14, e.x + s * (40 + 80 * e.q), 34 * (1 - e.q * .5), e.t, COL.bass); },
  knLv2(e) { if (e.t >= e.m.su - 2) alpha(.2, () => poly([[e.x - 20, 400], [e.x + 20, 400], [e.x + 90, 0], [e.x - 90, 0]], '#fff')); const far = e.miss ? Math.max(90, e.aim - 40) : clamp(e.aim - 40, 200, 380); KN.knLv2.hits.forEach((h, i) => { const q = (e.t - h) / 16; if (q >= 0 && q < 1) { const big = i === 9; alpha(1 - q, () => { for (let j = 0; j < (big ? 5 : 2); j++) at(e.x + 40 + Math.min(1, q * (i ? 2.4 : 4)) * far + j * 26, 118, 0, () => arcW(0, 0, (big ? 60 : 32) + j * 6, i % 2 ? '#fff' : COL.guitar, big ? 10 : 6, -1, 1), 1, big ? .45 : .7); }); } }); }, // (all at head height: a crouch is under it)
  knLv3(e) { const X = e.miss ? e.aim : clamp(e.aim, e.x0 + 175, e.x0 + 400), b = (k, t0, t1) => Math.min(clamp((e.t - t0) / 5, 0, 1), clamp((t1 - e.t) / 7, 0, 1)), all = e.t > 184 ? clamp((e.t - 184) / 8, 0, 1) * clamp((262 - e.t) / 14, 0, 1) : 0, hit = t0 => clamp(1 - Math.abs(e.t - t0) / 7, 0, 1);
      ghost('drums', e.x - (all ? 128 : 84), 0, Math.max(hit(18), hit(34), hit(44), hit(54), hit(210)), Math.max(b('', 16, 62), all), e.t); ghost('bass', e.x - (all ? 62 : 84), 0, Math.max(hit(72), hit(84), hit(96), hit(210)), Math.max(b('', 60, 104), all), e.t); ghost('piano', all ? e.x + 66 : e.x - 96, 0, Math.max(hit(120), hit(132), hit(144), hit(210)), Math.max(b('', 104, 154), all), e.t); ghost('voice', e.x - (all ? 200 : 78), 0, Math.max(hit(166), hit(210)), Math.max(b('', 152, 184), all), e.t);
      { const q = (e.t - 18) / 14; if (q >= 0 && q < 1) alpha(1 - q * q, () => wave(e.x + 30, e.x + Math.max(120, X + 60) * eo(q * 3), 30, e.t, COL.bass)); } for (const h of [18, 34, 44, 54]) burst(X, h === 18 ? 30 : 118, (e.t - h) / 14, COL.drums); for (const h of [72, 84, 96]) { const q = (e.t - h) / 12; if (q >= 0 && q < 1) wave(e.x + 60, e.x + 90 + 150 * q, 44 * (1 - q * .4), e.t, COL.bass); } for (const [i, h] of [120, 132, 144].entries()) { const y = e.t < h ? 300 - ei((e.t - h + 9) / 9) * 220 : Math.max(0, 80 - (e.t - h) * 20); if (e.t > h - 9 && e.t < h + 10) for (let j = 0; j < 3; j++) key(X - 24 + j * 20 + (i - 1) * 8, y, 66, j % 2, e.t < h + 3); } if (e.t >= 160 && e.t < 182) ell(e.x + 80 + (e.t - 160) * 6, 80, 20, 50, COL.voice, 8);
      if (e.t >= 210 && e.t < 240) { const q = (e.t - 210) / 30; ['drums', 'bass', 'guitar', 'piano', 'voice'].forEach((w, i) => alpha(1 - q, () => arcW(e.x + 20, 80, 60 + q * 260 - i * 20, COL[w], 13, -.9, .9))); } },
gd(e) { if (e.t < 1 || e.t > 36) return; const A = Math.min(1, e.t / 3) * clamp((38 - e.t) / 6, 0, 1), x = e.x + 42, w = Math.sin(e.t * .9) * 1.5, b = 1 + .16 * Math.sin(e.t * 1.3); // (the rolling amp: a speaker cabinet on wheels, his shoulder behind it)
    alpha(A, () => { for (const q of [8, 44]) { disc(x + q, 6, 6, '#0b0d12'); disc(x + q, 6, 2.4, '#c9d3dc'); } blob([[x - 2, 11 + w], [x - 2, 86 + w], [x + 54, 86 + w], [x + 54, 11 + w]], '#11151d'); poly([[x + 4, 17 + w], [x + 4, 80 + w], [x + 48, 80 + w], [x + 48, 17 + w]], '#1f2733');
      for (const [y, r] of [[35, 15], [65, 11]]) { disc(x + 26, y + w, r, '#0b0d12'); ell(x + 26, y + w, r * b, r * b, COL.guitar, 3); disc(x + 26, y + w, r * .38 * b, COL.guitar); } line([[x + 2, 89 + w], [x + 50, 89 + w]], 4, COL.guitar); });
    for (let i = 0; i < 3; i++) alpha(A * (.7 - i * .2), () => arcW(x + 50 + ((e.t * 3 + i * 9) % 27), 56, 30 + i * 7, COL.guitar, 4, -.8, .8)); for (let i = 0; i < 4; i++) alpha(A * .5, () => line([[e.x - 40 - i * 9, 20 + i * 22], [e.x - 74 - i * 9, 20 + i * 22]], 3, i % 2 ? '#fff' : COL.guitar)); },
  grab(e) { if (e.t > 2 && e.t < 24) for (let i = 0; i < 2; i++) alpha(.8, () => note(e.x + 34 + i * 16, 118 + 8 * Math.sin(e.t * .5 + i * 2), .9, COL.voice)); },
  pw(e) { if (e.t > 30) burst(e.x, 90, (e.t - 34) / 20, COL.guitar); },
};

/* the supers in the air (1.8.6): Sky Solo = he hangs on one long solo, every note runs out below him; Rooftop Concert = drums, bass, keys and voice from above, then the last chord */
FX.knLv2Air = e => { const M = e.mark == null ? 175 : e.mark, y0 = e.y + 50, an = Math.atan2(14 - y0, M - 16); KN.knLv2Air.hits.forEach((h, i) => { const q = (e.t - h + 7) / 18; /* (a note leaves the strings before its blow and is on the mark when it lands) */ if (q < 0 || q > 1) return; const big = i === 7, k = eo(q * 2.2), r = big ? 56 : 34; alpha(q < .55 ? 1 : (1 - q) / .45, () => { for (let j = 0; j < (big ? 4 : 2); j++) at(mix(16, M, k), mix(y0, 14, k), an, () => arcW(-r - j * 20, 0, r + j * 6, i % 2 ? '#fff' : COL.guitar, big ? 9 : 6, -1, 1)); floorRing(M, 14 + (big ? 70 : 44) * eo(q), i % 2 ? '#fff' : COL.guitar, 4 * (1 - q) + 1); }); }); }; // (every note comes down on the mark)
FX.knLv3Air = e => { const b = (t0, t1) => Math.min(clamp((e.t - t0) / 5, 0, 1), clamp((t1 - e.t) / 7, 0, 1)), all = e.t > 124 ? clamp((e.t - 124) / 8, 0, 1) * clamp((176 - e.t) / 14, 0, 1) : 0, hit = t0 => clamp(1 - Math.abs(e.t - t0) / 6, 0, 1);
  ghost('drums', e.x - 70, e.y - 10, Math.max(hit(16), hit(28), hit(40), hit(146)), Math.max(b(14, 46), all), e.t); ghost('bass', e.x - 116, e.y - 10, Math.max(hit(54), hit(66), hit(78), hit(146)), Math.max(b(44, 86), all), e.t); ghost('piano', all ? e.x + 66 : e.x - 100, e.y - 10, Math.max(hit(92), hit(104), hit(146)), Math.max(b(82, 112), all), e.t); ghost('voice', e.x - (all ? 196 : 84), e.y - 10, Math.max(hit(118), hit(146)), Math.max(b(108, 126), all), e.t);
  { const q = (e.t - 16) / 14; if (q >= 0 && q < 1) alpha(1 - q * q, () => wave(e.x + 30, e.x + Math.max(120, (e.miss ? e.aim : 150) + 60) * eo(q * 3), 30, e.t, COL.bass)); } // (the opening blow runs low)
  c.save(); if (e.miss) c.translate(e.aim - 120, 0);
  for (const h of [16, 28, 40]) burst(e.x + 120, e.y + 10, (e.t - h) / 13, COL.drums);
  for (const h of [54, 66, 78]) { const q = (e.t - h) / 12; if (q >= 0 && q < 1) for (let i = 0; i < 3; i++) alpha(1 - q, () => ell(e.x + 110, e.y - 20 - i * 26 - q * 20, 70 + i * 24, 13, i ? COL.bass : '#fff', 5)); }
  for (const h of [92, 104]) if (e.t > h - 8 && e.t < h + 10) for (let j = 0; j < 5; j++) key(e.x + 40 + j * 46, Math.max(0, e.y + 130 - ei((e.t - h + 8) / 9) * 190 - j * 5), 58, j % 2);
  { const q = (e.t - 118) / 16; if (q >= 0 && q < 1) alpha(1 - q, () => ell(e.x + 40 + q * 220, e.y, 26, 90, COL.voice, 8)); }
  { const q = (e.t - 146) / 28; if (q >= 0 && q < 1) ['drums', 'bass', 'guitar', 'piano', 'voice'].forEach((w, i) => alpha(1 - q, () => arcW(e.x + 10, e.y + 10, 50 + q * 240 - i * 18, COL[w], 12, -1.4, .7))); } c.restore(); };
/* ---- his ground specials: SOUND MADE SOLID, the instruments themselves strike (1.8.8). Drawing only. ACT[id] = { back(e) behind both fighters, front(e) only the striking part in front }.
   e.dist = gap to the opponent, e.hit = frames since the blow landed (0 = not). SP (js/looks/spec/kit.js) loads later but is there at draw time. ---- */
let MTS = null;
const MT = () => MTS || (MTS = { brass: SP.mat({ rim: '#fff2c2', lit: '#e8b13f', base: '#96621a', hot: '#ffffff', acc: '#ffd35a' }), lac: SP.mat({ rim: '#c9c2ee', lit: '#453d63', base: '#15121d', hot: '#ffffff', acc: '#ff8fc7' }), ivory: SP.mat({ rim: '#ffffff', lit: '#fff8e8', base: '#dccfb0', hot: '#ffffff', acc: '#ffd35a' }),
  wood: SP.mat({ rim: '#ffd6a8', lit: '#b06c3c', base: '#6a3820', hot: '#ffffff', acc: '#ffd35a' }), teal: SP.mat({ rim: '#e2fffa', lit: '#2fe6cf', base: '#0b857c', hot: '#ffffff', acc: '#2fe6cf' }), blue: SP.mat({ rim: '#e4ecff', lit: '#5b8cff', base: '#27409a', hot: '#ffffff', acc: '#5b8cff' }), amber: SP.mat({ rim: '#ffe8c4', lit: '#ff9a3d', base: '#a4501a', hot: '#ffffff', acc: '#ff9a3d' }), pink: SP.mat({ rim: '#ffe6f3', lit: '#ff8fc7', base: '#b83c78', hot: '#ffffff', acc: '#ff8fc7' }) });
const lin = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const sol = (M, pts, o = {}, soft = false) => { const Q = new Path2D(); SP.poly(Q, pts, soft); M.solid(Q, o); };
const rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const oval = (x, y, a, b, n = 14) => { const r = []; for (let i = 0; i < n; i++) { const q = i / n * 6.2832; r.push([x + Math.cos(q) * a, y + Math.sin(q) * b]); } return r; };
const brass = (x, y, r) => { disc(x, y, r, '#8a5a17'); disc(x, y, r * .78, '#e8b13f'); disc(x - r * .25, y + r * .25, r * .3, '#fff2c2'); };
const outK = e => lin(e.t, e.m.su + e.m.ac, e.m.su + e.m.ac + e.m.rc - 1); // 0 .. 1 over the recovery
const up = (e, a, b) => eo(lin(e.t, a, b));
const hitAt = (e, M, x, y, ang, seed, sz) => { if (e.hit > 0) M.hit(x, y, e.hit - 1, ang, seed, sz); };
/* a speaker: brass surround, black cone, dome that punches out by k */
const speaker = (x, y, r, k) => { ell(x, y, r * .66, r, '#96621a'); ell(x + .6, y + .6, r * .58, r * .9, '#ffd35a'); ell(x + 1, y, r * .5, r * .8, '#15121d'); const d = r * (.1 + .75 * k); poly([[x + 1, y + r * .55], [x + 1 + d, y + r * .28], [x + 1 + d, y - r * .28], [x + 1, y - r * .55]], '#453d63'); ell(x + 1 + d, y, r * .16, r * .3, '#2fe6cf'); ell(x + d, y + r * .08, r * .05, r * .1, '#e2fffa'); };
const ACT = {
  knWave: { // the amp stack: its cones punch out one after another, the last one throws the wave
    back(e) { const m = MT(), su = e.m.su, sink = 1 - up(e, 0, 6) + ei(outK(e)); SP.above(() => { ctx.save(); ctx.translate(0, -sink * 170);
      for (const [y0, i] of [[2, 0], [72, 1]]) { const jolt = e.t >= su - 7 + i * 3 ? Math.max(0, 4 - (e.t - su + 7 - i * 3)) : 0; ctx.save(); ctx.translate(-jolt, 0);
        sol(m.lac, [[-104, y0 + 6], [-98, y0], [-40, y0], [-34, y0 + 8], [-34, y0 + 62], [-40, y0 + 68], [-98, y0 + 68], [-104, y0 + 62]], { extra: () => { poly(rect(-98, y0 + 6, -50, y0 + 62), '#1d1929'); for (let j = 0; j < 9; j++) line([[-96, y0 + 10 + j * 6], [-52, y0 + 10 + j * 6]], 1, '#3a3452'); line([[-104, y0 + 55], [-34, y0 + 55]], 2, '#2fe6cf'); } });
        for (const [x, y] of [[-99, y0 + 5], [-99, y0 + 63], [-39, y0 + 5], [-39, y0 + 63]]) brass(x, y, 4);
        const k = e.t < su - 9 + i * 4 ? 0 : clamp(1 - Math.abs(e.t - (su - 6 + i * 4)) / 5, 0, 1); speaker(-38, y0 + 34, 27, k); ctx.restore(); } ctx.restore(); }); },
    front(e) { const m = MT(), su = e.m.su; if (e.t < su - 7 || e.t > su + 9) return; const push = up(e, su - 3, su), x = e.t < su - 3 ? mix(34, 24, lin(e.t, su - 7, su - 3)) : mix(24, 72, push), z = e.t > su + 2 ? 1 - lin(e.t, su + 2, su + 9) : up(e, su - 7, su - 4);
      SP.at([x, 82], 0, z, () => { sol(m.brass, [[-16, 8], [-2, 13], [14, 28], [19, 26], [19, -26], [14, -28], [-2, -13], [-16, -8]], { extra: () => { for (const q of [-.55, 0, .55]) line([[-14, q * 9], [16, q * 27]], 1.4, '#7a4c12'); } }); ell(16, 0, 7, 24, '#15121d'); ell(17, 0, 5, 17, '#453d63'); ell(19, 0, 4, 9, '#2fe6cf'); ell(18, 3, 1.4, 3, '#e2fffa'); });
      if (e.t >= su - 2 && e.t < su + 5) for (const [dx, h] of [[-26, 18], [-40, 11]]) sol(m.teal, [[x + dx, 82 + h], [x + dx + 9, 82], [x + dx, 82 - h], [x + dx + 3, 82]], { r: 1 }); } },
  knLid: { // the grand piano: the lid stands open and bites down, keys for teeth
    geo(e) { const su = e.m.su, tip = SP.near(e, 6, 88, 124); let a = e.t < su - 3 ? 70 * up(e, 3, su - 9) + (e.t > su - 9 ? 4 * lin(e.t, su - 9, su - 3) : 0) : e.t < su ? mix(74, 15, ei(lin(e.t, su - 3, su))) : e.t < su + 2 ? mix(15, 0, lin(e.t, su, su + 2)) : 9 * Math.abs(Math.sin(lin(e.t, su + 2, su + 10) * 3.14)); return { tip, a, L: tip - 26, y: -112 * (1 - up(e, 0, 5) + ei(outK(e))) }; },
    lid(g, from) { const m = MT(), L = g.L, x0 = from * L; SP.at([26, 68], g.a, 1, () => { sol(m.lac, [[x0, -3], [L, -3], [L + 2, 3], [L - 6, 13], [L * .7, 17], [L * .46, 11], [x0, 10]], { extra: () => { line([[x0, 1], [L - 3, 1]], 2.4, '#e8b13f'); line([[L * .5, 8], [L - 12, 10]], 1.4, '#c9c2ee'); } });
        for (let x = Math.max(x0 + 4, L * .26), i = 0; x < L - 7; x += 9.5, i++) { const h = 11 + (i % 2) * 2; poly([[x, -3], [x + 8, -3], [x + 7, -h - 2], [x + 4, -h - 6], [x + 1, -h - 2]], '#fff8e8'); line([[x + 7.4, -4], [x + 6.6, -h - 1]], 1.6, '#cbbd9c'); } brass(x0 ? L - 3 : 2, 3, 3); }); },
    back(e) { const m = MT(), g = this.geo(e), T = g.tip; SP.above(() => { ctx.save(); ctx.translate(0, g.y);
      for (const x of [32, 58, T - 14]) { sol(m.lac, [[x - 5, 27], [x + 5, 27], [x + 3, 18], [x + 4.6, 13], [x + 1.8, 6], [x - 1.8, 6], [x - 4.6, 13], [x - 3, 18]], { r: 1.2 }); brass(x, 4, 4); }
      sol(m.lac, [[24, 26], [T - 24, 24], [T - 3, 32], [T - 1, 46], [T - 6, 52], [24, 54]], { extra: () => { line([[24, 30], [T - 6, 30]], 2.4, '#e8b13f'); line([[30, 42], [T - 16, 42]], 1.2, '#6a5c92'); poly(rect(34, 46, T - 8, 54), '#7d1f3c'); } });
      for (let x = 38, i = 0; x < T - 12; x += 9.5, i++) { poly([[x, 52], [x + 8, 52], [x + 7, 61], [x + 4, 65], [x + 1, 61]], '#fff8e8'); line([[x + 7.4, 53], [x + 6.6, 61]], 1.6, '#cbbd9c'); }
      line([[28, 52], [28, 68]], 4, '#96621a'); this.lid(g, 0); ctx.restore(); }); },
    front(e) { const g = this.geo(e); if (e.t >= e.m.su - 1 && g.a < 34) SP.above(() => { ctx.save(); ctx.translate(0, g.y); this.lid(g, .6); ctx.restore(); }); const y = 68 + Math.sin(g.a * RAD) * g.L; hitAt(e, MT().ivory, g.tip - 4, Math.min(82, y), 40, 21, 1.15); } },
  knSlide: { // the bass guitar sweeps round low, its neck and head leading, strings and all
    geo(e) { const su = e.m.su; return { tip: SP.near(e, 14, 50, 68), sw: e.t < su - 5 ? -.55 * up(e, 2, su - 8) : mix(-.55, 1, eo(lin(e.t, su - 5, su))), br: ei(lin(e.t, su + e.m.ac, su + e.m.ac + 8)), out: outK(e) }; },
    neck(e, g) { const m = MT(), L = g.tip + 24, buzz = e.t >= e.m.su && e.t < e.m.su + e.m.ac ? 1.6 : .2; ctx.save(); ctx.translate(-24, 17); ctx.scale(Math.abs(g.sw) < .08 ? .08 : g.sw, 1);
      sol(m.wood, [[0, -8], [L - 17, -7], [L - 17, 8], [0, 10]], { r: 1.3, extra: () => { for (let x = 16, d = 11.5; x < L - 20; x += d, d *= .93) line([[x, -9], [x, 11]], 2, '#d9d2c4'); for (let x = 22; x < L - 24; x += 30) disc(x, 1, 2.2, '#fff8e8'); } });
      sol(m.ivory, [[L - 19, -9], [L - 2, -11 + g.br * 5], [L + 4, -2], [L - 3, 3], [L + 2, 12], [L - 10, 16], [L - 19, 10]], {}, false); for (const [x, y] of [[L - 14, -12], [L - 6, -14], [L - 13, 19], [L - 4, 17]]) { line([[x, y], [x, y > 0 ? 12 : -8]], 2.4, '#8d95a3'); ell(x, y, 3.6, 2.6, '#dfe5ee'); }
      for (let i = 0; i < 4; i++) { const y = -4.5 + i * 3.6, w = Math.sin(e.t * 2.3 + i * 1.9) * buzz; if (g.br < .35) line([[-12, y], [L * .34, y + w * 1.6], [L * .68, y - w * 1.6], [L - 13, y * .7]], 1.1, '#ffffff'); else { const q = L * (.5 - g.br * .3) + i * 7; line([[-12, y], [q, y + g.br * (i - 1) * 9], [q + 9, y + g.br * (i + 2) * 8]], 1.1, '#dfe8ff'); line([[L - 13, y * .7], [L - 26 - i * 5, y + g.br * (12 - i * 6)]], 1.1, '#dfe8ff'); } }
      ctx.restore(); },
    back(e) { const m = MT(), g = this.geo(e); if (e.t < 2 || g.out > .85) return; SP.above(() => { ctx.save(); ctx.translate(0, -60 * ei(g.out)); ctx.globalAlpha *= 1 - ei(lin(g.out, .5, .85));
      SP.at([-34, 20], -4 - 30 * (1 - up(e, 2, 9)), up(e, 1, 6), () => { sol(m.blue, [[24, 9], [14, 14], [4, 9], [-8, 19], [-28, 20], [-38, 6], [-36, -10], [-22, -19], [-6, -13], [6, -11], [20, -19], [22, -9], [14, -4], [12, 6]], {}, true); sol(m.ivory, [[10, -5], [-6, -8], [-18, -12], [-26, -4], [-14, 6], [8, 7]], { r: 1 }, true); poly(rect(-12, -9, -5, 8), '#15121d'); poly(rect(-26, -7, -21, 7), '#c9d3ea'); disc(-24, -13, 3, '#e8b13f'); disc(-15, -15, 3, '#e8b13f'); });
      if (e.t < e.m.su - 2) this.neck(e, g); ctx.restore(); }); },
    front(e) { const m = MT(), su = e.m.su, g = this.geo(e); if (e.t < su - 2 || g.out > .85) return; SP.above(() => { ctx.save(); ctx.globalAlpha *= 1 - ei(lin(g.out, .5, .85)); ctx.translate(0, -30 * ei(g.out));
      if (e.t < su + 3) sol(m.blue, [[g.tip - 4, 44], [g.tip + 6, 26], [g.tip + 5, 4], [g.tip - 4, 22], [g.tip - 30, 40]], { r: 1 }, true); this.neck(e, g); ctx.restore(); });
      SP.dust(g.tip - 8, e.t - su + 2, 5, 7, 1, .8); SP.dust(-40, (e.t - 10) % 9, 4, 3, -1, .7 * (e.t > 8 && e.t < su + e.m.ac ? 1 : 0)); hitAt(e, m.blue, g.tip + 2, 20, 70, 33, 1); } },
  knRoll: { // the bass drum charges ahead on its rim, the sticks beat over it at head height
    geo(e) { const su = e.m.su, fall = ei(lin(e.t, su + e.m.ac - 2, su + e.m.ac + 12)); return { cx: SP.near(e, 36, 46, 68), r: 48 * LK.back(lin(e.t, 1, 9)), rot: -Math.max(0, e.t - 6) * .24 * (1 - fall), fall, sink: ei(lin(e.t, su + e.m.ac + 8, su + e.m.ac + e.m.rc - 2)) }; },
    back(e) { const m = MT(), g = this.geo(e); if (g.r < 2 || g.sink >= 1) return; SP.above(() => { ctx.save(); ctx.translate(g.cx + g.r * .4, -g.sink * 90); ctx.rotate(-g.fall * .5); ctx.translate(-g.r * .4, 0);
      const R = g.r, sq = 1 - .55 * g.fall; ctx.scale(1, sq); ctx.translate(0, R + 3);
      sol(m.amber, oval(-15, 0, R, R, 20), { extra: () => { for (let i = 0; i < 6; i++) line([[-15 + Math.cos(g.rot + i) * R, Math.sin(g.rot + i) * R], [Math.cos(g.rot + i) * R, Math.sin(g.rot + i) * R]], 4.4, '#7a3810'); } });
      sol(m.brass, oval(0, 0, R, R, 22), { sx: 2, sy: -3 }); disc(0, 0, R - 7, '#dccfb0'); disc(-2, 2.4, R - 10, '#fff8e8'); ctx.save(); ctx.rotate(g.rot); star(0, 0, R * .5, '#ff9a3d'); star(0, 0, R * .24, '#a4501a'); ctx.restore();
      for (let i = 0; i < 8; i++) { const q = g.rot + i * .785; line([[Math.cos(q) * (R - 9), Math.sin(q) * (R - 9)], [Math.cos(q) * (R + 4), Math.sin(q) * (R + 4)]], 5, '#96621a'); brass(Math.cos(q) * (R - 3), Math.sin(q) * (R - 3), 4.6); } ctx.restore(); });
      if (e.t > 9 && e.t < e.m.su + e.m.ac) { SP.dust(g.cx - 34, (e.t - 10) % 8, 4, 11, -1, .9); } this.sticks(e, false); },
    sticks(e, front) { const m = MT(), brk = lin(e.t, 39, 39 + 14), tx = SP.near(e, 8, 70, 112); if (e.t < 4) return;
      for (const [j, hits] of [[0, [18, 37]], [1, [27, 37]]]) { let a = 70 + j * 12; for (const h of hits) { const d = e.t - h; if (d > -6 && d < 6) a = d < -2 ? mix(70 + j * 12, 84 + j * 8, lin(d, -6, -2)) : d <= 0 ? mix(84 + j * 8, 3 + j * 9, ei(lin(d, -2, 0))) : mix(3 + j * 9, 70 + j * 12, eo(lin(d, 1, 6))); }
        if ((a < 34 && brk <= 0) !== front) continue; const len = clamp(tx - 38, 34, 58), px = tx - len + j * 2, py = 109 - j * 6, A = (a + brk * 260 * (j ? 1 : -1)) * RAD, ox = px + brk * (j ? -30 : 34), oy = py - ei(brk) * 100; if (brk >= 1) continue;
        SP.above(() => { ctx.save(); ctx.translate(ox, oy); ctx.rotate(A); ctx.scale(up(e, 4, 10), 1); if (a < 40 && brk <= 0) sol(m.amber, [[len - 8, 7], [len - 22, 28], [len - 46, 40], [len - 26, 22]], { r: 1 }, true); sol(m.wood, [[-4, -5], [len - 12, -3], [len - 9, -5], [len - 2, -5.6], [len + 1, 0], [len - 2, 5.6], [len - 9, 5], [len - 12, 3], [-4, 5], [-8, 0]], { r: 1.3 }); line([[2, -4.6], [2, 4.6]], 3, '#ff9a3d'); line([[8, -4.3], [8, 4.3]], 3, '#ff9a3d'); ctx.restore(); }); } },
    front(e) { const m = MT(), tx = SP.near(e, 8, 70, 112); this.sticks(e, true); let last = 0; for (const h of [18, 27, 37]) if (e.t >= h) last = h; if (e.hit > 0 && last) m.amber.hit(tx, 114, e.hit - 1, 10, last, last === 37 ? 1.25 : .95); } },
  knSing: { // the gramophone: its horn pours out one solid ribbon of melody that loops round them
    geo(e) { const su = e.m.su, xx = e.x0 + 66 + 176 * eo(e.q), got = e.hit > 0 ? eo(lin(e.hit, 0, 7)) : 0; return { xx: got ? mix(xx, clamp(e.dist, 66, 242), got) : xx, ry: 44 - 8 * got, rx: 22 - 2 * got, grow: up(e, su - 8, su), brk: ei(lin(e.t, su + e.m.ac + 2, su + e.m.ac + 16)), on: e.t >= su - 8 }; },
    loop(e, g, a0, a1) { const m = MT(); if (g.brk >= 1) return; const P = [], n = 10; for (let i = 0; i <= n; i++) { const q = mix(a0, a1, i / n) * RAD, k = g.grow * (1 + g.brk * .5); P.push([g.xx + Math.cos(q) * g.rx * k, 78 + Math.sin(q) * g.ry * k - g.brk * 40]); }
      ctx.save(); ctx.globalAlpha *= 1 - g.brk; const half = 7 * (1 - g.brk * .6); sol(m.pink, [...P.map(p => [p[0], p[1] + half]), ...P.slice().reverse().map(p => [p[0], p[1] - half])], { r: 1.2, sx: 1, sy: -3 }); for (const d of [-2.4, 2.4]) line(P.map(p => [p[0], p[1] + d]), .9, '#ffffff'); ctx.restore(); },
    head(x, y, s) { ell(x, y, 6.4 * s, 5 * s, '#5f1a42'); ell(x - 1, y + 1, 4.6 * s, 3.4 * s, '#fff8e8'); line([[x + 5 * s, y + 1], [x + 5 * s, y + 19 * s]], 2.6 * s, '#fff8e8'); poly([[x + 5 * s, y + 19 * s], [x + 13 * s, y + 13 * s], [x + 11 * s, y + 7 * s], [x + 10 * s, y + 12 * s], [x + 5 * s, y + 13 * s]], '#fff8e8'); },
    back(e) { const m = MT(), g = this.geo(e), su = e.m.su, sink = 1 - up(e, 1, 8) + ei(outK(e)), puff = e.t > su - 4 && e.t < su + e.m.ac ? 1 + .07 * Math.sin(e.t * 1.4) : 1;
      SP.above(() => { ctx.save(); ctx.translate(0, -sink * 118);
        sol(m.wood, [[16, 0], [60, 0], [60, 22], [56, 27], [20, 27], [16, 22]], { extra: () => { line([[16, 7], [60, 7]], 2, '#e8b13f'); line([[16, 20], [60, 20]], 2, '#e8b13f'); } }); ell(36, 29, 22, 5, '#15121d'); ell(36, 30, 7, 1.8, '#ff8fc7'); line([[59, 14], [69, 14], [69, 22]], 3.4, '#e8b13f'); disc(69, 23, 3.4, '#15121d');
        sol(m.brass, SP.tube([[30, 30], [20, 48], [26, 66], [42, 76], [54, 79]], [3, 4.4, 6, 8.6, 12], 5), { r: 1.3 });
        ctx.save(); ctx.translate(54, 79); ctx.scale(puff, puff); sol(m.brass, [[-3, 11], [9, 18], [18, 34], [24, 35], [24, -35], [18, -34], [9, -18], [-3, -11]], { extra: () => { for (const q of [-.66, -.24, .24, .66]) line([[-3, q * 10], [8, q * 19], [20, q * 36]], 1.6, '#7a4c12'); } }); ell(22, 0, 9, 34, '#ffd35a'); ell(22.6, 0, 7, 29, '#7a4c12'); ell(20, -1, 4, 15, '#2a1a08'); ctx.restore(); ctx.restore(); });
      if (!g.on || g.brk >= 1 || e.t < su - 5) return; const x0 = 76, x1 = Math.max(x0 + 8, g.xx), P = []; for (let i = 0; i <= 16; i++) { const k = i / 16; P.push([mix(x0, x1, k), mix(78, 78 - g.ry, ss(k)) + Math.sin(k * 9 - e.t * .5) * 12 * Math.sin(k * 3.14) * (1 - g.brk)]); }
      ctx.save(); ctx.globalAlpha *= 1 - g.brk; if (e.t >= su) { sol(m.pink, [...P.map((p, i) => [p[0], p[1] + 2 + 6 * i / 16 - g.brk * 30 * (i % 3)]), ...P.slice().reverse().map((p, i) => [p[0], p[1] - 2 - 6 * (16 - i) / 16 - g.brk * 30 * ((16 - i) % 3)])], { r: 1.2, sx: 1, sy: -2 }); line(P, .9, '#ffffff'); for (const [i, k] of [[0, .28], [1, .56]]) { const p = P[Math.round(k * 16)]; this.head(p[0], p[1] + 8 - g.brk * 44 * (i + 1), 1); } } ctx.restore(); this.loop(e, g, 8, 172); },
    front(e) { const g = this.geo(e); if (!g.on || e.t < e.m.su - 5) return; this.loop(e, g, 182, 358); if (g.brk < 1) { ctx.save(); ctx.globalAlpha *= 1 - g.brk; this.head(g.xx + g.rx - 1, 78 - g.brk * 70, 1.25 * g.grow); this.head(g.xx - g.rx * .2, 78 - g.ry - g.brk * 50, .9 * g.grow); ctx.restore(); } hitAt(e, MT().pink, g.xx + 8, 74, 40, 51, 1); } },
  knDrop: { // a whole upright piano falls on the mark
    geo(e) { const su = e.m.su, X = e.x0 + e.spot, fall = ei(lin(e.t, su - 7, su)), y = e.t < su - 7 ? 188 + 3 * Math.sin(e.t * .5) : e.t < su ? mix(188, 92, fall) : Math.max(0, 92 - (e.t - su) * 26); return { X, y, land: su + 4, sway: e.t < su - 7 ? Math.sin(e.t * .33) * .05 : 0, split: eo(lin(e.t, su + e.m.ac - 6, su + e.m.ac + 4)), gone: lin(e.t, su + e.m.ac + 4, su + e.m.ac + e.m.rc - 3) }; },
    half(s, y0, y1) { const m = MT(), W = 49;
      sol(m.lac, s < 0 ? [[-W, y0], [0, y0], [0, y1], [-W, y1]] : [[0, y0], [W, y0], [W, y1], [0, y1]], { extra: () => { const x = s * 25; poly(rect(x - 18, y0 + 10, x + 18, y0 + 36), '#2a2440'); line([[x - 18, y0 + 36], [x - 18, y0 + 10], [x + 18, y0 + 10]], 1.8, '#e8b13f'); poly(rect(x - 18, y0 + 68, x + 18, y1 - 9), '#2a2440'); line([[x - 18, y0 + 68], [x - 18, y1 - 9], [x + 18, y1 - 9]], 1.8, '#e8b13f'); line([[x - 7, y0 + 76], [x, y0 + 88], [x + 7, y0 + 76]], 2, '#ffd35a'); brass(x, y0 + 91, 3.4); } });
      const q = s < 0 ? -W : 0; sol(m.wood, rect(q - (s < 0 ? 4 : 0), y1 - 2, q + W + (s > 0 ? 4 : 0), y1 + 8), { r: 1.3 });
      sol(m.wood, rect(q - (s < 0 ? 5 : 0), y0 + 42, q + W + (s > 0 ? 5 : 0), y0 + 50), { r: 1.3 }); poly(rect(q + (s < 0 ? 2 : 0), y0 + 50, q + W - (s > 0 ? 2 : 0), y0 + 62), '#fff8e8'); for (let x = 3, i = 0; x < W - 3; x += 7.6, i++) { const a = q + x; line([[a + 4, y0 + 50], [a + 4, y0 + 62]], 1, '#b5a889'); if (i % 3 !== 2) poly(rect(a + 2, y0 + 54, a + 6.6, y0 + 62), '#15121d'); }
      sol(m.lac, rect(s * 42 - 6, y0 - 1, s * 42 + 6, y0 + 8), { r: 1 }); brass(s * 42, y0 + 1, 3.6); line([[s * 6, y0 + 9], [s * 8, y0 + 3]], 3, '#e8b13f'); },
    body(e, g, part) { SP.above(() => { for (const s of [-1, 1]) { ctx.save(); ctx.translate(g.X + s * 20 * g.split, g.y - 34 * g.gone * g.gone * 4); ctx.rotate(g.sway - s * .34 * g.split); ctx.globalAlpha *= 1 - ei(lin(g.gone, .4, 1)); if (part) { ctx.beginPath(); ctx.rect(-70, -10, 140, part); ctx.clip(); } this.half(s, 0, 112); ctx.restore(); } }); },
    back(e) { const g = this.geo(e), su = e.m.su; if (e.t < 3 || g.gone >= 1) return; ell(g.X, 2, (20 + 34 * ss(e.k)) * (1 - g.gone), 6, 'rgba(0,0,0,' + .5 * clamp(e.t / 10, 0, 1) + ')');
      if (e.t < su - 6) { for (const s of [-1, 1]) line([[g.X + s * 34, g.y + 120], [g.X + s * 4, g.y + 172], [g.X, 520]], 2.6, '#d9b77c'); brass(g.X, g.y + 174, 5); } else if (e.t < su + 3) { for (const s of [-1, 1]) line([[g.X + s * 34, g.y + 120], [g.X + s * 30, g.y + 146], [g.X + s * 44, g.y + 160]], 2.6, '#d9b77c'); for (const x of [-40, -16, 18, 40]) line([[g.X + x, g.y + 128], [g.X + x, g.y + 150 + (x & 7) * 6]], 3, '#c9c2ee'); }
      this.body(e, g, 0); },
    front(e) { const g = this.geo(e), m = MT(), su = e.m.su; if (e.t < su - 1) return; if (g.y < 60 && g.gone < 1) this.body(e, g, 22);
      const a = e.t - g.land; if (a >= 0 && a < 18) { SP.dust(g.X - 40, a, 5, 5, -1, 1.2); SP.dust(g.X + 40, a, 5, 9, 1, 1.2); m.ivory.bits(g.X, 12, a, 9, 13, 8, 90, 75, 6, 17, '#fff8e8'); m.wood.bits(g.X, 10, a, 7, 29, 7, 90, 85, 7, 17); }
      if (g.gone > 0 && g.gone < 1) for (let i = 0; i < 4; i++) { const q = g.gone * 3; ctx.save(); ctx.translate(g.X + (i - 1.5) * 26 * (1 + q), Math.max(3, 58 + i * 8 + 50 * q - 60 * q * q)); ctx.rotate(q * (i - 1.5) * 2); poly(rect(-4, -10, 4, 10), '#fff8e8'); poly(rect(-4, 2, 0, 10), '#15121d'); ctx.restore(); }
      hitAt(e, m.ivory, g.X - 14, Math.max(40, Math.min(100, g.y + 6)), 250, 61, 1.3); } },
  knRest: { // a great metronome stands before him, its arm caught still; whoever strikes it gets the tick
    geo(e) { const f = e.f, v = f.state === 'attack' && f.move, got = !!(v && v.knId === 'knRest' && v.recovery === 8), d = got ? Math.max(0, f.mf - v.startup - v.active) : 0, live = !!v && typeof ctrLive === 'function' && ctrLive(f); return { got, d, live, a: got ? mix(-26, -58, eo(lin(d, 0, 3))) : 24, sink: 1 - LK.back(lin(e.t, 0, 7)) + ei(outK(e)) }; },
    back(e) { const m = MT(), g = this.geo(e); if (g.sink >= 1) return; SP.above(() => { ctx.save(); ctx.translate(0, -g.sink * 130);
      sol(m.wood, rect(20, 0, 78, 11), { r: 1.3 }); sol(m.wood, [[24, 11], [74, 11], [57, 108], [41, 108]], { extra: () => { poly([[33, 20], [65, 20], [53, 98], [45, 98]], '#3a1d0e'); poly([[36, 23], [62, 23], [52, 95], [46, 95]], '#fff8e8'); for (let y = 30; y < 92; y += 8) line([[46, y], [y % 16 === 14 ? 55 : 52, y]], 1.4, '#6a5c48'); } });
      sol(m.brass, [[40, 108], [58, 108], [53, 116], [49, 120], [45, 116]], { r: 1.2 }); sol(m.brass, rect(34, 13, 64, 21), { r: 1 }); ctx.restore(); }); if (!g.got) this.arm(e, g); },
    arm(e, g) { const m = MT(); SP.above(() => { ctx.save(); ctx.translate(49, 24 - g.sink * 130); ctx.rotate(g.a * RAD);
      sol(m.brass, rect(-2.6, -6, 2.6, 84), { r: 1 }); sol(m.teal, [[-10, 52], [10, 52], [6, 68], [-6, 68]], { r: 1.3 }); brass(0, 0, 6); brass(0, 84, 5); if (g.got && g.d < 6) sol(m.teal, [[-4, 88], [-30, 76], [-44, 52], [-22, 68]], { r: 1 }, true); ctx.restore(); }); },
    front(e) { const m = MT(), g = this.geo(e); if (g.sink >= 1) return; if (g.got) this.arm(e, g);
      if (g.live && !g.got) { const s = 4 + 3 * Math.abs(Math.sin(e.t * .5)); poly([[49, 126 + s], [51, 128], [49 + s, 126], [51, 124], [49, 126 - s], [47, 124], [49 - s, 126], [47, 128]], '#e2fffa'); }
      if (g.got) m.teal.hit(84, 76, g.d, 20, 71, 1.1); } },
  knSmash: { // the guitar itself has grown into an axe (drawn in his hands by body()); here it splinters
    back() {},
    front(e) { const m = MT(), su = e.m.su, x = SP.near(e, 14, 62, 100); hitAt(e, m.teal, x + 6, 76, 0, 81, 1.35); const a = e.t - (su + 9); if (a < 0 || a > 17) return; m.teal.bits(x, 68, a, 10, 43, 7.5, 60, 100, 9, 17); m.ivory.bits(x - 6, 64, a, 5, 87, 6, 90, 90, 6, 17, '#fff8e8'); m.wood.bits(x - 24, 66, a, 5, 93, 6, 120, 70, 8, 17);
      for (let i = 0; i < 3; i++) line([[x - 30 + i * 8, 66 - ei(a / 17) * 50], [x - 4 + i * 20 + a * 2, 76 + i * 8 - a * a * .2], [x + 10 + i * 24 + a * 3, 58 + i * 12 - a * a * .3]], 1.2 * (1 - a / 18), '#ffffff'); } },
  kndI: { // two great cymbals swing up on their arms and crash together
    geo(e) { const su = e.m.su, px = SP.near(e, 24, 42, 72), k = e.t < su ? ei(lin(e.t, su - 5, su)) : 1, rise = eo(lin(e.t, su + 1, su + 9)), fall = ei(lin(e.t, su + e.m.ac, su + e.m.ac + e.m.rc - 3)), in_ = up(e, 1, 7);
      return { su, fall, c: [-1, 1].map(s => { const wx = s < 0 ? 24 : px + 24, x = e.t < su ? mix(wx, px + s * 8, k) : px + s * (8 + 10 * rise + 12 * fall), y = e.t < su ? mix(44 * in_, 106, k) : 106 + (58 + (s < 0 ? 14 : -8)) * rise - 170 * fall; return { s, x, y: Math.max(8, y), a: e.t < su ? s * mix(62, 6, k) : s * (6 - 62 * rise) + s * Math.sin((e.t - su) * 1.5) * 10 * Math.max(0, 1 - (e.t - su) / 16) + s * fall * 140, z: in_ }; }) }; },
    back(e) { const g = this.geo(e); if (g.fall >= 1) return; SP.above(() => { for (const q of g.c) { const bx = q.s < 0 ? 26 : g.c[1].x * .4 + 46, sx = bx, top = [q.x + q.s * 5, q.y - g.fall * 10]; line([[sx - 14, 0], [sx, 18], [sx + 14, 0]], 3.4, '#8d95a3'); line([[sx, 16], [sx + (top[0] - sx) * .2, top[1] * .55], top], 4.6, '#5d6470'); line([[sx, 16], [sx + (top[0] - sx) * .2, top[1] * .55], top], 2, '#dfe5ee'); brass(sx + (top[0] - sx) * .2, top[1] * .55, 4); } }); },
    front(e) { const m = MT(), g = this.geo(e), su = g.su; if (g.fall >= 1) return; SP.above(() => { for (const q of g.c) SP.at([q.x, q.y], q.a, q.z, () => { if (e.t >= su - 3 && e.t <= su) sol(m.amber, [[q.s * 6, 34], [q.s * 34, 4], [q.s * 40, -34], [q.s * 22, -6]], { r: 1 }, true);
        sol(m.brass, oval(0, 0, 13, 40, 20), { sx: q.s * 3, sy: -5, extra: () => { for (const k of [.78, .56]) ell(0, 0, 13 * k, 40 * k, '#a8741c', 1.3); ell(-4, 14, 2.4, 14, '#fff2c2'); } }); sol(m.brass, oval(-q.s * 6, 0, 6, 12, 12), { r: 1.2 }); disc(-q.s * 10, 0, 3, '#5d6470'); }); });
      const a = e.t - su; if (a >= 0 && a < 8) { const x = g.c[0].x * .5 + g.c[1].x * .5; for (const [dy, dir] of [[46, 1], [-44, -1]]) sol(m.ivory, [[x - 3, 106 + dy * .8], [x, 106 + dy * (1.1 + a * .12)], [x + 3, 106 + dy * .8]], { r: 1 }); }
      hitAt(e, m.amber, g.c[1].x - 6, Math.min(132, g.c[1].y), 80, 91, 1.15); } } };
/* FX of these moves: the band-mate as before, then the actor (behind in pass 0, its striking part in pass 1) */
const act = (e0, id) => { const A = ACT[id], v = e0.f.state === 'attack' && e0.f.move, su = v ? v.startup + 1 : e0.m.su, m = { su, ac: e0.m.ac, rc: v ? e0.m.rc : Math.min(e0.m.rc, 10) }, e = { ...e0, m, k: clamp(e0.t / su, 0, 1), q: clamp((e0.t - su) / m.ac, 0, 1) }; /* (the hit frame is the running move's: the final frame table may differ from the row; how long it lasts is the row's, a move cut short on contact still breaks properly) */ if (PASS) A.front(e); else { const keep = c; c = REAL; A.back(e); c = keep; } };
/* the axe: his guitar, grown (origin = the middle of its body, +x = towards his hand) */
function axe(k) { const m = MT(), sx = 1 + .3 * k, sy = 1 + 1.1 * k; line([[8, 0], [62, 0]], 6, '#5a3520'); line([[10, 1], [60, 1]], 1.8, '#e9dcc0'); sol(m.teal, [[59, -4], [77, -10], [73, 1], [80, 9], [59, 4]], { r: 1.2 });
  ctx.save(); ctx.scale(sx, sy); sol(m.teal, [[16, 5], [20, 20], [4, 14], [-10, 25], [-24, 23], [-28, 9], [-22, 0], [-28, -10], [-24, -24], [-8, -25], [6, -14], [22, -21], [16, -5]], { r: 1.6 });
  sol(m.lac, [[10, 4], [4, 11], [-12, 14], [-16, 3], [-13, -13], [2, -9]], { r: .8 }); for (const x of [-11, -1]) poly(rect(x, -7, x + 5, 7), '#fff8e8'); poly(rect(-21, -6, -18, 6), '#e8b13f'); disc(3, -14, 2.6, '#e8b13f'); disc(10, -13, 2.6, '#e8b13f'); line([[-28, 8], [-22, 0], [-28, -9]], 1.6, '#ffffff'); ctx.restore();
  for (const y of [-2.4, 0, 2.4]) line([[-20 * sx, y * 1.6], [62, y * .7]], .8, '#ffffff'); }
/* ---- how a super is avoided (f.move.sr): only a thin cue before the first blow ---- */
const CUE = { knLv2: 'duck', knLv3: 'jump', knLv3Air: 'jump', knLv2Air: 'step' };
function cue(E) { const e = E.e, kind = CUE[E.id]; if (!kind || !E.sr || E.rem == null || game.superFlash) return; const k = clamp(1 - E.rem / 22, 0, 1), a = e.t <= e.m.su ? Math.min(1, k * 2.5) : 1 - (e.t - e.m.su) / 5; if (a <= 0) return;
  if (kind === 'step') { const M = e.mark; c.save(); c.translate(M, 2); c.scale(1, 7 / 62); const g = c.createRadialGradient(0, 0, 0, 0, 0, 62); g.addColorStop(0, 'rgba(255,247,230,.75)'); g.addColorStop(.75, 'rgba(255,247,230,.35)'); g.addColorStop(1, 'rgba(255,247,230,0)'); alpha(a * (.45 + .55 * k), () => disc(0, 0, 62, g)); c.restore(); alpha(a * (.4 + .5 * k), () => { c.strokeStyle = '#fff7e6'; c.lineWidth = 1.6; c.beginPath(); c.ellipse(M, 2, 62, 7, 0, Math.PI, 2 * Math.PI); c.stroke(); }); return; }
  const x0 = 28, x1 = x0 + (Math.max(150, e.aim) + 70 - x0) * eo(k * 1.5);
  if (kind === 'duck') { const pts = []; for (let x = x0; x <= x1; x += 6) pts.push([x, 118 + Math.sin(x * .16 - e.t * .9 - globalT * .5) * (1 + 3 * k)]); if (pts.length > 1) alpha(a * .5, () => line(pts, 1.5, COL.guitar)); return; }
  const up = [], dn = []; for (let x = x0; x <= x1; x += 9) { const u = (x - x0) / Math.max(1, x1 - x0), w = Math.sin(clamp(u, .04, .96) * 3.14) * (.5 + .5 * k); up.push([x, 1 + w * (4 + 3 * Math.abs(Math.sin(x * .09 - globalT * .45)))]); dn.unshift([x, 0]); } if (up.length > 1) alpha(a * .55, () => poly([...up, ...dn], COL.bass)); }
/* ---- the timeline of a move: its key poses by frame ---- */
const lerp = (a, b, k) => { if (k <= 0) return a; if (k >= 1) return b; const w = d => ((d % 360) + 540) % 360 - 180, o = { t: mix(a.t, b.t, k) }; for (const [u, l] of [['a1u', 'a1l'], ['a2u', 'a2l'], ['l1u', 'l1l'], ['l2u', 'l2l']]) { o[u] = mix(a[u], b[u], k); const p = w(a[l] - a[u]), q = w(b[l] - b[u]); o[l] = o[u] + p + w(q - p) * k; } o.hd = mix(a.hd || 0, b.hd || 0, k); return o; };
const keysOf = (R, base) => { const n = R.su + R.ac + R.rc, k = [[0, base]], P = x => 'kn' + x; // (base: the pose he stands, crouches or jumps in)
  if (R.seq) { if (R.seq[0][0]) k.push([Math.max(3, Math.min(5, R.su * .4) | 0), P(R.W)], [Math.max(4, R.seq[0][0] - 3), P(R.W)]); let prev = null; for (const [f, p] of R.seq) { if (prev && f - k[k.length - 1][0] > 3) k.push([f - 3, prev]); k.push([f, P(p)]); prev = P(p); } k.push([Math.max(k[k.length - 1][0] + 6, R.su + R.ac - 2), prev]); }
  else { const w = Math.max(3, Math.min(R.su > 14 ? 5 : 4, R.su * .42) | 0); k.push([w, P(R.W)], [Math.max(w + 1, R.su - 3), P(R.W)], [R.su, P(R.S)], [R.su + Math.max(3, R.ac * .8 | 0), P(R.S)]); }
  k.push([Math.max(n, k[k.length - 1][0] + 8), base]); return k; };
const seek = (keys, t) => { let i = 0; while (i < keys.length - 1 && keys[i + 1][0] <= t) i++; if (i === keys.length - 1) return [keys[i][1], keys[i][1], 0]; const [f0, a] = keys[i], [f1, b] = keys[i + 1], u = (t - f0) / (f1 - f0); return [a, b, a === b ? 0 : f1 - f0 <= 4 ? eo(u) : ss(u)]; };
const poseAt = (keys, t) => { const [a, b, k] = seek(keys, t); return lerp(POSES[a], POSES[b], k); };
const trk = (q, t) => { if (!q) return 0; if (t <= q[0][0]) return q[0][1]; for (let i = 1; i < q.length; i++) if (t <= q[i][0]) return mix(q[i - 1][1], q[i][1], (t - q[i - 1][0]) / (q[i][0] - q[i - 1][0])); return q[q.length - 1][1]; };
/* ---- the body ---- */
const X0 = { ga: 22 }, ST = { crouch: 'knCrouch', guard: 'knGuard', blockstun: 'knGuard', jump: 'knJump', dash: 'knDash', bdash: 'knBDash', win: 'knWin', hitstun: 'knHit', land: 'knLand' };
function extra(f) { // how the guitar hangs or is held in this frame
  if (!f) return X0; const mv = f.state === 'attack' && f.move;
  if (mv && mv.knKeys) { const [a, b, k] = seek(mv.knKeys, f.mf), A = KNX[a] || X0, B = KNX[b] || X0; return { ga: mix(A.ga, B.ga, k), gh: A.gh != null && B.gh != null ? mix(A.gh, B.gh, k) : k < .5 ? A.gh : B.gh, shut: k < .5 ? A.shut : B.shut }; }
  if (mv && mv.kTackle) return KNX.kngdS; if (mv && mv.kPower) return f.mf > 40 ? KNX.knpwS : KNX.knpwW;
  return KNX[ST[f.state]] || X0; }
function draw(J, C0, o) {
  c = ctx; KC = nfPal(C0, CHARS.kanade.colors); const f = NF.cur && NF.cur.key === 'kanade' ? NF.cur : null, flat = !!(o.flash || o.tint || o.ghost);
  const X = { ...extra(f) }, t = globalT, busy = f && f.state === 'attack';
  if (f && !flat) { if (!busy && f.knGa != null) X.ga = f.knGa + (X.ga - f.knGa) * .3; f.knGa = X.ga; } // (the guitar swings into place on its strap)
  J.ha = clamp(Math.atan2(J.hdir[0], J.hdir[1]) / RAD, -26, 24) * RAD;
  const run = f ? clamp(Math.abs(f.vx || 0), 0, 6) : 0, sw = Math.sin(t * .09) * 3 + run * 2 * (f && (f.vx || 0) * f.facing < 0 ? -1 : 1);
  if (f && ['knock', 'down', 'getup'].includes(f.state)) X.gh = null; X.t = t; if (busy && f.move.knId === 'knSmash' && f.move.knR) { const S = f.move.knR; X.axe = eo((f.mf - 2) / Math.max(3, S.su - 6)) * clamp((S.su + 9 - f.mf) / 2, 0, 1); } X.loose = !!(f && ['knock', 'down', 'getup', 'hitstun', 'stunned', 'ko'].includes(f.state));
  body(J, X, KC, sw, !!(f && f.kAwake > 0) && !flat, flat || (f && f.state === 'stunned' && f.stunKind === 'sleep')); }
/* ---- the layers behind and in front of the fighters ---- */
function env(f) { const mv = f.state === 'attack' && f.move, id = mv ? (mv.kTackle ? 'gd' : mv.kPower ? 'pw' : mv.kGrab ? 'grab' : mv.knId) : null, R = KN[id] || (id === 'gd' ? { su: 16, ac: 14, rc: 16 } : id === 'grab' ? { su: 22, ac: 12, rc: 24 } : id === 'pw' ? { su: 36, ac: 1, rc: 20 } : null);
  if (R && FX[id]) { const o = f.knTail = { id, S: mv.knR || R, t: f.mf, at: game.frame, d: f.facing, x: f.x, y: f.y, wx0: mv.knX0 == null ? f.x : mv.knX0, form: f.kAwake > 0 && !mv.super, spot: mv.knSpot || 300, rt: mv.knRt || 0, sr: (mv.super && mv.sr) || null }; const E2 = ev(o, f.mf); E2.rem = mv.super ? (f.pre || 0) + o.S.su - f.mf : null; return E2; }
  const o = f.knTail; if (!o || ['hitstun', 'knock', 'down', 'blockstun'].includes(f.state)) { f.knTail = null; return null; } // (a move that ended early on a hit — a launcher — still lets its sound ring out; a hit silences him)
  const t = o.t + game.frame - o.at; if (t < o.t || t > o.S.su + o.S.ac + 9 || o.t < o.S.su) { f.knTail = null; return null; } return ev(o, t); }
const ev = (o, t) => ({ id: o.id, d: o.d, x: o.x, sr: o.sr, e: { mark: o.sr ? (o.sr.x - o.x) * o.d : null, aim: o.sr ? (o.sr.px - o.x) * o.d : 200, miss: !!(o.sr && o.sr.miss), m: o.S, t, k: clamp(t / o.S.su, 0, 1), q: clamp((t - o.S.su) / o.S.ac, 0, 1), on: t >= o.S.su && t < o.S.su + o.S.ac, x: 0, x0: (o.wx0 - o.x) * o.d, y: o.y, form: o.form, spot: o.spot, rt: o.rt } });
/* the throw: the band stands behind him with their hands up and passes the victim along like a stage diver */
function crowd(f) { const T = thOf(f), d = T && T.d; if (!d) return; const n = f.mf - T.t0, A = Math.min(clamp((n - 2) / 5, 0, 1), clamp((42 - n) / 8, 0, 1)); if (A <= 0) return;
  c = ctx; c.save(); c.translate(f.x, GROUND); c.scale(f.facing, -1); c.lineCap = 'round'; c.lineJoin = 'round'; const vx = (d.x - f.x) * f.facing, vy = d.thS === 1 ? d.thH - 14 : 150;
  [['voice', -116], ['bass', -80], ['drums', -44], ['piano', 34]].forEach(([w, x], i) => { const q = BAND[w], near = clamp(1 - Math.abs(vx - x) / 90, 0, 1), b = Math.sin(n * .5 + i) * 1.5, top = mix(140 + 6 * Math.sin(n * .5 + i), Math.max(128, Math.min(vy, 172)), near), lean = near * clamp(vx - x, -12, 12);
    const arm = (s, col) => { const h = [x + s * 13 + lean, top], a = [x + s * 9, 95 + b]; limb(a, [(a[0] + h[0]) / 2 + s * 9, (a[1] + h[1]) / 2 - 5], h, 6.2, col, q.s); }, fig = () => { if (w === 'voice') HEAD.voiceBack(x + 3, 118 + b, q, 0); arm(-1, q.d); leg([x - 4, 58], [x - 7, 30], [x - 12, 0], q.d, '#1c1a28'); leg([x + 3, 58], [x + 8, 31], [x + 9, 0], w === 'piano' ? '#7a7092' : q.m, '#1c1a28');
      poly([[x - 11, 54], [x - 14, 90 + b], [x - 7, 101 + b], [x + 9, 100 + b], [x + 14, 89 + b], [x + 10, 54]], q.m); poly([[x - 11, 54], [x - 14, 90 + b], [x - 7, 101 + b], [x - 3, 54]], q.d); line([[x, 100 + b], [x + 1, 110 + b]], 8, q.s); HEAD[w](x + 4, 118 + b, q, .4); arm(1, q.m); };
    alpha(A, () => { SIL = q.l; at(-1.7, 1.6, 0, fig); SIL = null; fig(); }); }); c.restore(); }
function layer(f, pass) { const E = env(f); if (!E) return; const base = ctx; base.save(); base.translate(E.x, GROUND); base.scale(E.d, -1); base.lineCap = 'round'; base.lineJoin = 'round'; PASS = pass; REAL = base; GX = E.x; GD = E.d; const v = E.e, o = other(f); v.f = f; v.dist = (o.x - E.x) * E.d; v.hit = f.lkHit && f.lkMv === f.move ? game.frame - f.lkHit : 0; try { if (!pass) { c = base; cue(E); } c = pass ? base : NIL; if (E.e.miss) base.globalAlpha = .6; FX[E.id](E.e); } finally { c = base; base.restore(); } }
function stage(f) { // LIVE Concert: speakers, lights and raised hands where he stood when it began; the ring of the beat closes in on him wherever he goes
  const T = 600 - f.kAwake, a = clamp(T / 14, 0, 1) * clamp(f.kAwake / 24, 0, 1), X = f.knStage == null ? f.x : f.knStage, b = T % 30; c = ctx; c.save(); c.translate(X, GROUND); c.scale(1, -1); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = a;
  for (let i = 0; i < 4; i++) at(-210 + i * 140, 470, Math.PI + Math.sin(T * .022 + i * 1.4) * .26, () => alpha(.1 + .09 * (b < 6), () => poly([[-8, 0], [8, 0], [70, 470], [-70, 470]], [COL.drums, COL.guitar, COL.voice, COL.bass][i])));
  for (const x of [-250, 176]) { poly([[x, 0], [x + 74, 0], [x + 74, 138], [x, 138]], '#0a151b'); const p = b < 5 ? 3 : 0; for (const [y, r] of [[36, 26], [98, 20]]) { disc(x + 37, y, r + p, '#1d3942'); disc(x + 37, y, r * .55 + p, COL.guitar); disc(x + 37, y, r * .3, '#0a151b'); } }
  for (let i = 0; i < 15; i++) { const x = -258 + i * 37, h = 15 + 9 * Math.abs(Math.sin(T * .105 + i * .9)); alpha(.55, () => { line([[x, 0], [x, h]], 6, '#123f45'); for (let q = -1; q < 2; q++) line([[x, h], [x + q * 4, h + 8]], 2.5, '#123f45'); }); }
  c.restore();
  c.save(); c.translate(f.x, GROUND); c.scale(1, -1); alpha(a * .8, () => { floorRing(0, 219, COL.guitar, 2.5); floorRing(0, 219 * (1 - b / 30), b < 4 ? '#fff' : COL.guitar, 5); }); c.restore(); }
function sleeper(o) { c = ctx; c.save(); c.translate(o.x, GROUND - o.y); c.scale(1, -1); c.lineCap = 'round'; c.lineJoin = 'round'; const h = 158 * (o.ch.scale || 1); // (asleep: small pink Zs and a note rise from beside the head)
  for (let i = 0; i < 3; i++) { const k = (o.st * .014 + i / 3) % 1, x = 26 + k * 22 + Math.sin(k * 9 + i) * 5, y = h - 16 + k * 52, z = 5 + k * 5; alpha(Math.sin(k * 3.14), () => i === 2 ? note(x, y, 1, COL.voice) : line([[x - z, y + z], [x + z, y + z], [x - z, y - z], [x + z, y - z]], 3, i ? '#fff' : COL.voice)); } c.restore(); }
function shot(p) { c = ctx; const d = Math.sign(p.vx) || 1, m = MT(); c.save(); c.translate(p.x, GROUND - p.y); c.scale(d, -1); c.lineCap = 'round'; c.lineJoin = 'round'; const br = p.life < 5 ? 1 - p.life / 5 : 0; if (br > 0) c.globalAlpha *= 1 - br * .6;
  for (const [x, h, mm, al] of [[-36, 17, m.teal, .5], [-18, 23, m.teal, .8], [2, 30, m.brass, 1]]) alpha(al, () => at(x - br * (x + 36), 0, 0, () => { const H = h * (1 + br * .5); sol(mm, [[-6, H], [10, H * .62], [19, 0], [10, -H * .62], [-6, -H], [2, -H * .4], [5, 0], [2, H * .4]], { r: 1.4 }, br > .4); line([[1, H * .6], [11, 0], [1, -H * .6]], 2.2, '#ffffff'); })); if (br > 0) m.teal.bits(0, 0, 5 - p.life, 8, 19, 5, 0, 120, 7, 8); c.restore(); }
return { draw, crowd, layer, stage, sleeper, shot, keysOf, poseAt, lerp, trk, eo, burst, COL };
})();
DRAWERS.kanade = KND.draw; NF_DEF.kanade = CHARS.kanade.colors;
function knBack(f) { if (f.key === 'kanade' && !f.hidden) { if (f.kAwake > 0) KND.stage(f); if (f.th) KND.crowd(f); KND.layer(f, 0); } }
function knFront(f) { if (f.key === 'kanade' && !f.hidden) KND.layer(f, 1); if (f.state === 'stunned' && f.stunKind === 'sleep') KND.sleeper(f); }
PJ.add('knwave'); { const base = pjDraw; pjDraw = function (p) { return p.type === 'knwave' ? KND.shot(p) : base.apply(this, arguments); }; }
