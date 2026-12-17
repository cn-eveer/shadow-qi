/* ===== move-style.js: every other fighter's moves look like a body, and look unlike each other =====
   What Kuro's motion layer (kuro-motion.js) does for him, for the other eight — without touching a single frame count, hit box or reach:
   1. Real joints. An elbow only bends one way, a knee the other, an arm only goes so far behind the back. Where a pose broke that, the limb is put back inside what a joint can do
      and then fitted onto the SAME hand / foot position again (kmFit), so the blow lands exactly where it did.
   2. Their own shape. While a move winds up (the tell, the wind-up, the startup) and while it recovers, each move leans, turns and sets its guard hand and its feet in a way of its own
      (the numbers are in move-style-data.js: tuned so no two moves of a fighter open the same way). The offsets are zero on the frames that can hit.
   Nothing here changes timing: the frames are the game's own. */
const MS = { on: true, real: true, style: true, vc: {}, D: (typeof MS_DATA !== 'undefined' ? MS_DATA : {}) };
// the channels of a move's own shape: lean, chest, head, shoulder turn, hip turn, head turn, then (arm: swing, bend) x 2 and (leg: swing, knee) x 2
const MS_CH = ['t', 'c', 'hd', 'tw', 'pt', 'hy', 'a1u', 'a1f', 'a2u', 'a2f', 'l1u', 'l1k', 'l2u', 'l2k'];
const MS_MAX = [16, 13, 10, 28, 28, 20, 40, 34, 40, 34, 22, 28, 22, 28];  // (how far each may go)
const MS_WEAPON_ARM = true;
const MS_ARM = { staff: 0.45, psychic: 0.8, paladin: 0.45, gunman: 0.55 }; // (a hand that holds a staff, a sword or a gun moves less: the weapon points where the forearm does)
const MS_Z = { staff: 1, psychic: 1 };
// Lyra and Jesse: ONE stance for each height, shared by every move of that height, so the height can be read from the pose before the blow comes
// (high: tall and leaning back, hand up | mid: square, hand at the chest | low: crouched, hand to the floor | 頭上 overhead: reaching high, looking up, feet off the ground).
// Same order as MS_CH. Each move keeps a small mark of its own on top of its height's stance (MS_HRES).
const MS_H = {
  psychic: {
    high: [-6, -5, -8, -8, 0, 6, 34, 10, 20, 8, 0, 0, 0, 0],
    mid:  [3, 0, 0, 0, 0, 0, 16, 0, 16, 0, 4, -8, -4, -8],
    low:  [14, 8, 6, 10, 6, 0, -30, 6, -14, 0, 14, -26, -10, -26],
    ovh:  [-8, -6, -10, 0, 0, 0, 40, 4, 40, 4, 18, -18, 8, -22],
  },
  gunman: {
    high: [-8, -6, -8, -10, -6, 8, 38, 6, 16, 14, 0, 0, 0, 0],
    mid:  [3, 0, 0, 14, 10, -6, 12, -8, -10, 24, 4, -10, -4, -10],
    low:  [14, 8, 6, 10, 6, 0, -26, 4, -22, 8, 14, -28, -10, -28],
    ovh:  [-10, -6, -10, 0, 0, 0, 40, 4, 36, 10, 20, -20, 8, -24],
  },
};
const MS_HRES = 0.4;   // (how much of a move's own mark is kept on top of its height's stance)
// the one height of a move, as the game reads it: from a jump or a leap it comes from above (頭上); else the height table; else low if it says so; else mid
function msHeight(f, mv) {
  if (mv.msH) return mv.msH; // (read once, when the move starts: it keeps its stance through a leap)
  return (mv.msH = msHeight0(f, mv));
}
function msHeight0(f, mv) {
  if ((f.y || 0) > 12 || mv.overhead || mv.ovh || mv.meteor) return 'ovh';
  const t = typeof heightOfLabel === 'function' ? heightOfLabel(f.key, mv.label) || mv.height : mv.height;
  return t === 'ovh' || t === 'high' || t === 'low' || t === 'mid' ? t : mv.low ? 'low' : 'mid';
}
function msVec(f, mv, v) {   // the shape for this move: its height's stance plus its own small mark
  const H = MS_H[f.key]; if (!H) return v;
  const c = msHeight(f, mv), ck = f.key + c + msKey(mv); if (MS.vc[ck]) return MS.vc[ck];
  const b = H[c]; return (MS.vc[ck] = b.map((x, i) => x + (v ? v[i] * MS_HRES : 0)));
}
function msKey(mv) {
  if (mv.msK) return mv.msK;
  return (mv.msK = mv.strKey ? 'str:' + mv.strKey : mv.normal && mv.stance && mv.kind != null && !mv.inString ? mv.stance + mv.kind + mv.str : mv.id ? 'sp:' + mv.id : mv.label || '?');
}
// ---- 1. real joints
const msWrap = a => ((a + 180) % 360 + 360) % 360 - 180;
function msCanon(p) { // (angles are the same turned a whole circle: keep each limb's upper angle in -180..180 and the lower angle the same distance from it)
  let q = null;
  for (const L of ['a1', 'a2', 'l1', 'l2']) { const u = p[L + 'u'], w = msWrap(u); if (w !== u) { if (!q) q = { ...p }; q[L + 'u'] = w; q[L + 'l'] = p[L + 'l'] + (w - u); } }
  return q || p;
}
function msRealize(p, live) {
  if (!p || !KM.limit) return p;
  p = msCanon(p); const q = kmLimit(p); let out = q;
  for (const L of ['a1', 'a2', 'l1', 'l2'])
    if (Math.abs(q[L + 'u'] - p[L + 'u']) > 0.3 || Math.abs(q[L + 'l'] - p[L + 'l']) > 0.3) out = kmFit(out, L, kmContact(p, L)); // (back inside the joint's range, on the same hand / foot position)
  out = msCanon(out);
  if (!live) out = kmLimit(out); // (and where the same spot can't be reached inside the range, the limb stops at the range: only on frames that can't hit, so a hand never falls short of its blow)
  return out;
}
// ---- 2. a move's own shape, and when it shows
const msEase = k => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const msLive = (f, mv) => !(f.pre > 0) && f.mf >= (mv.hitFrom != null ? Math.min(mv.startup, mv.hitFrom) : mv.startup) && f.mf < mv.startup + (mv.active || 1);
function msEnv(f, mv) { // how much of the move's own shape shows right now: gt for the body (the lean and the turns: through the strike too), gl for the limbs (never on a frame that can hit)
  const S = mv.hitFrom != null ? Math.min(mv.startup, mv.hitFrom) : mv.startup, A = mv.active || 1, pre = mv.preTotal || 0, lead = pre + S, rin = Math.min(6, Math.max(1, Math.round(lead * 0.25))), fade = Math.min(8, Math.max(1, Math.round(lead * 0.2)));
  if (f.pre > 0 || f.mf < S) { const u = f.pre > 0 ? pre - f.pre : pre + f.mf, gi = msEase((u + 1) / rin); return { gt: gi, gl: gi * msEase((lead - u) / fade) }; }
  if (f.mf < S + A) return { gt: 1, gl: 0 }; // (the frames that can hit)
  const r = f.mf - (S + A - 1), Rr = Math.max(2, mv.recovery || 0), gi = msEase(r / 2), go = r < Rr * 0.5 ? 1 : 1 - msEase((r - Rr * 0.5) / (Rr * 0.5));
  return { gt: go, gl: gi * go }; // (the body keeps its shape from the strike into the recovery and lets go of it with the limbs)
}
function msApplyVec(P, v, gt, gl, ak) {
  const q = { ...P };
  for (let i = 0; i < MS_CH.length; i++) { const k = MS_CH[i], x = v[i] * (i < 6 ? gt : gl); if (!x) continue;
    if (i < 6) q[k] = (q[k] || 0) + x;
    else if (k === 'a1u') { q.a1u += x * ak; q.a1l += x * ak; } else if (k === 'a1f') q.a1l += x * ak; else if (k === 'a2u') { q.a2u += x * ak; q.a2l += x * ak; } else if (k === 'a2f') q.a2l += x * ak;
    else if (k === 'l1u') { q.l1u += x; q.l1l += x; } else if (k === 'l1k') q.l1l += x; else if (k === 'l2u') { q.l2u += x; q.l2l += x; } else if (k === 'l2k') q.l2l += x; }
  return q;
}
// the whole look of one frame: the move's shape put on the pose, then (on a frame that can hit) each hand and foot put back where it was, then the joints' limits
function msStyled(P, v, env, ak, live) {
  let q = (env.gt > 0.001 || env.gl > 0.001) ? msApplyVec(P, v, env.gt, env.gl, ak) : P;
  if (live && q !== P) for (const L of ['a1', 'a2', 'l1', 'l2']) q = kmFit(q, L, kmContact(P, L));
  const r = msRealize(q, live);
  return r;
}
// ---- hooking in (non-Kuro fighters only). This is a DRAWING layer: the pose the game plays with (its hit boxes, hurt boxes, reach and timing) is left exactly as it was; only the
// pose that is drawn is tidied and given its shape, so no blow, no guard and no frame can change.
function msDisplayPose(f) { const r = msDisplayPose0(f), p = f.pose; return MS_WEAPON_ARM && f && f.key === 'paladin' && f.state === 'attack' && r && p && r !== p ? { ...r, a1u: p.a1u, a1l: p.a1l, za1: p.za1 } : r; } // (1.7.16, owner 'hit box = drawing': Aldric's sword points along his forearm and its box reads the game's pose: the sword arm is drawn as the game holds it)
function msDisplayPose0(f) {
  const p = f.pose; if (!MS.on || !p || f.key === 'ninja') return p;
  const mv = f.state === 'attack' && f.move, D = mv && MS.style && MS.D[f.key], v0 = D && D[msKey(mv)], v = typeof sigWindV === 'function' ? sigWindV(f, mv, mv && MS.style && MS_H[f.key] ? msVec(f, mv, v0) : v0) : (mv && MS.style && MS_H[f.key] ? msVec(f, mv, v0) : v0);
  if (!v) return MS.real ? msRealize(p, !!(mv && msLive(f, mv))) : p;
  return msStyled(p, v, msEnv(f, mv), MS_ARM[f.key] != null ? MS_ARM[f.key] : 1, msLive(f, mv));
}
{ const base = drawFighter; drawFighter = function (f) {
    if (!f || !MS.on || f.key === 'ninja' || !f.pose) return base.apply(this, arguments);
    const keep = f.pose; f.pose = msDisplayPose(f);
    try { return base.apply(this, arguments); } finally { f.pose = keep; } }; }
// (whatever lays a reaction on top of a pose — hit-react.js — puts Kuro's through his own limits; the others are tidied when drawn)
function poseFix(f, q) { return f && f.key === 'ninja' && typeof kmLimit === 'function' ? kmLimit(q) : q; }
