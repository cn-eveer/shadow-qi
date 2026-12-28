'use strict';
/* ================= every parry answers everything (1.8.4, owner: 'parry working for low and body and air attacks and projectiles, everything; a successful parry gains more MP') =================
   All stances alike (Kuro, Tetsu, Mei, Aldric x3, Kappa, Jesse, Tanaka, Hohen, Kagura x2, Mirai, Uru; the kappa's shell and Hohen's countering golem too): low, body, head, attacks from the air,
   projectiles, Lyra's magic, armored attacks and armor breaks. There is no lows-only parry any more. NOT answered: throws, and the Guard Dash (js/guard-dash.js: it runs them over).
   What happens next is read off the picture (council, 1.8.4):
   - IT TOUCHED ME (anything within PA_REACH px, on the floor or in the air, armored or not): the attacker is held and the stance's own answer lands.
   - IT REACHED ME FROM AFAR (a long staff): the weapon bounces off. No damage; the attacker reels PA_RECOIL frames, the parrier is free after PA_FREE.
   - IT FLEW (bullets, balls, cards, the Crystal Shard): it goes back to whoever fired it, at 8-14 px a frame so it can be jumped or guarded, never caught twice; a volley goes back bullet by bullet.
     The shots of a super only break on the stance.
   - IT APPEARED ON THE SPOT (Lyra's circles, beams, pillars): it breaks. The caster is not stunned (Aldric's parries and the kappa's shell no longer stun Lyra and Jesse), the parrier is free after PA_FREE.
   - A blow of Hohen's golem: the golem falls apart (js/golem-crumble.js).
   - PA_MP for the first thing a stance catches (a volley pays once). PARRY_ALL = false to measure without it. */
let PARRY_ALL = true;
const PA_REACH = 170, PA_MP = 30, PA_NEAR = 84, PA_RECOIL = 30, PA_FREE = 8, PA_BACK = 438, PA_VOLLEY = 12;
function paPay(d) { const m = d.move; if (!PARRY_ALL || !m || m.paPaid) return; m.paPaid = true; d.meter = Math.min(d.ch.meterMax || 300, (d.meter || 0) + PA_MP); }
const paHold = d => { const m = d.move; if (m && m.parry) m.active = Math.max(m.active, d.mf - m.startup + PA_VOLLEY); }; // (a shot caught at the very end: the stance stays up for the rest of that volley)
const paStand = d => fighters[0] === d || fighters[1] === d ? d : (fighters.find(f => f.key === d.key && f.serial === d.serial) || d); // (never a stand-in copy: js/limb-boxes.js dashFrozen)
{ const base = parryCounter; parryCounter = function (d, a, h) {
  if (!PARRY_ALL) return base.apply(this, arguments);
  d = paStand(d); a = paStand(a); paPay(d);
  d.move.projStun = false;
  const golem = golemCalling && typeof gcBreak === 'function' && gcAt(a) != null, spell = !h.proj && a.move && (a.move.psyFist || a.move.giantFist || a.move.floorGlyph || a.move.groundBurst);
  if (h.proj || golem || Math.abs(a.x - d.x) > PA_REACH) {
    const m = d.move; d.invul = Math.max(d.invul || 0, 6); base.call(this, d, a, { ...h, proj: true });
    if (h.proj) { paHold(d); return; } // (broken on the stance, which stays up for the rest of the volley)
    if (golem) gcBreak(a, d.x, 90);
    else if (a.state === 'attack' && a.move) { a.hitCount = a.move.multi || 1;
      if (spell || a.y > 0) a.move.active = Math.max(0, a.mf - a.move.startup);
      else { a.move = null; a.vx = 0; setState(a, 'hitstun'); a.stun = PA_RECOIL; a.x = clamp(a.x + Math.sign(a.x - d.x) * 10, WALL_L, WALL_R); } }
    if (d.move === m) { m.active = Math.max(0, d.mf - m.startup); m.recovery = PA_FREE; }
    return; }
  const r = base.call(this, d, a, h), m = d.state === 'attack' && d.move; if (a.y > 0 && a.vy > 0) a.vy = 0;
  if (m && m.id !== 'plShove' && !m.super) { m.paStep = true; if (a.state === 'attack') { a.move = null; a.vx = 0; setState(a, 'hitstun'); a.stun = 40; } } // (caught at the edge of the reach: held as well; and Aldric's low answer no longer clashes with a low he has just parried)
  return r; }; }
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments), m = f && f.state === 'attack' && f.move; // (the answer steps in, so it does not stop a hand short)
  if (m && m.paStep && f.y <= 0) { if (f.mf > m.startup || f.hitConnected) m.paStep = false; else { const g = (o.x - f.x) * f.facing; if (g > PA_NEAR) f.x = clamp(f.x + f.facing * Math.min(9, g - PA_NEAR), WALL_L, WALL_R); } }
  return r; }; }
{ const base = parryStun; parryStun = function (d, a) { paPay(paStand(d)); return base.apply(this, arguments); }; }
{ const base = parryReflect; parryReflect = function (t, p) { const m = t.move, r = base.apply(this, arguments); if (r && t.move === m) { paPay(t); if (PARRY_ALL) paHold(t); } return r; }; }
{ const base = applyHit; applyHit = function (a, d, h) { const sh = PARRY_ALL && d && d.state === 'attack' && d.move && d.move.deflect && !d.deflected, r = base.apply(this, arguments); if (sh && d.deflected && d.move) paPay(d); return r; }; } // (the kappa's shell)
// a shot that was sent back: its own pace and reach, it hits like an ordinary shot, and the rest of the volley does not cancel it (strings.js)
{ const base = update; update = function (f) { const r = base.apply(this, arguments);
  if (PARRY_ALL) for (const p of projs) if (p.reflected && !p.paSet && p.owner === f && !p.dead) { p.paSet = true; const v = clamp(Math.abs(p.vx) * 1.25, 8, 14);
    p.vx = (Math.sign(p.vx) || Math.sign(other(f).x - p.x) || f.facing) * v; p.dir = Math.sign(p.vx); p.life = Math.ceil(PA_BACK / v); if (p.h) p.h = { ...p.h, noStun: false }; if (f.state === 'attack' && f.move && f.move.reflectAll) paPay(f); }
  return r; }; }
