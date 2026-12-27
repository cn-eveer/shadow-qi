'use strict';
/* ================= the Guard Dash ガードダッシュ (↓ + P + K): only a LOW stops it, a jump avoids it (1.8.4, owner) =================
   From its first frame to the end of its blow (gdHold): every blow that is not a low is soaked (he takes the damage and runs on), however many there are, whatever the guard meter says:
   armor breaks, overheads, heavy shots, the second hit of a flurry. Parries and counter stances do not answer it (they are run over; plain guarding does stop it). Throws pass through him. A low (下段, shots along the floor too) stops him and hurts as usual.
   Jumping over it: js/priority-rules.js (1) and js/dash-under.js. Guarding it is as before (-6). Two dashes still bounce off each other (prClash). Its recovery has no protection at all.
   Exception: Lv2 / Lv3 supers still go through. GD_ON = false to measure without it. Loaded after every other applyHit / hasArmor wrapper. */
let GD_ON = true, GD_SOAK = false; // (GD_SOAK: the blow being resolved is one he runs through; read in js/hits.js and js/priority-rules.js)
const gdHold = d => { const m = GD_ON && d && d.state === 'attack' && d.move; return !!m && !!(m.kTackle || m.id === 'alDesperate') && d.y <= 12 && (d.pre > 0 || d.mf <= m.startup + (m.active || 0)); };
{ const base = hasArmor; hasArmor = function (f) { return GD_SOAK && gdHold(f) ? true : base.apply(this, arguments); }; }
{ const base = applyHit; applyHit = function (a, d, h) {
  if (a && h && d && a !== d && gdHold(a) && a.move && !h.proj && d.state === 'attack' && d.move && (d.move.parry || d.move.deflect || d.move.counterVanish)) { // (a parry, a decoy or a counter stance does not answer it: he runs them over)
    const m = d.move, s = [m.parry, m.deflect, m.counterVanish]; m.parry = false; m.deflect = null; m.counterVanish = false; try { return base.apply(this, arguments); } finally { [m.parry, m.deflect, m.counterVanish] = s; } }
  if (!a || !h || a === d || !gdHold(d)) return base.apply(this, arguments);
  const mv = a.state === 'attack' && a.move; if (h.superHit || (mv && mv.super && !mv.kTackle) || prLow(a.key, mv, h)) return base.apply(this, arguments);
  if (h.grab || (mv && (mv.grab || mv.kGrab))) return null;
  const was = GD_SOAK; GD_SOAK = true; d.armorHits = 0; try { return base.apply(this, arguments); } finally { GD_SOAK = was; } }; }
const gdLowPair = (a, d) => { const L = f => !!(f.state === 'attack' && f.move && prLow(f.key, f.move)); return (gdHold(a) && L(d)) || (gdHold(d) && L(a)); }; // (a low dash against a Guard Dash: the low wins, they do not bounce off each other)
