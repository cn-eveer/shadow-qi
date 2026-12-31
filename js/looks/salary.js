'use strict';
/* Tanaka, film light: PAPER, INK, RED STAMPS and CITY LIGHT. The angel tints the light white-gold, the devil dark red; wings, halo, horns stay the game's. */
(() => {
const { mix, clamp, eo, ei, ss, rnd, RAD, lerpP } = LK, TAU = Math.PI * 2;
const BASE = { halo: '#ff5a4a', deep: '#2b3452', mid: '#ecdcc8', core: '#fffaf0', acc: '#e23a30' };
const ANG = { halo: '#ffd36a', deep: '#9a6a1c', mid: '#ffe8a8', core: '#fffdf2', acc: '#ffffff' };
const DEV = { halo: '#d0121e', deep: '#2a040a', mid: '#a5141f', core: '#ffc2a8', acc: '#ff5a2a' };
const STAMP = { halo: '#ff3b2f', deep: '#7c1010', mid: '#e0322a', core: '#ffe4da', acc: '#ffd84a' };
const CITY = { halo: '#ffb347', deep: '#27314f', mid: '#ffd98a', core: '#fff7e0', acc: '#e23a30' };
const pal = f => f.taMode === 'angel' ? ANG : f.taMode === 'devil' ? DEV : BASE;
const fill = (pts, col) => { LK.path(pts, true); ctx.fillStyle = col; ctx.fill(); };
const withA = (a, fn) => { if (a <= .02) return; ctx.save(); ctx.globalAlpha *= Math.min(1, a); fn(); ctx.restore(); };
/* a flying sheet of paper: solid matter, three tones, one thin edge. tw = how much it is turned (the flutter) */
const sheet = (x, y, a, w, tw, al = 1, P = BASE) => withA(al, () => { ctx.translate(x, y); ctx.rotate(a); const h = w * .7 * (.18 + .82 * Math.abs(Math.cos(tw)));
  fill([[-w / 2, -h / 2 + 1.5], [w / 2, -h / 2], [w / 2 - 1.5, h / 2], [-w / 2 + 1, h / 2 - 1]], P === DEV ? '#d8b8b4' : '#f4efe2'); fill([[-w / 2, -h / 2 + 1.5], [w / 2, -h / 2], [w / 2 - .6, -h * .08]], P === DEV ? '#a98486' : '#c9c6c2');
  if (w > 9 && h > 4) for (let i = 0; i < 2; i++) LK.line([[-w * .32, h * (.02 + i * .24)], [w * (.24 - i * .12), h * (.04 + i * .24)]], 1, P === DEV ? '#5a1a1e' : '#6d7288'); });
/* a sheet thrown flat and fast, a blade: long tapered paper with a light behind it */
const blade = (x, y, L, dir, P, al = 1, tilt = 0) => withA(al, () => { ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(dir, 1); LT.lance(-L * 1.7, 0, -L * .2, 0, 8, P, 1, 0);
  fill([[L * .5, 0], [-L * .1, 6.5], [-L * .5, 1.5], [-L * .28, -3.5]], '#f4efe2'); fill([[L * .5, 0], [-L * .1, -1], [-L * .5, 1.5], [-L * .28, -3.5]], '#b9bac4'); LK.line([[-L * .4, 2.4], [L * .46, .2]], 1.2, P.core); });
/* an ink brush stroke under the light (matter: dark, dry tail) */
const ink = (cx, cy, rx, ry, a0, a1, W, f, al = 1) => { if (f >= 1) return; const q = LK.arc(cx, cy, rx, ry, mix(a0, a1, mix(0, .8, f)), a1, 16); withA(al * (1 - f * .6), () => { LK.stroke(q, u => W * Math.pow(u, .8) * (u > .92 ? (1 - u) / .08 : 1), [[1, '#141a30']]);
  for (const d of [1.28, 1.48]) LK.stroke(LK.arc(cx, cy, rx * d * .9, ry * d * .9, mix(a0, a1, .15 + f * .5), mix(a0, a1, .72), 10), u => 1.5 * Math.sin(u * 3.14), [[1, '#141a30']]); }); };
const hairline = (x0, x1, y, P, al) => { if (x1 - x0 < 10 || al <= .02) return; withA(al * .5, () => LK.stroke([[x0, y], [mix(x0, x1, .5), y], [x1, y]], u => .15 + .6 * u, [[1.2, P.core]])); };

/* ---------- normals and techniques ---------- */
const boxOf = e => { const f = e.f; if (f.ta2m !== e.mv) { f.ta2m = e.mv; f.ta2b = null; } const h = e.box || (e.mv && e.mv.hitbox); if (h && (e.box || !f.ta2b)) f.ta2b = h.slice(); return f.ta2b; };
const flecks = (x, y, a, n, P, sz = 11, spread = 1) => { if (a < 0 || a > 16) return; for (let i = 0; i < n; i++) { const an = (rnd(i + 3) - .35) * 2.2 * spread, v = 4 + rnd(i + 9) * 4; sheet(x + Math.cos(an) * v * a * .9, y + Math.sin(an) * v * a * .7 - a * a * .12, a * (i % 2 ? .25 : -.3) + i, sz * (.8 + rnd(i) * .5), a * .5 + i, 1 - clamp((a - 8) / 8, 0, 1), P); } };
/* per blow: [shape, size, width, arc] */
const CUT = { 'Business Card Jab': ['lance', .72, 15], 'Shin Kick': ['cres', .8, 20, [-150, -12]], 'Briefcase Swing': ['cres', 1.15, 34, [52, -26]], 'Rush Shove': ['lance', 1.2, 46], 'Pen Stab': ['lance', .7, 11], 'Stapler Smack': ['cres', .7, 18, [60, -40]],
  'Overtime Uppercut': ['cres', 1.05, 28, [-70, 44]], 'Briefcase Trip': ['cres', 1.05, 28, [-160, -16]], 'Necktie Flick': ['cres', .8, 16, [-40, 60]], 'Briefcase Bump': ['lance', .9, 34], 'Hip Check': ['cres', .9, 26, [120, -10]], 'Panic Shove': ['lance', 1.3, 50],
  'Promotion Uppercut': ['cres', 1.2, 36, [-80, 84]], 'Deadline Dash': ['lance', 1.25, 40], 'Heel Stomp': ['cres', .8, 22, [80, -70]], 'Briefcase Sweep': ['cres', 1.15, 32, [-170, -20]],
  'Feather Flick': ['lance', .7, 13], 'Claw Swipe': ['cres', .75, 18, [40, -40]], 'Halo Swing': ['cres', .9, 24, [50, -26]], 'Hell Hook': ['cres', .95, 26, [50, -30]], 'Pilgrim Step': ['cres', .8, 18, [-140, -14]], 'Wing Gust': ['lance', 1, 34],
  'Quill Prick': ['lance', .7, 11], 'Rising Halo': ['cres', 1, 24, [-70, 45]], 'Sandal Sweep': ['cres', .9, 22, [-160, -20]], 'Wing Sweep': ['cres', 1.1, 28, [-170, -20]], 'Horn Charge': ['lance', 1.1, 36], 'Fork Jab': ['lance', .75, 13], 'Pitchfork Rise': ['cres', 1.05, 24, [-70, 45]], 'Cloven Stomp': ['cres', .8, 22, [70, -70]], 'Air Briefcase Drop': ['cres', 1, 28, [40, -60]] };
const HEAVY = /Swing|Uppercut|Sweep|Trip|Panic|Smash|Drop|Plunge|Maul|Geyser|Lunge|Holy|Wing/;
function normal(e, P) { const l = e.label, m = e.mv, tech = !m.normal && !m.inString, c = CUT[l], B_ = boxOf(e);
  const o = { s: c && c[0], k: c ? c[1] : tech ? 1.25 : 1, W: c ? c[2] : 28, R: tech ? 40 : 32, len: c && c[0] === 'lance' ? (/Jab|Stab|Flick|Prick/.test(l) ? 46 : 80) : 130, ext: 18 }; if (c && c[3]) o.arc = c[3];
  if (e.f.taMode && (!c || c[0] === 'lance')) { const J = e.J; o.len = clamp(Math.max(J.h1[0], J.h2[0]) - J.sh[0] + 4, 24, 46); o.W *= .72; } // (possessed: the light starts at the hand, in front of the shoulder)
  const R = LT.strike(e, P, o); if (!R || R.B.a <= 0) return; const B = R.B, q = R.p, f = R.f;
  if (/Sweep|Trip/.test(l) && R.L.piv) { const piv = R.L.piv, r = Math.hypot(q[0] - piv[0], q[1] - piv[1]) + 2, a = Math.atan2(q[1] - piv[1], q[0] - piv[0]) / RAD, arc = o.arc || [a + 105, a]; ink(piv[0], piv[1], r * .82, r * .82, arc[0], arc[1], 7 * o.k, clamp((B.a - 4) / 9, 0, 1)); }
  const hx = Math.min(q[0] + 30, Math.max(q[0] + 8, e.dist - 14));
  if (e.hit > 0) flecks(hx, q[1], e.hit - 1, e.hitKind === 'block' ? 2 : tech || HEAVY.test(l) ? 5 : 3, P, 10);
  else if (B.a > 0 && f < 1 && HEAVY.test(l)) for (let i = 0; i < 2; i++) sheet(q[0] - 8 - B.a * (3 + i * 2), q[1] + 14 - i * 26 - B.a, B.a * .3 + i, 10, B.a * .4, 1 - f, P); }
function technique(e, P, l) { const f = e.f, m = e.mv, a = e.t - e.S, out = e.t - e.end, B_ = boxOf(e), J = e.J, q = clamp(out / 9, 0, 1), live = e.t >= e.S - 2;
  const hx = () => Math.max(24, Math.min(e.dist - 8, (B_ ? B_[1] : 100) - 6)), by = () => B_ ? e.y + (B_[2] + B_[3]) / 2 : e.y + 90;
  const burst = (x, y, R, dir, seed, n = 5) => { if (e.hit > 0) { LT.burst(x, y, R * (e.hitKind === 'block' ? .55 : 1), P, e.hit - 1, dir, seed); flecks(x, y, e.hit - 1, n, P, 12); } };
  if (l === 'Paper Cut Dash') { const h = J.h1; if (!live) { LT.glint(h[0] + 8, h[1], 13, P, clamp((a + 9) / 7, 0, 1)); if (e.t > 3) { LT.rush(e, P, e.y + 30, e.y + 100, 90); for (let i = 0; i < 3; i++) sheet(-30 - i * 26, 40 + rnd(i) * 70 + Math.sin(e.t * .5 + i) * 6, i + e.t * .2, 12, e.t * .4 + i, .9, P); } return true; }
      if (q < 1) { const x1 = Math.max(h[0] + 46, hx() + 14); LT.lance(h[0] - 8, h[1], x1, h[1], 24, P, clamp((a + 3) / 3, 0, 1), q); withA(1 - q, () => { fill([[h[0] - 4, h[1] - 4], [x1, h[1] + 1], [h[0] + 14, h[1] + 8]], '#f4efe2'); LK.line([[h[0] - 4, h[1] - 4], [x1, h[1] + 1]], 1.6, P.acc); }); }
      burst(hx(), by(), 40, 25, 3); return true; }
  if (l === 'Briefcase Smash') { const h = J.h1; if (!live) { LT.glint(h[0], h[1], 18, P, e.wind); if (f.y > 6) for (let i = 0; i < 3; i++) sheet(h[0] - 20 - i * 14, h[1] - i * 20 + 20, i + e.t * .3, 11, e.t * .35 + i, .9, P); return true; }
      const x = hx() - 10, k = clamp((a + 3) / 3, 0, 1); ink(10, e.y + 70, 66, 70, 110, -38, 10, q, k); LT.cres(10, e.y + 70, 80, 84, 112, -46, 40, P, k, q); if (f.y <= 6) { if (f.ta2sm !== m) { f.ta2sm = m; f.ta2st = e.t; } LT.floor(x, 80, P, e.t - f.ta2st, 7); flecks(x, 24, e.t - f.ta2st, 7, P, 13, 1.6); } burst(hx(), by(), 46, -40, 5); return true; }
  if (l === 'Wet Floor Slide') { if (e.t < 3) return true; const k = clamp((e.t - 2) / 5, 0, 1), o = clamp(1 - out / 10, 0, 1), foot = Math.max(J.f1[0], J.f2[0]), W = { halo: '#3aa8ff', deep: '#1c4a8a', mid: '#9fd8ff', core: '#f4fcff' };
      withA(o, () => { LT.lance(-110, 5, foot + 22, 5, 11, W, k, 0); for (let i = 0; i < 4; i++) { const x = foot - i * 26, s = (e.t * 3 + i * 7) % 12; LT.spike(x, 6, 1.9 + i * .15, s, s + 13, 3, W.mid); } });
      if (live && q < 1) LT.cres(foot - 34, 26, 58, 34, -150, -4, 18, P, clamp((a + 3) / 3, 0, 1), q); burst(hx(), 24, 36, 40, 2, 4); return true; }
  if (l === 'Rush Hour Kick') { if (!live) { if (e.t > 3) LT.rush(e, CITY, e.y + 20, e.y + 100, 110); return true; }
      const ft = J.f1[0] > J.f2[0] ? J.f1 : J.f2, y = ft[1], x = ft[0] + 8, k = clamp((a + 3) / 3, 0, 1); if (q < 1) { LT.lance(x - 96, y, x + 26, y, 30, CITY, k, q); withA((1 - q) * k, () => { for (let i = 0; i < 3; i++) fill([[x - 40 - i * 24, y + 3], [x - 26 - i * 24, y + 3], [x - 28 - i * 24, y + 12 - i], [x - 42 - i * 24, y + 12 - i]], '#fff1b8'); }); }
      burst(hx(), by(), 48, -10, 4); return true; }
  if (l === 'Dogeza Uppercut') { const h = J.h1; if (!live) { if (e.t < 14) { withA(clamp(e.t / 5, 0, 1), () => { for (let i = 0; i < 2; i++) sheet(20 + i * 18, 30 - ((e.t + i * 6) % 14), i, 9, e.t * .4, .8, P); }); } LT.glint(h[0], h[1], 14, P, clamp((a + 9) / 7, 0, 1)); return true; }
      const k = clamp((a + 3) / 3, 0, 1); ink(8, e.y + 76, 52, 74, -74, 74, 9, q, k); LT.cres(8, e.y + 76, 68, 90, -76, 86, 36, P, k, q); for (let i = 0; i < 4; i++) if (a >= 0 && q < 1) sheet(40 + i * 12, e.y + 50 + a * (7 + i * 2) + i * 18, i + a * .25, 12, a * .4 + i, 1 - q, P); burst(hx(), by() + 20, 44, 75, 6); return true; }
  if (l === 'Briefcase Meteor' || l === 'Express Dive') { const dive = l === 'Express Dive', h = dive ? (J.f1[0] > J.f2[0] ? J.f1 : J.f2) : J.h1; if (!live) { LT.glint(h[0] + 6, h[1], 15, dive ? CITY : P, clamp((a + 9) / 7, 0, 1)); return true; }
      const C = dive ? CITY : P, x = h[0] + 8, y = h[1] - 4; if (q < 1 && f.y > 0) { LT.lance(x - (dive ? 34 : 26), y + (dive ? 30 : 92), x + 14, y - 12, 24, C, clamp((a + 3) / 3, 0, 1), q); for (let i = 0; i < 3; i++) sheet(x - 34 - i * 14, y + 56 + i * 24, i + e.t * .3, 11, e.t * .4 + i, 1 - q, P); }
      if (f.y <= 0) { if (f.ta2sm !== m) { f.ta2sm = m; f.ta2st = e.t; } LT.floor(x, 76, C, e.t - f.ta2st, 7); flecks(x, 24, e.t - f.ta2st, 6, P, 12, 1.6); } burst(hx(), Math.max(30, by() - 20), 46, -60, 9); return true; }
  if (l === 'Rush Hour Charge' || m.kTackle) { const k = e.t < e.S ? ss((e.t - 2) / Math.max(1, e.S - 4)) : clamp(1 - out / 10, 0, 1); if (k <= 0) return true; const x = J.sh[0] + 22, y = J.sh[1]; withA(k, () => { LT.rush(e, CITY, 14, 110, 130); LT.cres(x - 40, y - 12, 54, 44, 50, -66, 28, P, 1, e.t < e.S ? .35 : q); LT.orbL(x + 16, y, 26, CITY.halo, .6); }); if (e.t > 6) for (let i = 0; i < 3; i++) sheet(-24 - ((e.t * 9 + i * 41) % 110), 30 + i * 34, i + e.t * .2, 11, e.t * .3 + i, k, P); burst(hx(), by(), 46, -5, 8); return true; }
  if (m.id === 'taAngelCall' || m.id === 'taDevilCall' || /Angel Possession|Devil Possession|Call/.test(l)) { const A = m.id !== 'taDevilCall' && !/Devil/.test(l), Q = A ? ANG : DEV, k = clamp(e.t / 6, 0, 1) * clamp((e.S + e.ac + 12 - e.t) / 10, 0, 1); if (k <= 0) return true;
      withA(k, () => { if (A) { LT.lance(-6, 250, -6, 8, 34, Q, 1, 0); for (let i = 0; i < 5; i++) LT.spike(-34 + i * 15, 40 + ((i * 47 - e.t * 4) % 150 + 150) % 150, -1.57, 0, 16, 2.4, Q.core); } else { LT.lance(-10, 0, -10, 190, 44, Q, 1, 0); for (let i = 0; i < 5; i++) LT.spike(-38 + i * 15, ((i * 47 + e.t * 6) % 140), 1.57, 0, 22, 3.2, i % 2 ? Q.core : Q.acc); } LT.floor(-6, 46, Q, 3 + (e.t % 3), 4); }); return true; }
  if (/Parry|Rebuttal|Rush$|Bow|Halo Rush/.test(l) && !(m.hitbox && live && /Rush$/.test(l))) { const x = Math.max(30, J.h1[0] + 8), y = J.sh[1] - 6, k = clamp((e.t - 3) / 5, 0, 1) * clamp((e.end + 6 - e.t) / 8, 0, 1); if (k > 0) withA(k, () => { for (let i = 0; i < 4; i++) { const u = i / 3 - .5; sheet(x + 14 - u * u * 34, y + u * 80 + Math.sin(e.t * .3 + i) * 2, u * -.5 + 1.57, 24, .25 * Math.sin(e.t * .25 + i), 1, P); } LT.lance(x + 24, y - 48, x + 24, y + 48, 7, P, 1, 0); }); burst(x + 30, y, 40, 0, 6); return true; }
  return false; }
/* the shots are real objects: a light tail behind each */
function shots(e) { if (typeof projectiles === 'undefined') return; for (const p of projectiles) { if (p.owner !== e.f || (p.kind !== 'card' && p.kind !== 'stapler')) continue; const x = (p.x - e.f.x) * e.d, y = p.y, vx = (p.vx || 0) * e.d, vy = p.vy || 0, L = Math.hypot(vx, vy) || 1; LT.lance(x - vx / L * 70, y - vy / L * 70, x + vx / L * 8, y + vy / L * 8, p.kind === 'card' ? 13 : 17, pal(e.f), 1, 0); } }

/* ---------- the supers ---------- */
const nowHit = (H, mf) => { let j = -1; for (let i = 0; i < H.length; i++) if (mf >= H[i].su - 1) j = i; return j; };
const missed = e => !!(e.sr && e.sr.miss), guarded = e => e.hitKind === 'block';
const tgt = e => missed(e) ? e.sr.px : e.sr && !e.sr.got && e.sr.a === 'step' ? e.sr.x : e.dist;
const pop = (e, x, y, R, P, dir, seed) => { if (missed(e) || !(e.hit > 0)) return; LT.burst(x, y, R * (guarded(e) ? .55 : 1), P, e.hit - 1, dir, seed); };
const FACE = 120;
/* Lv2, Paperwork Avalanche: the stack goes up behind him, then sheets fly flat at face height like blades */
function stack(e, H, mf) { const last = H[H.length - 1].su, k = eo((mf - 2) / 30), o = clamp(1 - (mf - last - 6) / 16, 0, 1), used = clamp((mf - H[0].su) / Math.max(1, last - H[0].su), 0, 1), n = Math.round(24 * k * (1 - used * .75));
  if (o <= .02 || !n) return; const row = []; for (let i = 0; i < n; i++) { const u = i / 24; row.push([-64 + Math.sin(i * .5 + e.fr * .05) * 14 * u + (rnd(i) - .5) * 16, 6 + i * 9.6]); }
  withA(o * .55, () => { for (const [col, odd] of [['#8d93a8', 1], ['#a9adbd', 0]]) { ctx.fillStyle = col; ctx.beginPath(); row.forEach(([x, y], i) => { if ((i % 3 ? 1 : 0) !== odd) return; ctx.moveTo(x - 34, y); ctx.lineTo(x + 34, y + 1); ctx.lineTo(x + 33, y + 7); ctx.lineTo(x - 33, y + 6); ctx.closePath(); }); ctx.fill(); }
    ctx.strokeStyle = '#d9d6cc'; ctx.lineWidth = 1.2; ctx.beginPath(); for (const [x, y] of row) { ctx.moveTo(x - 34, y + 6.5); ctx.lineTo(x + 34, y + 7.5); } ctx.stroke(); }); }
function paperFx(e, H, mf) { const P = pal(e.f), j = nowHit(H, mf), n = H.length, T = Math.max(70, tgt(e)), reach = Math.max(T + 30, 120), al = missed(e) ? .6 : 1;
  if (j < 0) { if (mf > 12) { const k = clamp((mf - 12) / Math.max(1, H[0].su - 14), 0, 1); hairline(24, mix(40, reach + 40, k), FACE, P, k); LT.glint(e.J.h1[0], e.J.h1[1], 16, P, k); }
    for (let i = 0; i < 4; i++) { const k = clamp((mf - 4 - i * 3) / 18, 0, 1); if (mf > 4 + i * 3) sheet(mix(e.J.h1[0], -30 - i * 14, k), mix(e.J.h1[1], 190 + i * 22, eo(k)), i + mf * .12, 13, mf * .2 + i, .95, P); } return; }
  withA(al, () => { ctx.beginPath(); ctx.rect(36, -20, 2000, 500); ctx.clip(); for (let i = Math.max(0, j - 1); i <= j; i++) { const a = mf - H[i].su + 1, end = i === n - 1; if (a > 11) continue;
      if (end) { const k = clamp(a / 3, 0, 1), f = clamp((a - 7) / 10, 0, 1); for (let s = 0; s < 5; s++) blade(mix(30, reach + 6, k) - Math.abs(s - 2) * 30 + a * 5, FACE + (s - 2) * 11, 84 - Math.abs(s - 2) * 16, 1, s % 2 ? STAMP : P, 1 - f, (s - 2) * -.03); LT.lance(40, FACE, reach + 50, FACE, 44, P, k, f); continue; }
      const dy = [0, 12, -9, 7, -12][i % 5]; for (let s = 0; s < 3; s++) { const x = mix(70, reach, clamp((a + 1) / 2.4, 0, 1)) + Math.max(0, a - 2) * (13 + s * 3) - s * 40; blade(x, FACE + dy + (s - 1) * 10, 52 - s * 8, 1, P, 1 - clamp((a - 5) / 6, 0, 1), (rnd(i * 3 + s) - .5) * .14); } } });
  const a = mf - H[j].su, end = j === n - 1; pop(e, Math.min(reach - 10, T - 8), FACE - 6, end ? 58 : 26, end ? STAMP : P, j % 2 ? 20 : -20, j * 5);
  if (e.hit > 0 && !missed(e)) flecks(Math.min(reach, T), FACE, e.hit - 1, end ? 10 : 2, P, end ? 15 : 11, 1.8); }
/* Lv3, Rush Hour Express: a commuter train runs along the floor from a tunnel of dark just behind him, low headlights first */
const train = (nose, tail, e, al, fr) => { if (nose - tail < 30) return; withA(al, () => { const top = 118, CW = 168;
  ctx.beginPath(); ctx.rect(tail, -20, nose - tail + 140, 200); ctx.clip();
  for (let i = 0; i < 6; i++) { const x1 = nose - i * (CW + 6), x0 = x1 - CW; if (x1 < tail) break; const head = i === 0;
    fill(head ? [[x0, 16], [x1 - 6, 16], [x1 + 8, 34], [x1 - 4, 62], [x1 - 52, top], [x0, top]] : [[x0, 16], [x1, 16], [x1, top], [x0, top]], '#1b2440'); fill([[x0, top - 9], [head ? x1 - 46 : x1, top - 9], [head ? x1 - 52 : x1, top], [x0, top]], '#3b476a'); fill([[x0, 44], [head ? x1 - 2 : x1, 44], [head ? x1 - 4 : x1, 53], [x0, 53]], '#9c2b28');
    for (let j = 0; j < (head ? 3 : 4); j++) { const wx = x0 + 10 + j * 39; fill([[wx, 62], [wx + 29, 62], [wx + 29, 96], [wx, 96]], '#e8c57c'); LK.disc(wx + 9 + (j * 7 + i * 5) % 10, 74, 6, '#4a3a3a'); fill([[wx + 2 + (j * 7 + i * 5) % 10, 62], [wx + 16 + (j * 7 + i * 5) % 10, 62], [wx + 14 + (j * 7 + i * 5) % 10, 70], [wx + 4 + (j * 7 + i * 5) % 10, 70]], '#4a3a3a'); }
    if (head) fill([[x1 - 46, 96], [x1 - 24, 68], [x1 - 34, 62], [x1 - 58, 96]], '#bfe0f0');
    for (const wx of [x0 + 26, x0 + 52, x1 - 52, x1 - 26]) { LK.disc(wx, 11, 10, '#0b0d18'); LK.disc(wx, 11, 3.5, '#77809c'); }
    LK.line([[x0, top], [head ? x1 - 52 : x1, top]], 1.6, '#aab8e0'); } }); };
function expressBg(e, H, mf) { const n = H.length, S0 = H[0].su, last = H[n - 1].su, T = Math.max(90, tgt(e)), out = clamp(1 - (mf - last - 8) / 14, 0, 1), al = missed(e) ? .6 : 1;
  if (mf < S0 - 3 || out <= 0) return; const k = clamp((mf - (S0 - 3)) / 4, 0, 1), run = clamp((mf - S0) / Math.max(1, last - S0), 0, 1), j = nowHit(H, mf);
  const nose = mf < S0 + 1 ? mix(-30, T + 26, ei(k)) : T + 26 + run * (e.sr && e.sr.far ? 60 : 150) + (j >= 0 ? 16 * clamp(1 - (mf - H[j].su + 1) / 4, 0, 1) : 0) + (mf > last && !(e.sr && e.sr.far) ? (mf - last) * 40 : 0), tail = mf > last + 6 ? -40 + (mf - last - 6) * 45 : -40;
  train(nose, tail, e, al * out, e.fr);
  withA(al * out, () => { LT.orbL(-40, 60, 70, pal(e.f) === ANG ? ANG.halo : DEV.halo, .55); for (let i = 0; i < 5; i++) { const x = tail + ((e.fr * 43 + i * 97) % Math.max(60, nose - tail)); LK.stroke([[x - 70, 2], [x - 30, 2], [x, 2]], u => 1.6 * Math.sin(u * 3.14), [[1, CITY.core]]); } }); }
function expressFx(e, H, mf) { const n = H.length, S0 = H[0].su, last = H[n - 1].su, T = Math.max(90, tgt(e)), j = nowHit(H, mf), al = missed(e) ? .6 : 1;
  if (mf < S0 - 3) { const k = clamp((mf - 8) / Math.max(1, S0 - 16), 0, 1); if (mf > 8) { withA(.55, () => LK.stroke([[-30, 3], [mix(0, T, k) * .5, 4], [mix(20, T + 90, k), 3]], u => .3 + 2.8 * u * (u > .9 ? (1 - u) * 10 : 1), [[1, CITY.mid], [.35, CITY.core]])); const X = mix(-330, -105, ei(k)); for (let i = 0; i < 2; i++) LT.orbL(X + i * 15, 30 + i * 3, 4 + 7 * k, CITY.core, k); } /* two far headlights, coming */ return; }
  const k = clamp((mf - (S0 - 3)) / 4, 0, 1), run = clamp((mf - S0) / Math.max(1, last - S0), 0, 1), nose = mf < S0 + 1 ? mix(-30, T + 26, ei(k)) : T + 26 + run * (e.sr && e.sr.far ? 60 : 150), out = clamp(1 - (mf - last - 4) / 12, 0, 1);
  withA(al * out, () => { LT.orbL(nose + 4, 34, 34, CITY.core, .9); LT.lance(nose, 30, nose + 190, 14, 26, CITY, 1, 0); LK.disc(nose - 2, 32, 4.5, '#ffffff'); });
  if (j < 0) return; const end = j === n - 1; pop(e, Math.min(T - 6, nose), end ? 74 : 34 + (j % 3) * 18, end ? 66 : 30, CITY, end ? -20 : j % 2 ? 30 : -10, j * 3);
  if (end) { const a = mf - H[j].su; if (a >= 0 && a < 12) withA(al, () => LT.cres(T - 80, 62, 110, 84, 80, -60, 36, CITY, clamp((a + 2) / 3, 0, 1), clamp((a - 4) / 8, 0, 1))); LT.floor(T, 120, CITY, a, 11); if (!missed(e) && e.hit > 0) flecks(T, 80, e.hit - 1, 10, pal(e.f), 14, 1.8); }
  else if (e.hit > 0 && !missed(e)) flecks(Math.min(T, nose), 46, e.hit - 1, 2, pal(e.f), 11, 1.4); }
/* air Lv2, Stamp of Approval: a great red stamp hammers the mark; the last leaves the round seal on the floor */
const markX = e => (e.sr && !e.sr.got && !e.sr.miss ? e.sr.x : tgt(e)) - (e.f.animDX || 0) * e.d;
const crown = e => { if (missed(e) || (e.sr && !e.sr.got)) return null; const o = e.o, J = o.lkJ || lkJ(o, o.pose, o.hipUp); return clamp(J.head[1] + 13 * (o.ch.scale || 1), 40, 190); };
const stampBody = (x, y, s, al) => withA(al, () => { ctx.translate(x, y); ctx.scale(s, s);
  fill([[-50, 0], [50, 0], [52, 5], [52, 16], [-52, 16], [-52, 5]], '#8e1512'); fill([[-52, 9], [-10, 9], [-10, 16], [-52, 16]], '#c22a22'); LK.line([[-48, .8], [48, .8]], 2, '#ff6a55');
  LK.blob([[-44, 16], [44, 16], [40, 30], [16, 36], [-16, 36], [-40, 30]], '#5b2e1c'); LK.blob([[-42, 17], [-6, 18], [-12, 33], [-38, 28]], '#8a4a2a');
  fill([[-13, 33], [13, 33], [9, 60], [-9, 60]], '#5b2e1c'); fill([[-12, 34], [-3, 34], [-3, 60], [-8, 60]], '#a35d36'); LK.ell(0, 68, 21, 16, '#4a2416'); LK.ell(-4, 70, 15, 11, '#8a4a2a'); LK.ell(-8, 74, 6, 4, '#d69362'); });
const seal = (x, r, al, k) => withA(al, () => { ctx.translate(x, 4); ctx.scale(1, .2); LT.orbL(0, 0, r * 1.5, STAMP.halo, .55); const q = LK.arc(0, 0, r, r, 100, 100 + 356 * k, 40); LK.stroke(q, u => 5.5 * (.6 + .4 * Math.sin(u * 17) * Math.sin(u * 5)), [[1, '#e0322a']]); LK.stroke(LK.arc(0, 0, r * .76, r * .76, 80, 430, 36), u => 2, [[1, '#e0322a']]);
  for (const [a, b, c, d, w] of [[-.45, .3, .45, .36, 7], [-.1, .48, -.04, -.5, 7], [-.5, -.1, -.14, -.18, 6], [.12, .06, .5, -.12, 7], [.3, -.14, .22, -.46, 6], [-.42, -.42, .48, -.5, 6]]) LK.stroke([[a * r, b * r], [(a + c) / 2 * r, (b + d) / 2 * r + 2], [c * r, d * r]], u => w * (1 - u * .6), [[1, '#e0322a']]); });
function stampBg(e, H, mf) { const n = H.length, X = markX(e), last = H[n - 1].su - 1, k = clamp(mf / Math.max(1, H[0].su - 4), 0, 1), fade = clamp(1 - (mf - last - 24) / 14, 0, 1); if (mf <= 2) return;
  withA(k * fade, () => { ctx.translate(X, 3); ctx.fillStyle = 'rgba(255,238,214,.34)'; ctx.beginPath(); ctx.ellipse(0, 0, 62, 7, 0, 0, TAU); ctx.fill(); LK.stroke(LK.arc(0, 0, 62, 7, 186, 354, 20), u => .3 + 1.1 * Math.sin(u * 3.14), [[1, '#fff6e6']]); });
  if (mf >= last) seal(X, 72 * mix(1.25, 1, eo((mf - last) / 4)), fade * (missed(e) ? .6 : 1), 1); else if (mf >= H[0].su - 1) seal(X, 52, .4, clamp(nowHit(H, mf) / (n - 1) + .1, 0, 1)); }
function stampFx(e, H, mf) { const n = H.length, X = markX(e), j = nowHit(H, mf), al = missed(e) ? .6 : 1, P = STAMP, last = H[n - 1].su - 1;
  const low = crown(e), base = low == null ? 8 : low, hi = 236;
  if (mf < H[0].su - 3) return;
  if (mf < H[0].su - 1) { const k = clamp((mf - H[0].su + 4) / 3, 0, 1); stampBody(X, mix(hi, base + 40, k), 1, k * al); return; }
  if (j < 0) return;
  if (j === n - 1) { const a = mf - H[j].su + 1, o = clamp(1 - (a - 14) / 10, 0, 1), y = a < 2 ? mix(150, low == null ? 4 : base - 6, a / 2) : mix(low == null ? 4 : base - 6, (low == null ? 4 : base - 6) + 46, ss((a - 9) / 12));
    if (a < 6) withA(al * (1 - a / 6), () => LT.lance(X, y + 170, X, y + 40, 46, P, 1, 0, { blunt: true })); stampBody(X, y, 1.5, o * al); if (a >= 0 && a < 14) LT.floor(X, 130, P, a, 9); pop(e, X, base, 62, P, -90, 9); if (e.hit > 0 && !missed(e)) flecks(X, base, e.hit - 1, 10, pal(e.f), 14, 2); return; }
  const gap = Math.max(4, H[j + 1].su - H[j].su), a = mf - H[j].su + 1, lift = a < 1 ? 0 : Math.sin(clamp(a / gap, 0, 1) * Math.PI), y = base + 2 + lift * (j === n - 2 ? 80 : 46);
  if (a <= 2) withA(al * .55 * (1 - a / 3), () => LT.lance(X, y + 105, X, y + 40, 26, P, 1, 0, { blunt: true })); stampBody(X, y, 1, al);
  if (a < 6) withA(al * (1 - a / 6), () => { for (const d of [-1, 1]) LK.stroke([[X + d * 52, y], [X + d * (66 + a * 6), y + 3], [X + d * (80 + a * 8), y + 9]], u => 3.4 * (1 - u), [[1, P.mid], [.4, P.core]]); });
  pop(e, X, base, 28, P, j % 2 ? -60 : -120, j * 7); if (e.hit > 0 && !missed(e)) flecks(X, base, e.hit - 1, 2, pal(e.f), 10, 2); }
/* air Lv3, Red-Eye Flight: a night passenger plane passes at face height, blow by blow; then it takes off with a sonic wave */
const plane = (x, y, rot, fr, al, hot) => withA(al, () => { ctx.translate(x, y); ctx.rotate(rot); // x = nose
  fill([[-204, 8], [-240, 56], [-216, 56], [-168, 12]], '#232d4e'); LK.line([[-240, 56], [-216, 56]], 2, '#aab8e0'); fill([[-240, 56], [-226, 56], [-196, 30], [-212, 30]], '#9c2b28');
  LK.blob([[-214, -4], [-170, -17], [-30, -18], [-6, -12], [2, -2], [-12, 9], [-40, 16], [-170, 16], [-212, 9]], '#2a3660'); LK.stroke([[-200, 11], [-100, 16], [-28, 14]], u => 1.6, [[1, '#aab8e0']]); LK.line([[-200, -9], [-26, -10]], 3, '#9c2b28');
  for (let i = 0; i < 13; i++) { const wx = -172 + i * 11.4; fill([[wx, -2], [wx + 6, -2], [wx + 6, 6], [wx, 6]], '#ffe3a0'); } fill([[-26, 2], [-10, 3], [-14, 10], [-28, 9]], '#bfe0f0');
  fill([[-92, -10], [-58, -12], [-126, -46], [-146, -44]], '#1b2440'); LK.line([[-92, -10], [-146, -44]], 1.4, '#8393c4');
  for (const [ex, ey] of [[-108, -30], [-78, -22]]) { LK.ell(ex, ey, 19, 8, '#3b476a'); LK.ell(ex + 16, ey, 3.5, 7, '#0b0d18'); LT.lance(ex - 70 - hot * 46, ey, ex - 16, ey, 8 + hot * 7, CITY, 1, 0); }
  LT.orbL(-240, 58, 7 + 3 * (fr % 20 < 4), '#ff3b2f', .9); LT.orbL(-142, -46, 6, fr % 20 > 14 ? '#7fffd4' : '#2a6a5a', .9); });
function planeAt(e, H, mf) { const n = H.length, S0 = H[0].su, last = H[n - 1].su, T = Math.max(90, tgt(e)), run = clamp((mf - S0) / Math.max(1, last - S0), 0, 1), j = nowHit(H, mf), kick = j >= 0 ? clamp(1 - (mf - H[j].su + 1) / 4, 0, 1) : 0;
  if (mf < S0 + 1) { const k = clamp((mf - (S0 - 3)) / 4, 0, 1); return [mix(-20, T + 20, k * k), FACE + 8, 0, kick]; }
  if (mf < last) return [T + 20 + run * 150 + kick * 14, FACE + 8 + Math.sin(mf * .12) * 3, 0, kick];
  const a = mf - last; return [T + 170 + a * a * .9, FACE + 8 + a * a * .42, clamp(a * .035, 0, .42), 1]; }
function planeBg(e, H, mf) { const S0 = H[0].su, last = H[H.length - 1].su; if (mf < S0 - 3 || mf > last + 22) return; const [x, y, r, hot] = planeAt(e, H, mf); plane(x, y, r, e.fr, (missed(e) ? .6 : 1) * clamp(1 - (mf - last - 12) / 10, 0, 1), hot); }
function planeFx(e, H, mf) { const n = H.length, S0 = H[0].su, last = H[n - 1].su, T = Math.max(90, tgt(e)), j = nowHit(H, mf), al = missed(e) ? .6 : 1;
  if (mf < S0 - 3) { const k = clamp((mf - 12) / Math.max(1, S0 - 20), 0, 1); if (mf > 12) { hairline(-30, mix(10, T + 100, k), FACE, CITY, k); LT.glint(e.J.h1[0], e.J.h1[1], 14, CITY, k); LT.orbL(-44, FACE, 8 + 8 * k, '#ff3b2f', k * (e.fr % 16 < 8 ? 1 : .4)); } return; }
  const [x, y] = planeAt(e, H, mf); if (mf < last) withA(al, () => LT.lance(x - 60, FACE, x + 60, FACE, 12, CITY, 1, .15));
  if (j < 0) return; const end = j === n - 1, a = mf - H[j].su;
  if (!end) { if (a >= -1 && a < 8) withA(al, () => LT.cres(T - 58, FACE, 66, 30, 68, -52, 18, CITY, clamp((a + 2) / 3, 0, 1), clamp((a - 2) / 6, 0, 1))); pop(e, T - 8, FACE - 4, 27, CITY, j % 2 ? 24 : -24, j * 5); }
  else { if (a >= -1 && a < 18) withA(al, () => { const g = eo((a + 2) / 6), f = clamp((a - 5) / 12, 0, 1); for (const [dx, s, W] of [[0, 1, 30], [-46, .7, 20], [-84, .48, 13]]) LT.cres(T + dx - 40 * s, FACE, (38 + 52 * g) * s, (60 + 76 * g) * s, 74, -74, W * s + 6, CITY, 1, f); LT.lance(T - 60, FACE, T + 210, FACE + 70, 44, CITY, g, f); }); pop(e, T - 6, FACE - 4, 62, CITY, 20, 3); }
  if (e.hit > 0 && !missed(e)) flecks(T, FACE, e.hit - 1, end ? 9 : 2, pal(e.f), end ? 14 : 10, 1.8); }

const SUP = { taPaper: [stack, paperFx], taExpress: [expressBg, expressFx], taLv2Air: [stampBg, stampFx], taLv3Air: [planeBg, planeFx] };
const supOf = m => m.taForm && SUP[m.id + '_' + m.taForm] || SUP[m.id];
function bg(e) { const m = e.mv; if (!m || !e.sup || !SUP[m.id]) return; const H = m.kHits || []; if (!H.length) return; const mf = e.f.mf; LT.dim(.3 * clamp(mf / 8, 0, 1) * clamp((m.startup + m.active + m.recovery - mf) / 14, 0, 1));
  ctx.save(); ctx.translate(0, 0); supOf(m)[0](e, H, mf); ctx.restore();
  if (m.id === 'taExpress' && nowHit(H, mf) === H.length - 1) { const a = mf - H[H.length - 1].su; if (a >= 0 && a < 3 && !missed(e)) LT.card(e, Math.max(90, tgt(e)), 80); }
  if (m.id === 'taLv3Air' && nowHit(H, mf) === H.length - 1) { const a = mf - H[H.length - 1].su; if (a >= 0 && a < 3 && !missed(e)) LT.card(e, Math.max(90, tgt(e)), FACE); } }

/* the spirit comes in: a shaft of gold from above, or dark red ink licking up from the floor; behind nothing, over no face (it stands at his back) */
const call = (a, A) => { if (a < 0 || a > 22) return; const Q = A ? ANG : DEV, f = clamp((a - 7) / 15, 0, 1), g = eo((a + 1) / 5); if (A) LT.lance(-30, 260, -30, 260 - 250 * g, 26, Q, 1, f); else LT.lance(-32, 0, -32, 200 * g, 34, Q, 1, f); LT.floor(-12, 60, Q, a * .7, 4);
  withA(1 - f, () => { for (let i = 0; i < 6; i++) { const y = A ? 190 - ((i * 37 + a * 6) % 180) : (i * 37 + a * 8) % 180; LT.spike(-52 + i * 9 - (i > 2 ? 0 : 8), y, A ? -1.57 : 1.57, 0, 16, 2.6, i % 2 ? Q.core : Q.acc); } }); };
/* ---------- power-up (Overtime) and what stays while it lasts ---------- */
function power(e) { const t = e.f.mf, J = e.J, h = [J.head[0] + 16, J.head[1] - 16];
  if (t < 46) { const k = clamp(t / 40, 0, 1); for (let i = 0; i < 7; i++) { const u = ((t * .05 + i / 7) % 1), an = i * 2.4 + .6, r = 120 * (1 - u) + 14, x = h[0] + Math.cos(an) * r, y = h[1] + Math.abs(Math.sin(an)) * r * .9 - 20 * (1 - u); LK.stroke([[x + Math.cos(an) * 26 * (1 - u), y + Math.sin(an) * 20], [x, y]], w => 2.2 * w, [[1, i % 2 ? ANG.mid : '#ff6a50']]); } LT.glint(h[0] + 4, h[1], 16, CITY, k);
    for (let i = 0; i < 3; i++) { const x = h[0] + 6 + i * 4, y = h[1] + 14 + ((t + i * 7) % 20); withA(.55, () => LK.stroke([[x, y], [x + Math.sin(t * .2 + i) * 5, y + 10], [x, y + 20]], w => 2 * Math.sin(w * 3.14), [[1, '#fff6ea']])); } return; }
  const a = t - 46; if (a < 16) { const g = eo((a + 1) / 4), f = clamp((a - 4) / 12, 0, 1), top = Math.max(J.h1[1], J.h2[1]); LT.lance(-12, top, -20, top + 130 * g, 30, ANG, g, f); LT.lance(12, top, 22, top + 120 * g, 30, DEV, g, f); LT.floor(0, 90, CITY, a, 5); for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + .3, r = 20 + a * (9 + i % 3 * 3); sheet(Math.cos(an) * r, 96 + Math.sin(an) * r * .75 - a * a * .3, an + a * .3, 13, a * .4 + i, 1 - f, BASE); } } }
function awake(e) { const al = clamp(e.f.kAwake / 40, 0, 1); [[e.J.h1, ANG], [e.J.h2, DEV]].forEach(([h, P], i) => withA(al, () => { LT.orbL(h[0], h[1], 15, P.halo, .75); for (let s = 0; s < 2; s++) { const u = ((e.fr + s * 13 + i * 6) % 26) / 26; LT.spike(h[0] + (s ? 4 : -4) + Math.sin(e.fr * .2 + s) * 2, h[1] + 4 + u * 18, i ? -1.57 : 1.57, 0, 11 * (1 - u), 2.4 * (1 - u), P.mid); } })); }
/* ---------- the win: he checks the time, throws the day's work in the air, and loosens his tie ---------- */
function winFx(e) { const t = e.st, J = e.J; if (t > 30 && t < 68) LT.glint(J.h1[0], J.h1[1], 9, CITY, clamp((t - 30) / 10, 0, 1) * clamp((68 - t) / 6, 0, 1));
  if (t >= 72 && t < 88) { const a = t - 72; LT.cres(6, 120, 60, 72, -60, 84, 22, BASE, clamp((a + 2) / 3, 0, 1), clamp((a - 4) / 9, 0, 1)); }
  if (t >= 73) { const a = t - 73; for (let i = 0; i < 13; i++) { const x0 = (rnd(i + 2) - .45) * 250, up = 120 + rnd(i + 11) * 120, k = clamp(a / 16, 0, 1), fall = Math.max(0, a - 16) * (1.3 + rnd(i) * 1.2), y = Math.max(5, mix(140, 140 + up, eo(k)) - fall), x = mix(14, x0, eo(k)) + (y > 6 ? Math.sin(a * .08 + i) * 14 : 0); sheet(x, y, y > 6 ? Math.sin(a * .09 + i) * .7 : .06 * (i % 3 - 1), 14, y > 6 ? a * .12 + i : 1.1, 1, BASE); } } }

function fx(e) { const f = e.f, P = pal(f), st = e.state, m = e.mv;
  if (e.awake && !e.sup && !['down', 'getup'].includes(st)) awake(e);
  if (f.ta2mode !== f.taMode) { if (f.taMode && !e.sup) f.ta2call = e.fr; f.ta2mode = f.taMode; }
  if (f.taMode && f.ta2call != null) call(e.fr - f.ta2call, f.taMode === 'angel');
  if (st === 'win') return winFx(e);
  if (st === 'dash' || st === 'bdash') { const d = st === 'dash' ? 1 : -1, o = clamp(1 - (e.st - 8) / 8, 0, 1); withA(o, () => { ctx.scale(d, 1); LT.rush(e, P, 14, 100, 80); for (let i = 0; i < 3; i++) sheet(-34 - i * 22 - e.st * 3, 24 + i * 36 + Math.sin(e.st * .6 + i) * 5, i + e.st * .3, 11, e.st * .4 + i, 1 - i * .2, P); }); }
  if (st === 'blockstun' && e.st < 7) { const x = Math.max(e.J.h1[0], e.J.head[0] + 16) + 12, y = e.J.sh[1] - 10, k = 1 - e.st / 7; withA(k, () => { const q = LK.arc(x - 28, y, 34, 46, -60, 60, 18); LK.stroke(q, u => Math.sin(u * 3.14) * 3, [[1.5, P.halo], [.8, P.mid], [.4, P.core]]); }); }
  shots(e);
  if (!m) return;
  if (e.id === 'specPower') return power(e);
  if (e.sup) { const H = m.kHits || []; if (H.length && SUP[m.id]) supOf(m)[1](e, H, f.mf); return; }
  if (m.grab || m.kGrab || String(m.id).startsWith('grab')) { const h = e.J.h1; if (e.t < e.S) LT.glint(h[0] + 8, h[1], 13, P, e.wind); else if (e.hit > 0) flecks(h[0] + 14, h[1], e.hit - 1, 5, P, 12, 1.8); return; }
  if (f.taMode && e.label === 'Beckon') { const h = e.J.h1, k = clamp((e.t - 5) / 4, 0, 1) * clamp((e.end + 4 - e.t) / 6, 0, 1); if (k > 0) LT.glint(h[0] + 9, h[1] + 7, 13, P, k * (.75 + .25 * Math.sin(e.t * .5))); return; } // (one finger, no blade)
  const face = f.taMode && e.J.head; if (face) { ctx.save(); ctx.beginPath(); ctx.rect(-1500, -1500, 3000, 3000); ctx.moveTo(face[0] + 17, face[1]); ctx.arc(face[0], face[1], 17, 0, TAU); ctx.clip('evenodd'); } // (possessed: no light over his face, it passes behind the head)
  try { if (!technique(e, P, e.label)) normal(e, P); } finally { if (face) ctx.restore(); } }

/* ---------- the body: a coil before the blow, a little overshoot after; the win performance ---------- */
const W = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, hd) => LK.P(t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l, { hd });
const SLUMP = W(20, 6, 14, -10, 0, 16, -2, -14, -16, 14), WATCH = W(10, 58, 148, -10, 8, 18, 0, -18, -12, 22), COIL = W(24, -14, 40, -40, 10, 40, -30, -20, -50, 10), THROW = W(-14, 150, 172, -44, -20, 30, 6, -30, -12, -12), TIE = W(-6, 30, 144, -28, -6, 26, 4, -24, -10, -6), TIE2 = W(-8, 44, 128, -28, -6, 26, 4, -24, -10, -10);
function pose(e, p) { const f = e.f, m = e.mv; let q = p;
  if (e.state === 'win') { const t = e.st; q = LK.keys([[0, p], [14, SLUMP], [28, SLUMP], [40, WATCH], [62, WATCH], [70, COIL], [75, THROW], [96, THROW], [112, TIE2], [124, TIE], [170, TIE]], t); if (t > 124) q = { ...q, a1l: q.a1l - 5 * Math.sin(Math.min(1, (t - 124) / 26) * Math.PI) }; return { ...q, hu: hipFor(q) }; }
  if (m && !e.sup && e.id !== 'specPower' && !m.grab && !m.kGrab) { const a = e.t - e.S; if (a > -10 && a <= -3) q = { ...p, t: (p.t || 0) - 9 * clamp((a + 10) / 5, 0, 1) }; else if (a >= 0 && a < 8) q = { ...p, t: (p.t || 0) + 7 * (1 - a / 8) }; if (q !== p) return q; }
  return q; }
PAL.salary = BASE;
LOOK.salary = { mute: true, pose, bg, fx, SUP };
/* the game's own papers, beams, train and demon are not drawn over his supers and power-up (drawing only) */
{ const base = kuroSeq; kuroSeq = function (id, f) { const mv = base.apply(this, arguments); if (!mv || !f || f.key !== 'salary' || !SUP[id]) return mv; mv.drawFX = null; const of = mv.onFrame; if (of) mv.onFrame = function () { const n = parts.length, r = of.apply(this, arguments); if (parts.length > n) parts.length = n; return r; }; return mv; }; }
{ const base = specPowerMove; specPowerMove = function () { const mv = base.apply(this, arguments), of = mv.onFrame; mv.onFrame = function (f) { const n = parts.length, r = of.apply(this, arguments); if (f.key === 'salary' && parts.length > n) parts.length = n; return r; }; return mv; }; }
{ const base = update; update = function (f) { const n = parts.length, r = base.apply(this, arguments); if (f && f.key === 'salary' && parts.length > n) { const keep = parts.slice(n).filter(p => !['paper', 'aura', 'lbeam', 'slashx'].includes(p.type)); parts.length = n; if (keep.length) Array.prototype.push.apply(parts, keep); } return r; }; }
{ const base = drawAura; drawAura = function (J, key) { if (key !== 'salary') return base.apply(this, arguments); }; }
{ const base = drawSpecSuperBG; drawSpecSuperBG = function () { const held = fighters.filter(f => f.key === 'salary' && f.kSupT > 0).map(f => [f, f.kSupT]); for (const [f] of held) f.kSupT = 0; base.apply(this, arguments); for (const [f, v] of held) { f.kSupT = v; ctx.save(); ctx.fillStyle = `rgba(6,4,14,${.36 * Math.min(1, v / 10)})`; ctx.fillRect(-30, -30, W2, H2); ctx.restore(); } }; }
})();
const W2 = 4000, H2 = 3000;
