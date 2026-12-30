'use strict';
/* ================= owner tuning (1.7.23) =================
   (1) Tetsu: wherever he had ARMOR he is now INVINCIBLE (his armoured techniques, the armour left after a cancel, the Guard Dash, every attack while
       powered up). Throws and supers still hit him, as they did through armour.
   (2) Mirai: every attack made in the AIR is invincible (was one hit of armour). Anti-air blows still land, as for the other air-invincible moves.
       Jet Charge's rise (a ground technique) is not counted.
   (3) Miles: every attack starts in about half the frames (barrage steps too).
   OT_ON = false to measure without it. */
let OT_ON = true;
// 1.8.4 (owner: Jesse always lost to it, and powered up it was too strong): the invincibility covers only the START-UP of his armoured techniques (and the cover after a
//       ↓ cancel), and never against a SHOT; after that, against shots, in the Guard Dash and in the attacks that are only armoured because he is powered up, it is armor again
//       (js/hits.js: one hit is soaked, the second stops him).
const otArm = d => { const k = d.kAwake; d.kAwake = 0; try { return hasArmor(d); } finally { d.kAwake = k; } };
const otTetsu = (d, h) => d.key === 'brawler' && !h.proj && !(typeof pwaTetsu === 'function' && pwaTetsu(d)) /* (1.8.7: powered up it is armor, not invincibility) */ && (d.cancelArmorT > 0 || (d.state === 'attack' && d.move && !d.move.super && !d.move.parry && !d.move.kTackle && d.mf <= d.move.startup && otArm(d)));
const otMirai = d => d.key === 'mirai' && isSpec(d) && d.y > 0 && d.state === 'attack' && d.move && !d.move.super && !d.move.parry && d.move.id !== 'mrUpper';
// 1.8.4 (owner: Mirai must lose to armored attacks): her air attacks are not invincible against the blow of an ARMORED attack (a technique with armor at any frame, the Guard Dash, a
//       powered-up Tetsu), and one air attack of hers uses up only one hit of armor, however many times it hits.
function otArmored(a) { const m = a && a.state === 'attack' && a.move; if (!m || m.super || m.parry) return false; if (m.otArmed == null) m.otArmed = !!(m.kTackle || armorProbe(a) || (a.key === 'brawler' && a.kAwake > 0)); return m.otArmed; }
{ const base = hasArmor; hasArmor = function (f) { if (OT_ON && f && otMirai(f)) return false; return base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  if (OT_ON && d && h && !h.superHit && !(a && a.move && a.move.super)) {
    if (otTetsu(d, h) && !h.grab && !(a && a.move && a.move.kGrab)) return null;
    if (otMirai(d) && !aaBlow(a, h) && !otArmored(a)) return null;
    if (a && a.key === 'mirai' && a.y > 0 && a.state === 'attack' && d.armorHits > 0 && d.mrArm === a.serial + '/' + d.serial) d.armorHits = 0; } // (the later hits of the same air attack do not wear the armor down)
  const r = base.apply(this, arguments);
  if (OT_ON && r === 'armor' && a && a.key === 'mirai' && a.y > 0) d.mrArm = a.serial + '/' + d.serial;
  return r; }; }
const ML_AIR_OUT = 8;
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
  if (f.y > 0 && m.normal && !m.kAirTech && !m.grab && (m.active || 0) > 0) { m.active += ML_AIR_OUT; if (m.kHits) m.kHits = m.kHits.map((h, i, H) => i === H.length - 1 && h.act != null ? { ...h, act: h.act + ML_AIR_OUT } : h); } // (a jump kick stays out until he comes down to them, as everyone else's does: the halved start-up ended it above their head, 1.8.5)
  if (typeof flFd === 'function') flFd(f, m);
  return r; }; }
