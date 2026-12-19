'use strict';
/* ================= Lyra: gravity wells on the ground ← ← + U / ← ← + I (1.7.19, owner) =================
   No damage, no stun, no meter: a well opens on the floor in front of her and pulls the opponent toward its centre and holds them there.
   They can still guard, attack and jump, but cannot walk or dash out of it while it lasts; someone jumping inside it is dragged down.
   ← ← + U  Gravity Well      : spot 150 px ahead, radius 150, pull 6 px/F, start-up 16F, the well lasts 75F, recovery 18F (close, long)
   ← ← + I  Far Gravity Well  : spot 320 px ahead, radius 110, pull 10 px/F, start-up 18F, the well lasts 25F, recovery 20F (far, short)
   One well at a time (a new one replaces the old). The well stays after she has recovered. Utility move (trap): outside the frame limits.
   Replaces Orb Burst / Triple Ray on the ground (their air versions are unchanged). LG_ON = false to switch back. */
let LG_ON = true;
const LG = { lyGravU: { label: 'Gravity Well', spot: 150, r: 150, pull: 6, su: 16, life: 75, rec: 18 },
             lyGravI: { label: 'Far Gravity Well', spot: 320, r: 110, pull: 10, su: 18, life: 25, rec: 20 } };
if (LG_ON) { CHARS.psychic.sp.bP = 'lyGravU'; CHARS.psychic.sp.bPH = 'lyGravI'; }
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
        if (f.state === 'dash' || f.state === 'bdash') { setState(f, 'stand'); f.vx = 0; }   // (no dashing out)
        f.x = clamp(f.x - Math.sign(dx) * Math.min(W.pull, Math.abs(dx)), WALL_L, WALL_R);    // (pulled in: faster than anyone walks, so they cannot walk out)
        if (f.y > 0) f.vy = (f.vy || 0) - 1.1;                                                  // (a jumper is dragged down)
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
