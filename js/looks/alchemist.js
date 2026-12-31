'use strict';
/* Hohen, film light: carved stone, amber alchemy, a touch of rose. The twelve stones are lit by the moon (upper left). */
(() => {
const P = PAL.alchemist, { mix, clamp, eo, ss, rnd, RAD, lerpP } = LK;
const DEEP = '#3f2f25', MID = '#8d7052', LIT = '#c9a878', RIM = '#fff0cf', AMB = '#ffbf5a', ROSE = '#ff8fd0';
if (typeof GOLEM_PALS !== 'undefined') Object.assign(GOLEM_PALS[0], { line: '#3a2a20', hot: '238,188,108' });
/* every ring / blow stone (orStone ends with its little highlight rect: that call is the cue) gets 3 tones and a moon edge */
const HEX = [[-1, -.45], [-.35, -1], [.75, -.7], [1, .3], [.25, 1], [-.8, .65]];
const hexPath = (c, s) => { c.beginPath(); HEX.forEach((v, i) => c[i ? 'lineTo' : 'moveTo'](v[0] * s, v[1] * s)); c.closePath(); };
function facet(c, s) { const m = c.getTransform(), det = m.a * m.d - m.b * m.c || 1, sx = -.6, sy = -.8, th = Math.atan2((-m.b * sx + m.a * sy) / det, (m.d * sx - m.c * sy) / det), lx = Math.cos(th), ly = Math.sin(th);
  const dot = v => (v[0] * lx + v[1] * ly) / (Math.hypot(v[0], v[1]) || 1); c.save();
  const half = (test, col, k) => { const q = HEX.filter(v => test(dot(v))); if (q.length < 2) return; c.beginPath(); c.moveTo(-lx * s * .05, -ly * s * .05); for (const v of q) c.lineTo(v[0] * s * k, v[1] * s * k); c.closePath(); c.fillStyle = col; c.fill(); };
  half(d => d < 0, DEEP, .88); half(d => d > .25, LIT, .82);
  c.strokeStyle = RIM; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i < 6; i++) { const a = HEX[i], b = HEX[(i + 1) % 6]; if (dot([a[0] + b[0], a[1] + b[1]]) > .45) { c.moveTo(a[0] * s * .93, a[1] * s * .93); c.lineTo(b[0] * s * .93, b[1] * s * .93); } } c.stroke(); c.restore(); hexPath(c, s); }
const lit = fn => function () { const c = ctx, mine = !Object.prototype.hasOwnProperty.call(c, 'fillRect'); if (mine) c.fillRect = function (x, y, w, h) { if (w > 0 && Math.abs(h - w * .5) < .01 && Math.abs(x + w * .75) < .01) return facet(this, w / .6); return CanvasRenderingContext2D.prototype.fillRect.call(this, x, y, w, h); }; try { return fn.apply(this, arguments); } finally { if (mine) delete c.fillRect; } };
drawGolemBack = lit(drawGolemBack); drawGolemFront = lit(drawGolemFront); drawGolem = lit(drawGolem);
{ const b = orDrawRing; orDrawRing = function () { const c = ctx; c.ellipse = () => {}; try { return b.apply(this, arguments); } finally { delete c.ellipse; } }; } // (no oval drawn round him: the stones show the path)
/* ---- little things in screen or fighter space (both have y as given) */
const poly = (q, col) => { LK.path(q, true); ctx.fillStyle = col; ctx.fill(); };
/* a lit stone; up = +1 in fighter space (y up), -1 in screen space; moon = +1 when +x is the screen's left */
const rock = (x, y, s, rot, up = 1, moon = -1) => { if (s < 1) return; const pts = HEX.map(v => { const c = Math.cos(rot), n = Math.sin(rot); return [x + (v[0] * c - v[1] * n) * s, y + (v[0] * n + v[1] * c) * s]; }); poly(pts, MID);
  const L = [moon * .6, up * .8], d = p => ((p[0] - x) * L[0] + (p[1] - y) * L[1]) / s, sh = pts.filter(p => d(p) < .05), li = pts.filter(p => d(p) > .25); if (sh.length > 1) poly([[x, y], ...sh], DEEP); if (li.length > 1) poly([[x, y], ...li], LIT);
  ctx.strokeStyle = RIM; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = pts[i], b = pts[(i + 1) % 6]; if (d([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) > .55) { ctx.moveTo(...a); ctx.lineTo(...b); } } ctx.stroke(); };
const fade = (al, fn) => { if (al <= .02) return; ctx.save(); ctx.globalAlpha *= Math.min(1, al); fn(); ctx.restore(); };
/* stone dust: flat soft puffs that spread and lift */
const dust = (x, y, R, a, seed = 0, al = 1, up = 1) => { if (a < 0 || a > 18) return; const k = eo((a + 1) / 8); fade(al * (1 - a / 19) * .5, () => { for (let i = 0; i < 6; i++) { const u = i / 5 * 2 - 1; LK.ell(x + u * R * (.35 + k), y + up * (3 + rnd(seed + i) * R * .28 * k + a * .5), R * (.2 + .2 * rnd(seed + i + 9)) * (.5 + k * .7), R * .11 * (.5 + k), i % 2 ? '#c4a586' : '#8d7052'); } }); };
const chips = (x, y, a, seed, al = 1, up = 1, moon = -1, n = 5, V = 6) => { if (a < 0 || a > 16) return; fade(al * (1 - a / 17), () => { for (let i = 0; i < n; i++) { const an = -.5 + rnd(seed + i) * 4, v = V * (.5 + rnd(seed + i + 3)); const yy = y + up * (Math.sin(Math.abs(an)) * v * a - .45 * a * a); rock(x + Math.cos(an) * v * a * .8, up > 0 ? Math.max(4, yy) : Math.min(GROUND - 4, yy), 3 + rnd(seed + i + 6) * 4, a * .4 + i, up, moon); } }); };
const motes = (x, y, n, rx, h, fr, al = 1) => { for (let i = 0; i < n; i++) { const q = (fr * (.012 + rnd(i) * .012) + rnd(i + 5)) % 1; LT.orbL(x + Math.sin(i * 2.4 + fr * .05) * rx * (.4 + rnd(i + 2)), y + q * h, 3.4, i % 4 ? AMB : ROSE, al * Math.sin(q * 3.14) * .8); } };
/* light drawn in to a point */
const drawIn = (x, y, R, k, fr) => { if (k <= 0) return; for (let i = 0; i < 9; i++) { const q = (fr * .055 + i / 9) % 1, an = i * 2.4 + 1, r = R * (1 - q), c = Math.cos(an), s = Math.sin(an) * .8; LK.stroke([[x + c * (r + 16), y + s * (r + 16)], [x + c * (r + 8), y + s * (r + 8)], [x + c * r, y + s * r]], u => 2.1 * u * k * q, [[1, i % 3 ? AMB : ROSE], [.45, RIM]]); } LT.orbL(x, y, 12 + 14 * k, AMB, .6 * k); };
/* ---- poses */
const Q = (t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l) => LK.P(t, a1u, a1l, a2u, a2l, l1u, l1l, l2u, l2l);
const UP = Q(-6, 198, 206, 188, 200, 20, 4, -22, -10), SEND = Q(20, 88, 92, -42, -8, 44, 2, -38, -44), STAND = Q(-4, 12, 40, -18, 16, 10, 4, -12, -8);
const POS = { lp: [Q(-6, 25, 140, 30, 120, 18, -6, -20, -28), Q(12, 92, 94, -28, 55, 38, 2, -30, -34)], lp2: [Q(-10, 40, 150, -10, 60, 16, -6, -22, -28), Q(10, 108, 118, -35, 30, 36, 2, -30, -34)],
  hp: [Q(-16, 158, 178, 40, 100, 16, -4, -26, -34), Q(24, 72, 76, -46, -14, 50, 4, -38, -44)], lowp: [Q(14, 5, 110, 30, 110, 56, -30, -20, -75), Q(30, 70, 78, -35, 10, 70, -18, -22, -72)],
  lowj: [Q(-6, 40, 130, -30, 40, 82, -20, -6, -10), Q(-20, -20, 40, -50, 10, 90, 88, -6, -10)], lowk: [Q(14, 30, 120, -30, 30, 60, -40, 10, -95), Q(24, -15, 30, 50, 110, 82, 74, 34, -92)],
  ring: [Q(2, 60, 140, -20, 60, 70, -55, -8, -10), Q(-24, -40, 10, 60, 100, 108, 102, -8, -10)], upper: [Q(28, -18, 20, 30, 100, 62, -34, -18, -76), Q(-12, 150, 172, -40, -6, 30, 4, -24, -30)],
  rise: [Q(10, -10, 40, 30, 100, 40, -20, -22, -50), Q(-10, 138, 160, -30, 10, 28, 4, -22, -28)], ham: [Q(-18, 172, 188, 160, 180, 22, -4, -26, -30), Q(30, 52, 56, 40, 52, 56, 0, -36, -44)],
  order: [Q(-10, 140, 172, -30, 20, 18, -2, -22, -28), Q(12, 96, 100, -44, -16, 40, 2, -32, -38)], gd: [Q(6, 20, 130, -20, 90, 40, -30, -20, -50), Q(34, 42, 128, -52, -18, 58, -8, -46, -52)],
  grab: [Q(-4, 40, 120, 20, 100, 20, -4, -22, -28), Q(14, 98, 110, 76, 96, 44, 0, -34, -40)] };
const AIRW = Q(-12, 160, 178, 30, 90, 60, -30, 10, -60), AIRK = Q(26, 62, 68, -55, -20, 40, -30, -26, -80), FLOATA = Q(-6, 150, 172, 74, 96, 26, -18, -10, -46), FLOATB = Q(16, 62, 70, -40, -8, 40, -20, -18, -58);
const act = f => f.golem && f.golem.act;
const kindOf = e => { if (e.id === 'alDesperate') return 'gd'; if (e.mv && (e.mv.grab || e.mv.kGrab)) return 'grab'; const k = (act(e.f) && act(e.f).kind) || (e.mv && e.mv.gKind); if (k && POS[k]) return k; if (k === 'skim' || k === 'skimS') return 'lowk'; if (k === 'ringS') return 'ring'; if (k === 'upperS') return 'upper'; if (k === 'sky') return 'rise'; return 'order'; };
const hitsOf = e => e.mv && e.mv.kHits;
const air = e => /^alcLv/.test(e.id || '');
const nowI = (H, mf) => { let j = -1; for (let i = 0; i < H.length; i++) if (mf >= H[i].su) j = i; return j; };
function pose(e, p) {
  if (e.state === 'win') { const t = e.st; return { ...p, ...LK.keys([[0, { ...p }], [14, Q(14, 20, 50, -10, 20, 16, 2, -16, -12)], [30, Q(-10, 130, 160, -44, -10, 14, 4, -18, -12)], [38, Q(-6, 96, 128, -36, 20, 12, 4, -14, -10)], [60, Q(-4, 62, 100 + Math.sin(e.fr * .05) * 3, -34, 24, 12, 4, -14, -10)]], t) }; }
  if (e.state !== 'attack' || !e.mv) return null; const t = e.t, S = e.S;
  if (air(e)) { const H = hitsOf(e), mf = e.f.mf; if (!H) return null; let nx = H.findIndex(h => h.su > mf); const done = nx < 0, pv = done ? H.length - 1 : nx - 1;
    const since = pv < 0 ? 99 : mf - H[pv].su, to = done ? 99 : H[nx].su - mf; let q = to <= 6 ? lerpP(FLOATA, FLOATB, eo((6 - to) / 5)) : since < 9 ? lerpP(FLOATB, FLOATA, ss(since / 9)) : FLOATA;
    if (mf > H[H.length - 1].su + 14) q = lerpP(FLOATA, p, ss((mf - H[H.length - 1].su - 14) / 20)); return { ...p, ...q }; }
  if (e.id === 'alOpus' || e.id === 'alOpusMax') { const fire = e.id === 'alOpus' ? S : e.mv.throwT ? 64 : S + 36, mf = e.f.mf, out = ss((mf - (S + e.ac)) / Math.max(1, e.rc));
    let q = mf < fire - 3 ? lerpP(p, UP, ss(mf / 16)) : lerpP(UP, SEND, eo((mf - fire + 3) / 4));
    if (e.id === 'alOpusMax') { q = lerpP(p, UP, ss(mf / 20)); if (mf > 112) q = lerpP(UP, SEND, eo((mf - 120) / 5)); }
    return { ...p, ...lerpP(q, p, out) }; }
  const airM = e.air, k = kindOf(e), pair = airM ? [AIRW, AIRK] : POS[k], w = pair[0], s = pair[1];
  let q = t < S - 3 ? lerpP(p, w, eo(t / Math.max(1, S - 5))) : t <= S + e.ac ? lerpP(w, s, eo((t - S + 3) / 3)) : lerpP(s, p, ss((t - S - e.ac) / Math.max(1, e.rc * .8)));
  if (k === 'gd' && t > S - 3 && t <= S + e.ac) q = s;
  return { ...p, ...q }; }
/* ---- blows: light from the real tip of the stones */
const STY = { lp: ['lance', 22], lp2: ['lance', 24], lowp: ['lance', 20], lowj: ['lance', 26], lowk: ['floor', 24], ring: ['cres', 34, 66, 4], hp: ['cres', 36, 118, -6], upper: ['cres', 36, -70, 66], rise: ['cres', 26, -55, 50], ham: ['cres', 44, 130, -20], gd: ['lance', 40], grab: ['none', 0], order: ['none', 0] };
function tipOf(e) { const g = e.f.golem, a = act(e.f), B = g && g.orbB && a && g.orbAct === a.id && g.orbB.length ? g.orbB[g.orbB.length - 1] : null; if (B) return [(B.cx - e.f.x - (e.f.animDX || 0)) * e.d, B.cy];
  const J = e.J, k = /Kick|Sweep|Thrust|Ring$|Roll/.test(e.label || '') ? 'f' : 'h', q = J[k + '1'][0] > J[k + '2'][0] ? J[k + '1'] : J[k + '2']; return [q[0] + 18, q[1]]; }
function blow(e) { if (!e.mv) return; const k = e.air ? 'air' : kindOf(e), a = e.f.mf - e.mv.startup, T = e.f.alT && e.f.alT.mv === e.mv ? e.f.alT : (e.f.alT = { mv: e.mv, p: null, hit: 0 });
  if (e.air) { const g = e.f.golem, A = act(e.f); if (!(g && g.orbB && A && g.orbAct === A.id && g.orbB.length) && !(T.p && a > 2)) { const h = e.J.h1, al = a < 0 ? clamp((a + 12) / 12, 0, 1) : 1 - clamp(a / 10, 0, 1); if (al > 0 && e.f.mf > 1) { LT.glint(h[0] + 4, h[1], 14, P, al); motes(h[0], h[1] - 8, 4, 12, 30, e.fr, al); } if (e.hit > 0 && e.hit < 13) { const X = e.dist - 8, Y = clamp(e.oy + 80, 30, Math.max(40, h[1])); LT.burst(X, Y, 30, P, e.hit - 1, -40, 3); chips(X, Y, e.hit - 1, 33, 1, 1, -e.d); } return; } }
  const grab = k === 'grab', moon = -e.d; if (a >= 0 && a <= 2) T.p = tipOf(e); const J = e.J;
  if (a < 0) { if (a > -8 && e.f.mf > 1) { const h = /lowj|lowk|ring/.test(k) ? J.f1 : J.h1; LT.glint(h[0] + 4, h[1], k === 'ham' || k === 'hp' ? 17 : 12, P, clamp((a + 8) / 7, 0, 1)); } return; }
  if (k === 'order') { const h = J.h1, al = 1 - clamp((a - 4) / 10, 0, 1); if (al > 0) { LT.orbL(h[0], h[1], 20, AMB, al); LT.lance(h[0] - 6, h[1], h[0] + 62, h[1] - 6, 9, P, clamp((a + 1) / 3, 0, 1), clamp((a - 3) / 8, 0, 1)); dust(78, 0, 40, a, 3); chips(78, 4, a, 11, 1, 1, moon); } return; }
  if (!T.p) T.p = tipOf(e); const p = T.p, gk = clamp((a + 1) / 2.5, 0, 1), f = clamp((a - 4) / 8, 0, 1);
  const st = k === 'air' ? ['cres', 34, 115, -40] : STY[k] || STY.lp;
  if (st[0] === 'lance') { const from = /lowj/.test(k) ? J.hip : J.sh; LT.lance(mix(from[0], p[0], .25), mix(from[1], p[1], .6), p[0] + 14, p[1], st[1], P, gk, f); }
  else if (st[0] === 'cres') { const piv = k === 'ring' ? J.hip : J.sh, dx = p[0] - piv[0], dy = p[1] - piv[1], R = Math.hypot(dx, dy) + 8, aS = Math.atan2(dy, dx) / RAD; LT.cres(piv[0], piv[1], R, k === 'ring' ? R * .6 : R, aS + st[2] * .95, aS - 6, st[1], P, gk, f); }
  else if (st[0] === 'floor') { LT.lance(10, 14, p[0] + 26, Math.max(8, p[1]), st[1], P, gk, f); LT.floor(p[0], 46, P, a, 5); dust(p[0], 0, 34, a, 7); }
  if (grab) return;
  if (k === 'gd') { LT.rush(e, P, 30, 130, 100); dust(-20, 0, 40, e.fr % 12, 2, .8); }
  if (k === 'ham' || k === 'lowk') dust(p[0], 0, 46, a, 13);
  if (e.hit > 0 && e.hit < 15) { const low = k === 'upper' || k === 'rise', X = low ? Math.max(50, e.dist - 26) : Math.min(p[0] + 6, e.dist - 10), by = low ? Math.min(p[1], 100) : p[1], big = /ring|ham|upper|hp/.test(k) ? 1.2 : .9, sc = e.hitKind === 'block' ? .55 : 1;
    LT.burst(X, by, 27 * big * sc, P, e.hit - 1, k === 'upper' || k === 'rise' ? 60 : k === 'ham' ? -50 : 0, e.f.mf % 7); chips(X, by, e.hit - 1, 21, sc, 1, moon); } }
/* ---- air Lv2, Falling Obelisk */
const markX = e => { const d = clamp(e.dist, 40, 180); return e.sr && !e.sr.got ? e.sr.x : d; };
/* an obelisk standing on (x, y0): carved, lit from the moon side; moon = +1 when +x is screen left */
function obelisk(x, y0, w, h, moon, seam = 1) { if (h < 6) return; const tip = y0 + h, sh = y0 + h - w * .7, a = w * .5, b = w * .34; const L = x + moon * a, R = x - moon * a, Lt = x + moon * b, Rt = x - moon * b;
  poly([[L, y0], [Lt, sh], [x, tip], [Rt, sh], [R, y0]], MID); poly([[x - moon * w * .08, y0], [x - moon * w * .05, sh], [x, tip], [Rt, sh], [R, y0]], DEEP); poly([[L, y0], [Lt, sh], [x, tip], [x + moon * w * .12, sh], [x + moon * w * .2, y0]], LIT);
  LK.stroke([[L, y0], [Lt, sh], [x, tip]], u => 1.1, [[1, RIM]]);
  if (seam > .05) { LT.add(seam, () => { for (let i = 0; i < 3; i++) { const yy = y0 + h * (.2 + i * .2), s = w * .14; LK.stroke([[x - s, yy], [x, yy + s * 1.3], [x + s, yy], [x, yy - s * 1.3], [x - s, yy]], u => 1.2, [[1, i === 1 ? ROSE : AMB]]); } }); LT.orbL(x, y0 + h * .4, w * .8, AMB, .35 * seam); } }
function lv2bg(e, H) { const mf = e.f.mf, n = H.length, moon = -e.d, sx = e.sr ? e.sr.x : null, X = markX(e), al = e.sr && e.sr.miss ? .65 : 1, end = H[n - 1].su;
  LT.dim(.4 * clamp(mf / 8, 0, 1) * (1 - clamp((mf - end - 14) / 16, 0, 1))); 
  ctx.save();
  { const k = ss((mf - 4) / 16) * (1 - clamp((mf - end - 8) / 14, 0, 1)), xx = sx != null && !e.sr.got ? sx : X; fade(k, () => { LK.ell(xx, 3, 62, 7, '#6a4a2a'); LK.ell(xx, 3, 44, 5, '#b9894c'); LK.stroke(LK.arc(xx, 3, 62, 7, 180, 360, 18), u => .4 + 1.4 * Math.sin(u * 3.14), [[1, RIM]]); }); }
  for (let i = 0; i < n; i++) { const a = mf - H[i].su, last = i === n - 1, lead = last ? 6 : 4; if (a < -lead || a > (last ? 30 : 13)) continue; const x = X + (last ? 0 : (i % 2 ? 1 : -1) * (14 + 9 * rnd(i))), W = last ? 78 : 34 + 3 * i, h = last ? 250 : 120 + 12 * i;
    const fall = a < 0 ? Math.pow(-a / lead, 1.3) * (last ? 260 : 210) : 0, sink = clamp((a - (last ? 17 : 6)) / (last ? 13 : 7), 0, 1), yy = fall, hh2 = h * (1 - sink * .8);
    fade(al * (1 - sink), () => { if (a < 0) LK.stroke([[x, yy + h + 90], [x, yy + h + 40], [x, yy + h - 6]], u => W * .2 * u, [[1, MID], [.4, RIM]]); ctx.save(); ctx.translate(x, 0); ctx.rotate(last ? 0 : (x - X) * -.004); obelisk(0, yy, W, hh2, moon, 1 - clamp((a - 4) / 8, 0, 1)); ctx.restore(); });
    if (a >= 0) { if (a < 8) LT.floor(x, W * 1.5, P, a, i * 3); if (last && a < 14) { LT.orbL(x, 40, 120 * (1 - a / 20), AMB, al * (1 - a / 14)); } } }
  ctx.restore(); }
function lv2fx(e, H) { const mf = e.f.mf, n = H.length, moon = -e.d, X = markX(e), al = e.sr && e.sr.miss ? .65 : 1; ctx.save();
  for (let i = 0; i < n; i++) { const a = mf - H[i].su, last = i === n - 1; if (a < 0 || a > 18) continue; const x = X + (last ? 0 : (i % 2 ? 1 : -1) * (14 + 9 * rnd(i))); dust(x, 0, last ? 70 : 36, a, i * 7, al); chips(x, 6, a, i * 11, al, 1, moon, last ? 9 : 4, last ? 8 : 5); }
  ctx.restore(); for (const h of [e.J.h1, e.J.h2]) LT.orbL(h[0], h[1], 14, AMB, .7 * clamp(mf / 14, 0, 1) * (1 - clamp((mf - H[n - 1].su) / 14, 0, 1))); }
/* ---- air Lv3, Stone Tide: low waves rolling out under him, the last one rises behind them */
const tideX = e => e.sr && e.sr.miss ? e.sr.px : clamp(e.dist, 60, 200);
function wave(x, h, moon, seed, fr) { // a crest of rocks rolling forward, its front at x
  const q = [[x - 120, 0], [x - 70, h * .28], [x - 30, h * .72], [x, h], [x + 18, h * .7], [x + 22, 0]]; poly(q, '#4a372a'); poly([[x - 70, 0], [x - 30, h * .5], [x - 2, h * .78], [x + 10, h * .5], [x + 12, 0]], '#6d5340');
  LK.stroke(q.slice(0, 5), u => 1.6 * Math.sin(u * 3.14), [[1, LIT]]);
  for (let i = 0; i < 7; i++) { const u = i / 6, xx = x - 92 + 108 * u, hh = h * Math.sin(clamp(u * .95 + .08, 0, 1) * 2.1) * (.55 + .45 * u); rock(xx + Math.sin(fr * .4 + i) * 3, Math.max(7, hh * (.55 + rnd(seed + i) * .45)), 6 + 8 * u * rnd(seed + i + 4) + 2, fr * .3 + i * 2, 1, moon); } }
function lv3bg(e, H) { const mf = e.f.mf, n = H.length, moon = -e.d, X = tideX(e), al = e.sr && e.sr.miss ? .65 : 1, end = H[n - 1].su, out = 1 - clamp((mf - end - 14) / 18, 0, 1);
  LT.dim(.42 * clamp(mf / 8, 0, 1) * out);
  if (mf < end) e.f.alCn = 0; else if (e.hit > 0 && e.hit < 8 && e.f.alCn++ < 3) LT.card(e, X, 80);
  ctx.save();
  { const a = mf - (end - 14); if (a > 0 && a < 44) { const k = eo(a / 15), c = clamp((a - 24) / 18, 0, 1), bx = X + 70, Ht = 215 * k * (1 - c * .8); // the great wave of stone behind them, curling back over
      fade(al * (1 - c), () => { const out_ = [[bx + 140, 0], [bx + 100, Ht * .45], [bx + 62, Ht * .85], [bx + 14, Ht], [bx - 36, Ht * .93], [bx - 62, Ht * .7], [bx - 34, Ht * .76], [bx - 2, Ht * .68], [bx + 14, Ht * .4], [bx - 8, 0]];
        LK.path(out_, true); ctx.fillStyle = '#4a372a'; ctx.fill(); LK.stroke([[bx + 90, 4], [bx + 66, Ht * .45], [bx + 36, Ht * .76], [bx - 4, Ht * .84], [bx - 40, Ht * .8]], u => 17 * Math.sin(u * 2.8 + .2), [[1, '#6d5340'], [.45, MID]]);
        LK.stroke(out_.slice(0, 6), u => 1 + 2.4 * Math.sin(u * 3.14), [[1, LIT], [.35, RIM]]); LT.add(.8, () => LK.stroke([[bx + 40, Ht * .14], [bx + 48, Ht * .42], [bx + 24, Ht * .72], [bx - 14, Ht * .84]], u => 2.4 * Math.sin(u * 3.14), [[1, AMB]]));
        for (let i = 0; i < 9; i++) { const u = i / 8, pt = [mix(bx + 100, bx - 64, u), Ht * (.45 + .57 * Math.sin(u * 2.45))]; rock(pt[0] + Math.sin(a * .3 + i) * 4, pt[1], 8 + 7 * rnd(i + 3), a * .25 + i, 1, moon); } }); } }
  ctx.restore(); }
function lv3fx(e, H) { const mf = e.f.mf, n = H.length, moon = -e.d, X = tideX(e), al = e.sr && e.sr.miss ? .65 : 1, su0 = H[0].su; ctx.save();
  if (mf > 6 && mf < su0 - 4) { const k = ss((mf - 6) / 14); LK.stroke([[6, 4], [mix(6, X, k * .6), 4], [mix(10, X + 30, k), 3]], u => 3.5 * u, [[1, 'rgba(214,180,140,.55)']]); } // (the cue: a thin streak along the floor)
  for (let i = 0; i < n; i++) { const last = i === n - 1, a = mf - H[i].su, lead = 8; if (a < -lead || a > 7) continue; const k = (a + lead) / lead, x = a < 0 ? mix(16, X, k) : X + a * 9, h = (last ? 78 : 46 + 14 * (i % 2)) * (a < 0 ? .5 + .5 * k : 1 - a / 9);
    fade(al * (a > 3 ? 1 - (a - 3) / 5 : 1), () => wave(x, h, moon, i * 9, mf)); if (a >= 0) { dust(X, 0, last ? 80 : 30, a, i * 5, al * .9); chips(X, 14, a, i * 13, al, 1, moon, last ? 10 : 2, last ? 8 : 5); if (e.hit > 0 && e.hit < 9) LT.burst(X - 16, last ? 62 : 28 + 10 * (i % 3), (last ? 56 : 24) * (e.hitKind === 'block' ? .55 : 1), P, e.hit - 1, 40, i); } }
  ctx.restore(); for (const h of [e.J.h1, e.J.h2]) LT.orbL(h[0], h[1], 14, AMB, .7 * clamp(mf / 14, 0, 1) * (1 - clamp((mf - H[n - 1].su) / 14, 0, 1))); }
/* ---- Magnum Opus: the carved boulder that rolls (screen space) */
function boulder(c, cx, R, moon) { const cy = GROUND - R; ctx.save(); LK.ell(cx, GROUND, R * 1.05, 8, 'rgba(10,5,14,.45)');
  const N = 14, pt = (an, k) => [cx + Math.cos(an) * R * k, cy + Math.sin(an) * R * k], rim = []; for (let i = 0; i < N; i++) rim.push(pt(c.a + i / N * 6.283, .95 + .07 * rnd(i + 2)));
  poly(rim, MID); ctx.save(); LK.path(rim, true); ctx.clip();
  LK.ell(cx + R * .42, cy + R * .46, R * 1.02, R * .86, DEEP); LK.ell(cx - R * .36, cy - R * .4, R * .66, R * .5, LIT);
  ctx.translate(cx, cy); ctx.rotate(c.a); // the carving turns with it
  const seam = (q, w, col) => { LK.stroke(q, u => w, [[1.9, '#2c2019'], [1, col]]); };
  for (let i = 0; i < 6; i++) { const a = i * 1.047; seam([[Math.cos(a) * R * .44, Math.sin(a) * R * .44], [Math.cos(a + .28) * R * .72, Math.sin(a + .28) * R * .72], [Math.cos(a + .12) * R * 1.05, Math.sin(a + .12) * R * 1.05]], 1.1, AMB); }
  seam(LK.arc(0, 0, R * .44, R * .44, 0, 360, 6), 1.3, AMB); seam([[0, -R * .26], [R * .23, R * .13], [-R * .23, R * .13], [0, -R * .26]], 1, ROSE); ctx.restore();
  LK.stroke(LK.arc(cx, cy, R * .96, R * .96, 165, 285, 16), u => 2.4 * Math.sin(u * 3.14), [[1, RIM]]); LT.orbL(cx, cy, R * .5, AMB, .45); ctx.restore(); }
{ const b = drawOpusFront; drawOpusFront = function (f) { const c = f.opus; if (f.key !== 'alchemist' || !c) return b.apply(this, arguments);
  if (c.roll) { if (c.burst || c.fade != null) return; const su = f.move && f.move.id === 'alOpus' ? f.move.startup : HO.su, e = clamp(c.t / (su * .8), 0, 1), ee = ss(e), R = HO.r, cy = GROUND - R, moon = f.facing;
    if (c.t > su) { const sp = c.n ? .35 : 1; ctx.save(); for (let i = 0; i < 6; i++) { const q = (c.t * .13 + i / 6) % 1; fade((1 - q) * .5 * sp, () => LK.ell(c.cx - c.d * (R * .6 + q * 100), GROUND - 7 - q * 22, 9 + q * 17, 6 + q * 9, i % 2 ? '#c4a586' : '#8d7052')); }
        if (!c.n) for (let i = 0; i < 3; i++) LK.stroke([[c.cx - c.d * (R + 90 - i * 14), GROUND - 18 - i * 25], [c.cx - c.d * (R + 40), GROUND - 18 - i * 25], [c.cx - c.d * (R - 2), GROUND - 18 - i * 25]], u => 2 * u, [[1, RIM]]); ctx.restore(); }
    if (e >= 1) boulder(c, c.cx, R, moon); else LK.ell(c.cx, GROUND, R * ee, 8 * ee, 'rgba(10,5,14,.4)');
    for (let i = 0; i < OR_N; i++) { const an = c.a + i / OR_N * 6.283, rr = R * (e >= 1 ? 1 : i % 3 ? .72 : .36), tx = c.cx + Math.cos(an) * rr, ty = cy + Math.sin(an) * rr, [sx, sy] = orFlyFrom(c.gx, c.gy, i); if (e >= 1) continue; rock(lerp(sx, tx, ee), lerp(sy, ty, ee) - Math.sin(Math.PI * e) * 60, 12 + (i % 3) * 3, an + i, -1, -1); }
    if (c.n) { const a = c.t - c.last; dust(c.cx + c.d * 30, GROUND, 40, a, c.n, 1, -1); chips(c.cx + c.d * R, cy, a, c.n * 3, 1, -1, -1, 5, 6); }
    return; }
  if (c.burst || !c.cfg.big) return b.apply(this, arguments);
  // Grand Opus: the stones close on them from the floor up to the chest (the face stays clear)
  const real = other(f), o = c.fixed && !c.bind ? { x: clamp(real.x, c.cx - c.cfg.rx + 45, c.cx + c.cfg.rx - 45), y: 0 } : real, t = c.t; if (t < c.cfg.fly[0] || c.missed) return; const e = clamp((t - c.cfg.fly[0]) / (c.cfg.fly[1] - c.cfg.fly[0]), 0, 1), ee = ss(e), litK = c.stones.filter(s => s.t >= 10).length / c.cfg.throws.length;
  for (let i = 0; i < 11; i++) { const side = i % 2 ? 1 : -1, tx = o.x + side * (12 + 22 * rnd(i)) * (1 - i / 18), ty = GROUND - o.y - 8 - i * 8, sx = c.cx + side * c.cfg.rx * (.8 + .3 * rnd(i + 4)); rock(lerp(sx, tx, ee), lerp(GROUND - 6, ty, ee) - Math.sin(Math.PI * e) * 46, 17 - i * .6, i + (1 - ee) * 4 * side, -1, -1); }
  if (e >= 1 && c.bind) LT.orbL(o.x, GROUND - o.y - 52, 34 + 26 * litK, AMB, .3 + .5 * litK); }; }
/* ---- Grand Opus: the mark is a carved stone seal on the floor, markers rise where the thrown stones land */
const flat = (x, rx, col) => LK.ell(x, GROUND - 1, rx, rx * .17, col);
{ const b = drawOpusFloor; drawOpusFloor = function (f) { const c = f.opus; if (f.key !== 'alchemist' || !c || c.roll || !c.cfg.big) return b.apply(this, arguments);
  const R = c.cfg.rx, out = c.fade != null ? clamp(1 - c.fade / 24, 0, 1) : 1, k = ss(c.t / 22) * out, litK = c.burst ? 1 : c.stones.filter(s => s.t >= 10).length / c.cfg.throws.length; if (k <= .02) return;
  ctx.save(); ctx.globalAlpha *= k; flat(c.cx, R * 1.22, 'rgba(12,6,18,.55)'); flat(c.cx, R, '#4a3428'); flat(c.cx, R * .95, '#6b4a35');
  LT.add(.35 + .5 * litK, () => flat(c.cx, R * (.2 + .7 * ss(c.t / 50)), 'rgba(255,150,120,.45)'));
  for (let i = 0; i < 12; i++) { const an = i / 12 * 6.283, q = [c.cx + Math.cos(an) * R * .56, GROUND - 1 + Math.sin(an) * R * .095], w = [c.cx + Math.cos(an) * R * .86, GROUND - 1 + Math.sin(an) * R * .146]; LK.stroke([q, w], u => 1.4, [[1, i < litK * 12 ? '#ffe0a0' : '#a87f58']]); }
  LK.stroke(LK.arc(c.cx, GROUND - 1, R, R * .17, 0, 180, 24), u => 1 + 2 * Math.sin(u * 3.14), [[1, '#ff9ad5']]); LK.stroke(LK.arc(c.cx, GROUND - 1, R, R * .17, 180, 360, 24), u => 1.2, [[1, '#c9a06a']]);
  for (const s of c.stones) { const x = s.tx, y = GROUND - 1 + Math.sin(s.an) * R * .17; if (s.t < 10) { const e = s.t / 10; rock(lerp(s.x0, x, e), lerp(s.y0, y, e) - Math.sin(Math.PI * e) * 90, 10, s.t, -1, -1); continue; }
    ctx.save(); ctx.translate(x, y); ctx.scale(1, -1); obelisk(0, 0, 15, 40, 1, .8); ctx.restore(); }
  ctx.restore(); }; }
/* pillars: carved stone bursting up, not flat spikes */
drawPillar = function (p) { const up = 1 - Math.pow(1 - Math.min(1, p.t / 4), 3), down = p.t > p.T - 8 ? Math.max(0, (p.T - p.t) / 8) : 1, r = rnd(Math.round(p.x * .1)), h = p.h * up * down * (.42 + .4 * r); if (h < 6) return; ctx.save(); ctx.translate(p.x, GROUND); ctx.scale(1, -1); ctx.globalAlpha *= .3 + .55 * down;
  obelisk(0, 0, p.w * (.7 + .6 * rnd(Math.round(p.x * .1) + 4)), h, 1, r > .55 ? down : 0); LK.ell(0, 3, p.w * .95, 5, '#8d7052'); ctx.restore(); };
/* ---- the look */
function bg(e) { if (e.state === 'attack' && air(e)) { const H = hitsOf(e); if (H) (e.id === 'alcLv2Air' ? lv2bg : lv3bg)(e, H); return; }
  if (e.state !== 'attack') return; const mf = e.f.mf;
  if (e.id === 'alOpus') { LT.dim(.36 * clamp(mf / 8, 0, 1) * (1 - clamp((mf - e.end) / 14, 0, 1))); }
  else if (e.id === 'alOpusMax') { const c = e.f.opus; LT.dim(.42 * clamp(mf / 8, 0, 1) * (1 - clamp((mf - 140) / 14, 0, 1))); if (!c) return; const X = (c.cx - e.f.x) * e.d, a = mf - 124;
    if (a >= -2 && a < 8 && c.bind) { if (e.f.alCk !== c) { e.f.alCk = c; e.f.alCn = 0; } if (e.f.alCn++ < 3) LT.card(e, X, 90); }
    const k = ss((mf - 66) / 56) * (1 - clamp((a - 8) / 20, 0, 1)); if (k > 0) { // the great obelisk of the work rises behind the circle
      const h = a >= 0 ? mix(200, 330, eo(a / 5)) : 200 * k; ctx.save(); ctx.globalAlpha *= (a >= 0 ? 1 : .75) * Math.min(1, k * 2); obelisk(X, 0, 92, h, -e.d, k); ctx.restore(); }
    if (a >= 0 && a < 30) { const al = 1 - a / 30; LT.add(al, () => { for (const [w, col] of [[c.cfg.rx, 'rgba(255,170,90,.22)'], [c.cfg.rx * .55, 'rgba(255,200,130,.3)']]) poly([[X - w, 0], [X + w, 0], [X + w * .5, 460], [X - w * .5, 460]], col); }); } } }
function fx(e) { const f = e.f, J = e.J, fr = e.fr;
  if (e.state === 'win') { const t = e.st, h = J.h1; if (t > 30) { const k = ss((t - 30) / 14), x = h[0] + 2, y = h[1] + 20 + Math.sin(fr * .06) * 3; LT.orbL(x, y, 24, AMB, .75 * k); rock(x, y, 10 * k, fr * .025, 1, -e.d); motes(h[0], h[1], 6, 16, 56, fr, k); if (t < 42) LT.burst(x, y, 24, P, t - 32, 90, 3); } return; }
  if (f.ch.fused && f.alFz == null) f.alFz = fr;
  if (e.state !== 'attack' || !e.mv) { if (f.ch.fused) { for (const h of [J.h1, J.h2]) motes(h[0], h[1], 3, 7, 26, fr, .85); for (const q of [J.f1, J.f2]) motes(q[0], 2, 2, 9, 18, fr + 9, .8); } else if (e.state === 'stand' || e.state === 'walk') motes(0, 0, 4, 44, 60, fr, .5); return; }
  if (e.id === 'alFuse') { const a = f.mf - e.mv.startup, c = J.hip, y = mix(c[1], J.sh[1], .1), x = mix(c[0], J.sh[0], .45);
    if (a < 0) { drawIn(x, y, 110, clamp(f.mf / e.mv.startup, 0, 1), fr); dust(0, 0, 50, f.mf % 18, 4, .6); }
    else { LT.burst(x, y, 40, P, a, 90, 5); LT.floor(0, 110, P, a, 2); dust(0, 0, 80, a, 6); chips(0, 8, a, 40, 1, 1, -e.d, 8, 7); }
    return; }
  if (e.id === 'alcLv2Air') { const H = hitsOf(e); if (H) lv2fx(e, H); return; }
  if (e.id === 'alcLv3Air') { const H = hitsOf(e); if (H) lv3fx(e, H); return; }
  if (e.id === 'alOpus' || e.id === 'alOpusMax') { const mf = f.mf, k = clamp(mf / 14, 0, 1) * (1 - clamp((mf - (e.id === 'alOpus' ? e.S + 4 : 112)) / 10, 0, 1)); for (const h of [J.h1, J.h2]) LT.orbL(h[0], h[1], 15, AMB, .75 * k); motes(0, 0, 7, 50, 120, fr, k);
    if (e.id === 'alOpus') { const a = mf - e.S; if (a >= 0) { LT.floor(60, 80, P, a, 4); dust(50, 0, 50, a, 8); } if (e.hit > 0 && e.hit < 13 && f.opus && f.opus.cx != null) LT.burst((f.opus.cx - f.x) * e.d + 30, 52, 44 * (e.hitKind === 'block' ? .55 : 1), P, e.hit - 1, 30, f.opus.n); }
    else { const c = f.opus, a = mf - 124; if (a >= 0) { const X = c ? (c.cx - f.x) * e.d : f.alOx; LT.floor(X, 190, P, a, 9); dust(X, 0, 110, a, 12); chips(X, 20, a, 60, 1, 1, -e.d, 12, 9); } else if (c) f.alOx = (c.cx - f.x) * e.d; }
    return; }
  blow(e); }
{ const b = drawAura; drawAura = function (J, key) { if (key === 'alchemist') return; return b.apply(this, arguments); }; } // (no oval halo round him)
LOOK.alchemist = { mute: true, pose, bg, fx };
})();
