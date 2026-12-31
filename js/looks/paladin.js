'use strict';
/* Aldric, film light: golden morning. Engraved steel, sword arcs like the leading of a tall window (no icons). Drawing only. */
(() => {
const P = PAL.paladin = { halo: '#ffbf35', deep: '#a86c17', mid: '#ffd870', core: '#fffdf0', acc: '#9cc6ff' };
const { mix, clamp, eo, ss, rnd, RAD } = LK;
const fill = (pts, col) => { LK.path(pts, true); ctx.fillStyle = col; ctx.fill(); };
const ga = (al, fn) => { if (al <= .01) return; ctx.save(); ctx.globalAlpha *= Math.min(1, al); fn(); ctx.restore(); };
const taper = (pts, w, col) => LK.stroke(pts, u => .15 + Math.sin(u * 3.14) * w, [[1, col]]);
const S = e => e.f.ch.scale || 1;
/* the blade as drawn: hand, direction, tip */
const sword = e => { const J = e.J, w = e.mv && e.mv.wrist != null ? e.mv.wrist : .6, q = AL_TH(e.f), th = q != null ? q : Math.atan2(J.h1[1] - J.e1[1], J.h1[0] - J.e1[0]) + w, u = [Math.cos(th), Math.sin(th)], L = (116 + (e.mv && e.mv.staffExt || 0)) * S(e); return { h: J.h1, u, tip: [J.h1[0] + u[0] * L, J.h1[1] + u[1] * L] }; };
const shieldC = e => [e.J.h2[0] + 6 * S(e), e.J.h2[1] - 6 * S(e)];
/* THE cut: a crescent of morning light with a leaded inner line and two short mullions, like one pane of a tall window */
const pane = (cx, cy, rx, ry, a0, a1, W, k, f) => { if (k <= 0 || f >= 1) return; LT.cres(cx, cy, rx, ry, a0, a1, W, P, k, f);
  const s0 = mix(0, .82, f), at = u => mix(a0, a1, mix(s0, k, u)), th = 1 - f;
  ga(th, () => { taper(LK.arc(cx, cy, rx * .7, ry * .7, at(.3), at(.97), 16), 1.3, P.mid); taper(LK.arc(cx, cy, rx * 1.09, ry * 1.09, at(.45), at(.93), 12), .8, P.core);
    for (const u of [.52, .72, .9]) { const a = at(u) * RAD; taper([[cx + Math.cos(a) * rx * .7, cy + Math.sin(a) * ry * .7], [cx + Math.cos(a) * rx * .8, cy + Math.sin(a) * ry * .8], [cx + Math.cos(a) * rx * .9, cy + Math.sin(a) * ry * .9]], 1.5 * u, P.core); } }); };
/* a pointed arch turned forward: what goes before the shield */
const bez = (p, n = 16) => { const r = []; for (let i = 0; i <= n; i++) { const u = i / n, m = 1 - u, c = t => m * m * p[0][t] + 2 * m * u * p[1][t] + u * u * p[2][t]; r.push([c(0), c(1)]); } return r; };
const arch = (x, y, h, d, W, al) => { if (al <= .02 || h < 8) return; ga(al, () => { for (const s of [1, -1]) { const q = bez([[x - d, y + s * h], [x + d * .35, y + s * h * .72], [x, y]]);
  LT.add(.4, () => LK.stroke(q, u => W * 1.8 * Math.pow(u, .8), [[1, P.halo]])); LK.stroke(q, u => W * Math.pow(u, .9) * (u > .93 ? .5 : 1), [[1, P.deep], [.7, P.mid], [.28, P.core]]);
  const r = bez([[x - d * 1.3, y + s * h * .66], [x - d * .25, y + s * h * .46], [x - d * .34, y]]); ga(.8, () => taper(r, 1.5, P.mid)); } LT.orbL(x, y, W * 2.2, P.halo, .6); }); };
/* a golden split in the floor, x0..x1 */
const crack = (x0, x1, h, al) => { if (al <= .02 || Math.abs(x1 - x0) < 20) return; ga(al, () => { const q = []; for (let i = 0; i <= 12; i++) q.push([mix(x0, x1, i / 12), 3 + (i % 2 ? 1.6 : 0) + rnd(i + 4) * 1.4]);
  LT.add(.5, () => LK.stroke(q, u => 9 * Math.sin(u * 3.14), [[1, P.halo]])); LK.stroke(q, u => .4 + 3.4 * Math.sin(u * 3.14), [[1, P.mid], [.45, P.core]]);
  for (const [u, z] of [[.3, .55], [.62, 1], [.86, .72]]) { const x = mix(x0, x1, u), H = h * z, d = Math.sign(x1 - x0); fill([[x - 8 * d, 3], [x + 5 * d, H], [x + 7 * d, H * .45], [x + 9 * d, 3]], P.mid); fill([[x - 2 * d, 3], [x + 5 * d, H * .9], [x + 4 * d, 3]], P.core); } }); };

/* ---------- normals, strings, techniques ---------- */
const ARC = { 'Heavy Cleave': [112, -22, 34], 'Overhead Cleave': [118, -14, 30], 'Rising Blade': [-55, 62, 30], 'Rising Slash': [-66, 76, 27], 'Air Cleave': [102, -62, 30] };
const LOWCUT = { 'Low Cut': [8, -1, 24], 'Low Cut 2': [-1, 1, 22], 'Low Cleave': [-1, 1, 30] };
const THRUST = { 'Heavy Thrust': 1, 'Holy Thrust': 1.35, 'Crouch Sword Poke': .75, 'Riposte': 1.1 };
const SHIELD = { 'Shield Jab': [46, 17], 'Crouch Shield Jab': [36, 14], 'Shield Bash': [60, 22], "Heaven's Rise": [70, 24], 'Shield Shove': [56, 20] };
const LOWSH = { 'Shield Trip': 1, 'Shield Sweep': 1.25, 'Tripping Shield': .85 };
function attack(e) {
  const f = e.f, m = e.mv, l = e.label, mf = f.mf, B = LT.beat(e); if (!B) return; if (e.sup) return superFx(e);
  const a = B.a, k = clamp((a + 2) / 2, 0, 1), q = clamp((a - 5) / 8, 0, 1), W = sword(e), c = shieldC(e), tip = W.tip;
  const hitAt = (x, y, R, dir, seed) => { if (e.hit > 0 && e.hit < 14) LT.burst(Math.max(20, Math.min(x, e.dist - 8)), y, R * (e.hitKind === 'block' ? .55 : 1), P, e.hit - 1, dir, seed); };
  const warn = (p, R) => { if (a > -8 && a <= -2) LT.glint(p[0], p[1], R, P, clamp((a + 8) / 6, 0, 1)); };
  if (m.grab || String(m.id).startsWith('grab') || l === 'Grab') { if (e.t < e.S) LT.glint(e.J.h1[0] + 8, e.J.h1[1], 13, P, e.wind); else { const t = e.t - e.S; ga(1 - (t - 12) / 10, () => pane(e.J.sh[0], e.J.sh[1], 66, 70, 20, 150, 16, clamp(t / 8, 0, 1), clamp((t - 10) / 10, 0, 1))); } return; }
  if (l === 'Shield Charge' || l === 'Guard Dash') { const on = e.t < e.S ? ss((e.t - 4) / Math.max(1, e.S - 4)) : clamp(1 - (e.t - e.end) / 9, 0, 1); if (e.t < e.S - 2) { LT.glint(c[0] + 20, c[1], 16, P, on); return; } arch(c[0] + 46, c[1], 74, 48, 13, on); LT.rush(e, P, 14, 96, 100); hitAt(c[0] + 50, c[1], 52, 0, 3); return; }
  if (l === 'Rampart Charge') { if (e.t < e.S - 2) { if (e.t > 5) { LT.glint(c[0] + 22, c[1], 15, P, clamp((e.t - 5) / 9, 0, 1)); LT.rush(e, P, 10, 60, 60); } return; } const al = clamp(1 - (e.t - e.end) / 9, 0, 1); arch(c[0] + 60, c[1] + 4, 90 * eo((a + 3) / 3), 62, 17, al); if (al > 0) LT.rush(e, P, 14, 120, 130); hitAt(c[0] + 66, c[1] + 4, 56, -10, 5); return; }
  if (l === 'Judgement Thrust') { warn(tip, 15); if (a <= -2) return; const x1 = (m.hitbox ? Math.max(tip[0], m.hitbox[1] - 6) : tip[0] + 40), y = clamp(W.h[1], 84, 122); LT.lance(x1 - 240, y, x1, y, 34, P, k, q); ga(1 - q, () => { for (const s of [1, -1]) taper([[x1 - 170, y + s * 22], [x1 - 80, y + s * 17], [x1 - 16, y + s * 4]], 1.6, P.mid); taper([[x1 - 30, y - 46], [x1 - 22, y], [x1 - 30, y + 46]], 2.6, P.core); }); hitAt(x1 - 20, y, 50, 0, 2); return; }
  if (l === 'Crouching Slash') { warn(tip, 13); if (a <= -2) { if (e.t > 6) LT.rush(e, P, 6, 36, 60); return; } const x1 = m.hitbox ? m.hitbox[1] : 150; pane(x1 - 112, 26, 112, 34, 165, -18, 30, k, q); ga(1 - q, () => LT.floor(x1 - 40, 54, P, a + 2, 3)); hitAt(x1 - 14, 24, 40, 20, 4); return; }
  if (l === 'Crusader Leap') { warn(tip, 15); if (a <= -3) return; const z = clamp((e.t - e.end - 2) / 10, 0, 1); pane(8, e.y + 62, 108, 112, 122, -40, 40, clamp((a + 3) / 3, 0, 1), clamp((a - 4) / 9, 0, 1)); if (f.y <= 10) { if (f.alLd !== m) { f.alLd = m; f.alLt = e.t; } const t = e.t - f.alLt; LT.floor(66, 100, P, t, 7); crack(30, 140, 30, clamp(1 - (t - 6) / 10, 0, 1)); } hitAt(110, 44, 52, -60, 6); return; }
  if (l === 'Floor Breaker') { if (a < -1) { if (mf > 6) LT.glint(48, 8, 14, P, clamp((mf - 6) / Math.max(1, e.S - 8), 0, 1)); return; } crack(40, 190 * clamp((a + 2.5) / 2.5, .4, 1), 44, clamp(1 - (a - (m.active || 8)) / 11, 0, 1)); LT.floor(52, 56, P, a + 1, 9); hitAt(Math.min(150, e.dist - 10), 24, 46, 90, 8); return; }
  if (l === 'Smiting Dive') { if (e.t < e.S - 2) { LT.glint(tip[0], tip[1], 16, P, clamp(e.t / e.S, 0, 1)); return; } if (f.y > 4 && e.t < e.end + 2) { LT.lance(tip[0] - W.u[0] * 180, tip[1] - W.u[1] * 180, tip[0] + W.u[0] * 24, tip[1] + W.u[1] * 24, 36, P, k, 0); } if (f.y <= 4) { if (f.alSm !== m) { f.alSm = m; f.alSt = e.t; } const t = e.t - f.alSt; LT.floor(70, 90, P, t, 11); arch(66, 6, 44 * eo(t / 3 + .3), 40, 8, clamp(1 - (t - 3) / 9, 0, 1) * .8); } hitAt(Math.max(tip[0], 60), Math.max(30, tip[1]), 50, -70, 9); return; }
  if (l === 'Shield Drop') { if (e.t < e.S - 2) { LT.glint(c[0], c[1] - 20, 16, P, clamp(e.t / e.S, 0, 1)); return; } if (f.y > 4) { ctx.save(); ctx.translate(c[0] + 6, c[1] - 26); ctx.rotate(-Math.PI / 2); arch(0, 0, 50, 40, 12, 1); ctx.restore(); ga(.8, () => { for (const d of [-26, 26]) taper([[c[0] + d, c[1] + 90], [c[0] + d, c[1] + 50], [c[0] + d, c[1] + 14]], 1.8, P.mid); }); } else { if (f.alSm !== m) { f.alSm = m; f.alSt = e.t; } const t = e.t - f.alSt; LT.floor(44, 104, P, t, 13); } hitAt(c[0] + 14, Math.max(30, c[1] - 30), 50, -90, 10); return; }
  if (/Parry|Riposte Parry/.test(l)) { const al = clamp(e.t / 6, 0, 1) * clamp((e.end + 6 - e.t) / 6, 0, 1); if (!e.live) LT.glint(c[0] + 18, c[1], 11, P, al); else arch(c[0] + 34, c[1], 58, 26, 7, al); return; }
  if (l === 'Light Wave' || l === 'Shield Throw') { if (a < -1) LT.glint(tip[0], tip[1], 14, P, clamp(e.wind, 0, 1)); else if (l === 'Light Wave') pane(e.J.sh[0], e.J.sh[1], 104, 90, 100, -40, 28, k, q); return; }
  if (l === 'Aegis') { LT.glint(tip[0], tip[1], 16, P, clamp(e.t / 6, 0, 1) * clamp((16 - e.t) / 6, 0, 1)); return; }
  if (ARC[l]) { const [a0, a1, w] = ARC[l], s = e.J.sh; warn(tip, 13); if (a <= -2) return; const R = clamp(Math.hypot(tip[0] - s[0], tip[1] - s[1]), 92, 172);
    const lo = Math.min(1, (s[1] - 6) / R), big = m.normal || m.inString ? 1 : 1.25; pane(s[0] + 4, s[1], R * big, R * Math.max(.6, lo) * big, a0, a1, w, k, q);
    hitAt(tip[0] - 8, clamp(tip[1], 34, 118), l === 'Heavy Cleave' ? 46 : 38, a1 > a0 ? 70 : -40, B.i + 2); return; }
  if (LOWCUT[l]) { const [, d, w] = LOWCUT[l], x1 = clamp(tip[0], 100, 180); warn(tip, 12); if (a <= -2) return; if (l === 'Low Cleave') pane(x1 - 92, 56, 98, 80, -130, 34, w, k, q); else pane(x1 - 92, 30, 96, 28, d > 0 ? -160 : 130, d > 0 ? 8 : -22, w, k, q); hitAt(x1 - 8, 22, 34, 10, 5); return; }
  if (THRUST[l]) { const z = THRUST[l]; warn(tip, 12 * z + 3); if (a <= -2) return; const u = W.u[0] > .6 ? W.u : [1, 0], x1 = tip[0] + u[0] * 26, y1 = tip[1] + u[1] * 26; LT.lance(x1 - u[0] * 140 * z, y1 - u[1] * 140 * z, x1, y1, 26 * z, P, k, q); ga(1 - q, () => { for (const s of [1, -1]) taper([[x1 - u[0] * 100 * z, y1 - u[1] * 100 * z + s * 13 * z], [x1 - u[0] * 54 * z, y1 - u[1] * 54 * z + s * 10 * z], [x1 - u[0] * 12, y1 - u[1] * 12 + s * 3]], 1.3, P.mid); }); hitAt(tip[0], tip[1], 34 * z + 6, 0, 6); return; }
  if (SHIELD[l]) { const [h, w] = SHIELD[l], x = c[0] + 26; warn([c[0] + 18, c[1]], 11); if (a <= -2) return; if (l === "Heaven's Rise") { ctx.save(); ctx.translate(c[0] + 8, c[1] + 30 * k); ctx.rotate(1.15); arch(0, 0, h, 34, w * .6, 1 - q); ctx.restore(); } else arch(x + 10 * k, c[1], h * k, h * .5, w * .55, 1 - q); hitAt(x + 16, c[1], 34, l === "Heaven's Rise" ? 70 : 0, 7); return; }
  if (LOWSH[l]) { const z = LOWSH[l], x1 = c[0] + 40; warn([c[0] + 16, c[1]], 11); if (a <= -2) return; pane(x1 - 78 * z, 16, 80 * z, 20, -165, 14, 22 * z, k, q); ga(1 - q, () => LT.floor(x1 - 10, 40 * z, P, a + 2, 5)); hitAt(x1, 18, 32, 30, 8); return; }
  if (l === 'Bulwark Breaker') { const s = e.J.sh; warn(tip, 14); if (a <= -2) return; arch(c[0] + 30, c[1], 62 * k, 36, 9, 1 - q); pane(s[0], s[1], 150, Math.min(150, s[1] - 4), 115, -30, 34, k, q); hitAt(c[0] + 56, c[1], 48, -20, 9); return; }
  if (l === 'Air Pommel') { const h = e.J.h1; warn(h, 10); if (a <= -2) return; LT.lance(h[0] - 70, h[1] + 4, h[0] + 26, h[1], 18, P, k, q); hitAt(h[0] + 14, h[1], 30, 0, 3); return; }
  if (l === 'Air Shield Drop') { warn(c, 12); if (a <= -2) return; ctx.save(); ctx.translate(c[0] + 8, c[1] - 30); ctx.rotate(-1.25); arch(0, 0, 46 * k, 32, 9, 1 - q); ctx.restore(); hitAt(c[0] + 16, c[1] - 26, 34, -60, 4); return; }
  LT.strike(e, P, { W: 24, R: 30 });
}

/* ---------- the four supers ---------- */
const miss = e => !!(e.sr && e.sr.miss), alOf = e => miss(e) ? .6 : 1;
const aim = e => { const s = e.sr; if (!s) return e.dist; if (miss(e)) return s.a === 'step' ? s.x : (s.px == null ? s.x : s.px); return s.a === 'step' && !s.got ? s.x : e.dist; };
const nowHit = (H, mf) => { let j = -1; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 1) j = i; return j; };
const pop = (e, x, y, R, dir, seed) => { if (!miss(e) && e.hit > 0 && e.hit < 14) LT.burst(x, y, R * (e.hitKind === 'block' ? .55 : 1), P, e.hit - 1, dir, seed); };
const pool = (x, al) => { if (al <= .02) return; ctx.save(); ctx.translate(x, 2); ga(al, () => { ctx.save(); ctx.scale(1, 7 / 62); LT.orbL(0, 0, 62, P.halo, .9); ctx.globalAlpha *= .22; ctx.fillStyle = P.mid; ctx.beginPath(); ctx.arc(0, 0, 62, 0, 7); ctx.fill(); ctx.restore(); taper(LK.arc(0, 0, 62, 7, 185, 355, 22), 1.3, P.core); }); ctx.restore(); };
/* one great beam across the mark: a soft body, a hard heart, grows in 2 frames, thins to nothing */
const beam = (x0, y0, x1, y1, W, a, al = 1) => { if (a < -1 || a > 12) return; const k = clamp((a + 2) / 3, 0, 1), th = 1 - clamp((a - 3) / 9, 0, 1); if (th <= .02) return;
  const X = mix(x0, x1, k), Y = mix(y0, y1, k), dx = X - x0, dy = Y - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, body = (w, col) => { const at = (u, s) => [x0 + dx * u + nx * w * s, y0 + dy * u + ny * w * s]; fill([[x0, y0], at(.3, .5), at(.7, .5), [X, Y], at(.7, -.5), at(.3, -.5)], col); };
  ga(al, () => { LT.add(.2 * th, () => body(W * 1.7 * th, P.halo)); LT.add(.45 * th, () => body(W * .85 * th, P.halo)); ga(.85, () => body(W * .42 * th, P.mid)); body(W * .16 * th + .6, P.core); ga(.7 * th, () => { for (const s of [1, -1]) LK.line([[mix(x0, X, .2) + nx * W * .62 * s, mix(y0, Y, .2) + ny * W * .62 * s], [mix(x0, X, .8) + nx * W * .62 * s, mix(y0, Y, .8) + ny * W * .62 * s]], 1.1, P.core); }); }); };
const BEAMS = [[64, 36], [-4, 30], [114, 36], [8, 30], [52, 36], [128, 36], [-10, 32], [76, 38], [104, 38], [30, 34]];
/* the beams are light BEHIND both bodies (front = 0, called from superBg); in front only the floor and the point of the blow, so nobody is hidden */
function crossFx(e, H, mf, j, front) { if (j < 0) return; const n = H.length, T = aim(e), al = alOf(e), y = 82, a = mf - H[j].su + 1, end = j === n - 1;
  if (!end) { if (!front) for (let i = Math.max(0, j - 1); i <= j; i++) { const [deg, W] = BEAMS[i % BEAMS.length], ag = mf - H[i].su + 1, c = Math.cos(deg * RAD), s = Math.sin(deg * RAD), L = e.sr && !e.sr.got ? Math.min(290, 84 / Math.max(.12, Math.abs(c))) : 290, lo = s > .1 ? Math.min(L, (y - 2) / s) : L, up = s < -.1 ? Math.min(L, (y - 2) / -s) : L, dn = deg % 2 ? 1 : 1;
      if (i % 2) beam(T + c * up, y + s * up, T - c * lo, y - s * lo, W * (1 + i * .03), ag, al * dn); else beam(T - c * lo, y - s * lo, T + c * up, y + s * up, W * (1 + i * .03), ag, al); }
    if (front) pop(e, T - 6, y, 16 + j, j % 2 ? 150 : 30, j * 5); return; }
  /* judgement: the shaft from the sky, then the arm across */
  if (!front) { beam(T, 420, T, -8, 74, a, al); const w = e.sr && !e.sr.got ? 84 : 260; beam(T - w, y + 14, T + w, y + 14, 56, a - 2, al); return; } if (a >= 0) { LT.floor(T, 130, P, a, 21); ga(clamp(1 - (a - 10) / 14, 0, 1) * al, () => { crack(T, T - 110, 26, 1); crack(T, T + 110, 26, 1); }); } pop(e, T, y + 14, 34, -90, 33); }
/* a low golden wave running out over the floor, one each side */
const wave = (x, d, h, al) => { if (al <= .02 || h < 3) return; ga(al, () => { const q = bez([[x - d * 92, 2], [x - d * 20, 5], [x + d * 6, h]], 16); LT.add(.45, () => LK.stroke(q, u => h * .42 * u, [[1, P.halo]])); LK.stroke(q, u => h * .2 * Math.pow(u, 1.2) * (u > .9 ? .5 : 1) + .3, [[1.5, P.deep], [1, P.mid], [.4, P.core]]); taper(bez([[x - d * 66, 2], [x - d * 34, 4], [x - d * 20, h * .55]], 10), 1.8, P.core); }); };
function sanctFx(e, H, mf, j) { const n = H.length, al = alOf(e);
  for (let i = Math.max(0, j - 3); i <= j; i++) { const ag = mf - H[i].su + 1, end = i === n - 1; if (ag > 13) continue; const u = clamp(ag / 13 + .12, 0, 1), x = 30 + (end ? 250 : 200) * u, h = (end ? 58 : 38) * (1 - u * .5), a2 = al * clamp(1 - (ag - 6) / 7, 0, 1); for (const d of [1, -1]) wave(d * x, d, h, a2); }
  const ag = mf - H[j].su + 1; LT.floor(14, j === n - 1 ? 110 : 56, P, ag, j * 3); if (j === n - 1) beam(16, 380, 16, -6, 50, ag, al);
  pop(e, aim(e) - 8, 56, j === n - 1 ? 52 : 24, j === n - 1 ? -90 : -30, j * 5); }
/* the tall window far behind: a pointed arch with its leading, quiet, rising from the floor */
const windowBg = (k, lit, al) => { if (al <= .02 || k <= .03) return; const W = 150, H = 356, top = H * eo(k), side = x => bez([[x * W, 0], [x * W, H * .9], [0, H]], 22).filter(p => p[1] <= top + 1);
  ga(al, () => { if (k > .5) { const g = bez([[-W, 0], [-W, H * .9], [0, H]], 14).concat(bez([[0, H], [W, H * .9], [W, 0]], 14)); ga((.05 + .07 * lit) * (k - .5) * 2, () => fill(g, P.halo)); }
    for (const s of [-1, 1]) for (const [z, w, a] of [[1, 5, .42], [.86, 2, .3]]) { const q = side(s * z); if (q.length > 2) ga(a + .2 * lit, () => LK.stroke(q, u => w * (.5 + .5 * Math.sin(Math.min(.96, u) * 3.14)), [[1, P.mid], [.3, P.core]])); }
    for (const x of [-W * .46, 0, W * .46]) { const h = Math.min(top, x ? H * .66 : H * .92); ga(.2 + .16 * lit, () => LK.stroke([[x, 0], [x, h * .5], [x, h]], () => 1.1, [[1, P.mid]])); }
    if (top > H * .66) for (const s of [-1, 1]) ga(.2 + .2 * lit, () => { LK.stroke(bez([[s * W * .92, H * .48], [s * W * .72, H * .66], [s * W * .46, H * .66]], 10), () => 1.1, [[1, P.mid]]); LK.stroke(bez([[0, H * .48], [s * W * .2, H * .66], [s * W * .46, H * .66]], 10), () => 1.1, [[1, P.mid]]); }); }); };
/* Homeward Shield: flat through the air at face height */
const FACE = 117;
function shieldAt(e, H, mf) { const n = H.length, C = i => H[i].su - 1, T = Math.max(80, aim(e)), t0 = C(0) - 9, cL = C(n - 1), hand = [e.J.h2[0] + 8, e.J.h2[1]];
  if (mf < t0 || mf >= cL + 8) return null;
  if (mf < C(0)) { const u = eo((mf - t0) / 9); return [mix(hand[0], T - 14, u), mix(hand[1], FACE, ss(u)), 1]; }
  if (mf >= cL) { const u = (mf - cL) / 8; return [mix(T, hand[0], ss(u)), mix(FACE, hand[1], u * u), -1]; }
  let i = 0; while (i < n - 2 && mf >= C(i + 1)) i++; const u = (mf - C(i)) / Math.max(1, C(i + 1) - C(i)), s = i % 2 ? -1 : 1, out = Math.sin(u * 3.14) * (s > 0 ? 100 : 84);
  return [T + s * out - 14 * (1 - u) * (i ? 0 : 1), FACE + Math.sin(u * 3.14) * 6 * s, Math.cos(u * 3.14) * s > 0 ? 1 : -1]; }
const flyShield = (x, y, fr, al) => { const C = CHARS.paladin.colors, sp = Math.cos(fr * .9), th = 12 + Math.abs(sp) * 5; ga(al, () => { ctx.save(); ctx.translate(x, y);
  const out = z => [[-38 * z, 0], [-22 * z, th * z], [8 * z, th * 1.15 * z], [30 * z, th * .9 * z], [31 * z, -th * .9 * z], [8 * z, -th * 1.15 * z], [-22 * z, -th * z]];
  fill(out(1.12), '#5a4310'); fill(out(1), C.trim || '#e8c25a'); fill(out(.76), C.tabard && C.tabard !== C.plate ? '#2a4d9c' : '#2a4d9c'); taper([[-24, 0], [0, sp * 2], [24, 0]], 2.6, C.trim || '#e8c25a'); taper([[4 + sp * 6, -th * .7], [3 + sp * 6, 0], [4 + sp * 6, th * .7]], 2, C.trim || '#e8c25a');
  taper([[-30, th * .6], [-4, th * 1.05], [26, th * .75]], 1.8, P.core); ctx.restore(); }); };
function shieldFx(e, H, mf, j) { const n = H.length, al = alOf(e), q = shieldAt(e, H, mf), cL = H[n - 1].su - 1;
  if (q) { const [x, y, d] = q; LT.orbL(x, y, 52, P.halo, .55 * al); if (mf > H[0].su - 10) LT.lance(x - d * 124, y - 2, x + d * 6, y, 24, P, 1, miss(e) ? .2 : 0); flyShield(x, y, e.fr, 1); }
  if (j >= 0) { const a = mf - H[j].su + 1, T = Math.max(80, aim(e)), end = j === n - 1; if (a < 9) { const s = j % 2 ? -1 : 1; ga(al, () => pane(T - s * 30, FACE, 62, end ? 56 : 36, s * 78, -s * 78, end ? 30 : 17, clamp((a + 2) / 3, 0, 1), clamp((a - 3) / 6, 0, 1))); } pop(e, T - (j % 2 ? -12 : 12), FACE - 4, end ? 50 : 30, j % 2 ? 180 : 0, j * 7); }
  if (mf >= cL + 8 && mf < cL + 20) { const c = shieldC(e); LT.burst(c[0] + 10, c[1], 24, P, mf - cL - 8, 180, 5); } }
/* Sword of Dawn: one giant blade point-down above the mark */
function dawnTip(H, mf) { const n = H.length, C = i => H[i].su - 1, cL = C(n - 1); if (mf < C(0) - 3) return null; const low = 104;
  if (mf >= cL - 4) return mix(150, -12, eo((mf - cL + 4) / 4));
  const j = Math.max(0, nowHit(H, mf)), a = mf - C(j), gap = H[1].su, base = mix(132, low, j / Math.max(1, n - 2)), up = base + 28;
  if (mf < C(0)) return mix(230, base, ss((mf - C(0) + 3) / 3));
  return a < 3 ? base : a < gap * .7 ? mix(base, up, ss((a - 3) / Math.max(2, gap * .7 - 3))) : mix(up, base, (a - gap * .7) / Math.max(1, gap * .3)); }
const bigSword = (x, tip, al) => { if (al <= .02) return; const L = 108, w = 22, h = tip + L; ga(al, () => {
  LT.add(.3, () => fill([[x, tip - 14], [x - w * 1.9, tip + 46], [x - w * 1.6, h], [x + w * 1.6, h], [x + w * 1.9, tip + 46]], P.halo));
  fill([[x, tip - 3], [x - w - 2, tip + 36], [x - w * .82, h], [x + w * .82, h], [x + w + 2, tip + 36]], '#6e4a10'); fill([[x, tip + 1], [x - w + 1, tip + 37], [x - w * .82 + 2, h], [x + w * .82 - 2, h], [x + w - 1, tip + 37]], '#ffe49a'); fill([[x, tip + 1], [x - w + 1, tip + 37], [x - w * .82 + 2, h], [x, h], [x, tip + 36]], '#fffdf0');
  LK.stroke([[x, tip + 20], [x, tip + L * .5], [x, h - 4]], u => 2.2 * Math.sin(u * 3.14) + .5, [[1, '#c08a24']]);
  fill([[x - 58, h + 18], [x - 52, h + 4], [x - 16, h - 2], [x, h - 8], [x + 16, h - 2], [x + 52, h + 4], [x + 58, h + 18], [x + 24, h + 14], [x, h + 16], [x - 24, h + 14]], '#c08a24'); taper([[x - 52, h + 12], [x, h + 10], [x + 52, h + 12]], 2.4, P.core);
  fill([[x - 6, h + 12], [x + 6, h + 12], [x + 5, h + 44], [x - 5, h + 44]], '#3a4f8c'); for (const y of [20, 29, 38]) LK.line([[x - 5, h + y], [x + 5, h + y + 3]], 1.6, '#c08a24'); LK.disc(x, h + 50, 9, '#ffe49a', '#6e4a10', 2); LT.star4(x - 2, h + 52, 9, 0, P.core, .18); }); };
function dawnFx(e, H, mf, j) { if (j < 0) return; const n = H.length, T = aim(e), al = alOf(e), a = mf - H[j].su + 1, end = j === n - 1, tip = dawnTip(H, mf);
  if (!end) { pop(e, T - 2, Math.max(104, tip || 120), 24 + j, -90, j * 5); if (a < 8) ga(al * (1 - a / 8), () => LT.floor(T, 62, P, a + 2, j)); return; }
  if (a >= 0) { ga(al * clamp(1 - (a - 22) / 14, 0, 1), () => { crack(T, T - 170, 46, 1); crack(T, T + 170, 46, 1); }); LT.floor(T, 92, P, a, 27); } pop(e, T, 66, 64, -90, 41); }
function superFx(e) { const m = e.mv, H = m.kHits || []; if (!H.length) return; const mf = e.f.mf, j = nowHit(H, mf), W = sword(e), id = m.id;
  if (j < 0) { const rem = (e.f.pre || 0) + H[0].su - 1 - mf; if (rem > 24) return; const k = clamp(1 - rem / 22, 0, 1), g = clamp(1 - rem / 12, 0, 1);
    if (id === 'alSanctuary') { for (const d of [1, -1]) ga(.55, () => { const q = []; for (let i = 0; i <= 20; i++) q.push([d * mix(14, mix(30, 220, eo(k)), i / 20), 3.5]); LK.stroke(q, u => .2 + 3.3 * u * (u > .9 ? (1 - u) * 10 : 1), [[1, P.mid], [.4, P.core]]); }); LT.glint(20, 10, 16, P, g); }
    else if (id === 'alLv2Air') { if (k > .02) ga(.5, () => LK.line([[20, FACE], [mix(20, Math.max(80, aim(e)) + 110, eo(k)), FACE]], 1.5, P.core)); const c = shieldC(e); LT.glint(c[0] + 20, c[1], 15, P, g); }
    else { if (!e.sr || !e.sr.got) pool(aim(e), clamp((24 - rem) / 8, 0, 1) * (.6 + .4 * k)); LT.glint(W.tip[0], W.tip[1], 17, P, g); }
    return; }
  if (id === 'alOath') { const last = H[H.length - 1].su; if (j < H.length - 1) ga(clamp(1, 0, 1) * alOf(e), () => pool(aim(e), mf < last - 6 ? .8 : 0)); return crossFx(e, H, mf, j, 1); }
  if (id === 'alSanctuary') return sanctFx(e, H, mf, j);
  if (id === 'alLv2Air') return shieldFx(e, H, mf, j);
  if (id === 'alLv3Air') return dawnFx(e, H, mf, j); }
function superBg(e) { const f = e.f, m = e.mv, H = m.kHits || []; if (!H.length) return; const id = m.id, n = H.length, mf = f.mf, C = i => H[i].su - 1, cL = C(n - 1), rise = clamp(e.t / 8 + mf / 8, 0, 1), fade = clamp(1 - (mf - cL - 14) / 16, 0, 1), al = alOf(e);
  LT.dim((id === 'alLv3Air' || id === 'alSanctuary' ? .5 : .42) * rise * fade);
  if (id === 'alOath') crossFx(e, H, mf, nowHit(H, mf), 0);
  if (id === 'alSanctuary') { const lit = mf >= C(0) ? clamp(1 - (mf - C(Math.max(0, nowHit(H, mf)))) / 8, 0, 1) * (mf >= cL ? 1 : .5) : 0; windowBg(clamp((mf - C(0) + 4) / 44, 0, 1), lit, fade * al); }
  if (id === 'alLv3Air') { const tip = dawnTip(H, mf), T = aim(e);
    if (mf >= cL - 2) { const k = eo((mf - cL + 2) / 16), fd = fade * al; ctx.save(); ctx.translate(T, 0); ctx.beginPath(); ctx.rect(-600, 0, 1200, 600); ctx.clip(); ga(fd, () => { LT.orbL(0, mix(-20, 26, k), 170, P.halo, .55); ctx.fillStyle = P.mid; ga(.55, () => { ctx.beginPath(); ctx.arc(0, mix(-90, -10, k), 92, 0, 7); ctx.fill(); }); ga(.8, () => { ctx.fillStyle = P.core; ctx.beginPath(); ctx.arc(0, mix(-90, -22, k), 70, 0, 7); ctx.fill(); }); }); ctx.restore(); ga(fd, () => taper([[T - 420 * k, 4], [T, 4], [T + 420 * k, 4]], 3.6, P.core)); }
    if (tip != null) bigSword(T, tip, al * clamp((mf - C(0) + 4) / 3, 0, 1) * clamp(1 - (mf - cL - 14) / 14, 0, 1)); } }

/* ---------- power-up, awake sign, win ---------- */
const edge = (e, al, fr) => { const W = sword(e), h = W.h, u = W.u, s = S(e), at = d => [h[0] + u[0] * d * s, h[1] + u[1] * d * s]; ga(al, () => { LT.add(.35, () => LK.stroke([at(14), at(64), at(116)], v => 7 * Math.sin(v * 3.14) + 1, [[1, P.halo]])); taper([at(16), at(66), at(114)], 2, P.core); const q = (fr % 50) / 50; if (q < .5) LT.star4(...at(mix(16, 116, q * 2)), 9 * Math.sin(q * 2 * 3.14) + 2, .2, P.core, .14); }); };
const shaft = (x, y1, w, al) => { if (al <= .02) return; const G = (c, a) => { const g = ctx.createLinearGradient(0, 430, 0, y1); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(.55, `rgba(${c},${a * .6})`); g.addColorStop(1, `rgba(${c},0)`); return g; };
  LT.add(al, () => { fill([[x - w * .9, 430], [x + w * .5, 430], [x + w * .8, y1], [x - w * .8, y1]], G('255,211,74', .16)); fill([[x - w * .55, 430], [x + w * .2, 430], [x + w * .45, y1], [x - w * .45, y1]], G('255,233,160', .2)); fill([[x - w * .28, 430], [x - w * .06, 430], [x + w * .16, y1], [x - w * .16, y1]], G('255,255,255', .34)); }); };
function fx(e) {
  const f = e.f, st = e.state, fr = e.fr, J = e.J;
  if (st === 'blockstun' && e.st < 7) { const c = shieldC(e); arch(Math.max(c[0], J.head[0] + 14) + 22, c[1] + 8, 50 * eo(e.st / 3 + .4), 24, 6, 1 - e.st / 7); }
  if (st === 'dash' || st === 'bdash') { const d = st === 'dash' ? 1 : -1; ga(.7 * clamp(1 - (e.st - 8) / 8, 0, 1), () => { for (const [y, L] of [[5, 74], [42, 52]]) taper([[-d * (26 + L), y], [-d * (26 + L * .5), y + 1], [-d * 26, y]], 2.2, P.mid); }); }
  if (f.y > 0) f.alAir = fr; else if (f.alAir === fr - 1 && ['stand', 'jump', 'walk'].includes(st)) f.alLand = fr;
  LT.floor(0, 36, P, fr - (f.alLand || -99), 5);
  if (e.awake && !e.sup && !['down', 'getup'].includes(st)) { const al = clamp(f.kAwake / 40, 0, 1); edge(e, al, fr); const c = shieldC(e); ga(al, () => taper([[c[0] + 2, c[1] + 26], [c[0] + 17, c[1] + 4], [c[0] + 4, c[1] - 30]], 2.4, P.core)); }
  if (e.id === 'specPower') { const t = f.mf, W = sword(e);
    if (t >= 6 && t < 48) { const k = eo((t - 6) / 26); for (let i = 0; i < 5; i++) { const q = ((t * .045 + i * .2) % 1), x = J.h1[0] + (i - 2) * 16 * (1 - q), y = mix(250, J.h1[1], q * q); ga(k, () => taper([[x + (i - 2) * 3, y + 30], [x + (i - 2) * 1.5, y + 15], [x, y]], 1.6, i % 2 ? P.mid : P.core)); } LT.glint(W.tip[0], W.tip[1], 15, P, clamp((t - 36) / 11, 0, 1)); }
    if (t >= 48) { LT.floor(0, 84, P, t - 48, 31); LT.burst(W.tip[0], W.tip[1], 40, P, t - 48, 90, 4); } return; }
  if (st === 'win') { const t = e.st, W = sword(e), tip = W.tip;
    if (t >= 30 && t < 46) LT.burst(tip[0], tip[1], 20, P, t - 34, 90, 2);
    if (t >= 62 && t < 80) pane(J.sh[0], J.sh[1], 118, 112, -30, 92, 22, clamp((t - 62) / 6, 0, 1), clamp((t - 68) / 10, 0, 1));
    if (t >= 72) { const k = eo((t - 72) / 8); edge(e, k, t); LT.orbL(tip[0], tip[1], 26, P.halo, .75 * k); if (t < 88) LT.burst(tip[0], tip[1], 36, P, t - 74, 90, 7); LT.star4(tip[0], tip[1], 9 + 3 * Math.sin(t * .12), t * .02, P.core, .12); } return; }
  if (e.mv) attack(e);
}
function bg(e) {
  const f = e.f;
  if (e.mv && e.sup) return superBg(e);
  if (e.id === 'specPower') { const t = f.mf; shaft(20, 0, 30 * eo((t - 8) / 30) + (t >= 48 ? 26 * clamp(1 - (t - 48) / 10, 0, 1) : 0), eo((t - 8) / 20) * clamp(1 - (t - 50) / 14, 0, 1)); if (t >= 48) windowBg(eo((t - 46) / 6), clamp(1 - (t - 48) / 10, 0, 1), clamp(1 - (t - 54) / 12, 0, 1)); return; }
  if (e.state === 'win') { const t = e.st; if (t >= 70) { const k = eo((t - 70) / 20); shaft(e.J.h1[0] + 6, 0, 36 * k, .7 * k); } }
}
const Q = (t, a1u, a1l, a2u, a2l, l, hd = 0) => LK.P(t, a1u, a1l, a2u, a2l, l[0], l[1], l[2], l[3], { hd });
const STAND = [14, 2, -16, -6], WIDE = [30, 4, -28, -12], KNEE = [92, -22, 30, -88];
const SALUTE = Q(-4, 22, 146, -20, 30, STAND, 2), FLOUR = Q(12, 90, 92, -24, 26, WIDE), KNEEL = Q(24, 46, 58, 14, 30, KNEE, 16), RISE = Q(12, 40, 20, -10, 40, WIDE, 6), HIGH = Q(-9, 132, 150, -28, 14, WIDE, -8);
LOOK.paladin = { mute: true,
  pose(e, p) { if (e.mv && e.id === 'alSanctuary') { const H = e.mv.kHits, mf = e.f.mf, cL = H[H.length - 1].su - 1, up = ss((mf - cL + 7) / 7) * (1 - ss((mf - cL - 20) / 14)), on = ss(mf / 10), j = nowHit(H, mf), push = j >= 0 ? clamp(1 - (mf - H[j].su + 1) / 7, 0, 1) : 0, A = POSES.alSancW; e.mv.wrist = mix(.25, -.05, on * (1 - up)); const q = LK.lerpP(LK.lerpP(p, { ...A, t: A.t + push * 7 }, on), POSES.alSanc, up); return q; }
    if (e.id === 'specPower') { const t = e.f.mf, A = e.mv.active + e.mv.startup + e.mv.recovery, b = t > 24 && t < 46 ? Math.sin(t * .9) * 1.2 : 0, q = LK.keys([[0, p], [10, KNEEL], [44, { ...KNEEL, t: KNEEL.t + 5, hd: 22 }], [48, HIGH], [58, HIGH]], t), r = LK.lerpP(q, p, ss((t - A + 8) / 8)); return { ...r, t: r.t + b }; }
    if (e.state !== 'win') return null; const t = e.st, b = t > 90 ? Math.sin((t - 90) * .06) : 0, k = LK.keys([[0, p], [12, FLOUR], [18, FLOUR], [32, SALUTE], [46, SALUTE], [60, RISE], [72, HIGH], [78, HIGH]], t); return b ? { ...k, t: k.t + b * .8, a1u: k.a1u + b * 1.2 } : k; },
  bg, fx };
/* the game's own dome, wings, crack, halo ovals, falling motes, light pillars and rayed super backdrop are replaced by the above */
{ const base = parts.push; parts.push = function (...a) { if (LK_CUR && LK_CUR.key === 'paladin') { a = a.filter(p => !p || (p.type !== 'aura' && p.type !== 'lbeam')); if (!a.length) return this.length; } return base.apply(this, a); }; }
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (mv && f && f.key === 'paladin' && (id === 'alSanctuary' || id === 'alFloor')) mv.drawFX = null; return mv; }; }
if (typeof drawWings === 'function') { const base = drawWings; drawWings = function (f) { if (f.key !== 'paladin') return base.apply(this, arguments); }; }
{ const base = drawKiteShield; drawKiteShield = function (J, C, o) { const f = LKF_NOW, m = f && f.key === 'paladin' && f.state === 'attack' && f.move; if (m && m.id === 'alLv2Air' && m.kHits) { const H = m.kHits; if (f.mf >= H[0].su - 10 && f.mf < H[H.length - 1].su + 7) return; } return base.apply(this, arguments); }; }
{ const base = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'paladin' || !(f.kAwake > 0)) return base.apply(this, arguments);
    const own = Object.prototype.hasOwnProperty.call(ctx, 'ellipse'), e0 = ctx.ellipse, s = f.ch.scale;
    ctx.ellipse = function (x, y, rx, ry, ...r) { if ((Math.abs(rx - 24 * s) < .5 && Math.abs(ry - 7 * s) < .5) || (Math.abs(ry - 9 * s) < .5 && rx > 50 * s && rx < 62 * s)) return; return e0.call(this, x, y, rx, ry, ...r); };
    try { return base.apply(this, arguments); } finally { if (own) ctx.ellipse = e0; else delete ctx.ellipse; } }; }
{ const base = drawSpecSuperBG; drawSpecSuperBG = function () { const held = fighters.filter(f => f.key === 'paladin' && f.kSupT > 0).map(f => [f, f.kSupT]); for (const [f] of held) f.kSupT = 0; base.apply(this, arguments); for (const [f, v] of held) f.kSupT = v; }; }
{ const b1 = winFX; winFX = function (f) { if (f.key !== 'paladin') return b1.apply(this, arguments); }; const b2 = drawWinFX; drawWinFX = function (f) { if (f.key !== 'paladin') return b2.apply(this, arguments); }; }
{ const base = pjDraw; pjDraw = function (p) { if (!p.owner || p.owner.key !== 'paladin' || !(p.type === 'alwave' || p.type === 'alshield')) return base.apply(this, arguments);
    const d = p.dir || Math.sign(p.vx) || 1, al = Math.min(1, p.life / 8); ctx.save(); ctx.translate(p.x, GROUND - p.y); ctx.scale(d, -1);
    ga(al, () => { if (p.type === 'alwave') { pane(-46, 0, 62, 58, -82, 82, 24, 1, 0); LT.orbL(10, 0, 34, P.halo, .6); } else { LT.lance(-116, 0, 4, 0, 22, P, 1, 0); flyShield(0, 0, game.frame, 1); } }); ctx.restore(); }; }
if (typeof drawAegis === 'function') { const base = drawAegis; drawAegis = function (f) { if (f.key !== 'paladin') return base.apply(this, arguments);
  const al = clamp(f.aegisT / 30, 0, 1) * clamp((240 - f.aegisT) / 6 + .3, 0, 1), hit = f.aegisHitT != null ? clamp(1 - (game.frame - f.aegisHitT) / 10, 0, 1) : 0; ctx.save(); ctx.translate(f.x, GROUND - f.y); ctx.scale(f.facing, -1);
  for (const [x, h, d, w] of [[66, 92, 30, 7], [-60, 80, -24, 4]]) arch(x + hit * 4, 90, h, d, w * (1 + hit * .5), al * (.75 + .25 * hit)); ga(al * (.6 + .4 * hit), () => taper([[-52, 2], [6, 2], [62, 2]], 2.4, P.mid)); ctx.restore(); }; }
/* the planted sword goes INTO the floor, not through it */
{ const base = drawGreatsword; drawGreatsword = function (J, C, o) { const f = LKF_NOW, m = f && f.key === 'paladin' && f.state === 'attack' && f.move; if (!m || !(m.id === 'alSanctuary' || (m.kPower && f.mf > 6 && f.mf < 47))) return base.apply(this, arguments);
    const y = Math.min(J.f1[1], J.f2[1]) - 4; ctx.save(); ctx.beginPath(); ctx.rect(-600, y, 1200, 800); ctx.clip(); base.apply(this, arguments); ctx.restore(); }; }
})();
