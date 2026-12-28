'use strict';
/* ================= Hohen: three golem meteors, three bodies (1.8.6, owner: '→ → + I three times in a juggle: each animation different') =================
   → → + I on somebody in the air was the same small hop each time. Now, counted per combo:
   1 Golem Meteor (ゴーレムメテオ): it crouches, leaps and throws them up with both fists.
   2 Rolling Meteor (転がりメテオ): the stones close into a ball that spins up through them and comes down behind.
   3 Falling Mountain (落ちる山): it forms ABOVE them and hammers them into the floor (also whenever two bounces are used up: the blow that sends them down).
   Frames, reach and damage are the meteor's own (GOLEM_ACT.meteor); only the picture, the blow's name and the landing dust differ. Loaded after hohen-golem-combos.js. HM_ON = false: the old hop. */
let HM_ON = true;
const HM_NAME = ['Golem Meteor', 'Rolling Meteor', 'Falling Mountain'], HM_LAND = [30, 32, 25], HM_BACK = [38, 50], HM_X = 110, HM_TOP = 300; // (landing frame of each; when the stones go back to the ring; how far from the golem's own spot and how high the picture may go for them)
Object.assign(LABEL_JA, { 'Rolling Meteor': '転がりメテオ', 'Falling Mountain': '落ちる山' });
if (typeof HEIGHTS === 'object' && HEIGHTS.alchemist) Object.assign(HEIGHTS.alchemist, { 'Rolling Meteor': 'high', 'Falling Mountain': 'high' });
{ const base = golemStart; golemStart = function (f, kind) {
  const r = base.apply(this, arguments), g = f.golem, o = other(f);
  if (HM_ON && kind === 'meteor' && g && g.act && g.act.kind === 'meteor') {
    if (o.hmS !== o.comboSerial || !(o.combo > 0) || o.hmC > o.combo) { o.hmS = o.comboSerial; o.hmN = 0; }
    const spent = (o.rises || '').split('B').length - 1 >= 2;
    g.act.v = spent || o.hmN >= 2 ? 2 : o.hmN; o.hmN++; o.hmC = o.combo; g.act.ox = o.x; g.act.oy = o.y; }
  return r; }; }
{ const base = golemHit; golemHit = function (f, o, h) {
  const a = f.golem && f.golem.act; if (!HM_ON || !a || a.kind !== 'meteor' || a.v == null || h.label !== 'Golem Meteor') return base.apply(this, arguments);
  arguments[2] = { ...h, label: HM_NAME[a.v] }; a.ht = a.t; a.hx = o.x; a.hy = o.y;
  return base.apply(this, arguments); }; }
// the dust of the landing (in the step, never in a drawing)
{ const base = golemUpdate; golemUpdate = function (f, o) {
  const r = base.apply(this, arguments), g = f.golem, a = g && g.act;
  if (HM_ON && a && a.kind === 'meteor' && a.v != null && a.t === HM_LAND[a.v]) { const P = hmPlace(f, g, a, a.t); dustAt(P.x, true); if (a.v === 2) { dustAt(P.x + 40 * g.facing, true); cracks(P.x + 60 * g.facing); sfx('bounce'); } else sfx('land'); game.shake = Math.max(game.shake, a.v === 2 ? 10 : 5); }
  return r; }; }
const hmE = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
// where it is at its own time t: x, height of its feet (or of the ball's middle)
function hmPlace(f, g, a, t) {
  const o = other(f), d = g.facing, su = GOLEM_ACT.meteor.su, hit = a.ht != null, px = clamp(hit ? a.hx : o.x, g.x - HM_X, g.x + HM_X), py = Math.min(hit ? a.hy : o.y, HM_TOP), th = hit ? a.ht : su + 2, L = HM_LAND[a.v], x0 = g.x + d * 34;
  if (a.v === 0) { const top = Math.max(0, py - 172), x = lerp(x0, px - d * 14, hmE((t - 5) / (th - 5))); // (its fists are 250 above its feet)
    if (t <= 5) return { x: x0, y: 0 }; if (t <= th) return { x, y: top * hmE((t - 5) / (th - 5)) };
    const u = (t - th) / (L - th); return { x: px - d * 14, y: u >= 1 ? 0 : Math.max(0, top * (1 - u * u) + 90 * 4 * u * (1 - u) * 0.6) }; }
  if (a.v === 1) { const r = 58, ty = py + 62; // (the ball's middle)
    if (t <= 6) return { x: x0, y: r }; if (t <= th) { const e = hmE((t - 6) / (th - 6)); return { x: lerp(x0, px - d * 20, e), y: lerp(r, ty, e) }; }
    const u = clamp((t - th) / (L - th), 0, 1), end = clamp(px + d * 60, WALL_L, WALL_R); return { x: lerp(px - d * 20, end, u), y: Math.max(r, lerp(ty, r, u * u) + 150 * 4 * u * (1 - u) * 0.55) }; }
  const up = py + 130; // 3: it hangs over them, then goes down with them
  if (t <= th - 2) return { x: px - d * 62, y: up }; if (t <= th) return { x: px - d * 62, y: lerp(up, py + 52, (t - th + 2) / 2) };
  const u = clamp((t - th) / (L - th), 0, 1); return { x: px - d * 62, y: (py + 52) * (1 - u * u) };
}
function hmBall(f, g, x, y, t, k) { // twelve stones packed round the glowing core, turning
  const pal = golemPal(f), d = g.facing, w = d * t * 0.42; ctx.save(); ctx.globalAlpha *= k;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gg = ctx.createRadialGradient(x, GROUND - y, 6, x, GROUND - y, 74); gg.addColorStop(0, `rgba(${pal.core},.75)`); gg.addColorStop(1, `rgba(${pal.core},0)`); ctx.fillStyle = gg; ctx.beginPath(); ctx.arc(x, GROUND - y, 74, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  for (let i = 0; i < 9; i++) { const an = w + i / 9 * Math.PI * 2; orStone(x + Math.cos(an) * 38, GROUND - y + Math.sin(an) * 38, 19, an + 0.4, pal, i % 3 === 0); }
  for (let i = 0; i < 3; i++) { const an = w * 1 + 0.5 + i * 2.1; orStone(x + Math.cos(an) * 13, GROUND - y + Math.sin(an) * 13, 20, an, pal, false); }
  ctx.strokeStyle = `rgba(${pal.hot},.8)`; ctx.lineCap = 'round'; for (const q of [0, 2.1, 4.2]) { ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, GROUND - y, 66, w * 1.3 + q, w * 1.3 + q + d * 0.9, d < 0); ctx.stroke(); }
  ctx.restore(); }
function hmDraw(f, g) {
  const a = g.act, d = g.facing, pal = golemPal(f), v = a.v, t = a.t, P = hmPlace(f, g, a, t), su = GOLEM_ACT.meteor.su, th = a.ht != null ? a.ht : su + 2, L = HM_LAND[v];
  const made = hmE(t / 5), back = hmE((t - HM_BACK[0]) / (HM_BACK[1] - HM_BACK[0])), m = Math.min(made, 1 - back), solid = clamp((m - 0.55) / 0.45, 0, 1);
  if (solid > 0) {
    if (v === 1) { // the ball and the trail behind it; it opens into the golem again on landing
      if (t > 6 && t < L) for (let i = 3; i > 0; i--) { const Q = hmPlace(f, g, a, Math.max(6, t - i * 1.2)); hmBall(f, g, Q.x, Q.y, t - i, 0.16 * solid); }
      if (t < L + 2) hmBall(f, g, P.x, P.y, t, solid); else mtBody(f, g, 'pound', 60, P.x, 0, MT_S, solid, 0);
    } else if (v === 0) { const up = t > 5 && t < L - 8, air = t < L; // both fists over its head all the way up, then it drops on its feet
      const gg = { ...g, facing: d, vy: up ? 5 : -5 }, q = t <= 5 ? 1 - 0.28 * Math.sin(t / 5 * Math.PI) : 1;
      ctx.save(); ctx.translate(P.x, GROUND - P.y); ctx.scale(1, q); ctx.translate(-P.x, -(GROUND - P.y));
      if (up) hmFists(f, gg, P); else mtBody(f, gg, air ? 'meteor' : 'pound', air ? 6 : 60, P.x, P.y, 1, solid, 0); ctx.restore();
      if (up && P.y > 24 && t <= th + 3) hmRays(P.x, GROUND - P.y, d, -1, pal, 1 - Math.max(0, t - th) / 4); }
    else { const PD = GOLEM_ACT.pound, tt = t <= th - 2 ? PD.su * Math.min(1, t / (th - 2)) : PD.su + Math.min(4, t - th + 2); // two fists over its head, then the hammer
      mtBody(f, { ...g, facing: d, vy: 0 }, 'pound', tt, P.x, P.y, 1.12, solid, 0); if (t > th - 2 && t < L) hmRays(P.x + d * 60, GROUND - P.y - 60, d, 1, pal, 0.9);
      if (t >= L && t < L + 12) { const e = (t - L) / 12; ctx.save(); ctx.strokeStyle = `rgba(${pal.hot},${1 - e})`; for (const [r, w] of [[190, 7], [120, 4]]) { ctx.lineWidth = w * (1 - e); ctx.beginPath(); ctx.ellipse(P.x + d * 60, GROUND, r * (0.25 + 0.75 * e), r * 0.17 * (0.25 + 0.75 * e), 0, 0, Math.PI * 2); ctx.stroke(); } ctx.restore(); } } }
  if (solid < 1) { ctx.save(); ctx.globalAlpha *= 1 - solid; const e = m * m * (3 - 2 * m), cy = v === 1 && t < 20 ? P.y - 62 : P.y;
    for (let i = 0; i < OR_N; i++) { const [rx, ry, rs, rot] = orSlot(g, i, 0), [px, py] = MT_PTS[i]; orStone(lerp(rx, P.x + d * px, e), lerp(ry, GROUND - cy - py, e) - Math.sin(e * Math.PI) * 24, lerp(rs, 19, e), lerp(rot, i * 0.4, e), pal, e > 0.15 && e < 0.95); }
    ctx.restore(); }
}
const hmFists = (f, g, P) => mtBody(f, g, 'meteor', 6, P.x, Math.max(P.y, 0.1), 1, 1, 0);
function hmRays(x, y, d, dir, pal, k) { // lines of speed behind a body going up (dir -1) or down (1)
  if (k <= 0) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) { const X = x + (i - 2.5) * 19, l = 60 + (i * 37 % 50); ctx.strokeStyle = `rgba(${i % 2 ? pal.core : pal.hot},${0.4 * k})`; ctx.lineWidth = 3 + i % 3; ctx.beginPath(); ctx.moveTo(X, y - dir * 20); ctx.lineTo(X, y - dir * (20 + l)); ctx.stroke(); }
  ctx.restore(); }
{ const base = mtDraw; mtDraw = function (f, g) { if (!HM_ON || !g.act || g.act.kind !== 'meteor' || g.act.v == null) return base.apply(this, arguments); hmDraw(f, g); }; }
