'use strict';
/* Kagura, film light: thin sheets of real flame on a slim katana, lantern glow, few embers. Drawing only. */
(() => {
const P = PAL.kagu, { mix, clamp, eo, ss, rnd, RAD, lerpP } = LK;
const on = () => !!LOOK.kagu && LKF_NOW && LKF_NOW.key === 'kagu';
const fill = (pts, col) => { LK.path(pts, true); ctx.fillStyle = col; ctx.fill(); };
/* one lick of flame from (x,y) along angle a, L long, W wide, curling to side d */
const lick = (x, y, a, L, W, d = 1, al = 1) => { if (L < 3 || al <= .02) return; const c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + c * u * L - s * v * L * d, y + s * u * L + c * v * L * d];
  const pts = [q(0, 0), q(.3, .09), q(.62, .05), q(1, .28)];
  ctx.save(); ctx.globalAlpha *= al; LT.add(.45, () => LK.stroke(pts, u => W * (1 - u) * 1.3, [[1, P.halo]])); LK.stroke(pts, u => W * Math.pow(1 - u, .8), [[1, P.mid], [.42, P.acc], [.18, P.core]]); ctx.restore(); };
/* a sheet of flame standing on a line from A to B: ragged top of licks of unequal height, H high, leaning by 'lean' */
const sheet = (A, B, H, fr, al = 1, lean = -.5, seed = 0) => { const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy); if (L < 8 || al <= .02 || H < 3) return; const n = Math.max(3, Math.min(11, Math.round(L / 34))), at = u => [A[0] + dx * u, A[1] + dy * u];
  const layer = (k, col, a) => { const pts = [A]; for (let i = 0; i < n; i++) { const u = (i + .5) / n, h = H * k * (.45 + .75 * rnd(i * 7 + seed)) * (.8 + .2 * Math.sin(fr * .5 + i * 2.1)) * (.35 + .65 * Math.sin(Math.PI * clamp(u * .9 + .08, 0, 1))), q = at(i / n), p = at(u), r = at((i + 1) / n);
      pts.push([q[0], q[1] + h * .22], [p[0] + lean * h * .25, p[1] + h * .5], [p[0] + lean * h, p[1] + h], [p[0] + lean * h * .1 + L / n * .18, p[1] + h * .34], [r[0], r[1] + h * .2]); } pts.push(B, [B[0] - dx * .08, B[1] - 3], [A[0] + dx * .08, A[1] - 3]);
    ctx.save(); ctx.globalAlpha *= a * al; fill(pts, col); ctx.restore(); };
  layer(1.25, P.deep, .55); LT.add(.5 * al, () => LK.stroke([A, at(.5), B], u => H * .22 * Math.sin(u * 3.14), [[1, P.halo]])); layer(.85, P.halo, .85); layer(.55, P.mid, .95); layer(.25, P.acc, 1); ctx.save(); ctx.globalAlpha *= al; LK.stroke([A, at(.5), B], u => .4 + 2.2 * Math.sin(u * 3.14), [[1, P.core]]); ctx.restore(); };
const ember = (x, y, r, al) => { LT.orbL(x, y, r * 4, P.halo, .5 * al); ctx.save(); ctx.globalAlpha *= al; LT.star4(x, y, r * 1.6, .5, P.acc, .25); ctx.restore(); };
const embers = (x, y, fr, n, w, h, al) => { for (let i = 0; i < n; i++) { const q = ((fr * .9 + i * 37) % 60) / 60; ember(x + (rnd(i) - .5) * w + Math.sin(fr * .08 + i) * 6, y + q * h, 2.2 * (1 - q), al * (1 - q)); } };
/* a paper lantern: solid matter, one thin edge, three tones, black caps. s = size, lit 0..1 */
const lantern = (x, y, s, lit, al = 1, tilt = 0) => { if (al <= .02 || s <= .05) return; ctx.save(); ctx.globalAlpha *= al; ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
  if (lit > 0) LT.orbL(0, 0, 30, P.halo, .65 * lit);
  const body = (w, h, col) => LK.ell(0, 0, w, h, col);
  body(9.4, 11.4, lit > .5 ? '#7e1a0e' : '#22101a'); body(8.4, 10.4, lit > .5 ? P.halo : '#3a1a24'); if (lit > 0) { ctx.save(); ctx.globalAlpha *= lit; LK.ell(-1, 1, 5.6, 7.6, P.mid); LK.ell(-1.6, 1.6, 2.6, 4.4, P.core); ctx.restore(); }
  for (const yy of [-5, 0, 5]) LK.line([[-8.4 * Math.sqrt(1 - yy * yy / 108), yy], [8.4 * Math.sqrt(1 - yy * yy / 108), yy]], .7, 'rgba(90,20,10,.55)');
  fill([[-5, 9.6], [5, 9.6], [4, 13], [-4, 13]], '#1a0c10'); fill([[-4.4, -9.6], [4.4, -9.6], [3.4, -12.6], [-3.4, -12.6]], '#1a0c10'); LK.line([[0, 13], [0, 17]], .9, '#1a0c10'); LK.line([[0, -12.6], [0, -18]], 1.4, P.deep); ctx.restore(); };
/* the blade now: hand, tip, angle */
const blade = e => { const f = e.f, B = kgBlade(f, {}); const h = e.J.h1; if (!B) return { h, tip: [h[0] + 6, h[1]], th: 0, B: null }; const c = Math.cos(B.th), s = Math.sin(B.th) * B.k; return { h, tip: [h[0] + c * 74, h[1] + s * 74], th: Math.atan2(s, c), B }; };

/* ---------- the game's own crescent, redrawn as a thin sheet of flame on the same path ---------- */
{ const base = kgTrail; kgTrail = function (h, T, fire, c) { if (!on()) return base.apply(this, arguments); if (c.skin === '#eef0ff') return; const al = T.al; if (al <= .02) return; const f = 1 - al, R = 74, fr = game.frame, k = Math.min(1.4, .7 + fire * .28), lab = LKF_NOW.move && LKF_NOW.move.label || '';
    if (T.thrust) { const ux = Math.cos(T.t1), uy = Math.sin(T.t1), tip = [h[0] + ux * R, h[1] + uy * R]; ctx.save(); ctx.globalAlpha *= al;
      LT.lance(tip[0] - ux * 122, tip[1] - uy * 122, tip[0], tip[1], 24 * k, P, T.grow, f);
      for (const [u, d] of [[.62, 1], [.38, -1]]) lick(h[0] + ux * R * u, h[1] + uy * R * u, Math.atan2(uy, ux) + Math.PI - d * .4, 30 * k * T.grow, 4.4, -d, al);
      ctx.restore(); return; }
    let a0 = T.t0 / RAD, a1 = T.t1 / RAD; if (Math.abs(a1 - a0) < 8) return; const ry = R * T.k, W = Math.min(26 * k, ry * .9 + 5), d = Math.sign(a1 - a0);
    LT.cres(h[0], h[1], R, ry, a0, a1, W, P, 1, f * .8, { thin: true });
    if (/Layered/.test(lab)) LT.cres(h[0], h[1], R * .66, ry * .66, a0, a1, W * .6, P, 1, f);
    for (const [u, L] of [[.34, 22], [.56, 34], [.76, 26], [.9, 16]]) { const a = mix(a0, a1, u) * RAD, x = h[0] + Math.cos(a) * (R - 3), y = h[1] + Math.sin(a) * (ry - 3), tg = Math.atan2(Math.cos(a) * ry * d, -Math.sin(a) * R * d); lick(x, y, tg + Math.PI - d * .5, L * k * (.85 + .15 * Math.sin(fr * .6 + u * 9)), 5 * k * al, -d, al); } }; }
/* the blade: the game's katana, its two winding ribbons replaced by licks of flame when ablaze */
{ const base = kgKatana; kgKatana = function (h, B, c) { if (!on() || !(B.eng)) return base.call(this, h, B, c); const r = base.call(this, h, { ...B, eng: false, fire: 1.7 }, c); if (c.skin !== '#eef0ff') { const dx = Math.cos(B.th), dy = Math.sin(B.th) * B.k, side = B.es < 0 ? -1 : 1, nx = -dy * side, ny = dx * side, fr = game.frame;
      for (let i = 0; i < 5; i++) { const q = 18 + i * 12; lick(h[0] + dx * q - nx * 2, h[1] + dy * q - ny * 2, Math.atan2(-ny * 1.0 - dy * .5 + .55, -nx - dx * .5), 17 + 8 * Math.sin(fr * .5 + i * 1.9), 3.6, side, .95); } LT.add(.5, () => LK.stroke([[h[0] + dx * 14, h[1] + dy * 14], [h[0] + dx * 45, h[1] + dy * 45], [h[0] + dx * 74, h[1] + dy * 74]], u => 3 * Math.sin(u * 3.14), [[2.4, P.halo], [1, P.core]])); }
    return r; }; }
{ const base = kgBlade; kgBlade = function (f, o) { const B = base.apply(this, arguments); if (!LOOK.kagu || !f || f.key !== 'kagu' || f.state !== 'win') return B; const t = f.st; if (t >= 66) return null; const th = t < 14 ? mix(-34, 70, ss(t / 14)) : t < 40 ? mix(70, -48, eo((t - 14) / 7)) : mix(-48, -168, ss((t - 42) / 22)); return { th: th * RAD, k: 1, es: -1, fire: t < 40 ? .8 : .8 * (1 - (t - 40) / 26) }; }; }
/* the old rings, carpets and lantern circles are not drawn */
{ const b = nsKaguraFX; nsKaguraFX = function (f) { if (!LOOK.kagu) return b.apply(this, arguments); }; const c = kgIgnite; kgIgnite = function (f) { if (!LOOK.kagu) return c.apply(this, arguments); const q = 1 - f.kgIgnT / 26; ctx.save(); ctx.translate(f.x, GROUND); ctx.scale(f.facing, -1); embers(10, 40, game.frame, 6, 60, 80, 1 - q); ctx.restore(); }; const d = kgBlaze; kgBlaze = function (f) { if (!LOOK.kagu) return d.apply(this, arguments); }; }
{ const base = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'kagu' || !LOOK.kagu) return base.apply(this, arguments); const n = parts.length, r = base.apply(this, arguments); for (let i = parts.length - 1; i >= n; i--) if (parts[i] && parts[i].type === 'aura') parts.splice(i, 1); return r; }; }
{ const b1 = winFX; winFX = function (f) { if (f.key !== 'kagu') return b1.apply(this, arguments); }; const b2 = drawWinFX; drawWinFX = function (f) { if (f.key !== 'kagu') return b2.apply(this, arguments); }; }
/* the game's turning rays and wide glow behind a super are not his (he brings his own dark) */
{ const base = drawSpecSuperBG; drawSpecSuperBG = function () { const off = []; if (LOOK.kagu) for (const f of fighters) if (f.key === 'kagu') { off.push([f, f.kSupT]); f.kSupT = 0; } try { return base.apply(this, arguments); } finally { for (const [f, v] of off) f.kSupT = v; } }; }
/* his own gathering and running: not the game's stiff tell shape, gathering dots or dash sparks */
{ const base = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'kagu' || !LOOK.kagu || f.state !== 'attack' || !f.move || !f.move.kPower || typeof TELL_ON === 'undefined') return base.apply(this, arguments); const k = TELL_ON; TELL_ON = false; try { return base.apply(this, arguments); } finally { TELL_ON = k; } }; }
{ const base = specPowerMove; specPowerMove = function () { const mv = base.apply(this, arguments), of = mv.onFrame; if (of) mv.onFrame = function (f) { const n = parts.length, r = of.apply(this, arguments); if (f.key === 'kagu' && LOOK.kagu && parts.length > n) parts.length = n; return r; }; return mv; }; }
if (typeof LK_BACK !== 'undefined' && LK_BACK.kagu) { const b = LK_BACK.kagu; LK_BACK.kagu = function () { if (!LOOK.kagu) return b.apply(this, arguments); }; }
/* First Form: a low running sheet of fire, no ball of light */
{ const base = pjDraw; pjDraw = function (p) { if (p.type !== 'kgwave' || !LOOK.kagu) return base.apply(this, arguments); const d = Math.sign(p.vx) || 1, r = p.r || 24, t = p.t || game.frame; ctx.save(); ctx.lineCap = 'round'; ctx.translate(p.x, GROUND); ctx.scale(d, -1);
    sheet([-r * 4.2, 2], [r * .7, 2], r * 1.7, t, 1, -.75, 3); lick(r * .7, 4, 2.2, r * 1.9, 9, -1); LT.add(.7, () => LK.stroke([[-r * 3, 2], [-r, 3], [r, 4]], u => 3 * u, [[1, P.mid]])); ctx.restore(); }; }

/* ---------- moves ---------- */
const missed = e => !!(e.sr && e.sr.miss), guarded = e => e.hitKind === 'block';
const nowHit = (H, mf) => { let j = -1; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 1) j = i; return j; };
const tgt = e => missed(e) ? (e.sr.a === 'step' ? e.sr.x : e.sr.px) : e.sr && e.sr.a === 'step' && !e.sr.got ? e.sr.x : e.dist;
const pop = (e, x, y, R, dir, seed) => { if (missed(e) || !(e.hit > 0)) return; LT.burst(x, y, R * (guarded(e) ? .55 : 1), P, e.hit - 1, dir, seed); };
const DIR = { 'Tip Thrust': 0, 'Shin Reap': 25, 'Kesa Cut': -50, 'Body Reap': 5, 'Low Thrust': -25, 'Foot Cut': 30, 'Rising Wind': 70, 'Grass Reap': 15, 'Air Thrust': -30, 'Air Reap': -20, 'Helm Splitter': -70, 'Air Sweep': -40, 'Rising Cut': 65, 'Through Cut': 0, 'Reverse Kesa': 50 };

function fx(e) {
  const f = e.f, st = e.state, fr = e.fr, J = e.J;
  if (e.mv && e.mv.kTackle || e.awake || e.id === 'specPower') for (let i = parts.length - 1; i >= 0; i--) if (parts[i].type === 'aura' && Math.abs(parts[i].x - f.x) < 220) parts.splice(i, 1);
  if (e.awake && !e.sup && !['down', 'getup', 'ko', 'win'].includes(st)) { const al = clamp(f.kAwake / 40, 0, 1), b = blade(e); if (b.B) { const q = ((fr % 34) / 34); ember(mix(b.h[0], b.tip[0], .7) - q * 14, mix(b.h[1], b.tip[1], .7) + q * 34, 2.4 * (1 - q), al); } const fq = ((fr + 17) % 40) / 40; ember(J.f1[0] - fq * 10, J.f1[1] + 2 + fq * 22, 1.8 * (1 - fq), al); }
  if ((st === 'dash' || st === 'bdash') && e.st < 16) { const d = st === 'dash' ? 1 : -1, al = clamp(1 - e.st / 16, 0, 1); for (const [x, L] of [[-18, 34], [-42, 22]]) lick(d * x, 3, d > 0 ? 2.75 : .4, L, 4, d > 0 ? -1 : 1, al); }
  if (st === 'blockstun' && e.st < 7) { const b = blade(e), x = mix(b.h[0], b.tip[0], .5), y = mix(b.h[1], b.tip[1], .5); LT.burst(x + 6, y, 26, P, e.st, 180, 3); }
  if (e.id === 'specPower') return powerFx(e);
  if (st === 'win') return winArt(e);
  if (e.mv) { if (e.sup) return superFx(e); attack(e); }
}
function attack(e) {
  const f = e.f, m = e.mv, l = e.label, fr = e.fr, out = e.t - e.end, B = LT.beat(e), b = blade(e), h = e.J.h1; if (!B) return;
  const a = B.a, box = m.hitbox || (m.kHits && m.kHits[B.i] && m.kHits[B.i].a);
  const contact = () => { const x = Math.max(b.h[0] + 20, Math.min(e.dist - 8, b.tip[0] + 4)), y = clamp(b.tip[1], e.y + 10, e.y + 130); return [x, y]; };
  if (m.grab || String(m.id).startsWith('grab')) { if (e.t < e.S) LT.glint(h[0] + 6, h[1], 13, P, e.wind); else if (out < 8) embers(h[0], h[1] - 10, fr, 4, 30, 30, 1 - out / 8); return; }
  if (l === 'Guard Dash' || l === 'Hilt Ram' || m.kTackle) { const k = e.t < e.S ? ss(e.t / e.S) : clamp(1 - out / 10, 0, 1); if (k <= 0) return; const x = J0(e); sheet([x - 130 * k, 2], [x - 14, 2], 26 * k, fr, k, -.8, 5); LT.lance(x - 80, e.J.sh[1] - 8, x + 24, e.J.sh[1] - 12, 16 * k, P, 1, 1 - k, { blunt: true }); LT.rush(e, P, 14, 80, 80); if (e.hit > 0) LT.burst(Math.min(e.dist - 8, x + 36), 80, 46, P, e.hit - 1, 0, 4); return; }
  if (e.t < e.S - 2) { if (a > -9 && l !== 'Lantern Stance' && l !== 'Chasing Stance') LT.glint(b.B ? mix(b.h[0], b.tip[0], .85) : h[0], b.B ? mix(b.h[1], b.tip[1], .85) : h[1], m.normal ? 10 : 15, P, clamp((a + 9) / 7, 0, 1)); }
  if (l === 'First Form: Running Bonfire') { if (e.t >= e.S && out < 8) lick(b.tip[0], b.tip[1], 2.9, 46, 7, 1, clamp(1 - out / 8, 0, 1)); return; }
  if (l === 'Second Form: Drawn Fire') { if (e.t >= e.S - 2) { const q = clamp((e.t - e.S - 3) / 10, 0, 1), x0 = e.x0 + 20, x1 = b.tip[0], y = e.J.h1[1]; if (q < 1 && x1 - x0 > 30) { LT.lance(x0, y, x1, y, 15 * (1 - q), P, 1, q * .6); sheet([x0 + 20, y - 2], [x1 - 30, y - 2], 20 * (1 - q), fr, 1 - q, -.9, 2); } } }
  else if (l === 'Third Form: Layered Flames') { if (B.last && a >= -1 && a < 10) sheet([b.h[0] - 4, 2], [b.tip[0], 2], 30, fr, 1 - a / 10, -.3, 8); }
  else if (l === 'Fourth Form: Creeping Fire') { if (e.t >= e.S - 3 && out < 14) { const al = clamp(1 - out / 14, 0, 1); sheet([e.x0 + 30, 1], [b.tip[0] - 4, 1], 34 * al, fr, al, -.8, 11); embers((e.x0 + b.tip[0]) / 2, 8, fr, 4, 100, 50, al); } }
  else if (l === 'Fifth Form: Fire Pillar') { if (e.t < e.S - 2) { const k = clamp((e.t - 6) / Math.max(1, e.S - 8), 0, 1); LT.floor(KG_PILLAR_X, 30, P, 6, 2); lick(KG_PILLAR_X, 2, 1.7, 26 * k, 5, 1, k); } else if (out < 12) { const g = eo((e.t - e.S + 3) / 4) * clamp(1 - out / 12, 0, 1), x = KG_PILLAR_X, H = KG_PILLAR_H;
        LT.orbL(x, H * .3 * g, H * .4, P.halo, .5 * g); ctx.save(); ctx.globalAlpha *= g; for (const [dx, hh, w, d, ph] of [[-19, .5, 11, -1, 1], [20, .42, 10, 1, 3], [-7, .76, 14, 1, 2], [9, .64, 13, -1, 5], [0, 1, 17, 1, 0]]) { const wob = Math.sin(fr * .5 + ph); lick(x + dx, 0, Math.PI / 2 + wob * .05 * d, H * hh * g * (.94 + .06 * wob), w, d, 1); } ctx.restore();
        sheet([x - 34, 1], [x + 34, 1], 30 * g, fr, g, 0, 4); embers(x, 60, fr, 6, 50, 120, g); } }
  else if (l === 'Sixth Form: Lantern Return' || l === 'Lantern Stance') { const k = l === 'Lantern Stance' ? eo(e.t / 7) : clamp(1 - out / 14, 0, 1); lantern(-34, 138 + Math.sin(fr * .1) * 2, 1.15, l === 'Lantern Stance' ? .7 : 1, k); }
  else if (l === 'Chasing Stance' || l === 'Eighth Form: Chasing Ember') { const k = clamp(1 - out / 10, 0, 1); ember(-8 + Math.sin(fr * .2) * 4, 62, 4, k); if (e.t >= e.S - 2) for (const [dx, y, L] of [[-30, 80, 46], [-62, 62, 30], [-90, 46, 20]]) lick(dx, y, 3.0, L, 5, 1, k); }
  else if (l === 'Leaping Spark 1' || l === 'Leaping Spark 2') { if (a >= 0 && out < 10) embers(b.tip[0] - 20, b.tip[1] - 30, fr * 2, 5, 40, 60, clamp(1 - out / 10, 0, 1)); }
  else if (/Dripping Fire/.test(l)) { if (e.t >= e.S - 2 && out < 8) { const al = clamp(1 - out / 8, 0, 1), x = b.tip[0], y = b.tip[1]; for (const [dx, dy, L] of [[-30, 36, 44], [-52, 66, 28], [-16, 58, 20]]) lick(x + dx, y + dy, 2.15, L, 5.5, 1, al); } }
  else if (/Spark Turn/.test(l)) { if (e.t >= 4 && out < 8) { const x = 0, y = (e.J.hip[1] + e.J.sh[1]) / 2, q = clamp(e.t / Math.max(1, e.S), 0, 1), a1 = 90 - 330 * q; ctx.save(); ctx.globalAlpha *= clamp(1 - out / 8, 0, 1); LT.cres(x, y, 68, 68, a1 + 170, a1, 20, P, 1, 0); for (const u of [30, 90]) { const r = (a1 + u) * RAD; lick(x + Math.cos(r) * 66, y + Math.sin(r) * 66, r + 1.9, 28, 5, -1); } ctx.restore(); } }
  if (l === 'Lantern Stance' || l === 'Chasing Stance') return;
  if (e.hit > 0 && e.hit < 14) { const [x, y] = contact(); const tech = !m.normal && !m.inString; LT.burst(x, l === 'Grass Reap' || l === 'Foot Cut' ? 16 : y, (tech ? 33 : /I$|Kesa|Body|Splitter|Sweep/.test(l) ? 28 : 22) * (guarded(e) ? .55 : 1), P, e.hit - 1, DIR[l] != null ? DIR[l] : 0, (e.f.hitCount || 0) * 5 + l.length); }
}
const J0 = e => e.J.head[0];

/* ---------- supers ---------- */
const FACE = 118;
/* twelve places for the lanterns, two sagging rows high in the dark behind */
const PLACE = (i, c) => { const row = i % 2, k = Math.floor(i / 2) / 5 - .5; return [c + k * 430 + (row ? 38 : 0), (row ? 168 : 212) - Math.cos(k * Math.PI) * 14]; };
const cue = (e, kind, x, k, fr) => { if (kind === 'duck') { LK.stroke([[22, FACE], [mix(22, x + 40, k * .5), FACE], [mix(22, x + 40, k), FACE]], u => .2 + .65 * u, [[1, P.acc]]); ember(mix(22, x + 40, k), FACE, 2, .8); }
  else if (kind === 'jump') { const x1 = mix(20, x + 40, k); ctx.save(); ctx.globalAlpha *= .55; LK.stroke([[-30, 3], [mix(-30, x1, .6), 3.5], [x1, 4]], u => 3.4 * u * (u > .9 ? (1 - u) * 10 + .1 : 1), [[1, P.mid], [.4, P.core]]); ctx.restore(); } };
const pool = (x, k, fr) => { if (k <= 0) return; ctx.save(); ctx.translate(x, 2); ctx.globalAlpha *= k; LT.add(.7, () => { ctx.save(); ctx.scale(1, .12); LT.orbL(0, 0, 72, P.halo, 1); ctx.restore(); }); LK.ell(0, 0, 62 * (.7 + .3 * k), 7, 'rgba(255,190,90,.28)'); LK.stroke(LK.arc(0, 0, 62, 7, 195, 345, 20), u => Math.sin(u * 3.14) * 1.5, [[1, P.core]]); ctx.restore(); };
/* the great lantern: dropping on the mark, then cut in two */
const great = (x, y, s, split, al, fr) => { if (al <= .02) return; if (split <= 0) { lantern(x, y, s, 1, al, Math.sin(fr * .12) * .04); return; }
  for (const d of [1, -1]) { ctx.save(); ctx.translate(x + d * split * 52, y - d * split * 6 - split * split * 34); ctx.rotate(-d * split * .9); ctx.beginPath(); ctx.rect(-60 * s, d > 0 ? 0 : -30 * s, 120 * s, 30 * s); ctx.clip(); lantern(0, 0, s, 1 - split * .6, al, 0); ctx.restore(); } };
function superFx(e) {
  const f = e.f, m = e.mv, H = m.kHits || []; if (!H.length) return; const mf = f.mf, id = m.id, n = H.length, C = i => H[i].su - 1, last = C(n - 1), j = nowHit(H, mf), fr = e.fr, h = e.J.h1, al = missed(e) ? .55 : 1, T = Math.max(70, tgt(e)), g = guarded(e), b = blade(e);
  if (j < 0) { const k = clamp((mf - C(0) + 22) / 20, 0, 1); if (e.t < 4) return; if (k > 0) cue(e, id === 'kgLv2' || id === 'kgLv3Air' ? 'duck' : id === 'kgLv3' ? 'jump' : 'step', T, k, fr); LT.glint(b.B ? mix(h[0], b.tip[0], .75) : h[0], b.B ? mix(h[1], b.tip[1], .75) : h[1], 15, P, clamp((mf - C(0) + 12) / 11, 0, 1)); embers(h[0], h[1] - 20, fr, 3, 30, 36, k); return; }
  const a = mf - C(j), end = j === n - 1, u = j / Math.max(1, n - 1), fade = clamp(1 - (mf - last - 8) / 14, 0, 1), oy = missed(e) ? 0 : clamp(e.o.y, 0, 160);
  ctx.save(); ctx.globalAlpha *= al;
  const th = clamp(1 - (a - 4) / 9, 0, 1), kk = clamp((a + 2) / 3, 0, 1), x = Math.min(T - (g ? 24 : 0), 420);
  if (id === 'kgLv2' && missed(e) && j > 0) { const d = j % 2 ? 1 : -1; LT.cres(x - 30, FACE + 14, 112, 22, d > 0 ? 200 : -20, d > 0 ? 345 : 195, 18, P, kk, clamp((a - 3) / 8, 0, 1)); }
  else if (id === 'kgLv2') {
    if (j === 0) { const q = clamp((mf - C(0) - 6) / 14, 0, 1), x1 = mix(60, x + 70, eo((mf - C(0) + 2) / 4)); if (q < 1) { LT.lance(14, FACE, x1, FACE, 26 * (1 - q * .7), P, 1, q * .7); sheet([30, FACE - 3], [x1 - 20, FACE - 3], 30 * (1 - q), fr, 1 - q, -.9, 6); } }
    else if (!end) { const rot = [[120, -55], [-60, 70], [175, -5]][(j - 1) % 3]; LT.cres(x - 20, 82 + oy, 66, 54, rot[0], rot[1], 24 * (g ? .75 : 1), P, kk, 1 - th); }
    else { const q = clamp((a - 7) / 12, 0, 1); LT.cres(x - 36, 92 + oy, 112, 96, 128, -52, 40 * (g ? .7 : 1), P, kk, q); if (a < 16) sheet([x - 90, 2], [x + 60, 2], 62 * clamp(1 - a / 16, 0, 1), fr, 1, -.2, 9); }
    pop(e, Math.min(x, T - 8), 84 + oy, end ? 52 : 26 + u * 12, j % 2 ? 40 : -40, j * 5); }
  else if (id === 'kgLv3') {
    if (j === 0) { const q = clamp((mf - C(0) - 7) / 12, 0, 1); if (q < 1) { sheet([0, 1], [mix(60, x + 70, eo((mf - C(0) + 2) / 5)), 1], 40 * (1 - q * .6), fr, 1 - q, -.85, 12); } }
    else if (!end) { const R = [[115, -45], [-55, 60], [170, 0], [60, -80]][j % 4]; LT.cres(x - 22, 80 + oy, 60 + u * 14, 50 + u * 10, R[0], R[1], (18 + u * 10) * (g ? .75 : 1), P, kk, 1 - th); }
    else { const q = clamp((a - 8) / 14, 0, 1); LT.lance(x - 260, 88 + oy, x + 150, 88 + oy, 46 * (g ? .6 : 1), P, kk, q); LT.cres(x - 36, 92 + oy, 118, 100, 130, -55, 30, P, kk, q); }
    pop(e, Math.min(x, T - 8), 84 + oy, end ? 60 : 22 + u * 14, j % 2 ? 35 : -35, j * 3); }
  else if (id === 'kgLv2Air') { const X = Math.min(T, 420);
    if (j === 0) { if (a < 16) sheet([X - 62, 2], [X + 62, 2], 52 * clamp(1 - (a - 6) / 10, 0, 1), fr, 1, 0, 14); }
    else { const R = [[140, -30], [40, 210], [100, -90]][(j - 1) % 3]; LT.cres(X - 12, 66, 66 + u * 24, 58 + u * 20, R[0], R[1], (20 + u * 16) * (g ? .75 : 1), P, kk, 1 - th);
      if (end) { if (a < 18) sheet([X - 120, 2], [X + 120, 2], 80 * clamp(1 - a / 18, 0, 1), fr, 1, 0, 16); LT.floor(X, 110, P, a, 5); } }
    pop(e, Math.min(X, T - 4), 64 + oy, end ? 56 : 30 + u * 10, -80 + j * 40, j * 7); }
  else { // kgLv3Air: a flat crescent of fire at face height, blow by blow
    const d = j % 2 ? -1 : 1, X = Math.min(T, 400), W = (15 + u * 17) * (g ? .7 : 1), rx = 84 + u * 70;
    if (!end) { LT.cres(X - 24, FACE, rx, 20 + u * 12, d > 0 ? 200 : -20, d > 0 ? 345 : 195, W, P, kk, clamp((a - 3) / 8, 0, 1)); const tipx = X - 24 + d * rx * .8; if (a >= 0 && a < 8) { lick(tipx, FACE - 4, d > 0 ? 3.1 : .05, 50 * (1 - a / 9), 6, d); } }
    else { const q = clamp((a - 9) / 14, 0, 1), k2 = eo((a + 2) / 5), sun = 190 * k2; LT.orbL(X - 20, FACE + 6, 120, P.halo, .7 * (1 - q)); LT.cres(X - 20, FACE - 10, sun, 58 * k2, 188, -8, 46 * (g ? .6 : 1), P, 1, q); LT.lance(X - 20 - sun, FACE - 6, X - 20 + sun * 1.05, FACE - 6, 16, P, k2, q); if (q < 1) sheet([X - 20 - sun * .7, FACE + 40], [X - 20 + sun * .7, FACE + 40], 30 * (1 - q), fr, 1 - q, -.3, 18); }
    pop(e, Math.min(X, T - 6), FACE - 8, end ? 58 : 24 + u * 12, d > 0 ? 0 : 180, j * 5); }
  ctx.restore();
}
function bg(e) {
  const f = e.f, m = e.mv; if (e.id === 'specPower') { const t = f.mf; if (t < 30) LT.dim(.3 * eo(t / 10)); else if (t < 44) LT.dim(.3 * (1 - (t - 30) / 14)); return; }
  if (e.state === 'win') { const t = e.st; if (t > 56) { const k = eo((t - 56) / 30); LT.dim(.3 * k); const lit = eo((t - 74) / 4); lantern(-62 + Math.sin(t * .045) * 5, 150 + Math.min(34, (t - 56) * .3), 2.1, lit, k, Math.sin(t * .045) * .08); if (t > 74) { LT.burst(-62, 150 + Math.min(34, (t - 56) * .3), 30, P, t - 74, 90, 2); embers(-62, 120, t, 4, 40, 70, .8); } } return; }
  if (!m || !e.sup) return; const H = m.kHits || []; if (!H.length) return; const id = m.id, n = H.length, mf = f.mf, C = i => H[i].su - 1, last = C(n - 1), j = nowHit(H, mf), fr = e.fr, T = Math.max(70, tgt(e)), al = missed(e) ? .6 : 1, fade = clamp(1 - (mf - last - 14) / 16, 0, 1), rise = clamp(e.t / 10, 0, 1);
  LT.dim((id === 'kgLv3' ? .58 : .46) * rise * fade);
  if (id === 'kgLv2') { if (j >= 1) for (let i = 0; i < Math.min(j, n - 2); i++) { const x = T * .5 + ((i + .5) / Math.max(1, n - 2) - .5) * 360, born = mf - C(i + 1), pop_ = eo((born + 1) / 4), out = j === n - 1 ? mf - last - 6 - i * 2 : -1; lantern(x, 178 + Math.sin(fr * .08 + i * 2) * 3 + (i % 2) * 22, 1.15 * (.7 + .3 * pop_), out > 0 ? clamp(1 - out / 5, 0, 1) : 1, fade * al, Math.sin(fr * .06 + i) * .08); } }
  else if (id === 'kgLv3') { const c = clamp(T * .5, 30, 200), start = C(1) - 4; if (mf < start - 8) return; for (let i = 0; i < 12; i++) { const [x, y] = PLACE(i, c), idx = Math.min(n - 2, 1 + Math.round(i * (n - 3) / 11)), lit = j >= idx ? clamp((mf - C(idx) - (i % 2) * 3 + 2) / 4, 0, 1) : 0, out = mf - last - 1, l2 = out > 0 ? clamp(1 - out / 3, 0, 1) : lit;
      const seen = lit > 0 ? 1 : clamp((mf - start + 8) / 8, 0, 1) * .7; lantern(x, y + Math.sin(fr * .07 + i * 1.7) * 3, 1.3, l2, seen * fade * al, Math.sin(fr * .05 + i) * .07); if (out > 0 && out < 22) { ember(x + Math.sin(out * .3 + i) * 5, y + 14 + out * 1.3, 2.4 * (1 - out / 22), fade); } }
    if (j === n - 1 && mf >= last && !missed(e)) { if (f.kgCardM !== m) { f.kgCardM = m; f.kgCardN = 0; } if (f.kgCardN++ < 3) LT.card(e, Math.min(T, 300), 90); } }
  else if (id === 'kgLv2Air') { const X = Math.min(T, 420), t0 = C(0), fall = clamp((mf - (t0 - 20)) / 20, 0, 1); if (mf < t0 + 1) { pool(X, clamp((mf - t0 + 30) / 12, 0, 1), fr); if (fall > 0) { const y = mix(330, 64, fall * fall); great(X, y, 3.7, 0, fall * 4, fr); for (const dx of [-16, 8, 22]) lick(X + dx, y + 34, 1.45 + dx * .01, 40 * fall, 6, 1, fall); } return; }
      const split = j === n - 1 ? clamp((mf - last) / 16, 0, 1) : 0, shake = j >= 1 ? Math.max(0, 4 - (mf - C(j))) * ((mf % 2) * 2 - 1) : 0; great(X + shake, 70, 3.7, split, al * (1 - ss(split * 1.1 - .1)) * fade, fr); if (split < .3) { lick(X - 14, 96, 1.7, 46, 8, 1, al); lick(X + 16, 94, 1.45, 34, 6, -1, al); } }
  else { const X = Math.min(T, 400); if (j >= 0) { const q = clamp(j / (n - 1), 0, 1); ctx.save(); ctx.translate(X - 24, FACE - 4); ctx.globalAlpha *= fade * al; ctx.scale(1, .13); LT.orbL(0, 0, 120 + 130 * q, '#a3200f', .9); LT.orbL(0, 0, 70 + 100 * q, P.halo, .55); ctx.restore(); } }
}
/* ---------- power-up and win ---------- */
function powerFx(e) { const t = e.f.mf, b = blade(e), h = e.J.h1;
  if (t >= 3 && t < 28) { const mx = mix(b.h[0], b.tip[0], .55), my = mix(b.h[1], b.tip[1], .55); for (let i = 0; i < 5; i++) { const q = (t * .075 + i / 5) % 1, an = i * 1.35 + .4, R = 78 * (1 - q), x = mx + Math.cos(an) * R, y = Math.max(3, my + Math.sin(an) * R * .7); lick(x, y, Math.atan2(y - my, x - mx) - .25, 8 + 26 * q, 3 + 2 * q, 1, clamp(q * 2, 0, 1)); } LT.glint(mx, my, 12, P, clamp((t - 14) / 14, 0, 1)); }
  if (t >= 28 && t < 46) { const a = t - 28; if (b.B) { const x1 = mix(b.h[0], b.tip[0], eo(a / 3)), y1 = mix(b.h[1], b.tip[1], eo(a / 3)); sheet([b.h[0] - 8, b.h[1]], [x1 + 8, y1 + 4], 36 * clamp(1 - (a - 6) / 10, 0, 1), e.fr, clamp(1 - (a - 8) / 8, 0, 1), -.1, 20); LT.burst(x1, y1, 40, P, a, 90, 5); } LT.floor(0, 60, P, a, 9); } }
function winArt(e) { const t = e.st, b = blade(e);
  if (t >= 14 && t < 34) { const q = clamp((t - 18) / 12, 0, 1); ctx.save(); ctx.globalAlpha *= 1 - q; LT.cres(e.J.h1[0], e.J.h1[1], 70, 70, 75, -50, 18, P, eo((t - 13) / 4), q); ctx.restore(); }
  if (t >= 66 && t < 80) { const h = e.J.h1; LT.glint(h[0] + 2, h[1], 9, P, clamp((t - 66) / 6, 0, 1) * clamp(1 - (t - 74) / 6, 0, 1)); } }
LOOK.kagu = { mute: true, rimW: 1.4, fx, bg, pose: (e, p) => { const f = e.f, m = e.mv;
  if (e.id === 'specPower') { const t = f.mf, COIL = LK.P(30, 34, 62, 18, 54, 44, -18, -36, -52), REL = LK.P(-6, 128, 158, -34, -6, 24, 2, -28, -18), PRD = LK.P(0, 70, 112, -20, 10, 18, 2, -20, -12); return LK.keys([[0, p], [10, COIL], [24, { ...COIL, t: 36 }], [28, { ...COIL, t: 38 }], [31, REL], [44, REL], [56, PRD], [70, p]], t); }
  if (e.state === 'win') { const t = e.st, L = [14, 0, -14, -6], Q = (tt, a1u, a1l, a2u, a2l, l = L) => LK.P(tt, a1u, a1l, a2u, a2l, ...l), UP = Q(0, 118, 150, 6, 36), FLICK = Q(14, 40, 52, -34, -6, [30, -2, -28, -18]), NOTO = Q(18, 30, 82, -8, 46, [20, -4, -20, -14]), CLICK = Q(8, 8, 66, -12, 30), STAND = Q(-4, -8, 42, -6, 6, [10, 2, -10, -6]);
    const k = LK.keys([[0, p], [12, UP], [15, UP], [20, FLICK], [40, FLICK], [54, NOTO], [62, NOTO], [66, CLICK], [70, CLICK], [96, STAND], [170, STAND]], t); return t > 96 ? { ...k, t: k.t + Math.sin((t - 96) * .06) * 1.2 } : k; }
  if (m && !e.sup && f.y <= 0 && !m.kTackle) { const pre = e.S - e.t; if (pre > 2 && pre < 12) return { ...p, t: p.t - 7 * Math.sin((12 - pre) / 10 * 3.14) }; const o = e.t - e.end; if (o >= 0 && o < 8) return { ...p, t: p.t + 6 * Math.sin(o / 8 * 3.14) }; }
  return p; } };
})();
LOOK.kagu.upright = 46; // (no crawling)
