// Lyra casts with her staff RAISED (1.7.17, owner: 'her attacks look like staff blows, she should only raise it up').
// Drawing only: frames, hit boxes (spell circles) and spell origins (lyraTip) are unchanged.
// Not for the Desperate Staff Ram (Guard Dash: the staff itself is the hit) or grabs.
let LY_RAISE_ON = true;
const LY_RAISE_W = { t: -2, c: 0, a1u: 100, a1l: 150, a2u: 20, a2l: 100 }, LY_RAISE = { t: -4, c: 0, a1u: 168, a1l: 176, a2u: 20, a2l: 100 }, LY_RAISE_OUT = 6;
function lyRaiseOn(f) { const mv = f && f.state === 'attack' && f.move; return !!(LY_RAISE_ON && mv && f.key === 'psychic' && !mv.kTackle && !mv.grab && !mv.throw && mv.id !== 'l3fail' && !/Staff Ram|Guard Dash|Grab|Throw/.test(mv.label || '')); }
function lyRaisePose(f, p) { // legs/body from the move, arms raised: wind over the start-up, held through active, eased out over the last 6F
  const mv = f.move, su = Math.max(1, mv.startup || 1), mf = f.mf || 0, tot = su + (mv.active || 0) + (mv.recovery || 0);
  let k, W;
  if (mf < su) { const u = Math.min(1, mf / su); W = {}; for (const n in LY_RAISE) W[n] = LY_RAISE_W[n] + (LY_RAISE[n] - LY_RAISE_W[n]) * u; k = Math.min(1, mf / 3); }
  else { W = LY_RAISE; k = Math.max(0, Math.min(1, (tot - mf) / LY_RAISE_OUT)); }
  const q = Object.assign({}, p); for (const n in W) q[n] = p[n] == null ? W[n] : p[n] + (W[n] - p[n]) * k; return q;
}
{ const base = lyAimPose; lyAimPose = function (f) { if (f && f.lyRaiseDraw) return null; return base.apply(this, arguments); }; }
{ const base = sigDisplayPose; sigDisplayPose = function (f) { const p = base.apply(this, arguments); if (!f || !f.lyRaiseDraw || !p) return p; return lyRaisePose(f, p); }; }
{ const base = drawFighter; drawFighter = function (f) {
  if (!lyRaiseOn(f)) return base.apply(this, arguments);
  const sp = f.lySpin; f.lyRaiseDraw = true; f.lySpin = null;
  try { return base.apply(this, arguments); } finally { f.lyRaiseDraw = false; f.lySpin = sp; }
}; }
