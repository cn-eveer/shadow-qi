'use strict';
/* ================= owner tuning (1.7.23) =================
   (1) Tetsu: wherever he had ARMOR he is now INVINCIBLE (his armoured techniques, the armour left after a cancel, the Guard Dash, every attack while
       powered up). Throws and supers still hit him, as they did through armour.
   (2) Mirai: every attack made in the AIR is invincible (was one hit of armour). Anti-air blows still land, as for the other air-invincible moves.
       Jet Charge's rise (a ground technique) is not counted.
   (3) Miles: every attack starts in about half the frames (barrage steps too).
   OT_ON = false to measure without it. */
let OT_ON = true;
const otTetsu = d => d.key === 'brawler' && (d.cancelArmorT > 0 || (d.state === 'attack' && d.move && !d.move.super && !d.move.parry && (d.move.kTackle || hasArmor(d))));
const otMirai = d => d.key === 'mirai' && isSpec(d) && d.y > 0 && d.state === 'attack' && d.move && !d.move.super && !d.move.parry && d.move.id !== 'mrUpper';
{ const base = hasArmor; hasArmor = function (f) { if (OT_ON && f && otMirai(f)) return false; return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  if (OT_ON && d && h && !h.superHit && !(a && a.move && a.move.super)) {
    if (otTetsu(d) && !h.grab && !(a && a.move && a.move.kGrab)) return null;
    if (otMirai(d) && !aaBlow(a, h)) return null; }
  return base.apply(this, arguments); }; }
const ML_SU = su => Math.max(5, Math.round(su / 2));
if (typeof MBS === 'object') for (const S of Object.values(MBS)) { const su = ML_SU(S.su); S.sc *= su / S.su; S.su = su; }
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments);
  const m = f && f.key === 'miles' && f.state === 'attack' ? f.move : null;
  if (!OT_ON || !m || m.otDone || m.mbN || m.parry || m.kPower || !(m.startup < 900)) return r;
  m.otDone = true;
  const cur = (f.pre || 0) + (m.hitbox && m.hitFrom != null ? m.hitFrom : m.startup) + 1; let cut = cur - Math.max(5, Math.round(cur / 2));
  const fromPre = Math.min(f.pre || 0, cut); f.pre -= fromPre; cut -= fromPre; if (m.preTotal != null) m.preTotal = f.pre;
  cut = Math.min(cut, Math.max(0, m.startup - 3));
  if (cut > 0) { m.startup -= cut; if (m.hitFrom != null) m.hitFrom = Math.max(1, m.hitFrom - cut); if (m.kHits) m.kHits = m.kHits.map(h => ({ ...h, su: Math.max(2, h.su - cut) })); }
  if (typeof flFd === 'function') flFd(f, m);
  return r; }; }
