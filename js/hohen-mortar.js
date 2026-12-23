'use strict';
/* ================= Hohen: Mortar shows itself (1.7.23) =================
   Three orders bring the golem out of the ring's stones:
   → → + U Stone Ward: it walks the stone wall forward.   → → + I Comet Lance: it fires the lance from its hip
   (on a juggled opponent: it leaps and comes down on them).   ← ← + U Collapse: it stands up on the spot and slams both fists.
   Drawing only: frames, damage and hit boxes are the orders' own (the blow's stones are still drawn). Loaded after hohen-styles.js.
   MT_ON = false: stones only. */
let MT_ON = true;
const MT_S = 0.75, MT_BACK = 45; // drawn size, and how far behind the spot it stands (so its fists land on the spot)
// the golem itself: the old stone figure, standing at x (lifted by y), playing one of its own blows at its own time t
function mtBody(f, g, kind, t, x, y, size, alpha, sink) {
  const m = { golem: { x, y, facing: g.facing, act: { kind, t, hit: false }, hold: null, broken: false, hidden: false, spd: 0, ph: 0, vy: g.vy, hp: 1, max: 1, life: GOLEM_LIFE, flash: 0, crouch: false }, pillars: [], state: 'attack', st: 0, side: f.side, alt: f.alt, fuseT: 0, ch: f.ch, bare: true };
  const was = OR_ON; OR_ON = false; ctx.save();
  try { ctx.globalAlpha *= alpha; ctx.translate(x, GROUND - y + sink); ctx.scale(size, size); ctx.translate(-x, -(GROUND - y)); drawGolem(m); }
  finally { ctx.restore(); OR_ON = was; }
}
const MT_KINDS = { shield: 1, tackle: 1, meteor: 1, collapse: 1 };
function mtDraw(f, g) {
  const a = g.act, k = a.kind, A = GOLEM_ACT[k], d = g.facing, pal = golemPal(f);
  const up = k === 'meteor' ? clamp(a.t / 4, 0, 1) : clamp((a.t - A.su * 0.3) / (A.su * 0.45), 0, 1), gone = clamp((a.t - A.su - A.ac - 4) / Math.max(6, A.rec - 4), 0, 1);
  if (k === 'collapse') { const S = OR_SHAPE.collapse, P = GOLEM_ACT.pound, spot = g.x + d * S.spot[0];
    if (a.t <= A.su) { const q = a.t / A.su; ctx.save(); ctx.strokeStyle = `rgba(${pal.core},${0.25 + 0.6 * q})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(spot, GROUND - S.spot[1], S.r * (1.5 - 0.5 * q), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } // where it will strike: seen coming
    if (up <= 0 || gone >= 1) return;
    const t = a.t <= A.su ? a.t / A.su * P.su : P.su + (a.t - A.su); // (its own two-fist slam, timed so the fists are down as the blow lands)
    return mtBody(f, g, 'pound', t, spot - d * MT_BACK, 0, MT_S, Math.min(1, up * 1.4) * (1 - gone), (1 - up) * 50 + gone * 24); }
  if (up <= 0 || gone >= 1) return;
  const q = clamp((a.t - A.su) / 3, 0, 1); // (steps in with the blow, as the stones stretch out)
  const x = k === 'meteor' ? g.x : k === 'shield' ? g.x + d * lerp(-34, 22, q) : g.x + d * lerp(-52, -24, q);
  mtBody(f, g, k, a.t, x, k === 'meteor' ? g.y : 0, k === 'meteor' ? 1 : MT_S, Math.min(1, up * 1.4) * (1 - gone), k === 'meteor' ? 0 : (1 - up) * 50 + gone * 24);
}
{ const base = orDrawBlow; orDrawBlow = function (f, g, back) {
  if (!MT_ON || !g.act || !MT_KINDS[g.act.kind]) return base.apply(this, arguments);
  if (back) mtDraw(f, g);
  if (g.act.kind !== 'collapse') return base.apply(this, arguments); }; }
