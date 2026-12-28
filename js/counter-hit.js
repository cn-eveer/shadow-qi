'use strict';
/* ================= counter hits and counter stances (1.8.4, owner: 'is the counter attack properly working for every move', 'only during the active frames; hit in the start-up = their counter') =================
   1. A counter hit (they were hit in the start-up of an attack, a counter stance included) leaves them stunned longer: the move's own bonus, at least CTR_MIN frames.
      It is added HERE, once, after every other wrapper has set the stun. Before, the second hit of an attack set the stun again and wiped it out (all of Kagura's and Mirai's attacks and more).
      The whole attack that opened as a counter hit keeps the bonus (d.ctrSer). Knockdowns and juggles have no hit-stun to lengthen.
   2. A stance that crouches (Aldric's Rising Parry, the kappa's shell) is still hit at standing height while it is live: head blows used to pass over it unanswered.
   3. The first live frame of every stance shows a short glint (drawing only), so it can be seen that the start-up before it is open.
   Loaded after every other applyHit / hurtbox wrapper. CTR_ON = false to measure without (1), CTR_TALL = false without (2). */
let CTR_ON = true, CTR_TALL = true;
const CTR_MIN = 2;
{ const base = applyHit; applyHit = function (a, d, h) {
  if (!CTR_ON || CTR_OUT || !a || !d || a === d) return base.apply(this, arguments);
  const own = a.state === 'attack' && a.move ? counterStunOf(a) : null, ser = a.serial, reel = d.state === 'hitstun' && d.combo > 0;
  let r; CTR_OUT = true; try { r = base.apply(this, arguments); } finally { CTR_OUT = false; }
  if (r !== 'hit') return r;
  if (d.wasCounter) d.ctrSer = ser; else if (!reel) d.ctrSer = null;
  d.ctrPlus = d.ctrSer != null && d.ctrSer === ser && d.state === 'hitstun' ? Math.max(CTR_MIN, own != null ? own : counterStunOf(a)) : 0;
  if (d.ctrPlus) { if (d.pendingStun > 0) d.pendingStun += d.ctrPlus; else { d.stun += d.ctrPlus; if (d.advLock && d.advLock.a === a) d.advLock.plus += d.ctrPlus; } }
  return r; }; }
// 2. live = inside the window
const ctrLive = f => { const m = f && f.state === 'attack' && !(f.pre > 0) && f.move; return !m ? false : m.parry ? f.mf > m.startup && f.mf <= m.startup + m.active : m.deflect ? f.mf >= m.deflect[0] && f.mf <= m.deflect[1] : false; };
{ const base = hurtbox; hurtbox = function (d) { const hb = base.apply(this, arguments); if (!hb || !CTR_TALL || !ctrLive(d) || d.y > 0) return hb;
  const y1 = Math.max(hb.y1, 140 * (d.ch.scale || 1)); return { ...hb, y1, parts: hb.parts ? [...hb.parts, { x0: hb.x0, x1: hb.x1, y0: 0, y1 }] : hb.parts }; }; }
// 3. drawing: in the start-up the arms hang low and open (nothing is guarded yet), on the first live frame they snap up into the stance with a glint at the front hand and a click of steel
let CTR_LOOK = true;
const CTR_OPEN = { a1u: -22, a1l: 38, a2u: -48, a2l: 26 }, CTR_GLINT = 9;
const ctrStance = f => { const m = f && f.state === 'attack' && f.move; return m && (m.parry || m.deflect) && !m.super ? (m.parry ? m.startup : m.deflect[0] - 1) : null; }; // (its last start-up frame)
let CTR_F = null, CTR_J = null;
{ const base = drawBody; drawBody = function (key, pose, x, y, face, hu, o) {
    const f = CTR_F; if (!f || key !== f.key || !pose) return base.apply(this, arguments);
    const S = ctrStance(f), ghost = o && (o.tint || o.ghost || o.alpha < 1); let q = pose;
    if (S != null && (f.pre > 0 || f.mf <= S)) { q = { ...pose }; for (const k in CTR_OPEN) q[k] = CTR_OPEN[k]; if (f.key === 'kagu') { q.a1u = -62; q.a1l = -14; } /* (the blade stays behind him, off his face) */ }
    if (!ghost) CTR_J = { p: q, hu };
    return q === pose ? base.apply(this, arguments) : base.call(this, key, q, x, y, face, hu, o); }; }
{ const base = drawFighter; drawFighter = function (f) {
    const S = CTR_LOOK ? ctrStance(f) : null; if (S == null) return base.apply(this, arguments);
    const keep = CTR_F; CTR_F = f; CTR_J = null; let r; try { r = base.apply(this, arguments); } finally { CTR_F = keep; }
    const n = f.pre > 0 ? 0 : f.mf - S; if (n < 1 || n > CTR_GLINT || !CTR_J) return r;
    const J = solve(CTR_J.p), s = f.ch.scale || 1; let hx = J.h1[0], hy = J.h1[1]; if (Math.hypot(hx - J.head[0], hy - J.head[1]) < 34) { hx = J.head[0] + 34; hy = J.sh[1] - 14; } // (never over the face)
    const k = n / CTR_GLINT, R = (n <= 2 ? 34 : 34 * (1 - k * k)) * s; ctx.save(); ctx.translate(f.x + f.facing * hx * s, GROUND - f.y - (CTR_J.hu + hy) * s); ctx.rotate(0.35 * k); ctx.globalAlpha = 1 - k * 0.7;
    ctx.fillStyle = '#fff'; ctx.strokeStyle = 'rgba(40,120,200,.95)'; ctx.lineWidth = 2.5; ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, q = i % 2 ? R * 0.17 : R; ctx.lineTo(Math.cos(a) * q, Math.sin(a) * q); } ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
    return r; }; }
{ const base = update; update = function (f) { const r = base.apply(this, arguments), S = ctrStance(f), m = f && f.move; if (S != null && !m.ctrRang && !(f.pre > 0) && f.mf > S) { m.ctrRang = true; sfx('sheath'); } return r; }; }
