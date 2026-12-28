'use strict';
/* ================= 相殺 (clash): Jesse's and Lyra's normals can be cut down by a normal of the same weight =================
   Their normals are shots and spells that reach far, so the answer to them is a normal of your own, timed so it is active the moment the shot or spell
   arrives: a light one (U, J) negates a light one, a heavy one (I, K) a heavy one. Both blows are negated, both fighters stop and the sparks fly;
   whichever blow was the slower (the longer start-up) leaves its fighter 3 frames better off afterwards. A heavy against a light (or the other way round)
   is no clash: the shot lands, or the normal is hit. Supers, grabs and techniques are never negated this way.
   To widen it to another fighter, add the key to CLASH_USERS (a projectile from a normal must carry cl: {w, su}, see jeFire in jesse-style.js).
   Loaded after every other applyHit wrapper, so it sees the hit first. */
const CLASH_USERS = new Set(['gunman', 'psychic']), CLASH_LAG = 10, CLASH_BONUS = 3; // (frames both fighters wait before they can attack again; the slower blow waits CLASH_BONUS fewer)
const clashWeight = mv => (mv && mv.normal && !mv.super && !mv.kGrab ? (mv.str === 1 ? 1 : 0) : null); // (0 light U / J, 1 heavy I / K)
function clashInfo(mv) { const w = (mv && (mv.normal || mv.inString)) ? (mv.str === 1 ? 1 : 0) : null; return w == null ? null : { w, su: mv.startup }; } // (what a shot remembers about the normal that fired it)
function clashActive(d) { const mv = d.state === 'attack' && d.move; return !!mv && mv.normal && !mv.super && d.mf >= (mv.hitFrom != null ? Math.min(mv.hitFrom, mv.startup) : mv.startup) && d.mf <= mv.startup + (mv.active || 0); }
{ const base = applyHit; applyHit = function (a, d, h, side, hb, hu) {
  if (a && d && CLASH_USERS.has(a.key) && h && !h.grab && !h.superHit && !h.unblockable) {
    const w = h.clW != null ? h.clW : (!h.proj ? clashWeight(a.state === 'attack' && a.move) : null);
    if (w != null && clashActive(d) && clashWeight(d.move) === w && !(!h.proj && typeof prLow === 'function' && PR_ON && prLow(a.key, a.move, h) !== prLow(d.key, d.move))) { // (a low beats a blow that is not: priority-rules.js)
      const suA = h.clSu != null ? h.clSu : (a.state === 'attack' && a.move ? a.move.startup : 0), suD = d.move.startup;
      const cx = hb && hu ? (Math.max(hb.x0, hu.x0) + Math.min(hb.x1, hu.x1)) / 2 : d.x, cy = hb && hu ? GROUND - (Math.max(hb.y0, hu.y0) + Math.min(hb.y1, hu.y1)) / 2 : GROUND - d.y - 90;
      if (typeof prClash === 'function' && PR_ON && a.y <= 12 && d.y <= 12 && a.state === 'attack') { const n = PR_KIND.blow.rec, lag = (x, y) => n - (x > y ? CLASH_BONUS : 0); prClash(a, d, 'blow', lag(suA, suD), lag(suD, suA)); a.clashT = d.clashT = game.frame; return null; } // (1.8.4, owner: the same look as the low clash)
      for (const [f, su, other] of [[a, suA, suD], [d, suD, suA]]) { // (the one that is cancelled waits; the slower blow waits 3 frames less)
        const lag = CLASH_LAG - (su > other ? CLASH_BONUS : 0); f.clashT = game.frame; f.clashLag = lag;
        if (f.state === 'attack') { f.atkCD = Math.max(f.atkCD || 0, lag); f.recBuf = null; endMove(f); }
      }
      sparks(cx, cy, 'clash'); sparks(cx, cy, 'block'); sfx('block'); game.freeze = Math.max(game.freeze || 0, 4);
      popText(cx, cy - 40, L('CLASH', '相殺'), '255,235,170');
      return null;
    }
  }
  return base.apply(this, arguments); }; }
