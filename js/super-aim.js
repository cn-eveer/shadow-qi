'use strict';
/* ================= A super that cannot reach them misses, and shows it (1.8.6; owner: 'if the opponent is far and can't be hit the animation still goes to the opponent') =================
   SR_REACH = how far each super reaches, measured from where the user stood when it began (tools/qa/whiff.js, 20 px steps; 560 at most). Further away than that
     - it is aimed short: SR_CLEAR px in front of them (both the way he flies and the drawing), never at them,
     - and no blow of it lands before it has touched somebody.
   Read by js/super-rules.js (S.px, S.x) and js/looks/kit.js (e.o, e.dist). Change a super's reach: measure again. */
const SR_WIDE = { kLv3: 215, lyraPrism: 330, mlLv2Air: 340, mlLv3Air: 270, alcLv3Air: 270, tLv3: 240, tLv3Air: 260, kgLv3Air: 220, koLv2: 260, koLv3: 220, koLv2Air: 260, mlLv2: 320, mlLv3: 320, mrLv2: 270, mrLv3Air: 330, alLv2Air: 210, thousandFists: 330, taExpress: 330, taLv3Air: 240, mLv3: 300, urLv2: 330, urLv2Air: 340, urLv3Air: 280 }; // (light that spreads wide)
const SR_CLEAR = 170, SR_REACH = {afCannon2: 540, afCannon: 540, alLv2Air: 440, alLv3Air: 440, alOath: 420, alOpus: 560, alSanctuary: 280, alcLv2Air: 440, alcLv3Air: 440, jeBarrage: 560, jeLv2Air: 440, jeLv3Air: 440, jeNoon: 560, kLv2: 420, kLv2Air: 420, kLv3: 420, kLv3Air: 440, kgLv2: 460, kgLv2Air: 460, kgLv3: 500, kgLv3Air: 560, knLv2: 400, knLv2Air: 460, knLv3: 420, knLv3Air: 560, koLv2: 400, koLv2Air: 560, koLv3: 400, koLv3Air: 460, kpGreatFlood: 400, kpLv2Air: 440, kpLv3Air: 440, kpRapids: 400, lyLv2Air: 440, lyLv3Air: 440, lyraPrism: 560, mLv2: 500, mLv2Air: 460, mLv3: 560, mLv3Air: 560, mlLv2: 300, mlLv2Air: 540, mlLv3: 300, mlLv3Air: 560, mrLv2: 420, mrLv2Air: 460, mrLv3: 420, mrLv3Air: 560, tLv2: 540, tLv2Air: 420, tLv3: 520, tLv3Air: 500, taExpress: 560, taLv2Air: 440, taLv3Air: 440, taPaper: 420, thousandFists: 560, urLv2: 480, urLv2Air: 540, urLv3: 440, urLv3Air: 460};
const srReach = id => SR_REACH[id] || 440;
/* the aim point of a super of f (began at S.x0) at an opponent standing at x: themselves in reach, else a spot short of them */
function srAim(S, x) { const g = (x - S.x0) * S.dir; if (g <= S.R) return x; return S.x0 + S.dir * Math.max(60, Math.min(S.R, g - (S.C || SR_CLEAR))); }
const srFarOff = (S, x) => (x - S.x0) * S.dir > S.R;
/* what the drawing sees of the opponent while the super has touched nobody */
function srSeen(f, o) { const m = f && f.state === 'attack' && f.move, S = m && m.super && m.sr; if (!S || S.got || S.R == null || !srFarOff(S, o.x)) return o; const x = S.a === 'step' ? S.x : S.px; return Object.create(o, { x: { value: x, writable: true } }); }
