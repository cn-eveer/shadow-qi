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
  if (!strap) at(J.h1[0], J.h1[1], p.gh * RAD, () => at(62, 0, Math.PI, () => guitar(live)));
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
  kndI(e) { ghost('drums', e.x + 34, 0, 1 - gK(e), gA(e), e.t); const y = e.on ? mix(90, 210, eo(e.q * 1.6)) : 74; if (e.t > 3 && e.t < e.m.su + e.m.ac + 5) at(e.x + 58, y, .5, () => ell(0, 0, 34, 8, '#ffd35a')); if (e.on) for (let i = 0; i < 3; i++) alpha(.6 - i * .18, () => at(e.x + 58, y - 26 - i * 24, .5, () => ell(0, 0, 32, 7, COL.drums, 3))); },
  kndJ(e) { ghost('bass', e.x - 58, 0, gK(e), gA(e, 5) * .9, e.t); if (e.on) for (let i = 0; i < 3; i++) if (e.q * 4 > i * .7) { const h = 26 * Math.sin(clamp(e.q * 4 - i * .7, 0, 1) * 3.14 * .8 + .5); blob([[e.x0 + 34 + i * 36, 0], [e.x0 + 44 + i * 36, h + 8], [e.x0 + 62 + i * 36, h + 8], [e.x0 + 72 + i * 36, 0]], COL.bass); } },
  kndK(e) { ghost('bass', e.x - 66, 0, gK(e), gA(e), e.t); if (e.on) { const r = mix(40, 90, eo(e.q)); alpha(1 - e.q * .5, () => { for (let i = 0; i < 9; i++) { const x = e.x0 + 40 + i * 18, h = 34 * Math.abs(Math.sin(i * 1.3 + e.t * .55)); poly([[x - 7, 0], [x + 7, 0], [x + 7, h + 6], [x - 7, h + 6]], i % 2 ? COL.bass : '#a9c3ff'); } }); floorRing(e.x0 + 112, r, '#fff', 3); } },
  knWave(e) { if (e.rt && e.t >= e.m.su - 4 && e.q < .5) for (let i = 0; i < 4; i++) alpha(1 - i * .22, () => arcW(Math.min(e.rt + 14, 58 + (e.t - e.m.su + 4) * 26) - i * 17, 82, 26 - i * 4, COL.guitar, 6 - i, -1.2, 1.2)); if (e.t < e.m.su && e.k > .3) for (let i = 0; i < 3; i++) ell(e.x + 30, 128, 10 + ((e.t * 2 + i * 9) % 27), 10 + ((e.t * 2 + i * 9) % 27), COL.guitar, 2); },
  knLid(e) { KB = false; ghost('piano', e.x - 26, 0, gK(e), gA(e), e.t); KB = true; const a = e.t < e.m.su ? mix(.4, 1.9, ss(e.k * 1.6)) : mix(1.9, -.12, eo((e.t - e.m.su + 3) / 4)), A = gA(e); alpha(A, () => { at(e.x + 26, 46, a, () => { blob([[0, -7], [0, 8], [40, 14], [84, 12], [98, 0], [84, -8]], '#15131a'); line([[6, 7], [84, 10]], 3, '#fff7e6'); }); poly([[e.x + 22, 26], [e.x + 108, 26], [e.x + 108, 42], [e.x + 22, 42]], '#fff7e6'); for (let i = 0; i < 7; i++) poly([[e.x + 30 + i * 11, 32], [e.x + 35 + i * 11, 32], [e.x + 35 + i * 11, 42], [e.x + 30 + i * 11, 42]], '#15131a'); }); },
  knSlide(e) { if (e.t < e.m.su) ghost('bass', e.x0 - 62, 0, 1, clamp(e.t / 5, 0, .9), e.t); if (e.t > 8 && e.t < 36) for (let i = 0; i < 6; i++) { const x = e.x - 14 - i * 16; if (x > e.x0) alpha(.8 - i * .12, () => blob([[x - 8, 0], [x - 4, 16 - i * 2], [x + 8, 10 - i], [x + 12, 0]], i % 2 ? '#fff' : COL.bass)); } },
  knRoll(e) { const s = e.t < 18 ? 0 : e.t < 27 ? (e.t - 18) / 5 : e.t < 37 ? (e.t - 27) / 5 : 1 - (e.t - 37) / 4; ghost('drums', e.x - 74, 0, clamp(s, 0, 1), gA(e), e.t); for (const h of [18, 27, 37]) burst(e.x + 70, 118, (e.t - h) / 11, COL.drums); },
  knSing(e) { ghost('voice', e.x + 30, 0, gK(e), gA(e), e.t); const x = e.x0 + 66; if (e.t > 3 && e.t < e.m.su) { ell(x, 78, 46 * (1 - e.k) + 6, 46 * (1 - e.k) + 6, COL.voice, 3); } if (e.t >= e.m.su && e.t < e.m.su + e.m.ac + 6) { const xx = x + 176 * eo(e.q); alpha(1 - Math.max(0, e.t - e.m.su - e.m.ac) / 6, () => { ell(xx, 78, 20, 44, COL.voice, 8); ell(xx, 78, 20, 44, '#fff', 2.5); for (let i = 0; i < 4; i++) note(xx - 24 - i * 32, 66 + Math.sin(e.t * .2 + i * 2) * 18, 1, i % 2 ? '#fff' : COL.voice, .2); }); } },
  knDrop(e) { ghost('piano', e.x - 52, 0, gK(e), gA(e), e.t); const X = e.x0 + e.spot; if (e.t > 2 && e.t < e.m.su + e.m.ac + 4) alpha(.65 * clamp(e.t / 10, 0, 1), () => ell(X, 3, 14 + 34 * ss(e.k), 6, '#000')); if (e.t > 6 && e.t < e.m.su + e.m.ac + 4) for (let i = 0; i < 5; i++) { const y = e.t < e.m.su ? mix(290 + i * 6, 96, ei(clamp((e.t - e.m.su + 7) / 7, 0, 1))) + (i % 2 ? 10 : 0) : Math.max(0, 80 - (e.t - e.m.su) * 26) + (e.t - e.m.su < 6 ? 0 : Math.max(0, 9 - (e.t - e.m.su - 6)) * (i % 2)); key(X - 40 + i * 20, y, 62, i % 2); } },
  knRest(e) { if (e.on) { floorRing(e.x, 44, '#fff', 2.5); at(e.x + 48, 96, 0, () => { line([[-5, 20], [5, 9], [-4, 0], [6, -9]], 5, '#fff'); disc(-2, -13, 4.5, '#fff'); }); } },
  knSmash(e) { if (e.on) { arcW(e.x + 26, 70, 78, COL.guitar, 8 * (1 - e.q) + 1, -.9, .9 - e.q * .8); if (e.q < .5) for (let i = 0; i < 5; i++) line([[e.x + 80 + i * 5, 70 + (i - 2) * 13], [e.x + 100 + i * 7, 74 + (i - 2) * 20]], 3, '#fff'); } },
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
FX.knLv2Air = e => { const M = e.mark == null ? 175 : e.mark, y0 = e.y + 50, an = Math.atan2(14 - y0, M - 16); KN.knLv2Air.hits.forEach((h, i) => { const q = (e.t - h) / 14; if (q < 0 || q > 1) return; const big = i === 7, k = eo(q * 2.2), r = big ? 56 : 34; alpha(q < .55 ? 1 : (1 - q) / .45, () => { for (let j = 0; j < (big ? 4 : 2); j++) at(mix(16, M, k), mix(y0, 14, k), an, () => arcW(-r - j * 20, 0, r + j * 6, i % 2 ? '#fff' : COL.guitar, big ? 9 : 6, -1, 1)); floorRing(M, 14 + (big ? 70 : 44) * eo(q), i % 2 ? '#fff' : COL.guitar, 4 * (1 - q) + 1); }); }); }; // (every note comes down on the mark)
FX.knLv3Air = e => { const b = (t0, t1) => Math.min(clamp((e.t - t0) / 5, 0, 1), clamp((t1 - e.t) / 7, 0, 1)), all = e.t > 124 ? clamp((e.t - 124) / 8, 0, 1) * clamp((176 - e.t) / 14, 0, 1) : 0, hit = t0 => clamp(1 - Math.abs(e.t - t0) / 6, 0, 1);
  ghost('drums', e.x - 70, e.y - 10, Math.max(hit(16), hit(28), hit(40), hit(146)), Math.max(b(14, 46), all), e.t); ghost('bass', e.x - 116, e.y - 10, Math.max(hit(54), hit(66), hit(78), hit(146)), Math.max(b(44, 86), all), e.t); ghost('piano', all ? e.x + 66 : e.x - 100, e.y - 10, Math.max(hit(92), hit(104), hit(146)), Math.max(b(82, 112), all), e.t); ghost('voice', e.x - (all ? 196 : 84), e.y - 10, Math.max(hit(118), hit(146)), Math.max(b(108, 126), all), e.t);
  { const q = (e.t - 16) / 14; if (q >= 0 && q < 1) alpha(1 - q * q, () => wave(e.x + 30, e.x + Math.max(120, (e.miss ? e.aim : 150) + 60) * eo(q * 3), 30, e.t, COL.bass)); } // (the opening blow runs low)
  c.save(); if (e.miss) c.translate(e.aim - 120, 0);
  for (const h of [16, 28, 40]) burst(e.x + 120, e.y + 10, (e.t - h) / 13, COL.drums);
  for (const h of [54, 66, 78]) { const q = (e.t - h) / 12; if (q >= 0 && q < 1) for (let i = 0; i < 3; i++) alpha(1 - q, () => ell(e.x + 110, e.y - 20 - i * 26 - q * 20, 70 + i * 24, 13, i ? COL.bass : '#fff', 5)); }
  for (const h of [92, 104]) if (e.t > h - 8 && e.t < h + 10) for (let j = 0; j < 5; j++) key(e.x + 40 + j * 46, Math.max(0, e.y + 130 - ei((e.t - h + 8) / 9) * 190 - j * 5), 58, j % 2);
  { const q = (e.t - 118) / 16; if (q >= 0 && q < 1) alpha(1 - q, () => ell(e.x + 40 + q * 220, e.y, 26, 90, COL.voice, 8)); }
  { const q = (e.t - 146) / 28; if (q >= 0 && q < 1) ['drums', 'bass', 'guitar', 'piano', 'voice'].forEach((w, i) => alpha(1 - q, () => arcW(e.x + 10, e.y + 10, 50 + q * 240 - i * 18, COL[w], 12, -1.4, .7))); } c.restore(); };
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
  if (f && ['knock', 'down', 'getup'].includes(f.state)) X.gh = null; X.t = t; X.loose = !!(f && ['knock', 'down', 'getup', 'hitstun', 'stunned', 'ko'].includes(f.state));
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
function layer(f, pass) { const E = env(f); if (!E) return; const base = ctx; base.save(); base.translate(E.x, GROUND); base.scale(E.d, -1); base.lineCap = 'round'; base.lineJoin = 'round'; PASS = pass; REAL = base; GX = E.x; GD = E.d; try { if (!pass) { c = base; cue(E); } c = pass ? base : NIL; if (E.e.miss) base.globalAlpha = .6; FX[E.id](E.e); } finally { c = base; base.restore(); } }
function stage(f) { // LIVE Concert: speakers, lights and raised hands where he stood when it began; the ring of the beat closes in on him wherever he goes
  const T = 600 - f.kAwake, a = clamp(T / 14, 0, 1) * clamp(f.kAwake / 24, 0, 1), X = f.knStage == null ? f.x : f.knStage, b = T % 30; c = ctx; c.save(); c.translate(X, GROUND); c.scale(1, -1); c.lineCap = 'round'; c.lineJoin = 'round'; c.globalAlpha = a;
  for (let i = 0; i < 4; i++) at(-210 + i * 140, 470, Math.PI + Math.sin(T * .022 + i * 1.4) * .26, () => alpha(.1 + .09 * (b < 6), () => poly([[-8, 0], [8, 0], [70, 470], [-70, 470]], [COL.drums, COL.guitar, COL.voice, COL.bass][i])));
  for (const x of [-250, 176]) { poly([[x, 0], [x + 74, 0], [x + 74, 138], [x, 138]], '#0a151b'); const p = b < 5 ? 3 : 0; for (const [y, r] of [[36, 26], [98, 20]]) { disc(x + 37, y, r + p, '#1d3942'); disc(x + 37, y, r * .55 + p, COL.guitar); disc(x + 37, y, r * .3, '#0a151b'); } }
  for (let i = 0; i < 15; i++) { const x = -258 + i * 37, h = 15 + 9 * Math.abs(Math.sin(T * .105 + i * .9)); alpha(.55, () => { line([[x, 0], [x, h]], 6, '#123f45'); for (let q = -1; q < 2; q++) line([[x, h], [x + q * 4, h + 8]], 2.5, '#123f45'); }); }
  c.restore();
  c.save(); c.translate(f.x, GROUND); c.scale(1, -1); alpha(a * .8, () => { floorRing(0, 219, COL.guitar, 2.5); floorRing(0, 219 * (1 - b / 30), b < 4 ? '#fff' : COL.guitar, 5); }); c.restore(); }
function sleeper(o) { c = ctx; c.save(); c.translate(o.x, GROUND - o.y); c.scale(1, -1); c.lineCap = 'round'; c.lineJoin = 'round'; const h = 158 * (o.ch.scale || 1); // (asleep: small pink Zs and a note rise from beside the head)
  for (let i = 0; i < 3; i++) { const k = (o.st * .014 + i / 3) % 1, x = 26 + k * 22 + Math.sin(k * 9 + i) * 5, y = h - 16 + k * 52, z = 5 + k * 5; alpha(Math.sin(k * 3.14), () => i === 2 ? note(x, y, 1, COL.voice) : line([[x - z, y + z], [x + z, y + z], [x - z, y - z], [x + z, y - z]], 3, i ? '#fff' : COL.voice)); } c.restore(); }
function shot(p) { c = ctx; const d = Math.sign(p.vx) || 1; c.save(); c.translate(p.x, GROUND - p.y); c.scale(d, -1); c.lineCap = 'round'; for (let i = 0; i < 4; i++) alpha(1 - i * .22, () => arcW(-i * 17, 0, 26 - i * 4, COL.guitar, 6 - i, -1.2, 1.2)); if (p.life < 5) burst(0, 0, 1 - p.life / 5, COL.guitar); c.restore(); }
return { draw, crowd, layer, stage, sleeper, shot, keysOf, poseAt, lerp, trk, eo, burst, COL };
})();
DRAWERS.kanade = KND.draw; NF_DEF.kanade = CHARS.kanade.colors;
function knBack(f) { if (f.key === 'kanade' && !f.hidden) { if (f.kAwake > 0) KND.stage(f); if (f.th) KND.crowd(f); KND.layer(f, 0); } }
function knFront(f) { if (f.key === 'kanade' && !f.hidden) KND.layer(f, 1); if (f.state === 'stunned' && f.stunKind === 'sleep') KND.sleeper(f); }
PJ.add('knwave'); { const base = pjDraw; pjDraw = function (p) { return p.type === 'knwave' ? KND.shot(p) : base.apply(this, arguments); }; }
