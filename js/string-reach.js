'use strict';
/* ================= guarded strings: the finisher reaches ================= */
// A guarded blow slides the opponent away (bpush), and the second blow of Kagura's, Uru's and Miles's strings (and Tanaka's Panic Shove, the fifth blow of his string) is thrown from where he stands: it fell
// short of a guarding opponent at any range, so those strings only worked on a hit. Now, while the opponent is still in guard stun, the finisher closes in — up to 8 px a frame during its
// start-up and the first active frames, at most 130 px in all — until its box touches the body (the bodies still keep apart: lbPairMin). Only the guarded case and only these fighters:
// a hit, the combos and every other fighter's strings are as they were.
const SR_KEYS = new Set(['ninja', 'brawler', 'staff', 'paladin', 'gunman', 'kappa', 'salary', 'alchemist', 'kagu', 'mirai', 'tamer', 'miles', 'kanade', 'kourai']), SR_CAP = 130, SR_SPEED = 8; // (1.7.18: every fighter — a string's next hit now waits for the whole hit before it, so a guarding opponent has had time to walk back: it closes in the same way)
// the finisher of a designed string, thrown at an opponent still in guard stun (also read by js/normal-push.js, which would otherwise hold the close-in back)
function srApplies(f, o) {
  const mv = f && f.state === 'attack' && f.move;
  return !!(mv && o && mv.inString && mv.chainDepth >= 1 && mv.hitbox && !mv.proj && !mv.air && f.y <= 0 && !f.hitConnected && (o.state === 'blockstun' || o.state === 'hitstun' || o.state === 'guard' || (o.state === 'crouch' && (mv.label === 'Panic Shove' || o.backHeld))) /* (Tanaka's fifth blow comes after their guard stun has run out) */ && o.y <= 12 && !o.hidden
    && (SR_KEYS.has(f.key) || (f.key === 'salary' && mv.label === 'Panic Shove'))); }
{ const base = update; update = function (f, o, inp) { const r = base.apply(this, arguments);
    if (srApplies(f, o)) { const mv = f.move, S = mv.startup || 0, A = mv.active || 1;
      if (f.mf >= 1 && f.mf <= S + A - 1 && (mv.srStep || 0) < SR_CAP) {
        const d = Math.sign(o.x - f.x) || f.facing, gap = (o.x - f.x) * d, reach = Math.min(mv.hitbox[1] * (f.ch.scale || 1), (typeof bxReach === 'function' && bxReach(f, mv)) || 1e9), /* (its fitted box: js/box-fit.js) */ room = lbPairMin(f, o, d);
        const need = gap - (reach + 10); // (the forward edge of the box ends up a little inside the body)
        if (need > 0) { const step = Math.min(SR_SPEED, need, SR_CAP - (mv.srStep || 0), Math.max(0, gap - room)); if (step > 0) { f.x = clamp(f.x + d * step, WALL_L, WALL_R); mv.srStep = (mv.srStep || 0) + step; } } } }
    return r; }; }
