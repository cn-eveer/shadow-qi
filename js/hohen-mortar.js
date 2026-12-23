'use strict';
/* ================= Hohen: Mortar shows itself (1.7.23) =================
   ← ← + U (Order: Collapse): the ring's stones gather on the spot, Mortar stands up out of them and brings both fists down.
   Drawing only: frames, damage and the hit circle are the order's own. Loaded after hohen-styles.js. MT_ON = false: the stone jaws. */
let MT_ON = true;
const MT_S = 0.75, MT_BACK = 45; // drawn size, and how far behind the spot it stands (so its fists land on the spot)
function mtDraw(f, g) {
  const a = g.act, A = GOLEM_ACT.collapse, P = GOLEM_ACT.pound, S = OR_SHAPE.collapse, d = g.facing, spot = g.x + d * S.spot[0], x = spot - d * MT_BACK, pal = golemPal(f);
  if (a.t <= A.su) { const k = a.t / A.su; ctx.save(); ctx.strokeStyle = `rgba(${pal.core},${0.25 + 0.6 * k})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(spot, GROUND - S.spot[1], S.r * (1.5 - 0.5 * k), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } // where it will strike: seen coming
  const up = clamp((a.t - A.su * 0.3) / (A.su * 0.45), 0, 1), gone = clamp((a.t - A.su - A.ac - 4) / Math.max(6, A.rec - 4), 0, 1);
  if (up <= 0 || gone >= 1) return;
  const t = a.t <= A.su ? a.t / A.su * P.su : P.su + (a.t - A.su); // (its own two-fist slam, timed so the fists are down as the blow lands)
  const m = { golem: { x, y: 0, facing: d, act: { kind: 'pound', t, hit: false }, hold: null, broken: false, hidden: false, spd: 0, ph: 0, hp: 1, max: 1, life: GOLEM_LIFE, flash: 0, crouch: false }, pillars: [], state: 'attack', st: 0, side: f.side, alt: f.alt, fuseT: 0, ch: f.ch, bare: true };
  const was = OR_ON; OR_ON = false; ctx.save();
  try { ctx.globalAlpha *= Math.min(1, up * 1.4) * (1 - gone); ctx.translate(x, GROUND + (1 - up) * 50 + gone * 24); ctx.scale(MT_S, MT_S); ctx.translate(-x, -GROUND); drawGolem(m); }
  finally { ctx.restore(); OR_ON = was; }
}
{ const base = orDrawBlow; orDrawBlow = function (f, g, back) {
  if (!MT_ON || !g.act || g.act.kind !== 'collapse') return base.apply(this, arguments);
  if (back) mtDraw(f, g); }; }
