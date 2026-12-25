'use strict';
/* ================= Lyra: gravity wells on the ground ← ← + U / ← ← + I (1.7.19, owner) =================
   No damage, no stun, no meter: a well opens on the floor in front of her and pulls the opponent toward its centre and holds them there.
   They can still guard, attack and jump, but cannot walk or dash out of it while it lasts; someone jumping inside it is dragged down.
   (1.7.19 follow-up, owner) ← ← + I  Gravity Pull: ONE well now, spot 200 px ahead, radius 210 (it catches anyone from 0 to 410 px = I and K's reach), pull 7 px/F,
   start-up 18F, the well lasts 90F, recovery 20F. The pull never ends or breaks a juggle: a launched / juggled body is only drawn sideways to the centre (no downward drag,
   no state change), so Psychic Lift (→ → + J, fills 60..260 px, launches) catches whoever the well has gathered.
   ← ← + U is no longer a well: it is the Sky Fist (an anti-air Spirit Fist, below).
   One well at a time (a new one replaces the old). The well stays after she has recovered. Utility move (trap): outside the frame limits. LG_ON = false to switch back. */
let LG_ON = true;
const LG = { lyGravI: { label: 'Gravity Pull', spot: 200, r: 210, pull: 7, su: 18, life: 90, rec: 20 } };
if (LG_ON) { CHARS.psychic.sp.bP = 'lyAntiFist'; CHARS.psychic.sp.bPH = 'lyGravI'; }
// (last startMove wrapper: the frame rules and Lyra's +6 recovery have run by now) the Sky Fist is the quick one: first blow on frame 16 like every technique's floor, 15F active, 15F recovery
// (whiff total 46F, Spirit Fist's is 67F), guard -14 (Spirit Fist -27).
const LY_RISE_BLK = -14;
{ const base = startMove; startMove = function (f, mv) { const r = base.apply(this, arguments); const m = f && f.move;
  if (LG_ON && m && m.lyRise && !m.lyRiseSet) { m.lyRiseSet = true; m.active = 15; m.recovery = 15; if (m.f171t) { m.f171t.blk = LY_RISE_BLK; m.f171t.rec = 15; } if (f.lastF171t) f.lastF171t.blk = LY_RISE_BLK; m.blockAdv = LY_RISE_BLK; m.noFloor = true; }
  return r; }; }
/* ← ← + U Sky Fist (1.7.19, owner: 'a faster anti-air fist'): Spirit Fist's engine and numbers (id forceWave, so the anti-air armor, the dress and the frame rules all apply), but the fist rises
   in front of her instead of flying out: a box 20..150 px ahead from the floor to 300 px high, start-up 16F (the technique floor; Spirit Fist is 24F), one short blow (2 hits) with a launch. */
const LY_RISE_SU = 16, LY_RISE_REACH = 230, LY_RISE_FX = 120, LY_RISE_SC = 1.7; // (owner: bigger hit area: reach 150 -> 230 px, up to 360 px high, the drawn fist grows with it)
{ const base = specialMove; specialMove = function (id) { if (!(LG_ON && id === 'lyAntiFist')) return base.apply(this, arguments);
  const mv = base.call(this, 'forceWave'); if (!mv) return mv;
  mv.label = 'Sky Fist'; mv.lyRise = true; mv.startup = LY_RISE_SU; mv.active = 15; mv.recovery = 18;
  mv.hitbox = [20, LY_RISE_REACH, 20, 360]; mv.multi = 1; mv.lastDmg = null; mv.dmg = 40; /* (1.8.3: one blow that launches; the second of the two never came out, the first hit cut the blow short) */ mv.kd = false; mv.launch = true; mv.launchVy = 13; mv.kdVx = 4; mv.kdVy = 8; mv.type = 'mid'; mv.giantFist = [LY_RISE_FX, 100, LY_RISE_SC];
  const own = mv.onFrame; mv.onFrame = function (f, o, mf) { own && own.apply(this, arguments); const k = mf - mv.startup; if (k < 0) return; mv.gfSweep = true; mv.giantFist = [lerp(50, LY_RISE_FX, Math.min(1, k / 3)), lerp(60, 185, Math.min(1, k / 3)), LY_RISE_SC]; };
  return mv; }; }
function lgMove(id) { const G = LG[id];
  return { id, label: G.label, startup: G.su, active: 2, recovery: G.rec, trap: true, fixedFrames: true, noFmRec: true, wind: 'psyCast', pose: 'psyBoth', hitbox: null, dmg: 0, aura: false, framesDone: true, antiDone: true, fmDone: true,
    onFrame(f, o, mf) { f.vx = 0; if (mf !== G.su) return; const x = clamp(f.x + f.facing * G.spot, WALL_L + 20, WALL_R - 20);
      f.lyWell = { x, r: G.r, pull: G.pull, life: G.life, max: G.life, id }; sfx('rise');
      for (let i = 0; i < 10; i++) { const a = Math.random() * Math.PI * 2; parts.push({ type: 'spark', x: x + Math.cos(a) * G.r, y: GROUND - 10, vx: -Math.cos(a) * 4, vy: -Math.random() * 2, life: 14, max: 14, col: '200,150,255' }); } } }; }
{ const base = specialMove; specialMove = function (id) { if (LG_ON && LG[id]) return lgMove(id); return base.apply(this, arguments); }; }
{ const base = update; update = function (f, o, inp) {
  const r = base.apply(this, arguments);
  const W = o && o.lyWell; // (o is the one who cast it: pull f)
  if (LG_ON && W && f && f !== o && o.key === 'psychic') {
    if (--W.life <= 0 || o.ko || f.ko) o.lyWell = null;
    else { const dx = f.x - W.x;
      if (Math.abs(dx) < W.r && !['down', 'getup', 'ko'].includes(f.state)) {
        const jug = f.state === 'knock' || f.juggle;                                              // (a juggled / launched body: the well NEVER touches its state or its fall)
        if (!jug && (f.state === 'dash' || f.state === 'bdash')) { setState(f, 'stand'); f.vx = 0; }   // (no dashing out)
        f.x = clamp(f.x - Math.sign(dx) * Math.min(W.pull, Math.abs(dx)), WALL_L, WALL_R);    // (pulled in: faster than anyone walks, so they cannot walk out)
        if (!jug && f.y > 0) f.vy = (f.vy || 0) - 1.1;                                          // (a jumper is dragged down; a juggle is not)
        if (Math.random() < 0.3) parts.push({ type: 'spark', x: f.x + (Math.random() - 0.5) * 40, y: GROUND - f.y - Math.random() * 120, vx: -Math.sign(dx) * 2, vy: 1.5, life: 10, max: 10, col: '190,140,255' });
      } } }
  return r; }; }
{ const base = resetFighter; resetFighter = function (f) { const r = base.apply(this, arguments); if (f) f.lyWell = null; return r; }; }
// the well on the floor: a dark violet disc with rings turning inward
{ const base = drawFighter; drawFighter = function (f) {
  const W = LG_ON && f && f.lyWell; if (W) { try { const k = W.life / W.max, fade = Math.min(1, W.life / 8, (W.max - W.life + 1) / 5);
    ctx.save(); ctx.globalAlpha = 0.85 * fade; const g = ctx.createRadialGradient(W.x, GROUND - 4, 4, W.x, GROUND - 4, W.r); g.addColorStop(0, 'rgba(40,10,70,.75)'); g.addColorStop(0.7, 'rgba(110,60,190,.35)'); g.addColorStop(1, 'rgba(160,110,255,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(W.x, GROUND - 4, W.r, W.r * 0.22, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(210,170,255,.8)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { const q = ((globalT * 0.04 + i / 3) % 1), rr = W.r * (1 - q); ctx.globalAlpha = 0.8 * fade * q; ctx.beginPath(); ctx.ellipse(W.x, GROUND - 4, rr, rr * 0.22, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.globalAlpha = 0.5 * fade; ctx.beginPath(); ctx.moveTo(W.x, GROUND - 4); for (let a = 0; a < 2.2 * Math.PI * 2; a += 0.3) { const rr = W.r * (a / (4.4 * Math.PI)); ctx.lineTo(W.x + Math.cos(a + globalT * 0.08) * rr, GROUND - 4 + Math.sin(a + globalT * 0.08) * rr * 0.22); } ctx.stroke();
    ctx.restore(); } catch (e) {} }
  return base.apply(this, arguments); }; }
