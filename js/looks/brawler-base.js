'use strict';
/* Tetsu: SOLID QI. Heavy rounded masses with flat cel planes (cobalt body, cyan light, white heart, navy outline). No crystals. */
{
const { P, poly, clamp, mix, eo, ss, alpha, at, rnd, lerpP, back } = LK;
const NAV = '#08123a', COB = '#17409c', CYA = '#4fd8ff', ICE = '#c8f4ff', WHT = '#ffffff';
const BLU = '#1b4aa8';
const { blob, disc, arc } = LK;
const U = (pts, r) => pts.map(q => [q[0] * r, q[1] * r]);
/* a fat round-ended bar with its outline: fingers, forearms, speed slabs */
const cap = (x0, y0, x1, y1, w, col, ol = NAV, o = 2.5) => { ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); if (ol) { ctx.strokeStyle = ol; ctx.lineWidth = w + o * 2; ctx.stroke(); } ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
/* a ball of qi: cobalt, cyan light side, white heart */
const ball = (x, y, r) => { disc(x, y, r, COB, NAV, Math.max(2, r * .12)); disc(x + r * .1, y + r * .16, r * .66, CYA); disc(x + r * .2, y + r * .26, r * .34, WHT); };
/* a cartoon iron fist pointing +x, radius r: cuff, a round block, four stacked knuckle rolls, the thumb across */
const fist = r => { const w = Math.max(2, r * .11);
  blob(U([[-1.35, -.55], [-.75, -.66], [-.72, .66], [-1.35, .55]], r), BLU, NAV, w);
  blob(U([[-.95, -.9], [.1, -1.08], [.7, -.82], [.72, .9], [.05, 1.1], [-.95, .86], [-1.05, 0]], r), COB, NAV, w);
  blob(U([[-.78, .1], [-.68, .82], [.05, .98], [.55, .8], [.45, .2], [-.2, .05]], r), CYA);
  for (let i = 0; i < 4; i++) { const y = (.72 - i * .46) * r; cap(.45 * r, y, .92 * r, y, .46 * r, i < 2 ? CYA : BLU, NAV, w * .8); cap(.62 * r, y + .08 * r, .9 * r, y + .08 * r, .12 * r, ICE, null); }
  cap(-.5 * r, -.62 * r, .42 * r, -.76 * r, .52 * r, BLU, NAV, w * .8); cap(-.3 * r, -.55 * r, .36 * r, -.66 * r, .16 * r, CYA, null);
  blob(U([[-.55, .42], [-.15, .7], [.25, .55], [-.1, .34]], r), WHT); };
/* an open palm pushing +x: a round heel with four thick fingers on top */
const palm = r => { const w = Math.max(2, r * .1);
  blob(U([[-1.05, -.55], [-.4, -.65], [-.35, .2], [-1.05, .12]], r), BLU, NAV, w);
  for (let i = 0; i < 4; i++) { const x = (-.34 + i * .28) * r, t = [1.0, 1.18, 1.12, .9][i] * r; cap(x, .2 * r, x + .08 * r, t, .28 * r, i % 2 ? CYA : BLU, NAV, w * .8); }
  cap(-.4 * r, -.05 * r, -.66 * r, .48 * r, .34 * r, BLU, NAV, w * .8);
  blob(U([[-.62, -.65], [-.05, -1.02], [.6, -.8], [.76, -.1], [.62, .46], [-.1, .52], [-.56, .3]], r), COB, NAV, w);
  blob(U([[-.2, -.72], [.4, -.7], [.58, -.15], [.46, .3], [.02, .28], [-.2, -.2]], r), CYA);
  disc(.24 * r, -.22 * r, .24 * r, WHT); };
/* a bare foot seen from the sole (+x = the way he kicks): round heel, broad ball, round toes */
const foot = r => { const w = Math.max(2, r * .11);
  blob(U([[-1.5, -.34], [-.55, -.42], [-.55, .3], [-1.5, .24]], r), BLU, NAV, w);
  blob(U([[-.55, -1.2], [.05, -1.34], [.52, -1.06], [.38, -.45], [.2, .0], [.52, .42], [.44, .82], [-.2, .94], [-.66, .55], [-.74, -.7]], r), COB, NAV, w);
  blob(U([[-.42, -1.08], [.1, -1.18], [.34, -.92], [.14, -.4], [-.02, .02], [.28, .42], [.18, .66], [-.22, .7], [-.44, .3], [-.42, -.5]], r), CYA);
  [[.2, 1.2, .34], [-.36, 1.24, .25], [-.78, 1.04, .21], [-1.04, .7, .18]].forEach(([x, y, q], i) => { disc(x * r, y * r, q * r, i ? BLU : CYA, NAV, w * .8); disc((x + q * .2) * r, (y + q * .25) * r, q * r * .35, ICE); });
  disc(-.08 * r, .34 * r, .2 * r, WHT); };
/* an elbow: a thick bent arm with a round point at +x */
const elbow = r => { cap(-1.0 * r, .75 * r, .3 * r, 0, .9 * r, COB, NAV, 3); cap(-.7 * r, -.6 * r, .3 * r, 0, .9 * r, COB, NAV, 3); cap(-.8 * r, .7 * r, .25 * r, .1 * r, .34 * r, CYA, null); ball(.42 * r, 0, r * .58); };
/* the prow of the charges: a great round shoulder with two stubby bull horns, nose at +x */
const prow = r => { for (const d of [1, -1]) blob(U([[-.5, d * .8], [.1, d * 1.3], [.95, d * 1.28], [.6, d * .92], [.3, d * .6]], r), BLU, NAV, 3.5);
  blob(U([[-.6, -1.02], [.2, -1.08], [.9, -.6], [1.12, 0], [.9, .6], [.2, 1.08], [-.6, 1.02], [-.22, .4], [-.22, -.4]], r), COB, NAV, 4);
  blob(U([[-.34, .9], [.22, .94], [.74, .58], [.9, .1], [.4, .06], [-.02, .3]], r), CYA);
  blob(U([[.3, .66], [.66, .46], [.72, .2], [.36, .3]], r), WHT); };
/* a blunt fat wedge of shock along ang: narrow at the root, a broad round end */
const slab = (x, y, ang, r0, r1, w) => at(x, y, ang, () => { if (w < 1) return; blob([[r0, -w * .3], [r0, -w * .3], [r1, -w], [r1 + w * .6, -w * .6], [r1 + w * .6, w * .6], [r1, w], [r0, w * .3], [r0, w * .3]], CYA, NAV, 2.5); cap(r0 + (r1 - r0) * .55, 0, r1, 0, w * .6, WHT, null); });
/* a speed slab: blunt and thick at the front (x0), thinning behind */
const taper = (x0, y, L, h, col) => blob([[x0, y + h], [x0, y + h], [x0 + h, y], [x0, y - h], [x0, y - h], [x0 - L, y - h * .15], [x0 - L, y + h * .15]], col, NAV, 2.5);
/* one thick piece of a shock ring: a bent brick */
const brick = (x, y, rx, ry, a0, a1, th, c1 = COB, c2 = CYA) => { if (th < 1.5 || rx <= th) return; poly(arc(x, y, rx, ry, a0, a1, 10).concat(arc(x, y, rx - th, ry - th * ry / rx, a1, a0, 10)), c1, NAV, 2.5); poly(arc(x, y, rx - th * .42, ry - th * .42 * ry / rx, a0 + 5, a1 - 5, 8).concat(arc(x, y, rx - th * .86, ry - th * .86 * ry / rx, a1 - 5, a0 + 5, 8)), c2); };
/* a floor tile popping up: top face and thickness */
const tile = (x, y, rot, s) => at(x, y, rot, () => { poly([[-s, 0], [s * .8, 0], [s, s * .5], [-s * .75, s * .5]], COB, NAV, 2.5); poly([[-s * .75, s * .5], [s, s * .5], [s * .74, s * .76], [-s * .5, s * .76]], CYA, NAV, 1.5); });
/* tiles jumping out of the floor round x, age 0..1 */
const tiles = (x, k, n, s, spread = 60) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const q = n < 2 ? 0 : i / (n - 1) * 2 - 1, h = Math.sin(Math.PI * clamp(k * 1.15, 0, 1)) * (16 + 22 * rnd(i + 3)); tile(x + q * spread * (.6 + k * .5), h + 1, q * -.9 * k, s * (1 - k * .5) * (1 - .25 * rnd(i))); } };
const crack = (x, w, a) => alpha(a, () => { poly([[x - w, 0], [x - w * .45, 3.5], [x - w * .3, 1], [x, 5], [x + w * .2, 1.5], [x + w * .55, 4], [x + w, 0], [x + w * .4, -4], [x + w * .05, -2], [x - w * .35, -6]], NAV, CYA, 1.5); });
const spark = (x, y, r, k) => { for (let i = 0; i < 4; i++) slab(x, y, i * Math.PI / 2 + Math.PI / 4, r * (.3 + k * .6), r * (.8 + k * .6), r * .3 * (1 - k * .6)); ball(x, y, r * .36 * (1 - k)); };

const sc = f => f.ch.scale || 1;
/* a shape of radius r at (x, y) never covers his own face: it goes forward of it, else under / over it */
const clear = (J, x, y, r, max) => { const h = J.head; if (Math.abs(y - h[1]) >= r + 12 || x - r >= h[0] + 11 || x + r <= h[0] - 14) return [x, y]; const nx = h[0] + 11 + r; if (max == null || nx <= max) return [nx, y]; const x2 = Math.max(x, max), up = y > h[1] + 6; return [x2, x2 - r >= h[0] + 11 ? y : up ? h[1] + r + 13 : h[1] - r - 12]; };
const ang = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]);
const JOINT = { h1: ['e1', 'h1'], h2: ['e2', 'h2'], f1: ['k1', 'f1'], f2: ['k2', 'f2'] };
const reach = (J, a, b) => (J[a][0] >= J[b][0] ? a : b);
/* what each blow is: o = object, j = joint, r = radius */
const OBJ = {
  'Qi Jab': { o: fist, j: 'h', r: 17 }, 'Air Jab': { o: fist, j: 'h', r: 17 }, 'Low Jab': { o: fist, j: 'h', r: 15, flat: 1 },
  'Qi Palm': { o: palm, j: 'h', r: 25, up: 1 }, 'Air Palm': { o: palm, j: 'h', r: 22, up: 1 },
  'Quick Kick': { o: foot, j: 'f', r: 19 }, 'Air Kick': { o: foot, j: 'f', r: 19 }, 'Low Kick': { o: foot, j: 'f', r: 14, flat: 1, chips: 2 },
  'Axe Kick': { o: foot, j: 'f', r: 24, axe: 1 }, 'Axe Drop': { o: foot, j: 'f', r: 24, axe: 1 },
  'Rising Fist': { o: fist, j: 'h', r: 23, rise: 1 }, 'Qi Sweep': { o: foot, j: 'f', r: 25, flat: 1, sweep: 1 },
  'Meteor Fist': { o: fist, j: 'h', r: 27, comet: 1, big: 1 }, 'Qi Drive Palm': { o: palm, j: 'h', r: 34, up: 1, drive: 1, big: 1 },
  'Meteor Elbow': { o: elbow, j: 'e', r: 22, comet: 1 }, 'Meteor Kick': { o: foot, j: 'f', r: 22, comet: 1 },
  'Qi Push Palm': { o: palm, j: 'h', r: 30, up: 1, drive: 1 }, 'Rush Kick': { o: foot, j: 'f', r: 25, drive: 1 },
  'Wall Smash Palm': { o: palm, j: 'h', r: 36, up: 1, wall: 1, big: 1 }, 'Falling Qi Hammer': { o: fist, j: 'h', r: 27, comet: 1, twin: 1 },
};
const SUPER = /Super/;
const PARRY = /Parry/;
const jointOf = (e, s) => { const J = e.J; if (s === 'h') return reach(J, 'h1', 'h2'); if (s === 'f') return J.f1[0] + J.f1[1] * .6 >= J.f2[0] + J.f2[1] * .6 ? 'f1' : 'f2'; if (s === 'e') return 'e1'; return s; };
const front = e => e.box ? e.box[1] * sc(e.f) : null;

/* ---------- poses ---------- */
const TUCK = { t: 24, c: 10, hd: -8, a1u: 48, a1l: 28, a2u: 36, a2l: 22, l1u: 112, l1l: -8, l2u: 96, l2l: -26, tw: 0 };
const STAMP = { t: 16, c: 6, hd: -4, a1u: 62, a1l: 112, a2u: -30, a2l: 20, l1u: 48, l1l: -6, l2u: -24, l2l: -44, tw: 0 };
/* proud: upright, chin up, fists at the chest (what his blows come back to) */
const PROUD = { t: 4, c: 0, hd: -4, a1u: 42, a1l: 116, a2u: 22, a2l: 104, l1u: 30, l1l: -10, l2u: -22, l2l: -30, tw: 0 };
const LOW = { t: 26, c: 4, hd: -16, a1u: 52, a1l: 126, a2u: 30, a2l: 118, l1u: 96, l1l: -28, l2u: -22, l2l: -98, tw: 0 };
function pose(e, p) {
  const f = e.f, s = e.state;
  if (s === 'stand' && !e.mv) { const w = e.fr * .21, b = (Math.sin(w * 1.0) + 1) / 2, q = { ...p, t: p.t + 3 * b, l1u: p.l1u + 20 * b, l1l: p.l1l - 16 * b, l2u: p.l2u + 6 * b, l2l: p.l2l - 24 * b, tw: (p.tw || 0) + 9 * Math.sin(w * .5), a1u: p.a1u + 13 * Math.sin(w), a1l: p.a1l + 16 * Math.cos(w), a2u: p.a2u - 13 * Math.sin(w), a2l: p.a2l - 16 * Math.cos(w) };
    const c = (e.fr + f.side * 110) % 220; if (c < 44) { const w = c < 10 ? ss(c / 10) : c > 34 ? ss((44 - c) / 10) : 1, apart = c > 12 && c < 18 || c > 24 && c < 30 ? 1 : 0; return lerpP(q, { t: 6, a1u: apart ? 62 : 46, a1l: apart ? 120 : 100, a2u: apart ? 20 : 44, a2l: apart ? 90 : 96, tw: 0 }, w); } return q; }
  if (s === 'walk') { const w = Math.sin(e.fr * .2), b = Math.abs(w); return { ...p, tw: (p.tw || 0) + 40 * w, t: p.t + 6 + 9 * w, hd: (p.hd || 0) - 9 * w, a1u: p.a1u + 26 * w, a2u: p.a2u - 28 * w, a1l: p.a1l + 14 * w, a2l: p.a2l - 12 * w, l1l: p.l1l - 8 * b, l2l: p.l2l - 14 * b }; }
  if (s === 'crouch' && !e.mv) return lerpP(p, LOW, ss((e.st + 2) / 4));
  if (s === 'jump' && !e.mv) { if (e.vy < -3 && e.y < 90) return lerpP(TUCK, STAMP, ss((90 - e.y) / 60)); return lerpP(p, TUCK, ss(Math.min(1, (e.st + 1) / 7))); }
  if (s === 'dash') return lerpP(p, { t: 34, c: 6, hd: -18, tw: 34, a1u: -14, a1l: 88, a2u: -52, a2l: -20 }, ss((e.st + 1) / 4));
  if ((s === 'guard' || s === 'blockstun') && e.y <= 0 && !(f.pose && f.pose.l1u > 70)) return lerpP(p, { a1u: 46, a1l: 148, a2u: 62, a2l: 128 }, s === 'blockstun' ? 1 : ss((e.st + 1) / 4));
  if (e.mv && !e.live && !SUPER.test(e.label)) { const O = OBJ[e.label]; if (!O) return null;
    if (e.t < e.S - 2 && e.S >= 6) { const k = Math.sin(Math.PI * clamp(e.t / (e.S - 2), 0, 1)); // the wind-up: a deeper coil
        if (O.j === 'h') return { ...p, t: p.t - 10 * k, a2u: p.a2u + 22 * k, tw: (p.tw || 0) - 24 * k, l1l: p.l1l - 6 * k, l2l: p.l2l - 6 * k }; return { ...p, t: p.t - 9 * k, a1u: p.a1u + 24 * k, a2u: p.a2u - 26 * k }; }
    if (e.t > e.end && e.y <= 0 && !e.crouch) return lerpP(p, PROUD, ss((e.t - e.end) / 4)); }
  if (s === 'win') { const c = e.st % 90, k = c < 40 ? 1 : 0; return k ? lerpP(p, { a1u: 46 + (c % 20 < 8 ? 18 : 0), a1l: 104, a2u: 44 - (c % 20 < 8 ? 22 : 0), a2l: 100 }, Math.min(1, e.st / 8)) : null; }
  return null;
}

/* ---------- the headband's tails, behind the head; they spike up on an impact ---------- */
function tails(e) { const J = e.J, f = e.f, h = J.head, sh = J.sh, m = f.variant ? null : null; const up = Math.hypot(h[0] - sh[0], h[1] - sh[1]) || 1, ux = (h[0] - sh[0]) / up, uy = (h[1] - sh[1]) / up, s = sc(f);
  const root = [h[0] - uy * -9 * s + ux * 3, h[1] - ux * 9 * s + uy * 3]; const jolt = e.state === 'hitstun' || e.state === 'knock' ? 1 : e.hit > 0 && e.hit < 14 ? 1 - e.hit / 14 : 0;
  const col = (f.alt && f.ch.altColors ? f.ch.altColors : f.ch.colors).band || '#8a231d';
  for (let i = 0; i < 2; i++) { const wav = Math.sin(e.fr * .2 + i * 2.4), a = mix(Math.PI + .25 + i * .42 + wav * .14 - clamp(e.vx * -.05, -.2, .3), Math.PI * .58 + i * .3, jolt), L = (40 - i * 8) * s;
    const m1 = [root[0] + Math.cos(a) * L * .55, root[1] + Math.sin(a) * L * .55 + wav * 3], tip = [root[0] + Math.cos(a + wav * .2) * L, root[1] + Math.sin(a + wav * .2) * L];
    poly([[root[0], root[1] + 3], [m1[0], m1[1] + 4], [tip[0], tip[1] + 3], [tip[0] + 3, tip[1] - 4], [m1[0], m1[1] - 4], [root[0], root[1] - 3]], i ? '#8a231d' : '#c2382c', NAV, 1.5); } }

/* ---------- blows ---------- */
function blow(e, O, back) {
  const f = e.f, J = e.J, live = e.live, after = e.t - e.end; if (e.t < e.S - 3 || after > 9) return;
  const j = jointOf(e, O.j), tip = J[j], base = J[(JOINT[j] || ['sh', 'e1'])[0]] || J.sh;
  let a = j[0] === 'e' ? ang(J.sh, tip) : ang(base, tip);
  if (O.up) a = clamp(a, -.35, .35); if (O.flat) a = clamp(a, -.2, .2); if (O.o === foot && !O.flat) a = clamp(a, -1.3, 1.25);
  const grow = e.t <= e.S ? .45 + .4 * clamp((e.t - (e.S - 3)) / 3, 0, 1) : live ? (e.t - e.S <= 2 ? 1.18 : 1) : 1 - clamp(after / 9, 0, 1) * .55, r = O.r * grow;
  let x = tip[0], y = tip[1]; const fx = front(e); if (fx != null) { f.lkbF = fx; f.lkbY = (e.box[2] + e.box[3]) / 2 * sc(f) + e.y; }
  if (O.rise) a = Math.PI / 2 - .25; if (O.flat) y = Math.max(y, r * .95);
  x += Math.cos(a) * r * .18; y += Math.sin(a) * r * .18; if (live && fx != null && !O.rise) x = Math.min(x, fx + 8 - r);
  [x, y] = clear(J, x, y, r * (O.o === palm ? 1.05 : 1.3), live && fx != null ? fx + 36 - r : null);
  if (O.big && O.comet) { x = Math.max(x, J.head[0] + 20 + r, J.sh[0] + 20 + r); y = Math.min(y, J.head[1] + 4); }
  if (back) { if (O.twin) at(J[j === 'h1' ? 'h2' : 'h1'][0] - 6, J[j === 'h1' ? 'h2' : 'h1'][1] + 8, a, () => fist(r * .72)); if (O.comet) alpha(after > 0 ? 1 - after / 9 : 1, () => tail(x, y, a, r, live ? 1 : .8)); return; }
  alpha(after > 0 ? 1 - after / 9 : 1, () => {
    if (O.drive && e.t > e.S - 2) for (const d of [1, -1]) { const x0 = x - r * 1.05, L = r * (1.5 + (d > 0 ? .5 : 0)), yy = y + d * r * .48; taper(x0, yy, L, r * .2, d > 0 ? CYA : BLU); }
    if (O.axe && e.t >= e.S) { const k = clamp((e.t - e.S) / 4, 0, 1); alpha(1 - k * .5, () => brick(x - r * 1.2, y, r * 2.1, r * 2.1, 8, 112, r * .6)); }
    if (O.rise) { const q = y - r * 1.5; if (q > 8) { cap(x - r * .2, q, x - r * .5, Math.max(8, q - r * 1.3), r * .9, COB); cap(x - r * .15, q, x - r * .35, Math.max(8, q - r * .8), r * .42, CYA, null); } }
        at(x, y, a, () => O.o(r), 1, 1);
    if (O.wall && live) { const wx = Math.min(x + r * 1.3, (fx || x + r * 2) + 14); cap(wx + 6, y - r * 1.3, wx + 6, y + r * 1.3, 20, COB); cap(wx + 3, y - r * 1.1, wx + 3, y + r * 1.1, 8, CYA, null); }
  });
  if (O.chips && live) tiles(x + 4, clamp((e.t - e.S) / 12, 0, 1), O.chips, 7, 18);
  if (O.sweep && e.t > e.S) { const k = e.t - e.S; for (let i = 0; i < 4; i++) { const q = clamp((k - i * 2) / 12, 0, 1); if (q > 0 && q < 1) tile(x - 8 - i * 26, Math.sin(Math.PI * q) * (26 - i * 3), (q - .5) * -1.1, 11 - i); } }
}


const supK = e => { const H = e.mv && e.mv.kHits; if (!H || !H.length) return clamp((e.t - e.S) / Math.max(1, e.ac), 0, 1); const mf = e.f.mf; let n = 0; for (const h of H) if (mf >= h.su - 1) n++; return clamp((n - 1) / Math.max(1, H.length - 1), 0, 1); };
/* the phantom fist of the supers: it copies his blows one beat late, and is biggest at the finisher */
function phantom(e, back) { const T = e.f.lkT || [], f = e.f; if (e.t < e.S - 2 || T.length < 8) return; const q = T[T.length - 7]; if (!q) return;
  const pick = J => { let best = 'h1'; const v = n => J[n][0]; for (const n of ['h2', 'f1']) if (v(n) > v(best) + 8) best = n; return best; };
  const J = q.J, j = pick(J), a = clamp(ang(J[j[0] === 'h' ? 'e' + j[1] : 'k' + j[1]], J[j]), -.8, .8), k = supK(e), after = e.t - e.end; if (after > 12) return;
  const r = (24 + 18 * k + (k >= 1 ? 14 : 0)), [x, y] = clear(e.J, (q.X - e.X) * e.d + J[j][0] + 42 + r * .25, Math.max(r, J[j][1] + 14), r * 1.35, null);
  alpha(after > 0 ? 1 - after / 12 : .93, () => { if (back) tail(x, y, a, r * .9, 1); if (!back) at(x, y, a, () => (j[0] === 'f' ? foot : fist)(r)); }); }

function impact(e, x, y, r) { const k = e.hit / 14; if (!(e.hit > 0) || e.hit > 14) return; const hd = e.J.head; if (Math.abs(y - hd[1]) < r + 20) x = Math.max(x, hd[0] + 14 + r * .55); alpha(1 - k * k, () => { const out = eo(k * 1.6);
  brick(x - r * .3, y, r * (1.5 + out * 1.3), r * (1.7 + out * 1.3), -48, 48, r * .55 * (1 - k * .5));
  for (let i = 0; i < 3; i++) slab(x, y, -.85 + i * .85 + (rnd(i + 2) - .5) * .25, r * (.5 + out * 1.1), r * (1.0 + out * 1.0), r * .34 * (1 - k * .6));
  if (e.hit < 6) ball(x, y, r * .55 * (1 - e.hit / 9)); }); }
/* the blunt tail of a flying blow: one fat drop of qi behind it */
const tail = (x, y, a, r, k) => at(x, y, a, () => { blob(U([[-.2, -.95], [-1.6 * k, -.6], [-3.0 * k, -.22], [-3.1 * k, .18], [-1.6 * k, .65], [-.2, .95]], r), COB, NAV, 3); blob(U([[-.4, -.55], [-1.7 * k, -.25], [-2.5 * k, .02], [-1.6 * k, .36], [-.4, .6]], r), CYA); cap(-1.5 * k * r, .05 * r, -.7 * r, .08 * r, .26 * r, WHT, null); });
/* the two great forearms of the lariat: half = -1 behind him, +1 in front */
function lariat(e, cx, cy, rx, ry, spin, r, half, tilt = 0) { for (let i = 0; i < 2; i++) { const q = spin + i * Math.PI, sn = Math.sin(q), pos = (a, k) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k + Math.cos(a) * tilt];
    const mid = q + 1.25; if ((Math.sin(mid) < 0 ? 1 : -1) === half) { const O = [], I = []; for (let j = 0; j <= 8; j++) { const a = q + .45 + j * .2, t = 1 - j / 11; O.push(pos(a, 1 + .15 * t)); I.unshift(pos(a, 1 - .15 * t)); } poly(O.concat(I), CYA, NAV, 2.5); }
    if ((sn < 0 ? 1 : -1) !== half) continue; const k = 1 - sn * .22, A = pos(q, .34), B = pos(q, .92), F = pos(q, 1.02), an = Math.atan2(B[1] - A[1], B[0] - A[0]);
    cap(A[0], A[1], B[0], B[1], r * 1.15 * k, COB, NAV, 3); cap(A[0], A[1] + r * .24 * k, B[0], B[1] + r * .24 * k, r * .42 * k, CYA, null); at(F[0], F[1], an, () => fist(r * k)); } }
/* the light of his supers: a wall of fat flat flames standing behind him */
function flames(e, k) { if (k <= 0) return; const J = e.J, base = e.y > 4 ? J.hip[1] - 60 : 0; alpha(k, () => { [[-62, 78], [58, 74], [-36, 128], [32, 116], [-8, 172]].forEach(([dx, h0], i) => { const w = 27 - (i < 2 ? 5 : 0), h = h0 * (1 + .1 * Math.sin(e.fr * .31 + i * 2.1)) * (.6 + .4 * k), sw = Math.sin(e.fr * .23 + i * 1.7) * 9, x = J.hip[0] + dx;
    /* a fat tongue of flame: a round belly, an S bend, a soft curled tip */
    const F = (s, hh) => { const W = w * s, lean = (i % 2 ? 1 : -1) * 6 + sw; return [[x - W * .6, base], [x - W * 1.15, base + hh * .26], [x - W * .8, base + hh * .5], [x - W * .1 + lean * .2, base + hh * .66], [x + lean * .5 - 2, base + hh * .86], [x + lean * 1.4, base + hh], [x + lean * .7 + W * .34, base + hh * .8], [x + W * .72, base + hh * .56], [x + W * 1.15, base + hh * .28], [x + W * .6, base]]; };
    blob(F(1, h), COB, NAV, 3); blob(F(.62, h * .66), CYA); if (i > 1) blob(F(.28, h * .34), WHT); }); }); }

function fx(e) {
  const f = e.f, J = e.J, L = e.label, s = e.state, mv = e.mv;
  if (mv && f.lkbMv !== mv) { f.lkbMv = mv; f.lkbF = null; }
  /* landing: a stamp with two tiles */
  if (s === 'jump' || e.y > 4) f.lkbAir = game.frame; else if (f.lkbAir === game.frame - 1 && s !== 'knock') { f.lkbLand = game.frame; f.lkbLX = f.x; }
  const ld = game.frame - (f.lkbLand || -99); if (ld >= 0 && ld < 16) { const x = (f.lkbLX - f.x) * f.facing; crack(x, 40, 1 - ld / 16); tiles(x, ld / 16, 2, 13, 46); }
  if (s === 'stand' && !mv) { const c = (e.fr + f.side * 110) % 220; for (const c0 of [18, 30]) if (c >= c0 && c < c0 + 9) spark((J.h1[0] + J.h2[0]) / 2 + 3, (J.h1[1] + J.h2[1]) / 2, 17, (c - c0) / 9); }
  if (s === 'walk' && e.y <= 0) { const q = (e.fr * .2 / Math.PI) % 1; if (q < .6) crack(J.f1[0], 14, .8 - q); }
  if (s === 'dash') { const k = ss((e.st + 1) / 4); at(J.sh[0] + 24, J.sh[1] - 10, -.12, () => prow(25 * (.5 + .5 * k))); for (let i = 0; i < 2; i++) slab(J.sh[0] - 6, J.sh[1] - 24 - i * 30, Math.PI, 22, 46 + i * 12, 6); }
  if (s === 'guard' || s === 'blockstun') { const jolt = s === 'blockstun' && e.st < 8 ? 1 - e.st / 8 : 0, k = ss((e.st + 2) / 4); for (const [n, en, dx] of [['h2', 'e2', 10], ['h1', 'e1', 16]]) { const h = J[n], el = J[en], x = mix(el[0], h[0], .62) + dx - jolt * 7, y = mix(el[1], h[1], .62) - 6, top = J.head[1] - 14; const r = 14.5 * k; at(x, Math.min(y, top - r * .7), n === 'h1' ? -.6 : .6, () => { cap(0, -r, 0, r * .6, r * 1.35, COB); cap(r * .14, -r * .8, r * .14, r * .4, r * .6, CYA, null); disc(r * .2, r * .5, r * .24, WHT); }); } if (jolt > 0) spark(J.h1[0] + 24, J.h1[1] - 8, 22, 1 - jolt); }
  if (!mv) { return; }
  if (SUPER.test(L)) { phantom(e); if (e.hit > 0 && e.hit < 14) impact(e, (f.lkbF || J.h1[0] + 30) - 6, f.lkbY || J.h1[1], 22 + 26 * supK(e)); return; }
  const O = OBJ[L]; if (O) blow(e, O);
  else if (L === 'Iron Brow') { if (e.t >= e.S - 2 && e.t < e.end + 8) { const h = J.head, k = e.live && e.t - e.S <= 3 ? 1.15 : 1, a = e.t > e.end ? 1 - (e.t - e.end) / 8 : 1; f.lkbF = front(e) || f.lkbF; f.lkbY = h[1];
      alpha(a, () => { at(h[0] + 36, h[1] + 5, -.12, () => { prow(21 * k); }); for (let i = 0; i < 3; i++) slab(h[0] - 4, h[1] + 18 - i * 30, Math.PI - (i - 1) * .12, 20, 52 - i * 6, 6.5); }); } }
  else if (L === 'Shoulder Charge' || L === 'Guard Dash') { const g = L === 'Guard Dash', k = ss((e.t - 2) / 6), after = e.t - e.end; if (e.t > 1 && after < 10) { const r = (g ? 36 : 29) * (.5 + .5 * k) * (e.live && e.t - e.S <= 3 ? 1.15 : 1); let x = Math.max(J.sh[0] + r * .78, J.head[0] + 13 + r * .55); if (e.live && front(e) != null) { x = Math.max(Math.min(x, front(e) + 8 - r), J.head[0] + 13 + r * .55); f.lkbF = front(e); f.lkbY = J.sh[1] - 12; }
      alpha(after > 0 ? 1 - after / 10 : 1, () => { for (let i = 0; i < 3; i++) slab(J.sh[0] - 12, J.sh[1] + 10 - i * 34, Math.PI, 16, (44 + 24 * (i === 1)) * k, g ? 9 : 7); at(x, J.sh[1] - 12, -.1, () => prow(r)); if (g) brick(x - r * .2, J.sh[1] - 12, r * 1.75, r * 1.75, -55, 55, 10); });
      if (e.t < e.S && e.y <= 0) tiles(J.f2[0], (e.t % 8) / 8, 1, 10); } }
  else if (L === 'Grab') { if (e.t >= e.S - 8 && e.t < e.end + 6) { const k = e.t < e.S ? ss((e.t - e.S + 8) / 8) : 1, open = e.t < e.S ? 1 : 0, y = J.h1[1], x = clear(J, J.h1[0] + 4, y, 30, null)[0]; for (const d of [1, -1]) at(x, y + d * (10 + 12 * open), 0, () => { const q = 15 * k; poly([[-q, d * q * .1], [-q * .7, d * q], [q * .9, d * q * .85], [q * 1.3, d * q * .15], [q * .9, -d * q * .35], [q * .5, d * q * .2], [-q * .5, d * q * .25], [-q * .7, -d * q * .15]], COB, NAV, 2.5); poly([[-q * .5, d * q * .75], [q * .7, d * q * .65], [q * .95, d * q * .3], [-q * .4, d * q * .4]], CYA); disc(q * .1, d * q * .5, q * .18, WHT); }); } }
  else if (PARRY.test(L)) { if (e.t >= e.S - 2 && e.t <= e.end + 4) { const k = e.t > e.end ? 1 - (e.t - e.end) / 5 : ss((e.t - e.S + 3) / 3), x = Math.max(J.h1[0] + 26, J.h2[0] + 26, J.head[0] + 46), y = Math.min((J.h1[1] + J.h2[1]) / 2, J.head[1] - 26); for (const d of [-1, 1]) at(x + d * 3, y, d * .62, () => { const r = 15 * k; cap(0, -r * 2.4, 0, r * .9, r * 1.25, d > 0 ? COB : BLU, NAV, 3.5); cap(r * .2, -r * 2.2, r * .2, r * .6, r * .45, CYA, null); at(0, r * 1.7, Math.PI / 2, () => fist(r * .95)); }); if (e.hit > 0 && e.hit < 12) impact(e, x + 10, y, 24); } return; }
  else if (/Qi Wave|Qi Blast/.test(L)) { if (e.t < e.S) { const k = ss(e.t / e.S), h = J.h1[0] > J.h2[0] ? J.h1 : J.h2, x = h[0] + 18, y = Math.min(h[1], J.head[1] - 26); ball(x, y, 6 + 15 * k); for (let i = 0; i < 2; i++) { const q = i * 180 - e.fr * 14; brick(x, y, 42 - 14 * k, 42 - 14 * k, q, q + 80, 8); } } else if (e.t < e.S + 9) { const x = Math.max(J.h1[0], J.h2[0]) + 14, y = (J.h1[1] + J.h2[1]) / 2, k = (e.t - e.S) / 9; alpha(1 - k, () => { brick(x - 20, y, 34 + k * 40, 40 + k * 40, -55, 55, 14 * (1 - k)); for (const i of [-1, 1]) slab(x, y, i * .8, 8 + k * 30, 30 + k * 38, 10 * (1 - k)); }); } }
  else if (L === 'Earth Stomp') { const up = e.t < e.S - 2; if (up) { const k = ss(e.t / e.S); at(J.f1[0] + 4, J.f1[1] + 2, 0, () => foot(9 + 15 * k)); } else if (e.t < e.end + 6) { const k = clamp((e.t - e.S + 2) / 18, 0, 1), x = J.f1[0] + 6; alpha(1 - clamp((e.t - e.end) / 6, 0, 1), () => at(x, 20, 0, () => foot(e.t <= e.S + 3 ? 28 : 23))); crack(x + 6, 56, 1 - k * .7); tiles(x + 6, k, 5, 14, 62); } }
  else if (L === 'Cyclone Lariat' || L === 'Cyclone Air Kick') { const air = L !== 'Cyclone Lariat', a = e.t < e.S ? ss(e.t / e.S) : e.t > e.end ? 1 - (e.t - e.end) / 9 : 1; if (a > 0) { const cx = J.sh[0] - 4, cy = air ? J.sh[1] - 40 : J.sh[1] - 38; alpha(a, () => { lariat(e, cx, cy, 62 + 10 * a, air ? 44 : 20, e.fr * .34, 11 + 4 * a, 1, air ? 16 : 0); if (air && e.live) at(J.f1[0], J.f1[1], ang(J.k1, J.f1), () => foot(19)); }); f.lkbF = J.sh[0] + 66; f.lkbY = cy; } }
  else { const j = J.h1[0] >= J.f1[0] ? 'h1' : 'f1'; if (e.live) at(J[j][0], J[j][1], ang(J[j === 'h1' ? 'e1' : 'k1'], J[j]), () => (j === 'h1' ? fist : foot)(18)); f.lkbF = front(e) || f.lkbF; }
  if (L !== 'Grab' && e.hit > 0 && e.hit < 14) { const O2 = OBJ[L], big = O2 ? O2.r : 28; impact(e, f.lkbF != null ? f.lkbF - 6 : J.h1[0] + 16, f.lkbY != null ? f.lkbY : J.h1[1], big); if (O2 && O2.big && e.y < 30) tiles(f.lkbF || 60, e.hit / 14, 3, 12, 34); }
}
function bg(e) {
  const f = e.f, J = e.J, L = e.label, mv = e.mv; if (f.hidden) return;
  if (e.state !== 'down' && e.state !== 'getup') tails(e);
  if (mv && (SUPER.test(L) || L === 'Power-up')) { flames(e, Math.min(1, (e.t + 1) / 6) * (e.t > e.end ? clamp(1 - (e.t - e.end) / 12, 0, 1) : 1)); }
  if (mv && SUPER.test(L)) phantom(e, true); else if (mv && OBJ[L] && OBJ[L].comet) blow(e, OBJ[L], true);
  if (mv && (L === 'Cyclone Lariat' || L === 'Cyclone Air Kick')) { const air = L !== 'Cyclone Lariat', a = e.t < e.S ? ss(e.t / e.S) : e.t > e.end ? 1 - (e.t - e.end) / 9 : 1; if (a > 0) alpha(a, () => lariat(e, J.sh[0] - 4, air ? J.sh[1] - 40 : J.sh[1] - 38, 62 + 10 * a, air ? 44 : 20, e.fr * .34, 11 + 4 * a, -1, air ? 16 : 0)); }
  /* armor: two solid plates at his back and shins (amber rim = armor) */
  if (typeof armorLive === 'function' && armorLive(f)) { const pulse = f.armorT && game.frame - f.armorT < 10 ? 1.35 : 1 + .08 * Math.sin(e.fr * .5); for (const [x, y, r] of [[J.sh[0] - 24, J.sh[1] - 2, 15], [J.sh[0] - 27, J.sh[1] - 32, 11]]) { disc(x, y, r * pulse + 4, '#ffb13c', NAV, 2.5); ball(x, y, r * pulse - 2); } }
}
LOOK.brawler = { mute: true, pose, bg, fx };

/* ---------- his shots: a faceted orb, a row of jagged tiles ---------- */
{ const b = drawProjBase; drawProjBase = function (p) { const o = p.owner; if (!o || o.key !== 'brawler' || !(p.type === 'qi' || p.type === 'orb' || p.type === 'wave')) return b.apply(this, arguments);
  const d = p.dir || Math.sign(p.vx) || 1; ctx.save(); ctx.translate(p.x, p.type === 'wave' ? GROUND : GROUND - p.y); ctx.scale(d, -1); ctx.lineJoin = 'round';
  if (p.type === 'wave') { const w = p.w || 24; for (let i = 3; i >= 0; i--) { const x = w - i * w * .66, h = [34, 26, 18, 11][i] * (1 + .12 * Math.sin(p.t * .9 + i * 2)); blob([[x - 14, 0], [x - 14, 0], [x - 9, h * .8], [x + 2, h * 1.08], [x + 12, h * .7], [x + 12, 0], [x + 12, 0]], COB, NAV, 2.5); blob([[x - 8, h * .45], [x - 3, h * .86], [x + 7, h * .84], [x + 4, h * .4]], CYA); if (!i) disc(x + 2, h * .6, 4.5, WHT); } tile(w + 8, 3 + Math.abs(Math.sin(p.t * .5)) * 9, -.4, 8); }
  else { const r = Math.max(14, (p.r || 20)) * (p.big ? 1.3 : 1.05), tk = clamp(p.t / 12, .15, 1);
    tail(-r * .2, 0, Math.sin(p.t * .5) * .05, r * 1.05, tk * .9); for (const d of [1, -1]) taper(-r * .9, d * r * 1.1, r * (.3 + 1.8 * tk), r * .18, d > 0 ? CYA : BLU); fist(r); }
  ctx.restore(); }; }
/* his old soft bubbles of qi, and his old armor shell: off */
{ const base = parts.push; parts.push = function (...a) { if (typeof fighters !== 'undefined' && fighters.some(f => f.key === 'brawler')) a = a.filter(q => !(q.type === 'aura' && (q.col === '125,235,255' || LK_CUR && LK_CUR.key === 'brawler') || (q.type === 'hex' || q.type === 'crack' || q.type === 'wcol') && LK_CUR && LK_CUR.key === 'brawler')); return a.length ? base.apply(this, a) : this.length; }; }
if (typeof drawAura === 'function') { const b = drawAura; drawAura = function (J, key) { return key === 'brawler' ? undefined : b.apply(this, arguments); }; }
let lkbShell = false; { const b = hasArmor; hasArmor = function (f) { return lkbShell && f && f.key === 'brawler' ? false : b.apply(this, arguments); }; }
/* the old thin armor shell and ghost outlines are not drawn for him (drawing only: the flag is put back at once; the solid amber plates replace them) */
{ const b = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'brawler') return b.apply(this, arguments); const inv = f.airInvOn, ca = f.cancelArmorT, cg = f.cancelGuardT, tr = f.kTkTrail; f.airInvOn = true; f.cancelArmorT = 0; f.cancelGuardT = 0; f.kTkTrail = null;
  const st = ctx.stroke; ctx.stroke = function () { const c = String(this.strokeStyle); if (c.startsWith('rgba(255, 235, 210') || c.startsWith('rgba(255, 225, 180')) return; return st.apply(this, arguments); }; lkbShell = true;
  try { return b.apply(this, arguments); } finally { ctx.stroke = st; lkbShell = false; f.airInvOn = inv; f.cancelArmorT = ca; f.cancelGuardT = cg; f.kTkTrail = tr; } }; }
{ const b = drawBody; drawBody = function (key, pose, x, y, face, hu, o) { if (key === 'brawler' && LKF_NOW && o && o.alpha != null && o.alpha < .5) return; return b.apply(this, arguments); }; }
}
