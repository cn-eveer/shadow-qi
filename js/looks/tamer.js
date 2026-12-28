'use strict';
/* Uru, film light: snow, frost breath, earth, fur. Drawing only. */
(() => {
PAL.tamer = { halo: '#5fbcf2', deep: '#2f5578', mid: '#bfe6ff', core: '#fbfeff', acc: '#ffb45a' };
const P = PAL.tamer, { mix, clamp, eo, ss, rnd, lerpP } = LK, SC = .84;
const fill = (pts, col) => { LK.path(pts, true); ctx.fillStyle = col; ctx.fill(); };
const sliver = (x, y, a, len, w = 2.4, col = P.core) => { if (len > 2 && w > .2) LT.spike(x, y, a, 0, len, w, col); };
const flake = (x, y, r, al, col = '#eaf7ff') => { if (al <= .03 || r < .4) return; const a = ctx.globalAlpha; ctx.globalAlpha = a * al; LK.ell(x, y, r, r, col); ctx.globalAlpha = a; };
/* powder thrown up and back from a point on the floor; a = frames since */
const spray = (x, a, S, dir = 1, n = 9) => { if (a < 0 || a > 16) return; const q = a / 16; for (let i = 0; i < n; i++) { const u = rnd(i + 2), v = rnd(i + 31), X = x - dir * (u * S * 1.1) * eo(q) + dir * (v - .5) * 20, Y = 3 + (8 + v * S * .55) * Math.sin(Math.min(1, q * (1 + u * .5)) * 3.14); flake(X, Y, 1.3 + v * 2.6 * (1 - q), 1 - q, i % 4 ? '#eaf7ff' : '#b58a62'); } };
/* a low bank of snow and earth rolling along the floor, its crest at x */
const bank = (x0, x, h, al) => { if (al <= .03 || Math.abs(x - x0) < 24 || h < 4) return; const d = Math.sign(x - x0) || 1, top = []; for (let i = 0; i <= 14; i++) { const u = i / 14; top.push([mix(x0, x, u), h * Math.pow(u, 2.2) * (.85 + .15 * Math.sin(i * 2.3))]); } const lip = [x + d * h * .28, h * .72];
  ctx.save(); ctx.globalAlpha *= al; fill(top.concat([lip, [x + d * h * .4, 0], [x0, 0]]), '#8fbfe0'); fill(top.slice(6).map(p => [p[0], p[1] * .5]).concat([[x + d * h * .3, 0], [mix(x0, x, .45), 0]]), '#6a4c36'); LK.stroke(top.slice(5).concat([lip]), u => Math.sin(u * 3.05) * 3.2, [[1.5, P.mid], [.8, P.core]]); ctx.restore();
  for (let i = 0; i < 5; i++) flake(x + d * (4 + rnd(i) * h * .5) - d * i * 5, h * (.5 + rnd(i + 9) * .8), 1.4 + rnd(i + 3) * 2.2, al); };
/* three claw cuts, or two jaws */
const claws = (x, y, R, k, f, up = 1) => { for (let i = -1; i <= 1; i++) LT.cres(x - R * .55 + i * R * .22, y + i * R * .2, R * .78, R * .8, 78 * up, -62 * up, R * (i ? .13 : .18), P, k, f, { thin: true }); };
const jaws = (x, y, R, k, f) => { LT.cres(x - R * .5, y + 2, R * .8, R * .75, 100, 2, R * .28, P, k, f); LT.cres(x - R * .5, y - 2, R * .8, R * .55, -100, -2, R * .24, P, k, f); };

/* ---------- the animals, richer ---------- */
let RAW = false;
{ const b = urMammoth; urMammoth = function (c, x, fl, k, sweep, sc, walk, stomp, lunge, hr) { const r = b.apply(this, arguments); if (RAW || (UR_BACK && UR_BACK.rbDon > 0)) return r; const s = sc || 1, t = globalT;
    ctx.save(); ctx.translate(x, fl); ctx.scale(s, s); ctx.lineCap = 'round';
    LK.stroke([[-73, 72], [-79, 104], [-62, 128], [-34, 143], [-6, 148], [22, 143], [48, 132]], u => .4 + Math.sin(u * 3.14) * 2.3, [[1, '#d5ecff']]);   // moon on his back
    for (let i = 0; i < 9; i++) { const X = -62 + i * 13, Y = 136 - Math.abs(i - 4) * 3; LK.line([[X, Y + 4], [X - 6, Y - 9 - (i % 3) * 3]], 1.4, i % 2 ? '#c99a66' : '#b8d4ea'); }
    ctx.translate(60 * (lunge || 0), -9 * Math.abs(lunge || 0)); ctx.translate(60, 100); ctx.rotate(hr || 0); ctx.translate(-60, -100);
    LK.stroke([[68, 138], [86, 148], [105, 141], [118, 126]], u => .3 + Math.sin(u * 3.14) * 2, [[1, '#d5ecff']]);
    const q = (t % 46) / 46; for (let i = 0; i < 3; i++) { const v = q - i * .09; if (v > 0 && v < .7) LT.orbL(150 + v * 70, 40 + v * 18 + i * 5, 8 + v * 22, '#cfeaff', .5 * (1 - v / .7)); }   // frost breath
    ctx.restore(); return r; }; }
{ const b = urSaber; urSaber = function (c, x, fl, k, air, sc, arc) { const r = b.apply(this, arguments); if (RAW || (UR_BACK && UR_BACK.rb > 0)) return r; const s = sc || 1, t = globalT, pn = clamp(k, 0, 1), y = fl + (air || 0) + Math.sin(Math.PI * pn) * (arc === undefined ? 44 : arc);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    LK.stroke([[-38, 34], [-20, 39], [4, 42], [27, 48], [46, 44]], u => .3 + Math.sin(u * 3.14) * 1.7, [[1, '#fff1cd']]);
    const q = (t % 30) / 30; if (q < .7) LT.orbL(84 + q * 34, 26 + q * 8, 6 + q * 14, '#cfeaff', .55 * (1 - q / .7));
    if (k > 0 && k < 1.2 && (air || 0) < 14) for (let i = 0; i < 6; i++) { const v = ((t * .07 + i / 6) % 1); flake(-30 - v * 70, 3 + Math.sin(v * 3.14) * (8 + 10 * rnd(i)), 3 * (1 - v), .9 * (1 - v)); }
    ctx.restore(); return r; }; }
{ const b = urEagle; urEagle = function (c, x, y, k, wing, sc, perch, dirn) { const r = b.apply(this, arguments); if (RAW || (UR_BACK && UR_BACK.rb > 0)) return r; const s = sc || 1, a = Math.sin(globalT * .4 + (wing || 0)) * (1 - k * .55);
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (dirn || 1), s); ctx.rotate(-.1 - k * .95);
    LK.stroke([[10, 4], [-2, 3 + a * 22], [-16, 3 + a * 46]], u => .3 + Math.sin(u * 2.8) * 1.5, [[1, '#dcefff']]); ctx.restore(); return r; }; }
let RIMPASS = false;
/* the boy's rim pass must not draw the whole pack a second time */
{ const b = DRAWERS.tamer; DRAWERS.tamer = (J, C, o) => { const k = RIMPASS; RIMPASS = !!(o && o.tint); try { return b(J, C, o); } finally { RIMPASS = k; } }; }
{ const b = urFriends; urFriends = function () { if (!RIMPASS) return b.apply(this, arguments); }; const b2 = urMount; urMount = function () { if (!RIMPASS) return b2.apply(this, arguments); }; }

/* ---------- which of the game's animals are drawn during his supers ---------- */
const SUP = { urLv2: 1, urLv3: 1, urLv2Air: 1, urLv3Air: 1 };
let DRAWING = false;
const donHidden = f => { const m = f && f.state === 'attack' && f.move; if (!m || !SUP[m.id] || !m.kHits) return false; const H = m.kHits; return m.id === 'urLv2' ? f.mf < H[H.length - 1].su - 10 : f.mf < H[0].su - 3; };
{ const b = drawFighter; drawFighter = function (f) { const k = DRAWING; DRAWING = true; try { return b.apply(this, arguments); } finally { DRAWING = k; } }; }
{ const b = urRideOf; urRideOf = function (f) { return DRAWING && donHidden(f) ? 0 : b.apply(this, arguments); }; }
{ const b = urMount; urMount = function (f) { if (donHidden(f)) { const th = UR_TIGER_THUNK; UR_TIGER_THUNK = null; UR_MOUNT_M = null; if (th && f.mf > 4 && f.move.id !== 'urLv2') th(); return; } return b.apply(this, arguments); }; }
{ const b = urFriends; urFriends = function (f) { const m = f.state === 'attack' && f.move; if (m && (m.id === 'urLv2Air' || m.id === 'urLv3Air')) { UR_TIGER_THUNK = null; UR_TILT = 0; return; } if (m && SUP[m.id] && donHidden(f)) { UR_TIGER_THUNK = null; UR_TILT = 0; return; } return b.apply(this, arguments); }; }

/* ---------- normals and techniques ---------- */
const spearEnd = (e, butt) => { const p = e.f.urQ || e.f.pose, J = e.J, s = SC; let d = [J.h1[0] - J.h2[0], J.h1[1] - J.h2[1]]; if (typeof p.sp === 'number') d = [Math.cos(p.sp * Math.PI / 180), Math.sin(p.sp * Math.PI / 180)]; const L = Math.hypot(d[0], d[1]) || 1; d = [d[0] / L, d[1] / L]; const sl = p.sl || 0, ride = urRideOf(e.f) * 54 * s;
  const a = butt ? [J.h2[0] - d[0] * (52 - sl) * s, J.h2[1] - d[1] * (52 - sl) * s + ride] : [J.h1[0] + d[0] * (100 + sl) * s, J.h1[1] + d[1] * (100 + sl) * s + ride]; return { p: a, d: butt ? [-d[0], -d[1]] : d }; };
const boxOf = e => { const f = e.f; if (f.ur2m !== e.mv) { f.ur2m = e.mv; f.ur2b = null; } const h = e.box || (e.mv && e.mv.hitbox); if (h && (e.box || !f.ur2b)) f.ur2b = h.slice(); return f.ur2b; };
const who = (l, m) => urWho(l, m);
const hitAt = (e, x, y, R, dir, seed) => { if (e.hit > 0 && !(e.sr && e.sr.miss)) LT.burst(x, y, R * (e.hitKind === 'block' ? .55 : 1), P, e.hit - 1, dir, seed); };
function attack(e) {
  const f = e.f, m = e.mv, fr = e.fr;
  if (e.sup) return superFx(e);
  const Bt = LT.beat(e); let a = Bt ? Bt.a : e.t - e.S; if (e.hit > 0 && a > -5 && a < 2) a = 2; const l = (Bt && Bt.label) || e.label, B = (boxOf(e) || (a > 0 && a < 16 && urWho(l, m) !== 'boy' ? urBoxOf(f, l, Bt ? Bt.i : 0) : null)), y0 = e.y, out = e.t - e.end;
  const k = clamp((a + 1) / 3, 0, 1), q = clamp((a - 5) / 8, 0, 1), J = e.J;
  if (m.kPower) return;
  if (l === 'Spear Throw') { if (a > -8 && a < 0) LT.glint(J.h1[0] + 24, J.h1[1], 13, P, (a + 8) / 7); else if (a >= 0 && a < 10) spray(J.hip[0] - 8, a, 34); return; }
  if (/Tackle/.test(l) || m.tackle) { const z = e.t < e.S ? ss(e.t / e.S) : clamp(1 - out / 12, 0, 1); if (z <= 0) return; bank(-70, 70 + 40 * z, 34 * z, z); spray(20, (e.t % 14), 56); LT.rush(e, P, 12, 90, 100); if (B && a > -2) { LT.cres(B[1] - 62, 60, 56, 52, 80, -48, 26, P, k, q); hitAt(e, Math.min(B[1] - 4, e.dist - 6), 60, 46, -10, 3); } return; }
  if (m.grab || String(m.id).startsWith('grab') || l === 'Grab' || /Throw|Toss/.test(l)) { if (a < 0) { LT.glint(J.h1[0] + 6, J.h1[1], 12, P, e.wind); return; } if (a < 14) { LT.cres(J.h1[0], J.h1[1] - 6, 34, 30, 150, -40, 14, P, clamp((a + 1) / 4, 0, 1), clamp((a - 5) / 9, 0, 1)); spray(e.dist > 0 ? 44 : -44, a - 3, 60); } return; }
  if (m.parry || /Wall Counter|Counter Stance/.test(l)) { const z = eo(e.t / 6) * clamp((e.end + 6 - e.t) / 8, 0, 1); LK.alpha(z, () => { for (let i = 0; i < 8; i++) { const v = ((fr * .02 + i / 8) % 1); flake(30 + rnd(i) * 70, 4 + v * 105, 1.4 + rnd(i + 4) * 2, Math.sin(v * 3.14)); } }); LK.alpha(z * .8, () => LK.stroke([[20, 2], [62, 6], [104, 2]], u => Math.sin(u * 3.14) * 4, [[1, P.mid], [.4, P.core]])); return; }
  const W = who(l, m);
  if (W === 'boy') { if (a < -7) return; const butt = /Butt|Shin|Haft/.test(l), S = spearEnd(e, butt), tip = S.p, d = S.d;
    if (a <= 0) { LT.glint(tip[0], tip[1], 9, P, clamp((a + 7) / 6, 0, 1)); return; }
    const W0 = /Long|Plunging|Charging/.test(l) ? 30 : butt ? 17 : 22, len = /Charging/.test(l) ? 170 : /Plunging|Long/.test(l) ? 130 : butt ? 70 : 100;
    if (/Butt Sweep|Haft|Air Sweep|Lifting|Rising|Wide/.test(l)) { const up = /Lifting|Rising/.test(l), low = tip[1] < 40, R = 62; LT.cres(tip[0] - R, up ? tip[1] - 30 : Math.max(tip[1], 14) + (low ? 6 : 0), R, up ? 66 : low ? 22 : 46, up ? -70 : 112, up ? 62 : -34, low ? 16 : 20, P, k, q); if (low) spray(tip[0], a, 40); }
    else { LT.lance(tip[0] - d[0] * len, tip[1] - d[1] * len, tip[0] + d[0] * 14, tip[1] + d[1] * 14, W0, P, k, q, { blunt: butt }); if (a < 9) for (const s of [1, -1]) sliver(tip[0] - 6, tip[1] + s * 6, Math.atan2(d[1], d[0]) + s * (butt ? 1.3 : .65), (butt ? 15 : 22) * (1 - a / 10), 2.2, s > 0 ? P.core : P.mid); }
    if (/Charging|Low Charge/.test(l)) { bank(-80, 24, 20, clamp(1 - out / 8, 0, 1)); spray(0, a, 54); LT.rush(e, P, 10, 80, 100); }
    hitAt(e, Math.max(tip[0] - 4, Math.min(e.dist - 8, tip[0] + 16)), clamp(tip[1], 12, 140), butt ? 24 : 28, Math.atan2(d[1], d[0]) * 57, 4); return; }
  if (!B) return; const x1 = B[1], y = y0 + (B[2] + B[3]) / 2, hx = Math.min(x1 - 8, e.dist - 6);
  if (a <= 0) return;   // (the animal is the tell)
  if (W === 'tiger') { const low = B[3] < 70;
    if (/Bite/.test(l)) jaws(x1 - 14, Math.max(y, 24), 40, k, q); else claws(x1 - 12, Math.max(y, 32), low ? 34 : 42, k, q, /Rake/.test(l) && Bt.i % 2 ? -1 : 1);
    if (low || /Pounce|Bite/.test(l)) spray(x1 - 30, a, 52);
    hitAt(e, hx, Math.max(y, 18), 34, low ? 25 : -20, 5); return; }
  if (W === 'don') {
    if (/Stomp/.test(l)) { LT.floor(x1 - 34, 70, P, a, 5); spray(x1 - 30, a, 80); spray(x1 - 30, a, 80, -1); bank(x1 - 80, x1 + 4, 30, 1 - q); }
    else if (/Uppercut/.test(l)) { LT.cres(x1 - 66, 62, 58, 80, -72, 68, 28, P, k, q); spray(x1 - 30, a, 50); }
    else if (/Seize/.test(l)) { if (a < 10) LT.cres(x1 - 80, 52, 58, 34, -25, 125, 14, P, k, q); }
    else if (/Charge|Stampede|Counter/.test(l)) { const z = 1 - clamp(out / 10, 0, 1); LT.cres(x1 - 58, 58, 56, 54, 76, -46, 28, P, k, q); bank(-40, x1 + 4, 32, z); spray(x1 - 60, a, 70); LT.rush(e, P, 16, 110, 110); }
    else if (/Return/.test(l)) LT.cres(x1 - 64, 70, 60, 58, -52, 70, 26, P, k, q);
    else { LT.cres(x1 - 60, 66, 56, 46, 84, -52, 28, P, k, q); if (a < 8) spray(x1 - 30, a, 36); }
    hitAt(e, hx, clamp(/Stomp/.test(l) ? 24 : y, 20, 120), 34, /Upper/.test(l) ? 70 : -15, 6); return; }
  /* Sora */
  { const x = x1 - 26, hy = clamp(y, 30, 170);
    if (/Talon|Spin/.test(l)) claws(x, y0 + B[3] - 30, 40, k, q, -1);
    else { const dx = /Drop|Stoop/.test(l) ? -16 : -76, dy = /Drop|Stoop/.test(l) ? 130 : 84; LT.lance(x + dx, hy + dy, x + 10, hy - 6, 24, P, k, q); if (a < 10) claws(x + 8, hy, 26, k, q); if (/Drop/.test(l)) spray(x, a, 60); }
    if (a < 14) for (let i = 0; i < 3; i++) { const u = a / 14; sliver(x - 26 - i * 16 - u * 18, hy + 24 + rnd(i) * 30 - u * 30, 2.3 + i * .25 + u, 14 * (1 - u), 2.6 * (1 - u), i % 2 ? '#8a6a4c' : '#f4efe2'); }   // feathers
    hitAt(e, Math.min(x + 10, e.dist - 4), hy, 36, -40, 8); }
}

/* ---------- supers ---------- */
const FACE = 117;
const nowHit = (H, mf) => { let j = -1; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 1) j = i; return j; };
const missed = e => !!(e.sr && e.sr.miss), blocked = e => e.hitKind === 'block';
const tgt = e => clamp(e.sr ? (e.sr.miss && e.sr.px != null ? e.sr.px : e.sr.got ? e.dist : e.sr.x) : e.dist, 70, 420);
const jumpCue = (x1, fr, al) => { if (x1 < 40 || al <= .02) return; const top = []; for (let i = 0; i <= 18; i++) { const u = i / 18; top.push([mix(-10, x1, u), (.5 + 5.5 * Math.pow(u, 1.4)) * (u > .9 ? Math.max(.1, (1 - u) / .1) : 1) + Math.sin(u * 14 - fr * .8) * .8 * u]); } LK.alpha(al * .55, () => { fill(top.concat([[x1, 0], [-10, 0]]), P.mid); LK.stroke(top.slice(6), u => Math.sin(Math.min(.95, u) * 3.14) * 1.4, [[1, P.core]]); }); };
/* the herd far behind: one mammoth drawn once, as a dark soft silhouette */
let HERD = null;
const herdPic = () => { if (HERD) return HERD; const c = document.createElement('canvas'); c.width = 320; c.height = 200; const g = c.getContext('2d'), main = ctx, bk = UR_BACK; ctx = g; UR_BACK = null; RAW = true;
  try { g.translate(100, 184); g.scale(1, -1); urMammoth(null, 0, 0, 0, .3, 1, 0, 0, 0, 0, 0); } finally { ctx = main; UR_BACK = bk; RAW = false; }
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(30,70,104,.84)'; g.fillRect(0, 0, 320, 200); return HERD = c; };
const herd = (e, k, al, mf) => { if (al <= .02) return; const c = herdPic(); for (const [x, sc, a, d] of [[-250, .72, .9, 0], [-120, .5, .6, 30], [70, .6, .75, 11], [250, .46, .55, 47], [-390, .55, .6, 20]]) { ctx.save(); ctx.globalAlpha *= al * a * k; ctx.translate(x + mf * .45 * sc - (1 - k) * 60, 40 + Math.abs(Math.sin((mf + d) * .11)) * 5); ctx.scale(sc, -sc); ctx.drawImage(c, -100, -184); ctx.restore(); } };
const storm = (e, al, n, v) => { if (al <= .02) return; const fr = e.fr; ctx.save(); ctx.globalAlpha *= al; for (let i = 0; i < n; i++) { const x = 460 - ((fr * (v + rnd(i) * v) + rnd(i + 50) * 900) % 900), y = (rnd(i + 7) * 300 - fr * (1 + rnd(i + 2) * 1.5)) % 300, Y = y < 0 ? y + 300 : y, r = .7 + rnd(i + 11) * 1.5; ctx.fillStyle = '#cfe6fa'; ctx.fillRect(x, Y, r * (1 + v), r); } ctx.restore(); };
/* the glacier: a dark ice wall rising behind, moon on its upper edges */
const glacier = (x, k, al) => { if (al <= .02 || k <= .05) return; const O = [[-340, 0], [-318, 62], [-270, 74], [-250, 128], [-214, 118], [-190, 168], [-148, 160], [-136, 124], [-96, 196], [-58, 204], [-40, 156], [8, 150], [26, 188], [70, 172], [92, 108], [150, 118], [182, 70], [250, 62], [306, 0]].map(p => [x + p[0], p[1] * k]);
  ctx.save(); ctx.globalAlpha *= al; fill(O, '#173752'); for (const i of [3, 5, 8, 12]) { fill([O[i], O[i + 1], [O[i + 1][0] - 8, O[i + 1][1] * .42], [O[i][0] + 6, O[i][1] * .2]], '#22496a'); LK.line([[O[i][0] + 8, O[i][1] * .7], [O[i][0] - 4, O[i][1] * .12]], 1.6, '#3f7699'); } ctx.globalAlpha *= .5; for (const i of [1, 3, 5, 8, 12, 14]) LK.stroke([O[i - 1], O[i], O[i + 1]], u => Math.sin(u * 3.14) * 2, [[1, P.mid]]); ctx.restore(); };
/* my own Garu and Sora and Don (the game's drawing code) */
const garu = (x, y, k, al, sc = 1.25) => { const m = UR_SABM, w = UR_WALK; UR_SABM = 'dash'; ctx.save(); ctx.globalAlpha *= al; ctx.scale(SC, SC); urSaber(null, x / SC, y / SC, k, 0, sc, 0); ctx.restore(); UR_SABM = m; UR_WALK = w; };
const sora = (x, y, dir, stoop, al, sc) => { ctx.save(); ctx.globalAlpha *= al; urEagle(null, x, y, stoop, 0, sc, false, dir); ctx.restore(); };
const don = (x, y, sc, al, stomp, hr, lunge) => { const s = SC * sc; ctx.save(); ctx.globalAlpha *= al; const m = UR_MOUNT_M; UR_MOUNT_M = null; urMammoth(null, x - 40 * s, y, 1, .3, s, 0, stomp, lunge || 0, hr || 0, 0); UR_MOUNT_M = m; ctx.restore(); };

function huntFx(e, H, mf) { // Lv2: the hunt. Garu runs through them again and again, Sora strikes from above, Don closes it
  const n = H.length, C = i => H[i].su - 1, j = nowHit(H, mf), T = tgt(e), al = missed(e) ? .5 : 1, g = blocked(e), X = T - (g ? 24 : 0) + 8;
  ctx.save(); ctx.globalAlpha *= al;
  if (j < 0) { const t = mf - (C(0) - 12); if (t > 0) { const x = mix(-30, X - 90, clamp(t / 12, 0, 1)); bank(-50, x + 30, 22, 1); garu(x, 0, Math.min(1, t / 12), 1); spray(x - 40, t % 8, 60); } }
  /* between two blows Garu crosses to the other side of them, low over the snow */
  if (j >= 0 && j < n - 1 && mf < C(n - 1) - 10 && !(missed(e) && mf > C(n - 1))) { const u = clamp((mf - C(j)) / Math.max(1, C(j + 1) - C(j)), 0, 1), d = j % 2 ? 1 : -1, x = g ? X - 110 - Math.sin(u * 3.14) * 30 : X - 20 + d * mix(-112, 112, ss(u));
    ctx.save(); ctx.translate(x, 0); ctx.scale(g ? 1 : d, 1); spray(-30, mf % 8, 46); garu(-30, 0, .5 + u * .5, 1, 1.2); ctx.restore(); }
  if (j >= 0 && j < n - 1 && j % 4 > 1) { const a = mf - C(j), d = j % 2 ? 1 : -1; if (a < 10) sora(X + d * (-10 + a * 9), 118 + Math.abs(a - 2) * 8, d, a < 3 ? .8 : .2, clamp((10 - a) / 4, 0, 1), 1.6); }
  ctx.restore(); if (j < 0) return;
  const end = j === n - 1, a = mf - C(j), u = j / (n - 1), k = clamp((a + 1) / 3, 0, 1), q = clamp((a - (end ? 8 : 3)) / (end ? 12 : 6), 0, 1), R = (30 + 20 * u) * (g ? .75 : 1);
  ctx.save(); ctx.globalAlpha *= al;
  if (end) { LT.cres(X - 70, 8, 90, 170, 6, 104, 44, P, k, q); LT.floor(X, 130, P, a, 21); spray(X, a, 130); spray(X, a, 110, -1); }
  else if (j % 4 === 0) { jaws(X, 30, R + 8, k, q); spray(X - 20, a, 50); }
  else if (j % 4 === 1) claws(X, 52, R, k, q, -1);
  else if (j % 4 === 2) { LT.lance(X - 74, 196, X + 6, 82, 22 + 10 * u, P, k, q); claws(X + 10, 92, R * .7, k, q); }
  else claws(X, 70, R + 6, k, q, 1);
  ctx.restore();
  hitAt(e, Math.min(X, e.dist - 6), end ? 70 : [30, 52, 90, 66][j % 4], end ? 58 : 20 + 14 * u, j % 2 ? 30 : -30, j * 5); }
function wrathFx(e, H, mf) { // Lv3: every stamp sends a wave through the ground
  const n = H.length, C = i => H[i].su - 1, j = nowHit(H, mf), T = tgt(e), al = missed(e) ? .5 : 1, g = blocked(e); if (j < 0) return; const end = j === n - 1, u = j / (n - 1), a = mf - C(j);
  ctx.save(); ctx.globalAlpha *= al;
  for (let i = Math.max(0, j - 1); i <= j; i++) { const b = mf - C(i), last = i === n - 1; if (b > 14) continue; const h = (last ? 96 : 24 + 26 * (i / n)) * (g ? .75 : 1), x = mix(40, T + (last ? 70 : 34), eo((b + 2) / (last ? 6 : 8))); bank(x - (last ? 210 : 110), x, h, 1 - clamp((b - 6) / 8, 0, 1)); }
  const X = T - (g ? 24 : 0) + 6, k = clamp((a + 1) / 3, 0, 1), q = clamp((a - (end ? 8 : 3)) / (end ? 12 : 6), 0, 1);
  if (end) { LT.floor(X, 160, P, a, 17); spray(X, a, 150); spray(X, a, 150, -1); LT.cres(X - 80, 6, 100, 190, 4, 100, 48, P, k, q); LT.cres(X + 80, 6, 90, 150, 176, 82, 36, P, k, q); }
  else if (j % 3 === 0) LT.cres(X - 62, 64, 56 + 20 * u, 50 + 20 * u, 88, -52, 24 + 14 * u, P, k, q);
  else if (j % 3 === 1) LT.cres(X - 58, 68, 48 + 18 * u, 64 + 26 * u, -72, 66, 24 + 14 * u, P, k, q);
  else { LT.floor(X - 14, 70 + 30 * u, P, a, j); spray(X - 10, a, 60 + 50 * u); }
  ctx.restore();
  hitAt(e, Math.min(X, e.dist - 6), end ? 74 : [58, 86, 28][j % 3], end ? 62 : 24 + 12 * u, j % 2 ? 25 : -35, j * 5); }
/* air Lv2: Sora sweeps through at face height */
function soraPath(e, H, mf) { const n = H.length, C = i => H[i].su - 1, T = tgt(e), g = blocked(e), X = g ? T - 40 : T, K = [[Math.max(2, C(0) - 9), -150]]; for (let i = 0; i < n; i++) { const s = i % 2 ? -1 : 1; K.push([C(i), X - 10]); if (i < n - 1) K.push([(C(i) + C(i + 1)) / 2, g ? X - 120 : X + 120 * s]); } K.push([C(n - 1) + 14, T + 330]);
  if (mf < K[0][0] || mf > K[K.length - 1][0]) return null; for (let i = 1; i < K.length; i++) if (mf <= K[i][0]) { const u = (mf - K[i - 1][0]) / Math.max(1, K[i][0] - K[i - 1][0]); return [mix(K[i - 1][1], K[i][1], ss(u) * .5 + u * .5), K[i][1] >= K[i - 1][1] ? 1 : -1]; } return null; }
function sweepFx(e, H, mf) { const n = H.length, C = i => H[i].su - 1, T = tgt(e), al = missed(e) ? .5 : 1, g = blocked(e), j = nowHit(H, mf);
  if (mf < C(0) - 2 && e.sr) { const k = clamp(mf / Math.max(1, C(0) - 4), 0, 1); LK.alpha(.5, () => LK.stroke([[10, FACE], [mix(10, T + 100, k * .5), FACE], [mix(10, T + 100, k), FACE]], () => .75, [[1, P.core]])); }
  const s = soraPath(e, H, mf); if (s) { const [x, d] = s; ctx.save(); ctx.globalAlpha *= al; LK.stroke([[x - d * 170, FACE + 4], [x - d * 90, FACE + 1], [x - d * 20, FACE]], u => 10 * u * u, [[1.6, P.deep], [1, P.mid], [.35, P.core]]); sora(x, FACE + 6, d, .12, 1, 2.1);
      for (let i = 0; i < 4; i++) { const v = ((e.fr * .07 + i / 4) % 1); sliver(x - d * (60 + v * 90), FACE + 14 - v * 40 + rnd(i) * 16, (d > 0 ? 3.1 : .05) + Math.sin(v * 9) * .5, 11 * (1 - v), 2.4 * (1 - v), '#f4efe2'); } ctx.restore(); }
  if (j < 0) return; const end = j === n - 1, a = mf - C(j), k = clamp((a + 1) / 3, 0, 1), q = clamp((a - 3) / (end ? 12 : 6), 0, 1), X = T - (g ? 30 : 0);
  ctx.save(); ctx.globalAlpha *= al; const d = j % 2 ? -1 : 1; if (end) { claws(X + 24, FACE - 6, 66, k, q); LT.lance(X - 150, FACE, X + 120, FACE, 40, P, k, q); spray(X, a, 70); } else LT.cres(X - 46 * d, FACE - 10, 52, 22, d > 0 ? 100 : 80, d > 0 ? -20 : 200, 20, P, k, q); ctx.restore();
  hitAt(e, Math.min(X, e.dist - 4), FACE - 8, end ? 54 : 26, d > 0 ? 0 : 180, j * 7); }
/* air Lv3: Don falls from the sky on the mark */
const DON_SC = 1.25;
const donState = (e, H, mf) => { const n = H.length, C = i => H[i].su - 1, c0 = C(0), j = nowHit(H, mf); let y = 0, stomp = 0, hr = 0;
  if (mf < c0) { const k = clamp((mf - (c0 - 12)) / 12, 0, 1); y = 420 * (1 - k * k); stomp = .8; hr = .25; }
  else if (j >= 0 && j < n - 1) { const span = Math.max(1, C(j + 1) - C(j)), u = clamp((mf - C(j)) / span, 0, 1), big = j === n - 2; y = Math.sin(u * 3.14) * (big ? 130 : 24); stomp = u > .2 ? Math.sin(u * 3.14) : 0; hr = stomp * .2; }
  return { y, stomp, hr, show: mf >= c0 - 12 }; };
function fallBg(e, H, mf) { const n = H.length, C = i => H[i].su - 1, c0 = C(0), cL = C(n - 1), T = tgt(e), al = missed(e) ? .5 : 1, fade = clamp(1 - (mf - cL - 14) / 14, 0, 1), mx = e.sr && !e.sr.got ? e.sr.x : T;
  if (e.sr && mf > 0 && mf < cL + 6) { const k = clamp(mf / (c0 - 4), 0, 1); ctx.save(); ctx.translate(mx, 3); ctx.globalAlpha *= (mf < c0 ? .45 + .4 * k : .35) * fade; LK.ell(0, 0, 62, 7, P.halo); LK.ell(0, 0, 40, 4.4, P.mid); LK.stroke(LK.arc(0, 0, 62, 7, 195, 345, 18), u => Math.sin(u * 3.14) * 1.4, [[1, P.core]]); ctx.restore(); }
  const s = donState(e, H, mf); if (!s.show) return; const a = mf - c0; if (mf < c0) { LK.alpha(.5, () => LK.ell(T, 3, 30 + 70 * (1 - s.y / 420), 8, '#041018')); for (let i = 0; i < 4; i++) sliver(T - 80 + i * 52, s.y + 160 + rnd(i) * 40, 1.57, 60 + rnd(i + 2) * 50, 2.6, P.mid); }
  don(T, s.y, DON_SC, al * fade * (mf < c0 ? 1 : .92), s.stomp, s.hr); }
function fallFx(e, H, mf) { const n = H.length, C = i => H[i].su - 1, j = nowHit(H, mf), T = tgt(e), al = missed(e) ? .5 : 1, g = blocked(e);
  if (mf > 1 && mf < C(0) - 12) { LT.glint(e.J.h1[0] + 8, e.J.h1[1] + 14, 13, P, clamp(mf / (C(0) - 12), 0, 1)); return; } if (j < 0) return; const end = j === n - 1, a = mf - C(j), u = j / (n - 1);
  ctx.save(); ctx.globalAlpha *= al; const W = (end ? 140 : 90 + 30 * u) * (g ? .7 : 1);
  if (j === 0 || end) { LT.floor(T, W, P, a, 9); spray(T + 30, a, W); spray(T - 30, a, W, -1); bank(T, T + W * eo((a + 2) / 7), end ? 80 : 46, 1 - clamp((a - 5) / 10, 0, 1)); bank(T, T - W * eo((a + 2) / 7), end ? 70 : 38, 1 - clamp((a - 5) / 10, 0, 1)); }
  else { const d = j % 2 ? 1 : -1; bank(T + d * 20, T + d * (30 + W * .5 * eo((a + 2) / 6)), 26 + 16 * u, 1 - clamp((a - 4) / 8, 0, 1)); spray(T + d * 50, a, 50 + 30 * u, d); }
  ctx.restore();
  hitAt(e, Math.min(T, e.dist + 4), end ? 60 : 22 + (j % 3) * 22, end ? 62 : 24 + 10 * u, j % 2 ? 70 : 110, j * 5); }
function superFx(e) { const m = e.mv, H = m.kHits || []; if (!H.length) return; const mf = e.f.mf, id = m.id;
  if (id === 'urLv2Air') return sweepFx(e, H, mf); if (id === 'urLv3Air') return fallFx(e, H, mf);
  const j = nowHit(H, mf), T = tgt(e);
  if (j < 0) { if (mf > 1) { if (e.sr) jumpCue(mix(30, T + 60, clamp(mf / (H[0].su - 3), 0, 1)), e.fr, 1); const S = spearEnd(e, false); LT.glint(S.p[0], S.p[1], 12, P, clamp((mf - H[0].su + 14) / 12, 0, 1)); } return; }
  (id === 'urLv2' ? huntFx : wrathFx)(e, H, mf); }

/* ---------- behind them ---------- */
function bg(e) { const f = e.f, m = e.mv, fr = e.fr;
  if (e.state === 'win') return winBg(e);
  if (m && m.kPower) { const t = f.mf, z = eo(t / 14) * clamp((60 - t) / 12, 0, 1); LT.dim(.3 * z); return; }
  if (!m || !e.sup) return; const H = m.kHits || []; if (!H.length) return; const n = H.length, id = m.id, mf = f.mf, last = H[n - 1].su, fade = clamp(1 - (mf - last - 14) / 14, 0, 1), rise = clamp(e.t / 10 + mf / 10, 0, 1), T = tgt(e);
  LT.dim((id === 'urLv3' ? .66 : .6) * rise * fade);
  const first = H[0].su - 1, live = clamp((mf - first + 2) / 10, 0, 1);
  if (id === 'urLv2') { glacier(T * .5, eo(clamp((mf - first) / (last - first) * 1.6 + .25, 0, 1)), live * fade * .85); storm(e, live * fade * .7, 40, 3); return; }
  if (id === 'urLv3') { const k = clamp((mf - first) / Math.max(1, (last - first) * .45), 0, 1); herd(e, eo(k), fade, mf); storm(e, rise * fade * .9, 80, 7); if (mf >= first) LK.alpha(.5 * fade, () => fill([[-900, 0], [-900, 36], [-300, 44], [200, 32], [900, 46], [900, 0]], '#0d2233')); return; }
  if (id === 'urLv2Air') { storm(e, rise * fade * .6, 40, 6); return; }
  storm(e, live * fade * .6, 40, 1); fallBg(e, H, mf); }

/* ---------- power-up, the awake sign, the win ---------- */
const mouth = e => [e.J.head[0] + 15, e.J.head[1] - 5];
function powerFx(e) { const t = e.f.mf, S = spearEnd(e, false), p = S.p;
  if (t >= 3 && t < 30) for (let i = 0; i < 14; i++) { const v = (t * .06 + rnd(i)) % 1, an = rnd(i + 3) * 3.14, R = 60 + rnd(i + 8) * 70, at = w => [p[0] + Math.cos(an * 1.9 + w * 2) * R * (1 - w), Math.max(3, p[1] * w + Math.sin(an) * R * .5 * (1 - w))], a = at(ei(v)), b = at(Math.max(0, ei(v) - .09)); LK.stroke([b, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], a], u => 2.4 * u * v, [[1.4, P.mid], [.7, P.core]]); }
  if (t >= 14 && t < 30) LT.glint(p[0], p[1], 14, P, (t - 14) / 15);
  if (t >= 30) { const a = t - 30; LT.burst(p[0], p[1], 34, P, a, 90, 4); LT.floor(0, 84, P, a, 31); spray(20, a, 90); spray(-20, a, 90, -1); if (a < 16) { const q = a / 16; for (const d of [1, -1]) LT.cres(0, 6, 40 + 46 * eo(q), 40 + 70 * eo(q), d > 0 ? 0 : 180, d > 0 ? 58 : 122, 20, P, clamp((a + 1) / 3, 0, 1), clamp((a - 4) / 10, 0, 1)); } } }
const ei = v => v * v;
function awakeFx(e) { const f = e.f, al = clamp((f.urAw || f.kAwake || 0) / 40, 0, 1), fr = e.fr; if (e.mv || ['down', 'getup', 'knock', 'win', 'ko'].includes(e.state)) return; const S = spearEnd(e, false), p = S.p, m = mouth(e);
  ctx.save(); ctx.globalAlpha *= al; LT.orbL(p[0], p[1], 13 + Math.sin(fr * .11) * 2, P.halo, .7); LT.star4(p[0], p[1], 6 + 2 * Math.sin(fr * .2), 0, P.core, .13); for (let i = 0; i < 3; i++) { const v = ((fr + i * 14) % 42) / 42; flake(p[0] - v * 14 + Math.sin(v * 9) * 3, p[1] - v * 34, 1.8 * (1 - v), 1 - v); }
  const q = (fr % 60) / 60; if (q < .45) LT.orbL(m[0] + q * 34, m[1] - q * 6, 5 + q * 16, '#dff1ff', .6 * (1 - q / .45));
  for (const j of ['f1', 'f2']) { const z = e.J[j]; LK.stroke([[z[0] - 12, 2], [z[0], 4 + Math.sin(fr * .1) * 1.5], [z[0] + 13, 2]], u => Math.sin(u * 3.14) * 2.2, [[1, P.mid], [.45, P.core]]); } ctx.restore(); }
function winBg(e) { const t = e.st; if (t < 30) return; const k = eo((t - 30) / 50); ctx.save(); ctx.globalAlpha *= .92 * clamp((t - 30) / 20, 0, 1); don(-108 - (1 - k) * 110, 0, .9, 1, t > 96 && t < 122 ? Math.sin((t - 96) / 26 * 3.14) : 0, t > 96 && t < 122 ? .3 * Math.sin((t - 96) / 26 * 3.14) : 0); ctx.restore(); }
function winFx2(e) { const t = e.st, fr = e.fr, S = spearEnd(e, false), p = S.p;
  if (t >= 30) { const k = eo((t - 30) / 55), x = mix(-190, -52, k); const m = UR_SABM; ctx.save(); ctx.globalAlpha *= clamp((t - 30) / 12, 0, 1); ctx.scale(SC, SC); UR_SABM = ''; const w = UR_WALK; UR_WALK = k < .98 ? 1 : 0; urSaber(null, x / SC, 0, 0, 0, 1.1, 0); UR_SABM = m; UR_WALK = w; ctx.restore(); }
  if (t >= 40) { const k = clamp((t - 40) / 74, 0, 1), top = [p[0], p[1] + 15], u = 1 - k, x = u * u * -170 + 2 * u * k * 150 + k * k * top[0], y = u * u * 260 + 2 * u * k * 270 + k * k * top[1], landed = k >= 1; sora(x, y + (landed ? Math.sin(fr * .07) * .8 : 0), landed ? 1 : k < .5 ? 1 : -1, landed ? 0 : .1, clamp((t - 40) / 10, 0, 1), .95); }
  if (t >= 34 && t < 52) spray(e.J.f1[0] + 6, t - 34, 56);
  for (let i = 0; i < 16; i++) { const v = ((fr * .006 * (1 + rnd(i)) + rnd(i + 9)) % 1); flake(-180 + rnd(i) * 330 + Math.sin(fr * .03 + i) * 8, 230 * (1 - v), 1 + rnd(i + 2), Math.sin(v * 3.14) * .8 * clamp(t / 30, 0, 1)); }
  const m = mouth(e), q = (t % 56) / 56; if (t > 60 && q < .45) LT.orbL(m[0] + q * 32, m[1] - q * 5, 5 + q * 14, '#dff1ff', .55 * (1 - q / .45)); }
function fx(e) { const f = e.f, fr = e.fr, st = e.state;
  if (f.y > 0) f.urAir2 = fr; else if (f.urAir2 === fr - 1 && ['stand', 'jump', 'attack', 'walk'].includes(st)) f.urLand2 = fr; spray(0, fr - (f.urLand2 || -99), 40, 1, 6); spray(0, fr - (f.urLand2 || -99), 40, -1, 6);
  if (st === 'dash' || st === 'bdash') { const d = st === 'dash' ? 1 : -1; spray(-6 * d, e.st % 18, 56, d); spray(10 * d, (e.st + 9) % 18, 40, d, 6); }
  if (st === 'blockstun' && e.st < 7) { const x = Math.max(e.J.h1[0], e.J.head[0] + 16) + 10, y = Math.max(36, e.J.h1[1] - 4), z = 1 - e.st / 7, q = LK.arc(x - 24, y, 28, 40, -60, 60, 14); LK.alpha(z, () => LK.stroke(q, u => Math.sin(u * 3.14) * 4, [[1.4, P.mid], [.6, P.core]])); spray(x, e.st, 30); }
  if (e.mv && e.mv.kPower) powerFx(e); else if (e.mv) attack(e);
  if (st === 'win') winFx2(e); else if (e.awake || f.urAw > 0) awakeFx(e); }

/* ---------- the body ---------- */
{ const K = (name, o) => ({ ...POSES[name], ...(o || {}) });
  const Q = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, sp, sl = 0, hd = 0) => ({ t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, c: 0, hd, sp, sl });
  const GATHER = Q(46, 44, 74, 30, 66, 92, -10, -16, -86, -46, 6, 8), UPUP = Q(-12, 170, 176, 30, 56, 36, -4, -30, -12, 88, -20, -10), PROUD = Q(-6, 46, 84, -40, -24, 26, -2, -28, -14, 90, -14, -2);
  const SWING = Q(10, 120, 150, 60, 110, 30, -14, -30, -30, 150, 0), STAMP = Q(16, 44, 90, -34, -10, 66, -10, -34, -44, 90, -18, 6), REST = Q(-4, 62, 90, -34, -18, 22, -2, -24, -12, 90, -30, -4);
  const base = LOOK.tamer && LOOK.tamer.pose;
  const pose = (e, p) => { const f = e.f, m = e.mv; let q = p;
    if (m && m.kPower) q = LK.keys([[0, p], [9, GATHER], [27, GATHER], [32, UPUP], [46, UPUP], [58, p]], f.mf);
    else if (e.state === 'win') { q = LK.keys([[0, p], [12, SWING], [20, SWING], [34, STAMP], [52, STAMP], [70, REST], [112, REST], [120, { ...REST, t: -8, hd: -8 }], [170, REST]], e.st); }
    else if (m && e.sup) { const H = m.kHits || []; if (H.length && ((m.id === 'urLv2' && f.mf < H[1].su - 3) || (m.id === 'urLv3' && f.mf < H[0].su - 3))) q = f.mf < H[0].su - 12 ? lerpP(p, m.id === 'urLv2' ? GATHER : SWING, ss(f.mf / 10)) : K(m.id === 'urLv2' ? 'urCmdL' : 'urCmd'); }
    else if (m && !m.kPower && e.S) { const a = e.t - e.S; if (a < 0 && a > -8) q = { ...p, t: p.t - 5 * clamp((a + 8) / 5, 0, 1) }; else if (a >= 0 && a < 9) q = { ...p, t: p.t + 6 * (1 - a / 9) }; }
    f.urQ = q; return q; };
  LOOK.tamer = { mute: true, pose, bg, fx }; }
/* his power-up and win belong to him: no 'tell' shape over them, no old win dots */
{ const base = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'tamer' || f.state !== 'attack' || !f.move || !(f.move.kPower || f.move.super) || typeof TELL_ON === 'undefined') return base.apply(this, arguments); const k = TELL_ON; TELL_ON = false; try { return base.apply(this, arguments); } finally { TELL_ON = k; } }; }
{ const base = drawFighter; drawFighter = function (f) { if (!f || f.key !== 'tamer') return base.apply(this, arguments); const a = f.kSupT, w = f.kAwake; f.urAw = w; f.kSupT = 0; f.kAwake = 0; try { return base.apply(this, arguments); } finally { f.kSupT = a; f.kAwake = w; f.urAw = w; } }; }
{ const b1 = winFX; winFX = function (f) { if (f.key !== 'tamer') return b1.apply(this, arguments); }; const b2 = drawWinFX; drawWinFX = function (f) { if (f.key !== 'tamer') return b2.apply(this, arguments); }; }
/* the game's loose dots (gathering, supers) are not thrown */
{ const quiet = (mv, mine) => { const of = mv && mv.onFrame; if (of) mv.onFrame = function (f) { const n = parts.length, r = of.apply(this, arguments); if (mine(f, arguments) && parts.length > n) parts.length = n; return r; }; return mv; };
  const b = specPowerMove; specPowerMove = function () { return quiet(b.apply(this, arguments), f => f && f.key === 'tamer'); };
  const s = kuroSeq; kuroSeq = function (id, f) { const mv = s.apply(this, arguments); return f && f.key === 'tamer' && SUP[id] ? quiet(mv, () => true) : mv; }; }
/* the old rays and flat box behind his supers are not drawn (one dim of my own is enough) */
{ const base = drawSpecSuperBG; drawSpecSuperBG = function () { const held = fighters.filter(f => f.key === 'tamer' && f.kSupT > 0).map(f => [f, f.kSupT]); for (const [f] of held) f.kSupT = 0; base.apply(this, arguments); for (const [f, v] of held) f.kSupT = v; }; }
})();
