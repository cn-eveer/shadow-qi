'use strict';
/* ================= 1.7.7: each fighter's own way of standing and moving (DRAWING ONLY) =================
   Stage 2-5 of POSE_CONCEPT.md. The pose the game plays with (hit boxes, hurt boxes, timing) is left exactly as it was; only the pose that is drawn is given the fighter's
   signature: a stance of their own (idle / walk / crouch / guard / jump / dash) and, on every attack, a body shape of their own (lean, chest, head, shoulders, hips, stride) put on top
   of the move's pose. The hand or foot that is striking is put back where it was on every frame that can hit (msStyled), so no blow ever looks like it misses its own hit area.
   Angles are in degrees: t lean (+ forward), c chest bend, hd head tilt, tw shoulder turn, pt hip turn; a1/a2 arm (upper, forearm), l1/l2 leg (thigh, shin). */
const SIG_FIELDS = ['t', 'c', 'hd', 'tw', 'pt', 'hy', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l'];
const SIG_CH = { t: 0, c: 1, hd: 2, tw: 3, pt: 4, hy: 5, a1u: 6, a1f: 7, a2u: 8, a2f: 9, l1u: 10, l1k: 11, l2u: 12, l2k: 13 };
// stance: partial poses that replace the same fields of the game's pose while the fighter is in that state (what is left out keeps the game's own animation: the walking legs, the breath)
// atk: what is added to every attack, per kind of move: all (everything), p (punch-type normals), k (kick-type), low (crouching), air (in the air), tech (techniques); keys as MS_CH
const SIG = {
  ninja: { // low, side-on, tight: a shadow that gives nothing away
    idle: { t: 20, c: -4, hd: -6, tw: 25, pt: -18, a1u: 70, a1l: 150, a2u: 35, a2l: 135, l1u: 48, l1l: 2, l2u: -40, l2l: -12 }, walk: { t: 26, tw: 24, a1u: 64, a1l: 146, a2u: 30, a2l: 132 },
    crouch: { t: 34, tw: 24 }, guard: { t: 20, a1u: 95, a1l: 170, a2u: 95, a2l: 175, tw: 18 }, jump: { t: 38, c: 12, a1u: 85, a1l: 165, a2u: 75, a2l: 160 }, dash: { t: 40, tw: 20 },
    atk: { all: { t: 10, c: -6, tw: 20, pt: -12, hd: -4, l1u: 6, l2u: -8 } } },
  brawler: { // wide, heavy, square: the power comes from the planted feet and the turning waist
    idle: { t: 4, c: 4, hd: 0, tw: 10, pt: 6, a1u: 40, a1l: 135, a2u: -10, a2l: 95, l1u: 38, l1l: 12, l2u: -38, l2l: -12 }, walk: { t: 6, tw: 12, a1u: 40, a1l: 135, a2u: -10, a2l: 95 },
    crouch: { t: 12, tw: 10, l1u: 70, l2u: -62 }, guard: { t: 4, a1u: 120, a1l: 180, a2u: 110, a2l: 175, l1u: 42, l2u: -42 }, jump: { t: 8, a1u: 40, a1l: 135, a2u: -10, a2l: 95 }, dash: { t: 12, tw: 10 },
    atk: { all: { pt: 14 }, p: { t: 6, tw: -22 }, k: { t: -4, pt: 10, l2u: -10 }, low: { t: 10 }, air: { t: 8 }, tech: { t: 12, tw: -28, pt: 18, l1u: 10, l2u: -10 } } },
  staff: { // light and bouncy: the staff on the shoulder, the head tilted, always a foot off the floor
    idle: { t: 6, c: 4, hd: 10, tw: -10, pt: 0, a1u: 100, a1l: 160, a2u: 20, a2l: 60, l1u: 20, l1l: 5, l2u: -8, l2l: -40 }, walk: { t: 8, hd: 10, a1u: 100, a1l: 160, a2u: 20, a2l: 60 },
    crouch: { hd: 12, tw: -8 }, guard: { t: 2, hd: 6, a1u: 110, a1l: 150, a2u: 100, a2l: 145 }, jump: { t: 4, hd: 10, a1u: 95, a1l: 165, a2u: 60, a2l: 120, l1u: 40, l1l: 5, l2u: -30, l2l: -70 }, dash: { t: 12, hd: 8 },
    atk: { all: { t: -4, c: 8, hd: 10, tw: 16, pt: -10, l2k: 20 } } },
  psychic: { // upright and almost still: she floats, the hands do the work
    idle: { t: 0, c: 0, hd: 4, tw: 0, pt: 0, a1u: 70, a1l: 95, a2u: 50, a2l: 80, l1u: 3, l1l: 0, l2u: -3, l2l: -2 }, walk: { t: 0, hd: 4, a1u: 70, a1l: 95, a2u: 50, a2l: 80 },
    crouch: { t: 6, hd: 4, a1u: 60, a1l: 90, a2u: 40, a2l: 75 }, guard: { t: -2, hd: 2, a1u: 100, a1l: 100, a2u: 95, a2l: 98, l1u: 3, l2u: -3 }, jump: { t: 0, hd: 6, a1u: 85, a1l: 100, a2u: 70, a2l: 95, l1u: 6, l1l: 0, l2u: -6, l2l: -3 }, dash: { t: 4 },
    atk: { all: { t: -6, c: -4, hd: 6, a1u: 18, a2u: 18, l1u: -10, l2u: 10 } } },
  paladin: { // a wall of armour: shield forward, sword low, feet planted and never lifted high
    idle: { t: 2, c: 0, hd: 0, tw: -15, pt: -8, a1u: 85, a1l: 100, a2u: -15, a2l: 10, l1u: 14, l1l: 3, l2u: -14, l2l: -4 }, walk: { t: 2, tw: -15, a1u: 85, a1l: 100, a2u: -15, a2l: 10 },
    crouch: { t: 6, tw: -15, a1u: 90, a1l: 100 }, guard: { t: 0, tw: -20, a1u: 100, a1l: 100, a2u: -10, a2l: 5 }, jump: { t: 0, tw: -10, a1u: 85, a1l: 100, a2u: -15, a2l: 10 }, dash: { t: 4 },
    atk: { all: { t: -10, tw: -18, pt: -10, l1u: 8, l2u: -8 } } },
  kappa: { // hunched and bow-legged: the arms hang, the whole body is the weapon
    idle: { t: 38, c: 14, hd: -20, tw: 0, pt: 10, a1u: 25, a1l: 15, a2u: 5, a2l: -10, l1u: 38, l1l: -5, l2u: -30, l2l: 5 }, walk: { t: 40, c: 14, hd: -20, a1u: 25, a1l: 15, a2u: 5, a2l: -10 },
    crouch: { t: 52, c: 16, hd: -24 }, guard: { t: 46, c: 20, hd: -30, a1u: 90, a1l: 150, a2u: 80, a2l: 140 }, jump: { t: 36, c: 16, hd: -18, a1u: 40, a1l: 30, a2u: 20, a2l: 10 }, dash: { t: 52, c: 14 },
    atk: { all: { t: 16, c: 10, hd: -12, pt: 8, l1u: 10, l2u: -10 }, air: { t: 30 } } },
  gunman: { // weight on one hip, the hat tilted, the hand resting on the gun
    idle: { t: -4, c: -6, hd: 8, tw: 18, pt: 12, a1u: 15, a1l: 50, a2u: -5, a2l: 5, l1u: 38, l1l: 30, l2u: -14, l2l: -22 }, walk: { t: -2, c: -6, hd: 8, tw: 16, a1u: 15, a1l: 50, a2u: -5, a2l: 5 },
    crouch: { t: 8, hd: 10, tw: 16 }, guard: { t: 0, hd: 10, a1u: 100, a1l: 170, a2u: 95, a2l: 175, tw: 14 }, jump: { t: 2, hd: 8, a1u: 25, a1l: 60, a2u: 5, a2l: 20 }, dash: { t: 8, hd: 8 },
    atk: { all: { t: -8, c: -14, tw: 20, pt: 14, hd: 6, l1u: 14, l2u: -16 } } },
  salary: { // stiff and upright, feet together: a man in a suit holding a briefcase who happens to be fighting
    idle: { t: -2, c: 0, hd: 0, tw: 0, pt: 0, a1u: 4, a1l: 6, a2u: 25, a2l: -40, l1u: 4, l1l: 2, l2u: -4, l2l: -2 }, walk: { t: -1, hd: 0, a1u: 4, a1l: 6, a2u: 25, a2l: -40 },
    crouch: { t: 4, hd: 0 }, guard: { t: -2, a1u: 85, a1l: 110, a2u: 80, a2l: 105 }, jump: { t: -2, a1u: 4, a1l: 6, a2u: 20, a2l: 5, l1u: 6, l1l: 2, l2u: -6, l2l: -4 }, dash: { t: 6 },
    atk: { all: { t: -12, c: -10, tw: -6, l1u: -10, l2u: 10 } } },
  alchemist: { // stooped, hands together in front: he gives orders, the golem fights
    idle: { t: 22, c: 10, hd: 14, tw: -6, pt: 0, a1u: 55, a1l: 110, a2u: 50, a2l: 105, l1u: 10, l1l: -8, l2u: -12, l2l: -5 }, walk: { t: 24, c: 10, hd: 14, a1u: 55, a1l: 110, a2u: 50, a2l: 105 },
    crouch: { t: 34, c: 12, hd: 16 }, guard: { t: 20, c: 12, hd: 10, a1u: 100, a1l: 165, a2u: 95, a2l: 160 }, jump: { t: 18, c: 8, hd: 10, a1u: 60, a1l: 110, a2u: 55, a2l: 105 }, dash: { t: 30, c: 10 },
    atk: { all: { t: 10, c: 8, hd: 10, tw: -8, l1u: -6 } } },
  kagu: { // an iai swordswoman: low, one hand on the hilt, one on the scabbard, the legs split front to back
    idle: { t: 14, c: 0, hd: -4, tw: 24, pt: -22, a1u: 30, a1l: 55, a2u: 8, a2l: 40, l1u: 55, l1l: 28, l2u: -48, l2l: -35 }, walk: { t: 16, hd: -4, tw: 22, a1u: 30, a1l: 55, a2u: 8, a2l: 40 },
    crouch: { t: 16, tw: 22, l1u: 70, l2u: -60 }, guard: { t: 6, tw: 18, a1u: 90, a1l: 130, a2u: 20, a2l: 80, l1u: 48, l2u: -44 }, jump: { t: 6, tw: 18, a1u: 60, a1l: 110, a2u: 20, a2l: 75 }, dash: { t: 18, tw: 22 },
    atk: { all: { t: 10, tw: 30, pt: -30, hd: -6, l1u: 18, l2u: -18 } } },
  mirai: { // standing tall on her thrusters: a slight lean, arms loose, a hand's width off the ground
    idle: { t: 4, c: 2, hd: 0, tw: 0, pt: 0, hover: 8 }, walk: { t: 10, c: 3, hd: -3, hover: 8 },
    crouch: { t: 34, c: 6, hd: -10 }, guard: { t: 12, c: 4, hd: -6, a1u: 95, a1l: 110, a2u: 90, a2l: 105 }, jump: { t: 14, c: 4, hd: -4, a1u: -20, a1l: -30, a2u: -25, a2l: -35 }, dash: { t: 44, c: 6 },
    atk: { all: { t: 20, c: -6, hd: -8, pt: 8, l1u: -22, l2u: -28 }, air: { t: 24 } } },
};
SIG.ninja.walkKeep = true;
const SIG_OVR = ['t', 'c', 'hd', 'tw', 'pt', 'hy', 'a1u', 'a1l', 'a2u', 'a2l', 'l1u', 'l1l', 'l2u', 'l2l'];
const sigApply = (p, o) => { if (!o) return p; const q = { ...p }; for (const k of SIG_OVR) if (o[k] != null) q[k] = o[k]; return q; };
// 1.7.11: the stance of the start-up frames (the pose before the blow comes out) is told apart: each fighter leans, turns and sets arms and legs differently from the others, on every command (DRAWING ONLY).
// Values are degrees on top of the move's own shape (SIG_CH order); the body part stays a little into the blow, the limbs are let go before the first frame that can hit.
const SIG_WIND = {kagu: { t: 4, pt: -9, a1f: -18, l1u: 8, l1k: 2, l2u: -18, l2k: -8 }, mirai: { t: 7, c: -1, hd: -9, a1u: 1, a2f: 1, l1k: -16, l2k: -1 }, tamer: { t: 7, a1u: 18, a1f: -3, a2u: -5, l1k: -15, l2k: 17 }, staff: { t: -8, tw: 9, pt: -9, a1u: -6, a2f: -7, l1k: -1, l2u: 14 }, psychic: { a1u: -1, a1f: 7, a2u: 2, a2f: 7, l1u: -1, l2k: 14 }, paladin: { t: -4, tw: -4, pt: 6, a1u: -12, a1f: 2, a2u: 4, a2f: 2, l1k: 4, l2u: -4 }, kappa: { t: 9, c: 3, a1f: 11, a2u: 5, a2f: 8, l1u: -14, l1k: -2, l2k: -4 }, gunman: { t: -5, c: -9, tw: 3, pt: 9, a1u: -8, a1f: -3, a2f: -6, l1u: 6, l1k: -4, l2k: -1 }, salary: { t: -9, tw: -9, a1u: -2, a2u: 1, a2f: -13, l1u: -13, l1k: 1, l2u: 10, l2k: 2 }, alchemist: { a1u: -1, a2u: -1, l1k: 10 } };
function sigWindV(f, mv, v) {
  const W = SIG_WIND[f.key]; if (!W || !mv || f.state !== 'attack') return v;
  const S = mv.hitFrom != null ? Math.min(mv.startup, mv.hitFrom) : mv.startup, k = f.pre > 0 || f.mf < S ? 1 : Math.max(0, 1 - (f.mf - S) / 6); if (k <= 0) return v;
  const q = v ? v.slice() : new Array(14).fill(0); for (const c in W) q[SIG_CH[c]] += W[c] * k; return q;
}
function sigVec(S, mv) { // the added shape for this move: 'all' plus its own kind
  const v = new Array(14).fill(0), add = o => { if (o) for (const k in o) v[SIG_CH[k]] += o[k]; };
  add(S.atk.all); add(mv.air ? S.atk.air : mv.crouch ? S.atk.low : !mv.normal ? S.atk.tech : mv.kind === 'k' ? S.atk.k : S.atk.p); return v;
}
const SIG_GROUND = { stand: 1, crouch: 1, guard: 1, blockstun: 1, dash: 1, bdash: 1, attack: 1, land: 1 };
const SIG_STATE = { stand: 'idle', crouch: 'crouch', guard: 'guard', blockstun: 'guard', jump: 'jump', dash: 'dash', bdash: 'dash' };
function sigDisplayPose(f) {
  const S = SIG[f.key]; const p = f.pose; if (!S || !p) return p;
  if (f.state === 'attack' && f.move) { const mv = f.move, v = sigWindV(f, mv, sigVec(S, mv)); if (typeof msStyled !== 'function' || typeof msEnv !== 'function') return p; const r = msStyled(p, v, msEnv(f, mv), MS_ARM[f.key] != null ? MS_ARM[f.key] : 1, msLive(f, mv)); return typeof MS_WEAPON_ARM !== 'undefined' && MS_WEAPON_ARM && f.key === 'paladin' && r && r !== p ? { ...r, a1u: p.a1u, a1l: p.a1l, za1: p.za1 } : r; } // (1.7.16, owner 'hit box = drawing': Aldric's sword points along his forearm and the box reads the game's pose, so his sword arm is drawn as the game holds it)
  let st = SIG_STATE[f.state]; if (!st) return p; if (f.state === 'stand' && Math.abs(f.vx) > 0.1) st = 'walk'; if (f.y > 0 && f.state !== 'knock') st = 'jump'; if ((f.state === 'blockstun' && f.cguard) || (f.state === 'guard' && f.crouchHeld)) st = 'crouch';
  const o = S[st]; if (!o) return p; const q = sigApply(p, o); return typeof msRealize === 'function' ? msRealize(q, false) : q;
}
{ const base = drawFighter; drawFighter = function (f) {
    if (!f || !SIG[f.key] || !f.pose || (typeof showOn === 'function' && showOn()) || f.state === 'win') return base.apply(this, arguments);
    const keep = f.pose, hu = f.hipUp, o = SIG[f.key][f.state === 'stand' && Math.abs(f.vx) > 0.1 ? 'walk' : SIG_STATE[f.state]];
    f.pose = sigDisplayPose(f);
    if (f.y <= 0 && SIG_GROUND[f.state] && typeof hipFor === 'function' && hu != null) f.hipUp = hipFor(typeof msDisplayPose === 'function' ? msDisplayPose(f) : f.pose) + (o && o.hover ? o.hover : 0); // (the feet stand on the floor in the drawn stance, not in the game's: a wide, low stance must not float)
    else if (o && o.hover && f.y <= 0 && hu != null) f.hipUp = hu + o.hover;
    try { return base.apply(this, arguments); } finally { f.pose = keep; f.hipUp = hu; } }; }
