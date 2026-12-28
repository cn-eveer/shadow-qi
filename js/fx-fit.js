'use strict';
/* ================= the picture ends where the blow ends (1.8.4, owner) =================
   Effects that were drawn ON the opponent although the move did not reach them (Aldric's light, Kagura's lanterns, the blasts of the Lv2 / Lv3 supers) or that stood
   taller / wider than what hits (Lyra's circles and light, Kappa's water).
   fxOn(f, o): who or where an effect is drawn: the opponent while the blow of this moment reaches them, otherwise a spot in front of the user inside the blow's own box.
   FX_FIT = false: the old drawing. */
let FX_FIT = true;
const FX_NEAR = 4; // px of tolerance round the box
function fxRow(mv, mf) { const H = mv && mv.kHits; if (!H) return null; let r = H[0]; for (const h of H) if (h.su - 1 <= mf + 1) r = h; return r; }
function fxReaches(f, o, a) { const s = f.ch.scale, hu = hurtbox(o, true); if (!hu || !a) return !!hu;
  const p = f.x + f.facing * a[0] * s, q = f.x + f.facing * a[1] * s, x0 = Math.min(p, q, f.x) - FX_NEAR, x1 = Math.max(p, q, f.x) + FX_NEAR, y0 = f.y + a[2] * s - FX_NEAR, y1 = f.y + a[3] * s + FX_NEAR;
  return hu.x1 > x0 && hu.x0 < x1 && hu.y1 > y0 && hu.y0 < y1; }
function fxOn(f, o) { const mv = f.move, a = mv && (mv.hitbox || (fxRow(mv, f.mf) || {}).a);
  if (!FX_FIT || !a || f.hitConnected || caughtIn(o) || fxReaches(f, o, a)) return o;
  const s = f.ch.scale, x = clamp(f.x + f.facing * Math.min(a[1] * 0.55, 150) * s, WALL_L, WALL_R), y = f.y > 0 ? Math.max(0, f.y + s * (a[2] + a[3]) / 2 - 80) : 0;
  return { x, y, ch: o.ch, state: 'stand', facing: o.facing }; }
// the lantern ring of Kagura's supers: round the opponent once a blow has met them (or can), else in front of him
function fxRing(f, o) { const mv = f.move; if (!FX_FIT || f.hitConnected || caughtIn(o)) { if (mv) mv.fxHeld = true; return o; } if (mv.fxHeld) return o; const p = fxOn(f, o); return p; }
// Lyra: → → + J is the plain Psychic Lift against someone who only jumps (Levitate, the juggle version, can only touch a juggled opponent: it drew its pillar through a jumper)
{ const base = resolveSpecial; resolveSpecial = function (f, o, inp) { const r = base.apply(this, arguments);
  return FX_FIT && f && f.key === 'psychic' && r === 'jLift' && o && !caughtIn(o) && !(inp && inp.down) ? 'psyLift' : r; }; }
// Tetsu: once the hit window of a rush is closed (js/tetsu-cap.js) he stops there: he used to run on into them with a palm that could not hit
{ const base = update; update = function (f, o) { const mv = FX_FIT && f && f.key === 'brawler' && f.state === 'attack' ? f.move : null, x = mv && mv.tcCut ? f.x : null, r = base.apply(this, arguments);
  if (x != null && f.move === mv && f.state === 'attack' && (f.x - x) * f.facing > 0) { f.x = x; f.vx = 0; }
  return r; }; }
