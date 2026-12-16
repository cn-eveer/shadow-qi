// Every ↓ + button attack is a CROUCHING attack (1.7.16, owner): the body is drawn down in the crouch (torso, hips, legs, head follow the fighter's crouch pose),
// the arms / weapon keep the blow's own pose, the kicking leg (the one furthest from the crouch) stays out. Look only: hit boxes and frames are unchanged.
const CP_ON = true, CP_TORSO = 0.75, CP_KICK = 0.8;
const _cpUpdatePose = updatePose;
updatePose = function (f) {
  _cpUpdatePose(f);
  if (!CP_ON || f.state !== 'attack' || !f.move || !f.move.crouch || f.y > 0 || !f.pose) return;
  const c = POSES[f.ch.crouchPose || 'crouch'], p = { ...f.pose };
  const d1 = Math.abs(wrap180(p.l1u - c.l1u)) + Math.abs(wrap180(p.l1l - c.l1l));
  const d2 = Math.abs(wrap180(p.l2u - c.l2u)) + Math.abs(wrap180(p.l2l - c.l2l));
  const keep = d1 >= d2 ? 1 : 2, kd = Math.max(d1, d2);
  const kk = kd > 40 ? CP_KICK : 0; // (a real kick keeps its leg; a punch lets both legs crouch)
  for (const n of [1, 2]) for (const s of ['u', 'l']) { const key = 'l' + n + s, w = n === keep ? kk : 0; p[key] = c[key] + wrap180(p[key] - c[key]) * w; }
  p.t = c.t + wrap180(p.t - c.t) * (1 - CP_TORSO);
  if (c.hd != null && p.hd != null) p.hd = c.hd + (p.hd - c.hd) * (1 - CP_TORSO);
  f.pose = p;
  f.hipUp = hipFor(p);
};
