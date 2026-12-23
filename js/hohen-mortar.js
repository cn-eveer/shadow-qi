'use strict';
/* ================= Hohen: Mortar shows itself (1.7.23) =================
   Three orders turn the circling stones INTO the golem (the ring is gone while it stands; it breaks back into the ring):
   → → + U Stone Ward: it walks the stone wall forward.   → → + I Comet Lance: it fires the lance from its hip
   (on a juggled opponent: it leaps and comes down on them).   ← ← + U Collapse: it stands up on the spot and slams both fists.
   Drawing only: frames, damage and hit boxes are the orders' own (the blow's stones are still drawn). Loaded after hohen-styles.js.
   MT_ON = false: stones only. */
let MT_ON = true;
const MT_S = 0.75, MT_BACK = 45;
const MT_PTS = [[-18, 14], [18, 14], [-12, 36], [12, 36], [-22, 64], [22, 64], [0, 72], [-42, 93], [42, 93], [0, 114], [-44, 50], [44, 50]]; // where each of the ring's twelve stones goes in its body // drawn size, and how far behind the spot it stands (so its fists land on the spot)
// the golem itself: the old stone figure, standing at x (lifted by y), playing one of its own blows at its own time t
function mtBody(f, g, kind, t, x, y, size, alpha, sink) {
  const m = { golem: { x, y, facing: g.facing, act: { kind, t, hit: false }, hold: null, broken: false, hidden: false, spd: 0, ph: 0, vy: g.vy, hp: 1, max: 1, life: GOLEM_LIFE, flash: 0, crouch: false }, pillars: [], state: 'attack', st: 0, side: f.side, alt: f.alt, fuseT: 0, ch: f.ch, bare: true };
  const was = OR_ON; OR_ON = false; ctx.save();
  try { ctx.globalAlpha *= alpha; ctx.translate(x, GROUND - y + sink); ctx.scale(size, size); ctx.translate(-x, -(GROUND - y)); drawGolem(m); }
  finally { ctx.restore(); OR_ON = was; }
}
const MT_KINDS = { shield: 1, tackle: 1, meteor: 1, collapse: 1 };
// how far the stones have become the golem (0 ring → 1 golem), and where it stands
function mtState(f, g) {
  const a = g.act; if (!MT_ON || !a || !MT_KINDS[a.kind]) return null;
  const k = a.kind, A = GOLEM_ACT[k], d = g.facing, end = A.su + A.ac + 4;
  const made = k === 'meteor' ? clamp(a.t / 6, 0, 1) : clamp(a.t / (A.su * 0.8), 0, 1), back = clamp((a.t - end) / Math.max(8, A.rec - 4), 0, 1);
  let x = g.x, y = 0, size = MT_S, q = clamp((a.t - A.su) / 3, 0, 1); // (steps in with the blow, as the stones stretch out)
  if (k === 'collapse') x = g.x + d * (OR_SHAPE.collapse.spot[0] - MT_BACK);
  else if (k === 'meteor') { y = g.y; size = 1; }
  else x = k === 'shield' ? g.x + d * lerp(-34, 22, q) : g.x + d * lerp(-52, -24, q);
  return { m: Math.min(made, 1 - back), x, y, size };
}
function mtDraw(f, g) {
  const a = g.act, k = a.kind, A = GOLEM_ACT[k], pal = golemPal(f), S0 = mtState(f, g);
  const solid = clamp((S0.m - 0.55) / 0.45, 0, 1);
  if (k === 'collapse' && a.t <= A.su) { const S = OR_SHAPE.collapse, spot = g.x + g.facing * S.spot[0], w = a.t / A.su; ctx.save(); ctx.strokeStyle = `rgba(${pal.core},${0.25 + 0.6 * w})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(spot, GROUND - S.spot[1], S.r * (1.5 - 0.5 * w), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } // where it will strike: seen coming
  if (solid > 0) { const P = GOLEM_ACT.pound, t = k === 'collapse' ? (a.t <= A.su ? a.t / A.su * P.su : P.su + (a.t - A.su)) : a.t; // (collapse: its own two-fist slam, timed so the fists are down as the blow lands)
    mtBody(f, g, k === 'collapse' ? 'pound' : k, t, S0.x, S0.y, S0.size, solid, 0); }
  if (solid < 1) { const e = S0.m * S0.m * (3 - 2 * S0.m); // the stones on their way
    ctx.save(); ctx.globalAlpha *= 1 - solid;
    for (let i = 0; i < OR_N; i++) { const [rx, ry, rs, rot] = orSlot(g, i, 0), [px, py] = MT_PTS[i];
      orStone(lerp(rx, S0.x + g.facing * px * S0.size, e), lerp(ry, GROUND - S0.y - py * S0.size, e) - Math.sin(e * Math.PI) * 24, lerp(rs, 19 * S0.size, e), lerp(rot, i * 0.4, e), pal, e > 0.15 && e < 0.95); }
    ctx.restore(); }
}
{ const base = orDrawRing; orDrawRing = function (f, g, front) { if (mtState(f, g)) return; return base.apply(this, arguments); }; } // (the stones ARE the golem: no ring while it stands)
{ const base = drawGolemFront; drawGolemFront = function (f) { // no other stone shape gathers during these three wind-ups
  const g = f.golem, a = g && g.act, st = OR_STYLE; if (!MT_ON || !a || !MT_KINDS[a.kind] || a.t > GOLEM_ACT[a.kind].su) return base.apply(this, arguments);
  OR_STYLE = ''; try { return base.apply(this, arguments); } finally { OR_STYLE = st; } }; }
{ const base = orDrawBlow; orDrawBlow = function (f, g, back) {
  if (!MT_ON || !g.act || !MT_KINDS[g.act.kind]) return base.apply(this, arguments);
  if (back) mtDraw(f, g);
  if (g.act.kind !== 'collapse' && g.act.t > GOLEM_ACT[g.act.kind].su) return base.apply(this, arguments); }; }
