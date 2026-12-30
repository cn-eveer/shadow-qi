'use strict';
/* Tetsu, final pass: FILM LIGHT + qi burning on his own limbs. Drawing only. */
{
const { P: PS, clamp, mix, eo, ss, rnd, alpha, at, arc, stroke, path } = LK;
const P = PAL.brawler, WARM = '#ffb066';
const sc = f => f.ch.scale || 1;
const smooth = (pts, col) => { const n = pts.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; ctx.beginPath(); const s = m(pts[n - 1], pts[0]); ctx.moveTo(s[0], s[1]); for (let i = 0; i < n; i++) { const q = m(pts[i], pts[(i + 1) % n]); ctx.quadraticCurveTo(pts[i][0], pts[i][1], q[0], q[1]); } ctx.fillStyle = col; ctx.fill(); };
const U = (p, r) => p.map(q => [q[0] * r, q[1] * r]);
const taper = (pts, w, col) => stroke(pts, u => Math.sin(Math.PI * clamp(u, 0, 1)) * w, [[1, col]]);
const tail = (pts, w, col) => stroke(pts, u => Math.pow(u, 1.4) * w, [[1, col]]);

/* ---------- QI BURNING ON HIS OWN LIMB: everything is drawn along his real joints ---------- */
const BASE = { h1: 'e1', h2: 'e2', f1: 'k1', f2: 'k2' };
/* where a joint was k frames ago, in today's local coords */
const was = (e, n, k) => { const T = e.f.lkT || [], o = T[T.length - 1 - k]; return o ? [(o.X - e.X) * e.d + o.J[n][0], o.J[n][1]] : e.J[n]; };
/* the trailing direction: opposite to the way it moved, else back along the limb */
const trail = (e, n, base) => { const p = e.J[n]; for (const k of [1, 2, 4]) { const q = was(e, n, k), l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > 7 && l < 140) return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; } const dx = base[0] - p[0], dy = base[1] - p[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
let sc_ = 1;
/* light hugging a chain of joints: a soft sleeve just outside the skin and two bright edges */
const sleeve = (pts, k, w, skin = 7) => { if (w <= 0) return; const R = skin * sc_ + 5 * Math.min(1.3, k);
  LT.add(.34 * w, () => stroke(pts, u => R * (.55 + .5 * u), [[1, P.halo]])); LT.add(.2 * w, () => stroke(pts, u => R * .55 * (.5 + u * .5), [[1, P.mid]]));
  for (const d of [-1, 1]) { const q = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, o = d * (skin * sc_ + 1.5) * (.7 + .3 * i / (pts.length - 1)); return [p[0] - dy / l * o, p[1] + dx / l * o]; });
    alpha(.85 * w, () => taper(q, 1.3 + 1.1 * k, P.mid)); alpha(w * Math.min(1, k), () => taper(q, .5 + .5 * k, P.core)); } };
/* one flame tongue: thick at the root, thin and curling at the tip */
const tongue = (x, y, dx, dy, len, w, sway, col, al) => { const nx = -dy, ny = dx; alpha(al, () => stroke([[x, y], [x + dx * len * .35 + nx * sway * .9, y + dy * len * .35 + ny * sway * .9], [x + dx * len * .68 - nx * sway * .5, y + dy * len * .68 - ny * sway * .5], [x + dx * len + nx * sway, y + dy * len + ny * sway]], u => w * Math.pow(1 - u, .9) * Math.min(1, u * 5 + .55), [[1, col]])); };
const tongues = (e, p, t, k, w, n = 3, seed = 0) => { const nx = -t[1], ny = t[0]; for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) * 2 - 1 : 0, fl = .7 + .5 * rnd(i + seed + Math.floor(e.fr / 2) * 7), sway = Math.sin(e.fr * .9 + i * 2.1 + seed) * 3.5 * k;
    const x = p[0] + nx * u * 7 * sc_, y = p[1] + ny * u * 7 * sc_; let len = (17 + 17 * k) * fl * (1 - .25 * Math.abs(u)); const h = e.J.head; if (Math.hypot(x + t[0] * len - h[0], y + t[1] * len - h[1]) < 20) len *= .35;
    tongue(x, y, t[0], t[1], len, 3.4 * k * w + 1, sway, P.deep, .9 * w); tongue(x, y, t[0], t[1], len * .72, 2.2 * k * w + .7, sway * .8, P.mid, w); tongue(x, y, t[0], t[1], len * .38, 1.5 * k * w + .4, sway * .5, P.core, w); } };
/* a whole burning limb: n = 'h1' | 'h2' | 'f1' | 'f2'; k = strength, w = presence */
const burn = (e, n, k, w, o = {}) => { if (w <= .02) return; sc_ = sc(e.f); const J = e.J, tip = J[n], base = J[BASE[n]], leg = n[0] === 'f';
  const dx = tip[0] - base[0], dy = tip[1] - base[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, m = [mix(base[0], tip[0], .5), mix(base[1], tip[1], .5)], end = [tip[0] + ux * 4 * sc_, tip[1] + uy * 4 * sc_];
  const t = o.t || trail(e, n, base);
  LT.orbL(tip[0], tip[1], (15 + 9 * k) * sc_, P.halo, .6 * w);
  sleeve(leg ? [o.hip ? J.hip : [mix(base[0], J.hip[0], .25), mix(base[1], J.hip[1], .25)], base, m, end] : [o.full ? J.sh : [mix(base[0], J.sh[0], .15), mix(base[1], J.sh[1], .15)], base, m, end], k, w, leg ? 8 : 6.5);
  if (o.n !== 0) tongues(e, [tip[0] - ux * 3, tip[1] - uy * 3], t, k, w, o.n || (k > 1.05 ? 4 : 3), (leg ? 11 : 0) + (n[1] === '2' ? 5 : 0));
  /* white-hot over the knuckles / the instep */
  const a0 = Math.atan2(uy, ux) / LK.RAD, r = (leg ? 9.5 : 8.5) * sc_, q = arc(tip[0], tip[1], r, r, a0 - 70, a0 + 70, 12);
  LT.orbL(end[0], end[1], (8 + 4 * k) * sc_, P.core, .75 * w * Math.min(1, k));
  alpha(w, () => taper(q, 1.8 + 1.8 * Math.min(1.4, k), P.core)); };
/* light flowing into the fist before the blow */
const gather = (e, n, v) => { if (v <= 0) return; const p = e.J[n]; LT.orbL(p[0], p[1], 12 + 12 * v, P.halo, .85 * v); LT.orbL(p[0], p[1], 5 + 6 * v, P.core, .8 * v);
  for (let i = 0; i < 4; i++) { const a = i * 1.62 + .5, u = (e.fr * .13 + i * .27) % 1, r0 = mix(34, 7, u), len = 15 * (1 - u * .6), x = p[0] + Math.cos(a) * r0, y = p[1] + Math.sin(a) * r0, h = e.J.head; if (Math.hypot(x - h[0], y - h[1]) < 18) continue;
    alpha(v * Math.sin(Math.PI * clamp(u, .05, .95)), () => taper([[x + Math.cos(a) * len, y + Math.sin(a) * len], [x + Math.cos(a + .25) * len * .4, y + Math.sin(a + .25) * len * .4], [x, y]], 1.9, i % 2 ? P.core : P.mid)); } };
const rearOf = (e, c) => e.J[c[0]][0] < e.J[c[1]][0] ? c[0] : c[1];
/* presence: rises over the 3 frames before the blow, holds, thins away */
const env = (a, hold = 6) => a < -3 ? 0 : a < 0 ? (a + 3.5) / 3.5 : a <= hold ? 1 : clamp(1 - (a - hold) / 8, 0, 1);
/* the blow lands: blunt burst and warm sparks at the knuckles */
const contact = (e, p, R, dir, seed = 0) => { if (!(e.hit > 0 && e.hit < 14)) return; const x = Math.max(p[0] + 6, Math.min(e.dist - 8, p[0] + 16)), blk = e.hitKind === 'block'; LT.burst(x, p[1], R * (blk ? .5 : .76), blk ? { ...P, acc: P.core } : P, e.hit - 1, dir, seed); if (!blk) warm(x, p[1], R * .55, e.hit - 1); };
/* the path the hand really travelled (Meteor Fist's comet tail) */
const paths = (e, n, w, W) => { if (w <= 0) return; const q = []; for (let k = 6; k >= 0; k--) q.push(was(e, n, k)); LT.add(.5 * w, () => tail(q, W * 2, P.halo)); alpha(w, () => tail(q, W, P.mid)); alpha(w, () => tail(q, W * .4, P.core)); };
/* warm orange sparks of an impact */
const warm = (x, y, R, h) => { if (h < 0 || h > 9) return; const g = eo((h + 1) / 6), f = clamp((h - 2) / 7, 0, 1); for (let i = 0; i < 6; i++) { const a = -1.3 + i * .52 + (rnd(i + 9) - .5) * .4; LT.spike(x, y, a, R * mix(.3, 1.35, g), R * mix(.8, 1.9, g), 2.8 * (1 - f), WARM); } };

/* ---------- which blow is which ---------- */
const NORMAL = {
  'Qi Jab': { s: 'lance', W: 24, len: 84, R: 34 }, 'Qi Palm': { s: 'lance', W: 46, len: 118, ext: 24, R: 50 },
  'Quick Kick': { s: 'lance', W: 28, R: 36, len: 96 }, 'Axe Kick': { s: 'cres', W: 34, arc: [72, -20], R: 46 },
  'Low Jab': { s: 'lance', W: 18, len: 96, R: 30 }, 'Rising Fist': { s: 'cres', W: 40, arc: [-75, 70], R: 50 },
  'Low Kick': { s: 'lance', W: 24, len: 110, R: 32 }, 'Qi Sweep': { s: 'cres', W: 40, fl: .38, arc: [195, 352], R: 46 },
  'Air Jab': { s: 'lance', W: 26, R: 34 }, 'Air Palm': { s: 'lance', W: 42, R: 46 }, 'Air Kick': { s: 'lance', W: 30, R: 38, len: 100 }, 'Axe Drop': { s: 'cres', W: 44, arc: [120, -40], R: 52 },
};
/* techniques: which limb burns, how strong, which smear */
const TECH = {
  'Meteor Fist': ['h', 1.35, { s: 'none' }], 'Qi Drive Palm': ['h', 1.15, { s: 'lance', W: 26, len: 120, ext: 8 }], 'Qi Scoop': ['h', 1.1, { s: 'none' }],
  'Meteor Elbow': ['e', 1.1, { s: 'none' }], 'Meteor Kick': ['f', 1.3, { s: 'lance', W: 28, ext: 8 }],
  'Qi Push Palm': ['h', 1, { s: 'lance', W: 24, ext: 8 }], 'Rush Kick': ['f', 1, { s: 'lance', W: 26, ext: 8 }],
  'Wall Smash Palm': ['h', 1.45, { s: 'lance', W: 36, len: 130, ext: 8 }], 'Falling Qi Hammer': ['h', 1.35, { s: 'cres', W: 34, ext: 6 }],
  'Iron Brow': ['head', 1, { s: 'none' }], 'Shoulder Charge': ['sh', 1.3, { s: 'none' }], 'Guard Dash': ['sh', 1.5, { s: 'none' }],
};
const frontLimb = (e, s) => { const J = e.J; if (s === 'h') return J.h1[0] >= J.h2[0] ? 'h1' : 'h2'; return J.f1[0] + J.f1[1] * .6 >= J.f2[0] + J.f2[1] * .6 ? 'f1' : 'f2'; };
function technique(e0, T) { const e = own(e0), [kind, k, so] = T, J = e.J, L = e.label, B = LT.beat(e); if (!B) return; sc_ = sc(e.f); let a = B.a;
  const travel = e.live && !(e.hit > 0) && (Math.abs(e.vx) > 2 || e.y > 4); if (travel && a > 3) a = 3; if (e.hit > 0 && a > 3) a = Math.max(3, Math.min(a, e.hit + 2));
  const w = env(a, 7), n = kind === 'h' || kind === 'f' ? frontLimb(e, kind) : null;
  if (a < -3) gather(e, kind === 'f' ? rearOf(e, ['f1', 'f2']) : rearOf(e, ['h1', 'h2']), clamp(e.t / Math.max(1, e.S - 3), 0, 1));
  const R = LT.strike(e, P, { R: 46, ...so, noBurst: true });
  if (travel) LT.rush(e, P, J.hip[1] - 14, J.sh[1] + 4, 96);
  let tip;
  if (n) { const j = R && R.L.j && R.L.j[0] === n[0] ? R.L.j : n; tip = J[j];
    if (w > 0 && L === 'Meteor Fist') paths(e, j, w, 9);
    burn(e, j, k, w, { full: true, hip: kind === 'f', t: travel ? [-1, 0] : null });
    if (L === 'Qi Drive Palm' || L === 'Wall Smash Palm') cone(e, tip, a, L === 'Qi Drive Palm' ? 62 : 74); }
  else if (kind === 'e') { const j = J.e1[0] >= J.e2[0] ? '1' : '2'; tip = J['e' + j]; sleeve([J['h' + j], tip, J.sh], k, w, 7); if (w > 0) { LT.orbL(tip[0], tip[1], 14, P.core, .8 * w); tongues(e, tip, trail(e, 'e' + j, J.sh), k, w, 3, 3); } }
  else if (kind === 'sh') { const j = J.h1[0] >= J.h2[0] ? '1' : '2', el = J['e' + j], h = J['h' + j]; tip = [J.sh[0] + 9 * sc_, J.sh[1] - 2];
    if (w > 0) { LT.orbL(J.sh[0] + 6, J.sh[1] - 4, 26, P.halo, .65 * w); sleeve([J.sh, el, [mix(el[0], h[0], .5), mix(el[1], h[1], .5)], h], k, w, 8); const r = 15 * sc_, q = arc(J.sh[0], J.sh[1] - 4, r, r, -75, 55, 14); alpha(w, () => taper(q, 4, P.core)); tongues(e, [J.sh[0] - 2, J.sh[1] + 3], [-1, .12], k, w, 4, 7); tongues(e, el, [-1, -.05], k * .8, w, 2, 9); }
    if (travel) LT.rush(e, P, J.hip[1] - 34, J.sh[1] + 14, 120); tip = [Math.max(tip[0], h[0]), mix(J.sh[1], h[1], .4)]; }
  else { const h = J.head; tip = [h[0] + 12 * sc_, h[1] + 6]; if (w > 0) { const q = arc(h[0], h[1], 15 * sc_, 15 * sc_, 8, 100, 14); alpha(w, () => taper(q, 4.2, P.mid)); alpha(w, () => taper(q, 2, P.core)); LT.orbL(tip[0], tip[1] + 4, 14, P.halo, .7 * w); tongues(e, [h[0] - 2, h[1] + 14 * sc_], [-1, .1], k, w, 3, 2); } }
  if (L === 'Qi Scoop' && w > 0) { const nm = frontLimb(e, 'h'), h = J[nm], r = Math.hypot(h[0] - J.hip[0], h[1] - J.hip[1]), a1 = Math.atan2(h[1] - J.hip[1], h[0] - J.hip[0]) / LK.RAD; LT.cres(J.hip[0], J.hip[1], r, J.hip[1], -96, Math.max(-20, a1), 28, P, clamp((a + 3) / 4, 0, 1), clamp((a - 5) / 8, 0, 1)); burn(e, nm, k, w, { full: true }); tip = h; }
  contact(e, tip, 40 + 8 * k, so.s === 'cres' ? 25 : 0, 3);
  if (e.hit > 0 && e.hit < 14 && e.y < 24 && /Meteor|Smash|Hammer|Guard|Shoulder/.test(L)) LT.floor(tip[0] + 8, 54, P, e.hit - 1, 4);
}
/* the flat shock cone pushed out of an open palm */
const cone = (e, p, a, L) => { if (a < 0 || a > 10) return; const g = eo((a + 1) / 4), f = clamp((a - 3) / 7, 0, 1), x = p[0] + 5, y = p[1];
  for (const d of [-1, 1]) alpha(1 - f, () => { taper([[x, y + d * 7], [x + L * .45 * g, y + d * 15 * g], [x + L * g, y + d * 27 * g]], 3.4 * (1 - f), P.mid); taper([[x, y + d * 7], [x + L * .4 * g, y + d * 14 * g], [x + L * .75 * g, y + d * 21 * g]], 1.5, P.core); });
  for (const [u, r] of [[.42, 17], [.8, 27]]) { const q = arc(x + L * u * g - r * .45, y, r * .5, r * g, -62, 62, 12); alpha((1 - f) * .9, () => taper(q, 2.8, u < .5 ? P.core : P.mid)); } };
const { lerpP } = LK;
const prog = e => { const H = e.mv && e.mv.kHits; if (!H || !H.length) return clamp((e.t - e.S) / Math.max(1, e.ac), 0, 1); let n = 0; for (const h of H) if (e.f.mf >= h.su - 1) n++; return clamp((n - 1) / Math.max(1, H.length - 1), 0, 1); };

/* some of his techniques keep hit rows later than the blow really comes out: time those from the move itself */
const own = e => { const mv = e.mv; if (!mv || e.sup || !mv.kHits || !mv.kHits.length || mv.kHits[0].su <= (mv.startup || 0) + 3) return e; return { ...e, mv: mv.lkb2 || (mv.lkb2 = Object.create(mv, { kHits: { value: null } })) }; };

/* ---------- in front ---------- */
/* guard and parry: his forearms themselves burn */
const guardArms = (e, w, k) => { if (w <= 0) return; sc_ = sc(e.f); for (const n of ['2', '1']) { const el = e.J['e' + n], h = e.J['h' + n], m = [mix(el[0], h[0], .5), mix(el[1], h[1], .5)]; LT.orbL(m[0], m[1], 19, P.halo, .6 * w); sleeve([el, m, h], k, w * (n === '1' ? 1 : .75), 6.5); if (n === '1') tongues(e, h, [-.3, .95], k * .55, w * .9, 2, 1); } };
function fx(e) {
  const f = e.f, J = e.J, L = e.label, s = e.state, mv = e.mv; sc_ = sc(f);
  if (s === 'jump' || e.y > 4) f.lkbAir = game.frame; else if (f.lkbAir === game.frame - 1 && s !== 'knock' && s !== 'hitstun') { f.lkbLand = game.frame; f.lkbLX = f.x; }
  const ld = game.frame - (f.lkbLand || -99); if (ld >= 0 && ld < 15) LT.floor((f.lkbLX - f.x) * f.facing, 46, P, ld, 2);
  if (!mv) {
    if (s === 'stand') { const c = (e.fr + f.side * 110) % 220; for (const [n, c0] of [['h1', 18], ['h2', 30]]) if (c >= c0 && c < c0 + 9) { const h = c - c0, p = J[n], w = 1 - h / 9; LT.orbL(p[0], p[1], 15, P.halo, w); LT.orbL(p[0], p[1], 7, P.core, .7 * w); tongues(e, p, [-.25, .97], .35, w, 2, c0); } }
    if (s === 'dash') LT.rush(e, P, J.hip[1] - 14, J.sh[1] + 4, 100);
    if (s === 'guard' || s === 'blockstun') { const k = ss((e.st + 2) / 4), jolt = s === 'blockstun' && e.st < 9 ? 1 - e.st / 9 : 0; guardArms(e, k * (.7 + .3 * jolt), .6 + jolt * .7); if (jolt > 0) { const x = Math.max(J.h1[0], J.h2[0]) + 7, y = (J.h1[1] + J.h2[1]) / 2; LT.burst(x, y, 30, P, Math.floor(e.st), 0, 9); warm(x, y, 22, e.st); } }
    return; }
  if (e.sup) return;
  const N = NORMAL[L];
  if (N) { const heavy = N.R > 45, kick = KICKY(L), B = LT.beat(e), hi = J.f1[1] >= J.f2[1] ? J.f1 : J.f2, high = /Quick Kick|Axe Kick|Air Kick|Axe Drop/.test(L);
    const R = LT.strike(e, P, { ...N, ext: 7, k: 1, noBurst: true, ...(high ? { at: hi } : {}) }); if (!B) return;
    let n = R && R.L.j; if (high) n = J.f1[1] >= J.f2[1] ? 'f1' : 'f2'; if (!n || n[0] !== (kick ? 'f' : 'h')) n = frontLimb(e, kick ? 'f' : 'h');
    burn(e, n, heavy ? .95 : .5, env(B.a, heavy ? 6 : 3), { n: heavy ? 3 : 2, hip: /Axe/.test(L) });
    contact(e, J[n], N.R * .95, L === 'Rising Fist' ? 50 : /Axe/.test(L) ? -50 : 0, 2); return; }
  const T = TECH[L]; if (T) return technique(e, T);
  const a = e.t - e.S, out = e.t > e.end ? clamp(1 - (e.t - e.end) / 8, 0, 1) : 1;
  if (/Parry/.test(L)) { guardArms(e, e.t < e.S ? ss((e.t - e.S + 5) / 5) : out, 1.15); if (e.hit > 0) { const x = Math.max(J.h1[0], J.h2[0]) + 9, y = (J.h1[1] + J.h2[1]) / 2; LT.burst(x, y, 50, P, e.hit - 1, 0, 6); warm(x, y, 34, e.hit - 1); } return; }
  if (/Qi Wave|Qi Blast/.test(L)) { if (e.t < e.S) { const k = ss(e.t / e.S); gather(e, 'h1', k); gather(e, 'h2', k); } else if (a < 9) { const w = 1 - clamp((a - 3) / 6, 0, 1); burn(e, 'h2', .8, w, { n: 2, t: [-1, -.2] }); burn(e, 'h1', 1, w, { t: [-1, .2] }); const p = J[frontLimb(e, 'h')]; LT.burst(p[0] + 8, p[1], 34, P, a + 1, 0, 11); } return; }
  if (L === 'Earth Stomp') { const n = J.f1[0] >= J.f2[0] ? 'f1' : 'f2', p = J[n]; if (e.t < e.S) { const k = ss(e.t / e.S); gather(e, n, k); sleeve([J.hip, J[BASE[n]], p], .9, k, 8); } else { const x = p[0] + 8; burn(e, n, 1.3, env(a, 6), { hip: true, t: [-.25, .97] }); LT.floor(x, 82, P, a, 1); if (a < 8) { LT.burst(x, 9, 44, P, a + 1, 90, 2); warm(x, 9, 32, a); } for (let i = 0; i < 5 && a < 13; i++) tongue(x - 30 + i * 17, 2, (i - 2) * .12, .99, (26 + 20 * rnd(i + 2)) * Math.sin(Math.PI * clamp((a + 1) / 14, 0, 1)), 4, Math.sin(e.fr * .7 + i) * 3, i % 2 ? P.core : P.mid, 1); } return; }
  if (L === 'Cyclone Lariat' || L === 'Cyclone Air Kick') { lariat(e); return; }
  if (L === 'Grab') return; /* the throw re-places his hands after the pose: no light there, it would float beside him */
  if (L === 'Power-up') { const k = clamp(e.t / Math.max(1, e.S), 0, 1) * out; for (const n of ['h2', 'h1']) burn(e, n, 1.1, k, { t: [0, 1] }); if (e.t >= e.S) LT.floor(0, 80, P, e.t - e.S, 3); return; }
  LT.strike(e, P, { R: 48 });
}
const KICKY = L => /Kick|Sweep|Drop/.test(L);
/* the Lariat: both forearms burning, two thin crescents where they really went (the leg too in the air) */
function lariat(e) { const J = e.J, air = e.label !== 'Cyclone Lariat', a = e.t - e.S, end = e.t - e.end; if (e.t < e.S - 3) { gather(e, 'h1', e.t / e.S); gather(e, 'h2', e.t / e.S); return; } const w = end > 0 ? clamp(1 - end / 8, 0, 1) : clamp((a + 4) / 4, 0, 1); if (w <= 0) return;
  for (const n of ['h2', 'h1']) { paths(e, n, w * .9, 7); burn(e, n, 1.1, w, { full: true, n: 3 }); }
  [[J.sh[1] - 14, 70, 0], [J.sh[1] - 22, 62, 180]].forEach(([cy, rx, off]) => { const head = -e.fr * 24 + off; alpha(.85, () => LT.cres(J.sh[0], cy, rx, rx * .2, head + 150, head, 11, P, clamp((a + 3) / 4, 0, 1), clamp(end / 9, 0, 1), { thin: true })); });
  if (air) burn(e, J.f1[0] >= J.f2[0] ? 'f1' : 'f2', 1, w, { hip: true });
  contact(e, J[frontLimb(e, 'h')], 46, 0, 8); }
const GOLD = '#ffc75a', CREAM = '#fff6da';
const G = { halo: '#2f7bff', deep: '#ffb23c', mid: '#ffdc82', core: '#fffdf2', acc: '#ffb066' };
const hitsOf = e => (e.mv && e.mv.kHits) || [];
/* ---------- behind ---------- */
function tails(e) { const J = e.J, f = e.f, h = J.head, sh = J.sh; const up = Math.hypot(h[0] - sh[0], h[1] - sh[1]) || 1, ux = (h[0] - sh[0]) / up, uy = (h[1] - sh[1]) / up, s = sc(f), root = [h[0] - uy * -9 * s + ux * 3, h[1] - ux * 9 * s + uy * 3];
  const jolt = e.state === 'hitstun' || e.state === 'knock' ? 1 : e.hit > 0 && e.hit < 14 ? 1 - e.hit / 14 : 0, T = f.lkT || [], old = T.length > 3 ? T[T.length - 4] : null, lag = old ? clamp(((old.X - e.X) * e.d + old.J.head[0] - h[0]) * -.012, -.3, .45) : 0, lagY = old ? clamp((old.J.head[1] - h[1]) * .016, -.5, .5) : 0;
  for (let i = 0; i < 2; i++) { const w = Math.sin(e.fr * .2 + i * 2.4), a = mix(Math.PI + .2 + i * .4 + w * .14 - lag - lagY, Math.PI * .58 + i * .3, jolt), L = (44 - i * 9) * s, m = [root[0] + Math.cos(a) * L * .55, root[1] + Math.sin(a) * L * .55 + w * 3.5], tip = [root[0] + Math.cos(a + w * .22) * L, root[1] + Math.sin(a + w * .22) * L];
    stroke([tip, [mix(m[0], tip[0], .5), mix(m[1], tip[1], .5) + w * 2], m, root], u => .6 + u * 3.4, [[1.25, i ? '#5c1717' : '#8a231d'], [.85, i ? '#94261f' : '#d0402f']]); } }
function bg(e) {
  const f = e.f, J = e.J, L = e.label, mv = e.mv; if (f.hidden) return;
  if (e.state !== 'down' && e.state !== 'getup' && !(mv && L === 'Grab' && e.t >= e.S)) tails(e);
  if (mv && L === 'Power-up') { const k = Math.min(1, (e.t + 1) / Math.max(1, e.S)) * (e.t > e.end ? clamp(1 - (e.t - e.end) / 10, 0, 1) : 1); LT.orbL(J.hip[0], J.hip[1] + 10, 90, P.halo, .6 * k); }
  /* armor: a warm rim of light down his back */
  if (typeof armorLive === 'function' && armorLive(f)) { const hit = f.armorT && game.frame - f.armorT < 10, q = [[J.head[0] - 8, J.head[1] + 14], [J.sh[0] - 24, J.sh[1] - 4], [J.hip[0] - 22, J.hip[1] - 4], [J.hip[0] - 12, J.hip[1] - 36]]; LT.orbL(J.sh[0] - 14, J.sh[1] - 14, hit ? 62 : 40, '#ff9a2e', hit ? .9 : .55); LT.add(1, () => taper(q, hit ? 7 : 4, WARM)); taper(q, hit ? 2.6 : 1.4, '#fff3dd'); }
}
const pose0 = LOOK.brawler.pose0 || LOOK.brawler.pose;
const pose = (e, p) => pose0(e, p);
LOOK.brawler = { ...LOOK.brawler, pose0, pose, fx, bg };
{ const rootedNow = f => f && f.key === 'brawler' && f.state === 'attack' && f.move && f.move.super && !/air/i.test(f.move.label) && f.y > 0 && f.y < 70;
  const wrap = fn => function (f) { if (!rootedNow(f)) return fn.apply(this, arguments); const y = f.y; f.y = 0; try { return fn.apply(this, arguments); } finally { f.y = y; } };
  drawFighter = wrap(drawFighter); knBack = wrap(knBack); knFront = wrap(knFront); }
/* the game's gold dots rising round his supers: off (only he uses this one picture) */
if (typeof GLOW_BLOBS !== 'undefined') GLOW_BLOBS['255,225,140rgba(255,200,60,0)'] = document.createElement('canvas');

/* ---------- his shots: a compact burning core with a tail; the stomp's wave of light ---------- */
{ const b = drawProjBase; drawProjBase = function (p) { const o = p.owner; if (!o || o.key !== 'brawler' || !(p.type === 'qi' || p.type === 'orb' || p.type === 'wave')) return b.apply(this, arguments);
  const d = p.dir || Math.sign(p.vx) || 1; ctx.save(); ctx.translate(p.x, p.type === 'wave' ? GROUND : GROUND - p.y); ctx.scale(d, -1); ctx.lineJoin = 'round';
  if (p.type === 'wave') { const w = p.w || 24, j = 1 + .1 * Math.sin(p.t * .9); LT.orbL(w * .3, 6, w * 2, P.halo, .7); LT.cres(-w * .3, 0, w * 1.3, 36 * j, 150, 8, 22, P, 1, 0, { thin: true }); LT.lance(-w * 3.4, 5, w, 5, 12, P, 1, 0);
    for (let i = 0; i < 3; i++) { const u = (p.t * .09 + i / 3) % 1; LT.spike(w - i * 26, 2, Math.PI / 2 + .3 + i * .2, 0, 30 * Math.sin(Math.PI * u) + 4, 3.2, i % 2 ? P.core : P.mid); } }
  else { const r = Math.max(13, (p.r || 20) * .82) * (p.big ? 1.25 : 1), gr = .55 + .45 * clamp(p.t / 8, 0, 1), rr = r * gr;
    LT.orbL(0, 0, rr * 1.9, P.halo, .75); LT.lance(-rr * (2.4 + 2.2 * gr), 0, rr * .95, 0, rr * 1.35, P, 1, 0, { blunt: true });
    for (let i = 0; i < 4; i++) { const u = i / 3 * 2 - 1, sway = Math.sin(p.t * .8 + i * 2) * 4; tongue(rr * .1 - Math.abs(u) * rr * .2, u * rr * .55, -1, u * .16, rr * (2 + 1.2 * rnd(i + Math.floor(p.t / 2))), rr * .2, sway, i % 2 ? P.core : P.mid, .95); }
    LT.orbL(rr * .25, 0, rr * .95, P.mid, 1); LT.orbL(rr * .4, 0, rr * .6, P.core, 1); taper(arc(0, 0, rr * .85, rr * .7, -75, 75, 14), rr * .16, P.core); }
  ctx.restore(); }; }

/* ====================================================================== ROUND 3 ====================================================================== */
{
const EVP = L => L === 'Earth Stomp';
const lin = (e, a, b) => clamp((e.f.mf - a) / (b - a), 0, 1);
const K = (t, o) => [t, o];
const mk = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, x) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, c: 0, hd: 0, tw: 0, ...(x || {}) });
const blend = (p, q, k) => { const r = LK.lerpP(p, q, k); delete r.hu; delete r.rot; return r; };
const full = (p, q) => { const r = { ...p, c: 0, tw: 0, hd: 0, ...q }; delete r.hu; delete r.rot; return r; };
/* cached fist of qi (points +x), used by the rain */
let FIST = null;
const fistSprite = () => { if (FIST) return FIST; const c = document.createElement('canvas'); c.width = 260; c.height = 90; const main = ctx; ctx = c.getContext('2d');
  ctx.translate(200, 45);
  LT.lance(-170, 0, 0, 0, 40, P, 1, 0, { blunt: true });
  LT.orbL(10, 0, 44, P.halo, .9);
  const hand = (k, col) => smooth([[-26 * k, -17 * k], [-4, -22 * k], [20 * k, -19 * k], [29 * k, -12 * k], [22 * k, -7 * k], [31 * k, -1], [23 * k, 4 * k], [30 * k, 10 * k], [20 * k, 14 * k], [24 * k, 19 * k], [6, 23 * k], [-20 * k, 18 * k], [-30 * k, 0]], col);
  ctx.save(); ctx.scale(1.3, 1.3); hand(1.12, '#ffc75a'); hand(.96, P.deep); hand(.76, P.mid); LT.orbL(6, -4, 17, P.core, 1); hand(.34, P.core);
  for (const y of [-11, -1.5, 8]) taper([[10, y], [20, y - .5], [28, y - 2]], 1.8, '#fffdf2');
  taper([[-14, 15], [2, 8], [18, 9]], 3.6, '#ffc75a'); ctx.restore();
  ctx = main; return FIST = c; };
const putFist = (x, y, ang, k, al) => { if (al <= .02) return; const c = Math.cos(ang), q = Math.sin(ang), R = 15 * k, w = .06 * Math.sin(game.frame * .9 + x), T = (len, w0, col, off) => { const Q = []; for (let i = 0; i <= 12; i++) { const u = i / 12, d = R * .7 - u * len * k, o = off * R * Math.sin(u * 3.1) + w * len * k * u * u; Q.push([x + c * d - q * o, y + q * d + c * o]); } LT.add(al, () => stroke(Q, u => w0 * k * Math.pow(1 - u, 1.15), [[1, col]])); };
  alpha(al, () => LT.orbL(x, y, R * 3.6, P.halo, .85)); T(190, 15, '#1f55e0', 0); T(150, 10, P.mid, .25); T(120, 7, GOLD, -.3); T(96, 5.5, '#ffffff', 0); alpha(al, () => { LT.orbL(x, y, R * 1.7, GOLD, .9); LT.orbL(x, y, R * 1.15, '#ffffff', 1); LT.orbL(x, y, R * .8, '#ffffff', 1); }); }; // (a falling star of qi: hot core, long tapered tail)
/* a small cut stone, three tones */
const stone = (x, y, r, rot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); path([[-r, -r * .2], [-r * .3, r * .8], [r * .8, r * .4], [r, -r * .4], [r * .1, -r * .75]], true); ctx.fillStyle = '#3b2438'; ctx.fill(); path([[-r * .8, -r * .1], [-r * .3, r * .66], [r * .65, r * .34], [0, r * .05]], true); ctx.fillStyle = '#8a5d6c'; ctx.fill(); path([[-r * .3, r * .66], [r * .65, r * .34], [r * .1, r * .42]], true); ctx.fillStyle = '#ffe2bd'; ctx.fill(); ctx.restore(); };
/* shock flower on the floor: tapered petals opening round x */
const flower = (x, R, h) => { if (h < 0 || h > 18) return; const g = eo((h + 1) / 4), f = clamp((h - 4) / 14, 0, 1), th = 1 - f;
  LT.floor(x, R, P, Math.min(14, h), 7); LT.orbL(x, 8, R * 1.2, P.halo, .8 * th);
  for (let i = 0; i < 9; i++) { const u = i / 8 * 2 - 1, a = Math.PI / 2 - u * 1.38, L = R * (1.15 - .25 * Math.abs(u) + (i % 2 ? -.22 : .06)) * g, r0 = R * .12 + R * .5 * f, c = Math.cos(a), s = Math.sin(a) * .85;
    const q = [[x + c * r0, 3 + s * r0 * .5], [x + c * mix(r0, L, .55) * 1.04, 3 + s * mix(r0, L, .55)], [x + c * L * 1.22, 3 + s * L * .8]];
    alpha(th, () => { stroke(q, v => Math.sin(Math.PI * clamp(v * .92 + .04, 0, 1)) * R * .11 * th, [[1, P.deep], [.66, P.mid], [.28, P.core]]); }); } };
/* ---------- power wraps: short bands of light climbing the arm (never a ring round the body) ---------- */
const wraps = (e, n, from, to, al, pulse = 1) => { if (al <= .02 || to <= from) return; const J = e.J, el = J['e' + n], h = J['h' + n], pts = [h, el, J.sh], L1 = Math.hypot(el[0] - h[0], el[1] - h[1]), L2 = Math.hypot(J.sh[0] - el[0], J.sh[1] - el[1]), tot = L1 + L2 * .75;
  for (let d = 4 + from * tot; d < to * tot; d += 8.5) { const A = d < L1 ? h : el, B = d < L1 ? el : J.sh, u = d < L1 ? d / L1 : (d - L1) / L2, x = mix(A[0], B[0], u), y = mix(A[1], B[1], u), dx = B[0] - A[0], dy = B[1] - A[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, w = 7.6 * sc(e.f);
    const q = [[x - uy * w - ux * 2.5, y + ux * w - uy * 2.5], [x + ux * 1.5, y + uy * 1.5], [x + uy * w + ux * 4, y - ux * w + uy * 4]];
    alpha(al * pulse, () => { taper(q, 3.2, P.deep); taper(q, 2.3, '#ffc75a'); taper(q, .6, '#fffdf2'); }); }
  LT.orbL(h[0], h[1], 14 * sc(e.f), '#ffc75a', .55 * al * pulse); };
const awakeSign = e => { const pl = .82 + .18 * Math.sin(e.fr * .14); wraps(e, '2', 0, .55, .7, pl); wraps(e, '1', 0, .55, 1, pl);
  for (const n of ['f2', 'f1']) { const p = e.J[n]; if (e.y > 4 || p[1] < 14) { LT.orbL(p[0], p[1], 13, '#ffc75a', .5 * pl); tongue(p[0] - 2, p[1] - 2, -.45, .9, 13 + 5 * Math.sin(e.fr * .4 + p[0]), 2.6, Math.sin(e.fr * .5) * 3, P.mid, .8); } } };
const powerFx = e => { const mf = e.f.mf, J = e.J, B = 48, g = clamp(mf / 44, 0, 1), h = mf - B;
  if (h < 0) { for (let i = 0; i < 10; i++) { const u = (mf * .045 + i * .1) % 1, a = i * 2.4, n = i % 2 ? '1' : '2', t = J['h' + n], r = mix(120, 6, u * u), x = t[0] + Math.cos(a) * r, y = Math.max(3, t[1] + Math.sin(a) * r * .8), hd = J.head; if (Math.hypot(x - hd[0], y - hd[1]) < 24) continue;
      const q = [[x + Math.cos(a) * 34 * (1 - u * .5), y + Math.sin(a) * 27 * (1 - u * .5)], [x + Math.cos(a + .12) * 14, y + Math.sin(a + .12) * 11], [x, y]]; alpha(g * Math.sin(Math.PI * clamp(u * .9 + .06, 0, 1)), () => { taper(q, 4.4, i % 3 ? P.mid : '#ffc75a'); taper(q, 1.8, P.core); LT.orbL(x, y, 9, i % 3 ? P.halo : '#ffc75a', .8); }); } }
  wraps(e, '2', 0, g, .85); wraps(e, '1', 0, g, 1);
  if (h >= 0 && h < 10) { for (const n of ['2', '1']) { const p = J['h' + n]; LT.burst(p[0], p[1], 30, P, h, 90, +n); } } };
const powerBg = e => { const mf = e.f.mf, B = 48, h = mf - B, J = e.J;
  if (h < 0) { const g = clamp(mf / 40, 0, 1); LT.orbL(J.hip[0], J.sh[1], 46 + 10 * Math.sin(mf * .5) * g, P.halo, .55 * g); return; }
  flower(0, 70, h); if (h < 14) { const gg = eo((h + 1) / 3), f = clamp((h - 3) / 10, 0, 1); for (let i = 0; i < 7; i++) { const u = i / 6 * 2 - 1, x = J.hip[0] + u * 44; LT.lance(x, 2 + f * 90, x + u * 34 * gg, (150 + 70 * (1 - Math.abs(u)) + 20 * rnd(i)) * gg, 16 - 6 * Math.abs(u), i % 2 ? P : G, 1, f); } } };
/* ---------- EARTH VEIN PALM ---------- */
const UP = mk(-12, -148, -128, 62, 104, 24, 4, -16, -28, { hd: 6 });
const COIL = mk(-18, -168, -150, 74, 100, 34, -20, -20, -48, { hd: 8 });
const PALM = mk(66, -332, -352, -66, -40, 98, -10, -6, -98, { hd: -40 });
const veinPose = (e, p) => { const t = e.t, S = e.S; if (t < S - 4) { const k = ss(t / Math.max(4, S - 8)); const q = blend(p, full(p, k < 1 ? UP : COIL), k); if (k >= 1) Object.assign(q, LK.lerpP(UP, COIL, ss((t - (S - 8)) / 3))); q.hu = hipFor(q) + 7 * k; return q; }
  if (t <= e.end + 8) { const k = eo((t - (S - 4)) / 4), q = blend(full(p, COIL), full(p, PALM), k); if (t > S && t < S + 6) q.t += 4 * (1 - (t - S) / 6); q.hu = hipFor(q); return q; }
  const k = ss((t - e.end - 8) / Math.max(4, (e.rc || 16) - 8)); const q = blend(full(p, { ...PALM, a1u: 28, a1l: 8 }), p, k); q.hu = hipFor(q); return q; };
const veinFx = e => { const J = e.J, h = e.t - e.S, p = J.h1;
  if (h < -3) { const k = clamp(e.t / Math.max(1, e.S - 5), 0, 1); LT.orbL(p[0], p[1], 10 + 16 * k, P.halo, .85 * k); LT.orbL(p[0], p[1], 4 + 8 * k, P.core, k); wraps(e, '1', 0, .5, k);
    for (let i = 0; i < 6; i++) { const u = (e.fr * .09 + i / 6) % 1, a = i * 1.9 + 1, r = mix(52, 8, u), x = p[0] + Math.cos(a) * r, y = p[1] + Math.sin(a) * r, hd = J.head; if (Math.hypot(x - hd[0], y - hd[1]) < 22) continue; alpha(k * Math.sin(Math.PI * clamp(u, .05, .95)), () => taper([[x + Math.cos(a) * 16, y + Math.sin(a) * 16], [x + Math.cos(a + .2) * 6, y + Math.sin(a + .2) * 6], [x, y]], 2, i % 2 ? P.core : '#ffc75a')); } return; }
  if (h < 0) return;
  const x = p[0] + 4, th = 1 - clamp((h - 6) / 18, 0, 1);
  ctx.save(); ctx.translate(x, 3); ctx.scale(1, .2); LT.orbL(0, 0, 64, '#ffc75a', th); LT.orbL(0, 0, 34, P.core, th); ctx.restore();
  if (h < 10) { LT.burst(x, 6, 34, P, h, 90, 3); LT.floor(x, 58, G, h, 2); }
  wraps(e, '1', 0, .5, th);
  if (h < 24) for (let i = 0; i < 7; i++) { const u = clamp(h / (15 + 6 * rnd(i)), 0, 1), dx = (i - 3) * 17 + (rnd(i + 4) - .5) * 10, y = Math.sin(Math.PI * u) * (20 + 36 * rnd(i + 8)) + 10 * rnd(i + 12); if (u < 1) stone(x + dx * (.4 + u * .8), y + 3, 4.6 - 1.8 * rnd(i + 2), u * 4 * (i % 2 ? 1 : -1)); } };
/* the vein itself: from the palm to the head of the game's wave, stays a little after it dies */
const veinTrack = e => { const f = e.f; let w = null; for (const p of projs) if (p.owner === f && p.type === 'wave') w = p;
  if (w) { if (!f.lkbV || f.lkbV.id !== w.id) f.lkbV = { id: w.id, x0: w.x - w.dir * (w.t * Math.abs(w.vx)) + w.dir * 4, d: w.dir, x1: w.x, fr: game.frame, hit: 0 }; const V = f.lkbV; V.x1 = w.x; V.fr = game.frame; V.pt = w.t; V.gone = 0; }
  const V = f.lkbV; if (!V) return; const age = game.frame - V.fr; if (age < 0 || age > 20) { f.lkbV = null; return; }
  if (!w && !V.gone) { V.gone = 1; if (V.pt < WAVE_LIFE - 2) V.bite = game.frame; }
  if (V.bite != null) { const h = game.frame - V.bite, x = (V.x1 - e.X) * e.d + 16 * Math.sign((V.x1 - V.x0) * e.d || 1); if (h >= 0 && h < 16) { const g = eo((h + 2) / 4), fd = clamp((h - 4) / 11, 0, 1); LT.orbL(x, 14, 46, P.halo, 1 - fd);
      LT.lance(x - 8, -2, x + 7, 112 * g, 22, P, 1, fd); LT.lance(x - 24, 0, x - 34, 58 * g, 10, G, 1, fd); LT.lance(x + 10, 0, x + 30, 44 * g, 9, P, 1, fd); LT.floor(x, 56, G, h, 6);
      for (let i = 0; i < 5; i++) { const u = clamp((h + 2) / 17, 0, 1); if (u < 1) stone(x + (i - 2) * 15 * (.5 + u), 3 + Math.sin(Math.PI * u) * (30 + 34 * rnd(i + 2)), 4.2, u * 5 + i); } } }
  const th = 1 - ss(age / 20), X0 = (V.x0 - e.X) * e.d, X1 = (V.x1 - e.X) * e.d, dir = Math.sign(X1 - X0) || 1, len = Math.abs(X1 - X0); if (len < 4) return;
  const yAt = s => 2 + (s > 0 ? (rnd(Math.floor(s / 17) + V.id) - .5) * 7 * (1 - (s % 17) / 17) + (rnd(Math.floor(s / 17) + 1 + V.id) - .5) * 7 * ((s % 17) / 17) : 0), q = [];
  for (let s = 0; s < len; s += 8.5) q.push([X0 + dir * s, yAt(s)]); q.push([X1, 2]); if (q.length < 3) return;
  const W = u => (1.8 + 4.6 * Math.pow(1 - u, .7)) * (.25 + .75 * th);
  LT.add(.5 * th, () => stroke(q, u => W(u) * 2.6, [[1, P.halo]])); alpha(th, () => { stroke(q, u => W(u) * 1.45, [[1, '#8a3f0c']]); stroke(q, W, [[1, '#ffc75a']]); stroke(q, u => W(u) * .42, [[1, '#fffdf2']]); });
  for (let i = 0, s = 22; s < len - 10; s += 31, i++) { const up = i % 2 ? 1 : -1, L = 18 + 20 * rnd(i + V.id), y = yAt(s), x = X0 + dir * s, br = [[x, y], [x + dir * L * .5, y + up * (3 + 2 * rnd(i))], [x + dir * L, y + up * (6 + 3 * rnd(i + 3))]];
    alpha(th * .95, () => { stroke(br, u => 2.5 * (1 - u) * th + .2, [[1, i % 3 ? '#ffc75a' : P.mid]]); stroke(br, u => 1 * (1 - u) + .1, [[1, '#fffdf2']]); }); } };
{ const b = cracks; cracks = function () { if (typeof LK_CUR !== 'undefined' && LK_CUR && LK_CUR.key === 'brawler' && LK_CUR.move && EVP(LK_CUR.move.label)) return; return b.apply(this, arguments); }; }
/* the game's beige dust puffs would bury the vein: off for his stomp and its wave */
{ const b = dustAt; dustAt = function (x) { if (typeof LK_CUR !== 'undefined' && LK_CUR && LK_CUR.key === 'brawler' && LK_CUR.move && EVP(LK_CUR.move.label)) return; if (projs.some(p => p.type === 'wave' && p.owner && p.owner.key === 'brawler' && Math.abs(p.x - x) < 1)) return; return b.apply(this, arguments); }; }
/* the head of the vein: a slim spear of qi out of the floor, the height of the wave's hit box; tall when it bites */
{ const b = drawProjBase; drawProjBase = function (p) { const o = p.owner; if (!o || o.key !== 'brawler' || p.type !== 'wave') return b.apply(this, arguments);
  const d = p.dir || Math.sign(p.vx) || 1; ctx.save(); ctx.translate(p.x, GROUND); ctx.scale(d, -1); ctx.lineJoin = 'round';
  if (p.hits && !p.lkbH) p.lkbH = game.frame; const hh = p.lkbH ? game.frame - p.lkbH : -1, grow = clamp((p.t + 1) / 3, 0, 1), H = (40 + 5 * Math.sin(p.t * 1.3)) * grow + (hh >= 0 ? 62 * eo((hh + 1) / 3) * (1 - clamp((hh - 4) / 8, 0, 1)) : 0);
  LT.orbL(0, 6, 34, P.halo, .85); ctx.save(); ctx.scale(1, .22); LT.orbL(0, 12, 40, '#ffc75a', .9); ctx.restore();
  LT.lance(-9, -2, 7, H, hh >= 0 ? 19 : 14, P, 1, 0); taper([[-7, 1], [2, H * .45], [6, H * .92]], 2.2, '#fffdf2');
  taper([[-24, 1], [-17, H * .28], [-13, H * .6]], 3, '#ffc75a'); taper([[12, 1], [15, H * .2], [19, H * .36]], 2.4, P.mid);
  LT.spike(2, 2, 0, -6, 22, 4, '#fffdf2');
  for (let i = 0; i < 3; i++) { const u = (p.t * .11 + i / 3) % 1; stone(-10 - i * 9 - u * 8, 4 + Math.sin(Math.PI * u) * (16 + 6 * i), 3.2, u * 5 + i); }
  ctx.restore(); }; }
/* ---------- AIR Lv2: the comet ---------- */
const COMET = mk(-34, -48, -22, -84, -66, 66, 62, 76, -34, { hd: 16 });
const IGN = mk(14, -30, 60, -60, 20, 96, -20, 70, -46, { hd: -6 });
const KICK1 = mk(-20, 44, 138, -50, 30, 96, 93, -10, -16, { hd: 8 });
const KICK2 = mk(-18, 30, 128, -40, 40, -8, -14, 92, 88, { hd: 6 });
const CHAM = mk(-4, 46, 140, 22, 122, 84, -34, -12, -18);
const RISE = mk(-30, -30, 20, -70, -40, 138, 148, -10, -14, { hd: 18 });
const diving = e => e.f.y > 6;
const nextHit = (e) => { const H = hitsOf(e), mf = e.f.mf; let i = 0; while (i < H.length && mf >= H[i].su) i++; return i; };
const a2Pose = (e, p) => { if (diving(e)) { const k = lin(e, 1, 4), q = full(p, LK.lerpP(IGN, COMET, k)); q.hu = 36; return q; }
  const H = hitsOf(e), n = H.length, mf = e.f.mf, i = nextHit(e); let q;
  if (i >= n) { const a = mf - H[n - 1].su; q = full(p, RISE); if (a > 16) return blend(q, p, ss((a - 16) / 8)); }
  else { const left = H[i].su - mf, prev = i > 0 ? (i - 1) % 2 ? KICK2 : KICK1 : KICK1, target = i === n - 1 ? RISE : i % 2 ? KICK2 : KICK1; q = left <= 3 ? LK.lerpP(CHAM, target, eo((4 - left) / 3)) : left >= 9 ? prev : LK.lerpP(prev, CHAM, ss((9 - left) / 4)); q = full(p, q); }
  q.hu = hipFor(q); return q; };
const CALL = mk(-12, 56, 92, -158, -176, 72, -14, -6, -52, { hd: 16 });
const PNCH = mk(16, 68, 58, -52, 46, 44, -30, -22, -62, { hd: -8 });
const PNCH2 = mk(10, -20, 60, 74, 66, 80, 4, -10, -44, { hd: -6 });
const SLAM = mk(34, 50, 26, -130, -110, 88, -14, -14, -90, { hd: -28 });
const a3Pose = (e, p) => { const H = hitsOf(e), n = H.length, mf = e.f.mf; if (!n) return p; const big = H[n - 1].su, i = nextHit(e); let q;
  if (mf >= big - 12) { const k = ss((mf - (big - 12)) / 6), s = eo((mf - (big - 6)) / 6); q = full(p, s > 0 ? LK.lerpP(CALL, SLAM, s) : LK.lerpP(PNCH, CALL, k)); const down = ss((mf - (big - 6)) / 6); q.hu = down > 0 ? mix(Math.max(30, hipFor(q)), hipFor(q) - e.f.y, down) : Math.max(30, hipFor(q)); if (mf > big + 16) return blend(q, p, ss((mf - big - 16) / 10)); return q; }
  if (mf < 5) q = CALL; else { const prev = H[Math.max(0, i - 1)].su, a = mf - prev, P1 = (i - 1) % 2 ? PNCH2 : PNCH; q = i === 0 ? CALL : a < 3 ? LK.lerpP(CALL, P1, eo((a + 1) / 3)) : a < 7 ? P1 : LK.lerpP(P1, CALL, ss((a - 7) / 4)); }
  q = full(p, q); q.hu = Math.max(30, hipFor(q)); return q; };
/* ---------- WIN: slow kata, fist into palm, bow ---------- */
const HORSE = mk(2, -28, 84, -44, 72, 68, -16, -60, -34);
const PUNCH = mk(8, 88, 90, -44, 72, 76, -6, -58, -42);
const CROSS = mk(2, 18, 74, 30, 66, 60, -14, -52, -30);
const CLOSE = mk(0, -8, 8, -14, 4, 8, 0, -8, -4);
const BAO = mk(0, 38, 126, 46, 118, 8, 0, -8, -4, { hd: -2 });
const BOW = mk(30, 36, 116, 46, 106, 10, 0, -9, -4, { hd: 6 });
const winPose = (e, p) => { const t = e.st; const q = LK.keys([[0, full(p, { a1u: p.a1u, a1l: p.a1l })], [14, full(p, HORSE)], [28, full(p, HORSE)], [56, full(p, PUNCH)], [66, full(p, PUNCH)], [82, full(p, CROSS)], [94, full(p, CLOSE)], [97, full(p, CLOSE)], [102, full(p, { ...BAO, t: 5 })], [108, full(p, BAO)], [122, full(p, BAO)], [142, full(p, BOW)]], t);
  if (t > 142) { const br = Math.sin((t - 142) * .09); q.t += 1.2 * br; q.a1u += br; q.a2u += br; } delete q.hu; delete q.rot; q.hu = hipFor(q); return q; };
const winFx = e => { const t = e.st, J = e.J;
  if (t >= 18 && t < 94) { const w = clamp((t - 18) / 10, 0, 1) * clamp((94 - t) / 14, 0, 1), m = J.h1; LT.orbL(m[0], m[1], 17, P.halo, .9 * w); LT.orbL(m[0], m[1], 8, P.core, .7 * w); if (t > 32 && t < 70) { const q = []; for (let k = 12; k >= 0; k -= 2) q.push(was(e, 'h1', k)); LT.add(.8 * w, () => tail(q, 6, P.mid)); alpha(w, () => tail(q, 2, P.core)); } }
  if (t >= 100) { const x = (J.h1[0] + J.h2[0]) / 2 + 4, y = (J.h1[1] + J.h2[1]) / 2, h = t - 102, br = .75 + .25 * Math.sin(t * .09);
    if (h >= 0 && h < 12) { LT.burst(x, y, 30, G, h, 0, 5); LT.floor(x - 14, 90, P, h, 8); }
    LT.orbL(x, y, 15 * br + 4, P.halo, .8); LT.orbL(x, y, 7 * br, '#ffc75a', 1); LT.orbL(x, y, 3.5, P.core, 1);
    for (let i = 0; i < 3; i++) { const u = (t * .012 + i / 3) % 1, mx = x + 8 + Math.sin(t * .05 + i * 2) * 6 + u * 14, my = y - 4 + u * 44, hd = J.head; if (Math.hypot(mx - hd[0], my - hd[1]) > 22) alpha(Math.sin(Math.PI * u) * clamp((t - 108) / 14, 0, 1), () => taper([[mx - 3, my - 9], [mx + 1, my - 4], [mx, my]], 1.7, i % 2 ? '#ffc75a' : P.core)); } } };
/* ---------- wiring ---------- */
const B3 = LOOK.brawler, pose2 = B3.pose, fx2 = B3.fx, bg2 = B3.bg;
B3.pose = (e, p) => { if (e.mv) { if (e.sup && R4[e.id]) return r4Pose(e, p); if (EVP(e.label)) return veinPose(e, p);
      if (e.id === 'specPower') { const mf = e.f.mf, COILP = mk(20, -26, 74, -42, 62, 72, -22, -50, -56, { hd: -10 }), PROUDP = mk(-6, 46, 84, -38, -14, 46, -6, -40, -28, { hd: 4 });
        if (mf < 48) { const k = ss(mf / 14), q = blend(p, full(p, COILP), k); if (mf > 30) q.t += Math.sin(mf * 2.2) * 1.4; if (mf > 40) q.t += (mf - 40) * .8; q.hu = hipFor(q); return q; } const k = eo((mf - 47) / 3), back = ss((mf - 62) / 8), q = blend(blend(full(p, COILP), full(p, PROUDP), k), p, back); q.hu = hipFor(q); return q; } }
  else if (e.state === 'win') return winPose(e, p);
  if (!e.mv) { const r = r4Stance(e, p); if (r) return r; }
  return pose2(e, p); };
B3.fx = e => { const f = e.f; if (f.hidden) return;
  if (e.mv) { if (e.sup && R4[e.id]) return r4Fx(e); if (EVP(e.label)) return veinFx(e); if (e.id === 'specPower') return powerFx(e); }
  fx2(e);
  if (e.awake && e.state !== 'down' && e.state !== 'win' && !(e.mv && (e.sup || e.label === 'Grab'))) awakeSign(e);
  if (e.state === 'win') winFx(e); };
B3.bg = e => { const f = e.f, mv = e.mv; if (f.hidden) return; veinTrack(e);
  if (mv && EVP(e.label)) { const h = e.t - e.S, J = e.J; if (h >= -4 && h < 5) LT.cres(J.sh[0], J.sh[1], 52, 52, 150, h < 0 ? mix(150, -35, (h + 4) / 4) : -38, 13, P, 1, clamp(h / 5, 0, 1), { thin: true }); }
  const C = f.lkbCan; if (C && !(mv && e.sup)) r4After(e, C);
  if (mv) { if (e.sup && R4[e.id]) { r4Bg(e); return; }
    if (e.id === 'specPower') { tails(e); powerBg(e); return; } }
  return bg2(e); };
/* ====================================================================== ROUND 4: THE FOUR SUPERS ====================================================================== */
const R4 = { tLv2: 2, tLv3: 3, tLv2Air: 4, tLv3Air: 5 };
/* the blows are timed from the move itself: blow i lands at mf = su - 1; a = frames since, r = frames to the next */
const tm = e => { const H = hitsOf(e), mf = e.f.mf, n = H.length; let i = -1; while (i + 1 < n && mf >= H[i + 1].su - 1) i++;
  return { H, n, mf, i, a: i < 0 ? -99 : mf - (H[i].su - 1), r: i + 1 < n ? H[i + 1].su - 1 - mf : 99 }; };
/* 0..1 over the 20 frames between the flash and the first blow */
const cueK = e => clamp(1 - ((e.f.pre || 0) + hitsOf(e)[0].su - 1 - e.f.mf) / 20, 0, 1);
const BACK = 40;
const missed = e => { const S = e.mv && e.mv.sr; return !!(S && (S.miss || S.saw && !S.got)); }, guarded = e => e.hitKind === 'block';
const tgt = e => (missed(e) && e.sr.px != null ? e.sr.px : e.dist) - (e.f.animDX || 0) * e.d;
const outK = e => e.t > e.end ? clamp(1 - (e.t - e.end) / 14, 0, 1) : 1;
/* real frames since blow i first showed (mf stops in the hit pause, the light must still thin) */
const age = (e, i, T) => { const f = e.f; if (f.r4mv !== e.mv) { f.r4mv = e.mv; f.r4at = []; } if (f.r4at[i] == null) f.r4at[i] = game.frame - Math.max(0, T); return game.frame - f.r4at[i]; };
/* ---- body ---- */
const Q = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, tw = 0, hd = 0) => mk(t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, { tw, hd });
const BLOW = {
  high:  { W: Q(-6, -34, 70, 66, 126, 66, -24, -22, -44, -28, 4),   S: Q(12, 94, 96, -46, 70, 76, 4, -54, -38, 24, -8),   at: 'h1', ang: 0, w: 17 },
  elbow: { W: Q(30, -34, 8, 66, 120, 84, -30, -18, -64, -20, -18),  S: Q(16, 112, 236, -62, -28, 84, 2, -48, -40, 30, -10), at: 'e1', ang: 20, w: 19 },
  ram:   { W: Q(-10, 58, 132, 30, 96, 92, 4, -8, -30, -34, 8),      S: Q(31, 6, 40, -112, -92, 86, -6, -58, -44, 40, -28), at: 'sh', ang: 0, w: 24 },
  back:  { W: Q(14, 28, 146, 44, 112, 48, -18, -36, -44, -36, -6),  S: Q(-12, 100, 104, -108, -100, 56, -2, -46, -26, 14, 8), at: 'h1', ang: -5, w: 15 },
  low:   { W: Q(-6, -70, 16, 60, 120, 62, -10, -28, -30, -24, 4),   S: Q(38, 48, 60, -124, -96, 96, -14, -46, -66, 16, -30), at: 'h1', ang: -13, w: 20 },
  knee:  { W: Q(18, 84, 112, 34, 100, 26, -58, -28, -56, -10, -10), S: Q(-10, 24, 118, -70, 4, 114, -2, -4, -14, 14, 6), at: 'k1', ang: 16, w: 22 },
};
const L3 = 'high elbow ram back low knee high elbow ram back low knee high ram'.split(' ');
const DRAW = Q(4, -52, 46, -66, 26, 80, -8, -64, -34, -30, -2), BEAM = Q(14, 88, 92, 76, 98, 80, 10, -60, -48, 8, -10), OFF = Q(34, 44, 30, 8, 4, 66, -22, -34, -58, 8, -16);
const RUSHW = Q(20, 66, 122, -40, 40, 66, -40, -10, -62, -24, -12), RUSH = Q(56, -20, 16, -92, -66, 94, -12, -52, -76, 36, -44);
const P1 = Q(0, 90, 92, -34, 86, 74, 2, -48, -36, 28, -6), P2 = Q(6, -14, 108, 92, 92, 70, 0, -52, -34, -36, -12), P3 = Q(10, 74, 86, -52, 60, 86, -12, -46, -52, 20, -22), PW = Q(6, 26, 128, 36, 118, 60, -12, -34, -36, 0, 0);
const UPW = Q(10, -30, 20, 70, 118, 92, -38, -16, -70, -22, -22), UPS = Q(-10, 146, 168, -46, 24, 44, -6, -34, -24, 26, 12);
const L2 = [{ W: RUSHW, S: RUSH }, { W: PW, S: P1 }, { W: P1, S: P2 }, { W: P2, S: P3 }, { W: P3, S: P1 }, { W: P1, S: P2 }, { W: P2, S: P3 }, { W: UPW, S: UPS }];
const settle = (q, p) => { const r = full(p, q); r.hu = hipFor(r); return r; };
const relAt = (H, i) => H[i].su - 1 - (i === 0 ? 2 : i === H.length - 1 ? 10 : 8);
const throwPose = (e, p) => { const T = tm(e), { H, n, mf } = T, air = e.f.y > 8;
  const arm = j => { let last = null, next = null; for (let i = 0; i < n; i++) { if (i < n - 1 && i % 2 !== j) continue; const R = relAt(H, i); if (R <= mf) last = R; else { next = R; break; } }
    const W = [-112, -148], S = [34, 16], L = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k)];
    if (next != null && next - mf <= 3) return { a: L(W, S, eo((3 - (next - mf)) / 3)), r: 1 - (next - mf) / 3 };
    if (last == null) return { a: L([30, 120], W, ss((e.t + 1) / 10)), r: 0 };
    if (mf - last <= 9 || next == null) return { a: S, r: 1 };
    const k = ss((mf - last - 9) / 5); return { a: L(S, W, k), r: 1 - k }; };
  const A = arm(0), B = arm(1), t = mix(-10, 8, Math.max(A.r, B.r));
  const q = air ? Q(t, A.a[0], A.a[1], B.a[0], B.a[1], 72, -30, -6, -62, 0, 6) : Q(t, A.a[0], A.a[1], B.a[0], B.a[1], 66, -14, -48, -36, 0, 4);
  return blend(p, full(p, q), ss((e.t + 1) / 6)); };
/* a chain of blows: snap in 3 frames, hold, wind the other way, hold the wind, snap */
const chain = (e, p, list) => { const T = tm(e), { i, a, r } = T, nx = list[Math.min(i + 1, list.length - 1)]; let q;
  if (i < 0) { q = r <= 3 ? LK.lerpP(nx.W, nx.S, eo((3 - r) / 3)) : blend(p, full(p, nx.W), ss((e.t + 1) / 8)); }
  else if (i + 1 < list.length && r <= 3) q = LK.lerpP(nx.W, nx.S, eo((3 - r) / 3));
  else { const cur = list[Math.min(i, list.length - 1)]; q = i + 1 >= list.length || a <= 3 ? cur.S : LK.lerpP(cur.S, nx.W, eo((a - 3) / 3)); }
  return q; };
/* after the last blow: home, or (avoided) stumbling and open */
const recover = (e, p, q, from) => { const T = tm(e), mf = T.mf, end = e.mv.startup + e.mv.active + (e.mv.recovery || 0);
  if (mf > from) { if (missed(e)) q = LK.lerpP(q, OFF, ss((mf - from) / 8)); const back = ss((mf - (end - 10)) / 10); return blend(settle(q, p), p, back); }
  return settle(q, p); };
const r4Pose = (e, p) => { const k = R4[e.id], T = tm(e), { H, n, i, a, mf } = T; if (!n) return p;
  if (k === 2) return recover(e, p, chain(e, p, L2), H[n - 1].su + 24);
  if (k === 3) { const big = H[n - 1].su - 1; let q = chain(e, p, L3.map(nm => BLOW[nm]).concat([{ W: DRAW, S: BEAM }]));
    if (mf > H[n - 2].su + 3 && mf < big - 3) q = LK.lerpP(BLOW[L3[n - 2]].S, DRAW, ss((mf - H[n - 2].su - 3) / 5));
    return recover(e, p, q, big + 16); }
  if (k === 5) return recover(e, p, throwPose(e, p), H[n - 1].su + 14);
  const q = a2Pose(e, p);
  if (missed(e) && mf > H[n - 1].su + 14 && e.f.y < 8) return recover(e, p, OFF, H[n - 1].su + 14);
  return q; };
/* ---- light ---- */
/* one smooth two-pointed blade of qi from (x0,y0) to (x1,y1), fattest at u = m */
const blade = (x0, y0, x1, y1, w, al, m = .6) => { if (al <= .02 || w < .6) return; const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const sh = (k, a, b, col) => { const ax = x0 + dx * a, ay = y0 + dy * a, bx = x0 + dx * b, by = y0 + dy * b, mx = ax + (bx - ax) * m, my = ay + (by - ay) * m, h = w * k, c = (bx - ax) * .3, d = (by - ay) * .3;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.bezierCurveTo(ax + c + nx * h * .5, ay + d + ny * h * .5, mx - c * .5 + nx * h * .66, my - d * .5 + ny * h * .66, mx + nx * h * .66, my + ny * h * .66); ctx.quadraticCurveTo(mx + c + nx * h * .5, my + d + ny * h * .5, bx, by);
    ctx.quadraticCurveTo(mx + c - nx * h * .5, my + d - ny * h * .5, mx - nx * h * .66, my - ny * h * .66); ctx.bezierCurveTo(mx - c * .5 - nx * h * .66, my - d * .5 - ny * h * .66, ax + c - nx * h * .5, ay + d - ny * h * .5, ax, ay); ctx.fillStyle = col; ctx.fill(); };
  alpha(al, () => { alpha(al * .18, () => sh(1.4, 0, 1, P.mid)); sh(1.1, 0, 1, '#1a49c9'); sh(.72, .06, .99, P.mid); sh(.3, .2, .96, P.core); }); };
/* the point of contact: the brightest thing on screen */
const hitFlash = (e, x, y, R, h, dir, seed) => { if (h < 0 || h > 9 || missed(e)) return; const blk = guarded(e); LT.burst(x, y, R * (blk ? .45 : .78), blk ? { ...P, acc: P.core } : P, h, dir, seed);
  if (blk) alpha(1 - h / 9, () => taper([[x + 2, y - R * .9], [x + 8, y], [x + 2, y + R * .9]], 3.6, P.core)); };
/* strike point of a blow on his body */
const strikeAt = (e, at) => { const J = e.J; return at === 'sh' ? [J.sh[0] + 12, J.sh[1] - 8] : [J[at][0] + 4, J[at][1]]; };
/* Lv3: one lance per blow. It is stored where it was thrown, so it stays put while he winds up again */
const lances = (e, front) => { const T = tm(e), f = e.f; if (T.i < 0 || T.i >= T.n - 1) return; const i = T.i, h = age(e, i, T.a); if (h > 12) return; const B = BLOW[L3[i]];
  if (!f.r4p || f.r4p.i !== i || f.r4p.mv !== e.mv) { const p = strikeAt(e, B.at); f.r4p = { i, mv: e.mv, X: e.X + e.d * p[0], y: p[1] }; }
  const x = (f.r4p.X - e.X) * e.d; let y = f.r4p.y, ang = B.ang; if (missed(e)) { y = Math.max(114, y); ang = 0; }
  const t = Math.tan(ang * LK.RAD), D = tgt(e), c = Math.max(x + 6, D - 18), yc = y + (c - x) * t, grow = eo((h + 2) / 3), th = 1 - ss((h - 4) / 8), al = (missed(e) ? .45 : 1), w = B.w * (.25 + .75 * th) * (h < 2 ? 1.15 : 1);
  const x0 = x - 34 + (h > 4 ? (h - 4) * 14 : 0), x1 = guarded(e) ? c + 6 : mix(c, Math.max(c + 130, x + 190), grow);
  if (!front) blade(x0, y - 34 * t, x1, y + (x1 - x) * t, w, al * Math.min(1, th * 1.5), clamp((c - x0) / Math.max(1, x1 - x0), .3, .75));
  else { if (h < 7 && c - x > 10) blade(x + 2, y + 2 * t, c + 4, yc, w * .66, al * Math.min(1, th * 1.5), .72); hitFlash(e, c, yc, i === 0 ? 22 : 25, h, ang, i * 5); } };
/* the tall quiet column behind him: one step taller with every blow */
const column = (e, x, k, al) => { if (al <= .02 || k <= 0) return; const H = 150 + 290 * k, W = 30 + 30 * k;
  const g = ctx.createLinearGradient(x - W, 0, x + W, 0); g.addColorStop(0, '#2f7bff00'); g.addColorStop(.3, '#2f7bff66'); g.addColorStop(.5, '#45cdffaa'); g.addColorStop(.7, '#2f7bff66'); g.addColorStop(1, '#2f7bff00');
  LT.add(.4 * al, () => { ctx.fillStyle = g; for (const [s, h] of [[1, H], [.45, H * .82]]) { ctx.beginPath(); ctx.moveTo(x - W * s, 0); ctx.quadraticCurveTo(x - W * s * .7, h * .7, x, h); ctx.quadraticCurveTo(x + W * s * .7, h * .7, x + W * s, 0); ctx.fill(); } }); };
/* the palms' beam: one clean horizontal shaft, smooth tapered end */
const shaft = (x0, x1, y, hh, col) => { if (x1 - x0 < 8 || hh < .5) return; const tip = Math.min(90, (x1 - x0) * .5), neck = Math.min(46, (x1 - x0) * .3);
  ctx.beginPath(); ctx.moveTo(x0, y); ctx.bezierCurveTo(x0 + neck * .2, y + hh * .7, x0 + neck * .6, y + hh, x0 + neck, y + hh); ctx.lineTo(x1 - tip, y + hh); ctx.bezierCurveTo(x1 - tip * .45, y + hh, x1 - tip * .15, y + hh * .45, x1, y);
  ctx.bezierCurveTo(x1 - tip * .15, y - hh * .45, x1 - tip * .45, y - hh, x1 - tip, y - hh); ctx.lineTo(x0 + neck, y - hh); ctx.bezierCurveTo(x0 + neck * .6, y - hh, x0 + neck * .2, y - hh * .7, x0, y); ctx.fillStyle = col; ctx.fill(); };
const beamDraw = (C, h, x0, x1) => { const g = eo((h + 1) / 3), th = 1 - ss((h - 12) / 9); if (th <= 0) return; const X = mix(x0 + 40, x1, g), H = C.hh * (.2 + .8 * th) * (1 + .05 * Math.sin(h * 2.1));
  alpha(C.al * Math.min(1, th * 1.6), () => { alpha(C.al * Math.min(1, th * 1.6) * .18, () => shaft(x0 - 2, X + 6, C.y, H * 1.45, P.mid)); shaft(x0, X, C.y, H * 1.22, '#1a49c9'); shaft(x0 + 1, X - 8, C.y, H * .94, P.mid); shaft(x0 + 2, X - 22, C.y, H * .56, P.core); shaft(x0 + 3, X - 40, C.y, H * .3, '#ffffff'); }); };
const beamRec = e => { const f = e.f, J = e.J, T = tm(e); if (T.i !== T.n - 1) return null; const h = age(e, T.i, T.a);
  if (!f.lkbCan || f.lkbCan.mv !== e.mv) { const x0 = Math.max(J.h1[0], J.h2[0]) + 2, y = (J.h1[1] + J.h2[1]) / 2, bx = e.mv.kHits[T.n - 1], reach = bx && bx.a ? bx.a[1] : e.box ? e.box[1] : 300;
    f.lkbCan = { mv: e.mv, fr: game.frame - h, X0: e.X + e.d * x0, X1: e.X + e.d * Math.max(x0 + 200, reach * sc(f)), y: missed(e) ? Math.max(116, y) : y, hh: 21, al: missed(e) ? .45 : 1 }; }
  return f.lkbCan; };
const r4Stance = (e, p) => { const C = e.f.lkbCan; if (!C || e.y > 0 || !(e.state === 'stand' || e.state === 'walk')) return null; const h = game.frame - C.fr; if (h < 0 || h >= 22) return null; return settle(LK.lerpP(p, full(p, BEAM), clamp((22 - h) / 6, 0, 1)), p); };
const r4After = (e, C) => { const h = game.frame - C.fr; if (h < 0 || h > 22 || e.state === 'hitstun' || e.state === 'knock') { e.f.lkbCan = null; return; } LT.dim(.42 * clamp(1 - (h - 10) / 11, 0, 1)); beamDraw(C, h, (C.X0 - e.X) * e.d, (C.X1 - e.X) * e.d); };
/* a hairline: the cue before the blow (h px high at most) */
const hair = (x0, x1, y, h, al) => { if (al <= .02 || x1 - x0 < 6) return; const m = mix(x0, x1, .72); alpha(al, () => { ctx.beginPath(); ctx.moveTo(x0, y); ctx.quadraticCurveTo(m, y + h, x1, y); ctx.quadraticCurveTo(m, y - h, x0, y); ctx.fillStyle = P.core; ctx.fill(); }); };
const dust = (x0, x1, k, al, fr) => { if (al <= .02 || k <= 0) return; const X = mix(x0 + 40, x1, eo(k)); hair(x0, X, 4, 6, .5 * al);
  for (let i = 0; i < 4; i++) { const u = (fr * .045 + i * .25) % 1, x = mix(x0, X - 36, u); if (X - x0 > 90) hair(x, x + 30, 9 + (i % 2) * 5, 2.4, .5 * al * Math.sin(Math.PI * u)); } };
/* the low band of light along the floor: from the blow on */
const band = (x0, x1, k, al, fr) => { if (al <= .02 || k <= 0) return; const X = mix(x0 + 40, x1, eo(k)); blade(x0, 9, X, 9, 9 + 7 * k, al * (.5 + .5 * k), .8);
  for (let i = 0; i < 5; i++) { const u = (fr * .045 + i * .2) % 1, x = mix(x0, X - 50, u); if (X - x0 > 90) blade(x, 17 + (i % 3) * 5, x + 44, 17 + (i % 3) * 5, 3.4, al * k * Math.sin(Math.PI * u), .7); } };
/* Lv2: short thick wedges at the fist, splinters out behind the opponent */
const darts = (e, front) => { const T = tm(e), f = e.f; if (T.i < 0) return; const i = T.i, h = age(e, i, T.a), J = e.J, al = missed(e) ? .45 : 1, D = tgt(e); if (h > 12) return; const th = 1 - ss((h - 4) / 8);
  if (i === 0) { const x = J.sh[0] + 14, c = Math.max(x + 8, D - 18), y = 52; if (front) { blade(x + 2, y - 6, c + 10, y, 20 * th, al * th, .7); hitFlash(e, c, y, 38, h, 10, 3); } else { band(-40, Math.max(c + 120, D + 90), 1, al * th, e.fr); } return; }
  if (i === T.n - 1) { const c = D - 14, k = eo((h + 2) / 4), f_ = 1 - ss((h - 8) / 10); if (h > 18) return;
    const pts = (w, col, a) => { const q = []; for (let j = 0; j <= 14; j++) { const u = j / 14 * k; q.push([c - 74 + 120 * u - 14 * u * u * 2, 6 + 250 * u * u * .7 + 70 * u]); } alpha(a * al * f_, () => stroke(q, u => Math.sin(Math.PI * clamp(u * .92 + .04, 0, 1)) * w * (.3 + .7 * f_), [[1, col]])); };
    if (!front) { LT.add(.35, () => pts(34, P.halo, 1)); pts(19, '#1a49c9', 1); pts(12, P.mid, 1); pts(5, P.core, 1); } else { hitFlash(e, c, 96, 52, h, 70, 11); } return; }
  const p = strikeAt(e, i % 3 === 2 ? 'h2' : (J.h1[0] >= J.h2[0] ? 'h1' : 'h2')), c = Math.max(p[0] + 6, D - 18), y = missed(e) ? Math.max(70, p[1]) : p[1];
  if (front) { blade(p[0] - 52 + h * 6, y, c + 6, y, 25 * th, al * th, .76); hitFlash(e, c, y, 32, h, 0, i * 7); }
  else if (!guarded(e)) for (let j = -1; j <= 1; j++) { const x0 = c + 20 + h * 9; blade(x0, y + j * 14, x0 + 62 + 16 * (j === 0), y + j * (28 + h * 2), 8 * th, al * th, .35); } };
/* AIR Lv2: the lit patch he will land on */
const patch = (x, k, al) => { if (al <= .02) return; alpha(al, () => {
  ctx.save(); ctx.translate(x, 1); ctx.scale(1, 7 / 62); const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 62); g.addColorStop(0, '#9fe6ffcc'); g.addColorStop(.65, '#45cdff77'); g.addColorStop(1, '#2f7bff22'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 62, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  ctx.beginPath(); ctx.ellipse(x, 1, 62, 7, 0, Math.PI, Math.PI * 2); ctx.ellipse(x, 2.6, 60, 6.4, 0, Math.PI * 2, Math.PI, true); ctx.fillStyle = P.core; ctx.fill(); }); };
const cometDraw = (e, front) => { const J = e.J, fy = J.f1[1] < J.f2[1] ? J.f1 : J.f2, p = [fy[0], fy[1]], al = missed(e) ? .45 : 1, k = lin(e, 1, 4), d = [-.56, .83];
  if (!front) { const L = 90 + 230 * k; blade(p[0] + d[0] * L, p[1] + d[1] * L, p[0] - d[0] * 16, p[1] - d[1] * 16, 27, al, .62); for (const s of [-1, 1]) blade(p[0] + d[0] * L * .8 + s * d[1] * 34, p[1] + d[1] * L * .8 - s * d[0] * 34, p[0] + s * d[1] * 18, p[1] - s * d[0] * 18, 5, al * .8, .6); }
  else { blade(p[0] + d[0] * 40, p[1] + d[1] * 40, p[0] - d[0] * 20, p[1] - d[1] * 20, 11, al, .6); } };
const air2 = (e, front) => { const T = tm(e), { i, n, a, mf, H } = T, J = e.J, al = missed(e) ? .45 : 1, D = tgt(e), up = e.f.y > 6;
  if (!front) { const x = e.sr ? e.sr.x : D, k = cueK(e), w = i < 0 ? 1 : 1 - ss((a + 6 * i - 10) / 8); if (k > 0 && w > 0 && (i < 1)) { LT.dim(.22 * k * w); patch(x, k, k * w); } }
  if (up && mf >= 3) { cometDraw(e, front); return; }
  if (i < 0) { if (front) { const k = clamp(e.t / Math.max(1, e.S), 0, 1); for (const m of ['f1', 'f2']) LT.orbL(J[m][0], J[m][1], 4 + 5 * k, P.mid, k); } return; }
  const h = age(e, i, a); if (h > 16) return; const th = 1 - ss((h - 4) / 8), c = Math.max(J.f1[0] + 4, D - 18);
  if (!e.f.r4land || e.f.r4land.mv !== e.mv) e.f.r4land = { mv: e.mv, fr: game.frame, X: e.X + e.d * Math.max(J.f1[0], J.f2[0]) }; const L = e.f.r4land, lh = game.frame - L.fr, lx0 = (L.X - e.X) * e.d;
  if (!front && lh < 14) { const g = eo((lh + 2) / 4), f_ = 1 - ss((lh - 3) / 11); for (const d of [-1, 1]) blade(lx0 + d * 190 * g, 10, lx0, 10, 26 * f_, al * f_, .72); for (const d of [-1, 1]) blade(lx0 + d * 120 * g, 70 * g, lx0 + d * 8, 4, 12 * f_, al * f_, .7); }
  if (i === n - 1) { const x = Math.min(c, D - 10), g = eo((h + 2) / 4), f_ = 1 - ss((h - 6) / 10); if (f_ <= 0) return; if (!front) blade(x - 22, 4, x + 18, 120 + 250 * g, 40 * f_, al * f_, .3); else hitFlash(e, x, J.h1[1], 50, h, 80, 7); return; }
  if (i > 1) { const y = Math.max(missed(e) ? 30 : 60, J.h1[1] - (i % 2) * 14); if (front) { blade(c - 66, y - 40, c + 4, y + 6, 20 * th, al * th, .78); hitFlash(e, c, y, 28, h, 30, i * 9); } else if (!guarded(e)) for (const j of [0, 1]) blade(c + 16 + h * 7, y + 10 + j * 8, c + 70 + h * 9, y + 46 + j * 34, 8 * th, al * th, .35); }
  else if (front) hitFlash(e, c, Math.max(24, J.f1[1]), 40, h, -45, i * 3); };
/* AIR Lv3: stars of qi fall to the floor and skid */
const LANE = [10, 20, 14];
const star = (x, y, r, al, rot) => alpha(al, () => { LT.orbL(x, y, r * 2, P.halo, .9); LT.star4(x, y, r, rot, P.mid, .28); LT.star4(x, y, r * .6, rot, P.core, .3); });
const air3 = (e, front) => { const T = tm(e), { n, mf, H } = T, J = e.J, al = missed(e) ? .45 : 1, D = tgt(e), c = D - 14;
  const from = (i, h) => { const f = e.f; if (f.r4om !== e.mv) { f.r4om = e.mv; f.r4o = []; } if (!f.r4o[i]) f.r4o[i] = [h[0], h[1]]; return f.r4o[i]; };
  if (!front) { const k = cueK(e), w = 1 - ss((mf - H[0].su - 4) / 14); if (k > 0 && w > 0) dust(Math.min(J.hip[0], c - 160), D + 100, k, w * al, e.fr); }
  for (let i = 0; i < n - 1; i++) { const s = H[i].su - 1, a = mf - s, y = LANE[i % 3], x0 = Math.max(36, c - 92 - (i % 3) * 10); if (a < -8 || a > 9) continue;
    if (a < -2) { if (i && front) { const u = (a + 8) / 6, [hx, hy] = from(i, i % 2 ? J.h2 : J.h1), x = mix(hx, x0, u * u * .4 + u * .6), yy = mix(hy, y, u * u); blade(mix(hx, x, .45), mix(hy, yy, .45), x, yy, 10, al, .85); star(x, yy, 11, al, e.fr * .4); } continue; }
    const k = clamp((a + 2) / 3, 0, 1), over = guarded(e) ? 4 : 130, x = a <= 1 ? mix(x0, c, k) : c + over * eo((a - 1) / 8), th = 1 - ss((a - 1) / 8), tail = x - 90 - 60 * k + Math.max(0, a - 1) * 9;
    if (front && i && a <= 1) for (const d of [-1, 1]) blade(x0, 3, x0 + d * 24, 16 - a * 3, 5, al * th, .3);
    if (front === (a <= 1)) { blade(tail, y, x + 8, y, 13 * th + 2, al * th, .84); if (a <= 1) star(x, y, 12, al, e.fr * .4); }
    if (front && a >= 0) hitFlash(e, c, y + 8, 24, age(e, i, a), 0, i * 3); }
  const s = H[n - 1].su - 1, a = mf - s;
  if (a >= -10 && a < -1) { if (front) { const u = (a + 10) / 9, [hx, hy] = from(n - 1, [(J.h1[0] + J.h2[0]) / 2 + 8, (J.h1[1] + J.h2[1]) / 2]), x = mix(hx, c - 110, u), y = mix(hy, 30, u * u); blade(mix(hx, x, .35), mix(hy, y, .35), x, y, 34, al, .85); star(x, y, 20 + 8 * u, al, e.fr * .3); } }
  else if (a >= -1) { const h = age(e, n - 1, a + 1), g = eo((h + 1) / 4), th = 1 - ss((h - 9) / 11); if (th <= 0) return; const x1 = guarded(e) ? c + 30 : mix(c, c + 260, g), x0 = c - 130 + Math.max(0, h - 6) * 24;
    if (!front) { blade(x0, 20, x1 + 20, 20, 34 * th, al * th * .8, .66); blade(x0 + 30, 17, x1, 17, 22 * th, al * th, .7); for (let j = 0; j < 3; j++) blade(x0 + 40 + j * 30, 38 + j * 9, c + 40 + j * 40 * g, 38 + j * 14, 9 * th, al * th * .8, .7); }
    else { if (h < 6) star(c, 26, 30, al * (1 - h / 6), .4); hitFlash(e, c, 26, 46, h, 0, 13); } } };
/* ---- wiring of the four ---- */
const r4Bg = e => { const k = R4[e.id], T = tm(e), { H, n, i, a, mf } = T, J = e.J, f = e.f, o = outK(e); tails(e); if (!n || o <= 0) return;
  LT.dim([0, 0, .38, .44, .38, .44][k] * Math.min(1, (e.t + 1) / 8) * o);
  if (k === 3 && i < 0 && e.sr && cueK(e) > 0) { const c = cueK(e), p = J.h1; hair(p[0] + 4, mix(p[0] + 30, Math.max(e.sr.x + 70, p[0] + 190), eo(c)), 118, 5, .5 * Math.min(1, c * 2)); }
  if (k === 3) { const big = H[n - 1].su - 1, fade = 1 - ss((mf - big - 10) / 16); if (i >= 0) { const g = (Math.min(i, n - 2) + clamp(a / 4, 0, 1)) / (n - 1); column(e, J.hip[0] - 22, g, fade * o * (missed(e) ? .6 : 1)); }
    if (mf >= big) { const C = beamRec(e); if (C) beamDraw(C, game.frame - C.fr, (C.X0 - e.X) * e.d, (C.X1 - e.X) * e.d); } else { lances(e, false); } return; }
  if (k === 2) { if (i < 0 && e.sr) dust(-30, Math.max(e.sr.x + 90, 200), cueK(e), missed(e) ? .45 : 1, e.fr); if (i < 0 && !e.sr) return; darts(e, false); return; }
  if (k === 4) air2(e, false); else air3(e, false); };
const r4Fx = e => { const k = R4[e.id], T = tm(e), { H, n, i, a, mf, r } = T, J = e.J, f = e.f, o = outK(e); if (!n || o <= 0) return;
  if (k === 3) { const big = H[n - 1].su - 1, mx = (J.h1[0] + J.h2[0]) / 2, my = (J.h1[1] + J.h2[1]) / 2;
    if (i < 0) { const c = cueK(e), p = J.h1, g = ss((e.t + 1) / 12); LT.orbL(p[0], p[1], 8 + 8 * g, P.mid, g);
      if (c > 0 && e.sr) { LT.orbL(p[0], p[1], 7 + 3 * c, P.core, c * .7); } return; }
    if (i >= n - 1) { const C = f.lkbCan; if (!C) return; const h = game.frame - C.fr, x0 = (C.X0 - e.X) * e.d, c = Math.max(x0 + 14, tgt(e) - 16);
      if (h <= 20) { if (C.al === 1) { if (c + 14 - x0 > 80) beamDraw(C, h, x0, c + 14); hitFlash(e, c, C.y, 40, h, 0, 9); if (h < 18) alpha(1 - ss((h - 10) / 8), () => { LT.orbL(c, C.y, guarded(e) ? 18 : 30, P.core, .9); }); } LT.orbL(x0 + 4, C.y, 18, P.core, 1 - ss((h - 8) / 10)); } return; }
    if (i === n - 2 && a > 5) { const w = clamp((a - 5) / 5, 0, 1) * (r <= 3 ? 1.4 : 1); LT.orbL(mx, my, 14 + 8 * w, P.halo, w); LT.orbL(mx, my, 5 + 4 * w, '#ffffff', Math.min(1, w)); return; }
    lances(e, true); return; }
  if (k === 2) { if (i < 0) { const g = ss((e.t + 1) / 12); for (const m of ['h1', 'h2']) LT.orbL(J[m][0], J[m][1], 7 + 6 * g, P.mid, g * .8); LT.orbL(J.sh[0] + 6, J.sh[1] - 4, 16 * g, P.halo, g); return; } darts(e, true); return; }
  if (k === 4) { air2(e, true); return; }
  if (i < 0 && mf < H[0].su - 3) { const g = clamp(e.t / Math.max(1, e.S), 0, 1), p = J.h1; LT.orbL(p[0], p[1], 8 + 12 * g, P.halo, g); LT.orbL(p[0], p[1], 4 + 5 * g, P.core, g); }
  air3(e, true); };
/* the game's own lean, spin and slide of these four are left off (they tipped him over and hid the blows) */
{ const b = kuroSeq; kuroSeq = function (id, f) { const mv = b.apply(this, arguments); if (mv && f && f.key === 'brawler' && R4[id]) { mv.kRot = null; mv.kSpinH = null; const of = mv.onFrame; if (of) mv.onFrame = function (f2) { const r = of.apply(this, arguments); const H = mv.kHits || []; f2.animDX = (id === 'tLv2' || id === 'tLv3Air') && H.length ? -(id === 'tLv2' ? BACK : 44) * f2.facing * clamp(id === 'tLv2' ? (f2.mf - H[0].su - 3) / 5 : f2.mf / 8, 0, 1) * (1 - clamp((f2.mf - H[H.length - 1].su - 14) / 10, 0, 1)) : 0; return r; }; } return mv; }; }
/* the game's own looks for him that fight these (the box of light at power-up, the body redrawn in glow, the sunburst behind supers): off; Earth Vein Palm keeps its own pose (no tell) */
{ const b = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'brawler' || !LOOK.brawler) return b.apply(this, arguments);
  const kS = f.kSupT, kA = f.kAwake, mv = f.state === 'attack' ? f.move : null, kP = mv && mv.kPower, tell = TELL_ON;
  f.kSupT = 0; f.kAwake = 0; if (kP) mv.kPower = false; if (mv && (EVP(mv.label) || mv.id === 'specPower')) TELL_ON = false;
  try { return b.apply(this, arguments); } finally { f.kSupT = kS; f.kAwake = kA; if (kP) mv.kPower = kP; TELL_ON = tell; } }; }
{ const b = drawSpecSuperBG; drawSpecSuperBG = function () { const F = fighters.filter(f => f.key === 'brawler'), k = F.map(f => f.kSupT); F.forEach(f => f.kSupT = 0); try { return b.apply(this, arguments); } finally { F.forEach((f, i) => f.kSupT = k[i]); } }; }
}
}
LOOK.brawler.upright = 42; // (his head stays off the opponent)
