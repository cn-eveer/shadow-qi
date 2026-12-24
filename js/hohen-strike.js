'use strict';
/* ================= Hohen: I is a blow that can be guarded; the grab is U + I only (1.7.23, owner: 'normal I is unable to guard, leads to a stun') =================
   Before, I and U + I were the same golem grab. The new I (Ring Strike) keeps the grab's frames and reach, does 40,
   is a mid and can be guarded. Its own object: a stone fist. Also the U, U, I string's last hit. Loaded last. */
let HS_ON = true;
if (HS_ON && OR_ON) {
  const hp = GOLEM_ACT.hp;
  GOLEM_ACT.palm = { ...hp, grab: false, rec: 22, recHit: 14, h: { dmg: 40, stun: 22, bstun: 14, push: 2.5, hitstop: 9, str: 1, gdrain: 9, grab: false, height: 'mid', label: 'Ring Strike', heavy: true } };
  GOLEM_ACT.palmS = { ...GOLEM_ACT.palm, rec: 18, recHit: 14 }; // (the string's last hit; measured −18 on a guard: Hohen's own gesture sets when he is free)
  OR_SHAPE.palm = OR_SHAPE.palmS = { ...OR_SHAPE.hp }; HA_MELEE.add('palm'); HA_MELEE.add('palmS'); HA_POSE.palm = [[-45, 105, 40, 135, 'stand', -5], [90, 90, -25, 100, 'lunge', 8]];
  OR_STANCE.palm = [[-45, 105, 20, 90, 'narrow'], [90, 90, -30, 40, 'fore']];
  HEIGHTS.alchemist['Ring Strike'] = 'mid'; if (typeof LABEL_JA !== 'undefined') LABEL_JA['Ring Strike'] = '環の打撃';
  const Lk = CHARS.alchemist.normalLook;
  for (const st of ['s', 'j']) Lk[st + 'p1'] = beat('Ring Strike', 'gTwin', 'palm');
  STRINGS.alchemist.aGrab = beat('Ring Strike', 'gTwin', 'palmS', { startup: 2 });
  // U + I (the grab key) still asks for the grab: remember which was pressed, and swap the move back when it starts
  { const base = update; update = function (f, o, inp) {
    if (f && f.key === 'alchemist' && inp) { if (inp.grab) f.orWantGrab = true; else if (inp.btn === 'hp') f.orWantGrab = false; }
    return base.apply(this, arguments); }; }
  { const base = startMove; startMove = function (f, mv) {
    if (f && f.key === 'alchemist' && !f.ch.fused && f.orWantGrab && mv && mv.gKind === 'palm' && !mv.inString) { const b = beat('Orbit Clutch', 'gTwin', 'hp'); arguments[1] = { ...mv, label: b.label, gKind: 'hp', onFrame: b.onFrame }; f.orWantGrab = false; }
    return base.apply(this, arguments); }; }
  // the blow's object: one stone fist, filling the far end of the hit box
  { const base = orDrawBlow; orDrawBlow = function (f, g, back) {
    const a = g.act;
    if (!a || a.kind.replace(/S$/, '') !== 'palm' || !orLive(g) || !g.orbB.length) return base.apply(this, arguments);
    if (back) return;
    const pal = golemPal(f), d = g.facing, B = g.orbB, tip = B[B.length - 1], edge = d > 0 ? tip.x1 : tip.x0, y = GROUND - tip.cy, r = Math.min(26, (tip.x1 - tip.x0) / 2);
    const P = (fwd, up) => [edge + d * fwd, y - up], hot = a.t >= GOLEM_ACT.palm.su;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) halRock(...P(-r * 2.6 - i * 17, (i % 2 ? 7 : -5)), 10 - i * 2, a.t * 0.2 + i, pal, false); // the wrist trailing back to him
    halSolid([[-r * 1.9, r], [-r * 0.35, r * 1.05], [0, r * 0.6], [0, -r * 0.7], [-r * 0.45, -r], [-r * 1.9, -r * 0.75]], P, pal, hot, 1);
    ctx.strokeStyle = pal.line; ctx.lineWidth = 2.2; for (const u of [r * 0.45, 0, -r * 0.45]) { ctx.beginPath(); ctx.moveTo(...P(-r * 0.75, u)); ctx.lineTo(...P(0, u)); ctx.stroke(); } // fingers folded
    if (hot && a.t < GOLEM_ACT.palm.su + 6) { const q = (a.t - GOLEM_ACT.palm.su) / 6; ctx.strokeStyle = `rgba(${pal.hot},${1 - q})`; ctx.lineWidth = 4; const c = P(0, 0); ctx.beginPath(); ctx.arc(c[0], c[1], 14 + 22 * q, d > 0 ? -1.2 : Math.PI - 1.2, d > 0 ? 1.2 : Math.PI + 1.2); ctx.stroke(); }
    ctx.restore(); }; }
}
